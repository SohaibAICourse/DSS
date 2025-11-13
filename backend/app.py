from flask import Flask, request, jsonify
from flask_cors import CORS
from database import db
import traceback

import os
import time
import hmac
import base64
import hashlib
import smtplib
from email.message import EmailMessage

# Password reset config (env-driven)
RESET_TOKEN_SECRET = os.getenv('RESET_TOKEN_SECRET') or os.getenv('JWT_SECRET') or 'change-me-dev-secret'
RESET_TOKEN_EXP_MINUTES = int(os.getenv('RESET_TOKEN_EXP_MINUTES', '30'))
FRONTEND_BASE_URL = os.getenv('FRONTEND_BASE_URL', 'http://localhost:8080')
SMTP_HOST = os.getenv('SMTP_HOST')
SMTP_PORT = int(os.getenv('SMTP_PORT', '587'))
SMTP_USER = os.getenv('SMTP_USER')
SMTP_PASSWORD = os.getenv('SMTP_PASSWORD')
SMTP_FROM = os.getenv('SMTP_FROM', SMTP_USER or 'no-reply@obir.local')


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode().rstrip('=')


def _b64url_decode(data: str) -> bytes:
    padding = '=' * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def generate_reset_token(login: str, exp_minutes: int = RESET_TOKEN_EXP_MINUTES) -> str:
    exp_ts = int(time.time()) + exp_minutes * 60
    payload = f"{login}|{exp_ts}"
    sig = hmac.new(RESET_TOKEN_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    token_raw = f"{payload}|{sig}".encode()
    return _b64url_encode(token_raw)


def verify_reset_token(token: str) -> str:
    try:
        decoded = _b64url_decode(token).decode()
        parts = decoded.split('|')
        if len(parts) != 3:
            raise ValueError('Malformed token')
        login, exp_ts_str, sig = parts
        payload = f"{login}|{exp_ts_str}"
        expected_sig = hmac.new(RESET_TOKEN_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected_sig):
            raise ValueError('Invalid signature')
        if int(exp_ts_str) < int(time.time()):
            raise ValueError('Token expired')
        return login
    except Exception as e:
        raise ValueError(str(e))


def send_reset_email(to_email: str, reset_link: str) -> bool:
    """Send a password reset email. Returns True if dispatch attempted.
    If SMTP env is not configured, logs the link and returns True (dev mode).
    """
    subject = 'Password Reset Request'
    text_body = (
        'You requested a password reset for your OBIR account.\n\n'
        f'Click the link below to set a new password (valid for {RESET_TOKEN_EXP_MINUTES} minutes):\n'
        f'{reset_link}\n\n'
        'If you did not request this, you can ignore this email.'
    )
    html_body = (
        f"""
        <p>You requested a password reset for your OBIR account.</p>
        <p><a href="{reset_link}">Click here to set a new password</a>
        (valid for {RESET_TOKEN_EXP_MINUTES} minutes)</p>
        <p>If you did not request this, you can ignore this email.</p>
        """
    )

    if not SMTP_HOST or not (SMTP_USER and SMTP_PASSWORD):
        # Dev-mode fallback: print the link to server logs
        print('[Password Reset] SMTP not configured. Use this link to reset password:')
        print(reset_link)
        return True

    try:
        msg = EmailMessage()
        msg['Subject'] = subject
        msg['From'] = SMTP_FROM
        msg['To'] = to_email
        msg.set_content(text_body)
        msg.add_alternative(html_body, subtype='html')

        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)
        return True
    except Exception as e:
        print(f"Error sending reset email: {e}")
        # Still return True to avoid account enumeration timing differences
        return True

app = Flask(__name__)

# Enable CORS for React frontend
CORS(app, resources={r"/api/*": {"origins": ["http://localhost:8080", "http://[::]:8080"]}})

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    """Check if API and database are working"""
    try:
        db.connect()
        return jsonify({
            'status': 'healthy',
            'message': 'API and database connection successful',
            'database': db.database
        }), 200
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'message': str(e)
        }), 500

# ============================================================================
# AUTHENTICATION ENDPOINTS
# ============================================================================

