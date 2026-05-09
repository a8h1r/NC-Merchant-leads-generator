@echo off
echo Starting NC Merchant Leads Pipeline...

REM Navigate to the project folder (ensures .env is read from the correct directory)
cd /d "c:\Users\abhir\OneDrive\Documents\nc-merchant-leads"

REM Activate virtual environment if it exists
IF EXIST ".venv\Scripts\activate.bat" (
    call .venv\Scripts\activate.bat
)

REM Execute the script
python main.py

echo.
echo Pipeline finished.
pause
