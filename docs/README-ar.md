<div dir="rtl">

# EZReply

واحد يكتب كلمة معينة تعليق على منشور أو ريلز بإنستغرام، أو على منشور صفحتك بفيسبوك. EZReply يدز له رسالة خاصة وفيها زر يفتح الرابط المناسب. تشتغل ليل ونهار، حتى وانت مو موجود.

كلمتين جاهزات للاستخدام:

- علّق **EZStack** (أو **ezstack**) حتى يوصله [EZStack](https://github.com/waelkinani/ezstack)، مع زر **Get EZStack**.
- علّق **EZReply** (أو **ezreply**) حتى يوصله [EZReply](https://github.com/waelkinani/ezreply)، مع زر **Get EZReply**.

مثال: بالفيديو كتبت "علّق EZReply حتى يوصلك الرابط". المتابع يكتب EZReply، وبعد ثواني توصله رسالة منك وفيها الزر.

الأداة مجانية ومفتوحة المصدر (رخصة MIT)، من EZTeck. تستخدم أدوات ميتا الرسمية فقط. ما تطلب كلمة سر من أحد، وما تستخدم طرق ممكن تنحظر حسابك.

الدليل الإنجليزي الكامل: [SETUP.md](SETUP.md) و [README.md](../README.md).

## شكد تكلف؟

الأداة نفسها مجانية. تشتغل على خطتين مجانيتين:

- Vercel Hobby، حتى يستضيف البرنامج
- Upstash Redis من سوق Vercel (Marketplace)، حتى يتذكر التعليقات اللي انجاوبت

ميتا ما تاخذ فلوس على هذي الأدوات. الخطط المجانية لها حدود وممكن تتغير، فشوف صفحات الأسعار عندهم. الحسابات الصغيرة عادةً تبقى ضمن الحدود المجانية.

## الحدود بكلمات بسيطة

هذي حدود من ميتا، مو من الأداة:

1. رسالة خاصة وحدة لكل تعليق، خلال 7 أيام (الأداة ترسلها بثواني).
2. بعد هالرسالة ما تكدر تكتب مرة ثانية إلا إذا الشخص رد عليك. بعدين عندك 24 ساعة تحچي وياه. الأداة ما تكمل المحادثة.
3. لحد 750 رسالة بالساعة لكل حساب. الأداة توقف عند 700 وتحاول بعدين.
4. حساباتك انت فقط، إلا إذا ميتا وافقت على التطبيق. التطبيق الجديد يبدأ بوضع محدود، وممكن يشتغل فقط مع ناس عندهم دور بالتطبيق (انت، فريقك، المختبرين). جرّب أول شي بحساب ثاني. إذا المتابعين العاديين ما وصلتهم رسالة، تحتاج مراجعة ميتا (App Review)، وتاخذ أيام أو أسابيع. التفاصيل بنهاية هذا الملف.
5. إذا الشخص ما يتابعك، الرسالة توصل بمجلد طلبات الرسائل (Message Requests).
6. ميتا ما ترسل إشعارات التعليقات للحسابات الخاصة، فخلي حسابك عام.
7. تيك توك غير مدعوم. شوف فقرة تيك توك تحت.

الأحسن ترسل فقط للناس اللي طلبوا بنفسهم بالتعليق. وبعض البلدان القانون يطلب توضيح إن الرسالة تلقائية.

المطابقة حسب الكلمة الكاملة، والحروف الكبيرة والصغيرة ما تفرق. **EZStack** و **ezstack** يفتحون قاعدة EZStack فقط. **EZReply** و **ezreply** يفتحون قاعدة EZReply فقط. كلمة **EZ** لحاله ما تشغّل أي قاعدة (وكلمة **easy** هم ما تشغّل). إذا تريد إن **EZ** لحاله يرسل EZStack، ضيف `EZ` إلى كلمات تلك القاعدة. ما تحتاج كتابة عربية مثل ايزي. خل الناس يعلّقون **EZStack** أو **EZReply**.

## قبل لا تبدأ (شنو تحتاج)

- [ ] جهاز كمبيوتر (ويندوز أو ماك) وحوالي 45 دقيقة
- [ ] حساب إنستغرام تكدر تحوّله إلى Business أو Creator
- [ ] صفحة فيسبوك تديرها (تكدر تسوي وحدة مجانية إذا ما عندك)
- [ ] حساب إنستغرام ثاني للتجربة (حساب ثاني تملكه، أو صديق يوافق)
- [ ] حساب GitHub مجاني
- [ ] للتجربة على جهازك: Node.js من https://nodejs.org (تحميل **LTS**)
- [ ] حساب Vercel مجاني، تكدر تسويه وقت النشر

لا تلصق أي توكن أو كلمة سر بمحادثة أو منشور أو لقطة شاشة.

مصطلحات راح تشوفها:

- **Page**: صفحة عملك على فيسبوك
- **Token** (توكن): سر طويل يخلّي EZReply تشتغل باسم صفحتك. خله سري
- **Webhook**: الطريقة اللي ميتا تخبر بيها موقعك إن واحد علّق

إذا قائمة ميتا أو إنستغرام مو بنفس المكان اللي الدليل يذكره، استخدم خانة البحث واكتب نفس الكلمات.

## جرّب على جهازك أول (ويندوز وماك)

هذي الخطوة ما تحتاج إنستغرام ولا فيسبوك ولا Vercel. بس تأكد إن البرنامج يشتغل عندك.

**ملاحظة لويندوز:** لا تحط المجلد بـ `C:\`. حطه بـ Documents. إذا خليته بجذر `C:\`، ممكن تظهر أخطاء Watchpack.

### 1. ثبّت Node.js (مرة وحدة)

1. افتح https://nodejs.org
2. اضغط زر **LTS** وثبّته. وافق على الإعدادات الافتراضية.
3. سكّر أي نافذة طرفية قديمة، وافتح وحدة جديدة.

**شنو المفروض تشوف:** هذا الأمر يطبع رقم إصدار مثل `v22.x.x`:

```
node -v
```

على ويندوز استخدم **PowerShell**. على الماك استخدم **Terminal**.

### 2. نزّل مجلد EZReply

ويندوز PowerShell:

```
cd $HOME\Documents
git clone https://github.com/waelkinani/ezreply.git
cd ezreply
```

ماك:

```
cd ~/Documents
git clone https://github.com/waelkinani/ezreply.git
cd ezreply
```

**شنو المفروض تشوف:** سطر الأوامر ينتهي بـ `ezreply`.

إذا طلع إن `git` مو موجود، ثبّت Git من https://git-scm.com وبعدين سكّر الطرفية وافتحها من جديد. أو من GitHub اضغط الزر الأخضر **Code** ثم **Download ZIP**، فك الضغط داخل Documents، وادخل للمجلد بـ `cd`.

### 3. ثبّت وشغّل الاختبارات

```
npm install
```

**شنو المفروض تشوف:** يخلص بدون خطأ أحمر.

```
npm test
```

**شنو المفروض تشوف:** `Test Files  8 passed` و `Tests  78 passed` (النسخ الأحدث ممكن تظهر رقم أعلى شوي).

### 4. سوّي ملف الإعدادات المحلي

ويندوز PowerShell:

```
copy .env.example .env.local
notepad .env.local
```

ماك:

```
cp .env.example .env.local
open -e .env.local
```

بالملف، حط هذي الأسطر الثلاثة. الأول والثاني تكدر تخترعهم. مو لازم تكون قيم ميتا الحقيقية هسه:

```
META_APP_SECRET=my_test_secret
META_VERIFY_TOKEN=my_test_verify_token
EZREPLY_DRY_RUN=1
```

احفظ الملف وسكّره.

**شنو المفروض تشوف:** ملف اسمه `.env.local` داخل مجلد `ezreply`.

### 5. شغّل البرنامج

خلّي هالنافذة مفتوحة:

```
npm run dev
```

**شنو المفروض تشوف:** سطر يقول إن البرنامج شغال، غالباً `Local: http://localhost:3000`.

### 6. دز تعليق تجريبي (نافذة ثانية)

افتح طرفية ثانية وادخل لنفس المجلد.

ويندوز PowerShell:

```
cd $HOME\Documents\ezreply
```

ماك:

```
cd ~/Documents/ezreply
```

افحص المصافحة:

```
npm run test-send -- --url http://localhost:3000/api/webhook --verify
```

**شنو المفروض تشوف:** `Handshake: HTTP 200, challenge echoed correctly`

بعدين دز تعليق EZReply وهمي مرتين:

```
npm run test-send -- --url http://localhost:3000/api/webhook --text "EZReply" --repeat 2
```

حتى تجرب القاعدة الثانية، استخدم `--text "EZStack"`. إذا كتبت `--text "EZ"` لحاله، ما المفروض ينرسل شي.

**شنو المفروض تشوف:** سطرين، كلهم `HTTP 200`. بالنافذة الأولى (`npm run dev`) السجل يكتب `dry_run` للإرسال الأول و `duplicate` للثاني. يعني الكلمة تطابقت، ونفس التعليق ما ينجاوب مرتين.

وقف البرنامج بالنافذة الأولى بـ Ctrl+C.

إذا هذي نجحت، الأداة سليمة. هسه انشرها على الإنترنت واربط إنستغرام وفيسبوك.

## انشرها على الإنترنت

سوّي الخطوات بالترتيب. كل خطوة إجراء واحد.

### أ. جهّز إنستغرام

1. افتح إنستغرام على هاتفك. اضغط ملفك، ثم القائمة، ثم **Settings and activity**.

2. إذا الحساب شخصي، افتح **Account type and tools** (ابحث عنها إذا ما لكيتها) وحوّله إلى حساب **Business** أو **Creator**.

   **شنو المفروض تشوف:** ملفك صار احترافي أو Business أو Creator.

3. اربط صفحة فيسبوك تديرها. بإنستغرام عدّل الملف وابحث عن **Page**. أو بفيسبوك افتح الصفحة وابحث عن **Linked accounts**. إذا ما عندك صفحة، سوّي وحدة مجانية من https://www.facebook.com/pages/create

   **شنو المفروض تشوف:** ملف إنستغرام يظهر الصفحة المربوطة، والصفحة تظهر حساب إنستغرام.

4. فعّل الوصول للرسائل. بإعدادات إنستغرام افتح **Messages and story replies** ثم **Message controls**، وفعّل **Allow access to messages** للأدوات المتصلة. إذا ما لكيتها، ابحث عن "connected tools".

   **شنو المفروض تشوف:** الإعداد شغّال. إذا مطفي، الإرسال بعدين يفشل بخطأ 200 من ميتا.

### ب. سوّي تطبيق المطورين عند ميتا

5. على الكمبيوتر افتح https://developers.facebook.com وسجّل دخول بحساب فيسبوك اللي يدير صفحتك. إذا طلب، اضغط **Register** (مجاني).

6. اضغط **My Apps** ثم **Create App**. اكتب اسم مثل `EZReply for My Shop` وايميلك، وكمل.

7. إذا سألك عن نوع الاستخدام، اختار الخيار اللي يخص إدارة المراسلة والمحتوى على إنستغرام. إذا طلب نوع، اختار **Business**. الشاشات تختلف، اختار أقرب خيار.

   **شنو المفروض تشوف:** توصل لوحة التطبيق.

8. بالقائمة اليسرى، ضيف هذي المنتجات إذا مو مضافة: **Messenger** و **Instagram** و **Webhooks**. اضغط **Set up** أو **Add** على كل واحد.

9. افتح **App settings** ثم **Basic**. جنب **App Secret** اضغط **Show** وانسخه. احفظه بمدير كلمات المرور. هذا هو `META_APP_SECRET`.

10. ضيف حساب ثاني للتجربة. افتح **App roles** ثم **Roles**، وضيف شخص كـ **Tester** (استخدم **Instagram Tester** لإنستغرام). استخدم حساب إنستغرام ثاني تملكه، أو صديق يوافق. لازم يقبل الدعوة (بإنستغرام: **Apps and websites** ثم **Tester invites**، أو إشعار فيسبوك).

    **ليش:** EZReply تتجاهل تعليقات حسابك انت عمداً، فتحتاج الحساب الثاني للتجربة.

### ج. جيب توكن الصفحة ورقم الصفحة

11. افتح https://developers.facebook.com/tools/explorer/

12. فوق اليمين اختار تطبيقك. تحت **User or Page** اختار **User Token**.

13. ضيف هذي الصلاحيات، بعدين اضغط **Generate Access Token**. وافق على الشاشات واختار صفحتك وحساب إنستغرام:

```
pages_show_list
pages_read_engagement
pages_manage_metadata
pages_manage_engagement
pages_messaging
instagram_basic
instagram_manage_comments
```

    **شنو المفروض تشوف:** توكن طويل يظهر بخانة **Access Token**.

14. انسخ التوكن. افتح https://developers.facebook.com/tools/debug/accesstoken/ والصقه، اضغط **Debug**، بعدين اضغط **Extend Access Token** بالأسفل. انسخ التوكن الطويل الجديد.

15. ارجع لـ Graph API Explorer. الصق التوكن الطويل بخانة **Access Token**. بسطر الطلب اكتب هذا، بعدين اضغط **Submit**:

```
me/accounts
```

    **شنو المفروض تشوف:** قائمة صفحات. تلكى صفحتك. انسخ `id` (هذا `META_PAGE_ID`) و `access_token` (هذا `META_PAGE_ACCESS_TOKEN`). احفظهم بمدير كلمات المرور.

16. الصق توكن الصفحة بـ Access Token Debugger مرة ثانية واضغط **Debug**.

    **شنو المفروض تشوف:** **Expires: Never**. إذا طلع تاريخ، كرر الخطوة 14.

### د. انشر EZReply على الإنترنت

17. سوّي حساب Vercel مجاني من https://vercel.com إذا ما عندك. اختار خطة **Hobby**.

18. اضغط **Deploy with Vercel** من ملف README، أو افتح هذا الرابط:

```
https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fwaelkinani%2Fezreply&env=META_APP_SECRET,META_VERIFY_TOKEN,META_PAGE_ACCESS_TOKEN,META_PAGE_ID&envDescription=Values%20from%20your%20Meta%20developer%20app.%20See%20docs%2FSETUP.md&project-name=ezreply
```

19. عبّي الإعدادات الأربعة، بعدين اضغط **Deploy** وانتظر يخلص:

    - `META_APP_SECRET`: من الخطوة 9
    - `META_VERIFY_TOKEN`: اختار نص عشوائي طويل (حوالي 30 حرف ورقم). اكتبه عندك. راح تلصقه بعدين عند ميتا.
    - `META_PAGE_ACCESS_TOKEN`: من الخطوة 15
    - `META_PAGE_ID`: من الخطوة 15

    **شنو المفروض تشوف:** عنوان موقع مثل `https://ezreply-yourname.vercel.app`.

20. بمشروع Vercel افتح تبويب **Storage** (أو سوق Marketplace). اختار **Upstash** ثم **Upstash for Redis**. سوّي قاعدة بيانات مجانية واربطها بالمشروع.

    **شنو المفروض تشوف:** Redis ظاهر تحت **Storage**، وإعدادات جديدة انضافت لحالك.

21. افتح **Settings** ثم **Environment Variables**. اضغط **Add New**. الاسم:

```
EZREPLY_DRY_RUN
```

    القيمة:

```
1
```

    احفظ. وهو بقيمة `1`، الأداة تكتب بس شنو راح تسوي وما ترسل شي.

22. افتح **Deployments**. على آخر نسخة اضغط النقاط الثلاث ثم **Redeploy**. أكّد.

23. بالمتصفح افتح هذا العنوان (بدّل بعنوان موقعك):

```
https://YOUR-SITE.vercel.app/api/health
```

    **شنو المفروض تشوف:** `"ok":true` وقائمة `missing` فارغة. إذا طلع اسم إعداد ناقص، ضيفه بـ **Environment Variables**، سوّي **Redeploy**، وافحص مرة ثانية.

### هـ. خبّر ميتا وين ترسل التعليقات

24. بلوحة تطبيق ميتا افتح **Webhooks**.

25. اختار الكائن **Page**. اضغط **Subscribe to this object** (أو **Edit subscription**). عبّي:

    - **Callback URL:**

```
https://YOUR-SITE.vercel.app/api/webhook
```

    - **Verify token:** نفس نص `META_VERIFY_TOKEN`

    اضغط **Verify and save**.

    **شنو المفروض تشوف:** الاشتراك انحفظ بدون خطأ. إذا ميتا قالت ما كدرت تتحقق، شوف جدول المشاكل بنهاية الملف.

26. جنب الحقل `feed` اضغط **Subscribe**.

27. اختار الكائن **Instagram**. استخدم نفس **Callback URL** ونفس **Verify token**. اضغط **Verify and save**. جنب الحقل `comments` اضغط **Subscribe**.

28. اربط صفحتك حتى ميتا فعلاً ترسل الإشعارات. افتح Graph API Explorer، حط توكن الصفحة بخانة **Access Token**، اختار **POST**، وبالمسار اكتب (استخدم رقم صفحتك):

```
YOUR_PAGE_ID/subscribed_apps
```

    ضيف حقل اسمه `subscribed_fields` بقيمة `feed`. اضغط **Submit**.

    أو من الطرفية (التوكن بالـ header، مو بالعنوان):

```
curl -X POST "https://graph.facebook.com/v25.0/YOUR_PAGE_ID/subscribed_apps" \
  -H "Authorization: Bearer YOUR_PAGE_ACCESS_TOKEN" \
  -d "subscribed_fields=feed"
```

    **شنو المفروض تشوف:** `"success": true`.

### و. جرّب بتعليق حقيقي، بعدين شغّلها

29. من حسابك الثاني (المختبر) علّق `EZReply` أو `EZStack` على منشور أو ريلز حديث عام بحسابك المربوط.

30. بـ Vercel افتح مشروعك ثم **Logs**.

    **شنو المفروض تشوف** خلال ثواني:

```
"outcome":"dry_run"
```

    و `"ruleId":"ezreply"` أو `"ruleId":"ezstack"`، حسب الكلمة اللي انكتبت. يعني التعليق وصل، والأداة كانت راح ترسل الرابط المناسب.

31. سوّي نفس الشي على منشور بصفحة فيسبوك. بالسجل المفروض تشوف `"platform":"facebook"`.

32. فعّل الإرسال الحقيقي. بـ Vercel من **Environment Variables** غيّر `EZREPLY_DRY_RUN` إلى `0` (أو احذفه). بعدين اضغط **Redeploy**.

33. علّق `EZReply` أو `EZStack` مرة ثانية من الحساب الثاني (تعليق جديد).

    **شنو المفروض تشوف:** رسالة بصندوق رسائل ذلك الحساب، أو بمجلد **Message Requests** إذا ما يتابعك، وفيها الزر المناسب (**Get EZReply** أو **Get EZStack**). بـ **Logs**: `"outcome":"sent"`.

34. علّق مرة ثالثة (تعليق جديد). التعليق الجديد ياخذ رسالة جديدة. نفس التعليق ما ينجاوب مرتين أبداً. كلمة `EZ` لحاله ما تشغّل أي قاعدة.

## غيّر الرابط أو الكلام

القاعدتين الجاهزتين موجودات بملف `ezreply.config.json`. افتح الملف حتى تغيّر رابط أو رسالة أو كلمة، أو تضيف قاعدة جديدة. أول قاعدة تطابق هي اللي تنستخدم، حسب ترتيب الملف.

```
{
  "ignoreReplies": true,
  "rules": [
    {
      "id": "ezstack",
      "keywords": ["EZStack"],
      "message": "Here is the EZStack link you asked for. Free and open source.",
      "buttonTitle": "Get EZStack",
      "url": "https://github.com/waelkinani/ezstack",
      "publicReplies": ["Sent. Please check your messages.", "Done. The link is in your inbox."]
    },
    {
      "id": "ezreply",
      "keywords": ["EZReply"],
      "message": "Here is the EZReply link you asked for. Free and open source, with simple steps.",
      "buttonTitle": "Get EZReply",
      "url": "https://github.com/waelkinani/ezreply",
      "publicReplies": ["Sent. Please check your messages.", "Done. The link is in your inbox."]
    }
  ]
}
```

حتى ترسل الناس لموقعك، غيّر بس سطر `"url"` لتلك القاعدة، مثلاً:

```
"url": "https://yoursite.com/your-page"
```

حتى تضيف قاعدة ثالثة، انسخ واحد من البلوكات داخل `"rules"` وغيّر `"id"` و `"keywords"` و `"message"` و `"buttonTitle"` و `"url"`. بعد ما تحفظ الملف وترفعه على GitHub، Vercel يحدّث الموقع لحاله. خيارات أكثر بملف [RULES.md](RULES.md).

## منو يوصله الرسالة قبل موافقة ميتا؟

التطبيق الجديد يبدأ بوضع اسمه Standard Access. صفحات ميتا نفسها ما تقول نفس الكلام بالضبط:

- إذا تطبيقك يخدم حساب إنستغرام تملكه أو تديره، ممكن Standard Access يكفي وما تحتاج App Review.
- صفحة الرد الخاص (Private Replies) تذكر أيضاً Advanced Access كشرط، وتقول تطبيقات Standard Access توصل فقط للناس اللي عندهم دور بالتطبيق.
- صفحة الـ webhooks تقول التطبيقات بدون Advanced Access ممكن ما تستلم إشعارات التعليقات.

يعني ما أحد يكدر يضمن مقدماً. المتوقع:

- بالتجربة فوق، حسابك الثاني عنده دور بالتطبيق، فالتجربة المفروض تنجح.
- إذا المتابعين العاديين علّقوا وما وصل شي، تحتاج App Review حتى تحصل على Advanced Access. من لوحة التطبيق افتح **App Review** واطلب الصلاحيات (`instagram_manage_comments` و `pages_messaging` و **Human Agent** إذا طلبوا). تحتاج أيضاً Business Verification وصفحة سياسة خصوصية وتسجيل شاشة قصير. توقع أيام أو أسابيع. الصفحة الرسمية: https://developers.facebook.com/docs/instagram-platform/app-review/
- إذا تريد تشغّل EZReply لشركات ثانية، ميتا تعتبرك Tech Provider وتطلب Advanced Access وApp Review وBusiness Verification. هذا مشروع أكبر من إعداد حساب واحد.

## تيك توك

غير مدعوم، وبصراحة ما يصير بنفس الطريقة. تيك توك عنده ميزة رسمية اسمها Comment-to-Message، لكن تيك توك هو اللي يقرر أي تعليقات تنحسب (ما تكدر تختار كلمتك)، ومتاحة فقط لحسابات ببعض الدول، والمطور لازم يمر بمراجعة. الأدوات اللي تعد بـ DM بالكلمة على تيك توك بدون هذي الشروط تستخدم طرق غير رسمية، وممكن ينحظر الحساب. EZReply ما تسوي هيج.

## الخصوصية

السجلات فيها فقط أرقام التعليقات والمنشورات واسم القاعدة والنتيجة. ما في أسماء ولا أسماء مستخدمين ولا نص التعليق. Redis يحتفظ بأرقام التعليقات وعدادات فقط، وتنتهي بعد فترة. أسرارك تبقى فقط بإعدادات Vercel، مو بالكود ولا بالعناوين.

## إيقاف الأداة

شيل اشتراكات الـ webhook من لوحة ميتا، أو احذف مشروع Vercel. حتى توقف الرسائل بس، حط `EZREPLY_DRY_RUN` على `1` واضغط **Redeploy**.

## مشاكل شائعة

| شنو تشوف | السبب المحتمل | شنو تسوي |
| --- | --- | --- |
| ميتا تقول ما كدرت تتحقق من عنوان الـ callback | verify token غلط، أو الموقع ما انرفع، أو حماية Vercel شغالة | تأكد `META_VERIFY_TOKEN` نفس اللي كتبته عند ميتا، بعدين **Redeploy**. افتح عنوان الـ callback بالمتصفح (المفروض تشوف Forbidden، مو صفحة خطأ). بـ Vercel من **Settings** ثم **Deployment Protection** تأكد إن موقع الإنتاج عام. |
| ما يطلع شي بالسجل لما واحد يعلق | ما اشتركت بالـ webhook، أو الصفحة مو مربوطة، أو الحساب خاص، أو المعلق ما عنده دور بالتطبيق بالوضع المحدود | أعد الخطوات 26 إلى 28. جرّب بالحساب الثاني. تأكد الحساب عام. |
| السجل يكتب `bad_signature` | `META_APP_SECRET` غلط. لإنستغرام، ميتا ممكن تستخدم سر ثاني | انسخ السر من جديد. إذا بقي، ضيف سر إنستغرام باسم `INSTAGRAM_APP_SECRET`. |
| السجل يكتب `dry_run` وما توصل رسالة | وضع التجربة شغال | الخطوة 32. |
| `failed` مع code 190 | التوكن انتهى أو غلط | أعد الخطوات 11 إلى 16. |
| `failed` مع code 200 أو 10 | صلاحية ناقصة، أو **Allow access to messages** مطفي | أعد الخطوة 4 والخطوة 13. |
| `failed` مع code 100 | قيمة غير صحيحة، غالباً `META_PAGE_ID` غلط، أو تعليق أقدم من 7 أيام | تأكد من رقم الصفحة وجرّب تعليق جديد. |
| `failed` مع code 3 | التطبيق ما عنده القدرة المطلوبة | غالباً يحتاج Advanced Access. شوف الفقرة فوق. |
| `retry` أو `deferred_rate_limit` | ميتا مشغولة، أو وصلت للحد بالساعة | لا تسوي شي. ميتا تحاول بعدين. |
| الرسالة توصل بدون زر | ميتا رفضت بطاقة الزر، فانرسل الرابط كنص | عادي. أو حط `"linkStyle": "text"` بالقاعدة. |
| صفحة health تقول Redis ناقص | Upstash مو مربوط، أو ما سويت Redeploy | الخطوة 20 والخطوة 22. |
| أخطاء Watchpack على ويندوز | المجلد موجود بـ `C:\` | انقل المشروع إلى Documents وجرّب مرة ثانية. |

## الرخصة

MIT. Copyright (c) 2026 EZTeck (Wael Kinani).

EZReply مو من ميتا ولا إنستغرام ولا فيسبوك ولا تيك توك ولا Vercel ولا Upstash، ولا مرتبطة بيهم.

</div>
