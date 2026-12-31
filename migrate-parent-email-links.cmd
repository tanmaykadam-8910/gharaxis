@echo off
setlocal EnableExtensions

echo.
echo SCHOOL AXIS - MIGRATE FAMILY EMAIL LINKS
echo -----------------------------------------
echo Run this once after you have filled Parent Email for existing Student Profiles.
echo Do not share the Service Account JSON file.
echo.
set /p SERVICE_JSON=Enter full path to Firebase service-account JSON file (without quotes):
if not exist "%SERVICE_JSON%" (echo Service-account file not found. Nothing was changed.& pause & exit /b 2)
set "GOOGLE_APPLICATION_CREDENTIALS=%SERVICE_JSON%"
pushd "%~dp0functions"
if errorlevel 1 (echo Could not open functions folder.& pause & exit /b 3)
call npm install
if errorlevel 1 (echo npm install failed. Install Node.js 22 LTS and retry.& popd & pause & exit /b 4)
node migrate-parent-email-links.js
if errorlevel 1 (echo Family email link migration failed.& popd & pause & exit /b 5)
popd
echo.
echo Done. Parents can now sign in with a verified email and choose linked students.
pause
