import os

from ui.window import open_window   # the 3D window (design only)


def split_bill(total, people):
    """Return how much each person pays."""
    if people < 1:
        raise ValueError("people must be 1 or more")
    return round(total / people, 2)


def share_label(share):
    """Return Cheap, Normal or Expensive."""
    if share < 50:
        return "Cheap"
    elif share < 200:
        return "Normal"
    else:
        return "Expensive"


def check_number(text):
    """Return the number if it is more than 0, otherwise None."""
    try:
        number = float(text)
    except ValueError:
        return None
    if number > 0:
        return number
    return None


def check_names(text):
    """Turn 'Ali,Sara' into ['Ali', 'Sara']. Return None if there are no names."""
    names = []
    for name in text.split(","):
        name = name.strip()
        if name != "":
            names.append(name)
    if len(names) == 0:
        return None
    return names


def save_trips(trips, filename):
    """Write one line for each trip to the file. Return how many were saved."""
    with open(filename, "w", encoding="utf-8") as f:
        for t in trips:
            f.write(f"{';'.join(t['names'])},{t['total']},{t['share']}\n")
    return len(trips)


def add_trip(names_text, total_text, trips, filename):
    """Check the input, add the trip to the list and save it. Return the result."""
    names = check_names(names_text)
    total = check_number(total_text)

    if names is None:
        return {"ok": False, "message": "أضف اسم واحد على الأقل."}
    elif total is None:
        return {"ok": False, "message": "أدخل مبلغ صحيح."}

    share = split_bill(total, len(names))
    trips.append({"names": names, "total": total, "share": share})
    save_trips(trips, filename)
    return {"ok": True, "names": names, "total": total, "share": share,
            "label": share_label(share), "number": len(trips)}

NO_FILE = os.devnull 

assert split_bill(300, 3) == 100
assert split_bill(50, 1) == 50
try:
    split_bill(100, 0)
    assert False
except ValueError:
    pass

assert share_label(100) == "Normal"
assert share_label(50) == "Normal"
assert share_label(-5) == "Cheap"

assert check_number("40") == 40
assert check_number("0") is None
assert check_number("abc") is None

assert check_names("Ali, Sara") == ["Ali", "Sara"]
assert check_names("Ali") == ["Ali"]
assert check_names(" , ") is None

assert save_trips([{"names": ["Ali"], "total": 100, "share": 100}], NO_FILE) == 1
assert save_trips([], NO_FILE) == 0
try:
    save_trips([{"names": ["Ali"]}], NO_FILE) 
    assert False
except KeyError:
    pass

assert add_trip("Ali,Sara", "100", [], NO_FILE)["share"] == 50
assert add_trip("Ali", "1", [], NO_FILE)["share"] == 1
assert add_trip("Ali", "abc", [], NO_FILE)["ok"] == False

print("All tests passed")

trips = [] 

open_window(add_trip, trips, "trips.txt")
