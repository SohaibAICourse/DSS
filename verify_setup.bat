@echo off
echo ========================================
echo OBIR Setup Verification
echo ========================================
echo.

echo Checking prerequisites...
echo.

REM Check Python
echo [1/5] Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [X] Python is NOT installed
    echo     Please install Python 3.8 or higher
    set /a errors+=1
) else (
    python --version
    echo [OK] Python is installed
)
echo.

REM Check Node.js
echo [2/5] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [X] Node.js is NOT installed
    echo     Please install Node.js 16 or higher
    set /a errors+=1
) else (
    node --version
    echo [OK] Node.js is installed
)
echo.

REM Check npm
echo [3/5] Checking npm installation...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [X] npm is NOT installed
    set /a errors+=1
) else (
    npm --version
    echo [OK] npm is installed
)
echo.

REM Check backend files
echo [4/5] Checking backend files...
if exist "backend\app.py" (
    echo [OK] backend\app.py exists
) else (
    echo [X] backend\app.py is missing
    set /a errors+=1
)

if exist "backend\database.py" (
    echo [OK] backend\database.py exists
) else (
    echo [X] backend\database.py is missing
    set /a errors+=1
)

if exist "backend\requirements.txt" (
    echo [OK] backend\requirements.txt exists
) else (
    echo [X] backend\requirements.txt is missing
    set /a errors+=1
)

if exist "backend\.env" (
    echo [OK] backend\.env exists
) else (
    echo [X] backend\.env is missing
    set /a errors+=1
)
echo.

REM Check frontend files
echo [5/5] Checking frontend files...
if exist "package.json" (
    echo [OK] package.json exists
) else (
    echo [X] package.json is missing
    set /a errors+=1
)

if exist "src\services\api.ts" (
    echo [OK] src\services\api.ts exists
) else (
    echo [X] src\services\api.ts is missing
    set /a errors+=1
)

if exist ".env" (
    echo [OK] .env exists
) else (
    echo [X] .env is missing
    set /a errors+=1
)
echo.

echo ========================================
echo Testing Python dependencies...
echo ========================================
cd backend
pip show flask >nul 2>&1
if %errorlevel% neq 0 (
    echo [X] Flask is NOT installed
    echo     Run: pip install -r requirements.txt
    set /a errors+=1
) else (
    echo [OK] Flask is installed
)

pip show pyodbc >nul 2>&1
if %errorlevel% neq 0 (
    echo [X] pyodbc is NOT installed
    echo     Run: pip install -r requirements.txt
    set /a errors+=1
) else (
    echo [OK] pyodbc is installed
)
cd ..
echo.

echo ========================================
echo Verification Complete
echo ========================================
if defined errors (
    echo.
    echo [!] Found %errors% issue(s)
    echo     Please fix the issues above before running the application
    echo.
) else (
    echo.
    echo [OK] All checks passed!
    echo     You can now run the application using start_all.bat
    echo.
)

pause

