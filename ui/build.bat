@echo off
cd /d "%~dp0.."
python -m PyInstaller --noconfirm --clean --log-level WARN --onefile --windowed --name TripPay --icon "%cd%\ui\icon.ico" --add-data "%cd%\ui\web;ui\web" --distpath . --workpath "%TEMP%\trippay_build" --specpath "%TEMP%\trippay_build" trip_splitter.py
