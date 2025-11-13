"""
Dashboard API Endpoints for OBIR Backend
Handles CRUD operations for all dashboard tables
"""
from flask import request, jsonify
from database import db
import traceback

# ============================================================================
# LIFE STAGE ENDPOINTS (continued)
# ============================================================================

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

def get_indicators_api():
    """Get all indicators"""
    try:
        query = """
            SELECT Indicator_ID, Indicator_Name, IsActive, InsertedAt, UpdatedAt
            FROM Indicator
            WHERE IsDeleted = 0
            ORDER BY Indicator_ID
        """
        results = db.execute_query(query)

        transformed = []
        for row in results:
            transformed.append({
                'id': row['Indicator_ID'],
                'indicatorName': row['Indicator_Name'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            })

        return jsonify({'success': True, 'data': transformed}), 200
    except Exception as e:
        print(f"Get indicators error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def get_indicators_dropdown():
    """Get indicators for dropdown (only active)"""
    try:
        query = """
            SELECT Indicator_ID, Indicator_Name
            FROM Indicator
            WHERE IsActive = 1 AND IsDeleted = 0
            ORDER BY Indicator_Name
        """
        results = db.execute_query(query)
        
        transformed = []
        for row in results:
            transformed.append({
                'id': row['Indicator_ID'],
                'name': row['Indicator_Name']
            })

        return jsonify({'success': True, 'data': transformed}), 200
    except Exception as e:
        print(f"Get indicators dropdown error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def get_indicator(id):
    """Get a specific indicator by ID"""
    try:
        query = """
            SELECT Indicator_ID, Indicator_Name, IsActive, InsertedAt, UpdatedAt
            FROM Indicator
            WHERE Indicator_ID = ? AND IsDeleted = 0
        """
        results = db.execute_query(query, (id,))

        if results and len(results) > 0:
            row = results[0]
            indicator = {
                'id': row['Indicator_ID'],
                'indicatorName': row['Indicator_Name'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            }
            return jsonify({'success': True, 'data': indicator}), 200
        else:
            return jsonify({'success': False, 'error': 'Indicator not found'}), 404
    except Exception as e:
        print(f"Get indicator error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def create_indicator():
    """Create a new indicator"""
    try:
        data = request.get_json()

        query = """
            INSERT INTO Indicator (Indicator_Name, IsActive, InsertedBy, UpdatedBy)
            VALUES (?, ?, ?, ?)
        """

        params = (
            data.get('indicatorName'),
            1 if data.get('isActive', True) else 0,
            '1',
            '1'
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Indicator created successfully'
        }), 201

    except Exception as e:
        print(f"Create indicator error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def update_indicator(id):
    """Update an indicator"""
    try:
        data = request.get_json()

        query = """
            UPDATE Indicator
            SET Indicator_Name = ?, IsActive = ?,
                UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE Indicator_ID = ? AND IsDeleted = 0
        """

        params = (
            data.get('indicatorName'),
            1 if data.get('isActive', True) else 0,
            '1',
            id
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Indicator updated successfully'
        }), 200

    except Exception as e:
        print(f"Update indicator error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def toggle_indicator_status(id):
    """Toggle indicator active/inactive status"""
    try:
        data = request.get_json()
        is_active = 1 if data.get('isActive', True) else 0
        
        query = """
            UPDATE Indicator
            SET IsActive = ?, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE Indicator_ID = ? AND IsDeleted = 0
        """
        
        db.execute_non_query(query, (is_active, '1', id))
        
        return jsonify({
            'success': True,
            'message': f"Indicator {'activated' if is_active else 'deactivated'} successfully"
        }), 200
        
    except Exception as e:
        print(f"Toggle indicator status error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def delete_indicator(id):
    """Soft delete an indicator"""
    try:
        query = """
            UPDATE Indicator
            SET IsDeleted = 1, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE Indicator_ID = ?
        """

        db.execute_non_query(query, ('1', id))

        return jsonify({
            'success': True,
            'message': 'Indicator deleted successfully'
        }), 200

    except Exception as e:
        print(f"Delete indicator error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ============================================================================
# LIFE STAGE DETAILS ENDPOINTS
# ============================================================================

def get_life_stage_details():
    """Get all life stage details with life stage names"""
    try:
        query = """
            SELECT lsd.LifeStage_Details_ID, lsd.LifeStage_ID, ls.Life_Stage,
                   lsd.Prefix, lsd.Suffix, lsd.IsActive,
                   lsd.InsertedAt, lsd.UpdatedAt
            FROM LifeStageDetails lsd
            LEFT JOIN LifeStage ls ON lsd.LifeStage_ID = ls.LifeStage_ID
            WHERE lsd.IsDeleted = 0
            ORDER BY lsd.LifeStage_Details_ID
        """
        results = db.execute_query(query)

        transformed = []
        for row in results:
            transformed.append({
                'id': row['LifeStage_Details_ID'],
                'lifeStageId': row['LifeStage_ID'],
                'lifeStageName': row['Life_Stage'],
                'prefix': row['Prefix'],
                'suffix': row['Suffix'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            })

        return jsonify({'success': True, 'data': transformed}), 200
    except Exception as e:
        print(f"Get life stage details error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def get_life_stage_details_dropdown():
    """Get life stage details for dropdown (only active)"""
    try:
        query = """
            SELECT lsd.LifeStage_Details_ID,
                   CONCAT(ls.Life_Stage, ' - ', lsd.Prefix, ' ', lsd.Suffix) as DisplayName
            FROM LifeStageDetails lsd
            LEFT JOIN LifeStage ls ON lsd.LifeStage_ID = ls.LifeStage_ID
            WHERE lsd.IsActive = 1 AND lsd.IsDeleted = 0
            ORDER BY lsd.LifeStage_Details_ID
        """
        results = db.execute_query(query)

        transformed = []
        for row in results:
            transformed.append({
                'id': row['LifeStage_Details_ID'],
                'name': row['DisplayName']
            })

        return jsonify({'success': True, 'data': transformed}), 200
    except Exception as e:
        print(f"Get life stage details dropdown error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def get_life_stage_detail(id):
    """Get a specific life stage detail by ID"""
    try:
        query = """
            SELECT lsd.LifeStage_Details_ID, lsd.LifeStage_ID, ls.Life_Stage,
                   lsd.Prefix, lsd.Suffix, lsd.IsActive,
                   lsd.InsertedAt, lsd.UpdatedAt
            FROM LifeStageDetails lsd
            LEFT JOIN LifeStage ls ON lsd.LifeStage_ID = ls.LifeStage_ID
            WHERE lsd.LifeStage_Details_ID = ? AND lsd.IsDeleted = 0
        """
        results = db.execute_query(query, (id,))

        if results and len(results) > 0:
            row = results[0]
            detail = {
                'id': row['LifeStage_Details_ID'],
                'lifeStageId': row['LifeStage_ID'],
                'lifeStageName': row['Life_Stage'],
                'prefix': row['Prefix'],
                'suffix': row['Suffix'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            }
            return jsonify({'success': True, 'data': detail}), 200
        else:
            return jsonify({'success': False, 'error': 'Life stage detail not found'}), 404
    except Exception as e:
        print(f"Get life stage detail error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def create_life_stage_detail():
    """Create a new life stage detail"""
    try:
        data = request.get_json()

        query = """
            INSERT INTO LifeStageDetails (LifeStage_ID, Prefix, Suffix, IsActive, InsertedBy, UpdatedBy)
            VALUES (?, ?, ?, ?, ?, ?)
        """

        params = (
            data.get('lifeStageId'),
            data.get('prefix'),
            data.get('suffix'),
            1 if data.get('isActive', True) else 0,
            '1',
            '1'
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Life stage detail created successfully'
        }), 201

    except Exception as e:
        print(f"Create life stage detail error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def update_life_stage_detail(id):
    """Update a life stage detail"""
    try:
        data = request.get_json()

        query = """
            UPDATE LifeStageDetails
            SET LifeStage_ID = ?, Prefix = ?, Suffix = ?, IsActive = ?,
                UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE LifeStage_Details_ID = ? AND IsDeleted = 0
        """

        params = (
            data.get('lifeStageId'),
            data.get('prefix'),
            data.get('suffix'),
            1 if data.get('isActive', True) else 0,
            '1',
            id
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Life stage detail updated successfully'
        }), 200

    except Exception as e:
        print(f"Update life stage detail error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def toggle_life_stage_detail_status(id):
    """Toggle life stage detail active/inactive status"""
    try:
        data = request.get_json()
        is_active = 1 if data.get('isActive', True) else 0

        query = """
            UPDATE LifeStageDetails
            SET IsActive = ?, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE LifeStage_Details_ID = ? AND IsDeleted = 0
        """

        db.execute_non_query(query, (is_active, '1', id))

        return jsonify({
            'success': True,
            'message': f"Life stage detail {'activated' if is_active else 'deactivated'} successfully"
        }), 200

    except Exception as e:
        print(f"Toggle life stage detail status error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def delete_life_stage_detail(id):
    """Soft delete a life stage detail"""
    try:
        query = """
            UPDATE LifeStageDetails
            SET IsDeleted = 1, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE LifeStage_Details_ID = ?
        """

        db.execute_non_query(query, ('1', id))

        return jsonify({
            'success': True,
            'message': 'Life stage detail deleted successfully'
        }), 200

    except Exception as e:
        print(f"Delete life stage detail error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ============================================================================
# DETAILED INDICATOR ENDPOINTS
# ============================================================================

def get_detailed_indicators():
    """Get all detailed indicators with life stage and indicator names"""
    try:
        query = """
            SELECT di.Detailed_Indicator_ID, di.LifeStage_ID, ls.Life_Stage,
                   di.Indicator_ID, ind.Indicator_Name,
                   di.Signalling, di.Sustaining, di.Strengths, di.IsActive,
                   di.InsertedAt, di.UpdatedAt
            FROM DetailedIndicator di
            LEFT JOIN LifeStage ls ON di.LifeStage_ID = ls.LifeStage_ID
            LEFT JOIN Indicator ind ON di.Indicator_ID = ind.Indicator_ID
            WHERE di.IsDeleted = 0
            ORDER BY di.Detailed_Indicator_ID
        """
        results = db.execute_query(query)

        transformed = []
        for row in results:
            transformed.append({
                'id': row['Detailed_Indicator_ID'],
                'lifeStageId': row['LifeStage_ID'],
                'lifeStageName': row['Life_Stage'],
                'indicatorId': row['Indicator_ID'],
                'indicatorName': row['Indicator_Name'],
                'signalling': row['Signalling'],
                'sustaining': row['Sustaining'],
                'strengths': row['Strengths'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            })

        return jsonify({'success': True, 'data': transformed}), 200
    except Exception as e:
        print(f"Get detailed indicators error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def get_detailed_indicator(id):
    """Get a specific detailed indicator by ID"""
    try:
        query = """
            SELECT di.Detailed_Indicator_ID, di.LifeStage_ID, ls.Life_Stage,
                   di.Indicator_ID, ind.Indicator_Name,
                   di.Signalling, di.Sustaining, di.Strengths, di.IsActive,
                   di.InsertedAt, di.UpdatedAt
            FROM DetailedIndicator di
            LEFT JOIN LifeStage ls ON di.LifeStage_ID = ls.LifeStage_ID
            LEFT JOIN Indicator ind ON di.Indicator_ID = ind.Indicator_ID
            WHERE di.Detailed_Indicator_ID = ? AND di.IsDeleted = 0
        """
        results = db.execute_query(query, (id,))

        if results and len(results) > 0:
            row = results[0]
            detail = {
                'id': row['Detailed_Indicator_ID'],
                'lifeStageId': row['LifeStage_ID'],
                'lifeStageName': row['Life_Stage'],
                'indicatorId': row['Indicator_ID'],
                'indicatorName': row['Indicator_Name'],
                'signalling': row['Signalling'],
                'sustaining': row['Sustaining'],
                'strengths': row['Strengths'],
                'isActive': bool(row['IsActive']),
                'insertedAt': row['InsertedAt'].isoformat() if row['InsertedAt'] else None,
                'updatedAt': row['UpdatedAt'].isoformat() if row['UpdatedAt'] else None
            }
            return jsonify({'success': True, 'data': detail}), 200
        else:
            return jsonify({'success': False, 'error': 'Detailed indicator not found'}), 404
    except Exception as e:
        print(f"Get detailed indicator error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def create_detailed_indicator():
    """Create a new detailed indicator"""
    try:
        data = request.get_json()

        query = """
            INSERT INTO DetailedIndicator (LifeStage_ID, Indicator_ID, Signalling, Sustaining, Strengths, IsActive, InsertedBy, UpdatedBy)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """

        params = (
            data.get('lifeStageId'),
            data.get('indicatorId'),
            data.get('signalling'),
            data.get('sustaining'),
            data.get('strengths'),
            1 if data.get('isActive', True) else 0,
            '1',
            '1'
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Detailed indicator created successfully'
        }), 201

    except Exception as e:
        print(f"Create detailed indicator error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def update_detailed_indicator(id):
    """Update a detailed indicator"""
    try:
        data = request.get_json()

        query = """
            UPDATE DetailedIndicator
            SET LifeStage_ID = ?, Indicator_ID = ?, Signalling = ?, Sustaining = ?, Strengths = ?, IsActive = ?,
                UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE Detailed_Indicator_ID = ? AND IsDeleted = 0
        """

        params = (
            data.get('lifeStageId'),
            data.get('indicatorId'),
            data.get('signalling'),
            data.get('sustaining'),
            data.get('strengths'),
            1 if data.get('isActive', True) else 0,
            '1',
            id
        )

        db.execute_non_query(query, params)

        return jsonify({
            'success': True,
            'message': 'Detailed indicator updated successfully'
        }), 200

    except Exception as e:
        print(f"Update detailed indicator error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def toggle_detailed_indicator_status(id):
    """Toggle detailed indicator active/inactive status"""
    try:
        data = request.get_json()
        is_active = 1 if data.get('isActive', True) else 0

        query = """
            UPDATE DetailedIndicator
            SET IsActive = ?, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE Detailed_Indicator_ID = ? AND IsDeleted = 0
        """

        db.execute_non_query(query, (is_active, '1', id))

        return jsonify({
            'success': True,
            'message': f"Detailed indicator {'activated' if is_active else 'deactivated'} successfully"
        }), 200

    except Exception as e:
        print(f"Toggle detailed indicator status error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

def delete_detailed_indicator(id):
    """Soft delete a detailed indicator"""
    try:
        query = """
            UPDATE DetailedIndicator
            SET IsDeleted = 1, UpdatedAt = GETDATE(), UpdatedBy = ?
            WHERE Detailed_Indicator_ID = ?
        """

        db.execute_non_query(query, ('1', id))

        return jsonify({
            'success': True,
            'message': 'Detailed indicator deleted successfully'
        }), 200

    except Exception as e:
        print(f"Delete detailed indicator error: {traceback.format_exc()}")
        return jsonify({'success': False, 'error': str(e)}), 500

