@echo off
echo Starting TEST/DRY-RUN for NC Merchant Leads Pipeline...

REM Navigate to the project folder (ensures .env is read from the correct directory)
cd /d "c:\Users\abhir\OneDrive\Documents\nc-merchant-leads"

REM Activate virtual environment if it exists
IF EXIST ".venv\Scripts\activate.bat" (
    call .venv\Scripts\activate.bat
)

REM Execute the script in dry-run mode (ignores last_run timestamp)
python main.py --dry-run

echo.
echo Test Pipeline finished.
pause
