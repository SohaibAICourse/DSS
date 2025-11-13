@echo off
echo ========================================
echo Starting OBIR Application
echo ========================================
echo.

echo Starting Backend Server...
start "OBIR Backend" cmd /k "cd backend && python app.py"

timeout /t 3 /nobreak > nul

echo Starting Frontend Server...
start "OBIR Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:8080
echo ========================================
echo.
echo Press any key to stop all servers...
pause > nul

echo Stopping servers...
taskkill /FI "WindowTitle eq OBIR Backend*" /T /F
taskkill /FI "WindowTitle eq OBIR Frontend*" /T /F

