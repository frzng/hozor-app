# دفتر حضور و غذا — راهنمای دیپلوی روی Render

## ۱. ساخت دیتابیس رایگان PostgreSQL
1. توی داشبورد Render: **New → PostgreSQL**
2. یه اسمی بذار (مثلاً `hozor-ghaza-db`)، پلن Free رو انتخاب کن، بساز
3. بعد از ساخته‌شدن، وارد صفحه دیتابیس شو و مقدار **Internal Database URL** رو کپی کن (چون Web Service و دیتابیس روی یه شبکه داخلی Render هستن، Internal سریع‌تر و بدون هزینه‌ی ترافیکه)

## ۲. تنظیم Web Service
همون سرویسی که از قبل به گیت‌هابت وصل کردی:
- **Runtime:** Node
- **Build Command:** `npm install`
- **Start Command:** `npm start`

بعد برو تب **Environment** همون سرویس و یه Environment Variable اضافه کن:
```
Key:   DATABASE_URL
Value: (همون Internal Database URL که از مرحله ۱ کپی کردی)
```

## ۳. Deploy
کافیه کد جدید رو push کنی روی همون Repository که به Render وصل کردی. خودش Deploy رو شروع می‌کنه. توی لاگ‌های Render باید این خط رو ببینی:
```
✅ سرور حضور و غذا روی پورت XXXX اجرا شد (با دیتابیس PostgreSQL)
```

## نکات مهم
- **داده‌ها دیگه پاک نمیشن**: حالا داده‌ها توی جدول `app_state` روی PostgreSQL هستن، نه روی فایل‌سیستم سرویس. هر Deploy یا ری‌استارت، داده‌ها دست‌نخورده می‌مونن.
- **بکاپ‌گیری**: مسیر `/api/backup` روی دامنه‌ی Render خروجی خام JSON داده رو برات دانلود می‌کنه (مثلاً `https://your-app.onrender.com/api/backup`).
- **پلن رایگان Render**: سرویس رایگان بعد از چند دقیقه بی‌فعالیتی خوابش می‌بره و اولین درخواست بعدش کمی کند بارگذاری میشه (طبیعیه، مشکلی نیست). دیتابیس رایگان Render هم بعد از مدتی (معمولاً چند ماه) منقضی میشه؛ اگه بعد از مدتی طولانی خواستی استفاده کنی، از داشبورد چک کن دیتابیس هنوز فعاله.
- **دامنه‌ی اختصاصی**: اگه دامنه داری، از تب **Settings → Custom Domain** همون سرویس Render، ساب‌دامینت رو اضافه کن و رکورد CNAME که Render میده رو توی DNS دامنه‌ات بذار.

## اجرای محلی برای تست (اختیاری)
```bash
npm install
DATABASE_URL="postgresql://user:pass@localhost:5432/dbname" npm start
```
