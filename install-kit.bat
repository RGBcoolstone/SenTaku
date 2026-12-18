@echo off
setlocal
echo.
echo SenTaku kit installer
echo =====================
echo This copies the kit into your Next.js project.
echo.
set /p TARGET=Paste the full path of your PROJECT folder (the one that has node_modules) and press Enter: 
set TARGET=%TARGET:"=%
if not exist "%TARGET%\package.json" (
  echo.
  echo That folder has no package.json, so it is not the Next.js project.
  echo Look for the folder that npx create-next-app made, and try again.
  pause
  exit /b 1
)
if not exist "%TARGET%\src\app" (
  echo.
  echo That folder has no src\app. When create-next-app asked about a src directory, the answer must be Yes.
  pause
  exit /b 1
)
echo.
echo Copying...
xcopy "%~dp0src" "%TARGET%\src" /E /Y /I /Q
xcopy "%~dp0public" "%TARGET%\public" /E /Y /I /Q
xcopy "%~dp0docs" "%TARGET%\docs" /E /Y /I /Q
copy /Y "%~dp0firestore.rules" "%TARGET%\firestore.rules" >nul
copy /Y "%~dp0.env.local.example" "%TARGET%\.env.local.example" >nul
rem The old Home page (from step 1) moved to src\app\(app)\home. Remove the old copy so two pages don't claim the same address.
if exist "%TARGET%\src\app\(app)\page.tsx" del "%TARGET%\src\app\(app)\page.tsx"
echo.
echo Done. Your .env.local was not touched.
echo Next: publish the new firestore.rules in the Firebase console (see README.md).
pause
