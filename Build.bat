@echo off
cd /d "%~dp0"
echo Instalando dependencias...
call npm install
if errorlevel 1 (
  echo Falha no npm install.
  pause
  exit /b 1
)
echo.
echo Buildando o Moss...
call npm run build
if errorlevel 1 (
  echo Falha no build.
  pause
  exit /b 1
)
echo.
echo PackArrumando...
cd /d "%~dp0"
node scripts/patch_exe.js
if errorlevel 1 (
  echo Falha no patch.
  pause
  exit /b 1
)
echo.
echo Pronto. Rode: dist\win-unpacked\Moss.exe
pause
