# دستیار هوشمند و ایجنتی مستندات لیارا (Liara Agentic Docs Assistant)

یک سامانه مدرن، متن‌باز و فول‌استک مبتنی بر هوش مصنوعی مولد (**Vercel AI SDK** و سرویس **AvalAI**) که به توسعه‌دهندگان و کاربران ابر لیارا کمک می‌کند تا با بالاترین سرعت و دقت، برنامه‌ها، دیتابیس‌ها و سرویس‌های خود را روی زیرساخت لیارا مستقر، پیکربندی و مدیریت کنند.

---

## 🌟 قابلیت‌های کلیدی

### ۱. موتور جستجوی هایبرید مستندات (Hybrid RAG Search)
- ایندکس کامل بیش از **۳,۲۰۰ تکه معنایی** از تمامی مستندات رسمی لیارا (`docs.liara.ir`).
- ترکیب هوشمند الگوریتم‌های **BM25** (برای کلمات کلیدی، دستورات CLI، پورت‌ها و نام متغیرها) و **Semantic Cosine Similarity** برای درک عمیق مفاهیم.
- ارائه استناد رسمی و لینک مستقیم به صفحات مرجع در مستندات رسمی لیارا (`https://docs.liara.ir/...`) جهت جلوگیری از هرگونه پاسخ ساختگی (Hallucination).

### ۲. ابزارهای ایجنتی و تعاملی (Agentic Tools)
- 🔍 **`searchLiaraDocs`**: جستجوی درلحظه در مستندات لیارا با فیلتر پلتفرم و دسته‌بندی.
- ⚙️ **`generateLiaraConfig`**: تولید خودکار و سفارشی فایل‌های `liara.json`، `Dockerfile`، `.liaraignore` و کانفیگ Nginx متناسب با فریم‌ورک و دیسک‌های پایدار کاربر.
- 💰 **`calculatePlanAndPricing`**: برآورد مشخصات سخت‌افزاری (CPU, RAM, Disk) و هزینه ساعتی و ماهانه پلن‌ها به همراه لینک‌های معتبر به صفحه محاسبه‌گر قیمت سایت لیارا (`https://liara.ir/pricing/`).
- 📋 **`generateDeploymentChecklist`**: تولید چک‌لیست تعاملی استقرار قدم‌به‌قدم با امکان علامت‌گذاری مراحل.
- ❓ **پرسش سوالات شفاف‌سازی (Clarifying Questions)**: پرسش هوشمندانه نوع دیتابیس یا فریم‌ورک در درخواست‌های مبهم.
- 💡 **پیشنهاد اقدامات بعدی (Next Action Chips)**: ارائه گزینه‌های تعاملی پس از هر پاسخ برای ادامه آسان مسیر.

### ۳. پشتیبانی از چند مدل هوش مصنوعی (Dynamic Model Selector)
امکان انتخاب و تغییر درلحظه مدل فعال مستقیماً از طریق رابط کاربری:
- **Gemini 3.7 Flash** (گوگل - پیش‌فرض و فوق‌العاده سریع با هزینه اقتصادی)
- **GPT-4o Mini** (اوپن‌ای‌آی - سبک و دقیق)
- **GPT-4o** (اوپن‌ای‌آی - پرچمدار همه‌منظوره)
- **Claude 3.5 Sonnet** (آنتروپیک - تحلیل عمیق کدهای پیچیده)
- **DeepSeek V3** (دیپ‌سیک - مدل قدرتمند و اقتصادی)
- **Gemini 2.5 Flash** (گوگل - سریع و پایدار)

### ۴. لایه شخصی‌سازی استک کاربر (User Personalization Layer)
- استخراج خودکار فریم‌ورک (`Next.js`، `Django`، `Laravel`، `FastAPI` و ...)، نوع دیتابیس، سطح تجربه و روش استقرار در طول مکالمه.
- تزریق مداوم پروفایل کاربر به پرامپت سیستم تا تمامی مثال‌ها، دستورات ترمینال و فایل‌های کانفیگ به صورت اختصاصی برای استک او شخصی‌سازی شوند.

