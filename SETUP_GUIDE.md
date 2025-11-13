# OBIR Application Setup Guide

This guide will help you set up the OBIR application with React frontend and Python backend connected to SQL Server database.

## Architecture Overview

- **Frontend**: React + TypeScript + Vite (Port 8080)
- **Backend**: Python Flask API (Port 5000)
- **Database**: Microsoft SQL Server (dbserver-local)

## Prerequisites

### 1. SQL Server Setup
- SQL Server instance running on `dbserver-local`
- SQL Server Authentication enabled
- Database name: `OBIRDSS`
- Username: `OBIR`
- Password: `OBIR@123$OBIR`

### 2. ODBC Driver
Install Microsoft ODBC Driver for SQL Server:
- Download from: https://docs.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server
- Install "ODBC Driver 17 for SQL Server" or later

### 3. Python
- Python 3.8 or higher
- pip package manager

### 4. Node.js
- Node.js 16 or higher
- npm package manager

## Installation Steps

### Step 1: Database Setup

1. Connect to your SQL Server instance using SQL Server Management Studio (SSMS) or Azure Data Studio

2. Create the OBIRDSS database if it doesn't exist:
```sql
CREATE DATABASE OBIRDSS;
```

3. Run the database schema script:
```bash
# Navigate to backend directory
cd backend

# Execute the SQL script in SSMS or run:
sqlcmd -S dbserver-local -U OBIR -P "OBIR@123$OBIR" -d OBIRDSS -i database_schema.sql
```

This will create all necessary tables and insert default users:
- Admin user: username=`admin`, password=`admin`
- Client user: username=`client`, password=`client`

### Step 2: Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Verify the `.env` file contains correct database credentials:
```
DB_SERVER=dbserver-local
DB_NAME=OBIR
DB_USER=OBIR
DB_PASSWORD=OBIR@123$OBIR
DB_DRIVER=ODBC Driver 17 for SQL Server
```

4. Test the database connection:
```bash
python -c "from database import db; db.connect(); print('Connection successful!')"
```

5. Start the backend server:
```bash
python app.py
```

Or use the startup script:
```bash
start.bat
```

The backend API will be available at `http://localhost:5000`

### Step 3: Frontend Setup

1. Navigate to the project root directory:
```bash
cd ..
```

2. Install Node.js dependencies:
```bash
npm install
```

3. Verify the `.env` file contains the API URL:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

4. Start the React development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:8080`

## Testing the Setup

### 1. Test Backend API

Open a browser or use curl to test the health endpoint:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "message": "API and database connection successful"
}
```

### 2. Test Frontend

1. Open browser and navigate to `http://localhost:8080`
2. You should see the OBIR login page
3. Login with default credentials:
   - Username: `admin`
   - Password: `admin`

### 3. Test API Integration

After logging in as admin:
1. Navigate to Dashboard - should display statistics
2. Navigate to Admin > Indicators - should load indicators list
3. Navigate to Admin > Life Stages - should load life stages list

## API Endpoints

### Authentication
- `POST /api/auth/login` - User authentication

### Personal Details
- `GET /api/personal-details` - List all personal details
- `GET /api/personal-details/<id>` - Get specific record
- `POST /api/personal-details` - Create new record
- `PUT /api/personal-details/<id>` - Update record
- `DELETE /api/personal-details/<id>` - Delete record

### Indicators
- `GET /api/indicators` - List all indicators
- `POST /api/indicators` - Create indicator
- `PUT /api/indicators/<id>` - Update indicator
- `DELETE /api/indicators/<id>` - Delete indicator

### Life Stages
- `GET /api/life-stages` - List all life stages
- `POST /api/life-stages` - Create life stage
- `PUT /api/life-stages/<id>` - Update life stage
- `DELETE /api/life-stages/<id>` - Delete life stage

### Attribution Forms
- `GET /api/attribution-forms` - List all forms
- `POST /api/attribution-forms` - Create form

### Roles
- `GET /api/roles` - List all roles
- `POST /api/roles` - Create role

### Dashboard
- `GET /api/dashboard/stats` - Get statistics

## Troubleshooting

### Backend Issues

**Problem**: `pyodbc.Error: ('08001', '[08001] [Microsoft][ODBC Driver 17 for SQL Server]...')`
- **Solution**: Check SQL Server is running and accessible
- Verify server name, username, and password in `.env`
- Ensure SQL Server Authentication is enabled

**Problem**: `ModuleNotFoundError: No module named 'flask'`
- **Solution**: Install dependencies: `pip install -r requirements.txt`

**Problem**: ODBC Driver not found
- **Solution**: Install Microsoft ODBC Driver 17 for SQL Server

### Frontend Issues

**Problem**: API calls failing with CORS errors
- **Solution**: Ensure backend is running on port 5000
- Check CORS configuration in `backend/app.py`

**Problem**: `VITE_API_BASE_URL is not defined`
- **Solution**: Restart the Vite dev server after modifying `.env`

### Database Issues

**Problem**: Tables not found
- **Solution**: Run the `database_schema.sql` script

**Problem**: Login fails with valid credentials
- **Solution**: Check if default users were created in the database
- Verify the `users` and `user_roles` tables have data

## Development Workflow

1. **Start Backend**: Run `python app.py` in the `backend` directory
2. **Start Frontend**: Run `npm run dev` in the project root
3. **Make Changes**: 
   - Backend changes: Modify Python files, Flask auto-reloads
   - Frontend changes: Modify React files, Vite hot-reloads
4. **Test**: Use browser and API testing tools

## Production Deployment

For production deployment:

1. **Backend**:
   - Use a production WSGI server (e.g., Gunicorn, uWSGI)
   - Set `debug=False` in `app.py`
   - Use environment variables for sensitive data
   - Enable HTTPS

2. **Frontend**:
   - Build production bundle: `npm run build`
   - Serve static files with a web server (e.g., Nginx, Apache)
   - Update `VITE_API_BASE_URL` to production API URL

3. **Database**:
   - Use strong passwords
   - Enable SSL/TLS connections
   - Regular backups
   - Proper user permissions

## Support

For issues or questions, please refer to:
- Backend README: `backend/README.md`
- Database Schema: `backend/database_schema.sql`
- API Service: `src/services/api.ts`

