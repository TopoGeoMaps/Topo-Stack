@echo off
setlocal

chcp 65001 >nul

set "SCRIPT_DIR=%~dp0"

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_DIR%scripts\start-all.ps1"
set "EXIT_CODE=%ERRORLEVEL%"

if not "%EXIT_CODE%"=="0" (
    echo.
    echo Exit code: %EXIT_CODE%
    echo.
    pause
)

endlocal
exit /b %EXIT_CODE%
