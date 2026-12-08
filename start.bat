@echo off
chcp 65001 >nul
setlocal
set "NODE_DIR=%USERPROFILE%\.local\node"
if exist "%NODE_DIR%\node.exe" set "PATH=%NODE_DIR%;%PATH%"
cd /d "%~dp0"
echo ============================================
echo   AL-LAQTA Full-Stack Server (http://localhost:3000)
echo   Admin Dashboard: http://localhost:3000/admin
echo ============================================
npm.cmd run start
pause
