# OBIR Backend API

Python Flask backend server for OBIR application with SQL Server database connectivity.

## Prerequisites

- Python 3.8 or higher
- SQL Server ODBC Driver 17 (or compatible version)
- SQL Server database instance running

## Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Configure database connection (backend/.env or project root .env):
   - Recommended: create `backend/.env` so the backend can load it directly
   - Required variables:
     - `DB_SERVER` (e.g., `127.0.0.1,1433` or `localhost\\SQLEXPRESS` or your server name)
     - `DB_NAME` (e.g., `OBIRDSS`)
     - `DB_USER` and `DB_PASSWORD` (omit both and set `DB_TRUSTED_CONNECTION=1` to use Windows auth)
   - Optional variables:
     - `DB_DRIVER` = "ODBC Driver 18 for SQL Server" or "ODBC Driver 17 for SQL Server" (auto-detected if omitted)
     - `DB_TRUSTED_CONNECTION` = `0` or `1` (default `0`)
     - `DB_TRUST_CERT` = `1` to trust server certificate in dev (useful with Driver 18, default `1`)
     - `DB_CONNECT_TIMEOUT` = seconds (default `5`)
   - Example:
     ```ini
     DB_SERVER=127.0.0.1,1433
     DB_NAME=OBIRDSS
     DB_USER=OBIR
     DB_PASSWORD=OBIR@123$OBIR
     DB_DRIVER=ODBC Driver 17 for SQL Server
     ```

## Running the Server

Start the Flask development server:
```bash
python app.py
```

The server will run on `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /api/health` - Check API and database connectivity

### Authentication
- `POST /api/auth/login` - User login

### Personal Details
- `GET /api/personal-details` - Get all personal details
- `GET /api/personal-details/<id>` - Get specific personal detail
- `POST /api/personal-details` - Create new personal detail
- `PUT /api/personal-details/<id>` - Update personal detail
- `DELETE /api/personal-details/<id>` - Delete personal detail

### Indicators
- `GET /api/indicators` - Get all indicators
- `POST /api/indicators` - Create new indicator
- `PUT /api/indicators/<id>` - Update indicator
- `DELETE /api/indicators/<id>` - Delete indicator

### Life Stages
- `GET /api/life-stages` - Get all life stages
- `POST /api/life-stages` - Create new life stage
- `PUT /api/life-stages/<id>` - Update life stage
- `DELETE /api/life-stages/<id>` - Delete life stage

### Attribution Forms
- `GET /api/attribution-forms` - Get all attribution forms
- `POST /api/attribution-forms` - Create new attribution form

### Roles
- `GET /api/roles` - Get all roles
- `POST /api/roles` - Create new role

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Database Schema

The backend expects the following tables in SQL Server:
- `users` - User accounts
- `user_roles` - User role assignments
- `personal_details` - Client personal information
- `indicators` - Indicator definitions
- `life_stages` - Life stage definitions
- `attribution_forms` - Attribution form definitions
- `roles` - Role definitions

## CORS Configuration

The API is configured to accept requests from:
- http://localhost:8080
- http://[::]:8080

## Error Handling

All endpoints return JSON responses with appropriate HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 404: Not Found
- 500: Internal Server Error

