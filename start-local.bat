@echo off
echo Starting FIT AAJ Local Development...

echo.
echo 1. Starting Backend on port 8082...
cd fit-aaj-backend
start "Backend" cmd /k "mvn spring-boot:run"

echo.
echo 2. Waiting 10 seconds for backend to start...
timeout /t 10 /nobreak > nul

echo.
echo 3. Starting Frontend on port 5173...
cd ..\fit-aaj-frontend
start "Frontend" cmd /k "npm run dev"

echo.
echo ✅ Development servers starting...
echo Backend: http://localhost:8082
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit...
pause > nul
