@echo off
echo Adding demo data (skipped automatically if data already exists)...
call npm run seed
echo.
echo Starting CampusLoop. Open http://localhost:5173 in your browser.
echo Keep this window open. Close it to stop the app.
call npm run dev
pause
