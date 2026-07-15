# 🏆 تحدي الإنجاز — Achievement Challenge

تطبيق ويب متكامل لمنافسة يومية بين صديقين لإنجاز المهام.

---

## 🚀 التشغيل السريع

### المتطلبات
- Python 3.9+
- Node.js 18+
- npm

---

### 1. تشغيل الـ Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

السيرفر سيعمل على: http://localhost:5000

---

### 2. تشغيل الـ Frontend

```bash
cd frontend
npm install
npm run dev
```

التطبيق سيعمل على: http://localhost:5173

---

## 📁 هيكل المشروع

```
tahadi/
├── backend/
│   ├── app.py              # Flask API + Models + Routes
│   ├── requirements.txt
│   └── tahadi.db           # يُنشأ تلقائياً
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── TasksPage.jsx
│   │   │   ├── StatsPage.jsx
│   │   │   ├── CalendarPage.jsx
│   │   │   ├── AchievementsPage.jsx
│   │   │   ├── LeaderboardPage.jsx
│   │   │   ├── ShopPage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   └── WinOverlay.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
└── README.md
```

---

## ✨ المميزات

- 🏆 **منافسة يومية** بين لاعبَين فقط
- ✅ **مهام مشتركة** — كل لاعب يملك صندوق إنجازه الخاص
- 🎉 **احتفال بالفائز** مع confetti وأنيميشن
- 📊 **إحصائيات متقدمة** بمخططات بيانية
- 🗓️ **تقويم** ملوّن يعرض أداء كل يوم
- 🏅 **إنجازات** تُفتح تلقائياً
- 🛍️ **متجر XP** لشراء أفاتارات ومظاهر
- 🔥 **سلسلة إنجاز** يومية
- 🌙 **واجهة عربية 100%** RTL
- 📱 **متجاوب** على الجوال والحاسوب

---

## 🔑 كيفية الاستخدام

1. افتح http://localhost:5173
2. أنشئ حساب اللاعب الأول
3. أنشئ حساب اللاعب الثاني (من جهاز أو متصفح آخر)
4. ابدأ إضافة المهام والمنافسة!

---

## 🛡️ الأمان

- تشفير كلمات المرور بـ Werkzeug
- حماية Routes بـ Flask-Login
- منع تعديل مهام الآخرين
- التحقق من جميع طلبات API
