// Queue of LinkedIn posts. Add new posts at the END of this array.
// Fields:
//   id      unique stable id, e.g. "post13" (used for the "تم النشر" state)
//   tag     series tag shown on the card, e.g. "#13_tricky_job"
//   topic   chip label, e.g. "FLUTTER"
//   video   path to the square silent mp4 (put the file in videos/)
//   poster  path to the poster image (optional, "" to skip)
//   caption the full caption INCLUDING hashtags; the copy button copies this verbatim
const POSTS = [
  {
    id: "post1",
    tag: "#1_tricky_job",
    topic: "FLUTTER",
    video: "videos/post1.mp4",
    poster: "videos/post1.jpg",
    caption: "#1_tricky_job\n\nالـ repository فيه try/catch حوالين كل نداء Firestore. ومع كده، خطأ وصل للشاشة كـ \"حصلت مشكلة\"، ومفيش أي حاجة عنه في الـ log.\n\nإزاي؟\n\nفي تطبيق طلبات توصيل، قائمة الطلبات بتتعرض live عن طريق snapshots(). الـ query بتفلتر على العميل أو السائق، ومترتبة بتاريخ الإنشاء.\n\nالـ query دي محتاجة composite index، وكان ناقص على الإنتاج.\n\nالمشكلة إن الـ try/catch في الـ repository بيلف حوالين الـ Future calls بس. الـ stream بيرجع على طول من غير مشاكل، والخطأ بيحصل بعدين جوه الـ stream نفسه. فالـ catch عمره ما شافه.\n\nالخطأ وصل لـ onError في الـ Cubit، وهناك اتحوّل لرسالة عامة من غير ما يتسجل. فالمستخدم شايف مشكلة، والمطوّر مش شايف أي سبب.\n\nاللي عملناه:\n- logging صريح في الـ onError بتاع كل stream subscription في الـ Cubits، ومعاه تعليق إن الأخطاء دي مش بتعدّي على الـ try/catch بتاع الـ repository.\n- إضافة الـ composite indexes الناقصة.\n- رسالة Firestore بتاعة الـ index الناقص فيها لينك إنشائه، فالـ log بقى بيوصلنا للحل على طول.\n\nالدرس: الـ try/catch بيحمي اللحظة اللي بتنادي فيها الـ function. الـ stream بيعيش بعدها، وأخطاؤه محتاجة مكان تاني تتسجل فيه.\n\n#Flutter #Firebase #Streams #ErrorHandling"
  },
  {
    id: "post2",
    tag: "#2_tricky_job",
    topic: "FIREBASE",
    video: "videos/post2.mp4",
    poster: "videos/post2.jpg",
    caption: "#2_tricky_job\n\nنفس الفانكشن بالظبط: count() شغال، لكن sum() بيرجع FAILED_PRECONDITION. ليه؟\n\nفي تطبيق طلبات توصيل، كان فيه dashboard للأدمن بيعرض 8 أرقام: عدد الطلبات، والسائقين، والعملاء، وطلبات النهارده والأسبوع، والإيرادات، والكاش، والفيزا.\n\nالأرقام دي جاية من 8 aggregate queries شغالين بالتوازي جوه Future.wait.\n\nعلى الـ emulator كله كان تمام. أول ما الشاشة اتفتحت على الإنتاج، ظهرت رسالة \"Something went wrong\" على الشاشة كلها.\n\nالسبب كان افتراض صح في حالة وغلط في حالة تانية:\n- count() بفلاتر equality بيكفيه الـ single-field indexes الافتراضية.\n- sum() و average() مختلفين: الحقل اللي بتجمعه لازم يبقى جزء من composite index مع الفلاتر.\n- والـ emulator ما بيفرضش indexes أصلا، فالمشكلة ما ظهرتش غير على الإنتاج.\n\nوفوق ده Future.wait بيفشل كله لو future واحد فشل. فـ3 queries مكسورين وقّعوا الـ 8.\n\nالتشخيص كان بنداء REST مباشر لـ runAggregationQuery بنفس الـ query، فرجع FAILED_PRECONDITION ومعاه لينك الـ index المطلوب.\n\nالإصلاح: composite indexes في firestore.indexes.json، واحد للحالة مع رسوم التوصيل والإجمالي، وواحد لطريقة الدفع مع الحالة والإجمالي.\n\nالدروس:\n- emulator أخضر مش معناه production أخضر، على الأقل في الـ indexes.\n- قاعدة صحيحة في نوع query واحد ما بتتعممش لوحدها على نوع تاني.\n- لو الـ dashboard فيه كروت مستقلة، فكّر هل كارت واحد فاشل المفروض يوقّع الشاشة كلها.\n\n#Firebase #Firestore #Flutter #Debugging"
  },
  {
    id: "post3",
    tag: "#3_tricky_job",
    topic: "FLUTTER",
    video: "videos/post3.mp4",
    poster: "videos/post3.jpg",
    caption: "#3_tricky_job\n\nإيه اللي يحصل لو التطبيق بتاعك بيدعم لغة، وFlutter نفسه ما بيدعمهاش؟\n\nفي تطبيق بيخدم لاجئين في أوروبا، دعمنا 14 لغة، منها الصومالية والتغرينية.\n\nترجمة نصوص التطبيق نفسها كانت سهلة: ملفات ARB زي أي لغة تانية.\n\nالمشكلة كانت في نصوص Flutter نفسه: زرار OK في الـ dialogs، والـ date picker، وtooltip زرار الرجوع. دي جاية من GlobalMaterialLocalizations وGlobalCupertinoLocalizations، والاتنين ما بيدعموش اللغتين دول.\n\nيعني لو المستخدم اختار الصومالية، الـ widgets اللي محتاجة MaterialLocalizations مش هتلاقي delegate للغة دي.\n\nالحل كان delegate صغير بيلف حوالين الأصلي:\n- isSupported بيرجع true لأي لغة.\n- load بيسأل الـ delegate الأصلي: بتدعم اللغة دي؟ لو آه بيحمّلها، ولو لأ بيحمّل الإنجليزي.\n- نصوص التطبيق نفسها بتفضل جاية من S.delegate، ومترجمة للغة المستخدم.\n\nالنتيجة إن المستخدم بيشوف التطبيق كله بلغته، وأزرار النظام القليلة بالإنجليزي، بدل ما التطبيق يقع.\n\nومعاه قرار تاني: لما المستخدم يغيّر اللغة، الشاشات بتتبني من جديد بـ KeyedSubtree مربوط باللغة. ده بيضمن إن مفيش نصوص قديمة فاضلة في الـ navigation stack، وتمنه إن الـ state المحلي للشاشات بيضيع. وده trade-off قبلناه وإحنا عارفينه.\n\nالدرس: \"التطبيق بيدعم 14 لغة\" معناها إنك اختبرت كل طبقة في الـ stack باللغات دي، مش بس ملفات الترجمة بتاعتك.\n\n#Flutter #Localization #i18n #MobileDevelopment"
  },
  {
    id: "post4",
    tag: "#4_tricky_job",
    topic: "FLUTTER",
    video: "videos/post4.mp4",
    poster: "videos/post4.jpg",
    caption: "#4_tricky_job\n\nflutter analyze: No issues found.\nflutter build web: تمام.\nوالشاشة بتقع أول ما تتفتح.\n\nالـ dashboard في المشروع ده متقسم لكذا package: تطبيق موبايل، ونسخة ويب بتستضيف نفس الشاشات. كل نسخة MaterialApp منفصل، وكل واحد بيعرّف الـ MultiRepositoryProvider بتاعه بإيده.\n\nالمشكلة إن استضافة شاشة مش معناها إنك ورثت الـ providers بتوعها.\n\nلو الشاشة بتعمل context.read<T>() والـ T ده مش متعرّف في الـ shell اللي مستضيفها، هيحصل ProviderNotFoundException. وده هيحصل وقت التشغيل بس، وعلى الـ shell ده بس. الـ type system مش هيشتكي، لأن DI بالـ Provider مش بيتحقق وقت الـ compile.\n\nده حصل أكتر من مرة:\n- 3 services ناقصة في نسخة الويب، فوقّعت شاشات تفاصيل المجموعة وإنشاء البوست وإعدادات المجموعة.\n- ومرة نفس الخطأ ظهر طبقة أعمق: package المنظمة استضاف شاشات community من التطبيق الأساسي، وكان ناقصه Cubit للمستخدمين المحظورين.\n\nالإصلاح المباشر كان إضافة الـ providers الناقصة. لكن الأهم كان فحص الـ parity: نستخرج أنواع الـ providers من app.dart في النسختين ونقارنهم بـ diff. النسختين دلوقتي 40 provider في كل واحدة، بنفس الأنواع.\n\nوبصراحة، ده فحص بالـ grep، مش test. الخطوة الأحسن إن قائمة الـ providers تبقى function مشتركة الكل بيستدعيها، أو smoke test بيفتح كل route في كل shell.\n\nالدرس: لما تعيد استخدام شاشة في سياق جديد، انت بتعيد استخدام الـ dependencies بتاعتها كمان، حتى لو مش شايفها في الـ constructor.\n\n#Flutter #FlutterWeb #Architecture #DependencyInjection"
  },
  {
    id: "post5",
    tag: "#5_tricky_job",
    topic: "FLUTTER",
    video: "videos/post5.mp4",
    poster: "videos/post5.jpg",
    caption: "#5_tricky_job\n\nشاشة بتعرض كل البيانات صح.. وكل زرار فيها بيرجّع \"مش مسموح لك\". إزاي الاتنين يحصلوا مع بعض؟\n\nده اللي حصل في لوحة إشراف على المحتوى لتطبيق Flutter + Firebase اشتغلنا عليه. المشرف يفتح طابور البلاغات، يلاقيه كامل. يضغط أي إجراء، يرجع الخطأ: الجلسة مالهاش moderation role.\n\nالسبب إن القراءة والكتابة كانوا بيتحققوا بطريقتين مختلفتين:\n- القراءة: Firestore rule بتطابق الـ uid.\n- الكتابة: callable بتشترط custom claim اسمه role جوه الـ ID token.\n\nوالجلسة كانت anonymous، والـ claim بيتسك وقت الدخول ومش بيظهر في التوكن إلا بعد force refresh. ولقينا 3 طرق توصّل لجلسة من غير role: مسار فتح مباشر من غير refresh، وفشل سك الـ claim كان بيتبلع بصمت، والـ uid ممكن يتغير في cold start.\n\nالحل السهل \"اعمل logout وادخل تاني\" كان هيخفي العَرَض بس. فعملنا العكس: الجلسة بتصلّح نفسها.\n- قبل أي إجراء، خطوة ensure بتتأكد إن الـ claim موجود فعلًا في التوكن: getIdTokenResult مع force refresh، ومحاولة تانية بعد 350ms لأن الـ claim بياخد لحظة على ما يوصل.\n- لو السيرفر رجّع \"missing moderation role\" تحديدًا، بنعيد سك الـ claim وبنعيد الإجراء مرة واحدة بس.\n- والسيناريو متغطي بـ unit test.\n\nالنتيجة: الجلسة بتصلّح نفسها بدل ما المشرف يقف قدام رسالة مالهاش معنى. والإصلاح كله على الكلاينت، من غير ما نلمس الـ backend.\n\nالدرس: نجاح القراءة مش دليل إن الجلسة سليمة. لو القراءة والكتابة بيتحققوا بآليتين مختلفتين، لازم تختبر كل واحدة لوحدها.\n\nانتوا بتتعاملوا إزاي مع الـ custom claims اللي بتتسك بعد تسجيل الدخول؟\n\n#Flutter #Firebase #Authorization #SoftwareEngineering"
  },
  {
    id: "post6",
    tag: "#6_tricky_job",
    topic: "FIREBASE",
    video: "videos/post6.mp4",
    poster: "videos/post6.jpg",
    caption: "#6_tricky_job\n\nCloud Function بتكتب في نفس الـ document اللي شغّلها. إيه اللي يمنعها تشغّل نفسها للأبد؟\n\nفي منصة Flutter + Firebase بتدعم 14 لغة، المحتوى بيتكتب بالإنجليزي بس، وFirestore trigger بيترجمه لـ13 لغة ويكتبهم في نفس الـ document.\n\nالفكرة بسيطة، بس فيها 4 مشاكل:\n1. الكتابة نفسها بتطلق الـ trigger تاني.\n2. لو ترجمة لغة واحدة فشلت، أي إعادة ممكن تكتب وتطلق trigger جديد.\n3. اختيارات الـ poll متخزنة كـ index، فالترتيب لازم يفضل ثابت في كل لغة.\n4. فيه بيانات قديمة متخزنة كـ plain string مش map.\n\nاللي عملناه:\n- fingerprint للحقول الإنجليزية قبل التغيير وبعده. لو ما اتغيرتش ومفيش لغة ناقصة، الـ function تخرج من غير ما تعمل حاجة.\n- قبل الكتابة بنقارن الناتج باللي موجود. لو متطابق، مفيش write. ده اللي بيخلي الفشل الجزئي يستقر.\n- كل اللغات بتتترجم بالتوازي، واللغة اللي تفشل بتتسجل في الـ log وبتتخطى بدل ما توقّع الباقي.\n- اختيارات الـ poll بتتترجم عنصر عنصر عشان الترتيب يفضل زي ما هو.\n- على الكلاينت: لغة المستخدم، بعدها الإنجليزي، بعدها أي قيمة موجودة.\n\nقرار مقصود: المحتوى اللي بيكتبه المستخدمين مستبعد من الترجمة التلقائية.\n\nالدرس: أي trigger بيكتب في المصدر بتاعه لازم يجاوب على سؤال \"إمتى أقف؟\" قبل سؤال \"أعمل إيه؟\".\n\nانتوا بتمنعوا الـ triggers من إنها تعيد تشغيل نفسها إزاي؟\n\n#Firebase #CloudFunctions #Flutter #SoftwareEngineering"
  },
  {
    id: "post7",
    tag: "#7_tricky_job",
    topic: "FIREBASE",
    video: "videos/post7.mp4",
    poster: "videos/post7.jpg",
    caption: "#7_tricky_job\n\nإمتى يبقى عندك اتنين ids لنفس المنظمة، والمقارنة بتقول إنهم مختلفين؟\n\nفي نظام فيه migration لسه ما خلصش، المنظمة الواحدة كان ليها id قديم وid معتمد جديد. الـ dashboard كان واخد باله: أي id بيعدّي على mapper يتحوّل للمعتمد قبل أي query.\n\nالمشكلة إن السيرفر ما كانش بيعمل نفس الخطوة.\n\nدالة تسجيل الدخول كانت بتسك custom claim فيه الـ id الخام، والبلاغات متخزنة بالـ id المعتمد. والتحقق، سواء في Cloud Function أو Firestore rule، كان strict equality.\n\nالنتيجة: طابور البلاغات بيظهر لأن القراءة بتتحقق بالـ uid، لكن كل إجراء بيرجع permission-denied. والأصعب إن الرفض كان برسالة عامة، فالسبب مش باين.\n\nاللي عملناه:\n- نسخة server من الـ mapper، وعليها تعليق صريح إنها لازم تفضل متزامنة مع نسخة Dart.\n- الـ id بيتحوّل للمعتمد قبل سك الـ claim، فالـ rule تقدر تفضل exact match.\n- دالة sameOrganization بدل === في أي مقارنة بين claim وid متخزن.\n- كل فرع رفض بقى له سطر log مستقل بيقول السبب.\n\nوبعدها نفس الغلطة ظهرت على الكلاينت في تسجيل الدخول واسترجاع الجلسة، واتصلحت بنفس الفكرة: مقارنة بتفهم الـ aliases بدل ==.\n\nالدرس: أثناء أي migration، الهوية مش قيمة واحدة. أي == على id في الفترة دي يستاهل مراجعة. وأي رفض صلاحية من غير سبب مكتوب في الـ log هيكلفك ساعات.\n\nعندكم migration شغال دلوقتي؟ راجعتوا مقارنات الـ ids فيه؟\n\n#Firebase #DataMigration #Authorization #BackendDevelopment"
  },
  {
    id: "post8",
    tag: "#8_tricky_job",
    topic: "FLUTTER",
    video: "videos/post8.mp4",
    poster: "videos/post8.jpg",
    caption: "#8_tricky_job\n\n5 طلبات رجعوا 401 في نفس اللحظة. التطبيق هيعمل login كام مرة؟\n\nلو الإجابة 5، يبقى عندك 5 توكنات بتلغي بعض، والطلبات المعادة ممكن تفشل تاني.\n\nفي تطبيق موبايل شغال على API gateway، الموضوع كان أعقد شوية:\n- الـ JWT بيتبعت في الـ header، وفيه employee token تاني جوه الـ body.\n- فشل الجلسة بييجي بـ3 أشكال: 401 حقيقي، أو HTTP 200 والرسالة بتقول إن التوكن انتهى، أو HTTP 200 والرسالة بتقول إن التوكن مش مطابق لأن الحساب اتفتح على جهاز تاني.\n\nالحالة التالتة مش انتهاء جلسة. لو عملت re-login تلقائي فيها، هتطرد الجهاز التاني. التصرف الصح هو logout مع رسالة واضحة.\n\nاللي عملناه:\n- Single-flight lock: أول طلب يفشل بيبدأ re-login، وكل الطلبات التانية بتستنى نفس الـ Future. الفكرة في سطر واحد:\n_ongoingReAuth ??= reAuthenticate().whenComplete(...)\n- طلب الـ login بيتبعت من Dio منفصل من غير interceptors، علشان ما يحصلش recursion.\n- كل طلب ليه إعادة واحدة بس، محمية بـ flag. لو فشل تاني، logout.\n- التوكن الجديد بيتحط في الطلب المعاد، في الـ header وكمان في الـ body أو الـ query حسب نوع الطلب.\n- الـ logout نفسه single-flight، علشان المستخدم ما يشوفش 3 شاشات login ورا بعض.\n- منطق التفرقة بين الحالات التلاتة في class واحد، ومتغطي بـ unit tests.\n\nالدرس: الـ concurrency مش بس في الـ isolates والـ streams. أي حاجة ممكن تحصل مرتين في نفس الوقت، زي re-login أو logout، محتاجة lock.\n\nعندكم حماية من إن أكتر من طلب يجدد التوكن في نفس الوقت؟\n\n#Flutter #Dio #Concurrency #MobileDevelopment"
  },
  {
    id: "post9",
    tag: "#9_tricky_job",
    topic: "FIREBASE",
    video: "videos/post9.mp4",
    poster: "videos/post9.jpg",
    caption: "#9_tricky_job\n\nمين يقرر البلاغ يروح لمين؟\n\nلو الإجابة \"التطبيق\"، يبقى أي حد عدّل التطبيق يقدر يبعت البلاغ بعيد عن المشرفين اللي المفروض يشوفوه.\n\nفي منصة Flutter + Firebase فيها محتوى بيكتبه المستخدمين، كل بلاغ لازم يوصل لمشرفي منظمة معينة أو لفريق المنصة.\n\nاللي عملناه:\n- الكلاينت مش بيكتب organizationId خالص. الـ Firestore rules بتسمح بقائمة حقول محددة بـ keys().hasOnly، وحقول التوجيه مش منها.\n- البلاغ مقفول قدام أي update أو delete من الكلاينت.\n- Cloud Function اسمها onReportCreated هي الكاتب الوحيد للمنظمة والمشرفين والأولوية. ولو مفيش منظمة، البلاغ بيروح لفريق المنصة، ما بيتسابش فاضي.\n- عدادات البلاغات المعلقة بتكتبها الـ functions بس.\n- إجراء الإشراف نفسه callable بيعمل الإجراء وتغيير الحالة والـ history في transaction واحد.\n\nوبعدها جه أكبر درس.\n\nطابور البلاغات كان فاضي على الويب والموبايل، والبلاغات بتتسجل عادي.\n\nالسبب: الـ trigger عمره ما اتعمله deploy. الكود موجود وبيعمل compile، بس مش على الإنتاج. أول ما شغّلنا firebase functions:list، كل الـ functions التانية كانت موجودة إلا functions الإشراف.\n\nولأن الكلاينت مش بيكتب المنظمة بالتصميم، كل البلاغات اتسجلت من غير توجيه، والـ query المتفلترة رجّعت صفر.\n\nالإصلاح كان deploy للـ rules والـ indexes والـ functions، وbackfill للبلاغات القديمة.\n\nالدرس: لما تنقل مسؤولية للسيرفر، الـ deploy نفسه بيبقى جزء من صحة النظام. ولو نفس العطل ظاهر على الويب والموبايل، دوّر في الحاجة المشتركة بينهم الأول.\n\n#Firebase #Firestore #Security #Flutter"
  },
  {
    id: "post10",
    tag: "#10_tricky_job",
    topic: "FIREBASE",
    video: "videos/post10.mp4",
    poster: "videos/post10.jpg",
    caption: "#10_tricky_job\n\nإزاي تمنع حد يبعتلك رسايل، من غير ما يعرف إنك عملتله block؟\n\nApp Store بيطلب من أي تطبيق فيه محتوى من المستخدمين إنه يبقى فيه block. الشرط اللي محدش بيقوله في المتطلبات: المحظور ما يعرفش إنه اتحظر.\n\nتلات حلول بتتاخد بسرعة، وتلاتتهم فيهم مشكلة:\n- الحظر في الواجهة بس: أي نسخة معدّلة من التطبيق بتبعت عادي.\n- السيرفر يرد \"إنت محظور\": كده سلّمت المعلومة للطرف الغلط.\n- قايمة المحظورين تبقى مقروءة للطرفين: التاني يستنتج من غير ما حد يقوله.\n\nاللي عملناه:\n- قايمة blockedUsers تحت كل مستخدم، صاحبها بس اللي يقراها.\n- قاعدة الإرسال في المحادثة الفردية بتستخدم exists() على قايمة حظر الطرف التاني.\n- أهم نقطة: exists() جوه القواعد مش خاضعة لقواعد القراءة. يعني القاعدة تقدر تشوف document المستخدم نفسه ما يقدرش يقراه.\n- الفحص على المحادثات الفردية بس، لأن كل exists() ليها تكلفة.\n- وكل block بيكتب إشارة في collection ما يقراهاش غير الـ Super Admin. block واحد مش بلاغ، لكن عدد كبير منهم على حساب واحد إشارة مهمة لفريق الإشراف.\n\nالدرس: الخصوصية والأمان بيتعارضوا. السيرفر محتاج يعرف، والطرف التاني لأ. والقواعد هي اللي بتفصل بينهم.\n\nإنت بتحل الحالة دي إزاي؟ سيرفر يقرر، ولا العميل يشوف كل حاجة؟\n\n#Firebase #Security #Privacy #Flutter"
  },
  {
    id: "post11",
    tag: "#11_tricky_job",
    topic: "FLUTTER",
    video: "videos/post11.mp4",
    poster: "videos/post11.jpg",
    caption: "#11_tricky_job\nالـ UI مش بيتحدث بعد ما غيّرت الـ state؟ المشكلة في ==\nFLUTTER | مستوى: مبتدئ لمتوسط\n\nعاوز الشاشة تتحدث لما الـ state يتغير، بـ freezed بدل == بإيدي.\n\nليه؟ Bloc و Cubit بيقارنوا الـ state الجديد بالقديم. لو == بتقول إنهم متساويين، الـ state بيتتجاهل والشاشة ما بتتحدثش (ده مكتوب في توثيق Bloc الرسمي).\n\nالمشكلة: ضفت حقل ونسيته في == اللي كتبتها بإيدك. التغيير في الحقل ده ما بيوصلش للشاشة، ومفيش error.\n\nالحل: freezed بتولّد == و hashCode و toString و copyWith من تعريف الكلاس. أي حقل جديد بيدخل في المقارنة لوحده.\n\nالخطوات:\n- أضف freezed_annotation، وفي dev: freezed و build_runner.\n- اكتب الكلاس بـ @freezed و factory constructor.\n- حط السطر: part 'user.freezed.dart';\n- شغّل: dart run build_runner build -d\n\nملحوظة: بعد كل تعديل على الكلاس شغّل الـ generator تاني.\n\nانت بتكتب == بإيدك ولا بتستخدم generator؟\n\n#Flutter #Dart #Bloc #FlutterDev"
  },
  {
    id: "post12",
    tag: "#12_tricky_job",
    topic: "JAVASCRIPT",
    video: "videos/post12.mp4",
    poster: "videos/post12.jpg",
    caption: "#12_tricky_job\nعملت await جوه forEach والكود كمّل من غير ما يستنى؟\n\nJAVASCRIPT | مستوى: مبتدئ لمتوسط\n\nعاوز الكود يستنى كل save يخلص، بـ for...of بدل forEach(async).\n\nليه؟ forEach مبيستناش الـ promises اللي بترجعها الـ callback. هو بيشغّل كل callback ويكمّل على طول، فالسطر اللي بعده بيتنفذ قبل ما الحفظ يخلص. ده مكتوب في توثيق MDN الرسمي.\n\nالمشكلة: await جوه callback بتاع forEach بيوقف الـ callback ده بس، مش الـ loop ولا اللي بعده.\n\nالحل:\n- محتاج ترتيب؟ for...of مع await.\n- محتاج كلهم في نفس الوقت؟ await Promise.all(items.map(save)).\n\nملحوظة: Promise.all بيشغّل الكل مرة واحدة، فمش مناسب لو الترتيب مهم أو لو في حد أقصى للطلبات.\n\nانت اتقابلت مع المشكلة دي قبل كده؟\n\n#JavaScript #AsyncAwait #WebDevelopment #Programming"
  },
  {
    id: "post13",
    tag: "#13_tricky_job",
    topic: "JAVASCRIPT",
    video: "videos/post13.mp4",
    poster: "videos/post13.jpg",
    caption: "#13_tricky_job\nعملت map(parseInt) وطلع [1, NaN, NaN]؟\n\nJAVASCRIPT | مستوى: مبتدئ لمتوسط\n\nعاوز تحوّل مصفوفة strings لأرقام، بـ parseInt(s, 10) بدل map(parseInt).\n\nليه؟ map بتبعت للـ callback تلات حاجات: العنصر والـ index والمصفوفة. و parseInt بياخد تاني حاجة كـ radix، فالـ index بيتفهم كأنه الأساس. ده مكتوب في توثيق MDN الرسمي.\n\nالمشكلة: parseInt(\"2\", 1) بترجع NaN، لأن radix 1 مش مدعوم. فالنتيجة [1, NaN, NaN] ومفيش error.\n\nالحل:\n- ['1','2','3'].map((s) => parseInt(s, 10)) ترجع [1, 2, 3].\n- أو ['1','2','3'].map(Number).\n\nملحوظة: Number بتقبل كمان الكسور والأس (مثلا \"1.1\")، لكن parseInt بتقطع عند أول رقم صحيح.\n\nانت اتقابلت مع المشكلة دي قبل كده؟\n\n#JavaScript #WebDevelopment #Programming #Frontend"
  },
  {
    id: "post14",
    tag: "#14_tricky_job",
    topic: "PYTHON",
    video: "videos/post14.mp4",
    poster: "videos/post14.jpg",
    caption: "#14_tricky_job\nنادّيت الدالة مرتين وLIST القيمة الافتراضية فضلت تكبر؟\n\nPYTHON | مستوى: مبتدئ لمتوسط\n\nعاوز كل نداء يبدأ بـ list فاضية، بـ None كقيمة افتراضية بدل [].\n\nليه؟ القيمة الافتراضية بتتحسب مرة واحدة بس، وقت تعريف الدالة. لو هي list أو dict، نفس الـ object بيتستخدم في كل النداءات. ده تحذير مكتوب في توثيق Python الرسمي.\n\nالمشكلة: add(1) بترجع [1]، وبعدها add(2) بترجع [1, 2] مش [2]. ومفيش error.\n\nالحل:\ndef add(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items\n\nانت اتقابلت مع المشكلة دي قبل كده؟\n\n#Python #Programming #CodingTips #Backend"
  },
  {
    id: "post15",
    tag: "#15_tricky_job",
    topic: "EMBEDDED",
    date: "السبت 5 ديسمبر · 12:00 ظهرًا",
    video: "videos/post15.mp4",
    poster: "videos/post15.jpg",
    caption: "#15_tricky_job\n\nعندك روبوت، والـ encoder المفروض أهم مقاطعة في النظام. بس لو بصيت على الأرقام، هتلاقي حاجة غريبة: الرقم الصغير هو اللي بيكسب.\n\nEMBEDDED | مستوى: متوسط\n\nفي ARM Cortex-M، أولوية المقاطعة بتتقاس بالرقم، بس العكس اللي أغلب الناس متوقعاه: الرقم الأصغر هو الأولوية الأعلى. يعني صفر أعلى من 255، مش أقل. ولما مقاطعتين يجوا في نفس اللحظة، الـ NVIC بيخدم الرقم الأصغر الأول.\n\nوالفخ الأكبر مش في الاتجاه، الفخ في البتات. مش كل الـ 8 بتات متنفذة في الشريحة. لو عندك 4 بتات بس، وكتبت 16، القيمة بتلتف وتطلع صفر. فالمقاطعة اللي كنت ناوي تخليها منخفضة، بقت أعلى مقاطعة في النظام، من غير أي تحذير.\n\nفي روبوت، ده معناه إن الـ encoder بتاعك ممكن يستنى، ومقاطعة ما تستاهلش توقف كل حاجة. أولوية غلط تعني سنسور بيتأخر والمتحكم بيتصرف في اللحظة الغلط.\n\nالدرس: قبل ما تحدد أولوياتك، اعرف اتجاه المقارنة، واعرف كام بت متنفذ فعلًا في الشريحة بتاعتك.\n\nواجهتك أولوية مقاطعة اتلفّت قبل كده؟\n\n#Embedded #ARM #CortexM #Robotics"
  },
  {
    id: "post16",
    tag: "#16_tricky_job",
    topic: "FLUTTER",
    date: "الأحد 6 ديسمبر · 12:00 ظهرًا",
    video: "videos/post16.mp4",
    poster: "videos/post16.jpg",
    caption: "#16_tricky_job\nليه const بيخلي تطبيقك أسرع من غير ما تعمل حاجة؟\n\nFLUTTER | مستوى: مبتدئ\n\nعاوز frames أسرع من غير ما تكتب سطر منطق واحد؟ حط const قدام الـ widgets الثابتة.\n\nليه؟ الـ const constructor بيعمل instance واحد بيتخزن ويتعاد استخدامه. في الـ rebuild الجاي، Flutter بيشوف إنه نفس الـ widget بالظبط، فبيسيبه من غير ما يبنيه تاني. من غير const، كل rebuild بيعمل object جديد حتى لو مفيش حاجة اتغيرت. ده مكتوب في الـ lint الرسمي prefer_const_constructors.\n\nالمشكلة: ناس كتير بتنسى const، فبتدفع تكلفة build في كل setState على widgets ثابتة مالهاش لازمة.\n\nالحل:\n- أي widget ثابت في الشجرة: const قدام الـ constructor.\n- فعّل prefer_const_constructors في analysis_options.yaml وهو يفكّرك بالأماكن.\n\nانت بتستخدم const في كل حتة ولا بتنساها؟\n\n#Flutter #Dart #Performance #MobileDevelopment"
  },
  {
    id: "post17",
    tag: "#17_tricky_job",
    topic: "FLUTTER",
    date: "الاثنين 7 ديسمبر · 12:00 ظهرًا",
    video: "videos/post17.mp4",
    poster: "videos/post17.jpg",
    caption: "#17_tricky_job\nليه التطبيق بيكراش بعد await؟ الـ context هو السبب\n\nFLUTTER | مستوى: مبتدئ لمتوسط\n\nبتعمل await لطلب من السيرفر، وبعدها تستخدم context، وفجأة كراش من غير سبب واضح؟\n\nليه؟ الـ context ليه عمر. لو المستخدم رجع لورا والشاشة اتشالت من الشجرة قبل ما الرد يوصل، الكود هيكمّل ويستخدم context ميت. ده مكتوب في الـ lint الرسمي use_build_context_synchronously: لازم تشيك mounted بعد أي asynchronous gap.\n\nالحل:\n- لو الـ context من State: if (!mounted) return;\n- لو الـ context متغير عادي أو argument: if (!context.mounted) return;\n- فعّل use_build_context_synchronously وهو يكشف الغلطة قبل التشغيل.\n\nلما تحط الشيك ده، كراشات غامضة كتير بتختفي.\n\nعندك شيك mounted بعد كل await ولا بتفتكره بس لما يكراش؟\n\n#Flutter #Dart #MobileDevelopment #CleanCode"
  },
  {
    id: "post18",
    tag: "#18_tricky_job",
    topic: "FLUTTER",
    date: "الثلاثاء 8 ديسمبر · 12:00 ظهرًا",
    video: "videos/post18.mp4",
    poster: "videos/post18.jpg",
    caption: "#18_tricky_job\nListView ولا ListView.builder؟ ليه القايمة بتهنج\n\nFLUTTER | مستوى: مبتدئ\n\nالقايمة بتهنج وانت بتنزّل؟ غالبًا انت بتبني ألف عنصر وانت شايف عشرة بس.\n\nليه؟ الـ ListView العادي بياخد children كاملة، فبيشتغل على كل عنصر، حتى اللي برا الشاشة. أما ListView.builder فبيبني العناصر عند الطلب، واللي باين على الشاشة بس. ده مكتوب في توثيق ListView الرسمي، وفي أفضل ممارسات الأداء: تجنب الـ constructors اللي بتاخد List كاملة لو أغلب العناصر مش باينة.\n\nالحل:\n- قايمة صغيرة وثابتة: ListView عادي كويس.\n- قايمة كبيرة أو بتكبر: ListView.builder مع itemCount وitemBuilder.\n\nنفس الشكل ونفس الداتا، بس الفرق في الأداء كبير لما القايمة تكبر.\n\nعندك قايمة بتاخد وقت وهي بتفتح؟ بص على الـ constructor بتاعها.\n\n#Flutter #Dart #Performance #MobileDevelopment"
  },
  {
    id: "post19",
    tag: "#19_tricky_job",
    topic: "JAVASCRIPT",
    date: "الأربعاء 9 ديسمبر · 12:00 ظهرًا",
    video: "videos/post19.mp4",
    poster: "videos/post19.jpg",
    caption: "#19_tricky_job\nليه 0.1 + 0.2 مش 0.3؟\nJAVASCRIPT | مستوى: مبتدئ\nJavaScript بتخزن الأرقام كـ binary double (IEEE 754)، فمفيش تمثيل دقيق لـ 0.1 و0.2. النتيجة 0.30000000000000004 والمقارنة بـ === بترجع false.\nالحل: اشتغل بالقروش (integer cents) في الفلوس، أو قارن بفرق صغير: Math.abs(a - b) < Number.EPSILON.\nإنت بتخزن الفلوس في تطبيقك إزاي؟\n#JavaScript #WebDev #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post20",
    tag: "#20_tricky_job",
    topic: "JAVASCRIPT",
    date: "الخميس 10 ديسمبر · 12:00 ظهرًا",
    video: "videos/post20.mp4",
    poster: "videos/post20.jpg",
    caption: "#20_tricky_job\nليه sort() بيرتب الأرقام غلط؟\nJAVASCRIPT | مستوى: مبتدئ\n[10, 9, 1].sort() بيدّيك [1, 10, 9]. السبب إن الـ sort الافتراضي بيحوّل العناصر لـ string ويقارنها حرف بحرف، فـ \"10\" بييجي قبل \"9\". كمان sort بيغيّر الـ array الأصلية نفسها.\nالحل: ابعت compare function: arr.sort((a, b) => a - b). ولو عايز نسخة جديدة من غير ما تغيّر الأصل استخدم toSorted.\nأنهي ترتيب كان بيضحك عليك قبل كده؟\n#JavaScript #WebDev #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post21",
    tag: "#21_tricky_job",
    topic: "PYTHON",
    date: "الجمعة 11 ديسمبر · 12:00 ظهرًا",
    video: "videos/post21.mp4",
    poster: "videos/post21.jpg",
    caption: "#21_tricky_job\nدالة بـ default list وبتلاقي فيها داتا قديمة؟\nPYTHON | مستوى: متوسط\ndef add(item, box=[]) بتعمل الـ list مرة واحدة بس وقت تعريف الدالة (def)، مش مع كل نداء. فكل النداءات بتشارك نفس الـ list، وadd(1) بعدها add(2) بيدّوك [1, 2].\nالحل المتفق عليه: خلّي الـ default هو None، وجوه الدالة اعمل list جديدة: if box is None: box = []. نفس الكلام مع أي dict أو mutable تاني.\nمرّ عليك الـ bug ده قبل كده؟\n#Python #Programming #Coding #Backend #Neo #tricky_job"
  },
  {
    id: "post22",
    tag: "#22_tricky_job",
    topic: "EMBEDDED",
    date: "السبت 12 ديسمبر · 12:00 ظهرًا",
    video: "videos/post22.mp4",
    poster: "videos/post22.jpg",
    caption: "#22_tricky_job\nالـ loop مش شايفة الـ ISR؟\nEMBEDDED | مستوى: متوسط\nwhile (flag == 0) والـ flag بيتغيّر جوه الـ ISR. الـ compiler شايف إن الـ main loop مفيش حد بيغيّر فيها، فبيحتفظ بالقيمة في register وما بيقراش الذاكرة تاني، فالـ loop تفضل عالقة. الـ volatile بتمنع الـ compiler من حذف أو تخزين قراءة الـ variable.\nالحل: أي متغير متشارك مع الـ ISR اكتبه volatile int flag = 0.\nاتعلقت قبل كده في loop بسبب optimization؟\n#EmbeddedSystems #Arduino #CProgramming #Firmware #Neo #tricky_job"
  },
  {
    id: "post23",
    tag: "#23_tricky_job",
    topic: "ARDUINO",
    date: "الأحد 13 ديسمبر · 12:00 ظهرًا",
    video: "videos/post23.mp4",
    poster: "videos/post23.jpg",
    caption: "#23_tricky_job\nالروبوت بيبوظ بعد 50 يوم؟\nARDUINO | مستوى: متوسط\nmillis() بترجع unsigned long 32-bit، فبترجع لصفر بعد حوالي 49.7 يوم. لو كودك بيقارن now >= start + interval، الجمع بيعدّي الحد وبعدها التوقيت بيبوظ.\nالحل: قارن بالطرح: if (millis() - start >= interval). الطرح بيشتغل صح حتى بعد الـ overflow، فالكود يفضل شغال شهور.\nجربت تسيب مشروع Arduino شغال أكتر من شهر؟\n#Arduino #Embedded #Electronics #IoT #Neo #tricky_job"
  },
  {
    id: "post24",
    tag: "#24_tricky_job",
    topic: "FLUTTER",
    date: "الاثنين 14 ديسمبر · 12:00 ظهرًا",
    video: "videos/post24.mp4",
    poster: "videos/post24.jpg",
    caption: "#24_tricky_job\nListView جوه Column بيوقع؟\nFLUTTER | مستوى: مبتدئ\nالـ Column بتدّي ولادها ارتفاع غير محدود، والـ ListView بتحاول تاخد كل الارتفاع، فبتطلع الشاشة الحمرا: Vertical viewport was given unbounded height. (docs.flutter.dev/testing/common-errors)\nالحل: لف الـ ListView بـ Expanded. مثال: الشاشة 800 والـ header 100، فالـ ListView ياخد 700. ولو الليست صغيرة، استخدم shrinkWrap.\nعندك ListView جوه Column من غير Expanded؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    id: "post25",
    tag: "#25_tricky_job",
    topic: "JAVASCRIPT",
    date: "الثلاثاء 15 ديسمبر · 12:00 ظهرًا",
    video: "videos/post25.mp4",
    poster: "videos/post25.jpg",
    caption: "#25_tricky_job\ntypeof null بترجع \"object\"؟\nJAVASCRIPT | مستوى: مبتدئ\nالشرط typeof value === \"object\" بيعدّي null كمان، وبعدها قراءة value.name بتوقع الكود: Cannot read properties of null. ده سلوك من أول نسخة من JavaScript وموثق في MDN (typeof).\nالحل: value !== null && typeof value === \"object\".\nاتخبطت في null في check عندك قبل كده؟\n#JavaScript #WebDev #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post26",
    tag: "#26_tricky_job",
    topic: "PYTHON",
    date: "الأربعاء 16 ديسمبر · 12:00 ظهرًا",
    video: "videos/post26.mp4",
    poster: "videos/post26.jpg",
    caption: "#26_tricky_job\nlambda في loop: نفس القيمة؟\nPYTHON | مستوى: متوسط\nfs.append(lambda: x) في loop بيدّيك [2, 2, 2] بدل [0, 1, 2]، لأن الـ lambda بتحفظ اسم x مش قيمته، وبتقراه وقت النداء بعد ما الـ loop خلصت. (Python FAQ: lambdas defined in a loop)\nالحل: lambda x=x: x، فالقيمة بتتثبت وقت التعريف.\nعندك lambdas جوه loop؟ راجعها.\n#Python #Programming #Coding #Backend #Neo #tricky_job"
  },
  {
    id: "post27",
    tag: "#27_tricky_job",
    topic: "SQL",
    date: "الخميس 17 ديسمبر · 12:00 ظهرًا",
    video: "videos/post27.mp4",
    poster: "videos/post27.jpg",
    caption: "#27_tricky_job\nليه NOT IN رجّعت فاضي؟\nSQL | مستوى: متوسط\nلو القايمة جواها NULL واحد، NOT IN بترجّع NULL مش true، والـ WHERE بتقبل true بس، فكل الصفوف بتتشال. ده موثق في PostgreSQL (Row and Array Comparisons).\nالحل: استخدم NOT EXISTS، أو شيل الـ NULL بـ WHERE cid IS NOT NULL.\nquery رجعت فاضي من غير سبب قبل كده؟\n#SQL #PostgreSQL #Database #Backend #Neo #tricky_job"
  },
  {
    id: "post28",
    tag: "#28_tricky_job",
    topic: "GIT",
    date: "الجمعة 18 ديسمبر · 12:00 ظهرًا",
    video: "videos/post28.mp4",
    poster: "videos/post28.jpg",
    caption: "#28_tricky_job\nليه .gitignore مش بيشتغل؟\nGIT | مستوى: مبتدئ\nالـ gitignore بيتجاهل الملفات اللي Git مش متابعها بس. لو الملف اتعمله commit قبل كده، هيفضل متتبع حتى لو كتبته في .gitignore. (git-scm.com/docs/gitignore)\nالحل: git rm --cached .env ثم commit. ولو فيه سر اترفع، غيّره لأنه لسه في التاريخ.\nحصل إنك رفعت .env بالغلط؟\n#Git #GitHub #Programming #Security #Neo #tricky_job"
  },
  {
    id: "post29",
    tag: "#29_tricky_job",
    topic: "C",
    date: "السبت 19 ديسمبر · 12:00 ظهرًا",
    video: "videos/post29.mp4",
    poster: "videos/post29.jpg",
    caption: "#29_tricky_job\nsizeof على array بترجع 8؟\nC | مستوى: متوسط\nلما الـ array تتبعت لـ function بتتحول لـ pointer، فـ sizeof(a) جوه الـ function بيقيس الـ pointer نفسه (8 bytes) مش الـ array. يعني 8 / 4 = 2 بدل 10. (cppreference: array to pointer conversion)\nالحل: ابعت الطول كـ parameter: void f(int *a, size_t n).\nقبل ما تحسب sizeof جوه function، ده array ولا pointer؟\n#C #Embedded #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post30",
    tag: "#30_tricky_job",
    topic: "CSS",
    date: "الأحد 20 ديسمبر · 12:00 ظهرًا",
    video: "videos/post30.mp4",
    poster: "videos/post30.jpg",
    caption: "#30_tricky_job\nz-index: 999 مش شغال؟\nCSS | مستوى: متوسط\nz-index بيشتغل على العناصر اللي ليها position، وكل stacking context بيرتّب جواه لوحده، فـ 999 جوه parent أقل مش هتعدّي parent أعلى. (MDN: z-index)\nالحل: position: relative على العنصر، وبص على الـ parents مين عامل context.\nبتزود رقم الـ z-index ولا بتدوّر على السبب؟\n#CSS #WebDev #Frontend #Programming #Neo #tricky_job"
  },
  {
    id: "post31",
    tag: "#31_tricky_job",
    topic: "FIREBASE",
    date: "الاثنين 21 ديسمبر · 12:00 ظهرًا",
    video: "videos/post31.mp4",
    poster: "videos/post31.jpg",
    caption: "#31_tricky_job\nFirestore بترفض query؟\nFIREBASE | مستوى: متوسط\nالـ security rules مش filters. Firestore بيفحص الـ query نفسها قبل ما يقرا أي document، فلو الـ query ممكن تطلب document مش مسموح، بيرفضها كلها. (firebase.google.com/docs/firestore/security/rules-query)\nالحل: where(\"ownerId\", \"==\", uid) عشان الـ query نفسها تطابق الـ rule.\nبتكتب الـ query الأول ولا الـ rule؟\n#Firebase #Firestore #Flutter #Backend #Neo #tricky_job"
  },
  {
    id: "post32",
    tag: "#32_tricky_job",
    topic: "BASIC PROGRAMMING",
    date: "الثلاثاء 22 ديسمبر · 12:00 ظهرًا",
    video: "videos/post32.mp4",
    poster: "videos/post32.jpg",
    caption: "#32_tricky_job\nليه loop بتطبع undefined؟\nBASIC PROGRAMMING | مستوى: مبتدئ\nالشرط i <= arr.length بيخلّي الـ loop تلف مرة زيادة: arr.length بـ 3 والـ index من 0 لـ 2، فلما i تبقى 3 بتقرا arr[3] وبترجع undefined. الـ length دايمًا أكبر من آخر index بواحد. (MDN: Array length)\nالحل: i < arr.length من غير يساوي.\nوقعت في off-by-one قبل كده؟\n#Programming #JavaScript #Coding #Beginners #Neo #tricky_job"
  },
  {
    id: "post33",
    tag: "#33_tricky_job",
    topic: "BASIC PROGRAMMING",
    date: "الأربعاء 23 ديسمبر · 12:00 ظهرًا",
    video: "videos/post33.mp4",
    poster: "videos/post33.jpg",
    caption: "#33_tricky_job\nالقسمة في Python بتدّي 3.5؟\nBASIC PROGRAMMING | مستوى: مبتدئ\nالـ / في Python بترجع float دايمًا: 7 / 2 بـ 3.5 و6 / 2 بـ 3.0. ولو استخدمتها كـ index في list بتاخد TypeError.\nالحل: // (floor division): 7 // 2 بـ 3. خلّي بالك إنها بتقرّب لتحت، فـ -7 // 2 بـ -4. (Python docs: Built-in Types)\nعايز رقم عشري ولا صحيح؟\n#Python #Programming #Coding #Beginners #Neo #tricky_job"
  },
  {
    id: "post34",
    tag: "#34_tricky_job",
    topic: "BASIC PROGRAMMING",
    date: "الخميس 24 ديسمبر · 12:00 ظهرًا",
    video: "videos/post34.mp4",
    poster: "videos/post34.jpg",
    caption: "#34_tricky_job\nليه b = a مش نسخة؟\nBASIC PROGRAMMING | مستوى: مبتدئ\nb = a ما بيعملش list جديدة، بيعمل اسم تاني لنفس الـ list. فأي تعديل في b بيظهر في a. Python docs: \"Assignment statements in Python do not copy objects\". (docs.python.org/3/library/copy.html)\nالحل: b = a.copy() أو list(a)، ولو جواها lists تانية استخدم copy.deepcopy.\nاتلخبطت في نسخة وreference قبل كده؟\n#Python #Programming #Coding #Beginners #Neo #tricky_job"
  },
  {
    id: "post35",
    tag: "#35_tricky_job",
    topic: "BASIC PROGRAMMING",
    date: "الجمعة 25 ديسمبر · 12:00 ظهرًا",
    video: "videos/post35.mp4",
    poster: "videos/post35.jpg",
    caption: "#35_tricky_job\nليه UnboundLocalError؟\nBASIC PROGRAMMING | مستوى: متوسط\nلما تعمل assignment لمتغير جوه function، Python بتعتبره local في الـ function كلها. فالسطر x = x + 1 بيقرا x local لسه ما اتعملتش، وبيطلع UnboundLocalError حتى لو x موجود برّه. (Python FAQ)\nالحل: global x لو لازم، والأحسن تبعت x كـ parameter وترجّع القيمة.\nشفت الخطأ ده في كود كان شغال؟\n#Python #Programming #Coding #Beginners #Neo #tricky_job"
  },
  {
    id: "post36",
    tag: "#36_tricky_job",
    topic: "JAVASCRIPT",
    date: "السبت 26 ديسمبر · 12:00 ظهرًا",
    video: "videos/post36.mp4",
    poster: "videos/post36.jpg",
    caption: "#36_tricky_job\nليه setTimeout بيطبع 3 و3 و3؟\nJAVASCRIPT | مستوى: متوسط\nvar ما بيعملش scope جديد لكل لفة، فيه i واحدة للكل. الـ timeouts بتشتغل بعد ما الـ loop تخلص وكلها بتقرا i = 3. MDN بيسميها \"Creating closures in loops: a common mistake\".\nالحل: let بدل var، فكل لفة ليها i لوحدها.\nلسه بتكتب var في الـ loops؟\n#JavaScript #WebDev #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post37",
    tag: "#37_tricky_job",
    topic: "DART",
    date: "الأحد 27 ديسمبر · 12:00 ظهرًا",
    video: "videos/post37.mp4",
    poster: "videos/post37.jpg",
    caption: "#37_tricky_job\nليه طلع Instance of Future؟\nDART | مستوى: مبتدئ\nالـ async function بترجع Future<String> فورًا، وده وعد بقيمة هتيجي بعدين مش القيمة نفسها. لو طبعته من غير await بيطلع Instance of 'Future<String>'. (dart.dev: Asynchronous programming)\nالحل: await قبل النداء جوه function async.\nنسيت await قبل كده؟\n#Dart #Flutter #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post38",
    tag: "#38_tricky_job",
    topic: "GIT",
    date: "الاثنين 28 ديسمبر · 12:00 ظهرًا",
    video: "videos/post38.mp4",
    poster: "videos/post38.jpg",
    caption: "#38_tricky_job\nليه force push بيمسح شغل زميلك؟\nGIT | مستوى: متوسط\ngit push --force بيكتب فوق الـ branch على الـ remote من غير ما يتأكد، فلو زميلك عمل push قبلك commit بتاعه بيتمسح.\nالحل: git push --force-with-lease، بيرفض الـ push لو الـ remote اتغير من آخر مرة شوفته. (git-scm.com/docs/git-push)\nبتستخدم --force ولا --force-with-lease؟\n#Git #GitHub #Programming #DevOps #Neo #tricky_job"
  },
  {
    id: "post39",
    tag: "#39_tricky_job",
    topic: "BASIC PROGRAMMING",
    date: "الثلاثاء 29 ديسمبر · 12:00 ظهرًا",
    video: "videos/post39.mp4",
    poster: "videos/post39.jpg",
    caption: "#39_tricky_job\nجمع رقمين بيدّي 53؟\nBASIC PROGRAMMING | مستوى: مبتدئ\nقيمة الـ input دايمًا string، والـ + مع string بتعمل concatenation: \"5\" + \"3\" بـ \"53\" مش 8. الـ + في JavaScript بتعمل جمع أرقام أو دمج نصوص حسب النوع. (MDN: Addition operator)\nالحل: Number(a) + Number(b).\nاتخدعت قبل كده بقيمة جاية من input؟\n#JavaScript #Programming #Coding #Beginners #Neo #tricky_job"
  }
];