### ۵. امنیت، پایداری و بهینه‌سازی هزینه
- **کش ۲۴ ساعته در Redis**: پاسخ سوالات پرتکرار کش شده و با **هزینه ۰ توکن** و در زمان **زیر ۱۰ میلی‌ثانیه** بازگردانده می‌شوند.
- **محدودکننده نرخ درخواست (Rate Limiter)**: کنترل درخواست‌ها به ازای هر IP بر بستر Redis با Fallback پایدار درون‌حافظه‌ای.
- **ثبت لاگ ساختاریافته (Structured JSON Logging)**: لاگ جزئیات هر درخواست، مصرف توکن، زمان پردازش و خطایابی با Pino.
- **سپر امنیتی در برابر تزریق پرامپت (Prompt Injection Guard)** سمت سرور.

### ۶. طراحی رابط کاربری مدرن (UI/UX)
- طراحی کاملاً راست‌چین (RTL) با استفاده از فونت استاندارد فارسی **Yekan Bakh FaNum (یکان بخ با اعداد فارسی)**.
- استریم زنده پاسخ‌ها، هایلایت سینتکس کدها، دکمه کپی، تم تاریک/روشن و واکنش‌گرایی کامل برای موبایل و دسکتاپ.

---

## 🏗️ معماری سیستم

```mermaid
graph TD
    User([کاربر / مرورگر]) <--> UI[Next.js App Router + Tailwind + Yekan Bakh Font]
    UI <--> API[/api/chat - Vercel AI SDK Route/]
    
    subgraph "Server Backend & Agentic Core"
        API --> Security[Rate Limiter & Input Sanitizer]
        Security --> UserProfileEngine[User Profile & Personalization Engine]
        UserProfileEngine --> Cache{Query Cache - Redis / Fallback}
        Cache -- Hit --> CachedResponse[پاسخ سریع و ۰ توکن از کش]
        Cache -- Miss --> AgentEngine[Agentic Loop - AvalAI Multi-Model Provider]
        
        AgentEngine --> Tools{Tool Calling Engine}
        Tools --> ToolDocs[Tool: searchDocs - Hybrid Search]
        Tools --> ToolConfig[Tool: generateLiaraConfig]
        Tools --> ToolPlans[Tool: calculatePlanAndPricing]
        Tools --> ToolChecklist[Tool: generateDeploymentChecklist]
        
        ToolDocs --> KnowledgeBase[(Pre-indexed 3,200+ Liara Docs Chunks)]
        
        AgentEngine --> StreamResponse[Streaming Response + Citations + Visual Tools]
        StreamResponse --> Monitor[Structured Logger & Token Cost Estimator]
    end
    
    StreamResponse --> UI
```

---

## 📁 ساختار پوشه‌های پروژه

```
├── public/
│   └── fonts/                         # وب‌فونت‌های محلی یکان‌بخ (woff / woff2)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts          # روت اصلی چت، ابزارها و استریم
│   │   │   ├── health/route.ts        # اندپوینت بررسی سلامت سرور
│   │   │   └── metrics/route.ts       # اندپوینت آمار پایگاه دانش و مانیتورینگ
│   │   ├── layout.tsx                 # لی‌اوت اصلی با فونت یکان‌بخ
│   │   ├── page.tsx                   # صفحه اصلی اپلیکیشن
│   │   └── globals.css                # استایل‌های Tailwind و فونت‌فیس
│   ├── components/
│   │   ├── chat/                      # کامپوننت‌های چت، ابزارها، پیام‌ها و چیپ‌ها
│   │   ├── header.tsx                 # هدر برنامه و نشانگر مدل فعال
│   │   └── model-selector-modal.tsx   # مودال انتخاب مدل هوش مصنوعی
│   └── lib/
│       ├── ai/                        # کلاینت هوش مصنوعی، ابزارها و پرامپت‌ها
│       ├── rag/                       # موتور جستجوی هایبرید و پایگاه دانش
│       ├── redis/                     # کلاینت Redis، کش و Rate Limiter
│       └── monitoring/                # لاگر و محاسبه‌گر هزینه توکن
├── scripts/
│   ├── ingest.js                      # اسکریپت استخراج و تکه‌بندی مستندات
│   └── test-rag.js                    # اسکریپت تست صحت جستجوی RAG
├── liara.json                         # تنظیمات استقرار اختصاصی روی لیارا
├── Dockerfile                         # ساخت داکر چندمرحله‌ای برای دیپلوی Standalone
├── .liaraignore                       # فایل‌های نادیده‌گرفته‌شده در دیپلوی
├── .env.example                       # نمونه متغیرهای محیطی
├── package.json
└── README.md
```

