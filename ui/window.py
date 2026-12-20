import os
import sys

import webview

WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")


def open_window(add_trip, trips, filename):
    """Show the window and call add_trip when the print button is pressed."""
    program = sys.executable if getattr(sys, "frozen", False) else sys.argv[0]
    path = os.path.join(os.path.dirname(os.path.abspath(program)), filename)

    class Api:
        def calculate(self, names_text, total_text):
            try:
                return add_trip(names_text, total_text, trips, path)
            except OSError:
                trips.pop()
                return {"ok": False, "message": "ما قدرت أحفظ trips.txt"}

    webview.create_window("Trip Pay", os.path.join(WEB, "index.html"), js_api=Api(),
                          width=820, height=940, min_size=(420, 560),
                          background_color="#EEEEEE")
    webview.start()
