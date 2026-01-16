@echo off
echo Starting AI Background Remover Tool...
echo Please wait while loading AI models...

cd /d "%~dp0"
py -3.11 tools/bg_remover_gui.py

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo An error occurred.
    pause
)
