@echo off
setlocal EnableExtensions
echo.
echo SCHOOL AXIS - CONNECT SUPER ADMIN MOBILE
echo -----------------------------------------
echo This command assigns the Super Admin role and creates the initial username/password.
echo Do not share OTP codes or your service-account JSON file.
echo.
set /p OWNER_PHONE=Enter owner mobile in +91XXXXXXXXXX format: 
if "%OWNER_PHONE:~0,3%" NEQ "+91" (echo Number must start with +91.& pause & exit /b 2)
set /p SERVICE_JSON=Enter full path to Firebase service-account JSON file (without quotes): 
if not exist "%SERVICE_JSON%" (echo Service-account file not found. Nothing was changed.& pause & exit /b 3)
set "GOOGLE_APPLICATION_CREDENTIALS=%SERVICE_JSON%"
pushd "%~dp0functions"
if errorlevel 1 (echo Could not open functions folder.& pause & exit /b 4)
echo.
echo Installing required Firebase Admin SDK...
call npm install
if errorlevel 1 (echo npm install failed. Install Node.js 22 LTS and try again.& popd & pause & exit /b 5)
echo.
echo Assigning Super Admin custom claim to %OWNER_PHONE% ...
node set-super-admin.js "%OWNER_PHONE%" tanmay 8910
if errorlevel 1 (echo. & echo Super Admin setup failed. Read OTP_SETUP_GUIDE_MR.md.& popd & pause & exit /b 6)
echo.
echo SUCCESS. Initial login ID: tanmay | Temporary password: 8910 (change immediately).
echo Sign in at https://YOUR-HOST/super-admin.html. Mobile OTP reset is also available.
popd
pause
