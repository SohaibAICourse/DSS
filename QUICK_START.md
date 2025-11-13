# OBIR Quick Start Guide

## 🚀 Get Started in 5 Minutes

This guide will help you quickly set up and run the OBIR application with Python backend and SQL Server database.

## Prerequisites Checklist

- [ ] SQL Server installed and running on `dbserver-local`
- [ ] Python 3.8+ installed
- [ ] Node.js 16+ installed
- [ ] Microsoft ODBC Driver 17 for SQL Server installed

## Step-by-Step Setup

### 1️⃣ Database Setup (5 minutes)

**Create the database:**
```sql
CREATE DATABASE OBIRDSS;
```

**Run the schema script:**
```bash
cd backend
sqlcmd -S dbserver-local -U OBIR -P "OBIR@123$OBIR" -d OBIRDSS -i database_schema.sql
```

Or manually execute `backend/database_schema.sql` in SQL Server Management Studio.

### 2️⃣ Backend Setup (2 minutes)

**Install dependencies:**
```bash
cd backend
pip install -r requirements.txt
```

**Test the connection:**
```bash
python test_connection.py
```

You should see:
```
✓ Database connection successful!
✓ All tables exist
✓ Default users created
```

### 3️⃣ Frontend Setup (2 minutes)

**Install dependencies:**
```bash
cd ..
npm install
```

### 4️⃣ Start the Application (1 minute)

**Option A: Start everything at once**
```bash
start_all.bat
```

**Option B: Start separately**

Terminal 1 (Backend):
```bash
cd backend
python app.py
```

Terminal 2 (Frontend):
```bash
npm run dev
```

### 5️⃣ Access the Application

Open your browser and navigate to:
```
http://localhost:8080
```

**Login with default credentials:**
- **Admin**: username=`admin`, password=`admin`
- **Client**: username=`client`, password=`client`

## 🎯 What You Get

### Backend API (Port 5000)
- ✅ RESTful API with Flask
- ✅ SQL Server connectivity via pyodbc
- ✅ CORS enabled for React frontend
- ✅ Complete CRUD operations for all entities

### Frontend (Port 8080)
- ✅ React + TypeScript + Vite
- ✅ API service configured
- ✅ Ready to communicate with Python backend

### Database
- ✅ 7 tables created
- ✅ Default users and roles
- ✅ SQL Server Authentication

## 📁 Project Structure

```
OBIR/
├── backend/                    # Python Flask Backend
│   ├── app.py                 # Main Flask application
│   ├── database.py            # Database connection module
│   ├── requirements.txt       # Python dependencies
│   ├── .env                   # Database credentials
│   ├── database_schema.sql    # SQL Server schema
│   ├── test_connection.py     # Connection test script
│   └── start.bat              # Backend startup script
│
├── src/                       # React Frontend
│   ├── services/
│   │   └── api.ts            # API service for backend
│   ├── components/           # React components
│   ├── pages/                # Page components
│   └── hooks/                # Custom hooks
│
├── .env                       # Frontend environment variables
├── start_all.bat             # Start both servers
├── SETUP_GUIDE.md            # Detailed setup guide
├── BACKEND_INTEGRATION.md    # Integration documentation
└── QUICK_START.md            # This file
```

## 🔌 API Endpoints

Test the API:
```bash
# Health check
curl http://localhost:5000/api/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"admin\"}"

# Get indicators
curl http://localhost:5000/api/indicators
```

## 🗄️ Database Tables

| Table | Description |
|-------|-------------|
| users | User accounts |
| user_roles | User role assignments |
| roles | Role definitions |
| personal_details | Client personal information |
| indicators | Indicator definitions |
| life_stages | Life stage definitions |
| attribution_forms | Attribution form definitions |

## 🔧 Configuration Files

### Backend Configuration (`backend/.env`)
```env
DB_SERVER=dbserver-local
DB_NAME=OBIR
DB_USER=OBIR
DB_PASSWORD=OBIR@123$OBIR
DB_DRIVER=ODBC Driver 17 for SQL Server
```

### Frontend Configuration (`.env`)
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## ✅ Verification Steps

1. **Backend is running:**
   - Visit: http://localhost:5000/api/health
   - Should return: `{"status": "healthy", "message": "API and database connection successful"}`

2. **Frontend is running:**
   - Visit: http://localhost:8080
   - Should see the OBIR login page

3. **Database is connected:**
   - Run: `cd backend && python test_connection.py`
   - All tests should pass

4. **API integration works:**
   - Login to the application
   - Navigate to Dashboard
   - Statistics should load from the database

## 🐛 Common Issues

### Issue: "ODBC Driver not found"
**Solution:** Install Microsoft ODBC Driver 17 for SQL Server
- Download: https://docs.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server

### Issue: "Cannot connect to database"
**Solution:** 
- Verify SQL Server is running
- Check credentials in `backend/.env`
- Ensure SQL Server Authentication is enabled

### Issue: "Port 5000 already in use"
**Solution:** 
- Stop other applications using port 5000
- Or change the port in `backend/app.py` and update `.env`

### Issue: "CORS errors in browser"
**Solution:**
- Ensure backend is running on port 5000
- Check CORS configuration in `backend/app.py`

### Issue: "Module not found" errors
**Solution:**
```bash
# Backend
cd backend
pip install -r requirements.txt

# Frontend
npm install
```

## 📚 Additional Resources

- **Detailed Setup:** See `SETUP_GUIDE.md`
- **Integration Details:** See `BACKEND_INTEGRATION.md`
- **Backend API:** See `backend/README.md`
- **Database Schema:** See `backend/database_schema.sql`

## 🔐 Security Notes

⚠️ **For Development Only**

The default setup uses simple passwords and no encryption. For production:

1. Change all default passwords
2. Use environment variables for secrets
3. Enable HTTPS
4. Implement JWT authentication
5. Add input validation
6. Enable SQL Server SSL/TLS
7. Use a production WSGI server

## 🎉 Next Steps

1. **Customize the database schema** to match your requirements
2. **Add more API endpoints** in `backend/app.py`
3. **Update React components** to use the API service
4. **Implement authentication** with JWT tokens
5. **Add data validation** on both frontend and backend

## 💡 Tips

- Use `start_all.bat` for quick development
- Check `backend/test_connection.py` if database issues occur
- Monitor backend console for API errors
- Use browser DevTools Network tab to debug API calls

## 🆘 Need Help?

If you encounter issues:

1. Check the troubleshooting section in `SETUP_GUIDE.md`
2. Run `python backend/test_connection.py` to diagnose database issues
3. Check backend console for error messages
4. Verify all prerequisites are installed

---

**Happy Coding! 🚀**

