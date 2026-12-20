<div dir="rtl">

# قطة الطلعة

مشروع الترم الأول في ثانوية الموهوبين التقنية.

تكتب أسماء اللي كانوا في الطلعة والمبلغ، وتطلع لك فاتورة بنصيب كل واحد من جهاز دفع 3D تقدر تلفّه بالماوس.

<img src="images/receipt.png" width="380"> <img src="images/screen.png" width="380">

## التشغيل

على ويندوز: حمّل `TripPay.exe` وافتحه.

من الكود:

</div>

```
python -m pip install pywebview
python trip_splitter.py
```

<div dir="rtl">

## الملفات

- `trip_splitter.py`: الحسبة وفحص الإدخال والحفظ والاختبارات
- `ui/`: النافذة والجهاز الـ 3D
- `trips.txt`: ينشأ مع أول فاتورة وتنحفظ فيه الطلعات

الأدوات: Python و pywebview و Three.js. الخط IBM Plex Sans Arabic برخصة OFL.

</div>
