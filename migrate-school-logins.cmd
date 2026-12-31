@echo off
setlocal EnableExtensions
echo.
echo SCHOOL AXIS - MIGRATE EXISTING SCHOOL LOGIN IDs
echo ------------------------------------------------
echo This creates username indexes only. It does not create or read user passwords.
echo Do not share the Firebase service-account JSON file.
echo.
set /p SERVICE_JSON=Enter full path to Firebase service-account JSON file (without quotes): 
if not exist "%SERVICE_JSON%" (echo Service-account file not found. Nothing was changed.& pause & exit /b 2)
set "GOOGLE_APPLICATION_CREDENTIALS=%SERVICE_JSON%"
pushd "%~dp0functions"
if errorlevel 1 (echo Could not open functions folder.& pause & exit /b 3)
call npm install
if errorlevel 1 (echo npm install failed. Install Node.js 22 LTS and try again.& popd & pause & exit /b 4)
node migrate-login-ids.js
if errorlevel 1 (echo Migration failed. Read OTP_SETUP_GUIDE_MR.md.& popd & pause & exit /b 5)
echo.
echo Existing login IDs are indexed. Users must verify their registered phone by OTP and set a password.
popd
pause