---

## 🚀 راهنمای نصب و اجرای محلی (Local Development)

### پیش‌نیازها
- **Node.js** نسخه ۱۸ یا ۲۰ به بالا
- کلید API از سرویس [AvalAI](https://avalai.ir) (یا OpenAI / Gemini)

### مراحل اجرا:
```bash
# ۱. کلون کردن ریپازیتوری
git clone <repo-url>
cd proje

# ۲. نصب پکیج‌ها و وابستگی‌ها
npm install

# ۳. ایجاد فایل تنظیمات محیطی
cp .env.example .env.local

# ۴. باز کردن .env.local و قرار دادن کلید AVALAI_API_KEY
# AVALAI_API_KEY=your_key_here

# ۵. اجرای پروژه در حالت توسعه
npm run dev
```

پروژه در آدرس **`http://localhost:3000`** در دسترس خواهد بود.

---

## ☁️ راهنمای استقرار روی ابر لیارا (Deployment on Liara)

این پروژه به طور کامل برای استقرار روی پلتفرم **NodeJS** و **Docker** لیارا بهینه‌سازی شده است.

### روش ۱: استقرار با ابزار Liara CLI (توصیه‌شده)
```bash
# ۱. نصب ابزار خط فرمان لیارا (در صورت عدم نصب)
npm install -g @liara/cli

# ۲. ورود به حساب کاربری لیارا
liara login

# ۳. استقرار سریع برنامه
liara deploy
```

### روش ۲: استقرار از طریق کنسول وب لیارا
1. وارد داشبورد کنسول لیارا شده و یک برنامه از نوع **NodeJS** (نسخه ۲۰) با نام دلخواه بسازید.
2. در بخش **تنظیمات > متغیرها (Environment Variables)**، متغیرهای زیر را تعریف کنید:
   - `AVALAI_API_KEY`: کلید API شما
   - `AVALAI_BASE_URL`: `https://api.avalai.ir/v1`
   - `AVALAI_MODEL`: `gemini-3.7-flash` (یا مدل دلخواه دیگر)
   - `REDIS_URL`: (اختیاری) آدرس دیتابیس Redis در لیارا جهت کشینگ دائمی
3. سورس‌کد پروژه را فشرده کرده و از طریق کنسول آپلود نمایید.

---

## ⚙️ متغیرهای محیطی (Environment Variables)

| نام متغیر | توضیحات | مقدار پیش‌فرض |
|---|---|---|
| `AVALAI_API_KEY` | کلید احراز هویت سرویس AvalAI | - (اجباری) |
| `AVALAI_BASE_URL` | آدرس پایه اندپوینت سرویس | `https://api.avalai.ir/v1` |
| `AVALAI_MODEL` | مدل پیش‌فرض پردازش پیام‌ها | `gemini-3.7-flash` |
| `EMBEDDING_MODEL` | مدل برداری جهت جستجوی معنایی | `text-embedding-3-small` |
| `REDIS_URL` | آدرس اتصال به دیتابیس Redis | خالی (از Fallback استفاده می‌شود) |
| `RATE_LIMIT_REQUESTS_PER_MINUTE` | حداکثر درخواست مجاز در دقیقه | `25` |
| `CACHE_TTL_SECONDS` | مدت‌زمان نگهداری کش (ثانیه) | `86400` (۲۴ ساعت) |

---

## 📜 اسکریپت‌های موجود

- `npm run dev`: اجرای سرور توسعه با Hot Reload
- `npm run build`: بیلد پروداکشن بهینه‌شده به صورت Next.js Standalone
- `npm run start`: اجرای نسخه بیلدشده در محیط پروداکشن
- `npm run ingest`: اجرای مجدد فرآیند تکه‌بندی و به‌روزرسانی پایگاه دانش مستندات
