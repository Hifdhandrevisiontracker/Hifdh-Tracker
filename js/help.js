/* ==========================================================================
   My Companion — Help pages in Settings (Step 22)
   Credits & sources · Hifdh & revision methods explained · How to use the app
   Text for all four languages lives here (long text, kept out of the lang files).
   ========================================================================== */
const HELP={
"en": {
"credits_title": "Credits & sources",
"credits_tag": "Everything used in the app, with thanks",
"methods_title": "Hifdh & revision methods",
"methods_tag": "How each plan works, step by step",
"guide_title": "How to use the app",
"guide_tag": "A short guide to every part",
"credits_intro": "May Allah reward everyone whose work made this free app possible. All Qur’an texts, translations and tafsir are shown exactly as published, without changes.",
"credits": [
[
"Qur’an text and translations",
"Tanzil.net — Uthmani and simple Qur’an text, and the translations shown in the reader (each translation keeps its translator’s name).",
"https://tanzil.net"
],
[
"Mushaf pages (Madinah 1421H layout), Indo-Pak script, Uzbek Latin translation",
"Quranic Universal Library (QUL) by Tarteel.",
"https://qul.tarteel.ai"
],
[
"Qur’an fonts",
"DigitalKhatt fonts, SIL Open Font License 1.1.",
"https://digitalkhatt.org"
],
[
"Tafsir",
"Al-Mukhtasar in Interpreting the Noble Qur’an (Tafsir Center for Quranic Studies) in Arabic, English, Uzbek and Indonesian, and Tafsir as-Sa’di (Arabic) — loaded from QuranEnc.com and kept up to date as their terms ask.",
"https://quranenc.com"
],
[
"Similar verses, repeated phrases, word roots, word-by-word meanings, surah details",
"Quranic Universal Library (QUL) by Tarteel.",
"https://qul.tarteel.ai"
],
[
"Recitations",
"Ayah-by-ayah and surah audio from the free Qur’an audio libraries of Quran.com, Tarteel and QuranicAudio.com; each reciter is named in the reciter list.",
"https://quranicaudio.com"
],
[
"Word-by-word audio",
"Quran.com.",
"https://quran.com"
],
[
"Madinah Tikrar method",
"Taught by Tikrar Academy.",
"https://www.tikrar.net"
]
],
"credits_free": "This app is free, has no ads, and is not sold. Content is used for non-commercial, educational purposes under each source’s terms. If you notice a mistake in any text, please tell us so we can pass it to the source.",
"methods_intro": [
"Every plan in the app uses the three parts hifdh students have always used:",
"• Sabaq (new lesson) — today’s new portion.",
"• Ar-Rabt / Sabqi (connecting) — your recent pages, revised every day so new pages join firmly to what came before.",
"• Muraja’ah / Manzil (old revision) — everything older, revised in a cycle so nothing is forgotten.",
"The methods differ in how much of each part you do and how the old revision goes round. You can change your method any time in Settings → My plan; your progress is kept."
],
"methods": [
{
"ico": "🕌",
"name": "Madinah Tikrar",
"short": "Strong repetition, daily linking, everything revised every 6 days.",
"parts": [
[
"New lesson",
"Your daily amount (for example 1 page). The task has 5 small steps you tick one by one: revise yesterday’s lesson, listen to a reciter, read the meaning (tafsir), repeat the new portion 40 times (30 times if your daily amount is 3 pages or more), and record yourself reciting it."
],
[
"Ar-Rabt (connecting)",
"Every day you revise your recent pages — about your last 25 lessons. This is what makes new pages stick."
],
[
"Old revision (6-day tour)",
"Everything older than the recent pages is split into 6 equal parts. You revise one part a day, so all of it is revised every 6 days. Each finished round is called a tour."
],
[
"Revision only",
"If you choose Revision only, everything you know is split into 6 days, so you finish all of it every 6 days."
]
],
"best": "Best for: committed students who can give about 1–2 hours a day and want very firm memorisation.",
"tip": "Tip: do the 40 repetitions in small sets (for example 4 × 10) during the day."
},
{
"ico": "🌙",
"name": "Ottoman Cycles",
"short": "Revision in 4 rounds that slowly grow — light to start, strong over time.",
"parts": [
[
"How it works",
"Each day you revise a set number of juz (you choose how many, for example 1 or 2). It goes through your juz in 4 rounds:"
],
[
"Round 1",
"The last 5 pages of each juz."
],
[
"Round 2",
"The last 10 pages of each juz."
],
[
"Round 3",
"The last 15 pages of each juz."
],
[
"Round 4",
"The whole juz."
],
[
"After round 4",
"It starts again from round 1, or keeps going with whole juz — your choice in My plan."
],
[
"New lessons",
"Ottoman Cycles is a revision method. If you are also memorising, your new lesson and recent pages are added like in Simple Daily."
]
],
"best": "Best for: people who have already memorised a lot (several juz or the whole Qur’an) and want a steady, organised revision.",
"tip": "Tip: the end of each juz is often the weakest part — the first rounds strengthen exactly that."
},
{
"ico": "✨",
"name": "Simple Daily",
"short": "A steady pace that is easy to keep up.",
"parts": [
[
"New lesson",
"Your daily amount: half a page, 1 page, 2 pages… you choose."
],
[
"Recent revision",
"The pages from about your last 6 lessons, every day. The group starts fresh every 6 lessons, so it never grows too long."
],
[
"Old revision",
"A set number of whole juz a day (you choose how many), going round everything you have memorised in order."
]
],
"best": "Best for: beginners, children, and busy days.",
"tip": "Tip: a small amount every day is better than a lot once a week."
},
{
"ico": "✏️",
"name": "My own plan",
"short": "For students who follow a teacher or their own timetable.",
"parts": [
[
"New lesson",
"The amount you choose (or none)."
],
[
"Recent pages",
"How many of your latest pages to revise every day."
],
[
"Old revision",
"Either “rotate” — a number of pages a day, going round everything you know — or a fixed weekly timetable (for example Monday pages 1–20, Tuesday 21–40)."
],
[
"Rest days and own tasks",
"Choose rest days, and add up to 5 tasks of your own (for example “Recite to my teacher”)."
]
],
"best": "Best for: madrasah and halaqah students whose teacher sets the plan.",
"tip": "Tip: copy your teacher’s timetable once, then just tick the tasks every day."
}
],
"terms_title": "Other words and options",
"terms": [
[
"Order",
"From the beginning (Al-Fatihah → An-Nas), from Juz 30 backwards (Juz 30, 29, 28…), or page by page backwards (604 → 1)."
],
[
"Half pages",
"A daily amount of half a page is allowed; the app keeps track of halves."
],
[
"Study days and rest days",
"Choose how many days a week you study. Today can also be marked as a rest day; your streak is kept."
],
[
"Weak pages",
"When you miss an ayah in the Quiz, its page can be marked weak. The Revision Coach also keeps a list of weak ayahs to test again."
],
[
"Tilawah mode",
"For reading only: no hifdh plan, Today becomes a reading home. Switch in Settings → App mode; your hifdh plan is kept."
]
],
"choose_title": "Which method should I choose?",
"choose": [
[
"I am starting hifdh, or I am a child",
"Simple Daily"
],
[
"I want very firm memorisation and have time every day",
"Madinah Tikrar"
],
[
"I finished (or nearly finished) and want strong revision",
"Ottoman Cycles, or Madinah Tikrar with Revision only"
],
[
"My teacher gives me the plan",
"My own plan"
]
],
"guide": [
[
"🏠",
"Today",
[
"Today shows your plan for the day: the new lesson, recent pages and old revision.",
"Tap a task when you finish it; tap again to undo. Tap 📖 to open that page in the Mushaf.",
"✏️ Change today lets you skip a task, add your own, or make today a rest day.",
"The ☀️/🌙 switch at the top changes light and night mode. 🔥 shows your streak."
]
],
[
"📖",
"Reading the Mushaf",
[
"Swipe left or right to turn pages. Tap the page to show or hide the top bar and the audio bar; the text stays still. The arrow ‹ (top left) leaves the Mushaf.",
"Tap the surah name at the top for Surah info (pages, juz, sajdah, Listen, Test).",
"Go to (top left): Surahs, Juz (with the 7 manzil buttons) and Bookmarks.",
"۩ Sajdah appears at the top on pages with a sajdah ayah. To tint the numbers of ayahs that have similar verses, turn on “Mark ayahs with similar verses” in Settings.",
"Menu ⋮ → Settings: script, translations, page turning, page spacing (Comfortable or Fill the screen), night mode, word audio."
]
],
[
"👆",
"Ayahs and words",
[
"Press and hold an ayah to open its menu: Bookmark, Note, Share, Translation, Play, Test, Similar.",
"While an ayah is selected, tap another ayah to select a whole range — the menu then works on all of them.",
"Press and hold a word: the ayah menu opens with that word picked and its meaning. Tap 🔊 to hear it. Its root is in Translation → Roots; tap a root to see every ayah that uses it.",
"Want Quran.com style? Turn on Settings → “Tap any word to hear it”.",
"Tap ✕, tap an empty spot, or press Back to clear the selection."
]
],
[
"🎧",
"Listening",
[
"The player is under the page: play, previous/next ayah, repeat, speed and ⚙️ settings.",
"In ⚙️ you choose the reciter, From–To range, how many times to repeat each ayah and the whole range.",
"The reciter list shows at the top who you have saved for the current surah.",
"Audio downloads (Settings or the menu) save recitations for offline listening."
]
],
[
"🧠",
"Testing yourself",
[
"Hide/show test (menu ⋮): ayahs are hidden; tap to reveal, Hint shows the first word.",
"Revision Coach (Tools): choose weak spots, a juz, a surah or pages. Recite each hidden ayah, tap Show, then mark ✓ Correct, ~ Unsure or ✗ Mistake. Pause any time; weak ayahs are kept for retesting.",
"Quiz (Tools): next ayah, previous ayah, finish the ayah, which surah, and Similar verses.",
"Similar verses: from an ayah’s menu, see look-alike ayahs with the shared words highlighted, and “Test me on these”."
]
],
[
"📚",
"Understanding",
[
"Translation (globe 🌐 at the top): choose one or more translations.",
"In an ayah’s Translation sheet: Translation, Tafsir, Words and Roots tabs. Use the drop-down list at the top to choose which translation or tafsir to show.",
"Tafsir is downloaded per surah the first time and then works offline. “Save this tafsir for offline” saves all 114 surahs.",
"Word by word: tap any word to hear it. “Save word audio” keeps a whole surah for offline."
]
],
[
"🌙",
"Tilawah mode",
[
"For people who mainly read: Settings → App mode → Tilawah.",
"Today becomes a reading home: Continue reading, Go to, Listen, Bookmarks, Tasbih.",
"Everything else stays in the Qur’an, Tools and Profile tabs. Switch back any time; your hifdh plan is kept."
]
],
[
"⚙️",
"Settings and your data",
[
"Language: English, العربية, Özbekça (new or old spelling) and Bahasa Melayu.",
"Appearance: light or night, four looks (Teal, Sand & gold, Ocean, Lavender) and text size. Qur’an reading: all reader settings.",
"Backup: save a file of your progress. Sign in to keep it safe in the cloud and use it on another phone.",
"The Back button closes one thing at a time: popup → full page → selection → sub-page → Today. At Today it leaves the app.",
"Offline: the Mushaf, your plan, saved recitations, saved tafsir and saved word audio all work without internet."
]
],
[
"💡",
"Tips for hifdh",
[
"Recite the new lesson to someone (or record yourself) before marking it done.",
"Never skip Ar-Rabt — recent pages are the easiest to lose.",
"Use the Revision Coach once a week on your weakest juz, and test similar verses often.",
"Keep the same Mushaf layout for memorising — this app uses the common Madinah 1421H pages."
]
]
]
},
"ar": {
"credits_title": "المصادر والشكر",
"credits_tag": "كل ما يستخدمه التطبيق، مع الشكر",
"methods_title": "طرق الحفظ والمراجعة",
"methods_tag": "كيف تعمل كل خطة خطوة بخطوة",
"guide_title": "دليل استخدام التطبيق",
"guide_tag": "شرح مختصر لكل جزء",
"credits_intro": "جزى الله خيرًا كل من أسهم عمله في إتاحة هذا التطبيق المجاني. تُعرض نصوص القرآن والترجمات والتفاسير كما نُشرت تمامًا دون أي تغيير.",
"credits": [
[
"نص القرآن والترجمات",
"موقع تنزيل Tanzil.net — النص العثماني والمبسّط، والترجمات المعروضة في القارئ (مع اسم كل مترجم).",
"https://tanzil.net"
],
[
"صفحات المصحف (مصحف المدينة 1421هـ) والخط الهندي والترجمة الأوزبكية بالحروف اللاتينية",
"المكتبة القرآنية الشاملة (QUL) من Tarteel.",
"https://qul.tarteel.ai"
],
[
"خطوط القرآن",
"خطوط DigitalKhatt، برخصة SIL Open Font License 1.1.",
"https://digitalkhatt.org"
],
[
"التفسير",
"المختصر في تفسير القرآن الكريم (مركز تفسير للدراسات القرآنية) بالعربية والإنجليزية والأوزبكية والإندونيسية، وتفسير السعدي (عربي) — من موقع QuranEnc.com ويُحدَّث كما تطلب شروطه.",
"https://quranenc.com"
],
[
"الآيات المتشابهة والعبارات المتكررة وجذور الكلمات ومعاني الكلمات وبيانات السور",
"المكتبة القرآنية الشاملة (QUL) من Tarteel.",
"https://qul.tarteel.ai"
],
[
"التلاوات",
"تلاوات آية آية وسورًا كاملة من مكتبات الصوت القرآني المجانية لـ Quran.com وTarteel وQuranicAudio.com؛ واسم كل قارئ ظاهر في قائمة القراء.",
"https://quranicaudio.com"
],
[
"نطق الكلمات",
"موقع Quran.com.",
"https://quran.com"
],
[
"طريقة التكرار (المدينة)",
"تُدرّسها أكاديمية التكرار Tikrar Academy.",
"https://www.tikrar.net"
]
],
"credits_free": "هذا التطبيق مجاني بلا إعلانات ولا يُباع. يُستخدم المحتوى لأغراض تعليمية غير تجارية وفق شروط كل مصدر. إن لاحظت خطأً في أي نص فأخبرنا لنوصله إلى مصدره.",
"methods_intro": [
"كل خطة في التطبيق تقوم على الأجزاء الثلاثة التي اعتادها طلاب الحفظ:",
"• السبق (الدرس الجديد) — المقدار الجديد لليوم.",
"• الربط / السبقي — الصفحات القريبة، تُراجع كل يوم حتى يتصل الجديد بما قبله بإحكام.",
"• المراجعة / المنزل — كل ما هو أقدم، يُراجع في دورة حتى لا يُنسى شيء.",
"تختلف الطرق في مقدار كل جزء وفي طريقة دوران المراجعة القديمة. يمكنك تغيير الطريقة في أي وقت من الإعدادات ← خطتي، ويبقى تقدمك محفوظًا."
],
"methods": [
{
"ico": "🕌",
"name": "التكرار (طريقة المدينة)",
"short": "تكرار قوي وربط يومي ومراجعة كل المحفوظ كل 6 أيام.",
"parts": [
[
"الدرس الجديد",
"مقدارك اليومي (مثل صفحة واحدة). للمهمة 5 خطوات صغيرة تؤشّر عليها واحدة واحدة: مراجعة درس الأمس، الاستماع لقارئ، قراءة المعنى (التفسير)، تكرار المقدار الجديد 40 مرة (30 مرة إذا كان مقدارك 3 صفحات فأكثر)، وتسجيل تلاوتك."
],
[
"الربط",
"تراجع كل يوم صفحاتك القريبة — نحو آخر 25 درسًا. وهذا ما يثبّت الجديد."
],
[
"المراجعة القديمة (دورة 6 أيام)",
"ما قبل الصفحات القريبة يُقسَّم 6 أجزاء متساوية، تراجع جزءًا كل يوم، فتُتم مراجعة الكل كل 6 أيام. وتسمى كل دورة مكتملة «جولة»."
],
[
"المراجعة فقط",
"إن اخترت المراجعة فقط، قُسّم كل محفوظك على 6 أيام فتُتمه كل 6 أيام."
]
],
"best": "الأنسب: للطالب الجاد الذي يستطيع تخصيص ساعة إلى ساعتين يوميًا ويريد حفظًا متينًا جدًا.",
"tip": "نصيحة: قسّم التكرارات الأربعين على اليوم (مثل 4 × 10)."
},
{
"ico": "🌙",
"name": "الدورات العثمانية",
"short": "مراجعة في 4 دورات تكبر تدريجيًا — خفيفة في البداية وقوية مع الوقت.",
"parts": [
[
"كيف تعمل",
"تراجع كل يوم عددًا محددًا من الأجزاء (تختاره، مثل جزء أو جزأين)، وتمرّ على أجزائك في 4 دورات:"
],
[
"الدورة 1",
"آخر 5 صفحات من كل جزء."
],
[
"الدورة 2",
"آخر 10 صفحات من كل جزء."
],
[
"الدورة 3",
"آخر 15 صفحة من كل جزء."
],
[
"الدورة 4",
"الجزء كاملًا."
],
[
"بعد الدورة 4",
"تبدأ من الدورة الأولى من جديد، أو تستمر بالأجزاء كاملة — حسب اختيارك في «خطتي»."
],
[
"الحفظ الجديد",
"الدورات العثمانية طريقة للمراجعة. وإن كنت تحفظ أيضًا، يُضاف درسك الجديد وصفحاتك القريبة كما في «اليومي البسيط»."
]
],
"best": "الأنسب: لمن حفظ كثيرًا (عدة أجزاء أو القرآن كله) ويريد مراجعة منتظمة ثابتة.",
"tip": "نصيحة: أواخر الأجزاء غالبًا أضعف المواضع — والدورات الأولى تقوّيها بالذات."
},
{
"ico": "✨",
"name": "اليومي البسيط",
"short": "وتيرة ثابتة يسهل الاستمرار عليها.",
"parts": [
[
"الدرس الجديد",
"مقدارك اليومي: نصف صفحة أو صفحة أو صفحتان… حسب اختيارك."
],
[
"المراجعة القريبة",
"صفحات آخر 6 دروس تقريبًا، كل يوم. وتبدأ المجموعة من جديد كل 6 دروس فلا تطول كثيرًا."
],
[
"المراجعة القديمة",
"عدد محدد من الأجزاء الكاملة يوميًا (تختاره)، تدور على كل محفوظك بالترتيب."
]
],
"best": "الأنسب: للمبتدئين والأطفال والأيام المزدحمة.",
"tip": "نصيحة: القليل كل يوم خير من الكثير مرة في الأسبوع."
},
{
"ico": "✏️",
"name": "خطتي الخاصة",
"short": "للطالب الذي يتبع شيخه أو جدوله الخاص.",
"parts": [
[
"الدرس الجديد",
"المقدار الذي تختاره (أو لا شيء)."
],
[
"الصفحات القريبة",
"عدد آخر الصفحات التي تراجعها كل يوم."
],
[
"المراجعة القديمة",
"إما «بالتناوب» — عدد من الصفحات يوميًا تدور على كل محفوظك — أو جدول أسبوعي ثابت (مثل الاثنين: الصفحات 1–20، الثلاثاء: 21–40)."
],
[
"أيام الراحة ومهامك",
"اختر أيام الراحة، وأضف حتى 5 مهام خاصة بك (مثل «التسميع على الشيخ»)."
]
],
"best": "الأنسب: لطلاب الحلقات والمدارس الذين يضع لهم الشيخ الخطة.",
"tip": "نصيحة: انسخ جدول شيخك مرة واحدة، ثم أشّر على المهام كل يوم."
}
],
"terms_title": "مصطلحات وخيارات أخرى",
"terms": [
[
"الترتيب",
"من البداية (الفاتحة ← الناس)، أو من الجزء 30 رجوعًا (30، 29، 28…)، أو صفحة صفحة رجوعًا (604 ← 1)."
],
[
"أنصاف الصفحات",
"يمكن أن يكون المقدار اليومي نصف صفحة، والتطبيق يحسب الأنصاف."
],
[
"أيام الدراسة والراحة",
"اختر عدد أيام الدراسة في الأسبوع، ويمكن جعل اليوم يوم راحة مع بقاء سلسلة أيامك."
],
[
"الصفحات الضعيفة",
"إذا أخطأت آية في الاختبار يمكن تعليم صفحتها ضعيفة. ومدرّب المراجعة يحفظ قائمة بالآيات الضعيفة لإعادة اختبارها."
],
[
"وضع التلاوة",
"للقراءة فقط: بلا خطة حفظ، وتصبح صفحة «اليوم» صفحة قراءة. غيّره من الإعدادات ← وضع التطبيق، وتبقى خطة حفظك محفوظة."
]
],
"choose_title": "أي طريقة أختار؟",
"choose": [
[
"أبدأ الحفظ، أو أنا طفل",
"اليومي البسيط"
],
[
"أريد حفظًا متينًا جدًا ولدي وقت كل يوم",
"التكرار (طريقة المدينة)"
],
[
"أتممت الحفظ (أو قاربت) وأريد مراجعة قوية",
"الدورات العثمانية، أو التكرار مع «المراجعة فقط»"
],
[
"شيخي يضع لي الخطة",
"خطتي الخاصة"
]
],
"guide": [
[
"🏠",
"اليوم",
[
"تعرض صفحة «اليوم» خطتك: الدرس الجديد والصفحات القريبة والمراجعة القديمة.",
"اضغط على المهمة عند إتمامها، واضغط مرة أخرى للتراجع. واضغط 📖 لفتح الصفحة في المصحف.",
"«✏️ تعديل اليوم» يتيح تخطي مهمة أو إضافة مهمة أو جعل اليوم يوم راحة.",
"زر ☀️/🌙 في الأعلى يبدّل الوضع الفاتح والليلي، و🔥 يعرض سلسلة أيامك."
]
],
[
"📖",
"قراءة المصحف",
[
"اسحب يمينًا أو يسارًا لتقليب الصفحات، واضغط على الصفحة لإظهار الشريط العلوي وشريط الصوت أو إخفائهما، ويبقى النص ثابتًا. السهم في أول الشريط العلوي يخرجك من المصحف.",
"اضغط اسم السورة في الأعلى لمعلومات السورة (الصفحات، الأجزاء، السجدة، استماع، اختبار).",
"«انتقال» (أعلى اليسار): السور، والأجزاء (مع أزرار المنازل السبعة)، والعلامات.",
"تظهر «۩ سجدة» في أعلى الصفحات التي فيها آية سجدة، ولتلوين أرقام الآيات التي لها متشابهات فعّل «تمييز الآيات التي لها متشابهات» من الإعدادات.",
"القائمة ⋮ ← الإعدادات: الخط، الترجمات، تقليب الصفحات، مسافات الصفحة (مريح أو ملء الشاشة)، الوضع الليلي، صوت الكلمات."
]
],
[
"👆",
"الآيات والكلمات",
[
"اضغط مطولًا على آية لفتح قائمتها: علامة، ملاحظة، مشاركة، ترجمة، تشغيل، اختبار، متشابهات.",
"وأثناء تحديد آية، اضغط آية أخرى لتحديد مجموعة آيات — وتعمل القائمة عليها كلها.",
"اضغط مطولًا على كلمة: تُفتح قائمة الآية مع تحديد الكلمة ومعناها. اضغط 🔊 لسماعها. وجذرها في الترجمة ← الجذور، واضغط الجذر لترى كل الآيات التي ورد فيها.",
"تريد طريقة Quran.com؟ فعّل الإعدادات ← «اضغط أي كلمة لسماعها».",
"اضغط ✕ أو مكانًا فارغًا أو زر الرجوع لإلغاء التحديد."
]
],
[
"🎧",
"الاستماع",
[
"المشغّل أسفل الصفحة: تشغيل، الآية السابقة/التالية، التكرار، السرعة، و⚙️ الإعدادات.",
"في ⚙️ تختار القارئ والمقطع (من–إلى) وعدد تكرار كل آية والمقطع كله.",
"تعرض قائمة القراء في أعلاها من حفظتَ تلاوتهم للسورة الحالية.",
"«تحميلات الصوت» (من الإعدادات أو القائمة) تحفظ التلاوات للاستماع دون اتصال."
]
],
[
"🧠",
"اختبر نفسك",
[
"اختبار الإخفاء (القائمة ⋮): تُخفى الآيات، اضغط لإظهارها، و«تلميح» يُظهر الكلمة الأولى.",
"مدرّب المراجعة (الأدوات): اختر مواضع الضعف أو جزءًا أو سورة أو صفحات. اقرأ كل آية مخفية، اضغط «أظهر» ثم سجّل ✓ صحيح أو ~ متردد أو ✗ خطأ. يمكنك الإيقاف في أي وقت، وتُحفظ الآيات الضعيفة لإعادة الاختبار.",
"الاختبار (الأدوات): الآية التالية، السابقة، أكمل الآية، من أي سورة، والآيات المتشابهة.",
"الآيات المتشابهة: من قائمة الآية ترى الآيات المتشابهة مع تظليل الكلمات المشتركة، و«اختبرني فيها»."
]
],
[
"📚",
"الفهم",
[
"الترجمة (الكرة 🌐 في الأعلى): اختر ترجمة أو أكثر.",
"في نافذة ترجمة الآية: تبويبات الترجمة والتفسير والكلمات والجذور. اختر من القائمة في الأعلى الترجمة أو التفسير الذي تريد عرضه.",
"يُحمَّل التفسير لكل سورة أول مرة ثم يعمل دون اتصال، و«حفظ هذا التفسير» يحفظ السور الـ114 كلها.",
"كلمة كلمة: اضغط أي كلمة لسماعها، و«حفظ صوت الكلمات» يحفظ سورة كاملة للاستماع دون اتصال."
]
],
[
"🌙",
"وضع التلاوة",
[
"لمن يقرأ في الغالب: الإعدادات ← وضع التطبيق ← التلاوة.",
"تصبح صفحة «اليوم» صفحة قراءة: متابعة القراءة، انتقال، استماع، العلامات، التسبيح.",
"وكل شيء آخر باقٍ في تبويبات القرآن والأدوات والملف الشخصي. ويمكنك الرجوع في أي وقت مع بقاء خطة حفظك."
]
],
[
"⚙️",
"الإعدادات وبياناتك",
[
"اللغة: English، العربية، Özbekça (بالإملاء الجديد أو القديم)، Bahasa Melayu.",
"المظهر: فاتح أو ليلي، وأربعة مظاهر (فيروزي، رملي وذهبي، محيطي، خزامي) وحجم الخط. قراءة القرآن: كل إعدادات القارئ.",
"النسخ الاحتياطي: احفظ ملفًا بتقدمك، أو سجّل الدخول لحفظه في السحابة واستخدامه على هاتف آخر.",
"زر الرجوع يغلق شيئًا واحدًا كل مرة: النافذة ← الصفحة الكاملة ← التحديد ← الصفحة الفرعية ← اليوم. ومن «اليوم» يخرج من التطبيق.",
"دون اتصال: المصحف وخطتك والتلاوات والتفسير وأصوات الكلمات المحفوظة كلها تعمل بلا إنترنت."
]
],
[
"💡",
"نصائح للحفظ",
[
"سمّع الدرس الجديد على أحد (أو سجّل نفسك) قبل التأشير عليه.",
"لا تترك الربط أبدًا — الصفحات القريبة أسرع ما يُنسى.",
"استعمل مدرّب المراجعة مرة في الأسبوع على أضعف أجزائك، واختبر المتشابهات كثيرًا.",
"احفظ دائمًا من مصحف واحد — هذا التطبيق يستخدم صفحات مصحف المدينة 1421هـ المعروفة."
]
]
]
},
"ms": {
"credits_title": "Penghargaan & sumber",
"credits_tag": "Semua yang digunakan dalam aplikasi, dengan terima kasih",
"methods_title": "Kaedah hafazan & ulangkaji",
"methods_tag": "Cara setiap pelan berfungsi, langkah demi langkah",
"guide_title": "Cara menggunakan aplikasi",
"guide_tag": "Panduan ringkas untuk setiap bahagian",
"credits_intro": "Semoga Allah membalas semua yang usahanya menjadikan aplikasi percuma ini mungkin. Semua teks Al-Quran, terjemahan dan tafsir dipaparkan tepat seperti diterbitkan, tanpa perubahan.",
"credits": [
[
"Teks Al-Quran dan terjemahan",
"Tanzil.net — teks Uthmani dan ringkas, serta terjemahan dalam pembaca (setiap terjemahan mengekalkan nama penterjemahnya).",
"https://tanzil.net"
],
[
"Halaman mushaf (susun atur Madinah 1421H), tulisan Indo-Pak, terjemahan Uzbek Latin",
"Quranic Universal Library (QUL) oleh Tarteel.",
"https://qul.tarteel.ai"
],
[
"Fon Al-Quran",
"Fon DigitalKhatt, lesen SIL Open Font License 1.1.",
"https://digitalkhatt.org"
],
[
"Tafsir",
"Al-Mukhtasar fi Tafsir al-Quran al-Karim (Pusat Tafsir untuk Kajian Al-Quran) dalam bahasa Arab, Inggeris, Uzbek dan Indonesia, serta Tafsir as-Sa’di (Arab) — dimuat dari QuranEnc.com dan dikemas kini seperti syarat mereka.",
"https://quranenc.com"
],
[
"Ayat serupa, frasa berulang, akar kata, makna kata demi kata, maklumat surah",
"Quranic Universal Library (QUL) oleh Tarteel.",
"https://qul.tarteel.ai"
],
[
"Bacaan (tilawah)",
"Audio ayat demi ayat dan surah penuh daripada perpustakaan audio Al-Quran percuma Quran.com, Tarteel dan QuranicAudio.com; nama setiap qari ada dalam senarai qari.",
"https://quranicaudio.com"
],
[
"Audio kata demi kata",
"Quran.com.",
"https://quran.com"
],
[
"Kaedah Tikrar Madinah",
"Diajar oleh Tikrar Academy.",
"https://www.tikrar.net"
]
],
"credits_free": "Aplikasi ini percuma, tanpa iklan dan tidak dijual. Kandungan digunakan untuk tujuan pendidikan bukan komersial mengikut syarat setiap sumber. Jika anda nampak kesilapan dalam mana-mana teks, beritahu kami supaya kami sampaikan kepada sumbernya.",
"methods_intro": [
"Setiap pelan dalam aplikasi menggunakan tiga bahagian yang sentiasa digunakan pelajar hafazan:",
"• Sabaq (pelajaran baharu) — bahagian baharu hari ini.",
"• Ar-Rabt / Sabqi (sambungan) — muka surat terkini, diulang setiap hari supaya hafazan baharu bersambung kukuh.",
"• Muraja’ah / Manzil (ulangkaji lama) — semua yang lebih lama, diulang mengikut kitaran supaya tiada yang dilupakan.",
"Kaedah berbeza pada jumlah setiap bahagian dan cara ulangkaji lama berputar. Anda boleh tukar kaedah bila-bila masa di Tetapan → Pelan saya; kemajuan anda kekal."
],
"methods": [
{
"ico": "🕌",
"name": "Tikrar Madinah",
"short": "Ulangan yang kuat, sambungan harian, semua diulang setiap 6 hari.",
"parts": [
[
"Pelajaran baharu",
"Jumlah harian anda (contohnya 1 muka). Tugasan ini ada 5 langkah kecil: ulang pelajaran semalam, dengar bacaan qari, baca makna (tafsir), ulang bahagian baharu 40 kali (30 kali jika 3 muka atau lebih), dan rakam bacaan anda."
],
[
"Ar-Rabt (sambungan)",
"Setiap hari anda ulang muka surat terkini — kira-kira 25 pelajaran terakhir. Inilah yang mengukuhkan hafazan baharu."
],
[
"Ulangkaji lama (jelajah 6 hari)",
"Semua sebelum muka terkini dibahagi kepada 6 bahagian sama. Satu bahagian sehari, jadi semuanya diulang setiap 6 hari. Setiap pusingan lengkap dipanggil jelajah."
],
[
"Ulangkaji sahaja",
"Jika pilih Ulangkaji sahaja, semua hafazan dibahagi kepada 6 hari."
]
],
"best": "Sesuai untuk: pelajar komited yang boleh beri 1–2 jam sehari dan mahu hafazan sangat kukuh.",
"tip": "Petua: bahagikan 40 ulangan sepanjang hari (contohnya 4 × 10)."
},
{
"ico": "🌙",
"name": "Kitaran Uthmaniyah",
"short": "Ulangkaji dalam 4 pusingan yang semakin besar — ringan pada mula, kuat kemudian.",
"parts": [
[
"Cara ia berfungsi",
"Setiap hari anda ulang beberapa juz (anda pilih, contohnya 1 atau 2). Ia melalui juz anda dalam 4 pusingan:"
],
[
"Pusingan 1",
"5 muka terakhir setiap juz."
],
[
"Pusingan 2",
"10 muka terakhir setiap juz."
],
[
"Pusingan 3",
"15 muka terakhir setiap juz."
],
[
"Pusingan 4",
"Juz penuh."
],
[
"Selepas pusingan 4",
"Bermula semula dari pusingan 1, atau teruskan dengan juz penuh — pilihan anda dalam Pelan saya."
],
[
"Hafazan baharu",
"Kitaran Uthmaniyah ialah kaedah ulangkaji. Jika anda juga menghafaz, pelajaran baharu dan muka terkini ditambah seperti Harian Mudah."
]
],
"best": "Sesuai untuk: mereka yang sudah banyak menghafaz (beberapa juz atau seluruh Al-Quran) dan mahu ulangkaji teratur.",
"tip": "Petua: hujung setiap juz selalunya paling lemah — pusingan awal menguatkan bahagian itu."
},
{
"ico": "✨",
"name": "Harian Mudah",
"short": "Rentak tetap yang mudah dikekalkan.",
"parts": [
[
"Pelajaran baharu",
"Jumlah harian anda: separuh muka, 1 muka, 2 muka… anda pilih."
],
[
"Ulangkaji terkini",
"Muka surat daripada kira-kira 6 pelajaran terakhir, setiap hari. Kumpulan bermula semula setiap 6 pelajaran supaya tidak terlalu panjang."
],
[
"Ulangkaji lama",
"Beberapa juz penuh sehari (anda pilih), berputar melalui semua hafazan mengikut tertib."
]
],
"best": "Sesuai untuk: pemula, kanak-kanak dan hari yang sibuk.",
"tip": "Petua: sedikit setiap hari lebih baik daripada banyak seminggu sekali."
},
{
"ico": "✏️",
"name": "Pelan sendiri",
"short": "Untuk pelajar yang mengikut guru atau jadual sendiri.",
"parts": [
[
"Pelajaran baharu",
"Jumlah yang anda pilih (atau tiada)."
],
[
"Muka terkini",
"Berapa muka terakhir untuk diulang setiap hari."
],
[
"Ulangkaji lama",
"Sama ada “bergilir” — beberapa muka sehari melalui semua hafazan — atau jadual mingguan tetap (contohnya Isnin muka 1–20, Selasa 21–40)."
],
[
"Hari rehat dan tugasan sendiri",
"Pilih hari rehat, dan tambah hingga 5 tugasan sendiri (contohnya “Tasmi’ dengan guru”)."
]
],
"best": "Sesuai untuk: pelajar maahad dan halaqah yang pelannya ditetapkan guru.",
"tip": "Petua: salin jadual guru anda sekali, kemudian tanda tugasan setiap hari."
}
],
"terms_title": "Istilah dan pilihan lain",
"terms": [
[
"Susunan",
"Dari awal (Al-Fatihah → An-Nas), dari Juz 30 ke belakang (30, 29, 28…), atau muka demi muka ke belakang (604 → 1)."
],
[
"Separuh muka",
"Jumlah harian separuh muka dibenarkan; aplikasi mengira separuh-separuh."
],
[
"Hari belajar dan rehat",
"Pilih berapa hari seminggu anda belajar. Hari ini juga boleh dijadikan hari rehat; streak anda kekal."
],
[
"Muka lemah",
"Jika anda tersilap ayat dalam Kuiz, mukanya boleh ditanda lemah. Jurulatih Ulangkaji juga menyimpan senarai ayat lemah untuk diuji semula."
],
[
"Mod Tilawah",
"Untuk membaca sahaja: tiada pelan hafazan, Hari Ini menjadi laman bacaan. Tukar di Tetapan → Mod aplikasi; pelan hafazan anda disimpan."
]
],
"choose_title": "Kaedah mana patut saya pilih?",
"choose": [
[
"Saya baru mula menghafaz, atau saya kanak-kanak",
"Harian Mudah"
],
[
"Saya mahu hafazan sangat kukuh dan ada masa setiap hari",
"Tikrar Madinah"
],
[
"Saya sudah (atau hampir) khatam hafazan dan mahu ulangkaji kuat",
"Kitaran Uthmaniyah, atau Tikrar Madinah dengan Ulangkaji sahaja"
],
[
"Guru saya beri pelan",
"Pelan sendiri"
]
],
"guide": [
[
"🏠",
"Hari Ini",
[
"Hari Ini menunjukkan pelan anda: pelajaran baharu, muka terkini dan ulangkaji lama.",
"Ketik tugasan apabila selesai; ketik lagi untuk batal. Ketik 📖 untuk buka muka itu dalam mushaf.",
"✏️ Ubah hari ini membolehkan langkau tugasan, tambah tugasan sendiri, atau jadikan hari rehat.",
"Suis ☀️/🌙 di atas menukar mod cerah dan malam. 🔥 menunjukkan streak anda."
]
],
[
"📖",
"Membaca mushaf",
[
"Leret ke kiri atau kanan untuk tukar muka. Ketik muka untuk papar atau sembunyi bar atas dan bar audio; teks tidak bergerak. Anak panah ‹ (kiri atas) untuk keluar dari Mushaf.",
"Ketik nama surah di atas untuk Maklumat surah (muka, juz, sajdah, Dengar, Uji).",
"Pergi ke (kiri atas): Surah, Juz (dengan 7 butang manzil) dan Penanda.",
"۩ Sajdah muncul di atas pada muka yang ada ayat sajdah. Untuk mewarnakan nombor ayat yang ada ayat serupa, hidupkan “Tanda ayat yang ada ayat serupa” dalam Tetapan.",
"Menu ⋮ → Tetapan: tulisan, terjemahan, cara tukar muka, jarak halaman (Selesa atau Penuhi skrin), mod malam, audio perkataan."
]
],
[
"👆",
"Ayat dan perkataan",
[
"Tekan lama satu ayat untuk buka menunya: Penanda, Nota, Kongsi, Terjemahan, Main, Uji, Serupa.",
"Semasa ayat dipilih, ketik ayat lain untuk pilih satu julat — menu berfungsi untuk semuanya.",
"Tekan lama perkataan: menu ayat dibuka dengan perkataan itu dipilih bersama maknanya. Ketik 🔊 untuk dengar. Akarnya ada di Terjemahan → Akar; ketik akar untuk lihat semua ayatnya.",
"Mahu gaya Quran.com? Hidupkan Tetapan → “Ketik mana-mana perkataan untuk dengar”.",
"Ketik ✕, ruang kosong, atau butang Kembali untuk batal pilihan."
]
],
[
"🎧",
"Mendengar",
[
"Pemain di bawah muka: main, ayat sebelum/seterusnya, ulang, kelajuan dan ⚙️ tetapan.",
"Dalam ⚙️ anda pilih qari, julat Dari–Hingga, berapa kali ulang setiap ayat dan seluruh julat.",
"Senarai qari menunjukkan di atas qari yang telah disimpan untuk surah semasa.",
"Muat turun audio (Tetapan atau menu) menyimpan bacaan untuk didengar tanpa internet."
]
],
[
"🧠",
"Uji diri",
[
"Ujian sembunyi/tunjuk (menu ⋮): ayat disembunyikan; ketik untuk tunjuk, Petunjuk menunjukkan perkataan pertama.",
"Jurulatih Ulangkaji (Alatan): pilih bahagian lemah, juz, surah atau muka. Baca setiap ayat tersembunyi, ketik Tunjuk, kemudian tanda ✓ Betul, ~ Ragu atau ✗ Salah. Boleh jeda bila-bila masa; ayat lemah disimpan untuk diuji semula.",
"Kuiz (Alatan): ayat seterusnya, ayat sebelum, lengkapkan ayat, surah mana, dan Ayat serupa.",
"Ayat serupa: dari menu ayat, lihat ayat yang hampir sama dengan perkataan sama ditonjolkan, dan “Uji saya dengan ayat ini”."
]
],
[
"📚",
"Memahami",
[
"Terjemahan (glob 🌐 di atas): pilih satu atau lebih terjemahan.",
"Dalam helaian Terjemahan ayat: tab Terjemahan, Tafsir, Perkataan dan Akar. Pilih terjemahan atau tafsir yang mahu dipaparkan dari senarai di atas.",
"Tafsir dimuat turun setiap surah kali pertama dan kemudian berfungsi tanpa internet. “Simpan tafsir ini” menyimpan kesemua 114 surah.",
"Kata demi kata: ketik perkataan untuk dengar. “Simpan audio perkataan” menyimpan satu surah penuh."
]
],
[
"🌙",
"Mod Tilawah",
[
"Untuk yang banyak membaca: Tetapan → Mod aplikasi → Tilawah.",
"Hari Ini menjadi laman bacaan: Teruskan bacaan, Pergi ke, Dengar, Penanda, Tasbih.",
"Semua yang lain kekal dalam tab Al-Quran, Alatan dan Profil. Tukar semula bila-bila masa; pelan hafazan anda kekal."
]
],
[
"⚙️",
"Tetapan dan data anda",
[
"Bahasa: English, العربية, Özbekça (ejaan baharu atau lama) dan Bahasa Melayu.",
"Penampilan: cerah atau malam, empat rupa (Teal, Pasir & emas, Lautan, Lavender) dan saiz teks. Bacaan Al-Quran: semua tetapan pembaca.",
"Sandaran: simpan fail kemajuan anda. Log masuk untuk menyimpannya di awan dan gunakan di telefon lain.",
"Butang Kembali menutup satu perkara pada satu masa: tetingkap → halaman penuh → pilihan → sub-halaman → Hari Ini. Dari Hari Ini ia keluar dari aplikasi.",
"Tanpa internet: mushaf, pelan anda, bacaan, tafsir dan audio perkataan yang disimpan semuanya berfungsi."
]
],
[
"💡",
"Petua hafazan",
[
"Tasmi’ pelajaran baharu kepada seseorang (atau rakam diri) sebelum tandakan selesai.",
"Jangan tinggalkan Ar-Rabt — muka terkini paling mudah hilang.",
"Gunakan Jurulatih Ulangkaji seminggu sekali untuk juz paling lemah, dan kerap uji ayat serupa.",
"Hafaz menggunakan satu susun atur mushaf yang sama — aplikasi ini menggunakan muka Madinah 1421H yang biasa."
]
]
]
},
"uz": {
"credits_title": "Manbalar va minnatdorçilik",
"credits_tag": "Ilovada işlatilgan hamma narsa, minnatdorçilik bilan",
"methods_title": "Hifz va takrorlaş usullari",
"methods_tag": "Har bir reja qanday işlaşi, qadamma-qadam",
"guide_title": "Ilovadan foydalaniş",
"guide_tag": "Har bir bölim uçun qisqa qöllanma",
"credits_intro": "Bu bepul ilova yuzaga kelişiga hissa qöşgan barçaga Alloh mukofot bersin. Qur’on matnlari, tarjimalar va tafsirlar hiç özgartirişsiz, aynan naşr qilinganidek körsatiladi.",
"credits": [
[
"Qur’on matni va tarjimalar",
"Tanzil.net — Usmoniy va oddiy Qur’on matni hamda öqiş oynasidagi tarjimalar (har bir tarjima tarjimonining nomi bilan).",
"https://tanzil.net"
],
[
"Mushaf sahifalari (Madina 1421 h. tartibi), Hind-Pokiston yozuvi, özbekça lotin tarjima",
"Quranic Universal Library (QUL), Tarteel.",
"https://qul.tarteel.ai"
],
[
"Qur’on şriftlari",
"DigitalKhatt şriftlari, SIL Open Font License 1.1 litsenziyasi.",
"https://digitalkhatt.org"
],
[
"Tafsir",
"«Al-Muxtasar fi tafsiril Qur’onil karim» (Qur’on tadqiqotlari tafsir markazi) arab, ingliz, özbek va indonez tillarida hamda Sa’diy tafsiri (arabça) — QuranEnc.com dan olinadi va ularning şartlariga köra yangilanib boriladi.",
"https://quranenc.com"
],
[
"Öxşaş oyatlar, takrorlanuvçi iboralar, söz ildizlari, sözma-söz ma’nolar, sura ma’lumotlari",
"Quranic Universal Library (QUL), Tarteel.",
"https://qul.tarteel.ai"
],
[
"Tilovatlar",
"Quran.com, Tarteel va QuranicAudio.com bepul Qur’on audio kutubxonalaridan oyatma-oyat va butun sura tilovatlari; har bir qorining nomi qorilar röyxatida bor.",
"https://quranicaudio.com"
],
[
"Sözlarning talaffuzi",
"Quran.com.",
"https://quran.com"
],
[
"Madina takror usuli",
"Tikrar Academy tomonidan örgatiladi.",
"https://www.tikrar.net"
]
],
"credits_free": "Bu ilova bepul, reklamasiz va sotilmaydi. Kontent har bir manbaning şartlariga köra tijoriy bölmagan, ta’limiy maqsadda işlatiladi. Biror matnda xato körsangiz, bizga xabar bering — manbaga yetkazamiz.",
"methods_intro": [
"Ilovadagi har bir reja hifz talabalari doim işlatgan uç qismga asoslanadi:",
"• Sabaq (yangi dars) — bugungi yangi miqdor.",
"• Ar-Rabt / Sabqiy (boğlaş) — yaqindagi sahifalar, yangi yodlangan joy oldingisiga mahkam ulanişi uçun har kuni takrorlanadi.",
"• Murojaa / Manzil (eski takror) — eskiroq hamma narsa, hiç narsa unutilmasligi uçun aylanma tarzda takrorlanadi.",
"Usullar har bir qism qança bölişi va eski takror qanday aylanişi bilan farq qiladi. Usulni istalgan payt Sozlamalar → Mening rejam bölimida özgartirişingiz mumkin; yutuqlaringiz saqlanib qoladi."
],
"methods": [
{
"ico": "🕌",
"name": "Madina takror usuli",
"short": "Kuçli takror, har kuni boğlaş, hammasi har 6 kunda takrorlanadi.",
"parts": [
[
"Yangi dars",
"Kundalik miqdoringiz (masalan 1 sahifa). Vazifada 5 ta kiçik qadam bor, ularni birma-bir belgilaysiz: kecagi darsni takrorlaş, qorini tinglaş, ma’nosini (tafsirini) öqiş, yangi qismni 40 marta takrorlaş (kundalik miqdor 3 sahifa yoki köp bölsa 30 marta) va öz tilovatingizni yozib oliş."
],
[
"Ar-Rabt (boğlaş)",
"Har kuni yaqindagi sahifalaringizni — taxminan oxirgi 25 darsni takrorlaysiz. Yangi yodlangan joy aynan şu bilan mustahkamlanadi."
],
[
"Eski takror (6 kunlik aylana)",
"Yaqindagi sahifalardan oldingi hamma narsa 6 ta teng qismga bölinadi. Har kuni bir qism, şunda hammasi har 6 kunda takrorlanadi. Har bir tugagan aylana «tur» deyiladi."
],
[
"Faqat takror",
"Faqat takrorni tanlasangiz, yodlagan hamma narsangiz 6 kunga bölinadi."
]
],
"best": "Kimga mos: kuniga 1–2 soat ajrata oladigan va juda mustahkam yodlaşni xohlaydigan talabaga.",
"tip": "Maslahat: 40 marta takrorni kun davomida bölib qiling (masalan 4 × 10)."
},
{
"ico": "🌙",
"name": "Usmoniy aylanalar",
"short": "Asta-sekin kattalaşadigan 4 aylanada takror — boşida yengil, keyin kuçli.",
"parts": [
[
"Qanday işlaydi",
"Har kuni ma’lum miqdordagi porani takrorlaysiz (özingiz tanlaysiz, masalan 1 yoki 2). Poralaringiz 4 aylanada önib çiqiladi:"
],
[
"1-aylana",
"Har bir poraning oxirgi 5 sahifasi."
],
[
"2-aylana",
"Har bir poraning oxirgi 10 sahifasi."
],
[
"3-aylana",
"Har bir poraning oxirgi 15 sahifasi."
],
[
"4-aylana",
"Butun pora."
],
[
"4-aylanadan keyin",
"Yana 1-aylanadan boşlanadi yoki butun poralar bilan davom etadi — «Mening rejam»da tanlaysiz."
],
[
"Yangi yodlaş",
"Usmoniy aylanalar — takrorlaş usuli. Agar yangi yodlayotgan bölsangiz, yangi dars va yaqindagi sahifalar «Oddiy kundalik»dagidek qöşiladi."
]
],
"best": "Kimga mos: köp yodlaganlar (bir neçta pora yoki butun Qur’on) va tartibli, barqaror takrorni xohlovçilarga.",
"tip": "Maslahat: poralarning oxiri köpinça eng zaif joy böladi — dastlabki aylanalar aynan şuni mustahkamlaydi."
},
{
"ico": "✨",
"name": "Oddiy kundalik",
"short": "Davom ettiriş oson bölgan barqaror sur’at.",
"parts": [
[
"Yangi dars",
"Kundalik miqdoringiz: yarim sahifa, 1 sahifa, 2 sahifa… özingiz tanlaysiz."
],
[
"Yaqindagi takror",
"Taxminan oxirgi 6 darsdagi sahifalar, har kuni. Guruh har 6 darsda yangidan boşlanadi, şuning uçun haddan taşqari uzayib ketmaydi."
],
[
"Eski takror",
"Kuniga ma’lum miqdordagi butun pora (özingiz tanlaysiz), yodlaganlaringiz böyiça tartib bilan aylanib boradi."
]
],
"best": "Kimga mos: endi boşlayotganlar, bolalar va band kunlar uçun.",
"tip": "Maslahat: har kuni ozgina — haftada bir marta köpdan yaxşiroq."
},
{
"ico": "✏️",
"name": "Öz rejam",
"short": "Ustoziga yoki öz jadvaliga ergaşadigan talabalar uçun.",
"parts": [
[
"Yangi dars",
"Siz tanlagan miqdor (yoki umuman yöq)."
],
[
"Yaqindagi sahifalar",
"Har kuni oxirgi neçta sahifani takrorlaş."
],
[
"Eski takror",
"Yo «aylanma» — kuniga ma’lum sahifa, yodlaganlaringizning hammasini aylanib — yoki qat’iy haftalik jadval (masalan duşanba 1–20-sahifalar, seşanba 21–40)."
],
[
"Dam oliş kunlari va öz vazifalaringiz",
"Dam oliş kunlarini tanlang va 5 tagaça öz vazifangizni qöşing (masalan «Ustozga eşittiriş»)."
]
],
"best": "Kimga mos: rejasini ustozi belgilaydigan madrasa va halqa talabalariga.",
"tip": "Maslahat: ustozingiz jadvalini bir marta kiritib qöying, keyin har kuni vazifalarni belgilab boring."
}
],
"terms_title": "Boşqa atamalar va imkoniyatlar",
"terms": [
[
"Tartib",
"Boşidan (Fotiha → Nos), 30-poradan orqaga (30, 29, 28…) yoki sahifama-sahifa orqaga (604 → 1)."
],
[
"Yarim sahifalar",
"Kundalik miqdor yarim sahifa bölişi mumkin; ilova yarimlarni hisoblab boradi."
],
[
"Öqiş va dam oliş kunlari",
"Haftada neça kun öqişingizni tanlang. Bugunni dam oliş kuni qiliş ham mumkin; ketma-ket kunlaringiz saqlanadi."
],
[
"Zaif sahifalar",
"Testda oyatni topa olmasangiz, uning sahifasi zaif deb belgilanişi mumkin. Takrorlaş murabbiyi ham qayta sinaş uçun zaif oyatlar röyxatini saqlaydi."
],
[
"Tilovat rejimi",
"Faqat öqiş uçun: hifz rejasi yöq, Bugun öqiş sahifasiga aylanadi. Sozlamalar → Ilova rejimi orqali almaştiriladi; hifz rejangiz saqlanadi."
]
],
"choose_title": "Qaysi usulni tanlay?",
"choose": [
[
"Hifzni endi boşlayapman yoki men bolaman",
"Oddiy kundalik"
],
[
"Juda mustahkam yodlaşni xohlayman va har kuni vaqtim bor",
"Madina takror usuli"
],
[
"Hifzni tugatdim (yoki deyarli) va kuçli takror kerak",
"Usmoniy aylanalar yoki «Faqat takror» bilan Madina takror usuli"
],
[
"Rejani ustozim beradi",
"Öz rejam"
]
],
"guide": [
[
"🏠",
"Bugun",
[
"Bugun bölimida kunlik rejangiz bor: yangi dars, yaqindagi sahifalar va eski takror.",
"Vazifani tugatganda ustiga bosing; bekor qiliş uçun yana bosing. 📖 ni bossangiz, sahifa Mushafda oçiladi.",
"«✏️ Bugunni özgartiriş» vazifani ötkazib yuboriş, öz vazifangizni qöşiş yoki bugunni dam oliş kuni qiliş imkonini beradi.",
"Tepadagi ☀️/🌙 yorug va tungi rejimni almaştiradi. 🔥 ketma-ket kunlaringizni körsatadi."
]
],
[
"📖",
"Mushafni öqiş",
[
"Sahifalarni çapga yoki öngga surib varaqlang. Yuqori panel va audio panelini körsatiş yoki yaşiriş uçun sahifaga bosing; matn joyidan siljimaydi. Mushafdan çiqiş uçun tepada çapdagi ‹ belgisini bosing.",
"Sura haqida ma’lumot uçun tepadagi sura nomini bosing (sahifalar, poralar, sajda, Tinglaş, Sinaş).",
"Ötiş (tepada çapda): Suralar, Poralar (7 ta manzil tugmasi bilan) va Xatçöplar.",
"Sajda oyati bor sahifalarda tepada «۩ Sajda» çiqadi. Öxşaşi bor oyatlar raqamini rangli qiliş uçun Sozlamalarda «Öxşaşi bor oyatlarni belgilaş»ni yoqing.",
"Menyu ⋮ → Sozlamalar: yozuv, tarjimalar, sahifa çeviriş, sahifa oraliği (Qulay yoki Ekranni töldiriş), tungi rejim, söz ovozi."
]
],
[
"👆",
"Oyatlar va sözlar",
[
"Oyat menyusini oçiş uçun uni bosib turing: Xatçöp, Qayd, Ulaşiş, Tarjima, Ijro, Sinaş, Öxşaş.",
"Oyat tanlangan paytda boşqa oyatni bossangiz, butun oraliq tanlanadi — menyu hammasi uçun işlaydi.",
"Sözni bosib turing: oyat menyusi şu söz va uning ma’nosi bilan oçiladi. Eşitiş uçun 🔊 ni bosing. Ildizi Tarjima → Ildizlar bölimida; ildizni bossangiz, u kelgan barça oyatlar çiqadi.",
"Quran.com dagidek bölişini xohlaysizmi? Sozlamalar → «Istalgan sözni bosib eşitiş»ni yoqing.",
"Tanlovni bekor qiliş uçun ✕ ni, böş joyni yoki Orqaga tugmasini bosing."
]
],
[
"🎧",
"Tinglaş",
[
"Pleyer sahifa ostida: ijro, oldingi/keyingi oyat, takror, tezlik va ⚙️ sozlamalar.",
"⚙️ da qorini, Dan–Gaça oraliqni, har bir oyat va butun oraliq neça marta takrorlanişini tanlaysiz.",
"Qorilar röyxatining tepasida joriy sura uçun saqlab olganlaringiz körsatiladi.",
"Audio yuklamalar (Sozlamalar yoki menyu) tilovatlarni internetsiz tinglaş uçun saqlaydi."
]
],
[
"🧠",
"Özingizni sinaş",
[
"Yaşiriş testi (menyu ⋮): oyatlar yaşiriladi; körsatiş uçun bosing, «Yordam» birinçi sözni körsatadi.",
"Takrorlaş murabbiyi (Vositalar): zaif joylar, pora, sura yoki sahifalarni tanlang. Har bir yaşirin oyatni öqing, «Körsatiş»ni bosing, keyin ✓ Töğri, ~ Ikkilandim yoki ✗ Xato deb belgilang. Istalgan payt töxtatiş mumkin; zaif oyatlar qayta sinaş uçun saqlanadi.",
"Test (Vositalar): keyingi oyat, oldingi oyat, oyatni tugatiş, qaysi sura va Öxşaş oyatlar.",
"Öxşaş oyatlar: oyat menyusidan bir xil sözlari ajratilgan öxşaş oyatlarni körasiz va «Şularni menga test qiling»."
]
],
[
"📚",
"Tuşuniş",
[
"Tarjima (tepadagi 🌐): bitta yoki bir neçta tarjimani tanlang.",
"Oyat tarjimasi oynasida: Tarjima, Tafsir, Sözlar va Ildizlar bölimlari. Qaysi tarjima yoki tafsir körsatilişini tepadagi röyxatdan tanlang.",
"Tafsir har bir sura uçun birinçi marta yuklanadi, keyin internetsiz işlaydi. «Bu tafsirni saqlaş» 114 suraning hammasini saqlaydi.",
"Sözma-söz: eşitiş uçun istalgan sözni bosing. «Söz ovozlarini saqlaş» butun surani internetsiz uçun saqlaydi."
]
],
[
"🌙",
"Tilovat rejimi",
[
"Asosan öqiydiganlar uçun: Sozlamalar → Ilova rejimi → Tilovat.",
"Bugun öqiş sahifasiga aylanadi: Öqişni davom ettiriş, Ötiş, Tinglaş, Xatçöplar, Tasbeh.",
"Qolgan hamma narsa Qur’on, Vositalar va Profil bölimlarida qoladi. Istalgan payt qaytişingiz mumkin; hifz rejangiz saqlanadi."
]
],
[
"⚙️",
"Sozlamalar va ma’lumotlaringiz",
[
"Til: English, العربية, Özbekça (yangi yoki eski imlo) va Bahasa Melayu.",
"Köriniş: yorug yoki tungi, tört xil körinişi (Firuza, Qum va tilla, Okean, Lavanda) va matn ölçami. Qur’on öqiş: öqiş oynasining barça sozlamalari.",
"Zaxira nusxa: yutuqlaringizni faylga saqlang. Bulutda saqlaş va boşqa telefonda işlatiş uçun tizimga kiring.",
"Orqaga tugmasi har safar bitta narsani yopadi: oyna → töliq sahifa → tanlov → içki sahifa → Bugun. Bugundan esa ilovadan çiqadi.",
"Internetsiz: Mushaf, rejangiz, saqlangan tilovatlar, tafsir va söz ovozlari internetsiz işlaydi."
]
],
[
"💡",
"Hifz uçun maslahatlar",
[
"Yangi darsni tugatildi deb belgilaşdan oldin kimgadir eşittiring (yoki özingizni yozib oling).",
"Ar-Rabtni hiç tark etmang — yaqindagi sahifalar eng tez unutiladi.",
"Haftada bir marta eng zaif porangizga Takrorlaş murabbiyini işlating va öxşaş oyatlarni tez-tez sinang.",
"Doim bir xil Mushaf tartibidan yodlang — bu ilova keng tarqalgan Madina 1421 h. sahifalaridan foydalanadi."
]
]
]
}
};
const H=()=>HELP[LANG]||HELP.en;
const hLink=u=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.replace(/^https?:\/\/(www\.)?/,''))} ↗</a>`;

function rCredits(){
  const h=H();subHeader(h.credits_title,h.credits_tag);
  $('app').innerHTML=`<div class="card"><div class="mu" style="line-height:1.6">${esc(h.credits_intro)}</div></div>
    <div class="list-card hp-credits">${h.credits.map(([k,v,u])=>`<div class="hp-cr"><b>${esc(k)}</b><div class="mu">${esc(v)}</div><div>${hLink(u)}</div></div>`).join('')}</div>
    <div class="card"><div class="mu" style="line-height:1.6">${esc(h.credits_free)}</div><div class="mu" style="margin-top:8px">${esc(t('ab_version',{v:APP_VERSION}))}</div></div>`;
}
function rMethods(){
  const h=H();subHeader(h.methods_title,h.methods_tag);
  $('app').innerHTML=`<div class="card hp-intro">${h.methods_intro.map(p=>`<p>${esc(p)}</p>`).join('')}</div>
    ${h.methods.map((m,k)=>`<details class="card hp-m"${k===0?' open':''}><summary><span class="hp-ico" aria-hidden="true">${giText(m.ico)}</span><span><b>${esc(m.name)}</b><span class="mu">${esc(m.short)}</span></span></summary>
      <dl class="hp-dl">${m.parts.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
      <div class="hp-best">${esc(m.best)}</div><div class="mu hp-tip">${gi('bulb')} ${esc(m.tip)}</div></details>`).join('')}
    <div class="sec">${esc(h.choose_title)}</div>
    <div class="list-card">${h.choose.map(([a,b])=>`<div class="hp-ch"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>
    <div class="sec">${esc(h.terms_title)}</div>
    <div class="card"><dl class="hp-dl">${h.terms.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div>
    <button class="bigbtn" onclick="setTab('plan')">${esc(t('pr_my_plan'))} ›</button>
    <div class="mu" style="font-size:.78rem;margin:10px 4px">${esc(t('pp_tikrar_credit'))} <a href="https://www.tikrar.net" target="_blank" rel="noopener noreferrer">tikrar.net ↗</a></div>`;
}
function rGuide(){
  const h=H();subHeader(h.guide_title,h.guide_tag);
  $('app').innerHTML=h.guide.map(([ico,title,lines],k)=>`<details class="card hp-m"${k===0?' open':''}><summary><span class="hp-ico" aria-hidden="true">${giText(ico)}</span><span><b>${esc(title)}</b></span></summary>
    <ul class="hp-ul">${lines.map(x=>`<li>${giText(esc(x))}</li>`).join('')}</ul></details>`).join('')
    +`<div class="row" style="gap:8px;margin-top:6px"><button class="g" style="flex:1" onclick="setTab('methods')">${gi('lib')} ${esc(h.methods_title)}</button><button class="g" style="flex:1" onclick="setTab('credits')">${gi('users')} ${esc(h.credits_title)}</button></div>`;
}