@app.route('/api/auth/login', methods=['POST'])
def login():
    """Authenticate using [dbo].[User] (Login/Password) and resolve role via UserRoleMapping -> Role."""
    try:
        data = request.get_json() or {}
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            return jsonify({'error': 'Username and password are required'}), 400

        # Join User -> UserRoleMapping -> Role to get Role_ID (alias as RoleID)
        query = """
            SELECT TOP 1
                u.UserID,
                u.FirstName,
                u.LastName,
                u.Login,
                u.Gender,
                u.IsActive,
                urm.Role_ID AS RoleID,
                r.RoleName
            FROM [User] u
            LEFT JOIN UserRoleMapping urm
                ON urm.User_ID = u.UserID
               AND ISNULL(urm.IsDeleted, 0) = 0
               AND ISNULL(urm.IsActive, 1) = 1
            LEFT JOIN [Role] r
                ON r.Role_ID = urm.Role_ID
               AND ISNULL(r.IsDeleted, 0) = 0
               AND ISNULL(r.IsActive, 1) = 1
            WHERE u.Login = ?
              AND u.Password = ?
              AND ISNULL(u.IsActive, 1) = 1
              AND ISNULL(u.IsDeleted, 0) = 0
            ORDER BY ISNULL(urm.UpdatedAt, urm.InsertedAt) DESC
        """

        rows = db.execute_query(query, (username, password))
        if not rows:
            return jsonify({'error': 'Invalid credentials'}), 401

        user = rows[0]
        role_id = user.get('RoleID')
        try:
            role_id = int(role_id) if role_id is not None else None
        except Exception:
            role_id = None

        return jsonify({
            'success': True,
            'user': {
                'id': user['UserID'],
                'username': user['Login'],
                'firstName': user['FirstName'],
                'lastName': user['LastName'],
                'fullName': f"{user['FirstName']} {user['LastName']}",
                'gender': user['Gender'],
                'roleId': role_id,
                'roleName': user.get('RoleName')
            }
        }), 200

    except Exception as e:
        print(f"Login error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500


# Password reset endpoints
@app.route('/api/auth/password-reset/request', methods=['POST'])
def request_password_reset():
    """Initiate password reset by EmailAddress using [dbo].[User].
    We use the EmailAddress column as the identifier. Always return success to avoid enumeration.
    """
    try:
        data = request.get_json() or {}
        email = (data.get('identifier') or '').strip()
        if not email:
            # Still return generic success to avoid enumeration
            return jsonify({'success': True, 'message': 'If an account exists, a reset link has been sent.'}), 200

        # Find user by EmailAddress
        query = """
            SELECT TOP 1 UserID, EmailAddress, Login, FirstName, LastName, IsActive
            FROM [User]
            WHERE EmailAddress = ? AND IsDeleted = 0
        """
        results = db.execute_query(query, (email,))

        if results and len(results) > 0:
            user = results[0]
            if user.get('IsActive', 1) in (1, True):
                email_value = user['EmailAddress']
                token = generate_reset_token(email_value)
                reset_link = f"{FRONTEND_BASE_URL.rstrip('/')}/reset-password?token={token}"
                send_reset_email(email_value, reset_link)
            else:
                # Inactive users are treated the same (no info leak)
                pass

        # Always return generic success
        return jsonify({'success': True, 'message': 'If an account exists, a reset link has been sent.'}), 200
    except Exception as e:
        print(f"Password reset request error: {traceback.format_exc()}")
        # Still return generic success (do not reveal errors)
        return jsonify({'success': True, 'message': 'If an account exists, a reset link has been sent.'}), 200


@app.route('/api/auth/password-reset/confirm', methods=['POST'])
def confirm_password_reset():
    """Confirm password reset with token and set new password in [dbo].[User] by EmailAddress."""
    try:
        data = request.get_json() or {}
        token = data.get('token')
        new_password = data.get('newPassword')
        if not token or not new_password:
            return jsonify({'success': False, 'error': 'Token and new password are required'}), 400

        try:
            email_value = verify_reset_token(token)
        except ValueError as ve:
            return jsonify({'success': False, 'error': f'Invalid or expired token: {str(ve)}'}), 400

        # Update password for this EmailAddress
        update_query = """
            UPDATE [User]
            SET Password = ?, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE EmailAddress = ? AND IsDeleted = 0
        """
        _ = db.execute_non_query(update_query, (new_password, 'system', email_value))

        # Return generic success even if 0 rows affected to avoid leaking account existence
        return jsonify({'success': True, 'message': 'Password has been reset. You can now log in.'}), 200
    except Exception as e:
        print(f"Password reset confirm error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': 'Unexpected error'}), 500

# ============================================================================
# PERSONAL DETAILS ENDPOINTS
# ============================================================================

@app.route('/api/personal-details', methods=['GET'])
def get_personal_details():
    """Get all personal details - Uses existing PersonalDetails table"""
    try:
        life_stage_id = request.args.get('life_stage_id')

        if life_stage_id:
            query = """
                SELECT Detail_ID, PersonFirstName, PersonLastName, PersonAge, DateofBirth,
                       SupporterFirstName, SupporterLastName, Apply_Date,
                       ConnectorFirstName, ConnectorLastName, PictureURL, Gender,
                       LifeStage_ID, InsertedAt, UpdatedAt, IsActive
                FROM PersonalDetails
                WHERE LifeStage_ID = ? AND IsActive = 1 AND IsDeleted = 0
                ORDER BY Detail_ID DESC
            """
            results = db.execute_query(query, (life_stage_id,))
        else:
            query = """
                SELECT Detail_ID, PersonFirstName, PersonLastName, PersonAge, DateofBirth,
                       SupporterFirstName, SupporterLastName, Apply_Date,
                       ConnectorFirstName, ConnectorLastName, PictureURL, Gender,
                       LifeStage_ID, InsertedAt, UpdatedAt, IsActive
                FROM PersonalDetails
                WHERE IsActive = 1 AND IsDeleted = 0
                ORDER BY Detail_ID DESC
            """
            results = db.execute_query(query)

        # Transform to camelCase for frontend
        transformed = []
        for row in results:
            transformed.append({
                'id': row['Detail_ID'],
                'personFirstName': row['PersonFirstName'],
                'personLastName': row['PersonLastName'],
                'personAge': row['PersonAge'],
                'dateOfBirth': row['DateofBirth'].isoformat() if row['DateofBirth'] else None,
                'supporterFirstName': row['SupporterFirstName'],
                'supporterLastName': row['SupporterLastName'],
                'applyDate': row['Apply_Date'].isoformat() if row['Apply_Date'] else None,
                'connectorFirstName': row['ConnectorFirstName'],
                'connectorLastName': row['ConnectorLastName'],
                'pictureUrl': row['PictureURL'],
                'gender': row['Gender'],
                'lifeStageId': row['LifeStage_ID'],
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None,
                'isActive': row['IsActive']
            })

        return jsonify(transformed), 200
    except Exception as e:
        print(f"Get personal details error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/personal-details/<int:id>', methods=['GET'])
def get_personal_detail(id):
    """Get a specific personal detail by ID"""
    try:
        query = """
            SELECT Detail_ID, PersonFirstName, PersonLastName, PersonAge, DateofBirth,
                   SupporterFirstName, SupporterLastName, Apply_Date,


                   ConnectorFirstName, ConnectorLastName, PictureURL, Gender,
                   LifeStage_ID, InsertedAt, UpdatedAt, IsActive
            FROM PersonalDetails
            WHERE Detail_ID = ? AND IsActive = 1 AND IsDeleted = 0
        """
        results = db.execute_query(query, (id,))

        if results and len(results) > 0:
            row = results[0]
            detail = {
                'id': row['Detail_ID'],
                'personFirstName': row['PersonFirstName'],
                'personLastName': row['PersonLastName'],
                'personAge': row['PersonAge'],
                'dateOfBirth': row['DateofBirth'].isoformat() if row['DateofBirth'] else None,
                'supporterFirstName': row['SupporterFirstName'],
                'supporterLastName': row['SupporterLastName'],
                'applyDate': row['Apply_Date'].isoformat() if row['Apply_Date'] else None,
                'connectorFirstName': row['ConnectorFirstName'],
                'connectorLastName': row['ConnectorLastName'],
                'pictureUrl': row['PictureURL'],
                'gender': row['Gender'],
                'lifeStageId': row['LifeStage_ID'],
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None,
                'isActive': row['IsActive']
            }
            return jsonify(detail), 200
        else:
            return jsonify({'error': 'Personal detail not found'}), 404
    except Exception as e:
        print(f"Get personal detail error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/personal-details', methods=['POST'])
def create_personal_detail():
    """Create a new personal detail"""
    try:
        data = request.get_json()

        query = """
            INSERT INTO PersonalDetails (
                PersonFirstName, PersonLastName, PersonAge, DateofBirth,
                SupporterFirstName, SupporterLastName, Apply_Date,
                ConnectorFirstName, ConnectorLastName, PictureURL, Gender,
                LifeStage_ID, InsertedBy, UpdatedBy
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """

        params = (
            data.get('personFirstName'),
            data.get('personLastName'),
            data.get('personAge'),
            data.get('dateOfBirth'),
            data.get('supporterFirstName'),
            data.get('supporterLastName'),
            data.get('applyDate'),
            data.get('connectorFirstName'),
            data.get('connectorLastName'),
            data.get('pictureUrl'),
            data.get('gender'),
            data.get('lifeStageId'),
            '1',  # InsertedBy
            '1'   # UpdatedBy
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Personal detail created successfully'
        }), 201

    except Exception as e:
        print(f"Create personal detail error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/personal-details/<int:id>', methods=['PUT'])
def update_personal_detail(id):
    """Update a personal detail"""
    try:
        data = request.get_json()

        query = """
            UPDATE PersonalDetails
            SET PersonFirstName = ?, PersonLastName = ?, PersonAge = ?, DateofBirth = ?,
                SupporterFirstName = ?, SupporterLastName = ?, Apply_Date = ?,
                ConnectorFirstName = ?, ConnectorLastName = ?, PictureURL = ?, Gender = ?,
                LifeStage_ID = ?, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE Detail_ID = ? AND IsDeleted = 0
        """

        params = (
            data.get('personFirstName'),
            data.get('personLastName'),
            data.get('personAge'),
            data.get('dateOfBirth'),
            data.get('supporterFirstName'),
            data.get('supporterLastName'),
            data.get('applyDate'),
            data.get('connectorFirstName'),
            data.get('connectorLastName'),
            data.get('pictureUrl'),
            data.get('gender'),
            data.get('lifeStageId'),
            '1',  # UpdatedBy
            id
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Personal detail updated successfully'
        }), 200

    except Exception as e:
        print(f"Update personal detail error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/personal-details/<int:id>', methods=['DELETE'])
def delete_personal_detail(id):
    """Soft delete a personal detail"""
    try:
        query = """
            UPDATE PersonalDetails
            SET IsDeleted = 1, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE Detail_ID = ?
        """

        db.execute_non_query(query, ('1', id))

        return jsonify({
            'success': True,
            'message': 'Personal detail deleted successfully'
        }), 200

    except Exception as e:
        print(f"Delete personal detail error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

# ============================================================================
# DASHBOARD ENDPOINTS
# ============================================================================

@app.route('/api/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    """Get dashboard statistics"""
    try:
        # Count personal details
        personal_details_count = db.execute_scalar("SELECT COUNT(*) FROM PersonalDetails WHERE IsActive = 1 AND IsDeleted = 0")

        # Count indicators
        indicators_count = db.execute_scalar("SELECT COUNT(*) FROM Indicator WHERE IsActive = 1 AND IsDeleted = 0")

        # Count life stages
        life_stages_count = db.execute_scalar("SELECT COUNT(*) FROM LifeStage WHERE IsActive = 1 AND IsDeleted = 0")

        # Count users
        users_count = db.execute_scalar("SELECT COUNT(*) FROM [User] WHERE IsActive = 1 AND IsDeleted = 0")

        # Get recent personal details
        recent_query = """
            SELECT TOP 5 Detail_ID, PersonFirstName, PersonLastName, Apply_Date
            FROM PersonalDetails
            WHERE IsActive = 1 AND IsDeleted = 0
            ORDER BY Apply_Date DESC
        """
        recent_details = db.execute_query(recent_query)

        return jsonify({
            'personalDetailsCount': personal_details_count or 0,
            'indicatorsCount': indicators_count or 0,
            'lifeStagesCount': life_stages_count or 0,
            'usersCount': users_count or 0,
            'recentDetails': recent_details
        }), 200

    except Exception as e:
        print(f"Get dashboard stats error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

# ============================================================================
# USERS ENDPOINTS
# ============================================================================

@app.route('/api/users', methods=['GET'])
def get_users():
    """Get all users - Uses existing User table"""
    try:
        query = """
            SELECT UserID, FirstName, LastName, Login, Password, Gender, IsActive, InsertedAt, UpdatedAt
            FROM [User]
            WHERE IsDeleted = 0
            ORDER BY UserID
        """
        results = db.execute_query(query)

        transformed = []
        for row in results:
            transformed.append({
                'id': row['UserID'],
                'firstName': row['FirstName'],
                'lastName': row['LastName'],
                'username': row['Login'],
                'password': row['Password'],
                'gender': row['Gender'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            })

        return jsonify(transformed), 200
    except Exception as e:
        print(f"Get users error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<int:id>', methods=['GET'])
def get_user(id):
    """Get a specific user by ID"""
    try:
        query = """
            SELECT UserID, FirstName, LastName, Login, Password, Gender, IsActive, InsertedAt, UpdatedAt
            FROM [User]
            WHERE UserID = ? AND IsDeleted = 0
        """
        results = db.execute_query(query, (id,))

        if results and len(results) > 0:
            row = results[0]
            user = {
                'id': row['UserID'],
                'firstName': row['FirstName'],
                'lastName': row['LastName'],
                'username': row['Login'],
                'password': row['Password'],
                'gender': row['Gender'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            }
            return jsonify(user), 200
        else:
            return jsonify({'error': 'User not found'}), 404
    except Exception as e:
        print(f"Get user error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users', methods=['POST'])
def create_user():
    """Create a new user"""
    try:
        data = request.get_json()

        query = """
            INSERT INTO [User] (FirstName, LastName, Login, Password, Gender, IsActive, InsertedBy, UpdatedBy)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """

        params = (
            data.get('firstName'),
            data.get('lastName'),
            data.get('username'),
            data.get('password'),
            data.get('gender'),
            1 if data.get('isActive', True) else 0,
            '1',
            '1'
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'User created successfully'
        }), 201

    except Exception as e:
        print(f"Create user error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<int:id>', methods=['PUT'])
def update_user(id):
    """Update a user"""
    try:
        data = request.get_json()

        query = """
            UPDATE [User]
            SET FirstName = ?, LastName = ?, Login = ?, Password = ?, Gender = ?,
                IsActive = ?, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE UserID = ? AND IsDeleted = 0
        """

        params = (
            data.get('firstName'),
            data.get('lastName'),
            data.get('username'),
            data.get('password'),
            data.get('gender'),
            1 if data.get('isActive', True) else 0,
            '1',
            id
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'User updated successfully'
        }), 200

    except Exception as e:
        print(f"Update user error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<int:id>/toggle-status', methods=['PATCH'])
def toggle_user_status(id):
    """Toggle user active/inactive status"""
    try:
        data = request.get_json()
        is_active = 1 if data.get('isActive', True) else 0

        query = """
            UPDATE [User]
            SET IsActive = ?, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE UserID = ? AND IsDeleted = 0
        """

        db.execute_non_query(query, (is_active, '1', id))

        return jsonify({
            'success': True,
            'message': f"User {'activated' if is_active else 'deactivated'} successfully"
        }), 200

    except Exception as e:
        print(f"Toggle user status error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<int:id>', methods=['DELETE'])
def delete_user(id):
    """Soft delete a user"""
    try:
        query = """
            UPDATE [User]
            SET IsDeleted = 1, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE UserID = ?
        """

        db.execute_non_query(query, ('1', id))

        return jsonify({
            'success': True,
            'message': 'User deleted successfully'
        }), 200

    except Exception as e:
        print(f"Delete user error: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

# ============================================================================
# RUN SERVER
# ============================================================================

# ============================================================================
# LIFE STAGE ENDPOINTS
# ============================================================================

@app.route('/api/life-stages', methods=['GET'])
def get_life_stages_api():
    """Get all life stages"""
    try:
        query = """
            SELECT LifeStage_ID, Life_Stage, Description, Age_Range, IsActive, InsertedAt, UpdatedAt
            FROM LifeStage
            WHERE IsDeleted = 0
            ORDER BY LifeStage_ID
        """
        results = db.execute_query(query)

        transformed = []
        for row in results:
            transformed.append({
                'id': row['LifeStage_ID'],
                'lifeStageName': row['Life_Stage'],
                'description': row['Description'],
                'ageRange': row['Age_Range'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            })

        return jsonify({'success': True, 'data': transformed}), 200
    except Exception as e:
        print(f"Get life stages error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/life-stages/dropdown', methods=['GET'])
def get_life_stages_dropdown():
    """Get life stages for dropdown (only active)"""
    try:
        query = """
            SELECT LifeStage_ID, Life_Stage
            FROM LifeStage
            WHERE IsActive = 1 AND IsDeleted = 0
            ORDER BY LifeStage_ID
        """
        results = db.execute_query(query)

        transformed = []
        for row in results:
            transformed.append({
                'id': row['LifeStage_ID'],
                'name': row['Life_Stage']
            })

        return jsonify({'success': True, 'data': transformed}), 200
    except Exception as e:
        print(f"Get life stages dropdown error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/life-stages/<int:id>', methods=['GET'])
def get_life_stage(id):
    """Get a specific life stage by ID"""
    try:
        query = """
            SELECT LifeStage_ID, Life_Stage, Description, Age_Range, IsActive, InsertedAt, UpdatedAt
            FROM LifeStage
            WHERE LifeStage_ID = ? AND IsDeleted = 0
        """
        results = db.execute_query(query, (id,))

        if results and len(results) > 0:
            row = results[0]
            life_stage = {
                'id': row['LifeStage_ID'],
                'lifeStageName': row['Life_Stage'],
                'description': row['Description'],
                'ageRange': row['Age_Range'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            }
            return jsonify({'success': True, 'data': life_stage}), 200
        else:
            return jsonify({'success': False, 'error': 'Life stage not found'}), 404
    except Exception as e:
        print(f"Get life stage error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/life-stages', methods=['POST'])
def create_life_stage():
    """Create a new life stage"""
    try:
        data = request.get_json()

        query = """
            INSERT INTO LifeStage (Life_Stage, Description, Age_Range, IsActive, InsertedBy, UpdatedBy)
            VALUES (?, ?, ?, ?, ?, ?)
        """

        params = (
            data.get('lifeStageName'),
            data.get('description'),
            data.get('ageRange', ''),
            1 if data.get('isActive', True) else 0,
            '1',
            '1'
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Life stage created successfully'
        }), 201

    except Exception as e:
        print(f"Create life stage error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/life-stages/<int:id>', methods=['PUT'])
def update_life_stage(id):
    """Update a life stage"""
    try:
        data = request.get_json()

        query = """
            UPDATE LifeStage
            SET Life_Stage = ?, Description = ?, Age_Range = ?, IsActive = ?,
                UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE LifeStage_ID = ? AND IsDeleted = 0
        """

        params = (
            data.get('lifeStageName'),
            data.get('description'),
            data.get('ageRange', ''),
            1 if data.get('isActive', True) else 0,
            '1',
            id
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Life stage updated successfully'
        }), 200

    except Exception as e:
        print(f"Update life stage error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/life-stages/<int:id>/toggle-status', methods=['PATCH'])
def toggle_life_stage_status(id):
    """Toggle life stage active/inactive status"""
    try:
        data = request.get_json()
        is_active = 1 if data.get('isActive', True) else 0

        query = """
            UPDATE LifeStage
            SET IsActive = ?, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE LifeStage_ID = ? AND IsDeleted = 0
        """

        db.execute_non_query(query, (is_active, '1', id))

        return jsonify({
            'success': True,
            'message': f"Life stage {'activated' if is_active else 'deactivated'} successfully"
        }), 200

    except Exception as e:
        print(f"Toggle life stage status error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/life-stages/<int:id>', methods=['DELETE'])
def delete_life_stage(id):
    """Soft delete a life stage"""
    try:
        query = """
            UPDATE LifeStage
            SET IsDeleted = 1, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE LifeStage_ID = ?
        """

        db.execute_non_query(query, ('1', id))

        return jsonify({
            'success': True,
            'message': 'Life stage deleted successfully'
        }), 200

    except Exception as e:
        print(f"Delete life stage error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ============================================================================
# INDICATOR ENDPOINTS
# ============================================================================

@app.route('/api/indicators', methods=['GET'])
def get_indicators_api():
    """Get all indicators"""
    from dashboard_endpoints import get_indicators_api as get_inds
    return get_inds()

@app.route('/api/indicators/dropdown', methods=['GET'])
def get_indicators_dropdown():
    """Get indicators for dropdown (only active)"""
    from dashboard_endpoints import get_indicators_dropdown as get_inds_dropdown
    return get_inds_dropdown()

@app.route('/api/indicators/<int:id>', methods=['GET'])
def get_indicator(id):
    """Get a specific indicator by ID"""
    from dashboard_endpoints import get_indicator as get_ind
    return get_ind(id)

@app.route('/api/indicators', methods=['POST'])
def create_indicator():
    """Create a new indicator"""
    from dashboard_endpoints import create_indicator as create_ind
    return create_ind()

@app.route('/api/indicators/<int:id>', methods=['PUT'])
def update_indicator(id):
    """Update an indicator"""
    from dashboard_endpoints import update_indicator as update_ind
    return update_ind(id)

@app.route('/api/indicators/<int:id>/toggle-status', methods=['PATCH'])
def toggle_indicator_status(id):
    """Toggle indicator status"""
    from dashboard_endpoints import toggle_indicator_status as toggle_ind
    return toggle_ind(id)

@app.route('/api/indicators/<int:id>', methods=['DELETE'])
def delete_indicator(id):
    """Delete an indicator"""
    from dashboard_endpoints import delete_indicator as del_ind
    return del_ind(id)

# ============================================================================
# LIFE STAGE DETAILS ENDPOINTS
# ============================================================================

@app.route('/api/life-stage-details', methods=['GET'])
def get_life_stage_details():
    """Get all life stage details"""
    from dashboard_endpoints import get_life_stage_details as get_lsd
    return get_lsd()

@app.route('/api/life-stage-details/dropdown', methods=['GET'])
def get_life_stage_details_dropdown():
    """Get life stage details for dropdown (only active)"""
    from dashboard_endpoints import get_life_stage_details_dropdown as get_lsd_dropdown
    return get_lsd_dropdown()

@app.route('/api/life-stage-details/<int:id>', methods=['GET'])
def get_life_stage_detail(id):
    """Get a specific life stage detail"""
    from dashboard_endpoints import get_life_stage_detail as get_lsd_one
    return get_lsd_one(id)

@app.route('/api/life-stage-details', methods=['POST'])
def create_life_stage_detail():
    """Create a new life stage detail"""
    from dashboard_endpoints import create_life_stage_detail as create_lsd
    return create_lsd()

@app.route('/api/life-stage-details/<int:id>', methods=['PUT'])
def update_life_stage_detail(id):
    """Update a life stage detail"""
    from dashboard_endpoints import update_life_stage_detail as update_lsd
    return update_lsd(id)

@app.route('/api/life-stage-details/<int:id>/toggle-status', methods=['PATCH'])
def toggle_life_stage_detail_status(id):
    """Toggle life stage detail status"""
    from dashboard_endpoints import toggle_life_stage_detail_status as toggle_lsd
    return toggle_lsd(id)

@app.route('/api/life-stage-details/<int:id>', methods=['DELETE'])
def delete_life_stage_detail(id):
    """Delete a life stage detail"""
    from dashboard_endpoints import delete_life_stage_detail as del_lsd
    return del_lsd(id)

# ============================================================================
# DETAILED INDICATORS ENDPOINTS
# ============================================================================

@app.route('/api/detailed-indicators', methods=['GET'])
def get_detailed_indicators():
    """Get all detailed indicators"""
    from dashboard_endpoints import get_detailed_indicators as get_di
    return get_di()

@app.route('/api/detailed-indicators/<int:id>', methods=['GET'])
def get_detailed_indicator(id):
    """Get a specific detailed indicator"""
    from dashboard_endpoints import get_detailed_indicator as get_di_one
    return get_di_one(id)

@app.route('/api/detailed-indicators', methods=['POST'])
def create_detailed_indicator():
    """Create a new detailed indicator"""
    from dashboard_endpoints import create_detailed_indicator as create_di
    return create_di()

@app.route('/api/detailed-indicators/<int:id>', methods=['PUT'])
def update_detailed_indicator(id):
    """Update a detailed indicator"""
    from dashboard_endpoints import update_detailed_indicator as update_di
    return update_di(id)

@app.route('/api/detailed-indicators/<int:id>/toggle-status', methods=['PATCH'])
def toggle_detailed_indicator_status(id):
    """Toggle detailed indicator status"""
    from dashboard_endpoints import toggle_detailed_indicator_status as toggle_di
    return toggle_di(id)

@app.route('/api/detailed-indicators/<int:id>', methods=['DELETE'])
def delete_detailed_indicator(id):
    """Delete a detailed indicator"""
    from dashboard_endpoints import delete_detailed_indicator as del_di
    return del_di(id)

# ============================================================================
# ROLE ENDPOINTS
# ============================================================================

@app.route('/api/roles', methods=['GET'])
def get_roles():
    """Get all roles"""
    try:
        query = """
            SELECT RoleID, RoleName, IsActive, InsertedAt, UpdatedAt
            FROM [Role]
            WHERE IsDeleted = 0
            ORDER BY RoleID
        """
        results = db.execute_query(query)

        transformed = []
        for row in results:
            transformed.append({
                'id': row['RoleID'],
                'roleName': row['RoleName'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            })

        return jsonify({'success': True, 'data': transformed}), 200
    except Exception as e:
        print(f"Get roles error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/roles/<int:id>', methods=['GET'])
def get_role(id):
    """Get a specific role by ID"""
    try:
        query = """
            SELECT RoleID, RoleName, IsActive, InsertedAt, UpdatedAt
            FROM [Role]
            WHERE RoleID = ? AND IsDeleted = 0
        """
        results = db.execute_query(query, (id,))

        if results and len(results) > 0:
            row = results[0]
            role = {
                'id': row['RoleID'],
                'roleName': row['RoleName'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            }
            return jsonify({'success': True, 'data': role}), 200
        else:
            return jsonify({'success': False, 'error': 'Role not found'}), 404
    except Exception as e:
        print(f"Get role error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/roles', methods=['POST'])
def create_role():
    """Create a new role"""
    try:
        data = request.get_json()

        query = """
            INSERT INTO [Role] (RoleName, IsActive, InsertedBy, UpdatedBy)
            VALUES (?, ?, ?, ?)
        """

        params = (
            data.get('roleName'),
            1 if data.get('isActive', True) else 0,
            '1',
            '1'
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Role created successfully'
        }), 201

    except Exception as e:
        print(f"Create role error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/roles/<int:id>', methods=['PUT'])
def update_role(id):
    """Update a role"""
    try:
        data = request.get_json()

        query = """
            UPDATE [Role]
            SET RoleName = ?, IsActive = ?,
                UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE RoleID = ? AND IsDeleted = 0
        """

        params = (
            data.get('roleName'),
            1 if data.get('isActive', True) else 0,
            '1',
            id
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Role updated successfully'
        }), 200

    except Exception as e:
        print(f"Update role error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/roles/<int:id>/toggle-status', methods=['PATCH'])
def toggle_role_status(id):
    """Toggle role active/inactive status"""
    try:
        data = request.get_json()
        is_active = 1 if data.get('isActive', True) else 0

        query = """
            UPDATE [Role]
            SET IsActive = ?, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE RoleID = ? AND IsDeleted = 0
        """

        db.execute_non_query(query, (is_active, '1', id))

        return jsonify({
            'success': True,
            'message': f"Role {'activated' if is_active else 'deactivated'} successfully"
        }), 200

    except Exception as e:
        print(f"Toggle role status error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/roles/<int:id>', methods=['DELETE'])
def delete_role(id):
    """Soft delete a role"""
    try:
        query = """
            UPDATE [Role]
            SET IsDeleted = 1, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE RoleID = ?
        """

        db.execute_non_query(query, ('1', id))

        return jsonify({
            'success': True,
            'message': 'Role deleted successfully'
        }), 200

    except Exception as e:
        print(f"Delete role error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

if __name__ == '__main__':
    print("=" * 60)
    print("OBIR Backend API Server")
    print("=" * 60)
    print(f"Database: {db.database}")
    print(f"Server: {db.server}")
    print("API URL: http://localhost:5000")
    print("=" * 60)
    print("\nStarting server...\n")

    app.run(host='0.0.0.0', port=5000, debug=True)


