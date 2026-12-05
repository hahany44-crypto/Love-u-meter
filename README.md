# Love U Meter ❤️

لعبة أونلاين للأزواج: تلات مراحل، وفي الآخر الـ Meter بيقول متوافقين قد إيه. والأهم إنه بيوريهم الحاجات اللي بتجمعهم.

An online game for couples: three rounds, a compatibility meter, and a summary of what brings the two of you together.

## المراحل

1. **نفس السؤال**: 5 أسئلة عامة (عميقة وكوميدية). الاتنين بيجاوبوا، وبعدين كل واحد يقيّم إجابة التاني من 0 لـ 100%.
2. **تعرفني قد إيه؟**: كل واحد يجاوب سؤال عن نفسه، والتاني يخمّن إجابته.
3. **نقط الالتقاء**: كل واحد يرتّب 10 كلمات حسب حبه ليها. اللعبة بتحسب التوافق، وبعدين بتعمل ميني جيم من 5 أسئلة عن أول حاجة بيحبوها هما الاتنين.

**النتيجة النهائية** = متوسط التلات مراحل، ومعاها قايمة بالحاجات اللي بتجمعكم. كل couple ليه history بيوضح علاقتهم بتتحسن ولا لأ.

## الإعداد (مرة واحدة)

### 1. Supabase (قاعدة البيانات والتسجيل)
1. اعمل حساب على https://supabase.com واعمل **New project**.
2. من **SQL Editor** اعمل **New query**، والزق محتوى ملف `supabase/schema.sql` كله، واضغط **Run**.
   - بعده اعمل New query تانية والزق `supabase/migrations/002_v2.sql` واضغط **Run** (ده بيضيف النوع ولد/بنت وتسجيل الـ PIN).
   - من **Authentication → Sign In / Providers → Email** اقفل **Confirm email**. التسجيل بقى باسم المستخدم ورقم سري من 4 أرقام، من غير إيميل.
   - الحسابات القديمة اللي اتعملت بإيميل وباسورد لسه شغالة: من شاشة الدخول اضغط «عامل حساب قديم بالإيميل؟».
3. من **Project Settings → API** انسخ:
   - `Project URL`
   - `anon public` key

### 2. شغّلها على جهازك (اختياري)
```bash
cp .env.example .env   # وحط القيم اللي نسختها
npm install
npm run dev
```

### 3. Vercel (النشر)
1. ادخل https://vercel.com بحساب GitHub.
2. **Add New → Project** واختار الـ repo ده.
3. في **Environment Variables** ضيف:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. اضغط **Deploy**.

## التقنيات
React + TypeScript + Vite · Supabase (Auth, Postgres, Realtime, Storage) · Vercel

## إضافة أسئلة جديدة
الأسئلة موجودة في `src/content/`:
- `general.ts`: المرحلة الأولى
- `personal.ts`: المرحلة التانية
- `topics.ts`: كلمات المرحلة التالتة وأسئلة الميني جيم

كل سؤال ليه `id` مش بيتكرر. اللعبة بتسجّل الأسئلة اللي كل couple شافها، ومش بتكررها لحد ما الأسئلة الجديدة تخلص.
