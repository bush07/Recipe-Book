@echo off
echo ============================================
echo   Recipe Book - Starting Application
echo ============================================
echo.

echo [1/2] Installing backend dependencies...
cd backend
call npm install
echo.

echo [2/2] Installing frontend dependencies...
cd ..\frontend
call npm install
echo.

echo ============================================
echo   Starting servers...
echo   Backend  : http://localhost:5000
echo   Frontend : http://localhost:3000
echo ============================================
echo.
echo Credentials:
echo   Admin  : admin / Admin@123
echo   Member : member1 / Ali19950520@
echo.
echo Press Ctrl+C in each window to stop.
echo.

:: Start backend in new window
start "Recipe Book - Backend" cmd /k "cd /d %~dp0backend && npm start"

:: Wait 2 seconds for backend to start
timeout /t 2 /nobreak >nul

:: Start frontend in new window  
start "Recipe Book - Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo Both servers are starting in separate windows.
echo Open http://localhost:3000 in your browser.
pause
