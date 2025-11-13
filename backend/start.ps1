# OBIR Backend Server Startup Script (PowerShell)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting OBIR Backend Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Python is installed
Write-Host "Checking Python installation..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✓ $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Python is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Python 3.8 or higher" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Install dependencies
Write-Host "Installing Python dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt

if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Dependencies installed successfully" -ForegroundColor Green
Write-Host ""

# Test database connection
Write-Host "Testing database connection..." -ForegroundColor Yellow
python test_connection.py

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "⚠ Database connection test failed" -ForegroundColor Yellow
    Write-Host "The server will start, but database operations may fail" -ForegroundColor Yellow
    Write-Host "Please check your database configuration in .env file" -ForegroundColor Yellow
    Write-Host ""
    $continue = Read-Host "Do you want to continue? (y/n)"
    if ($continue -ne 'y') {
        exit 1
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting Flask Server..." -ForegroundColor Cyan
Write-Host "Backend API: http://localhost:5000" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Start Flask server
python app.py

