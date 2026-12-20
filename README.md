# Trip Splitter (قطة الطلعة)

Splits the bill after a trip with friends. You add the names and the total, and a 3D payment terminal prints a receipt with what each person owes.

My first term project in Python.

| Receipt | Screen |
|---|---|
| ![](images/receipt.png) | ![](images/screen.png) |

## Run it

Windows: download `TripPay.exe` and open it. No Python needed.

From the code (Python 3):

    pip install pywebview
    python trip_splitter.py

The app itself is in Arabic. Drag outside the screen to rotate the terminal, double-click to reset it.

## How it works

- Every receipt has the share per person and a label: under 50 SAR is cheap, under 200 is normal, anything above is expensive
- If the names are empty or the total isn't a number you get a message and can fix it
- Trips are saved in `trips.txt`, one line each: `names,total,share`. The file starts over every time you open the app and print

## Files

- `trip_splitter.py` the project itself: splitting, input checks, saving and the assert tests
- `ui/` the window and the 3D terminal (pywebview and Three.js)
- `ui/build.bat` builds the exe (needs `pip install pyinstaller`)

Font: IBM Plex Sans Arabic, OFL license.
