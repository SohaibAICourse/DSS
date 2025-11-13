# Backend Integration Summary

## Overview

The OBIR application has been configured to use a Python Flask backend server that connects to a local SQL Server database. This document summarizes the integration and provides quick reference information.

## Architecture

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│  React Frontend │ ◄─────► │  Python Flask   │ ◄─────► │   SQL Server    │
│  (Port 8080)    │   API   │  Backend API    │  ODBC   │  (dbserver-     │
│                 │         │  (Port 5000)    │         │   local)        │
└─────────────────┘         └─────────────────┘         └─────────────────┘
```

## Files Created

### Backend Files
- `backend/app.py` - Main Flask application with API endpoints
- `backend/database.py` - Database connection and query execution module
- `backend/requirements.txt` - Python dependencies
- `backend/.env` - Database configuration (credentials)
- `backend/database_schema.sql` - SQL Server database schema
- `backend/test_connection.py` - Database connection test script
- `backend/start.bat` - Backend startup script
- `backend/README.md` - Backend documentation
- `backend/.gitignore` - Git ignore rules for backend

### Frontend Files
- `src/services/api.ts` - API service for communicating with Python backend
- `.env` - Updated with `VITE_API_BASE_URL` configuration

### Documentation
- `SETUP_GUIDE.md` - Complete setup and installation guide
- `BACKEND_INTEGRATION.md` - This file
- `start_all.bat` - Script to start both frontend and backend

## Database Configuration

**Server**: dbserver-local
**Database**: OBIRDSS
**Authentication**: SQL Server Authentication
**Username**: OBIR
**Password**: OBIR@123$OBIR

## Quick Start

### Option 1: Start Everything at Once
```bash
start_all.bat
```

### Option 2: Start Separately

**Backend:**
```bash
cd backend
python app.py
```

**Frontend:**
```bash
npm run dev
```

## API Endpoints Summary

| Category | Method | Endpoint | Description |
|----------|--------|----------|-------------|
| Health | GET | `/api/health` | Check API status |
| Auth | POST | `/api/auth/login` | User login |
| Personal Details | GET | `/api/personal-details` | List all |
| Personal Details | GET | `/api/personal-details/<id>` | Get one |
| Personal Details | POST | `/api/personal-details` | Create |
| Personal Details | PUT | `/api/personal-details/<id>` | Update |
| Personal Details | DELETE | `/api/personal-details/<id>` | Delete |
| Indicators | GET | `/api/indicators` | List all |
| Indicators | POST | `/api/indicators` | Create |
| Indicators | PUT | `/api/indicators/<id>` | Update |
| Indicators | DELETE | `/api/indicators/<id>` | Delete |
| Life Stages | GET | `/api/life-stages` | List all |
| Life Stages | POST | `/api/life-stages` | Create |
| Life Stages | PUT | `/api/life-stages/<id>` | Update |
| Life Stages | DELETE | `/api/life-stages/<id>` | Delete |
| Attribution Forms | GET | `/api/attribution-forms` | List all |
| Attribution Forms | POST | `/api/attribution-forms` | Create |
| Roles | GET | `/api/roles` | List all |
| Roles | POST | `/api/roles` | Create |
| Dashboard | GET | `/api/dashboard/stats` | Get statistics |

## Database Tables

The following tables are created by `database_schema.sql`:

1. **users** - User accounts
   - id, username, password, full_name, email, is_active, created_at, updated_at

2. **user_roles** - User role assignments
   - id, user_id, role, created_at

3. **roles** - Role definitions
   - id, name, description, permissions, created_at, updated_at

4. **personal_details** - Client personal information
   - id, user_id, first_name, last_name, date_of_birth, gender, email, phone, address, city, state, postal_code, country, emergency_contact_name, emergency_contact_phone, notes, created_at, updated_at

5. **indicators** - Indicator definitions
   - id, name, description, category, is_active, created_at, updated_at

6. **life_stages** - Life stage definitions
   - id, name, description, sequence_order, is_active, created_at, updated_at

7. **attribution_forms** - Attribution form definitions
   - id, name, description, is_active, created_at, updated_at

## Default Users

Two default users are created:

1. **Admin User**
   - Username: `admin`
   - Password: `admin`
   - Role: admin

2. **Client User**
   - Username: `client`
   - Password: `client`
   - Role: client

## Testing the Setup

### 1. Test Database Connection
```bash
cd backend
python test_connection.py
```

### 2. Test API Health
```bash
curl http://localhost:5000/api/health
```

### 3. Test Login
```bash
curl -X POST http://localhost:5000/api/health -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"admin\"}"
```

## Python Dependencies

- **Flask** (3.0.0) - Web framework
- **Flask-CORS** (4.0.0) - Cross-Origin Resource Sharing
- **pyodbc** (5.0.1) - SQL Server ODBC driver
- **python-dotenv** (1.0.0) - Environment variable management

## Security Notes

⚠️ **Important for Production:**

1. Change default passwords in the database
2. Use environment variables for sensitive data
3. Enable HTTPS for API communication
4. Implement proper authentication tokens (JWT)
5. Add input validation and sanitization
6. Enable SQL Server SSL/TLS connections
7. Set `debug=False` in Flask app
8. Use a production WSGI server (Gunicorn, uWSGI)

## Next Steps

To integrate the Python backend with your React components:

1. Import the API service:
   ```typescript
   import api from '@/services/api';
   ```

2. Replace Supabase calls with API calls:
   ```typescript
   // Old (Supabase)
   const { data } = await supabase.from('indicators').select('*');
   
   // New (Python API)
   const { data } = await api.getIndicators();
   ```

3. Update authentication logic in `src/hooks/useAuth.tsx` to use the new API

4. Update data fetching in components to use the API service

## Troubleshooting

See `SETUP_GUIDE.md` for detailed troubleshooting steps.

Common issues:
- ODBC Driver not installed
- SQL Server not accessible
- Incorrect credentials
- Port conflicts (5000 or 8080 already in use)
- CORS errors (backend not running)

## Support

For detailed setup instructions, refer to:
- `SETUP_GUIDE.md` - Complete setup guide
- `backend/README.md` - Backend-specific documentation
- `backend/database_schema.sql` - Database structure

