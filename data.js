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
    caption: "#15_tricky_job\n\nعندك روبوت، والـ encoder المفروض أهم مقاطعة في النظام. بس لو بصيت على الأرقام، هتلاقي حاجة غريبة: الرقم الصغير هو اللي بيكسب.\n\nEMBEDDED\n\nفي ARM Cortex-M، أولوية المقاطعة بتتقاس بالرقم، بس العكس اللي أغلب الناس متوقعاه: الرقم الأصغر هو الأولوية الأعلى. يعني صفر أعلى من 255، مش أقل. ولما مقاطعتين يجوا في نفس اللحظة، الـ NVIC بيخدم الرقم الأصغر الأول.\n\nوالفخ الأكبر مش في الاتجاه، الفخ في البتات. مش كل الـ 8 بتات متنفذة في الشريحة. لو عندك 4 بتات بس، وكتبت 16، القيمة بتلتف وتطلع صفر. فالمقاطعة اللي كنت ناوي تخليها منخفضة، بقت أعلى مقاطعة في النظام، من غير أي تحذير.\n\nفي روبوت، ده معناه إن الـ encoder بتاعك ممكن يستنى، ومقاطعة ما تستاهلش توقف كل حاجة. أولوية غلط تعني سنسور بيتأخر والمتحكم بيتصرف في اللحظة الغلط.\n\nالدرس: قبل ما تحدد أولوياتك، اعرف اتجاه المقارنة، واعرف كام بت متنفذ فعلًا في الشريحة بتاعتك.\n\nواجهتك أولوية مقاطعة اتلفّت قبل كده؟\n\n#Embedded #ARM #CortexM #Robotics"
  },
  {
    id: "post16",
    tag: "#16_tricky_job",
    topic: "FLUTTER",
    date: "الأحد 6 ديسمبر · 12:00 ظهرًا",
    video: "videos/post16.mp4",
    poster: "videos/post16.jpg",
    caption: "#16_tricky_job\nليه const بيخلي تطبيقك أسرع من غير ما تعمل حاجة؟\n\nFLUTTER\n\nعاوز frames أسرع من غير ما تكتب سطر منطق واحد؟ حط const قدام الـ widgets الثابتة.\n\nليه؟ الـ const constructor بيعمل instance واحد بيتخزن ويتعاد استخدامه. في الـ rebuild الجاي، Flutter بيشوف إنه نفس الـ widget بالظبط، فبيسيبه من غير ما يبنيه تاني. من غير const، كل rebuild بيعمل object جديد حتى لو مفيش حاجة اتغيرت. ده مكتوب في الـ lint الرسمي prefer_const_constructors.\n\nالمشكلة: ناس كتير بتنسى const، فبتدفع تكلفة build في كل setState على widgets ثابتة مالهاش لازمة.\n\nالحل:\n- أي widget ثابت في الشجرة: const قدام الـ constructor.\n- فعّل prefer_const_constructors في analysis_options.yaml وهو يفكّرك بالأماكن.\n\nانت بتستخدم const في كل حتة ولا بتنساها؟\n\n#Flutter #Dart #Performance #MobileDevelopment"
  },
  {
    id: "post17",
    tag: "#17_tricky_job",
    topic: "FLUTTER",
    date: "الاثنين 7 ديسمبر · 12:00 ظهرًا",
    video: "videos/post17.mp4",
    poster: "videos/post17.jpg",
    caption: "#17_tricky_job\nليه التطبيق بيكراش بعد await؟ الـ context هو السبب\n\nFLUTTER\n\nبتعمل await لطلب من السيرفر، وبعدها تستخدم context، وفجأة كراش من غير سبب واضح؟\n\nليه؟ الـ context ليه عمر. لو المستخدم رجع لورا والشاشة اتشالت من الشجرة قبل ما الرد يوصل، الكود هيكمّل ويستخدم context ميت. ده مكتوب في الـ lint الرسمي use_build_context_synchronously: لازم تشيك mounted بعد أي asynchronous gap.\n\nالحل:\n- لو الـ context من State: if (!mounted) return;\n- لو الـ context متغير عادي أو argument: if (!context.mounted) return;\n- فعّل use_build_context_synchronously وهو يكشف الغلطة قبل التشغيل.\n\nلما تحط الشيك ده، كراشات غامضة كتير بتختفي.\n\nعندك شيك mounted بعد كل await ولا بتفتكره بس لما يكراش؟\n\n#Flutter #Dart #MobileDevelopment #CleanCode"
  },
  {
    id: "post18",
    tag: "#18_tricky_job",
    topic: "FLUTTER",
    date: "الثلاثاء 8 ديسمبر · 12:00 ظهرًا",
    video: "videos/post18.mp4",
    poster: "videos/post18.jpg",
    caption: "#18_tricky_job\nListView ولا ListView.builder؟ ليه القايمة بتهنج\n\nFLUTTER\n\nالقايمة بتهنج وانت بتنزّل؟ غالبًا انت بتبني ألف عنصر وانت شايف عشرة بس.\n\nليه؟ الـ ListView العادي بياخد children كاملة، فبيشتغل على كل عنصر، حتى اللي برا الشاشة. أما ListView.builder فبيبني العناصر عند الطلب، واللي باين على الشاشة بس. ده مكتوب في توثيق ListView الرسمي، وفي أفضل ممارسات الأداء: تجنب الـ constructors اللي بتاخد List كاملة لو أغلب العناصر مش باينة.\n\nالحل:\n- قايمة صغيرة وثابتة: ListView عادي كويس.\n- قايمة كبيرة أو بتكبر: ListView.builder مع itemCount وitemBuilder.\n\nنفس الشكل ونفس الداتا، بس الفرق في الأداء كبير لما القايمة تكبر.\n\nعندك قايمة بتاخد وقت وهي بتفتح؟ بص على الـ constructor بتاعها.\n\n#Flutter #Dart #Performance #MobileDevelopment"
  },
  {
    id: "post19",
    tag: "#19_tricky_job",
    topic: "JAVASCRIPT",
    date: "الأربعاء 9 ديسمبر · 12:00 ظهرًا",
    video: "videos/post19.mp4",
    poster: "videos/post19.jpg",
    caption: "#19_tricky_job\nليه 0.1 + 0.2 مش 0.3؟\nJAVASCRIPT\nJavaScript بتخزن الأرقام كـ binary double (IEEE 754)، فمفيش تمثيل دقيق لـ 0.1 و0.2. النتيجة 0.30000000000000004 والمقارنة بـ === بترجع false.\nالحل: اشتغل بالقروش (integer cents) في الفلوس، أو قارن بفرق صغير: Math.abs(a - b) < Number.EPSILON.\nإنت بتخزن الفلوس في تطبيقك إزاي؟\n#JavaScript #WebDev #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post20",
    tag: "#20_tricky_job",
    topic: "JAVASCRIPT",
    date: "الخميس 10 ديسمبر · 12:00 ظهرًا",
    video: "videos/post20.mp4",
    poster: "videos/post20.jpg",
    caption: "#20_tricky_job\nليه sort() بيرتب الأرقام غلط؟\nJAVASCRIPT\n[10, 9, 1].sort() بيدّيك [1, 10, 9]. السبب إن الـ sort الافتراضي بيحوّل العناصر لـ string ويقارنها حرف بحرف، فـ \"10\" بييجي قبل \"9\". كمان sort بيغيّر الـ array الأصلية نفسها.\nالحل: ابعت compare function: arr.sort((a, b) => a - b). ولو عايز نسخة جديدة من غير ما تغيّر الأصل استخدم toSorted.\nأنهي ترتيب كان بيضحك عليك قبل كده؟\n#JavaScript #WebDev #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post21",
    tag: "#21_tricky_job",
    topic: "PYTHON",
    date: "الجمعة 11 ديسمبر · 12:00 ظهرًا",
    video: "videos/post21.mp4",
    poster: "videos/post21.jpg",
    caption: "#21_tricky_job\nدالة بـ default list وبتلاقي فيها داتا قديمة؟\nPYTHON\ndef add(item, box=[]) بتعمل الـ list مرة واحدة بس وقت تعريف الدالة (def)، مش مع كل نداء. فكل النداءات بتشارك نفس الـ list، وadd(1) بعدها add(2) بيدّوك [1, 2].\nالحل المتفق عليه: خلّي الـ default هو None، وجوه الدالة اعمل list جديدة: if box is None: box = []. نفس الكلام مع أي dict أو mutable تاني.\nمرّ عليك الـ bug ده قبل كده؟\n#Python #Programming #Coding #Backend #Neo #tricky_job"
  },
  {
    id: "post22",
    tag: "#22_tricky_job",
    topic: "EMBEDDED",
    date: "السبت 12 ديسمبر · 12:00 ظهرًا",
    video: "videos/post22.mp4",
    poster: "videos/post22.jpg",
    caption: "#22_tricky_job\nالـ loop مش شايفة الـ ISR؟\nEMBEDDED\nwhile (flag == 0) والـ flag بيتغيّر جوه الـ ISR. الـ compiler شايف إن الـ main loop مفيش حد بيغيّر فيها، فبيحتفظ بالقيمة في register وما بيقراش الذاكرة تاني، فالـ loop تفضل عالقة. الـ volatile بتمنع الـ compiler من حذف أو تخزين قراءة الـ variable.\nالحل: أي متغير متشارك مع الـ ISR اكتبه volatile int flag = 0.\nاتعلقت قبل كده في loop بسبب optimization؟\n#EmbeddedSystems #Arduino #CProgramming #Firmware #Neo #tricky_job"
  },
  {
    id: "post23",
    tag: "#23_tricky_job",
    topic: "ARDUINO",
    date: "الأحد 13 ديسمبر · 12:00 ظهرًا",
    video: "videos/post23.mp4",
    poster: "videos/post23.jpg",
    caption: "#23_tricky_job\nالروبوت بيبوظ بعد 50 يوم؟\nARDUINO\nmillis() بترجع unsigned long 32-bit، فبترجع لصفر بعد حوالي 49.7 يوم. لو كودك بيقارن now >= start + interval، الجمع بيعدّي الحد وبعدها التوقيت بيبوظ.\nالحل: قارن بالطرح: if (millis() - start >= interval). الطرح بيشتغل صح حتى بعد الـ overflow، فالكود يفضل شغال شهور.\nجربت تسيب مشروع Arduino شغال أكتر من شهر؟\n#Arduino #Embedded #Electronics #IoT #Neo #tricky_job"
  },
  {
    id: "post24",
    tag: "#24_tricky_job",
    topic: "FLUTTER",
    date: "الاثنين 14 ديسمبر · 12:00 ظهرًا",
    video: "videos/post24.mp4",
    poster: "videos/post24.jpg",
    caption: "#24_tricky_job\nListView جوه Column بيوقع؟\nFLUTTER\nالـ Column بتدّي ولادها ارتفاع غير محدود، والـ ListView بتحاول تاخد كل الارتفاع، فبتطلع الشاشة الحمرا: Vertical viewport was given unbounded height. (docs.flutter.dev/testing/common-errors)\nالحل: لف الـ ListView بـ Expanded. مثال: الشاشة 800 والـ header 100، فالـ ListView ياخد 700. ولو الليست صغيرة، استخدم shrinkWrap.\nعندك ListView جوه Column من غير Expanded؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    id: "post25",
    tag: "#25_tricky_job",
    topic: "JAVASCRIPT",
    date: "الثلاثاء 15 ديسمبر · 12:00 ظهرًا",
    video: "videos/post25.mp4",
    poster: "videos/post25.jpg",
    caption: "#25_tricky_job\ntypeof null بترجع \"object\"؟\nJAVASCRIPT\nالشرط typeof value === \"object\" بيعدّي null كمان، وبعدها قراءة value.name بتوقع الكود: Cannot read properties of null. ده سلوك من أول نسخة من JavaScript وموثق في MDN (typeof).\nالحل: value !== null && typeof value === \"object\".\nاتخبطت في null في check عندك قبل كده؟\n#JavaScript #WebDev #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post26",
    tag: "#26_tricky_job",
    topic: "PYTHON",
    date: "الأربعاء 16 ديسمبر · 12:00 ظهرًا",
    video: "videos/post26.mp4",
    poster: "videos/post26.jpg",
    caption: "#26_tricky_job\nlambda في loop: نفس القيمة؟\nPYTHON\nfs.append(lambda: x) في loop بيدّيك [2, 2, 2] بدل [0, 1, 2]، لأن الـ lambda بتحفظ اسم x مش قيمته، وبتقراه وقت النداء بعد ما الـ loop خلصت. (Python FAQ: lambdas defined in a loop)\nالحل: lambda x=x: x، فالقيمة بتتثبت وقت التعريف.\nعندك lambdas جوه loop؟ راجعها.\n#Python #Programming #Coding #Backend #Neo #tricky_job"
  },
  {
    id: "post27",
    tag: "#27_tricky_job",
    topic: "SQL",
    date: "الخميس 17 ديسمبر · 12:00 ظهرًا",
    video: "videos/post27.mp4",
    poster: "videos/post27.jpg",
    caption: "#27_tricky_job\nليه NOT IN رجّعت فاضي؟\nSQL\nلو القايمة جواها NULL واحد، NOT IN بترجّع NULL مش true، والـ WHERE بتقبل true بس، فكل الصفوف بتتشال. ده موثق في PostgreSQL (Row and Array Comparisons).\nالحل: استخدم NOT EXISTS، أو شيل الـ NULL بـ WHERE cid IS NOT NULL.\nquery رجعت فاضي من غير سبب قبل كده؟\n#SQL #PostgreSQL #Database #Backend #Neo #tricky_job"
  },
  {
    id: "post28",
    tag: "#28_tricky_job",
    topic: "GIT",
    date: "الجمعة 18 ديسمبر · 12:00 ظهرًا",
    video: "videos/post28.mp4",
    poster: "videos/post28.jpg",
    caption: "#28_tricky_job\nليه .gitignore مش بيشتغل؟\nGIT\nالـ gitignore بيتجاهل الملفات اللي Git مش متابعها بس. لو الملف اتعمله commit قبل كده، هيفضل متتبع حتى لو كتبته في .gitignore. (git-scm.com/docs/gitignore)\nالحل: git rm --cached .env ثم commit. ولو فيه سر اترفع، غيّره لأنه لسه في التاريخ.\nحصل إنك رفعت .env بالغلط؟\n#Git #GitHub #Programming #Security #Neo #tricky_job"
  },
  {
    id: "post29",
    tag: "#29_tricky_job",
    topic: "C",
    date: "السبت 19 ديسمبر · 12:00 ظهرًا",
    video: "videos/post29.mp4",
    poster: "videos/post29.jpg",
    caption: "#29_tricky_job\nsizeof على array بترجع 8؟\nC\nلما الـ array تتبعت لـ function بتتحول لـ pointer، فـ sizeof(a) جوه الـ function بيقيس الـ pointer نفسه (8 bytes) مش الـ array. يعني 8 / 4 = 2 بدل 10. (cppreference: array to pointer conversion)\nالحل: ابعت الطول كـ parameter: void f(int *a, size_t n).\nقبل ما تحسب sizeof جوه function، ده array ولا pointer؟\n#C #Embedded #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post30",
    tag: "#30_tricky_job",
    topic: "CSS",
    date: "الأحد 20 ديسمبر · 12:00 ظهرًا",
    video: "videos/post30.mp4",
    poster: "videos/post30.jpg",
    caption: "#30_tricky_job\nz-index: 999 مش شغال؟\nCSS\nz-index بيشتغل على العناصر اللي ليها position، وكل stacking context بيرتّب جواه لوحده، فـ 999 جوه parent أقل مش هتعدّي parent أعلى. (MDN: z-index)\nالحل: position: relative على العنصر، وبص على الـ parents مين عامل context.\nبتزود رقم الـ z-index ولا بتدوّر على السبب؟\n#CSS #WebDev #Frontend #Programming #Neo #tricky_job"
  },
  {
    id: "post31",
    tag: "#31_tricky_job",
    topic: "FIREBASE",
    date: "الاثنين 21 ديسمبر · 12:00 ظهرًا",
    video: "videos/post31.mp4",
    poster: "videos/post31.jpg",
    caption: "#31_tricky_job\nFirestore بترفض query؟\nFIREBASE\nالـ security rules مش filters. Firestore بيفحص الـ query نفسها قبل ما يقرا أي document، فلو الـ query ممكن تطلب document مش مسموح، بيرفضها كلها. (firebase.google.com/docs/firestore/security/rules-query)\nالحل: where(\"ownerId\", \"==\", uid) عشان الـ query نفسها تطابق الـ rule.\nبتكتب الـ query الأول ولا الـ rule؟\n#Firebase #Firestore #Flutter #Backend #Neo #tricky_job"
  },
  {
    id: "post32",
    tag: "#32_tricky_job",
    topic: "BASIC PROGRAMMING",
    date: "الثلاثاء 22 ديسمبر · 12:00 ظهرًا",
    video: "videos/post32.mp4",
    poster: "videos/post32.jpg",
    caption: "#32_tricky_job\nليه loop بتطبع undefined؟\nBASIC PROGRAMMING\nالشرط i <= arr.length بيخلّي الـ loop تلف مرة زيادة: arr.length بـ 3 والـ index من 0 لـ 2، فلما i تبقى 3 بتقرا arr[3] وبترجع undefined. الـ length دايمًا أكبر من آخر index بواحد. (MDN: Array length)\nالحل: i < arr.length من غير يساوي.\nوقعت في off-by-one قبل كده؟\n#Programming #JavaScript #Coding #Beginners #Neo #tricky_job"
  },
  {
    id: "post33",
    tag: "#33_tricky_job",
    topic: "BASIC PROGRAMMING",
    date: "الأربعاء 23 ديسمبر · 12:00 ظهرًا",
    video: "videos/post33.mp4",
    poster: "videos/post33.jpg",
    caption: "#33_tricky_job\nالقسمة في Python بتدّي 3.5؟\nBASIC PROGRAMMING\nالـ / في Python بترجع float دايمًا: 7 / 2 بـ 3.5 و6 / 2 بـ 3.0. ولو استخدمتها كـ index في list بتاخد TypeError.\nالحل: // (floor division): 7 // 2 بـ 3. خلّي بالك إنها بتقرّب لتحت، فـ -7 // 2 بـ -4. (Python docs: Built-in Types)\nعايز رقم عشري ولا صحيح؟\n#Python #Programming #Coding #Beginners #Neo #tricky_job"
  },
  {
    id: "post34",
    tag: "#34_tricky_job",
    topic: "BASIC PROGRAMMING",
    date: "الخميس 24 ديسمبر · 12:00 ظهرًا",
    video: "videos/post34.mp4",
    poster: "videos/post34.jpg",
    caption: "#34_tricky_job\nليه b = a مش نسخة؟\nBASIC PROGRAMMING\nb = a ما بيعملش list جديدة، بيعمل اسم تاني لنفس الـ list. فأي تعديل في b بيظهر في a. Python docs: \"Assignment statements in Python do not copy objects\". (docs.python.org/3/library/copy.html)\nالحل: b = a.copy() أو list(a)، ولو جواها lists تانية استخدم copy.deepcopy.\nاتلخبطت في نسخة وreference قبل كده؟\n#Python #Programming #Coding #Beginners #Neo #tricky_job"
  },
  {
    id: "post35",
    tag: "#35_tricky_job",
    topic: "BASIC PROGRAMMING",
    date: "الجمعة 25 ديسمبر · 12:00 ظهرًا",
    video: "videos/post35.mp4",
    poster: "videos/post35.jpg",
    caption: "#35_tricky_job\nليه UnboundLocalError؟\nBASIC PROGRAMMING\nلما تعمل assignment لمتغير جوه function، Python بتعتبره local في الـ function كلها. فالسطر x = x + 1 بيقرا x local لسه ما اتعملتش، وبيطلع UnboundLocalError حتى لو x موجود برّه. (Python FAQ)\nالحل: global x لو لازم، والأحسن تبعت x كـ parameter وترجّع القيمة.\nشفت الخطأ ده في كود كان شغال؟\n#Python #Programming #Coding #Beginners #Neo #tricky_job"
  },
  {
    id: "post36",
    tag: "#36_tricky_job",
    topic: "JAVASCRIPT",
    date: "السبت 26 ديسمبر · 12:00 ظهرًا",
    video: "videos/post36.mp4",
    poster: "videos/post36.jpg",
    caption: "#36_tricky_job\nليه setTimeout بيطبع 3 و3 و3؟\nJAVASCRIPT\nvar ما بيعملش scope جديد لكل لفة، فيه i واحدة للكل. الـ timeouts بتشتغل بعد ما الـ loop تخلص وكلها بتقرا i = 3. MDN بيسميها \"Creating closures in loops: a common mistake\".\nالحل: let بدل var، فكل لفة ليها i لوحدها.\nلسه بتكتب var في الـ loops؟\n#JavaScript #WebDev #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post37",
    tag: "#37_tricky_job",
    topic: "DART",
    date: "الأحد 27 ديسمبر · 12:00 ظهرًا",
    video: "videos/post37.mp4",
    poster: "videos/post37.jpg",
    caption: "#37_tricky_job\nليه طلع Instance of Future؟\nDART\nالـ async function بترجع Future<String> فورًا، وده وعد بقيمة هتيجي بعدين مش القيمة نفسها. لو طبعته من غير await بيطلع Instance of 'Future<String>'. (dart.dev: Asynchronous programming)\nالحل: await قبل النداء جوه function async.\nنسيت await قبل كده؟\n#Dart #Flutter #Programming #Coding #Neo #tricky_job"
  },
  {
    id: "post38",
    tag: "#38_tricky_job",
    topic: "GIT",
    date: "الاثنين 28 ديسمبر · 12:00 ظهرًا",
    video: "videos/post38.mp4",
    poster: "videos/post38.jpg",
    caption: "#38_tricky_job\nليه force push بيمسح شغل زميلك؟\nGIT\ngit push --force بيكتب فوق الـ branch على الـ remote من غير ما يتأكد، فلو زميلك عمل push قبلك commit بتاعه بيتمسح.\nالحل: git push --force-with-lease، بيرفض الـ push لو الـ remote اتغير من آخر مرة شوفته. (git-scm.com/docs/git-push)\nبتستخدم --force ولا --force-with-lease؟\n#Git #GitHub #Programming #DevOps #Neo #tricky_job"
  },
  {
    id: "post39",
    tag: "#39_tricky_job",
    topic: "BASIC PROGRAMMING",
    date: "الثلاثاء 29 ديسمبر · 12:00 ظهرًا",
    video: "videos/post39.mp4",
    poster: "videos/post39.jpg",
    caption: "#39_tricky_job\nجمع رقمين بيدّي 53؟\nBASIC PROGRAMMING\nقيمة الـ input دايمًا string، والـ + مع string بتعمل concatenation: \"5\" + \"3\" بـ \"53\" مش 8. الـ + في JavaScript بتعمل جمع أرقام أو دمج نصوص حسب النوع. (MDN: Addition operator)\nالحل: Number(a) + Number(b).\nاتخدعت قبل كده بقيمة جاية من input؟\n#JavaScript #Programming #Coding #Beginners #Neo #tricky_job"
  },
  {
    "id": "post40",
    "tag": "#40_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 30 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post40.mp4",
    "poster": "videos/post40.jpg",
    "caption": "#40_tricky_job\nضغطت على الزرار والرقم ما اتغيرش على الشاشة؟\nFLUTTER\ncounter++ بيغيّر المتغير في الذاكرة بس، لكن Flutter مش عارف إن في حاجة اتغيرت فمش بيعيد رسم الشاشة. حسب docs.flutter.dev/ui/interactivity، setState هي اللي بتقول للـ framework يعمل build تاني.\nالحل: حط التعديل جوه setState(() { counter++; }) في StatefulWidget.\nانت بتستخدم إيه لإدارة الـ state في مشاريعك؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post41",
    "tag": "#41_tricky_job",
    "topic": "FLUTTER",
    "date": "الخميس 31 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post41.mp4",
    "poster": "videos/post41.jpg",
    "caption": "#41_tricky_job\nشريط أصفر وأسود في الـ Row؟\nFLUTTER\nالـ Row عرضه محدود (360 مثلا)، والـ Text الطويل محتاج مساحة أكبر، فبيحصل RenderFlex overflowed. المصدر: docs.flutter.dev/testing/common-errors.\nالحل: لف الـ Text بـ Expanded عشان ياخد المساحة المتبقية، أو استخدم overflow: TextOverflow.ellipsis.\nمرّ عليك الشريط ده قبل كده؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post42",
    "tag": "#42_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 1 يناير · 12:00 ظهرًا",
    "video": "videos/post42.mp4",
    "poster": "videos/post42.jpg",
    "caption": "#42_tricky_job\nغيرت القيمة وعملت hot reload ومفيش حاجة اتغيرت؟\nFLUTTER\nحسب docs.flutter.dev/tools/hot-reload، الـ hot reload مبيعيدش تشغيل main() ولا initState()، فالقيمة اللي اتحسبت في initState فضلت زي ما هي.\nالحل: اعمل hot restart (بيبدأ من الأول وبيصفّر الـ state).\nبتستخدم hot reload ولا hot restart أكتر؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post43",
    "tag": "#43_tricky_job",
    "topic": "DART",
    "date": "السبت 2 يناير · 12:00 ظهرًا",
    "video": "videos/post43.mp4",
    "poster": "videos/post43.jpg",
    "caption": "#43_tricky_job\nfinal ولا const في Dart؟\nDART\nconst لازم قيمتها تكون معروفة وقت الـ compile. DateTime.now() بتتحسب وقت التشغيل، فـ const now = DateTime.now() هتدّي error. المصدر: dart.dev/language/variables.\nالحل: معروفة من الكود؟ const. جاية وقت التشغيل؟ final.\nكنت فاكر الفرق بينهم قبل ما تشوف الفيديو؟\n#Dart #Flutter #Programming #Neo #tricky_job"
  },
  {
    "id": "post44",
    "tag": "#44_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 3 يناير · 12:00 ظهرًا",
    "video": "videos/post44.mp4",
    "poster": "videos/post44.jpg",
    "caption": "#44_tricky_job\nليه setState بتضرب؟\nFLUTTER\nلو استنيت response (await) والمستخدم قفل الصفحة، الـ State بقى disposed، وsetState بعدها بتطلّع \"setState() called after dispose()\". حسب api.flutter.dev (State.mounted/setState)، setState مسموح بس لما mounted تكون true.\nالحل: بعد الـ await اكتب if (mounted) setState(...).\nحصلك الـ error ده في request بيتأخر؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post45",
    "tag": "#45_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 4 يناير · 12:00 ظهرًا",
    "video": "videos/post45.mp4",
    "poster": "videos/post45.jpg",
    "caption": "#45_tricky_job\nerror بتطلع مع Image.asset؟\nFLUTTER\nالملف موجود في الفولدر بس Flutter مش بيشوف إلا الـ assets المسجلة في pubspec.yaml (docs.flutter.dev/ui/assets/assets-and-images).\nالحل: سجّل الصورة تحت flutter: assets:، وبعدها flutter pub get وrestart للتطبيق.\nوقعت في مشكلة المسافات في pubspec قبل كده؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post46",
    "tag": "#46_tricky_job",
    "topic": "DART",
    "date": "الثلاثاء 5 يناير · 12:00 ظهرًا",
    "video": "videos/post46.mp4",
    "poster": "videos/post46.jpg",
    "caption": "#46_tricky_job\nRangeError في الـ loop؟\nDART\nالشرط i <= list.length بيخلي i يوصل 3 في list فيها 3 عناصر، وآخر index صالح هو 2. فبيطلع RangeError (api.flutter.dev RangeError).\nالحل: i < list.length، أو for (final item in list) من غير index خالص.\nبتفضل for العادي ولا for in؟\n#Dart #Flutter #Programming #Neo #tricky_job"
  },
  {
    "id": "post47",
    "tag": "#47_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 6 يناير · 12:00 ظهرًا",
    "video": "videos/post47.mp4",
    "poster": "videos/post47.jpg",
    "caption": "#47_tricky_job\nSizedBox ولا Container؟\nFLUTTER\nContainer widget كبير بيجمع padding وcolor وconstraints وdecoration. لو عايز مسافة بس، SizedBox أخف وأوضح (api.flutter.dev SizedBox / Container).\nالحل: SizedBox(height: 16) للمسافات، Container لما تحتاج decoration أو padding.\nكنت بتستخدم Container للمسافات؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post48",
    "tag": "#48_tricky_job",
    "topic": "FLUTTER",
    "date": "الخميس 7 يناير · 12:00 ظهرًا",
    "video": "videos/post48.mp4",
    "poster": "videos/post48.jpg",
    "caption": "#48_tricky_job\nمش عارف تختار Stateless ولا Stateful؟\nFLUTTER\nالسؤال: الشاشة دي هتتغير بعد ما تتعرض؟ نص ثابت أو أيقونة يبقى StatelessWidget. counter أو checkbox أو input يبقى StatefulWidget مع State وsetState (docs.flutter.dev/ui/interactivity).\nالحل: ابدأ بـ Stateless، وخلّي Stateful للحاجات اللي بتتغير بس.\nبتبدأ بأنهي نوع لما تعمل widget جديد؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post49",
    "tag": "#49_tricky_job",
    "topic": "DART",
    "date": "الجمعة 8 يناير · 12:00 ظهرًا",
    "video": "videos/post49.mp4",
    "poster": "videos/post49.jpg",
    "caption": "#49_tricky_job\nString? والـ null في Dart\nDART\nString من غير علامة سؤال عمرها ما تبقى null، لكن String? ممكن. عشان كده الـ compiler مش هيسمحلك تكتب name.length عليها (dart.dev/null-safety/understanding-null-safety).\nالحل: افحص الأول (if name != null) أو استخدم name?.length. علامة ! بتقع وقت التشغيل لو القيمة null.\nبتستخدم ! كتير ولا بتفحص الأول؟\n#Dart #Flutter #Programming #Neo #tricky_job"
  },
  {
    "id": "post50",
    "tag": "#50_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 9 يناير · 12:00 ظهرًا",
    "video": "videos/post50.mp4",
    "poster": "videos/post50.jpg",
    "caption": "#50_tricky_job\nليه 5 بتساوي \"5\" في JavaScript؟\nJAVASCRIPT\n== بتحوّل النوع قبل المقارنة فـ 5 == \"5\" بترجع true. === بتقارن النوع والقيمة (MDN: Equality comparisons and sameness).\nالحل: استخدم === دايما، و== بس لو عارف ليه.\nشفت bug بسبب == قبل كده؟\n#JavaScript #WebDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post51",
    "tag": "#51_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 10 يناير · 12:00 ظهرًا",
    "video": "videos/post51.mp4",
    "poster": "videos/post51.jpg",
    "caption": "#51_tricky_job\nmain ولا cross في Column؟\nFLUTTER\nفي الـ Column المحور الرئيسي رأسي، فـ mainAxisAlignment بيحرّك الولاد فوق وتحت. شمال ويمين ده crossAxisAlignment. في الـ Row بيتبدلوا (api.flutter.dev/flutter/widgets/Column-class.html).\nالحل: crossAxisAlignment: CrossAxisAlignment.start للشمال.\nبتفتكر الفرق ولا بتجرب لحد ما يظبط؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post52",
    "tag": "#52_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 11 يناير · 12:00 ظهرًا",
    "video": "videos/post52.mp4",
    "poster": "videos/post52.jpg",
    "caption": "#52_tricky_job\nالـ state راحت للعنصر الغلط؟\nFLUTTER\nFlutter بيقارن الـ widget الجديد بالقديم بالنوع والـ key. من غير key، لو شلت عنصر من النص الـ state بتفضل في مكانها وبتبان على عنصر تاني (api.flutter.dev/flutter/widgets/Widget/key.html).\nالحل: اديه key، زي ValueKey(item.id).\nعملت list فيها checkboxes وحصلت لك المشكلة دي؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post53",
    "tag": "#53_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 12 يناير · 12:00 ظهرًا",
    "video": "videos/post53.mp4",
    "poster": "videos/post53.jpg",
    "caption": "#53_tricky_job\nTextEditingController محتاج dispose؟\nFLUTTER\nالـ controller بيمسك resources، ولما الصفحة تتقفل لازم تقفله بنفسك. الـ docs بتفكّر بكده (api.flutter.dev/flutter/widgets/TextEditingController-class.html).\nالحل: override لـ dispose، وجواها controller.dispose() وبعدها super.dispose().\nبتنسى dispose أحيانا ولا بتكتبها أول ما تعمل controller؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post54",
    "tag": "#54_tricky_job",
    "topic": "DART",
    "date": "الأربعاء 13 يناير · 12:00 ظهرًا",
    "video": "videos/post54.mp4",
    "poster": "videos/post54.jpg",
    "caption": "#54_tricky_job\nadd على List في Dart بتضرب؟\nDART\nList.filled بتعمل list طولها ثابت (fixed-length) بشكل افتراضي، فـ add بترمي UnsupportedError (api.flutter.dev/flutter/dart-core/List/List.filled.html).\nالحل: List.filled(3, 0, growable: true)، أو list فاضية <int>[] وبعدها add.\nكنت فاكر إن كل list في Dart بتكبر؟\n#Dart #Flutter #Programming #Neo #tricky_job"
  },
  {
    "id": "post55",
    "tag": "#55_tricky_job",
    "topic": "DART",
    "date": "الخميس 14 يناير · 12:00 ظهرًا",
    "video": "videos/post55.mp4",
    "poster": "videos/post55.jpg",
    "caption": "#55_tricky_job\nrequired في named parameters\nDART\nالـ named parameters اختيارية إلا لو كتبت required. من غير required ومن غير default، لازم النوع يقبل null، وإلا الـ compiler يرفض (dart.dev/language/functions).\nالحل: required String name. وده نفس required this.title اللي بتشوفه في الـ widgets.\nبتستخدم required في كل constructor ولا بتسيبها اختيارية؟\n#Dart #Flutter #Programming #Neo #tricky_job"
  },
  {
    "id": "post56",
    "tag": "#56_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 15 يناير · 12:00 ظهرًا",
    "video": "videos/post56.mp4",
    "poster": "videos/post56.jpg",
    "caption": "#56_tricky_job\nعايز مسافة جوه الـ Container وكتبت margin؟\nFLUTTER\nالـ Container بيحط الـ padding حوالين الـ child جوه، وبعدين الـ margin حوالين الـ Container نفسه برّه (api.flutter.dev/flutter/widgets/Container-class.html). فاللون بيمتد مع الـ padding ومش بيدخل في الـ margin.\nالحل: مسافة جوه الخلفية؟ padding. مسافة بين عنصرين؟ margin.\nبتفتكر الفرق ولا بتجرب؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post57",
    "tag": "#57_tricky_job",
    "topic": "DART",
    "date": "السبت 16 يناير · 12:00 ظهرًا",
    "video": "videos/post57.mp4",
    "poster": "videos/post57.jpg",
    "caption": "#57_tricky_job\n$user.name بتطبع حاجة غلط في Dart؟\nDART\n$user من غير أقواس بياخد الـ identifier بس، فبيطلع toString بتاع الـ object (Instance of 'User') وبعده .name كنص عادي (dart.dev/language/built-in-types).\nالحل: ${user.name} لأي expression. الأقواس اختيارية للاسم البسيط بس.\nحصلك الموضوع ده قبل كده؟\n#Dart #Flutter #Programming #Neo #tricky_job"
  },
  {
    "id": "post58",
    "tag": "#58_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 17 يناير · 12:00 ظهرًا",
    "video": "videos/post58.mp4",
    "poster": "videos/post58.jpg",
    "caption": "#58_tricky_job\ninput() بترجع نص في Python\nPYTHON\ninput بتقرا سطر وترجّعه كنص (str) حتى لو كتبت رقم، فـ age + 1 بتدّي TypeError (docs.python.org/3/library/functions.html).\nالحل: age = int(input(\"age? \")).\nاتعرضت للـ error ده في أول مشروع ليك؟\n#Python #Programming #Neo #tricky_job"
  },
  {
    "id": "post59",
    "tag": "#59_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الاثنين 18 يناير · 12:00 ظهرًا",
    "video": "videos/post59.mp4",
    "poster": "videos/post59.jpg",
    "caption": "#59_tricky_job\nconst array وبتعدّل عليها في JavaScript؟\nJAVASCRIPT\nconst بتمنع إعادة التعيين بس، مش تعديل المحتوى. items.push(3) شغالة، لكن items = [9] بتدّي TypeError (MDN: const).\nالحل: لو عايز تمنع التعديل استخدم Object.freeze.\nكنت فاكر const بتجمّد القيمة؟\n#JavaScript #WebDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post60",
    "tag": "#60_tricky_job",
    "topic": "DART",
    "date": "الثلاثاء 19 يناير · 12:00 ظهرًا",
    "video": "videos/post60.mp4",
    "poster": "videos/post60.jpg",
    "caption": "#60_tricky_job\nlate بتقع التطبيق في Dart؟\nDART\nlate بتقول للـ compiler إنك هتديه قيمة بعدين، ولو قريت المتغير قبل كده بيطلع runtime error (LateInitializationError) (dart.dev/language/variables).\nالحل: ادّيله قيمة قبل أول استخدام (زي initState)، أو خليه nullable وافحصه.\nبتستخدم late كتير؟\n#Dart #Flutter #Programming #Neo #tricky_job"
  },
  {
    "id": "post61",
    "tag": "#61_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 20 يناير · 12:00 ظهرًا",
    "video": "videos/post61.mp4",
    "poster": "videos/post61.jpg",
    "caption": "#61_tricky_job\nالـ request بتتبعت تاني مع كل rebuild؟\nFLUTTER\nلو عملت الـ future جوه build، كل rebuild للـ parent بيبدأ المهمة من الأول. الـ docs بتقول الـ future لازم يتعمل قبل كده (api.flutter.dev/flutter/widgets/FutureBuilder-class.html).\nالحل: خزّنه في متغير في initState ومرّره للـ FutureBuilder.\nبتعمل الـ future فين عادة؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post62",
    "tag": "#62_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الخميس 21 يناير · 12:00 ظهرًا",
    "video": "videos/post62.mp4",
    "poster": "videos/post62.jpg",
    "caption": "#62_tricky_job\nالـ while loop مش بتقف؟\nBASIC PROGRAMMING\nالـ while بتنفّذ طول ما الشرط صح (docs.python.org/3/tutorial/introduction.html). لو المتغير اللي في الشرط ما اتغيرش جوه الـ loop، الشرط يفضل صح للأبد.\nالحل: حدّث المتغير جوه الـ loop: a = a + 1.\nعملت infinite loop بالغلط قبل كده؟\n#Programming #Python #Neo #tricky_job"
  },
  {
    "id": "post63",
    "tag": "#63_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 22 يناير · 12:00 ظهرًا",
    "video": "videos/post63.mp4",
    "poster": "videos/post63.jpg",
    "caption": "#63_tricky_job\nTextField جوه Row وبيطلع error؟\nFLUTTER\nالـ Row بتدّي ولادها عرض مفتوح، والـ TextField عايز أقصى عرض، فبيطلع \"InputDecorator cannot have an unbounded width\" (docs.flutter.dev/testing/common-errors).\nالحل: لف الـ TextField بـ Expanded.\nوقعت في الـ error ده قبل كده؟\n#Flutter #Dart #MobileDev #Programming #Neo #tricky_job"
  },
  {
    "id": "post64",
    "tag": "#64_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 23 يناير · 12:00 ظهرًا",
    "video": "videos/post64.mp4",
    "poster": "videos/post64.jpg",
    "caption": "#64_tricky_job\nmap() مش بتنفّذ على طول؟\nFLUTTER\nفي Dart الـ map() بترجّع Iterable lazy، يعني الكود جواها مش بيشتغل إلا لما تعدّي عليها. الـ docs: api.flutter.dev/flutter/dart-core/Iterable/map.html\nالحل: كلّم toList() لو عايز النتيجة تتنفّذ وتتخزّن.\nهل جرّبت تطبع map() وطلعلك حاجة غريبة؟\n#Flutter #Dart #FlutterDev #Programming #CodingTips #Neo #tricky_job"
  },
  {
    "id": "post65",
    "tag": "#65_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 24 يناير · 12:00 ظهرًا",
    "video": "videos/post65.mp4",
    "poster": "videos/post65.jpg",
    "caption": "#65_tricky_job\nليه تغيير حرف في string بيدّي error؟\nPYTHON\nالـ strings في Python immutable، مينفعش تعدّل حرف جواها. الـ docs: docs.python.org/3/tutorial/introduction.html\nالحل: اعمل string جديد بالـ slicing أو replace().\nكنت عارف إن الـ string مينفعش يتعدّل؟\n#Python #LearnPython #Programming #CodingTips #Developer #Neo #tricky_job"
  },
  {
    "id": "post66",
    "tag": "#66_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الاثنين 25 يناير · 12:00 ظهرًا",
    "video": "videos/post66.mp4",
    "poster": "videos/post66.jpg",
    "caption": "#66_tricky_job\nليه NaN مش بيساوي نفسه؟\nJAVASCRIPT\nNaN هي القيمة الوحيدة في JS اللي مش بتساوي نفسها، فـ NaN === NaN بترجّع false. الـ docs: developer.mozilla.org (صفحة NaN)\nالحل: استخدم Number.isNaN(x) للفحص.\nقابلتك المشكلة دي قبل كده؟\n#JavaScript #JS #WebDev #Programming #CodingTips #Neo #tricky_job"
  },
  {
    "id": "post67",
    "tag": "#67_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 26 يناير · 12:00 ظهرًا",
    "video": "videos/post67.mp4",
    "poster": "videos/post67.jpg",
    "caption": "#67_tricky_job\nExpanded ولا Flexible؟\nFLUTTER\nExpanded بيجبر الـ child يملا المساحة (tight)، أما Flexible فالـ fit بتاعه loose بشكل افتراضي، يعني الـ child ياخد اللي محتاجه بس. الـ docs: api.flutter.dev/flutter/widgets/Flexible-class.html\nالحل: لو مش عايز الـ child يتمدّد، استخدم Flexible.\nبتستخدم أنهي واحد أكتر؟\n#Flutter #Dart #FlutterDev #Widgets #CodingTips #Neo #tricky_job"
  },
  {
    "id": "post68",
    "tag": "#68_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأربعاء 27 يناير · 12:00 ظهرًا",
    "video": "videos/post68.mp4",
    "poster": "videos/post68.jpg",
    "caption": "#68_tricky_job\nليه range بتقف قبل الرقم؟\nBASIC PROGRAMMING\nفي Python الرقم الأخير في range مش جزء من الـ sequence أبدًا، فـ range(5) بتدّي 0 لحد 4. الـ docs: docs.python.org/3/tutorial/controlflow.html\nالحل: لو عايز توصل لـ 5 اكتب range(1, 6).\nوقعت في الغلطة دي قبل كده؟\n#Python #LearnToCode #Programming #CodingTips #Beginners #Neo #tricky_job"
  },
  {
    "id": "post69",
    "tag": "#69_tricky_job",
    "topic": "DART",
    "date": "الخميس 28 يناير · 12:00 ظهرًا",
    "video": "videos/post69.mp4",
    "poster": "videos/post69.jpg",
    "caption": "#69_tricky_job\nالقسمة في Dart بتدّي كسر؟\nDART\nفي Dart الـ / بترجّع double دايمًا، فـ 10 / 4 = 2.5، والـ ~/ هي القسمة الصحيحة. الـ docs: dart.dev/language/operators\nالحل: استخدم ~/ لو عايز int.\nكنت فاكر إن / بتدّي int؟\n#Dart #Flutter #Programming #CodingTips #LearnDart #Neo #tricky_job"
  },
  {
    "id": "post70",
    "tag": "#70_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 29 يناير · 12:00 ظهرًا",
    "video": "videos/post70.mp4",
    "poster": "videos/post70.jpg",
    "caption": "#70_tricky_job\nInkWell من غير ripple؟\nFLUTTER\nالـ ripple بتترسم على الـ Material، ولو الـ Container لونه opaque فوقها بيخبّي الـ splash. الـ docs: api.flutter.dev/flutter/material/InkWell-class.html\nالحل: استخدم Ink(color: ...) بدل Container.\nاتعرضتلك المشكلة دي؟\n#Flutter #Dart #FlutterDev #Widgets #UIDesign #Neo #tricky_job"
  },
  {
    "id": "post71",
    "tag": "#71_tricky_job",
    "topic": "DART",
    "date": "السبت 30 يناير · 12:00 ظهرًا",
    "video": "videos/post71.mp4",
    "poster": "videos/post71.jpg",
    "caption": "#71_tricky_job\n?? و ??= في Dart\nDART\n?? بترجّع القيمة الافتراضية لو الطرف الأول null، و ??= بتعمل assign بس لو المتغير null. الـ docs: dart.dev/language/operators\nالحل: name ?? \"guest\" بدل if/else طويلة.\nبتستخدم ??= قبل كده؟\n#Dart #Flutter #NullSafety #Programming #CodingTips #Neo #tricky_job"
  },
  {
    "id": "post72",
    "tag": "#72_tricky_job",
    "topic": "DART",
    "date": "الأحد 31 يناير · 12:00 ظهرًا",
    "video": "videos/post72.mp4",
    "poster": "videos/post72.jpg",
    "caption": "#72_tricky_job\nمقارنة الـ List بتدّي false؟\nDART\nاتنين list بنفس العناصر، بس كل واحدة object لوحدها، والـ == بتقارن الـ object مش المحتوى. الـ docs: api.flutter.dev/flutter/foundation/listEquals.html (بتقارن العناصر واحد واحد)\nالحل: listEquals في Flutter، أو ListEquality من package collection.\nوقعت في المقارنة دي قبل كده؟\n#Neo #tricky_job #Dart #Flutter #CodingTips"
  },
  {
    "id": "post73",
    "tag": "#73_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 1 فبراير · 12:00 ظهرًا",
    "video": "videos/post73.mp4",
    "poster": "videos/post73.jpg",
    "caption": "#73_tricky_job\nالـ list بتفتكر القديم؟\nPYTHON\nالـ default value بيتحسب مرة واحدة بس وقت تعريف الـ function، فلو list فاضية بتتشارك بين كل النداءات. الـ docs: docs.python.org/3/tutorial/controlflow.html (\"The default value is evaluated only once\")\nالحل: خلّي الـ default يبقى None، واعمل list جديدة جوه الـ function.\nشفت الغلطة دي قبل كده؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post74",
    "tag": "#74_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الثلاثاء 2 فبراير · 12:00 ظهرًا",
    "video": "videos/post74.mp4",
    "poster": "videos/post74.jpg",
    "caption": "#74_tricky_job\nالكسور في JS مش دقيقة؟\nJAVASCRIPT\n0.1 + 0.2 بتطلع 0.30000000000000004 لأن الأرقام بتتخزن binary وبعض الكسور مش بالظبط. الـ docs: developer.mozilla.org (صفحة Number.EPSILON)\nالحل: قارن الفرق مع Number.EPSILON بدل ===، أو toFixed للعرض بس.\nقارنت كسور بـ === قبل كده؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post75",
    "tag": "#75_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 3 فبراير · 12:00 ظهرًا",
    "video": "videos/post75.mp4",
    "poster": "videos/post75.jpg",
    "caption": "#75_tricky_job\nالمحتوى تحت النوتش؟\nFLUTTER\nالـ Column بتبدأ من حافة الشاشة، والـ notch وشريط الحالة بياخدوا مكان. الـ docs: api.flutter.dev/flutter/widgets/SafeArea-class.html (بتحط padding عشان تتفادى حاجات الـ OS)\nالحل: لف الـ body بـ SafeArea.\nبتنسى SafeArea ولا بتحطها دايمًا؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post76",
    "tag": "#76_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الخميس 4 فبراير · 12:00 ظهرًا",
    "video": "videos/post76.mp4",
    "poster": "videos/post76.jpg",
    "caption": "#76_tricky_job\nالـ function ما اتندهتش؟\nBASIC PROGRAMMING\nand وor بيوقفوا بدري (short-circuit): التاني مش بيتقيّم لو النتيجة اتحددت. الـ docs: docs.python.org/3/library/stdtypes.html (\"only evaluates the second argument if the first one is false/true\")\nالحل: لو الـ function لازم تشتغل، نادِها قبل الشرط.\nكنت عارف إن and بتتخطى التاني؟\n#Neo #tricky_job #Python #Programming #CodingTips"
  },
  {
    "id": "post77",
    "tag": "#77_tricky_job",
    "topic": "DART",
    "date": "الجمعة 5 فبراير · 12:00 ظهرًا",
    "video": "videos/post77.mp4",
    "poster": "videos/post77.jpg",
    "caption": "#77_tricky_job\nvar ولا dynamic؟\nDART\nvar بيحدد النوع من أول قيمة ويقفله، وdynamic بيسيبه مفتوح بس بتخسر حماية الـ compiler. الـ docs: dart.dev/language/variables\nالحل: var أو نوع صريح، وdynamic في الحالات النادرة.\nبتستخدم أنهي واحد؟\n#Neo #tricky_job #Dart #Flutter #CodingTips"
  },
  {
    "id": "post78",
    "tag": "#78_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 6 فبراير · 12:00 ظهرًا",
    "video": "videos/post78.mp4",
    "poster": "videos/post78.jpg",
    "caption": "#78_tricky_job\nis ولا المقارنة؟\nPYTHON\n== بتقارن القيمة، وis بتقارن الـ object نفسه، فاتنين list متشابهين: == True بس is False. الـ docs: docs.python.org/3/reference/expressions.html (Literals and object identity)\nالحل: == للقيم، وis مع None بس.\nكنت بتستخدم is للمقارنة؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post79",
    "tag": "#79_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 7 فبراير · 12:00 ظهرًا",
    "video": "videos/post79.mp4",
    "poster": "videos/post79.jpg",
    "caption": "#79_tricky_job\nListView بتتقل؟\nFLUTTER\nListView بالـ children بتبني كل العناصر، أما ListView.builder فبيبني الظاهر بس وبيكمّل مع الـ scroll. الـ docs: api.flutter.dev/flutter/widgets/ListView-class.html (children بتتبني lazily)\nالحل: ListView.builder مع itemCount وitemBuilder.\nبتستخدم builder مع القوائم الكبيرة؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post80",
    "tag": "#80_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 8 فبراير · 12:00 ظهرًا",
    "video": "videos/post80.mp4",
    "poster": "videos/post80.jpg",
    "caption": "#80_tricky_job\nالـ SnackBar مش بتظهر وبيطلع error؟\nFLUTTER\nلو ناديت Scaffold.of(context) جوه نفس الـ build اللي بيعمل الـ Scaffold، الـ context ده فوق الـ Scaffold مش جواه. التوثيق بيقول صريح إن الـ context بتاع الـ build ما ينفعش يتستخدم للوصول لـ Scaffold بيتعمل في نفس الـ function (api.flutter.dev/flutter/material/Scaffold/of.html)، والـ SnackBar بقت بتتعرض عن طريق ScaffoldMessenger مش Scaffold (api.flutter.dev/flutter/material/ScaffoldMessenger-class.html).\nالحل: ScaffoldMessenger.of(context).showSnackBar(...)، ولو محتاج الـ Scaffold نفسه لف الـ widget في Builder.\nشفت الـ error ده قبل كده؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post81",
    "tag": "#81_tricky_job",
    "topic": "DART",
    "date": "الثلاثاء 9 فبراير · 12:00 ظهرًا",
    "video": "videos/post81.mp4",
    "poster": "videos/post81.jpg",
    "caption": "#81_tricky_job\nint.parse بترمي exception على input المستخدم؟\nDART\nint.parse بتفترض إن النص رقم صحيح، وأي حرف زيادة بترمي FormatException. الـ docs بتقول إن int.tryParse بترجع null في نفس الحالة اللي parse بترمي فيها FormatException (api.dart.dev/stable/dart-core/int/tryParse.html).\nالحل: int.tryParse للنص اللي جاي من المستخدم، وافحص null قبل ما تكمّل.\nبتستخدم parse ولا tryParse على الـ input؟\n#Neo #tricky_job #Dart #Flutter #CodingTips"
  },
  {
    "id": "post82",
    "tag": "#82_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 10 فبراير · 12:00 ظهرًا",
    "video": "videos/post82.mp4",
    "poster": "videos/post82.jpg",
    "caption": "#82_tricky_job\nsort() بترجّع None؟\nPYTHON\nlist.sort() بتعدّل الليستة في مكانها وبترجّع None، والـ docs بتقولها صريح: \"It modifies the list in-place (and returns None to avoid confusion)\" (docs.python.org/3/howto/sorting.html). فلو كتبت nums = nums.sort() بتخزّن None بدل الليستة.\nالحل: nums.sort() لوحدها، أو sorted(nums) لو عايز ليستة جديدة.\nعملت nums = nums.sort() قبل كده؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post83",
    "tag": "#83_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الخميس 11 فبراير · 12:00 ظهرًا",
    "video": "videos/post83.mp4",
    "poster": "videos/post83.jpg",
    "caption": "#83_tricky_job\nالشرط بيتقري بالترتيب؟\nBASIC PROGRAMMING\nالـ && بتقيّم من الشمال لليمين وبتوقف عند أول قيمة falsy. يعني لو حطيت user.name قبل user != null، الكود بيقرا name من null قبل ما الفحص يتنفّذ أصلاً (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND). نفس الفكرة في Python بـ and.\nالحل: الفحص الأول ودايماً على الشمال: user != null && user.name.\nبتحط الفحص قبل الاستخدام ولا بعده؟\n#Neo #tricky_job #Programming #JavaScript #Beginners"
  },
  {
    "id": "post84",
    "tag": "#84_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 12 فبراير · 12:00 ظهرًا",
    "video": "videos/post84.mp4",
    "poster": "videos/post84.jpg",
    "caption": "#84_tricky_job\nزرار الرجوع بيتخطى الحماية؟\nFLUTTER\nWillPopScope اتشال من Flutter، والبديل PopScope، والـ onPopInvoked نفسه بقى deprecated لصالح onPopInvokedWithResult بعد 3.22 (api.flutter.dev/flutter/widgets/PopScope-class.html). اللي لسه ماسك الكود القديم بيلاقي تحذيرات ومش بياخد الـ callback الجديد.\nالحل: PopScope(canPop: false, onPopInvokedWithResult: ...) بدل WillPopScope.\nلسه بتستخدم WillPopScope؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post85",
    "tag": "#85_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 13 فبراير · 12:00 ظهرًا",
    "video": "videos/post85.mp4",
    "poster": "videos/post85.jpg",
    "caption": "#85_tricky_job\nthis جوه arrow function بيطلع undefined؟\nJAVASCRIPT\nالـ arrow functions ملهاش this خاص بيها، بتاخد this من المكان اللي اتكتبت فيه. MDN: \"Arrow functions don't have their own bindings to this\" (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions). فلو استخدمتها كـ method جوه object، this مش هتشاور على الـ object.\nالحل: method عادية أو class field لو محتاج this بتاع الـ object.\nبتحط arrow functions كـ methods؟\n#Neo #tricky_job #JavaScript #WebDev #Programming"
  },
  {
    "id": "post86",
    "tag": "#86_tricky_job",
    "topic": "SQL",
    "date": "الأحد 14 فبراير · 12:00 ظهرًا",
    "video": "videos/post86.mp4",
    "poster": "videos/post86.jpg",
    "caption": "#86_tricky_job\ncount(column) بيعدّ ناقص؟\nSQL\ncount(*) بتعدّ الصفوف كلها، لكن count(column) بتعدّ الصفوف اللي القيمة فيها مش null. توثيق PostgreSQL بيقول بالحرف إن count(\"any\") بترجع عدد الصفوف اللي القيمة فيها not null (postgresql.org/docs/current/functions-aggregate.html). فأي عمود فيه NULLs بيطلع رقم أصغر من الحقيقة.\nالحل: count(*) لعدد الصفوف، وcount(col) بس لما تكون قاصد تعدّ القيم الموجودة.\nالفرق ده وقّعك في تقرير قبل كده؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post87",
    "tag": "#87_tricky_job",
    "topic": "C",
    "date": "الاثنين 15 فبراير · 12:00 ظهرًا",
    "video": "videos/post87.mp4",
    "poster": "videos/post87.jpg",
    "caption": "#87_tricky_job\nالمتغير مش بيتحدث في الـ loop؟\nC\nفي روبوت، الـ ISR بتغيّر flag والـ loop مستنية تتغير. مع -O2 الـ compiler بيقرا المتغير مرة ويحتفظ بيه في register، فالـ loop مبتخلصش. cppreference: أي قراءة أو كتابة على متغير volatile بتعتبر observable side effect وبتتنفّذ بالترتيب (en.cppreference.com/w/c/language/volatile).\nالحل: volatile على أي متغير بتكتبه ISR أو hardware وبتقراه في كود عادي.\nشفت infinite loop سببها الـ optimization؟\n#Neo #tricky_job #Embedded #C #Robotics"
  },
  {
    "id": "post88",
    "tag": "#88_tricky_job",
    "topic": "DART",
    "date": "الثلاثاء 16 فبراير · 12:00 ظهرًا",
    "video": "videos/post88.mp4",
    "poster": "videos/post88.jpg",
    "caption": "#88_tricky_job\nالـ Map مش لاقي الـ key؟\nDART\nالـ Map والـ Set بيدوّروا على الـ key بالـ hashCode وبعدها ==. لو عملت override للـ == من غير hashCode، الـ docs بتحذّر إن الـ object ممكن ما يتلقاش (api.dart.dev/stable/dart-core/Object/hashCode.html). ومن غير override خالص، == بترجّع true بس لو نفس الـ instance.\nالحل: override للاتنين مع بعض، أو استخدم record زي (id: 1) كـ key.\nوقعت في lookup بيرجع null قبل كده؟\n#Neo #tricky_job #Dart #Flutter #Programming"
  },
  {
    "id": "post89",
    "tag": "#89_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 17 فبراير · 12:00 ظهرًا",
    "video": "videos/post89.mp4",
    "poster": "videos/post89.jpg",
    "caption": "#89_tricky_job\nsetState بعد ما الشاشة اتقفلت؟\nFLUTTER\nلو المستخدم قفل الشاشة والـ request لسه شغالة، الـ setState بتتنادى على State اتشالت. التوثيق: \"It is an error to call this method after the framework calls dispose. You can determine whether it is legal to call this method by checking whether the mounted property is true\" (api.flutter.dev/flutter/widgets/State/setState.html).\nالحل: if (!mounted) return; بعد أي await وقبل setState.\nبتنسى الفحص ده بعد await؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post90",
    "tag": "#90_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 18 فبراير · 12:00 ظهرًا",
    "video": "videos/post90.mp4",
    "poster": "videos/post90.jpg",
    "caption": "#90_tricky_job\nالليستة الفاضية بتعدّي الشرط؟\nPYTHON\nالفحص items != None بيسأل: هل فيه ليستة؟ مش: هل فيها حاجة؟ والليستة الفاضية مش None، فبتعدّي الشرط وبعدها items[0] بيرمي IndexError. Python بتعتبر \"\" و () و [] و {} و set() كلها false في الشرط (docs.python.org/3/library/stdtypes.html: Truth Value Testing).\nالحل: if items: بدل المقارنة بـ None، والاتنين مختلفين.\nبتفحص الوجود ولا المحتوى؟\n#Neo #tricky_job #Python #LearnPython #Beginners"
  },
  {
    "id": "post91",
    "tag": "#91_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الجمعة 19 فبراير · 12:00 ظهرًا",
    "video": "videos/post91.mp4",
    "poster": "videos/post91.jpg",
    "caption": "#91_tricky_job\nالشرط بيتنفّذ غلط؟\nBASIC PROGRAMMING\nفي a and b or c الـ and بتتحسب قبل الـ or، فالمعنى (a and b) or c. لو انت قاصد a and (b or c) النتيجة مختلفة تماماً لما a تكون false و c true. Python بتوثّق ترتيب العمليات: or أقل من and، والاتنين أقل من not (docs.python.org/3/reference/expressions.html: Operator precedence).\nالحل: أقواس على أي شرط فيه and و or مع بعض.\nبتكتب أقواس في الشروط المركّبة؟\n#Neo #tricky_job #Programming #Python #Beginners"
  },
  {
    "id": "post92",
    "tag": "#92_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 20 فبراير · 12:00 ظهرًا",
    "video": "videos/post92.mp4",
    "poster": "videos/post92.jpg",
    "caption": "#92_tricky_job\nfor...in على array؟\nJAVASCRIPT\nfor...in بتلف على أسماء الخصائص كنصوص مش على القيم، وبتشمل الـ inherited enumerable properties كمان. MDN: \"iterates over all enumerable string properties of an object\" و\"Receives a string property name on each iteration\" (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in). فجمع الأرقام بيطلع نص متلزق.\nالحل: for...of للـ arrays، أو forEach و map.\nبتستخدم in ولا of؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post93",
    "tag": "#93_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 21 فبراير · 12:00 ظهرًا",
    "video": "videos/post93.mp4",
    "poster": "videos/post93.jpg",
    "caption": "#93_tricky_job\nFutureBuilder بيقول مفيش داتا؟\nFLUTTER\nhasData بتبقى false في الـ frame الأول وأنت لسه بتحمّل، فالشاشة بتقول مفيش داتا قبل ما الداتا توصل. الـ FutureBuilder بيمر بـ ConnectionState.waiting الأول، وممكن يديك AsyncSnapshot.withData(ConnectionState.waiting, null) (api.flutter.dev/flutter/widgets/FutureBuilder-class.html).\nالحل: افحص connectionState == waiting الأول، وبعدها hasData.\nبتفرّق بين loading وفاضي في شاشتك؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post94",
    "tag": "#94_tricky_job",
    "topic": "DART",
    "date": "الاثنين 22 فبراير · 12:00 ظهرًا",
    "video": "videos/post94.mp4",
    "poster": "videos/post94.jpg",
    "caption": "#94_tricky_job\nالوقت بيرجع غلط؟\nDART\nDateTime في Dart بتبقى مربوطة إما بـ UTC أو بالتوقيت المحلي للجهاز اللي عملها (api.dart.dev/stable/dart-core/DateTime-class.html). فلو parsed نص فيه Z وطبعت الساعة على طول هتشوف رقم UTC، وعلى جهاز في توقيت تاني رقم مختلف.\nالحل: خزّن UTC، وحوّل بـ toLocal() وقت العرض بس.\nبتخزّن التوقيت إزاي؟\n#Neo #tricky_job #Dart #Flutter #Programming"
  },
  {
    "id": "post95",
    "tag": "#95_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 23 فبراير · 12:00 ظهرًا",
    "video": "videos/post95.mp4",
    "poster": "videos/post95.jpg",
    "caption": "#95_tricky_job\nالـ commits راحت بعد checkout؟\nGIT\nلما تعمل checkout لـ commit مش branch، الـ HEAD بيتعلّق على الـ commit نفسه بدل ما يشاور على branch، وGit بيسمي ده detached HEAD (git-scm.com/docs/git-checkout: DETACHED HEAD). أي commit هناك مش تابع لأي branch، ولو مشيت عنه ممكن يتوه.\nالحل: git switch -c اسم-الفرع قبل ما تبدأ تكتب.\nاشتغلت على commit من غير branch قبل كده؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post96",
    "tag": "#96_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 24 فبراير · 12:00 ظهرًا",
    "video": "videos/post96.mp4",
    "poster": "videos/post96.jpg",
    "caption": "#96_tricky_job\nالملف اتقفل ولا لسه مفتوح؟\nPYTHON\nلو فتحت ملف بـ open() ونسيت close()، الملف بيفضل مفتوح لما الـ function تخلص، ولو حصل exception الـ close عمره ما بيتنفّذ. توثيق Python: من الأفضل تستخدم with لأن الملف بيتقفل صح بعد ما البلوك يخلص حتى لو حصل exception (docs.python.org/3/tutorial/inputoutput.html).\nالحل: with open(...) as f: وخلاص.\nبتستخدم with مع الملفات؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post97",
    "tag": "#97_tricky_job",
    "topic": "FLUTTER",
    "date": "الخميس 25 فبراير · 12:00 ظهرًا",
    "video": "videos/post97.mp4",
    "poster": "videos/post97.jpg",
    "caption": "#97_tricky_job\nالتطبيق بيهنج وانت بتحمّل؟\nFLUTTER\nكل كود Dart بيشتغل على الـ main isolate افتراضياً، فأي شغل تقيل زي jsonDecode لملف كبير بيوقف الـ UI لحد ما يخلص (docs.flutter.dev/perf/isolates). و async/await لوحدها مش بتنقل الشغل لـ isolate تاني.\nالحل: compute() أو Isolate.run() للـ parsing والتشفير والحسابات التقيلة.\nبتشيل الشغل التقيل من الـ main isolate؟\n#Neo #tricky_job #Flutter #Dart #Performance"
  },
  {
    "id": "post98",
    "tag": "#98_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 26 فبراير · 12:00 ظهرًا",
    "video": "videos/post98.mp4",
    "poster": "videos/post98.jpg",
    "caption": "#98_tricky_job\nposition: fixed بقى جوّه الـ parent؟\nCSS\nposition: fixed بيتثبت على الشاشة، إلا لو فيه ancestor عليه transform أو perspective أو filter مش none، ساعتها الـ ancestor ده بياخد مكان الـ containing block والـ fixed بيتحبس جواه (developer.mozilla.org/en-US/docs/Web/CSS/position). وأكتر حاجة بتعمل كده animation على الـ card.\nالحل: شيل الـ transform من الـ ancestor، أو حط العنصر بره الشجرة دي.\nشفت الـ fixed بيتحرك مع الـ scroll؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post99",
    "tag": "#99_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "السبت 27 فبراير · 12:00 ظهرًا",
    "video": "videos/post99.mp4",
    "poster": "videos/post99.jpg",
    "caption": "#99_tricky_job\nالـ break مش بيخرج من الكل؟\nBASIC PROGRAMMING\nالـ break بتخرج من أقرب loop بس، يعني الداخلية، والـ outer بتكمّل عادي. توثيق Python: break بتخرج من أقرب for أو while حاوية ليها (docs.python.org/3/tutorial/controlflow.html: break and continue). فلو عايز توقف الاتنين، محتاج flag أو ترجع من function.\nالحل: flag بتفحصه في الـ outer، أو لف الكود في function وارجع بـ return.\nوقعت في الـ nested break قبل كده؟\n#Neo #tricky_job #Programming #Python #Beginners"
  },
  {
    "id": "post100",
    "tag": "#100_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 28 فبراير · 12:00 ظهرًا",
    "video": "videos/post100.mp4",
    "poster": "videos/post100.jpg",
    "caption": "#100_tricky_job\nTheme.of في initState مش شغالة؟\nFLUTTER\nالـ initState بتتنفّذ قبل ما الـ widget يتربط بالشجرة، فمينفعش تقرا InheritedWidget زي Theme أو MediaQuery من جواها. التوثيق: \"You should not use BuildContext.dependOnInheritedWidgetOfExactType from this method. However, didChangeDependencies will be called immediately following this method\" (api.flutter.dev/flutter/widgets/State/initState.html).\nالحل: اقرا الـ Theme في didChangeDependencies، أو في build.\nبتحط Theme.of في initState؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post101",
    "tag": "#101_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 1 مارس · 12:00 ظهرًا",
    "video": "videos/post101.mp4",
    "poster": "videos/post101.jpg",
    "caption": "#101_tricky_job\nعملت reset لـ commit متدفع والفرع اتلخبط؟\nGIT\nالـ git reset بيمشي الـ HEAD لورا ويمسح الـ commit من تاريخ الفرع، فلو الفرع متدفع لازم force push والناس اللي ساحبة الفرع بتتقفل. توثيق Git بيقول إن revert بيعمل commit جديد بيعكس اللي عمله القديم، فالتاريخ بيفضل زي ما هو للكل (git-scm.com/docs/git-revert).\nالحل: git revert على أي فرع متدفع، وreset للـ commits المحلية بس.\nبتعمل revert ولا force push؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post102",
    "tag": "#102_tricky_job",
    "topic": "SQL",
    "date": "الثلاثاء 2 مارس · 12:00 ظهرًا",
    "video": "videos/post102.mp4",
    "poster": "videos/post102.jpg",
    "caption": "#102_tricky_job\nحطيت count في الـ WHERE وطلع error؟\nSQL\nالـ WHERE بتتقيّم على الصفوف قبل الـ GROUP BY، فمينفعش تستخدم فيها دالة تجميع زي count. توثيق PostgreSQL بيشرح إن HAVING بتتفلتر على المجموعات بعد التجميع، والـ WHERE على الصفوف قبله (postgresql.org/docs/current/sql-select.html).\nالحل: WHERE لفلترة الصفوف، وHAVING لفلترة المجموعات بعد GROUP BY.\nبتفلتر قبل التجميع ولا بعده؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post103",
    "tag": "#103_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 3 مارس · 12:00 ظهرًا",
    "video": "videos/post103.mp4",
    "poster": "videos/post103.jpg",
    "caption": "#103_tricky_job\nشرط بـ == عدّى وهو المفروض يفشل؟\nJAVASCRIPT\nالـ == بتعمل type coercion قبل المقارنة، فـ 0 == \"\" بترجع true وnull == undefined بترجع true. MDN بيوضّح إن الـ === بتقارن بدون تحويل نوع، فبترجع false في الحالات دي كلها (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality).\nالحل: === و !== في كل مكان، إلا لو انت قاصد التحويل وقافل عليه.\nبتستخدم == ولا === في مشروعك؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post104",
    "tag": "#104_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 4 مارس · 12:00 ظهرًا",
    "video": "videos/post104.mp4",
    "poster": "videos/post104.jpg",
    "caption": "#104_tricky_job\nالـ KeyError وقّف الـ request؟\nPYTHON\nالـ dict[key] بترمي KeyError لو الـ key مش موجود، ومفيش قيمة افتراضية. توثيق Python بيقول إن get(key) بترجع None لو الـ key مش موجودة، وبتاخد قيمة افتراضية تانية كباراميتر تاني (docs.python.org/3/library/stdtypes.html: Mapping Types).\nالحل: dict.get للـ keys اللي ممكن تكون مش موجودة، و[] لما تكون متأكد.\nبتستخدم get ولا [] على الـ dict؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post105",
    "tag": "#105_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 5 مارس · 12:00 ظهرًا",
    "video": "videos/post105.mp4",
    "poster": "videos/post105.jpg",
    "caption": "#105_tricky_job\nالـ AnimationController ليه محتاج dispose؟\nFLUTTER\nالـ AnimationController بيعمل ticker مربوط بالـ vsync، ولو ما اتقفلش بيفضل شغال بعد ما الشاشة تتقفل. توثيق Flutter بينص إن الـ dispose لازم تتنادى على الـ controller عشان الـ ticker يتوقف (api.flutter.dev/flutter/animation/AnimationController-class.html).\nالحل: override لـ dispose ونده controller.dispose() قبل super.dispose().\nبتعمل dispose للـ controllers؟\n#Neo #tricky_job #Flutter #Dart #Performance"
  },
  {
    "id": "post106",
    "tag": "#106_tricky_job",
    "topic": "CSS",
    "date": "السبت 6 مارس · 12:00 ظهرًا",
    "video": "videos/post106.mp4",
    "poster": "videos/post106.jpg",
    "caption": "#106_tricky_job\nposition: sticky مش بتشتغل خالص؟\nCSS\nالـ sticky بتلزق جوه أقرب ancestor بيعمل scroll، ولو أي ancestor عليه overflow: hidden أو auto هي بقت الـ scroller بدل الصفحة. MDN بيوضّح إن السلوك بيتحدد بأقرب scrolling ancestor (developer.mozilla.org/en-US/docs/Web/CSS/position).\nالحل: شيل overflow من الـ ancestors، وخلي الـ scroller هو الـ container اللي فيه العنصر.\nجربت sticky وطلعت مش شغالة؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post107",
    "tag": "#107_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 7 مارس · 12:00 ظهرًا",
    "video": "videos/post107.mp4",
    "poster": "videos/post107.jpg",
    "caption": "#107_tricky_job\nالـ GlobalKey.currentState بيرجع null؟\nFLUTTER\nالـ GlobalKey بتتنادى على الـ State بس بعد ما الـ widget يتربط بالشجرة، فلو قريت currentState في initState أو قبل أول build بترجع null. توثيق Flutter بيوضّح إن الـ currentState بتبقى متاحة للـ widget اللي اتعمل في نفس الـ build اللي فيه الـ key (api.flutter.dev/flutter/widgets/GlobalKey-class.html).\nالحل: اقرا currentState بعد أول frame، واستخدم ?. بدل ! عشان ما تقعش.\nوقعت في currentState null قبل كده؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post108",
    "tag": "#108_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 8 مارس · 12:00 ظهرًا",
    "video": "videos/post108.mp4",
    "poster": "videos/post108.jpg",
    "caption": "#108_tricky_job\nWHERE phone = NULL بيرجع صفر صفوف؟\nSQL\nNULL معناها قيمة غير معروفة، فأي مقارنة بـ = مع NULL بترجع unknown مش true، والصفوف دي مش بتتعدّي. توثيق PostgreSQL بيشرح إن الفحص لازم يكون بـ IS NULL وIS NOT NULL (postgresql.org/docs/current/functions-comparison.html).\nالحل: IS NULL و IS NOT NULL، وممنوع = NULL أو != NULL.\nكتبت = NULL قبل كده؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post109",
    "tag": "#109_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 9 مارس · 12:00 ظهرًا",
    "video": "videos/post109.mp4",
    "poster": "videos/post109.jpg",
    "caption": "#109_tricky_job\nعملت stash كذا مرة وpop جاب الغلط؟\nGIT\nكل git stash بتحفظ نسخة فوق اللي قبلها، فالـ pop بيرجّع أحدث واحدة بس ويشيلها من المكدّس. توثيق Git بيقول إن stash list بيعرض المكدّس كله والـ pop بياخد stash@{0} افتراضياً (git-scm.com/docs/git-stash).\nالحل: git stash list الأول، وبعدين pop أو apply بالـ index اللي انت عايزه.\nبتستخدم stash ولا branches مؤقتة؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post110",
    "tag": "#110_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 10 مارس · 12:00 ظهرًا",
    "video": "videos/post110.mp4",
    "poster": "videos/post110.jpg",
    "caption": "#110_tricky_job\nالكود بيعدّي غلط من غير ما تعرف؟\nPYTHON\nالـ except من غير نوع بيمسك كل استثناء، حتى SystemExit وKeyboardInterrupt، فالـ bug بيمرّ من غير أثر. توثيق Python بينصح بذكر نوع الاستثناء اللي متوقعته وتجنّب الـ bare except (docs.python.org/3/tutorial/errors.html).\nالحل: except النوع المتوقع، ولو محتاج تسجّل الخطأ سجّله مش تبلعه.\nعندك except من غير نوع؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post111",
    "tag": "#111_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الخميس 11 مارس · 12:00 ظهرًا",
    "video": "videos/post111.mp4",
    "poster": "videos/post111.jpg",
    "caption": "#111_tricky_job\nالدالة بترجع None وانت حسبت فيها؟\nBASIC PROGRAMMING\nأي دالة في Python من غير return بترجع None، حتى لو جواها حسابات. توثيق Python بيقول إن الـ return من غير تعبير بترجع None، والدالة اللي بتخلص من غير return بترجع None برضه (docs.python.org/3/tutorial/controlflow.html: Defining Functions).\nالحل: return على القيمة اللي حسبتها، وافحص الـ None في اللي بيستدعي.\nرجّعت القيمة ولا نسيت الـ return؟\n#Neo #tricky_job #Programming #Python #Beginners"
  },
  {
    "id": "post112",
    "tag": "#112_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 12 مارس · 12:00 ظهرًا",
    "video": "videos/post112.mp4",
    "poster": "videos/post112.jpg",
    "caption": "#112_tricky_job\nحطيت margin على الاتنين والمسافة ما اتضاعفتش؟\nCSS\nالـ margins الرأسية بين عنصرين متجاورين بتندمج في مسافة واحدة بتبقى أكبر الاتنين، مش مجموعهم. MDN بيشرح إن ده اسمه margin collapsing وبيحصل في الـ normal flow، والـ display: flow-root بيمنعه (developer.mozilla.org/en-US/docs/Web/CSS/CSS_box_model/Mastering_margin_collapsing).\nالحل: flow-root أو flex/grid container لو عايز المسافات تتحسب زي ما كتبتها.\nحسبت المسافات وطلعت غلط؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post113",
    "tag": "#113_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 13 مارس · 12:00 ظهرًا",
    "video": "videos/post113.mp4",
    "poster": "videos/post113.jpg",
    "caption": "#113_tricky_job\nجمعت رقم من input وطلع نص متلزق؟\nJAVASCRIPT\nقيم الـ input بترجع نصوص، والـ + مع نص بيعمل concatenation مش جمع، فـ \"2\" + 1 بتطلع \"21\". MDN بيوضّح إن الـ addition بتحوّل لب نص لو أي طرف نص (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition).\nالحل: Number(value) أو parseInt قبل أي جمع، وافحص NaN.\nبتعمل Number قبل الجمع؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post114",
    "tag": "#114_tricky_job",
    "topic": "DART",
    "date": "الأحد 14 مارس · 12:00 ظهرًا",
    "video": "videos/post114.mp4",
    "poster": "videos/post114.jpg",
    "caption": "#114_tricky_job\nبتشيل التكرار من ليستة بإيدك؟\nDART\nالـ Set في Dart مجموعة قيم من غير تكرار، وإضافة قيمة موجودة مش بتغيّر حاجة، و contains أسرع من الـ List. توثيق Dart بيقول إن الـ Set بيمنع القيم المتكررة وبيعتمد على == وhashCode في المقارنة (api.dart.dev/stable/dart-core/Set-class.html).\nالحل: Set<int>.from(list) أو list.toSet() لما تكون محتاج قيم فريدة.\nبتستخدم Set ولا بتفلتر بإيدك؟\n#Neo #tricky_job #Dart #Flutter #Programming"
  },
  {
    "id": "post115",
    "tag": "#115_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 15 مارس · 12:00 ظهرًا",
    "video": "videos/post115.mp4",
    "poster": "videos/post115.jpg",
    "caption": "#115_tricky_job\nالنص الطويل كسر التصميم؟\nFLUTTER\nالـ Text من غير maxLines بيمدّد السطر ويطلع بره حدود الأب. توثيق Flutter بيقول إن overflow بتحدد شكل النص الزيادة، وTextOverflow.ellipsis بتحط نقط بدال الجزء الزيادة (api.flutter.dev/flutter/widgets/Text/overflow.html).\nالحل: maxLines مع TextOverflow.ellipsis لأي نص جاي من المستخدم.\nبتحط maxLines على النصوص الجاية من الـ API؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post116",
    "tag": "#116_tricky_job",
    "topic": "DART",
    "date": "الثلاثاء 16 مارس · 12:00 ظهرًا",
    "video": "videos/post116.mp4",
    "poster": "videos/post116.jpg",
    "caption": "#116_tricky_job\nبتكرر نفس الدالة في كل كلاس؟\nDART\nالـ mixin في Dart بيسمح لكلاس يستخدم كود من غير ما يورث منه، فبتشارك السلوك بين كلاسات مش بينها علاقة وراثة. توثيق Dart بيقول إن الـ mixin بيتستخدم بـ with وبيتعامل معاه كأنه جزء من الكلاس (dart.dev/language/mixins).\nالحل: mixin للسلوك المشترك، وextends لما تكون فيه علاقة is-a حقيقية.\nبتستخدم mixin ولا بتكرر الكود؟\n#Neo #tricky_job #Dart #Flutter #Programming"
  },
  {
    "id": "post117",
    "tag": "#117_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 17 مارس · 12:00 ظهرًا",
    "video": "videos/post117.mp4",
    "poster": "videos/post117.jpg",
    "caption": "#117_tricky_job\nبتكتب range(len(list)) كل مرة؟\nPYTHON\nenumerate بترجع الـ index والعنصر مع بعض في كل دورة، فمش محتاج تحسب index بنفسك. توثيق Python بيوصف enumerate كدالة بترجع أزواج (index, value) وبتاخد start لو عايز تبدأ من رقم تاني (docs.python.org/3/library/functions.html#enumerate).\nالحل: for i, x in enumerate(xs) و start=1 لو الترقيم من واحد.\nبتستخدم enumerate ولا range(len())؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post118",
    "tag": "#118_tricky_job",
    "topic": "SQL",
    "date": "الخميس 18 مارس · 12:00 ظهرًا",
    "video": "videos/post118.mp4",
    "poster": "videos/post118.jpg",
    "caption": "#118_tricky_job\nالتقرير ناقص ناس مشترتش؟\nSQL\nالـ JOIN من غير كلمة قبلها معناها INNER JOIN، ودي بترجّع الصفوف اللي ليها match في الجدولين بس. توثيق PostgreSQL بيشرح إن LEFT JOIN بيحتفظ بكل صفوف الجدول الشمال حتى لو مفيش match، وبيحط NULL في الأعمدة التانية (postgresql.org/docs/current/queries-table-expressions.html).\nالحل: LEFT JOIN لما تحتاج كل صفوف الجدول الأساسي، وافحص NULL في الأعمدة الجاية.\nبتكتب JOIN ولا LEFT JOIN في التقارير؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post119",
    "tag": "#119_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 19 مارس · 12:00 ظهرًا",
    "video": "videos/post119.mp4",
    "poster": "videos/post119.jpg",
    "caption": "#119_tricky_job\nعملت amend والـ push اترفض؟\nGIT\ngit commit --amend بيستبدل الـ commit الأخير بواحد جديد، فالـ hash بيتغيّر والفرع البعيد مش هيقبل push عادي. توثيق Git بيوضّح إن amend بيعيد كتابة الـ commit، والـ force-with-lease بترفض لو حد تاني دفع قبلك (git-scm.com/docs/git-commit).\nالحل: amend قبل ما تدفع، ولو لازم بعد الدفع استخدم --force-with-lease على فرعك انت.\nبتعمل amend على فرع مشترك؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post120",
    "tag": "#120_tricky_job",
    "topic": "CSS",
    "date": "السبت 20 مارس · 12:00 ظهرًا",
    "video": "videos/post120.mp4",
    "poster": "videos/post120.jpg",
    "caption": "#120_tricky_job\nالعنصر طلع أعرض من الـ 100%؟\nCSS\nالافتراضي في CSS هو content-box، يعني width بتحسب المحتوى بس والـ padding بيتزاد عليها. MDN بيشرح إن border-box بتخلي العرض شامل الـ padding والـ border (developer.mozilla.org/en-US/docs/Web/CSS/box-sizing).\nالحل: box-sizing: border-box على كل العناصر، وده اللي بيعمله معظم الـ resets.\nعندك border-box في الـ reset؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post121",
    "tag": "#121_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأحد 21 مارس · 12:00 ظهرًا",
    "video": "videos/post121.mp4",
    "poster": "videos/post121.jpg",
    "caption": "#121_tricky_job\nكل الـ callbacks طبعت نفس الرقم؟\nJAVASCRIPT\nالـ var بتتعمل مرة واحدة على مستوى الـ function، فكل الـ closures بتشاور على نفس المتغير وقيمته النهائية. MDN بيوضّح إن let وconst بيعملوا binding جديد لكل دورة في الـ for (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var).\nالحل: let في أي loop فيه callback، وبلاش var في الكود الجديد.\nلسه بتستخدم var في الـ loops؟\n#Neo #tricky_job #JavaScript #WebDev #Programming"
  },
  {
    "id": "post122",
    "tag": "#122_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 22 مارس · 12:00 ظهرًا",
    "video": "videos/post122.mp4",
    "poster": "videos/post122.jpg",
    "caption": "#122_tricky_job\nالكيبورد بيفضل مفتوح بعد ما تقفل الشاشة؟\nFLUTTER\nالحقل بيفضل ماسك الـ focus لو الشاشة اتقفلت من غير unfocus، فالكيبورد بيرجع يفتح مع أول لمسة. توثيق Flutter بيوضّح إن FocusNode بتمسك حالة الـ focus وبتنادي unfocus عشان تسيبها (api.flutter.dev/flutter/widgets/FocusNode-class.html).\nالحل: FocusScope.of(context).unfocus() أو node.unfocus() قبل pop، واعمل dispose للـ node.\nبتعمل unfocus قبل ما تقفل الشاشة؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post123",
    "tag": "#123_tricky_job",
    "topic": "DART",
    "date": "الثلاثاء 23 مارس · 12:00 ظهرًا",
    "video": "videos/post123.mp4",
    "poster": "videos/post123.jpg",
    "caption": "#123_tricky_job\nبتكتب helper functions لنصوص كل مرة؟\nDART\nالـ extension في Dart بتضيف دوال وgetters على نوع موجود من غير ما تورث منه ولا تعدّله. توثيق Dart بيقول إن الـ extension بيتنادى عليه كأنه member عادي على النوع (dart.dev/language/extension-methods).\nالحل: extension على النوع اللي بتكرر عليه helpers، وسمّيها باسم واضح.\nعندك extensions في مشروعك؟\n#Neo #tricky_job #Dart #Flutter #Programming"
  },
  {
    "id": "post124",
    "tag": "#124_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 24 مارس · 12:00 ظهرًا",
    "video": "videos/post124.mp4",
    "poster": "videos/post124.jpg",
    "caption": "#124_tricky_job\nبتلف على ليستتين بنفس الـ index؟\nPYTHON\nzip بتجيب عنصر من كل iterable في نفس الدورة وبتوقف عند أقصر واحدة، فمفيش IndexError. توثيق Python بيوصف zip كدالة بترجع tuples لحد ما أقصر input يخلص (docs.python.org/3/library/functions.html#zip).\nالحل: for x, y in zip(a, b)، ولو الطولين مختلفين راجع انت عايز إيه.\nبتستخدم zip ولا range(len())؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post125",
    "tag": "#125_tricky_job",
    "topic": "SQL",
    "date": "الخميس 25 مارس · 12:00 ظهرًا",
    "video": "videos/post125.mp4",
    "poster": "videos/post125.jpg",
    "caption": "#125_tricky_job\nعمود فاضي في التقرير وانت مش عارف ليه؟\nSQL\nالـ NULL معناها قيمة غير موجودة، وأي عملية عليها بترجع NULL، فبتوصل للعرض فاضية. توثيق PostgreSQL بيشرح إن COALESCE بترجع أول وسيط مش NULL، وبتستخدم كقيمة بديلة (postgresql.org/docs/current/functions-conditional.html).\nالحل: COALESCE(col, بديل) في الـ query، أو تعامل مع الـ null في الكود.\nبتستخدم COALESCE في التقارير؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post126",
    "tag": "#126_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 26 مارس · 12:00 ظهرًا",
    "video": "videos/post126.mp4",
    "poster": "videos/post126.jpg",
    "caption": "#126_tricky_job\nالـ merge وقف والملف فيه علامات غريبة؟\nGIT\nلما Git يقف عند conflict بيسيب الملف فيه علامات بتفصل النسختين، والملف بيفضل غير صالح لحد ما تحله. توثيق Git بيقول إن الحل إنك تعدّل الملف، تعمل git add، وبعدين git commit لإكمال الـ merge (git-scm.com/docs/git-merge).\nالحل: افتح الملف، اختار النسخة الصح، امسح العلامات، git add، git commit.\nبتحل الـ conflicts بإيدك ولا بأداة؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post127",
    "tag": "#127_tricky_job",
    "topic": "CSS",
    "date": "السبت 27 مارس · 12:00 ظهرًا",
    "video": "videos/post127.mp4",
    "poster": "videos/post127.jpg",
    "caption": "#127_tricky_job\nالعناصر اتزنقت في سطر واحد؟\nCSS\nالـ flex-wrap قيمته الافتراضية nowrap، فالعناصر بتفضل في سطر واحد وبتتضغط بدل ما تنزل. MDN بيشرح إن wrap بتسمح للعناصر تنزل لسطر جديد لما مفيش مساحة (developer.mozilla.org/en-US/docs/Web/CSS/flex-wrap).\nالحل: flex-wrap: wrap مع gap، أو grid لو الصفوف منتظمة.\nبتنسى flex-wrap في الكروت؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post128",
    "tag": "#128_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأحد 28 مارس · 12:00 ظهرًا",
    "video": "videos/post128.mp4",
    "poster": "videos/post128.jpg",
    "caption": "#128_tricky_job\nفحص الزوجي طلع غلط لكل الأرقام؟\nBASIC PROGRAMMING\nعلامة % بترجّع باقي القسمة، فـ n % 2 بتساوي 0 للأرقام الزوجية و1 للفردية، أما n / 2 فبترجع الناتج نفسه. توثيق Python بيوصف % كعامل باقي القسمة في العمليات الحسابية (docs.python.org/3/reference/expressions.html).\nالحل: n % 2 == 0 للزوجي، و n % 2 != 0 للفردي.\nبتستخدم % ولا / في الفحص؟\n#Neo #tricky_job #Programming #Python #Beginners"
  },
  {
    "id": "post129",
    "tag": "#129_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 29 مارس · 12:00 ظهرًا",
    "video": "videos/post129.mp4",
    "poster": "videos/post129.jpg",
    "caption": "#129_tricky_job\nالسحب من فوق مش بيعمل refresh؟\nFLUTTER\nالـ RefreshIndicator بيسمع لسحب الـ scrollable اللي جواه، فلو الطفل Column مش بتعمل scroll مفيش سحب يتسمع. توثيق Flutter بيقول إنه لازم يكون جواه widget بتعمل scroll زي ListView (api.flutter.dev/flutter/material/RefreshIndicator-class.html).\nالحل: حط ListView أو SingleChildScrollView جوه الـ RefreshIndicator.\nبتحط RefreshIndicator على Column؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post130",
    "tag": "#130_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 30 مارس · 12:00 ظهرًا",
    "video": "videos/post130.mp4",
    "poster": "videos/post130.jpg",
    "caption": "#130_tricky_job\nبتكتب str() في كل print؟\nPYTHON\nالـ f-string بتحسب أي تعبير جوه الأقواس وتحطه في النص، فمش محتاج تجمع بـ + ولا تحوّل بـ str. توثيق Python بيوصف الـ formatted string literals كطريقة الكتابة بـ f قبل النص (docs.python.org/3/reference/lexical_analysis.html#f-strings).\nالحل: f\"...{var}...\" بدل الجمع بـ +، و :.2f لو محتاج تنسيق رقم.\nبتستخدم f-string ولا + في الطباعة؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post131",
    "tag": "#131_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 31 مارس · 12:00 ظهرًا",
    "video": "videos/post131.mp4",
    "poster": "videos/post131.jpg",
    "caption": "#131_tricky_job\nالصفحة التانية فيها صفوف من الأولى؟\nSQL\nالـ LIMIT و OFFSET بياخدوا من نتيجة الاستعلام زي ما هي، ومن غير ORDER BY مفيش ترتيب مضمون بين التنفيذين. توثيق PostgreSQL بيشرح إن الصفحات لازم يكون ليها ترتيب واضح عشان النتيجة تكون ثابتة (postgresql.org/docs/current/queries-limit.html).\nالحل: ORDER BY على عمود فريد أو زوّد id كـ tie-breaker مع الـ LIMIT.\nبتعمل ORDER BY قبل الـ paging؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post132",
    "tag": "#132_tricky_job",
    "topic": "GIT",
    "date": "الخميس 1 أبريل · 12:00 ظهرًا",
    "video": "videos/post132.mp4",
    "poster": "videos/post132.jpg",
    "caption": "#132_tricky_job\ngit branch -d بيرفض يحذف الفرع؟\nGIT\nالـ -d بتحذف الفرع بس لو الـ commits بتاعته موجودة في فرع تاني، وده حماية من ضياع شغل. توثيق Git بيقول إن -D بتحذف بالقوة، والـ -d بترفض لو الفرع مش مدموج (git-scm.com/docs/git-branch).\nالحل: شوف git branch --merged، ولو الشغل مدموج فعلاً استخدم -D عن قصد.\nبتحذف الفروع القديمة؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post133",
    "tag": "#133_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 2 أبريل · 12:00 ظهرًا",
    "video": "videos/post133.mp4",
    "poster": "videos/post133.jpg",
    "caption": "#133_tricky_job\nالأعمدة طلعت مش متساوية؟\nCSS\nالـ fr وحدة بتقسّم المساحة المتاحة بعد الـ gaps، فـ repeat(3, 1fr) بيدّي 3 أعمدة متساوية مهما كان المحتوى. MDN بيشرح إن fr بيتوزّع على المساحة الحرة في الـ grid container (developer.mozilla.org/en-US/docs/Web/CSS/grid-template-columns).\nالحل: display: grid مع grid-template-columns: repeat(3, 1fr) و gap.\nبتعمل الأعمدة بـ flex ولا grid؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post134",
    "tag": "#134_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 3 أبريل · 12:00 ظهرًا",
    "video": "videos/post134.mp4",
    "poster": "videos/post134.jpg",
    "caption": "#134_tricky_job\nرد الـ API كسر الصفحة؟\nJAVASCRIPT\nJSON.parse بترمي SyntaxError لو النص مش JSON صحيح، زي رد فاضي أو HTML من صفحة error. MDN بيوضّح إن الدالة بترمي استثناء عند الفشل ومش بترجع قيمة بديلة (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse).\nالحل: try/catch حوالين الـ parse، وافحص النص قبلها لو جاي من الشبكة.\nبتعمل try/catch حوالين JSON.parse؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post135",
    "tag": "#135_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأحد 4 أبريل · 12:00 ظهرًا",
    "video": "videos/post135.mp4",
    "poster": "videos/post135.jpg",
    "caption": "#135_tricky_job\nبتكتب if/else عشان تختار قيمة؟\nBASIC PROGRAMMING\nالتعبير الشرطي في Python بترجع قيمة واحدة من اتنين حسب الشرط، فبيستبدل if/else اللي بياخد قيمة بس. توثيق Python بيوصف الـ conditional expression بالشكل a if cond else b (docs.python.org/3/reference/expressions.html#conditional-expressions).\nالحل: استخدمه لما تختار قيمة، وسبه بعيد لو فيه منطق أكتر من سطر.\nبتستخدم التعبير الشرطي؟\n#Neo #tricky_job #Programming #Python #Beginners"
  },
  {
    "id": "post136",
    "tag": "#136_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 5 أبريل · 12:00 ظهرًا",
    "video": "videos/post136.mp4",
    "poster": "videos/post136.jpg",
    "caption": "#136_tricky_job\nالكيبورد بيغطي الـ TextField؟\nFLUTTER\nالـ Scaffold بيصغّر الـ body بمقدار لوحة المفاتيح عن طريق resizeToAvoidBottomInset، ولو قفلتها أو المحتوى مش بيعمل scroll الحقل بيتغطى. توثيق Flutter بيشرح إن الخاصية دي بتحدد إذا كان الـ body بيتصغّر مع الـ keyboard (api.flutter.dev/flutter/material/Scaffold/resizeToAvoidBottomInset.html).\nالحل: سيب resizeToAvoidBottomInset زي ما هي، وحط المحتوى في SingleChildScrollView.\nبتحط Form جوه SingleChildScrollView؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post137",
    "tag": "#137_tricky_job",
    "topic": "DART",
    "date": "الثلاثاء 6 أبريل · 12:00 ظهرًا",
    "video": "videos/post137.mp4",
    "poster": "videos/post137.jpg",
    "caption": "#137_tricky_job\nالشاشة بتاخد وقت طويل في التحميل؟\nDART\nالـ await جوه loop بيستنى كل Future قبل ما يبدأ اللي بعده، فالمجموع بيبقى مجموع الأوقات. توثيق Dart بيقول إن Future.wait بتستنى مجموعة Futures كلها مع بعض وبترجع نتايجهم بالترتيب (api.dart.dev/stable/dart-core/Future/wait.html).\nالحل: Future.wait على الطلبات المستقلة، وسبه loop لو كل واحدة محتاجة نتيجة اللي قبلها.\nعندك await جوه loop؟\n#Neo #tricky_job #Dart #Flutter #Performance"
  },
  {
    "id": "post138",
    "tag": "#138_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 7 أبريل · 12:00 ظهرًا",
    "video": "videos/post138.mp4",
    "poster": "videos/post138.jpg",
    "caption": "#138_tricky_job\nعمود فيه نفس القيمة متكررة كل صف؟\nSQL\nDISTINCT بتشيل الصفوف المتكررة من النتيجة، فبترجع قيمة واحدة لكل تركيبة مختلفة. توثيق PostgreSQL بيوضح إن DISTINCT ON و DISTINCT بيشتغلوا على الصفوف الناتجة بعد الـ SELECT (postgresql.org/docs/current/sql-select.html).\nالحل: DISTINCT لما تحتاج قيم فريدة، و GROUP BY لو محتاج تجميع معاه.\nبتستخدم DISTINCT ولا GROUP BY؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post139",
    "tag": "#139_tricky_job",
    "topic": "GIT",
    "date": "الخميس 8 أبريل · 12:00 ظهرًا",
    "video": "videos/post139.mp4",
    "poster": "videos/post139.jpg",
    "caption": "#139_tricky_job\ngit push بيرفض ويطلب upstream؟\nGIT\nالفرع المحلي مش مربوط بفرع على الريموت، فـ git push مش عارف يدفع فين. توثيق Git بيقول إن -u أو --set-upstream بتربط الفرع المحلي بالبعيد مرة واحدة وبتخلي push و pull يعرفوا المسار (git-scm.com/docs/git-push).\nالحل: git push -u origin اسم-الفرع أول مرة، وبعدها git push لوحده.\nبتعمل -u أول مرة؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post140",
    "tag": "#140_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 9 أبريل · 12:00 ظهرًا",
    "video": "videos/post140.mp4",
    "poster": "videos/post140.jpg",
    "caption": "#140_tricky_job\nالعنصر طار لآخر الصفحة؟\nCSS\nالـ absolute بيتحسب بالنسبة لأقرب أب عنده position مش static، ولو مفيش أب كده بيرجع للصفحة كلها. MDN بيشرح إن العنصر المطلق بيتشال من الـ flow وبيتمركز على أقرب containing block متحدد (developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Positioning).\nالحل: position: relative على الأب، وبعدها top و left على العنصر.\nبتحط relative على الأب؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post141",
    "tag": "#141_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 10 أبريل · 12:00 ظهرًا",
    "video": "videos/post141.mp4",
    "poster": "videos/post141.jpg",
    "caption": "#141_tricky_job\nقراءة حقل جوه object بيكسر الصفحة؟\nJAVASCRIPT\nلو أي جزء في السلسلة null أو undefined، القراءة العادية بترمي TypeError. MDN بيوضّح إن ?. بترجع undefined بدل ما ترمي لما الجزء اللي قبلها يكون null أو undefined (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining).\nالحل: ?. على كل مستوى ممكن يكون null، و ?? للقيمة البديلة.\nبتستخدم ?. في القراءات المتداخلة؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post142",
    "tag": "#142_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 11 أبريل · 12:00 ظهرًا",
    "video": "videos/post142.mp4",
    "poster": "videos/post142.jpg",
    "caption": "#142_tricky_job\nالصورة طلعت مضغوطة؟\nFLUTTER\nلما تحدد عرض وارتفاع مش على نسبة الصورة الأصلية، الصورة بتتمدد. توثيق Flutter بيقول إن AspectRatio بتحاول تحافظ على نسبة معينة للطفل، و BoxFit.cover بيغطي المساحة من غير تشويه (api.flutter.dev/flutter/widgets/AspectRatio-class.html).\nالحل: AspectRatio مع BoxFit.cover، أو Image مع fit لو الأب متحدد.\nبتحدد نسبة الصورة إزاي؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post143",
    "tag": "#143_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 12 أبريل · 12:00 ظهرًا",
    "video": "videos/post143.mp4",
    "poster": "videos/post143.jpg",
    "caption": "#143_tricky_job\nبتلف على ليستة عشان تعمل dict؟\nPYTHON\nالـ dict comprehension بتبني قاموس من iterable في تعبير واحد، والمفاتيح والقيم بتتحدد جوه الأقواس. توثيق Python بيشرح صيغة الـ comprehensions للقواميس والمجموعات (docs.python.org/3/tutorial/datastructures.html#dictionaries).\nالحل: {k: v for ...} بدل الـ loop، وخليها سطر واحد مقروء.\nبتستخدم dict comprehension؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post144",
    "tag": "#144_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الثلاثاء 13 أبريل · 12:00 ظهرًا",
    "video": "videos/post144.mp4",
    "poster": "videos/post144.jpg",
    "caption": "#144_tricky_job\nبتقارن بـ -1 في كل مكان؟\nJAVASCRIPT\nincludes بترجع true أو false لو القيمة موجودة، بدل ما تقارن ناتج indexOf بـ -1. MDN بيوصف Array.prototype.includes كفحص وجود بيرجع قيمة منطقية (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes).\nالحل: includes للفحص، و indexOf لما تحتاج المكان نفسه.\nبتستخدم includes ولا indexOf؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post145",
    "tag": "#145_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 14 أبريل · 12:00 ظهرًا",
    "video": "videos/post145.mp4",
    "poster": "videos/post145.jpg",
    "caption": "#145_tricky_job\nالـ INSERT بيرمي duplicate key؟\nSQL\nلو العمود عليه unique أو primary key، الإدخال التاني بيفشل. توثيق PostgreSQL بيشرح إن ON CONFLICT بتحدد إيه يحصل لما الصف موجود، وEXCLUDED بتشاور على القيم اللي كنت بتحاول تدخلها (postgresql.org/docs/current/sql-insert.html).\nالحل: ON CONFLICT (المفتاح) DO UPDATE SET ... بدل ما تعمل select بعدين insert.\nبتعمل upsert إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post146",
    "tag": "#146_tricky_job",
    "topic": "GIT",
    "date": "الخميس 15 أبريل · 12:00 ظهرًا",
    "video": "videos/post146.mp4",
    "poster": "videos/post146.jpg",
    "caption": "#146_tricky_job\nمش لاقي الـ commit اللي غيّر حاجة؟\nGIT\ngit log --grep بيدوّر في رسايل الـ commits، و -S بتدوّر في التغييرات نفسها لما نص معين اتضاف أو اتشال. توثيق Git بيوصف خيارات البحث دي في git log (git-scm.com/docs/git-log).\nالحل: --grep للرسالة، و -S للنص في الكود، وزوّد --oneline للقراءة.\nبتدور في الـ history إزاي؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post147",
    "tag": "#147_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 16 أبريل · 12:00 ظهرًا",
    "video": "videos/post147.mp4",
    "poster": "videos/post147.jpg",
    "caption": "#147_tricky_job\nالتأثير فضل ثابت بعد اللمس؟\nCSS\nشاشات اللمس مفيش فيها hover حقيقي، فالمتصفح بيفضل حاطط الحالة بعد اللمس. MDN بيشرح إن @media (hover: hover) بتتفعل على الأجهزة اللي عندها مؤشر حقيقي (developer.mozilla.org/en-US/docs/Web/CSS/@media/hover).\nالحل: لف أي hover في @media (hover: hover) و pointer: fine.\nبتلف الـ hover في media query؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post148",
    "tag": "#148_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 17 أبريل · 12:00 ظهرًا",
    "video": "videos/post148.mp4",
    "poster": "videos/post148.jpg",
    "caption": "#148_tricky_job\nالصورة بتطلع مكسورة عند المستخدم؟\nFLUTTER\nImage.network من غير errorBuilder بيرسم أيقونة مكسورة لو التحميل فشل، ومفيش طريقة للمستخدم يعيد المحاولة. توثيق Flutter بيقول إن errorBuilder بتتنادى لما الصورة تفشل وبتاخد الـ context والخطأ (api.flutter.dev/flutter/widgets/Image/errorBuilder.html).\nالحل: errorBuilder مع زرار إعادة محاولة، و loadingBuilder للانتظار.\nبتحدد errorBuilder لكل صورة من النت؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post149",
    "tag": "#149_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأحد 18 أبريل · 12:00 ظهرًا",
    "video": "videos/post149.mp4",
    "poster": "videos/post149.jpg",
    "caption": "#149_tricky_job\nالملف بيفضل مفتوح لما يحصل exception؟\nBASIC PROGRAMMING\nالكود اللي بعد الـ exception مش بيتنفّذ، فالتنضيف بيضيع. توثيق Python بيقول إن الـ finally بتتنفّذ دايمًا، سواء حصل استثناء أو لأ (docs.python.org/3/tutorial/errors.html#defining-clean-up-actions).\nالحل: حط التنضيف في finally، أو استخدم with اللي بيعملها لوحده.\nبتستخدم finally للتنضيف؟\n#Neo #tricky_job #Programming #Python #Beginners"
  },
  {
    "id": "post150",
    "tag": "#150_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 19 أبريل · 12:00 ظهرًا",
    "video": "videos/post150.mp4",
    "poster": "videos/post150.jpg",
    "caption": "#150_tricky_job\nالأرقام الكبيرة كسرت التصميم؟\nFLUTTER\nالنص بحجم خط ثابت مش بيتصغّر لو المساحة ضاقت، فبيطلع بره الأب. توثيق Flutter بيقول إن FittedBox بتغيّر حجم الطفل وتعمله scale عشان يملا المساحة المتاحة (api.flutter.dev/flutter/widgets/FittedBox-class.html).\nالحل: FittedBox مع BoxFit.scaleDown حوالين أي رقم أو نص متغير الطول.\nبتلف الأرقام في FittedBox؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post151",
    "tag": "#151_tricky_job",
    "topic": "SQL",
    "date": "الثلاثاء 20 أبريل · 12:00 ظهرًا",
    "video": "videos/post151.mp4",
    "poster": "videos/post151.jpg",
    "caption": "#151_tricky_job\nDELETE FROM بيروح في وقت طويل؟\nSQL\nDELETE بيمشي على الصفوف ويسجلها واحدة واحدة، فبيبقى بطيء على الجداول الكبيرة. توثيق PostgreSQL بيشرح إن TRUNCATE بتشيل كل صفوف الجدول بسرعة أكبر وبتاخد مساحة أقل في الـ log (postgresql.org/docs/current/sql-truncate.html).\nالحل: TRUNCATE للتفريغ الكامل، و DELETE لما تحتاج شرط أو rollback جزئي.\nبتفرّغ الجداول بـ إيه؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post152",
    "tag": "#152_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 21 أبريل · 12:00 ظهرًا",
    "video": "videos/post152.mp4",
    "poster": "videos/post152.jpg",
    "caption": "#152_tricky_job\nالحذف جوه الـ loop ساب عناصر؟\nPYTHON\nلما تحذف عنصر وانت بتلف على نفس الليستة، العناصر اللي بعده بتتزح مكانه والـ loop بتعدّيه. توثيق Python بيوصي باللف على نسخة لما تحتاج تعدّل الليستة (docs.python.org/3/tutorial/controlflow.html).\nالحل: لف على list(items) أو اعمل ليستة جديدة بالعناصر اللي عايزها.\nبتحذف عناصر جوه loop؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post153",
    "tag": "#153_tricky_job",
    "topic": "GIT",
    "date": "الخميس 22 أبريل · 12:00 ظهرًا",
    "video": "videos/post153.mp4",
    "poster": "videos/post153.jpg",
    "caption": "#153_tricky_job\nبتنقل بين الفروع عشان تشوف الفرق؟\nGIT\ngit diff بين فرعين بيوريك التغييرات من غير ما تعمل checkout، و --stat بيدّي ملخص أسماء الملفات وعدد السطور. توثيق Git بيشرح صيغة A..B لمقارنة فرعين أو commitين (git-scm.com/docs/git-diff).\nالحل: git diff --stat main..feature الأول، وبعدها diff عادي للملف اللي يهمك.\nبتقارن الفروع بـ diff؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post154",
    "tag": "#154_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 23 أبريل · 12:00 ظهرًا",
    "video": "videos/post154.mp4",
    "poster": "videos/post154.jpg",
    "caption": "#154_tricky_job\ntext-overflow: ellipsis مش بتعمل حاجة؟\nCSS\ntext-overflow لوحدها مش بتقطع حاجة، لأن النص بيلف لسطر جديد. MDN بيشرح إنها بتحتاج white-space: nowrap و overflow: hidden عشان تشتغل (developer.mozilla.org/en-US/docs/Web/CSS/text-overflow).\nالحل: white-space: nowrap مع overflow: hidden و text-overflow: ellipsis.\nجربت ellipsis وطلعت مش شغالة؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post155",
    "tag": "#155_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 24 أبريل · 12:00 ظهرًا",
    "video": "videos/post155.mp4",
    "poster": "videos/post155.jpg",
    "caption": "#155_tricky_job\nmap على نتيجة querySelectorAll بيرمي؟\nJAVASCRIPT\nquerySelectorAll بترجع NodeList، ودي فيها forEach بس مش كل دوال الـ Array زي map و filter. MDN بيشرح إن Array.from بتحوّل أي iterable لـ array حقيقي (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from).\nالحل: Array.from(els) أو [...els] قبل ما تستخدم map أو filter.\nبتعمل Array.from على الـ NodeList؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post156",
    "tag": "#156_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأحد 25 أبريل · 12:00 ظهرًا",
    "video": "videos/post156.mp4",
    "poster": "videos/post156.jpg",
    "caption": "#156_tricky_job\nالمستخدم كتب Admin والشرط رفض؟\nBASIC PROGRAMMING\nمقارنة النصوص في Python حساسة لحالة الحروف، فـ Admin و admin قيمتين مختلفتين. توثيق Python بيوصف lower() كدالة بترجع نسخة كل حروفها صغيرة، وده اللي بيستخدم قبل المقارنة (docs.python.org/3/library/stdtypes.html).\nالحل: name.strip().lower() قبل أي مقارنة نص جاي من المستخدم.\nبتعمل lower قبل المقارنة؟\n#Neo #tricky_job #Programming #Python #Beginners"
  },
  {
    "id": "post157",
    "tag": "#157_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 26 أبريل · 12:00 ظهرًا",
    "video": "videos/post157.mp4",
    "poster": "videos/post157.jpg",
    "caption": "#157_tricky_job\nبتعمل متغير عشان تعرف المستخدم اختار إيه؟\nFLUTTER\nshowDialog بترجع Future بقيمة اللي اتبعتت في Navigator.pop، فتقدر تستقبلها بـ await بدل متغير مشترك. توثيق Flutter بيقول إن الدالة بترجع Future بقيمة نوعها زي ما تحدد (api.flutter.dev/flutter/material/showDialog.html).\nالحل: await showDialog<bool>(...) واستخدم النتيجة، وبعت القيمة من pop.\nبترجّع قيمة من الـ dialogs؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post158",
    "tag": "#158_tricky_job",
    "topic": "DART",
    "date": "الثلاثاء 27 أبريل · 12:00 ظهرًا",
    "video": "videos/post158.mp4",
    "poster": "videos/post158.jpg",
    "caption": "#158_tricky_job\nالـ ! وقّع التطبيق عند المستخدم؟\nDART\nالـ ! بتقول للـ compiler إن القيمة مش null، ولو طلعت null التطبيق بيرمي error وقت التشغيل. توثيق Dart بيشرح إن الـ null check operator بيستخدم لما تكون متأكد، وإن ?. و ?? بدايل آمنة (dart.dev/null-safety/understanding-null-safety).\nالحل: استخدم ?. مع ?? بدل !، وخلي ! للحالات اللي مستحيل تكون null.\nبتستخدم ! كتير في الكود؟\n#Neo #tricky_job #Dart #Flutter #Programming"
  },
  {
    "id": "post159",
    "tag": "#159_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 28 أبريل · 12:00 ظهرًا",
    "video": "videos/post159.mp4",
    "poster": "videos/post159.jpg",
    "caption": "#159_tricky_job\nالتقريب طلع مش اللي متوقع؟\nPYTHON\nround بتحوّل للزوجي عند التعادل بالظبط، فـ 2.5 بتبقى 2 و3.5 بتبقى 4، وده تقريب البنوك مش التقريب لأعلى. توثيق Python بيشرح إن round بترجع أقرب عدد صحيح وبتختار الزوجي في حالة التعادل (docs.python.org/3/library/functions.html#round).\nالحل: لو محتاج تقريب مالي استخدم Decimal و quantize بـ ROUND_HALF_UP.\nاعتمدت على round في حسابات؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post160",
    "tag": "#160_tricky_job",
    "topic": "SQL",
    "date": "الخميس 29 أبريل · 12:00 ظهرًا",
    "video": "videos/post160.mp4",
    "poster": "videos/post160.jpg",
    "caption": "#160_tricky_job\nالمتوسط طالع مش منطقي؟\nSQL\navg و sum و count(col) بتتجاهل الصفوف اللي القيمة فيها NULL، فالمقام بيبقى أصغر من عدد الصفوف. توثيق PostgreSQL بيقول إن دوال التجميع دي بتتخطى الـ NULL إلا لو حددت غير كده (postgresql.org/docs/current/functions-aggregate.html).\nالحل: حدد انت عايز الـ NULL تتحسب إزاي، واستخدم COALESCE أو count(*) للمقام.\nبتحسب المتوسط على عمود فيه NULL؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post161",
    "tag": "#161_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 30 أبريل · 12:00 ظهرًا",
    "video": "videos/post161.mp4",
    "poster": "videos/post161.jpg",
    "caption": "#161_tricky_job\nنقلت تعديل من فرع لفرع بإيدك؟\nGIT\ncherry-pick بياخد التغييرات اللي في commit معين ويعملها commit جديد على الفرع الحالي. توثيق Git بيقول إن الأمر بيطبق التغييرات اللي عملها الـ commit المحدد على الفرع الحالي (git-scm.com/docs/git-cherry-pick).\nالحل: git cherry-pick <hash> بدل النسخ اليدوي، ولو فيه conflicts حلها زي الـ merge.\nبتستخدم cherry-pick؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post162",
    "tag": "#162_tricky_job",
    "topic": "CSS",
    "date": "السبت 1 مايو · 12:00 ظهرًا",
    "video": "videos/post162.mp4",
    "poster": "videos/post162.jpg",
    "caption": "#162_tricky_job\nشلت الـ outline من الـ inputs؟\nCSS\nالـ outline هو العلامة الوحيدة اللي بتوريك فين التركيز وانت بتستخدم الكيبورد، ولو شلتها من غير بديل المستخدم بيفقد مكانه. MDN بيشرح إن :focus-visible بتتفعل لما المتصفح يقرر إن التركيز محتاج يبان، زي التنقل بالكيبورد (developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible).\nالحل: استبدل outline: none بـ style واضح على :focus-visible.\nعندك outline: none في الكود؟\n#Neo #tricky_job #CSS #WebDev #Accessibility"
  },
  {
    "id": "post163",
    "tag": "#163_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأحد 2 مايو · 12:00 ظهرًا",
    "video": "videos/post163.mp4",
    "poster": "videos/post163.jpg",
    "caption": "#163_tricky_job\nبتستخدم == null عشان تمسك الاتنين؟\nJAVASCRIPT\nundefined معناها القيمة مش متحددة أصلاً، وnull معناها القيمة متحددة إنها فاضية. MDN بيوضّح الفرق وإن المقارنة الصارمة === بتفرّق بينهم (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null).\nالحل: === undefined و === null كل واحدة لوحدها، و ?? للقيمة البديلة.\nبتفرّق بين null و undefined؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post164",
    "tag": "#164_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 3 مايو · 12:00 ظهرًا",
    "video": "videos/post164.mp4",
    "poster": "videos/post164.jpg",
    "caption": "#164_tricky_job\nطلع error setState بعد ما قفلت الشاشة؟\nFLUTTER\nTimer.periodic بيفضل بينادي الـ callback بعد ما الشاشة تتقفل، فـ setState بتتنادى على State اتشالت. توثيق Dart بيقول إن cancel بتوقف الـ timer وتمنع أي نداءات تانية (api.dart.dev/stable/dart-core/Timer-class.html).\nالحل: احفظ الـ Timer واعمل cancel في dispose قبل super.dispose().\nبتعمل cancel للـ timers؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post165",
    "tag": "#165_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 4 مايو · 12:00 ظهرًا",
    "video": "videos/post165.mp4",
    "poster": "videos/post165.jpg",
    "caption": "#165_tricky_job\nبتفحص نص بشروط in متكررة؟\nPYTHON\nوحدة re بتدوّر على نمط في نص وتقدر تتأكد من الشكل كله بـ fullmatch. توثيق Python بيشرح الدوال الأساسية زي search و match و fullmatch (docs.python.org/3/library/re.html).\nالحل: re.fullmatch للنمط الكامل، و re.search للبحث في أي مكان.\nبتستخدم re ولا شروط in؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post166",
    "tag": "#166_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 5 مايو · 12:00 ظهرًا",
    "video": "videos/post166.mp4",
    "poster": "videos/post166.jpg",
    "caption": "#166_tricky_job\nنفس الاستعلام بقى بطيء لما البيانات كبرت؟\nSQL\nمن غير index على العمود اللي بتفلتر بيه، قاعدة البيانات بتقرا الجدول كله لكل استعلام. توثيق PostgreSQL بيشرح إن الـ index بيسمح بالوصول للصفوف المطلوبة من غير مسح كامل (postgresql.org/docs/current/indexes.html).\nالحل: اعمل index على أعمدة الـ WHERE والـ JOIN، وافحص الخطة بـ EXPLAIN.\nبتشوف EXPLAIN قبل ما تضيف index؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post167",
    "tag": "#167_tricky_job",
    "topic": "GIT",
    "date": "الخميس 6 مايو · 12:00 ظهرًا",
    "video": "videos/post167.mp4",
    "poster": "videos/post167.jpg",
    "caption": "#167_tricky_job\nبترجع لإصدار قديم إزاي؟\nGIT\nالـ tag بيدّي اسم ثابت لـ commit، فتقدر ترجع لإصدار معين بالاسم بدل ما تدوّر على hash. توثيق Git بيشرح إن -a بتعمل annotated tag مع رسالة، وإن الـ tags محتاجة push لوحدها (git-scm.com/docs/git-tag).\nالحل: git tag -a v1.2 -m 'release' عند كل إصدار، و git push --tags.\nبتعمل tags للإصدارات؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post168",
    "tag": "#168_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 7 مايو · 12:00 ظهرًا",
    "video": "videos/post168.mp4",
    "poster": "videos/post168.jpg",
    "caption": "#168_tricky_job\nالصفحة بتنطّ وانت بتحمّل الصور؟\nCSS\nمن غير ارتفاع محدد، الصورة بتاخد مساحة صفر لحد ما تحمّل وبعدها الصفحة بتنط. MDN بيشرح إن aspect-ratio بتحدد نسبة العرض للارتفاع فالمتصفح يحجز المكان مقدمًا (developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio).\nالحل: aspect-ratio على الصور أو الأب، مع object-fit: cover.\nبتحدد نسبة الصور في CSS؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post169",
    "tag": "#169_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 8 مايو · 12:00 ظهرًا",
    "video": "videos/post169.mp4",
    "poster": "videos/post169.jpg",
    "caption": "#169_tricky_job\nبتكتب const لكل حقل في الـ object؟\nJAVASCRIPT\nالـ destructuring بتطلّع قيم متعددة من object أو array في تعبير واحد، وتقدر تحدد قيمة افتراضية. MDN بيشرح صيغة التفكيك للـ objects والـ arrays (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment).\nالحل: const { a, b } = obj، و { a = 0 } لو محتاج default.\nبتستخدم destructuring؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post170",
    "tag": "#170_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأحد 9 مايو · 12:00 ظهرًا",
    "video": "videos/post170.mp4",
    "poster": "videos/post170.jpg",
    "caption": "#170_tricky_job\nالكود بيقول NameError ومش شايف ليه؟\nBASIC PROGRAMMING\nالـ NameError بتطلع لما الاسم مش متعرّف في المكان ده، وأشهر سبب حرف كبير أو صغير في اسم المتغير. توثيق Python بيوصف NameError كاستثناء بيتنهى لما الاسم مش موجود (docs.python.org/3/library/exceptions.html#NameError).\nالحل: اقرا الاسم في الرسالة وقارنه بسطر التعريف حرف بحرف.\nبتضيّع وقت في NameError؟\n#Neo #tricky_job #Programming #Python #Beginners"
  },
  {
    "id": "post171",
    "tag": "#171_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 10 مايو · 12:00 ظهرًا",
    "video": "videos/post171.mp4",
    "poster": "videos/post171.jpg",
    "caption": "#171_tricky_job\nالألوان بتتغير من غير انتقال؟\nFLUTTER\nالـ Container بيرسم القيمة الجديدة على طول، فالتغيير بيبان كقفزة. توثيق Flutter بيقول إن AnimatedContainer بيعمل animation بين القيم القديمة والجديدة على مدة تحددها (api.flutter.dev/flutter/widgets/AnimatedContainer-class.html).\nالحل: بدّل Container بـ AnimatedContainer وزوّد duration.\nبتستخدم النسخ المتحركة ولا Container عادي؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post172",
    "tag": "#172_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 11 مايو · 12:00 ظهرًا",
    "video": "videos/post172.mp4",
    "poster": "videos/post172.jpg",
    "caption": "#172_tricky_job\nبتدوّر على الـ commit اللي كسر حاجة؟\nGIT\ngit bisect بيعمل بحث ثنائي بين commit سليم وcommit فيه المشكلة، وكل خطوة بتقول good أو bad. توثيق Git بيشرح إن bisect بيختار الـ commit في النص ويضيّق المدى لحد ما يحدد أول commit سبب المشكلة (git-scm.com/docs/git-bisect).\nالحل: git bisect start ثم bad ثم good على إصدار سليم، وبعدها reset.\nجربت bisect قبل كده؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post173",
    "tag": "#173_tricky_job",
    "topic": "CSS",
    "date": "الأربعاء 12 مايو · 12:00 ظهرًا",
    "video": "videos/post173.mp4",
    "poster": "videos/post173.jpg",
    "caption": "#173_tricky_job\nالمستخدم كبّر الخط والتطبيق ما اتغيّرش؟\nCSS\nالـ px ثابت ومش بيتأثر بإعدادات المتصفح، أما rem فمربوطة بحجم خط الـ root اللي المستخدم يقدر يغيّره. MDN بيشرح وحدات الطول وإن rem بتتحسب من حجم خط العنصر الجذري (developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/Values_and_units).\nالحل: استخدم rem للنصوص والمسافات، وسب px للحدود والظلال.\nبتكتب النصوص بـ rem ولا px؟\n#Neo #tricky_job #CSS #WebDev #Accessibility"
  },
  {
    "id": "post174",
    "tag": "#174_tricky_job",
    "topic": "DART",
    "date": "الخميس 13 مايو · 12:00 ظهرًا",
    "video": "videos/post174.mp4",
    "poster": "videos/post174.jpg",
    "caption": "#174_tricky_job\nبتكتب اسم الكائن في كل سطر إعداد؟\nDART\nالـ cascade operator (..) بتنادي أعضاء على نفس الكائن وبترجّع الكائن نفسه، فتقدر تجهّزه في تعبير واحد. توثيق Dart بيوصف الـ cascades كطريقة لتنفيذ تسلسل عمليات على نفس الكائن (dart.dev/language/operators).\nالحل: استخدم .. لإعداد كائن جديد، وخلي المتغير مرة واحدة.\nبتستخدم cascades؟\n#Neo #tricky_job #Dart #Flutter #Programming"
  },
  {
    "id": "post175",
    "tag": "#175_tricky_job",
    "topic": "PYTHON",
    "date": "الجمعة 14 مايو · 12:00 ظهرًا",
    "video": "videos/post175.mp4",
    "poster": "videos/post175.jpg",
    "caption": "#175_tricky_job\nالمستخدم كتب yes والشرط رفض؟\nPYTHON\nأي مسافة أو سطر جديد في أول أو آخر النص بيخلي المقارنة تفشل، لأن النص مش متساوي حرف بحرف. توثيق Python بيوصف strip كدالة بترجع نسخة من النص من غير المسافات في الطرفين (docs.python.org/3/library/stdtypes.html).\nالحل: input().strip() لكل نص من المستخدم، و casefold() لو المقارنة مش حساسة.\nبتعمل strip على الـ input؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post176",
    "tag": "#176_tricky_job",
    "topic": "SQL",
    "date": "السبت 15 مايو · 12:00 ظهرًا",
    "video": "videos/post176.mp4",
    "poster": "videos/post176.jpg",
    "caption": "#176_tricky_job\nبتعمل تصنيف الصفوف في كود التطبيق؟\nSQL\nCASE WHEN بترجّع قيمة حسب شرط، فبتقدر تعمل عمود مصنّف وتجمّع عليه في نفس الاستعلام. توثيق PostgreSQL بيشرح صيغة CASE داخل تعبيرات الـ SELECT (postgresql.org/docs/current/functions-conditional.html).\nالحل: CASE WHEN ... END AS الاسم، و GROUP BY على نفس التعبير لو محتاج.\nبتستخدم CASE WHEN؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post177",
    "tag": "#177_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأحد 16 مايو · 12:00 ظهرًا",
    "video": "videos/post177.mp4",
    "poster": "videos/post177.jpg",
    "caption": "#177_tricky_job\nالـ loop طلعت مفاتيح مش بتاعتك؟\nJAVASCRIPT\nfor...in بتمر على كل الخصائص الموروثة القابلة للتعداد كمان، فممكن تطلع مفاتيح من الـ prototype. MDN بيشرح إن Object.entries بترجع أزواج [key, value] للخصائص الخاصة بالكائن (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries).\nالحل: Object.entries مع for...of، أو Object.keys لو محتاج المفاتيح بس.\nبتلف على الـ objects بـ إيه؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post178",
    "tag": "#178_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 17 مايو · 12:00 ظهرًا",
    "video": "videos/post178.mp4",
    "poster": "videos/post178.jpg",
    "caption": "#178_tricky_job\nعايز الصورة تطير للشاشة التانية؟\nFLUTTER\nالـ Hero بيعمل animation للعنصر اللي ليه نفس الـ tag بين الشاشتين وقت الـ push. توثيق Flutter بيشرح إن العنصر بيتحرك من مكانه في الشاشة الأولى لمكانه في التانية (api.flutter.dev/flutter/widgets/Hero-class.html).\nالحل: Hero بنفس الـ tag على العنصر في الشاشتين، وخلي الـ tag فريد.\nبتستخدم Hero في التنقل؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post179",
    "tag": "#179_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 18 مايو · 12:00 ظهرًا",
    "video": "videos/post179.mp4",
    "poster": "videos/post179.jpg",
    "caption": "#179_tricky_job\nالترتيب طلع غلط مع إن التواريخ شكلها صح؟\nPYTHON\nمقارنة النصوص بتحصل حرف بحرف، فـ 2027-10 بتيجي قبل 2027-9 لأن 1 أصغر من 9. توثيق Python بيوفر date.fromisoformat لتحويل نص ISO لتاريخ قابل للمقارنة (docs.python.org/3/library/datetime.html).\nالحل: حوّل بـ date.fromisoformat أو datetime.strptime قبل أي مقارنة.\nبتقارن تواريخ كـ strings؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post180",
    "tag": "#180_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 19 مايو · 12:00 ظهرًا",
    "video": "videos/post180.mp4",
    "poster": "videos/post180.jpg",
    "caption": "#180_tricky_job\nبتكتب ليستة IDs بإيدك في الـ query؟\nSQL\nالـ subquery بتتنفّذ جوه استعلام تاني وبتغذّي الشرط بنتيجتها، فمش محتاج تحدّث الليستة يدوي. توثيق PostgreSQL بيشرح صيغة الاستعلامات الفرعية في WHERE و IN (postgresql.org/docs/current/functions-subquery.html).\nالحل: IN (SELECT ...) بدل الليستة الثابتة، و EXISTS لو محتاج فحص وجود.\nبتستخدم subqueries؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post181",
    "tag": "#181_tricky_job",
    "topic": "GIT",
    "date": "الخميس 20 مايو · 12:00 ظهرًا",
    "video": "videos/post181.mp4",
    "poster": "videos/post181.jpg",
    "caption": "#181_tricky_job\nمحتاج تعرف سطر معين جاي من إمتى؟\nGIT\ngit blame بيعرض لكل سطر الـ commit والكاتب اللي جابه، فتقدر ترجع للسياق. توثيق Git بيوصف blame كأداة بتوضّح آخر تعديل على كل سطر ومين عمله (git-scm.com/docs/git-blame).\nالحل: git blame على الملف، وبعدها git show على الـ commit.\nبتستخدم blame ولا بتسأل الفريق؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post182",
    "tag": "#182_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 21 مايو · 12:00 ظهرًا",
    "video": "videos/post182.mp4",
    "poster": "videos/post182.jpg",
    "caption": "#182_tricky_job\nبتحسب place-items بالأرقام كل مرة؟\nCSS\ngrid-template-areas بترسم شكل الصفحة بالاسم، وكل عنصر بياخد مكانه بـ grid-area. MDN بيشرح إن المناطق بتتحدد بنصوص في الشبكة وبتتكرر بأسماء. (developer.mozilla.org/en-US/docs/Web/CSS/grid-template-areas)\nالحل: areas للتقسيمات الكبيرة، و line numbers للتفاصيل الصغيرة.\nبتستخدم grid areas؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post183",
    "tag": "#183_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 22 مايو · 12:00 ظهرًا",
    "video": "videos/post183.mp4",
    "poster": "videos/post183.jpg",
    "caption": "#183_tricky_job\nعدّلت نسخة والليستة الأصلية اتغيرت؟\nJAVASCRIPT\nالـ assignment بينسخ المرجع مش المحتوى، فأي تعديل على copy بيأثر على items. MDN بيشرح إن الـ spread بيعمل نسخة سطحية جديدة من الـ array (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax).\nالحل: [...items] قبل أي تعديل، وافحص لو فيه objects جوه محتاجة نسخة أعمق.\nبتعمل spread قبل التعديل؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post184",
    "tag": "#184_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأحد 23 مايو · 12:00 ظهرًا",
    "video": "videos/post184.mp4",
    "poster": "videos/post184.jpg",
    "caption": "#184_tricky_job\nحطيت = جوه الشرط؟\nBASIC PROGRAMMING\nعلامة = بتعيّن قيمة، و == بتقارن، وخلطهم جوه الشرط بيدي نتيجة مش اللي انت قاصدها. توثيق Python بيشرح إن الـ assignment مش تعبير فمينفعش جوه if (docs.python.org/3/reference/expressions.html).\nالحل: == أو === للمقارنة، و = للتعيين بس.\nوقعت في = جوه if قبل كده؟\n#Neo #tricky_job #Programming #Python #Beginners"
  },
  {
    "id": "post185",
    "tag": "#185_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 24 مايو · 12:00 ظهرًا",
    "video": "videos/post185.mp4",
    "poster": "videos/post185.jpg",
    "caption": "#185_tricky_job\nعايز الهيدر يتصغّر مع الـ scroll؟\nFLUTTER\nالـ AppBar العادي مش بيتصغّر مع التمرير لأنه مش جزء من الـ scroll، أما SliverAppBar فبيتحرك جوه الـ CustomScrollView. توثيق Flutter بيشرح إن SliverAppBar بتتحط في slivers وبتتصغّر مع التمرير (api.flutter.dev/flutter/material/SliverAppBar-class.html).\nالحل: CustomScrollView مع SliverAppBar، و pinned: true لو محتاجها تفضل ظاهرة.\nبتستخدم SliverAppBar؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post186",
    "tag": "#186_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 25 مايو · 12:00 ظهرًا",
    "video": "videos/post186.mp4",
    "poster": "videos/post186.jpg",
    "caption": "#186_tricky_job\nعايز ترتيب بأكتر من حقل؟\nPYTHON\nالـ key دالة بتتنادى على كل عنصر وبترجع القيمة اللي الترتيب بيحصل عليها، ولو رجّعت tuple الترتيب بيمشي على عناصرها بالترتيب. توثيق Python بيشرح الـ key functions وقاعدة الترتيب (docs.python.org/3/howto/sorting.html#key-functions).\nالحل: key=lambda x: (-x.score, x.name) للترتيب المركب، وسالبة للعكس.\nبتستخدم key في الترتيب؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post187",
    "tag": "#187_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 26 مايو · 12:00 ظهرًا",
    "video": "videos/post187.mp4",
    "poster": "videos/post187.jpg",
    "caption": "#187_tricky_job\nعدد الصفوف بعد الـ UNION أقل من المتوقع؟\nSQL\nالـ UNION بيعمل distinct على النتيجة كلها، فالصفوف المتطابقة بتظهر مرة واحدة، أما UNION ALL فبيمرر كل الصفوف. توثيق PostgreSQL بيشرح الفرق بين الاتنين (postgresql.org/docs/current/queries-union.html).\nالحل: UNION ALL لما تكون متأكد إن مفيش تكرار أو انت عايزه، و UNION لما تحتاج قيم فريدة.\nبتكتب UNION ولا UNION ALL؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post188",
    "tag": "#188_tricky_job",
    "topic": "GIT",
    "date": "الخميس 27 مايو · 12:00 ظهرًا",
    "video": "videos/post188.mp4",
    "poster": "videos/post188.jpg",
    "caption": "#188_tricky_job\nعملت reset ومحتاج ترجع؟\nGIT\nالـ reflog بيسجل كل حركة للـ HEAD، فحتى الـ commits اللي خرجت من الـ log ليها أثر تقدر ترجع بيه. توثيق Git بيوصف reflog كسجل للحركات السابقة للـ refs (git-scm.com/docs/git-reflog).\nالحل: git reflog بعدين reset --hard على الـ hash اللي قبل الغلطة.\nجربت ترجع بـ reflog؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post189",
    "tag": "#189_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 28 مايو · 12:00 ظهرًا",
    "video": "videos/post189.mp4",
    "poster": "videos/post189.jpg",
    "caption": "#189_tricky_job\nflex: 1 ضيّق المحتوى؟\nCSS\nالاختصار flex: 1 معناه grow 1 و shrink 1 و basis 0%، فالعنصر بيبدأ من غير عرض ويوزّع المساحة. MDN بيشرح إن flex-basis بتحدد الحجم الابتدائي قبل التوزيع (developer.mozilla.org/en-US/docs/Web/CSS/flex-basis).\nالحل: لو محتاج المحتوى يحدد البداية استخدم flex: 1 1 auto أو حدد flex-basis.\nبتعرف flex: 1 بتعمل إيه بالظبط؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post190",
    "tag": "#190_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 29 مايو · 12:00 ظهرًا",
    "video": "videos/post190.mp4",
    "poster": "videos/post190.jpg",
    "caption": "#190_tricky_job\nحطيت borderRadius على الصورة ومفيش حاجة؟\nFLUTTER\nالـ Image مش بتقرا borderRadius، فلو حطيتها على الـ Container الحواف بتفضل مربعة. توثيق Flutter بيقول إن ClipRRect بيقص الطفل على مستطيل بحواف دائرية (api.flutter.dev/flutter/widgets/ClipRRect-class.html).\nالحل: ClipRRect حوالين الصورة، أو decoration على Container مع clipBehavior.\nبتلف الصور في ClipRRect؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post191",
    "tag": "#191_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 30 مايو · 12:00 ظهرًا",
    "video": "videos/post191.mp4",
    "poster": "videos/post191.jpg",
    "caption": "#191_tricky_job\nبتقرا JSON من ملف بـ loads؟\nPYTHON\njson.loads بتاخد نص، أما json.load فبتقرا من ملف أو stream مباشرة. توثيق Python بيشرح الفرق بين الدالتين (docs.python.org/3/library/json.html).\nالحل: json.load مع with open، و loads للنص الجاي من الشبكة.\nبتستخدم load ولا loads؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post192",
    "tag": "#192_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الاثنين 31 مايو · 12:00 ظهرًا",
    "video": "videos/post192.mp4",
    "poster": "videos/post192.jpg",
    "caption": "#192_tricky_job\nحفظت object ورجع [object Object]؟\nJAVASCRIPT\nlocalStorage بتخزّن أزواج نصية، فأي object بيتحوّل لنص عام مش بياناتك. MDN بيشرح إن القيم بتتخزّن كنصوص وإن JSON.stringify و JSON.parse هما الطريقة لحفظ الكائنات (developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).\nالحل: JSON.stringify قبل setItem و JSON.parse بعد getItem، وافحص null.\nبتعمل stringify قبل الحفظ؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post193",
    "tag": "#193_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 1 يونيو · 12:00 ظهرًا",
    "video": "videos/post193.mp4",
    "poster": "videos/post193.jpg",
    "caption": "#193_tricky_job\nالـ pull عمل merge وانت مش مستعد؟\nGIT\ngit pull هو fetch متبوع بـ merge أو rebase على طول، فبيغيّر شغلك من غير ما تشوف اللي جاي. توثيق Git بيوصف pull كخطوتين مدموجتين (git-scm.com/docs/git-pull).\nالحل: git fetch الأول و راجع git log، وبعدها merge أو rebase.\nبتعمل fetch قبل الـ merge؟\n#Neo #tricky_job #Git #GitHub #DevOps"
  },
  {
    "id": "post194",
    "tag": "#194_tricky_job",
    "topic": "CSS",
    "date": "الأربعاء 2 يونيو · 12:00 ظهرًا",
    "video": "videos/post194.mp4",
    "poster": "videos/post194.jpg",
    "caption": "#194_tricky_job\nبتحدد المسافة بين السطور بـ px؟\nCSS\nline-height برقم من غير وحدة بيتضرب في حجم الخط، فبيكبر مع النص بدل ما يفضل ثابت. MDN بيشرح إن القيمة بلا وحدة بتتحسب من حجم خط العنصر (developer.mozilla.org/en-US/docs/Web/CSS/line-height).\nالحل: line-height: 1.5 أو 1.6 للنصوص الطويلة، وسب px للعناوين لو محتاج تحكم دقيق.\nبتستخدم line-height من غير وحدة؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post195",
    "tag": "#195_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الخميس 3 يونيو · 12:00 ظهرًا",
    "video": "videos/post195.mp4",
    "poster": "videos/post195.jpg",
    "caption": "#195_tricky_job\nالكود بقى جوه 4 مستويات if؟\nBASIC PROGRAMMING\nكل if جوه if بيزوّد مستوى تعشيش، والرجوع البدري بيحوّل الشروط لحراس في أول الدالة. توثيق Python بيشرح إن return بتخرج من الدالة على طول بالقيمة (docs.python.org/3/tutorial/controlflow.html#defining-functions).\nالحل: اعكس الشرط وارجع بدري، وخلي المسار الأساسي مش متعشّش.\nبتستخدم early return؟\n#Neo #tricky_job #Programming #Python #Beginners"
  },
  {
    "id": "post196",
    "tag": "#196_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 4 يونيو · 12:00 ظهرًا",
    "video": "videos/post196.mp4",
    "poster": "videos/post196.jpg",
    "caption": "#196_tricky_job\nالمستخدم عامل دارك مود والتطبيق أبيض؟\nFLUTTER\nMaterialApp بيستخدم theme واحد لو darkTheme مش متحدد، فإعداد النظام مش بيتأثر. توثيق Flutter بيشرح إن themeMode بتحدد إذا كان بيستخدم light أو dark أو إعداد النظام (api.flutter.dev/flutter/material/ThemeMode-class.html).\nالحل: حدد theme و darkTheme و themeMode: ThemeMode.system.\nعندك darkTheme في التطبيق؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post197",
    "tag": "#197_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 5 يونيو · 12:00 ظهرًا",
    "video": "videos/post197.mp4",
    "poster": "videos/post197.jpg",
    "caption": "#197_tricky_job\nبتاخد [0] من نتيجة filter؟\nJAVASCRIPT\nfilter بتمشي على كل العناصر وترجع ليستة، أما find فبترجع أول عنصر يطابق وتوقف. MDN بيشرح إن find بترجع أول قيمة مطابقة أو undefined (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find).\nالحل: find للعنصر الواحد، و filter لما تحتاج كل المطابقين.\nبتستخدم find ولا filter[0]؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post198",
    "tag": "#198_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 6 يونيو · 12:00 ظهرًا",
    "video": "videos/post198.mp4",
    "poster": "videos/post198.jpg",
    "caption": "#198_tricky_job\nنسخة مكتبة كسرت مشروع تاني؟\nPYTHON\nالتثبيت بدون بيئة بيحط المكتبات على مستوى النظام، فأي مشروع بيشوف نفس النسخ. توثيق Python بيشرح إن venv بتعمل بيئة معزولة فيها interpreter ومكتبات خاصة بالمشروع (docs.python.org/3/library/venv.html).\nالحل: python -m venv .venv لكل مشروع، وفعّلها قبل أي pip install.\nبتستخدم venv لكل مشروع؟\n#Neo #tricky_job #Python #LearnPython #Tooling"
  },
  {
    "id": "post199",
    "tag": "#199_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 7 يونيو · 12:00 ظهرًا",
    "video": "videos/post199.mp4",
    "poster": "videos/post199.jpg",
    "caption": "#199_tricky_job\nالليستة بتتقل وانت بتنزل؟\nFLUTTER\nListView اللي بياخد children بيبني كل العناصر مرة واحدة عند أول build، فقائمة طويلة بتدفع التكلفة كلها في أول فريم. التوثيق بيقول إن ListView.builder بيبني العناصر على الطلب وقت ما تتحاج (api.flutter.dev/flutter/widgets/ListView/ListView.builder.html).\nالحل: ListView.builder مع itemCount وitemBuilder بدل children.\nعندك ليستة طويلة في التطبيق؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post200",
    "tag": "#200_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 8 يونيو · 12:00 ظهرًا",
    "video": "videos/post200.mp4",
    "poster": "videos/post200.jpg",
    "caption": "#200_tricky_job\nالدالة بتفتكر نداءات قديمة؟\nPYTHON\nالقيمة الافتراضية بتتحسب مرة واحدة وقت تعريف الدالة، فلو كانت list أو dict بتفضل نفس الكائن بين كل النداءات. توثيق Python بيحذّر من ده وبيقول استخدم None وابني الجداد جوه الدالة (docs.python.org/3/tutorial/controlflow.html#default-argument-values).\nالحل: خلي الافتراضي None وابني الـ list جوه الدالة.\nشفت الـ bug ده قبل كده؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post201",
    "tag": "#201_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 9 يونيو · 12:00 ظهرًا",
    "video": "videos/post201.mp4",
    "poster": "videos/post201.jpg",
    "caption": "#201_tricky_job\nعايز ترتيب جوه كل قسم؟\nSQL\nلما تحط عمود مش في GROUP BY، الاستعلام بيرفضه لأن التجميع بيرجّع صف واحد لكل مجموعة. دوال الـ window بتحسب على مجموعة صفوف وترجّع صف لكل صف، زي ROW_NUMBER مع PARTITION BY (postgresql.org/docs/current/tutorial-window.html).\nالحل: ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) وبعدها فلتر على rn.\nبتستخدم window functions؟\n#Neo #tricky_job #SQL #Database #DataEngineering"
  },
  {
    "id": "post202",
    "tag": "#202_tricky_job",
    "topic": "GIT",
    "date": "الخميس 10 يونيو · 12:00 ظهرًا",
    "video": "videos/post202.mp4",
    "poster": "videos/post202.jpg",
    "caption": "#202_tricky_job\nضفت الملف للـ .gitignore وبيفضل يظهر؟\nGIT\ngitignore بيأثر على الملفات اللي git مش بيتابعها، فأي ملف اتضاف قبل كده بيفضل متتبَّع. توثيق git بيقول الملفات المتتبَّعة مش بتتأثر بقواعد الـ ignore (git-scm.com/docs/gitignore).\nالحل: git rm --cached للملف، وبعدها الـ .gitignore هيمشي عليه.\nحصلت معاك؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post203",
    "tag": "#203_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 11 يونيو · 12:00 ظهرًا",
    "video": "videos/post203.mp4",
    "poster": "videos/post203.jpg",
    "caption": "#203_tricky_job\nبتلف على العناصر تمسح المارجن؟\nCSS\nزمان كان لازم تحط margin على كل عنصر وتشيله من الأخير. CSS gap بقت شغالة في flex وgrid وبتحدد المسافة بين العناصر مباشرة (developer.mozilla.org/en-US/docs/Web/CSS/gap).\nالحل: gap على الأب بدل مارجن على كل ابن.\nلسه بتستخدم مارجن للفليكس؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post204",
    "tag": "#204_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 12 يونيو · 12:00 ظهرًا",
    "video": "videos/post204.mp4",
    "poster": "videos/post204.jpg",
    "caption": "#204_tricky_job\nالكود اللي بعد اللوب بيشتغل قبله؟\nJAVASCRIPT\nforEach بتنادي الدالة على كل عنصر وبترمي القيمة اللي بترجعها، فلو الدالة async الـ promise مش بيتمسك. MDN بتوضح إن forEach مش بتستنى الـ promises، والبديل for...of مع await (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach).\nالحل: for...of مع await، أو Promise.all لو مش محتاج الترتيب.\nوقعت في دي؟\n#Neo #tricky_job #JavaScript #AsyncJS #WebDev"
  },
  {
    "id": "post205",
    "tag": "#205_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 13 يونيو · 12:00 ظهرًا",
    "video": "videos/post205.mp4",
    "poster": "videos/post205.jpg",
    "caption": "#205_tricky_job\nليستة جوه Column وبتطلع خطأ؟\nFLUTTER\nالـ Column بترتّب الأبناء على ارتفاع غير محدود، والـ ListView عايزة ارتفاع معروف عشان تعرف تقيس. التوثيق بيقول Expanded بتدي الابن المساحة الباقية بعد الأبناء التانية (api.flutter.dev/flutter/widgets/Expanded-class.html).\nالحل: لف الـ ListView في Expanded أو حطها في SizedBox بارتفاع.\nطلعلك الـ error ده؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post206",
    "tag": "#206_tricky_job",
    "topic": "DART",
    "date": "الاثنين 14 يونيو · 12:00 ظهرًا",
    "video": "videos/post206.mp4",
    "poster": "videos/post206.jpg",
    "caption": "#206_tricky_job\nالفرق بين final وconst؟\nDART\nfinal بتتحدد مرة واحدة وقت التشغيل، وconst لازم تكون قيمتها معروفة وقت الكومبايل وبتتحسب مرة واحدة. توثيق Dart بيشرح الفرق ده (dart.dev/language/variables#final-and-const).\nالحل: const لكل قيمة معروفة سلفاً، وfinal للباقي.\nبتستخدم أنهي واحدة أكتر؟\n#Neo #tricky_job #Dart #Flutter #CleanCode"
  },
  {
    "id": "post207",
    "tag": "#207_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 15 يونيو · 12:00 ظهرًا",
    "video": "videos/post207.mp4",
    "poster": "videos/post207.jpg",
    "caption": "#207_tricky_job\nبتكتب لوب عشان تعرف فيه عنصر ولا لأ؟\nPYTHON\nany بترجع True أول عنصر يتحقق، وall بترجع False أول عنصر ما يتحققش، فالليستة الكبيرة مش بتتلف كلها. توثيق Python بيوصف الاثنين كـ short-circuit (docs.python.org/3/library/functions.html#any).\nالحل: any() أو all() مع generator expression بدل لوب ومتغير flag.\nهتستخدمها بعد كده؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post208",
    "tag": "#208_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 16 يونيو · 12:00 ظهرًا",
    "video": "videos/post208.mp4",
    "poster": "videos/post208.jpg",
    "caption": "#208_tricky_job\nالعنوان داخل تحت شريط الحالة؟\nFLUTTER\nالـ MediaQuery بتقول المساحات اللي النظام واخدها، والـ SafeArea بتستخدمها وتضيف padding حوالين الابن. التوثيق بيقول SafeArea بتلف المحتوى بعيد عن التداخلات زي الـ notch وشريط الحالة (api.flutter.dev/flutter/widgets/SafeArea-class.html).\nالحل: لف الـ body في SafeArea، أو استخدم MediaQuery.padding لو محتاج تحكم أدق.\nبتستخدم SafeArea في شاشتك؟\n#Neo #tricky_job #Flutter #MobileDev #UI"
  },
  {
    "id": "post209",
    "tag": "#209_tricky_job",
    "topic": "SQL",
    "date": "الخميس 17 يونيو · 12:00 ظهرًا",
    "video": "videos/post209.mp4",
    "poster": "videos/post209.jpg",
    "caption": "#209_tricky_job\nالصفوف الفاضية طالعة فوق؟\nSQL\nPostgres بتعتبر الـ NULL أكبر من أي قيمة، فالترتيب التنازلي بيحطها الأول. التوثيق بيقول NULLS FIRST هي الافتراضي في DESC وNULLS LAST في ASC، وتقدر تحددها بنفسك (postgresql.org/docs/current/queries-order.html).\nالحل: ORDER BY score DESC NULLS LAST.\nشفت الـ NULLs فوق قبل كده؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post210",
    "tag": "#210_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 18 يونيو · 12:00 ظهرًا",
    "video": "videos/post210.mp4",
    "poster": "videos/post210.jpg",
    "caption": "#210_tricky_job\nبتخلط بين checkout وrestore؟\nGIT\ngit checkout بتعمل أكتر من حاجة: تبديل برانش أو استرجاع ملف. git restore اتضافت عشان تسترجع الملفات بس، و--staged بتشيل من الـ staging من غير ما تلمس الشغل (git-scm.com/docs/git-restore).\nالحل: git restore للملفات، وgit restore --staged للـ staging، وسيب checkout للبرانشات.\nهتستخدم restore من دلوقتي؟\n#Neo #tricky_job #Git #DevTips #VersionControl"
  },
  {
    "id": "post211",
    "tag": "#211_tricky_job",
    "topic": "CSS",
    "date": "السبت 19 يونيو · 12:00 ظهرًا",
    "video": "videos/post211.mp4",
    "poster": "videos/post211.jpg",
    "caption": "#211_tricky_job\nاللون مش ظاهر والمتغير مش معرّف؟\nCSS\nلو الـ custom property مش معرّفة، var() بترجع القيمة الاحتياطية اللي بعد الكومّا، ولو مفيش احتياطية الخاصية بتبقى غير صالحة. MDN بتشرح الشكل ده (developer.mozilla.org/en-US/docs/Web/CSS/var).\nالحل: حط احتياطية في var()، وعرّف المتغيرات على :root.\nبتستخدم CSS variables؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post212",
    "tag": "#212_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 20 يونيو · 12:00 ظهرًا",
    "video": "videos/post212.mp4",
    "poster": "videos/post212.jpg",
    "caption": "#212_tricky_job\nعايز جزء من السطر بولد؟\nFLUTTER\nلو عايز أكتر من ستايل في نفس السطر، Text واحد مش بيكفي. RichText بتاخد TextSpan فيه children، وكل span بياخد ستايله، والنص بيلف كسطر واحد (api.flutter.dev/flutter/widgets/RichText-class.html).\nالحل: RichText مع TextSpan وchildren لكل جزء بستايله.\nبتعمل ده إزاي؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post213",
    "tag": "#213_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 21 يونيو · 12:00 ظهرًا",
    "video": "videos/post213.mp4",
    "poster": "videos/post213.jpg",
    "caption": "#213_tricky_job\nالشاشة بترجع تحمّل لوحدها؟\nFLUTTER\nلو عملت الـ Future جوه build، كل rebuild بيبني Future جديد والـ FutureBuilder بيبدأ من الأول. توثيق Flutter بيحذّر إن الـ future لازم يتعمل قبل build أو في initState (api.flutter.dev/flutter/widgets/FutureBuilder-class.html).\nالحل: خزّن الـ Future في initState وابعته للـ FutureBuilder.\nبتحط الـ future فين؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post214",
    "tag": "#214_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 22 يونيو · 12:00 ظهرًا",
    "video": "videos/post214.mp4",
    "poster": "videos/post214.jpg",
    "caption": "#214_tricky_job\nعدّلت النسخة والأصل اتغير؟\nPYTHON\nالإسناد بينسخ المرجع مش المحتوى، وcopy() بتعمل نسخة سطحية: العناصر جواها لسه نفس الكائنات. توثيق Python بيقول الفرق بين shallow وdeep copy (docs.python.org/3/library/copy.html).\nالحل: deepcopy للهياكل المتداخلة، وcopy لما تكون مسطّحة.\nمحتاج deep copy إمتى؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post215",
    "tag": "#215_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 23 يونيو · 12:00 ظهرًا",
    "video": "videos/post215.mp4",
    "poster": "videos/post215.jpg",
    "caption": "#215_tricky_job\nعايز تقرير شهري من جدول طلبات؟\nSQL\nالتجميع على created_at نفسه بيعمل مجموعة لكل قيمة مختلفة. توثيق PostgreSQL بيقول إن date_trunc بتقصّ الطابع الزمني لأول الشهر فالتجميع يبقى شهري (postgresql.org/docs/current/functions-datetime.html#FUNCTIONS-DATETIME-TRUNC).\nالحل: date_trunc('month', created_at) في SELECT وGROUP BY.\nبتعمل تقارير شهرية؟\n#Neo #tricky_job #SQL #PostgreSQL #DataEngineering"
  },
  {
    "id": "post216",
    "tag": "#216_tricky_job",
    "topic": "GIT",
    "date": "الخميس 24 يونيو · 12:00 ظهرًا",
    "video": "videos/post216.mp4",
    "poster": "videos/post216.jpg",
    "caption": "#216_tricky_job\nعندك commits كتير لنفس التغيير؟\nGIT\nالـ interactive rebase بيفتح لستة الـ commits وتقدر تحط squash جنب اللي بعده فيندمجوا في واحد. توثيق Git بيقول إن اللستة دي بتتحكم في الـ commits (git-scm.com/docs/git-rebase).\nالحل: git rebase -i HEAD~n وحدد squash قبل الـ push.\nبتنضف الـ commits قبل الـ push؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post217",
    "tag": "#217_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 25 يونيو · 12:00 ظهرًا",
    "video": "videos/post217.mp4",
    "poster": "videos/post217.jpg",
    "caption": "#217_tricky_job\nصورك بتطلع ممدودة؟\nCSS\nلما تحدد عرض وارتفاع ثابتين، الصورة بتتمط على المقاس. MDN بيشرح إن object-fit: cover بتخلي الصورة تملأ الصندوق وتقص الزيادة، وcontain بتخليها تظهر كاملة (developer.mozilla.org/en-US/docs/Web/CSS/object-fit).\nالحل: object-fit: cover مع ارتفاع ثابت، أو aspect-ratio بدل الارتفاع.\nبتستخدم object-fit؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post218",
    "tag": "#218_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 26 يونيو · 12:00 ظهرًا",
    "video": "videos/post218.mp4",
    "poster": "videos/post218.jpg",
    "caption": "#218_tricky_job\nالـ MediaQuery.of بتعمل rebuild كتير؟\nFLUTTER\nMediaQuery.of بتخلي الويدجت تعتمد على الـ InheritedWidget كله، فأي تغيير في الكيبورد أو الـ padding بيعمل rebuild. توثيق Flutter بيقول استخدم sizeOf أو paddingOf عشان تعتمد على حقل واحد (api.flutter.dev/flutter/widgets/MediaQuery/sizeOf.html).\nالحل: MediaQuery.sizeOf(context) بدل MediaQuery.of(context).size.\nبتستخدم أنهي واحدة؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post219",
    "tag": "#219_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأحد 27 يونيو · 12:00 ظهرًا",
    "video": "videos/post219.mp4",
    "poster": "videos/post219.jpg",
    "caption": "#219_tricky_job\nالـ sort بيرتّب الأرقام غلط؟\nJAVASCRIPT\nمن غير دالة مقارنة، sort بتحوّل العناصر لنصوص وبتقارنها بالترتيب الأبجدي، فـ 100 بتيجي قبل 9. MDN بيشرح إن لازم دالة مقارنة للأرقام (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort).\nالحل: sort((a, b) => a - b) للأرقام، ومقارنة على الحقل للأوبجكتس.\nوقعت في دي قبل كده؟\n#Neo #tricky_job #JavaScript #WebDev #CodingTips"
  },
  {
    "id": "post220",
    "tag": "#220_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الاثنين 28 يونيو · 12:00 ظهرًا",
    "video": "videos/post220.mp4",
    "poster": "videos/post220.jpg",
    "caption": "#220_tricky_job\nالمقارنة بترجع false والمفروض true؟\nBASIC PROGRAMMING\nالأرقام العشرية بتتخزن بصيغة ثنائية، و0.1 مش ممثلة بالظبط، فجمعها بيطلع فرق صغير جداً. توثيق Python بيقول إن المشكلة في التمثيل الثنائي (docs.python.org/3/tutorial/floatingpoint.html).\nالحل: قارن بفرق صغير (tolerance) بدل == على الأرقام العشرية.\nشفت الحالة دي؟\n#Neo #tricky_job #Programming #Basics #CodingTips"
  },
  {
    "id": "post221",
    "tag": "#221_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 29 يونيو · 12:00 ظهرًا",
    "video": "videos/post221.mp4",
    "poster": "videos/post221.jpg",
    "caption": "#221_tricky_job\nالفورم بتطلع overflow مع الكيبورد؟\nFLUTTER\nلما الكيبورد يفتح، المساحة بتقل والـ Column مبتعرفش تقصّر أبنائها. توثيق Flutter بيقول إن SingleChildScrollView بتدي المحتوى مساحة يتزحلق فيها بدل ما يفيض (api.flutter.dev/flutter/widgets/SingleChildScrollView-class.html).\nالحل: لف الـ Column في SingleChildScrollView، وسيب الـ Scaffold يتعامل مع الـ keyboard.\nبتلف الفورم في إيه؟\n#Neo #tricky_job #Flutter #MobileDev #UI"
  },
  {
    "id": "post222",
    "tag": "#222_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 30 يونيو · 12:00 ظهرًا",
    "video": "videos/post222.mp4",
    "poster": "videos/post222.jpg",
    "caption": "#222_tricky_job\nبتعدّ تكرارات بكود طويل؟\nPYTHON\nCounter نوع dict بيعدّ العناصر لوحده، وmost_common بيرجّع الأكثر تكراراً مرتب. توثيق Python بيقول إن Counter بيعدّ وmost_common بيرتّب (docs.python.org/3/library/collections.html#collections.Counter).\nالحل: Counter(words) وmost_common(n) بدل اللوب.\nبتستخدم Counter؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post223",
    "tag": "#223_tricky_job",
    "topic": "SQL",
    "date": "الخميس 1 يوليو · 12:00 ظهرًا",
    "video": "videos/post223.mp4",
    "poster": "videos/post223.jpg",
    "caption": "#223_tricky_job\nبتكرر نفس الـ subquery؟\nSQL\nلما تحتاج نفس النتيجة مرتين، الـ CTE بتعرّفها مرة وتستخدم اسمها. توثيق PostgreSQL بيقول إن الـ WITH بتسمح بتقسيم الاستعلام لأجزاء مسماة (postgresql.org/docs/current/queries-with.html).\nالحل: WITH name AS (...) واستخدم الاسم في الـ JOIN.\nبتستخدم CTEs؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post224",
    "tag": "#224_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 2 يوليو · 12:00 ظهرًا",
    "video": "videos/post224.mp4",
    "poster": "videos/post224.jpg",
    "caption": "#224_tricky_job\nبتستخدم switch ولا checkout؟\nGIT\ngit switch اتعملت عشان تبدّل البرانشات بس، و-c بتعمل برانش جديد وتدخل عليه، فمش هتلمس ملفاتك بالغلط. توثيق Git بيقول إن switch مخصصة للبرانشات (git-scm.com/docs/git-switch).\nالحل: git switch للبرانشات وgit switch -c للجديد، وgit restore للملفات.\nهتجرب switch؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post225",
    "tag": "#225_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 3 يوليو · 12:00 ظهرًا",
    "video": "videos/post225.mp4",
    "poster": "videos/post225.jpg",
    "caption": "#225_tricky_job\nالـ Expanded بيكبّر العنصر زيادة؟\nFLUTTER\nExpanded بتفرض على الابن ياخد كل المساحة الباقية، وFlexible بتديه حد أقصى بس. توثيق Flutter بيقول إن Flexible بتخلي الابن أصغر من أو يساوي المساحة المتاحة (api.flutter.dev/flutter/widgets/Flexible-class.html).\nالحل: Flexible لو عايز حجم طبيعي، وExpanded لو عايز يملأ الباقي.\nبتستخدم أنهي واحدة؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post226",
    "tag": "#226_tricky_job",
    "topic": "CSS",
    "date": "الأحد 4 يوليو · 12:00 ظهرًا",
    "video": "videos/post226.mp4",
    "poster": "videos/post226.jpg",
    "caption": "#226_tricky_job\nالسكشن أطول من الشاشة في الموبايل؟\nCSS\nوحدة vh بتتحسب من أكبر ارتفاع للـ viewport، فشريط المتصفح في الموبايل بيخلي القسم أطول من الشاشة. MDN بيشرح إن dvh بتتبع الارتفاع الظاهر فعلاً (developer.mozilla.org/en-US/docs/Web/CSS/length#dynamic_viewport_units).\nالحل: min-height: 100vh كـ fallback وبعدها 100dvh.\nبتستخدم dvh؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post227",
    "tag": "#227_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 5 يوليو · 12:00 ظهرًا",
    "video": "videos/post227.mp4",
    "poster": "videos/post227.jpg",
    "caption": "#227_tricky_job\nالشاشة بتعمل rebuild مع كل ضغطة؟\nFLUTTER\nلو القيمة اللي بتتغير صغيرة، setState بتعيد بناء الشاشة كلها. توثيق Flutter بيقول إن ValueListenableBuilder بيسمع على ValueNotifier ويعيد بناء الأبناء بس لما القيمة تتغير (api.flutter.dev/flutter/widgets/ValueListenableBuilder-class.html).\nالحل: ValueNotifier للقيمة وValueListenableBuilder حوالين الجزء اللي بيتغير.\nبتستخدم setState لكل حاجة؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post228",
    "tag": "#228_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 6 يوليو · 12:00 ظهرًا",
    "video": "videos/post228.mp4",
    "poster": "videos/post228.jpg",
    "caption": "#228_tricky_job\nبتبني مسار بـ +؟\nPYTHON\nجمع النصوص بيفترض فاصل واحد، وده بيختلف بين الأنظمة. توثيق Python بيقول إن Path بتتعامل مع المسارات حسب النظام وتدعم / للتجميع (docs.python.org/3/library/pathlib.html).\nالحل: Path(base) / name بدل جمع النصوص، واستخدم p.exists() وp.suffix.\nبتستخدم pathlib؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post229",
    "tag": "#229_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 7 يوليو · 12:00 ظهرًا",
    "video": "videos/post229.mp4",
    "poster": "videos/post229.jpg",
    "caption": "#229_tricky_job\nبتعمل INSERT وبعدها SELECT للـ id؟\nSQL\nلو جبت الـ id باستعلام تاني بعد الـ INSERT، ممكن تلاقي صف مختلف تحت الضغط. توثيق PostgreSQL بيقول RETURNING بترجّع الصفوف اللي اتأثرت في نفس الأمر (postgresql.org/docs/current/sql-insert.html).\nالحل: INSERT ... RETURNING id في نفس الأمر.\nبتستخدم RETURNING؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post230",
    "tag": "#230_tricky_job",
    "topic": "GIT",
    "date": "الخميس 8 يوليو · 12:00 ظهرًا",
    "video": "videos/post230.mp4",
    "poster": "videos/post230.jpg",
    "caption": "#230_tricky_job\nبتلاقي commit فيه حاجات ملهاش علاقة؟\nGIT\ngit add . بيضيف كل التعديلات، فالتغييرات المختلفة بتتجمع في commit واحد. توثيق Git بيقول add -p بيعرض كل جزء من التعديل ويسألك تضيفه ولا لأ (git-scm.com/docs/git-add).\nالحل: git add -p واختار الـ hunks اللي تخص التغيير.\nبتستخدم add -p؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post231",
    "tag": "#231_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 9 يوليو · 12:00 ظهرًا",
    "video": "videos/post231.mp4",
    "poster": "videos/post231.jpg",
    "caption": "#231_tricky_job\nبتمسح عنصر والتاني بيختفي؟\nFLUTTER\nالـ Dismissible محتاجة key عشان Flutter يعرف العنصر بعد الحذف. توثيق Flutter بيقول الـ key لازم تكون فريدة ومستقرة لكل عنصر (api.flutter.dev/flutter/widgets/Dismissible-class.html).\nالحل: key: ValueKey(item.id) على كل عنصر في الليستة.\nبتحط keys في الليستات؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post232",
    "tag": "#232_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 10 يوليو · 12:00 ظهرًا",
    "video": "videos/post232.mp4",
    "poster": "videos/post232.jpg",
    "caption": "#232_tricky_job\nالصفر بيتحوّل لقيمة افتراضية؟\nJAVASCRIPT\nالـ || بترجع الطرف التاني لأي قيمة falsy زي 0 و''، وده غلط لو الصفر قيمة صحيحة. MDN بيشرح إن ?? بترجع الطرف التاني بس لو كانت null أو undefined (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing).\nالحل: استخدم ?? للقيم الافتراضية اللي ممكن تكون 0 أو ''.\nبتستخدم || ولا ??؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post233",
    "tag": "#233_tricky_job",
    "topic": "CSS",
    "date": "الأحد 11 يوليو · 12:00 ظهرًا",
    "video": "videos/post233.mp4",
    "poster": "videos/post233.jpg",
    "caption": "#233_tricky_job\nمحتاج تنسّق العنصر الأب حسب أولاده؟\nCSS\nزمان كان لازم تضيف كلاس من الجافاسكربت عشان توصل للأب. MDN بيشرح إن :has() بتختار عنصر لو جواه عنصر مطابق (developer.mozilla.org/en-US/docs/Web/CSS/:has).\nالحل: div:has(> img) بدل كلاس بتضيفه من JS.\nبتستخدم :has()؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post234",
    "tag": "#234_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الاثنين 12 يوليو · 12:00 ظهرًا",
    "video": "videos/post234.mp4",
    "poster": "videos/post234.jpg",
    "caption": "#234_tricky_job\nبيطلع IndexError في آخر لفة؟\nBASIC PROGRAMMING\nrange بتوقف قبل الحد الأخير، فزيادة واحد بتخلي آخر لفة تقرأ خارج الليستة. توثيق Python بيقول إن range(b) بتوقف عند b - 1 (docs.python.org/3/library/stdtypes.html#range).\nالحل: for x in a بدل الفهرس، أو range(len(a)) من غير زيادة.\nبتلف بالفهرس ولا بالعنصر؟\n#Neo #tricky_job #Programming #Basics #CodingTips"
  },
  {
    "id": "post235",
    "tag": "#235_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 13 يوليو · 12:00 ظهرًا",
    "video": "videos/post235.mp4",
    "poster": "videos/post235.jpg",
    "caption": "#235_tricky_job\nالتابلت بيعرض نفس عدد الأعمدة؟\nFLUTTER\nالـ MediaQuery بتقيس الشاشة كلها، والـ LayoutBuilder بيقيس المساحة اللي الويدجت واخداها. توثيق Flutter بيقول الـ builder بيتبني بالـ constraints المتاحة (api.flutter.dev/flutter/widgets/LayoutBuilder-class.html).\nالحل: LayoutBuilder وقرر عدد الأعمدة من maxWidth.\nبتعمل تصميم responsive إزاي؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post236",
    "tag": "#236_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 14 يوليو · 12:00 ظهرًا",
    "video": "videos/post236.mp4",
    "poster": "videos/post236.jpg",
    "caption": "#236_tricky_job\nالـ traceback بيخفي السبب الحقيقي؟\nPYTHON\nلما ترمي exception جديد جوه except، السبب الأصلي بيتشال من الرسالة. توثيق Python بيقول إن from بتربط الاستثناء الجديد بالسبب (docs.python.org/3/tutorial/errors.html#exception-chaining).\nالحل: raise ValueError('bad') from e جوه except.\nبترمي exceptions بنفسك؟\n#Neo #tricky_job #Python #LearnPython #Debugging"
  },
  {
    "id": "post237",
    "tag": "#237_tricky_job",
    "topic": "SQL",
    "date": "الخميس 15 يوليو · 12:00 ظهرًا",
    "video": "videos/post237.mp4",
    "poster": "videos/post237.jpg",
    "caption": "#237_tricky_job\nالاستعلام بطيء ومش عارف السبب؟\nSQL\nالتخمين بيضيّع وقت. توثيق PostgreSQL بيقول إن EXPLAIN ANALYZE بينفّذ الاستعلام وبيوريك الخطة والوقت الفعلي لكل خطوة (postgresql.org/docs/current/using-explain.html).\nالحل: EXPLAIN ANALYZE قبل أي تعديل، واقرا Seq Scan مقابل Index Scan.\nبتقرا خطط الاستعلام؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post238",
    "tag": "#238_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 16 يوليو · 12:00 ظهرًا",
    "video": "videos/post238.mp4",
    "poster": "videos/post238.jpg",
    "caption": "#238_tricky_job\nبرانشات متمسوحة لسه في اللستة؟\nGIT\ngit fetch بينزّل الجديد بس مش بيشيل المراجع اللي اتمسحت من السيرفر. توثيق Git بيقول إن --prune بتشيل الـ remote-tracking refs اللي مبقاش لها وجود (git-scm.com/docs/git-fetch).\nالحل: git fetch --prune، أو خليها الافتراضية في الإعدادات.\nبتستخدم --prune؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post239",
    "tag": "#239_tricky_job",
    "topic": "CSS",
    "date": "السبت 17 يوليو · 12:00 ظهرًا",
    "video": "videos/post239.mp4",
    "poster": "videos/post239.jpg",
    "caption": "#239_tricky_job\nالسكرول بيوقف في نص العنصر؟\nCSS\nالسكرول الأفقي بيفضل واقف في أي مكان. MDN بيشرح إن scroll-snap-type على الحاوية وscroll-snap-align على العنصر بيخلوا الوقفة على حدود العناصر (developer.mozilla.org/en-US/docs/Web/CSS/scroll-snap-type).\nالحل: scroll-snap-type على الحاوية وscroll-snap-align: start على الكروت.\nبتستخدم scroll snap؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post240",
    "tag": "#240_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 18 يوليو · 12:00 ظهرًا",
    "video": "videos/post240.mp4",
    "poster": "videos/post240.jpg",
    "caption": "#240_tricky_job\nالنص بيرجع فاضي بعد rebuild؟\nFLUTTER\nلو عملت TextEditingController جوه build، كل rebuild بيعمل واحد جديد والنص القديم بيروح. توثيق Flutter بيقول إن الكنترولر لازم يتعمل مرة ويتشال في dispose (api.flutter.dev/flutter/widgets/TextEditingController-class.html).\nالحل: خزّن الكنترولر في الـ State واعمل dispose في dispose().\nبتحط الكنترولر فين؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post241",
    "tag": "#241_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 19 يوليو · 12:00 ظهرًا",
    "video": "videos/post241.mp4",
    "poster": "videos/post241.jpg",
    "caption": "#241_tricky_job\nالصف بيعمل overflow لما العناصر تكتر؟\nFLUTTER\nالـ Row بتحط كل الأبناء في سطر واحد ومبتلفش. توثيق Flutter بيقول إن Wrap بتحط الأبناء واحد ورا التاني وبتنقل لسطر جديد لما المساحة تخلص (api.flutter.dev/flutter/widgets/Wrap-class.html).\nالحل: Wrap بدل Row مع spacing وrunSpacing.\nبتستخدم Wrap إمتى؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post242",
    "tag": "#242_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 20 يوليو · 12:00 ظهرًا",
    "video": "videos/post242.mp4",
    "poster": "videos/post242.jpg",
    "caption": "#242_tricky_job\nبرنامجك بياخد رام كتير مع الملفات الكبيرة؟\nPYTHON\nreadlines بتحمّل الملف كله في ليستة قبل ما تبدأ. توثيق Python بيقول إن الملف نفسه iterable وبيقرا سطر بسطر من غير ما يشيله كله (docs.python.org/3/tutorial/inputoutput.html#methods-of-file-objects).\nالحل: for line in f بدل readlines لما الملف كبير.\nبتقرا الملفات إزاي؟\n#Neo #tricky_job #Python #LearnPython #Performance"
  },
  {
    "id": "post243",
    "tag": "#243_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 21 يوليو · 12:00 ظهرًا",
    "video": "videos/post243.mp4",
    "poster": "videos/post243.jpg",
    "caption": "#243_tricky_job\nبتعمل استعلام لكل حالة؟\nSQL\nلو عايز عدّاد لكل حالة، الاستعلامات المتكررة بتقرا الجدول كذا مرة. توثيق PostgreSQL بيقول إن FILTER بتحدد أي صفوف تدخل في التجميع (postgresql.org/docs/current/sql-expressions.html#SYNTAX-AGGREGATES).\nالحل: COUNT(*) FILTER (WHERE status = 'paid') في نفس الاستعلام.\nبتستخدم FILTER؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post244",
    "tag": "#244_tricky_job",
    "topic": "GIT",
    "date": "الخميس 22 يوليو · 12:00 ظهرًا",
    "video": "videos/post244.mp4",
    "poster": "videos/post244.jpg",
    "caption": "#244_tricky_job\nمسحت commit وعايز ترجّع التعديلات؟\nGIT\nالـ reset بترجّع الـ HEAD لكن الـ mode بيحدد مصير التعديلات. توثيق Git بيقول إن --soft بتسيب التعديلات في الـ staging و--hard بتمسحها من الـ working tree (git-scm.com/docs/git-reset).\nالحل: reset --soft HEAD~1 لتعديل الـ commit، و--hard لما تكون متأكد.\nبتستخدم أنهي mode؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post245",
    "tag": "#245_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 23 يوليو · 12:00 ظهرًا",
    "video": "videos/post245.mp4",
    "poster": "videos/post245.jpg",
    "caption": "#245_tricky_job\nالأرقام في الجدول مش متراصة؟\nCSS\nبعض الخطوط بتدي كل رقم عرض مختلف عشان النص يبان أحسن. MDN بيشرح إن tabular-nums بتخلي كل الأرقام بنفس العرض (developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric).\nالحل: font-variant-numeric: tabular-nums على خلايا الأرقام.\nلاحظت الفرق ده؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post246",
    "tag": "#246_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 24 يوليو · 12:00 ظهرًا",
    "video": "videos/post246.mp4",
    "poster": "videos/post246.jpg",
    "caption": "#246_tricky_job\nبتضيف listener لكل عنصر في اللستة؟\nJAVASCRIPT\nلو ضفت listener لكل عنصر، كل عنصر جديد محتاج واحد وكل حذف محتاج تشيله. MDN بيشرح إن الحدث بيطلع للأب فتسمعه مرة واحدة وتعرف العنصر من target (developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events#event_delegation).\nالحل: listener واحد على الأب مع closest أو matches.\nبتستخدم event delegation؟\n#Neo #tricky_job #JavaScript #WebDev #Performance"
  },
  {
    "id": "post247",
    "tag": "#247_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأحد 25 يوليو · 12:00 ظهرًا",
    "video": "videos/post247.mp4",
    "poster": "videos/post247.jpg",
    "caption": "#247_tricky_job\nحقل رقمي بياخد قيم غريبة؟\nBASIC PROGRAMMING\nدوال التحويل بتفترض إن النص رقم صحيح، وأي حرف زيادة بيوقفها أو بيعدّي قيمة غلط. توثيق Python بيقول إن int بترمي ValueError لو النص مش رقم صحيح (docs.python.org/3/library/functions.html#int).\nالحل: اتأكد إن النص أرقام بس قبل int()، واعرض رسالة واضحة.\nبتتحقق قبل التحويل؟\n#Neo #tricky_job #Programming #Basics #CodingTips"
  },
  {
    "id": "post248",
    "tag": "#248_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 26 يوليو · 12:00 ظهرًا",
    "video": "videos/post248.mp4",
    "poster": "videos/post248.jpg",
    "caption": "#248_tricky_job\nالمحتوى بيتغير فجأة على الشاشة؟\nFLUTTER\nلما تبدّل ويدجت بويدجت تاني، Flutter بيشيل القديم ويحط الجديد على طول. توثيق Flutter بيقول إن AnimatedSwitcher بتعمل انتقال لما الابن يتغير (api.flutter.dev/flutter/widgets/AnimatedSwitcher-class.html).\nالحل: AnimatedSwitcher حوالين الابن اللي بيتغير مع duration.\nبتعمل انتقالات إزاي؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post249",
    "tag": "#249_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 27 يوليو · 12:00 ظهرًا",
    "video": "videos/post249.mp4",
    "poster": "videos/post249.jpg",
    "caption": "#249_tricky_job\nبتجمع نصوص بلوب؟\nPYTHON\nكل += على نص بيعمل نص جديد وينسخ القديم، فاللوب بيبقى بطيء مع القوايم الكبيرة. توثيق Python بيقول إن join بترجّع نص واحد من الليستة بفاصل بينهم (docs.python.org/3/library/stdtypes.html#str.join).\nالحل: ' '.join(words) بدل += في لوب.\nبتستخدم join؟\n#Neo #tricky_job #Python #LearnPython #Performance"
  },
  {
    "id": "post250",
    "tag": "#250_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 28 يوليو · 12:00 ظهرًا",
    "video": "videos/post250.mp4",
    "poster": "videos/post250.jpg",
    "caption": "#250_tricky_job\nالفلتر بـ IN بقى بطيء؟\nSQL\nالـ IN بتجمّع كل النتائج من الاستعلام الداخلي الأول. توثيق PostgreSQL بيقول إن EXISTS بتوقف أول ما تلاقي صف مطابق (postgresql.org/docs/current/functions-subquery.html#FUNCTIONS-SUBQUERY-EXISTS).\nالحل: EXISTS مع شرط الربط بدل IN على ليستة كبيرة.\nبتستخدم EXISTS؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post251",
    "tag": "#251_tricky_job",
    "topic": "GIT",
    "date": "الخميس 29 يوليو · 12:00 ظهرًا",
    "video": "videos/post251.mp4",
    "poster": "videos/post251.jpg",
    "caption": "#251_tricky_job\nمسحت ملفات مش متتبعة بالغلط؟\nGIT\ngit clean بتمسح الملفات اللي مش متتبعة نهائي ومفيش reflog بيرجّعها. توثيق Git بيقول إن -n بتعرض اللي هيتمسح من غير ما تمسح (git-scm.com/docs/git-clean).\nالحل: git clean -nd الأول، وبعد ما تتأكد -fd.\nبتستخدم git clean؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post252",
    "tag": "#252_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 30 يوليو · 12:00 ظهرًا",
    "video": "videos/post252.mp4",
    "poster": "videos/post252.jpg",
    "caption": "#252_tricky_job\nعايز النص يقف عند سطرين؟\nCSS\ntext-overflow بتحتاج سطر واحد وnowrap، فمش بتنفع لكارت بعنوان سطرين. MDN بيشرح إن -webkit-line-clamp مع display: -webkit-box بتقص بعد عدد أسطر (developer.mozilla.org/en-US/docs/Web/CSS/-webkit-line-clamp).\nالحل: display: -webkit-box مع -webkit-line-clamp وoverflow: hidden.\nبتقص النصوص إزاي؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post253",
    "tag": "#253_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 31 يوليو · 12:00 ظهرًا",
    "video": "videos/post253.mp4",
    "poster": "videos/post253.jpg",
    "caption": "#253_tricky_job\nخانة الأرقام بتاخد حروف؟\nFLUTTER\nالـ keyboardType بيغيّر شكل الكيبورد بس، والكيبورد الخارجي أو اللصق بيعدّي أي حاجة. توثيق Flutter بيقول إن inputFormatters بتتحكم في النص المسموح قبل ما يظهر (api.flutter.dev/flutter/services/TextInputFormatter-class.html).\nالحل: keyboardType مع inputFormatters: [FilteringTextInputFormatter.digitsOnly].\nبتستخدم inputFormatters؟\n#Neo #tricky_job #Flutter #Dart #MobileDev"
  },
  {
    "id": "post254",
    "tag": "#254_tricky_job",
    "topic": "DART",
    "date": "الأحد 1 أغسطس · 12:00 ظهرًا",
    "video": "videos/post254.mp4",
    "poster": "videos/post254.jpg",
    "caption": "#254_tricky_job\nبتكتب if/else طويل لتحويل قيمة؟\nDART\nسلسلة if على نفس المتغير بتطول والحالة الافتراضية سهل تتنسى. توثيق Dart بيقول إن switch expression بترجّع قيمة وبتستخدم _ كحالة افتراضية (dart.dev/language/branches#switch-expressions).\nالحل: switch expression مع _ للحالة الافتراضية.\nبتستخدم switch expressions؟\n#Neo #tricky_job #Dart #Flutter #CleanCode"
  },
  {
    "id": "post255",
    "tag": "#255_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 2 أغسطس · 12:00 ظهرًا",
    "video": "videos/post255.mp4",
    "poster": "videos/post255.jpg",
    "caption": "#255_tricky_job\nالسكرول بينط بدل ما ينزل بنعومة؟\nFLUTTER\njumpTo بتغيّر الموضع في فريم واحد من غير أي حركة. توثيق Flutter بيقول إن animateTo بتحرّك الموضع بحركة على مدة ومنحنى (api.flutter.dev/flutter/widgets/ScrollController/animateTo.html).\nالحل: animateTo مع duration وcurve بدل jumpTo.\nبتستخدم أنهي واحدة؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post256",
    "tag": "#256_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 3 أغسطس · 12:00 ظهرًا",
    "video": "videos/post256.mp4",
    "poster": "videos/post256.jpg",
    "caption": "#256_tricky_job\nبتعمل if key in dict كل مرة؟\nPYTHON\nتوثيق Python بيقول إن defaultdict بينادي الدالة الممررة لما المفتاح مش موجود بدل ما يرمي KeyError (docs.python.org/3/library/collections.html#collections.defaultdict).\nالحل: defaultdict(list) بدل الفحص اليدوي قبل كل استخدام.\nبتستخدم defaultdict؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post257",
    "tag": "#257_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 4 أغسطس · 12:00 ظهرًا",
    "video": "videos/post257.mp4",
    "poster": "videos/post257.jpg",
    "caption": "#257_tricky_job\nعايز أحدث صف لكل مستخدم؟\nSQL\nتوثيق PostgreSQL بيقول إن DISTINCT ON بترجّع أول صف لكل مجموعة حسب ترتيب ORDER BY (postgresql.org/docs/current/sql-select.html#SQL-DISTINCT).\nالحل: DISTINCT ON (user_id) مع ORDER BY user_id, created_at DESC.\nبتستخدم DISTINCT ON؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post258",
    "tag": "#258_tricky_job",
    "topic": "GIT",
    "date": "الخميس 5 أغسطس · 12:00 ظهرًا",
    "video": "videos/post258.mp4",
    "poster": "videos/post258.jpg",
    "caption": "#258_tricky_job\nبتعمل clone تاني عشان تشتغل على برانش؟\nGIT\nتوثيق Git بيقول إن worktree بتربط شجرة عمل إضافية بنفس المستودع (git-scm.com/docs/git-worktree).\nالحل: git worktree add ../fix fix-branch بدل clone تاني.\nهتجرب worktree؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post259",
    "tag": "#259_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 6 أغسطس · 12:00 ظهرًا",
    "video": "videos/post259.mp4",
    "poster": "videos/post259.jpg",
    "caption": "#259_tricky_job\nالخط صغير على الموبايل وكبير على الديسكتوب؟\nCSS\nMDN بيشرح إن clamp() بتاخد حد أدنى وقيمة مرنة وحد أقصى وترجّع القيمة المرنة بينهم (developer.mozilla.org/en-US/docs/Web/CSS/clamp).\nالحل: font-size: clamp(1.5rem, 4vw, 3rem) بدل مقاس ثابت.\nبتستخدم clamp؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post260",
    "tag": "#260_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 7 أغسطس · 12:00 ظهرًا",
    "video": "videos/post260.mp4",
    "poster": "videos/post260.jpg",
    "caption": "#260_tricky_job\nبتجمّع مجموع بمتغير بره اللوب؟\nJAVASCRIPT\nMDN بيشرح إن reduce بتنادي دالة على كل عنصر ومعاها القيمة المتراكمة وترجّع قيمة واحدة (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce).\nالحل: reduce مع قيمة ابتدائية 0 بدل متغير خارجي.\nبتستخدم reduce؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post261",
    "tag": "#261_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 8 أغسطس · 12:00 ظهرًا",
    "video": "videos/post261.mp4",
    "poster": "videos/post261.jpg",
    "caption": "#261_tricky_job\nالحالة بتضيع لما تتنقل بين التابات؟\nFLUTTER\nتوثيق Flutter بيقول إن AutomaticKeepAliveClientMixin بتخلي العنصر يفضل حي جوه الـ lazy list (api.flutter.dev/flutter/widgets/AutomaticKeepAliveClientMixin-mixin.html).\nالحل: امزج الـ mixin في الـ State وخلي wantKeepAlive ترجّع true.\nبتستخدم التابات؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post262",
    "tag": "#262_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 9 أغسطس · 12:00 ظهرًا",
    "video": "videos/post262.mp4",
    "poster": "videos/post262.jpg",
    "caption": "#262_tricky_job\nبتكتب دالة لكل عدد وسائط؟\nPYTHON\nتوثيق Python بيقول إن *args بتلمّ الوسائط الموضعية الزيادة في tuple و**kwargs بتلمّ المسمّاة في dict (docs.python.org/3/tutorial/controlflow.html#arbitrary-argument-lists).\nالحل: *args و**kwargs في التوقيع بدل باراميتر لكل حالة.\nبتستخدمهم؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post263",
    "tag": "#263_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الثلاثاء 10 أغسطس · 12:00 ظهرًا",
    "video": "videos/post263.mp4",
    "poster": "videos/post263.jpg",
    "caption": "#263_tricky_job\nالدالة بتستدعي نفسها ومش بتوقف؟\nBASIC PROGRAMMING\nالنداء من غير شرط توقف بيفضل ينزل لحد ما الذاكرة تخلص. توثيق Python بيقول إن RecursionError بترفع لما الحد الأقصى لعمق النداءات يتعدى (docs.python.org/3/library/exceptions.html#RecursionError).\nالحل: حالة توقف قبل النداء المتكرر.\nبتكتب recursion كتير؟\n#Neo #tricky_job #Programming #Basics #CodingTips"
  },
  {
    "id": "post264",
    "tag": "#264_tricky_job",
    "topic": "DART",
    "date": "الأربعاء 11 أغسطس · 12:00 ظهرًا",
    "video": "videos/post264.mp4",
    "poster": "videos/post264.jpg",
    "caption": "#264_tricky_job\nبتحسب الليستة كذا مرة؟\nDART\nتوثيق Dart بيقول إن map وwhere بترجّع Iterable بيتحسب عند الطلب، وtoList بتنفّذه مرة واحدة (api.dart.dev/stable/dart-core/Iterable/map.html).\nالحل: toList() بعد map أو where لو هتستخدم النتيجة أكتر من مرة.\nلاحظت الفرق ده؟\n#Neo #tricky_job #Dart #Flutter #Performance"
  },
  {
    "id": "post265",
    "tag": "#265_tricky_job",
    "topic": "SQL",
    "date": "الخميس 12 أغسطس · 12:00 ظهرًا",
    "video": "videos/post265.mp4",
    "poster": "videos/post265.jpg",
    "caption": "#265_tricky_job\nعايز تجمع أسماء في سطر واحد؟\nSQL\nتوثيق PostgreSQL بيقول إن string_agg بتجمع القيم النصية في المجموعة بفاصل بينهم (postgresql.org/docs/current/functions-aggregate.html).\nالحل: string_agg(name, ', ') مع GROUP BY dept.\nبتستخدمها؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post266",
    "tag": "#266_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 13 أغسطس · 12:00 ظهرًا",
    "video": "videos/post266.mp4",
    "poster": "videos/post266.jpg",
    "caption": "#266_tricky_job\nالفورم مش بيبان إنه شغال؟\nCSS\nMDN بيشرح إن :focus-within بتطابق العنصر لو هو أو أي عنصر جواه واخد focus (developer.mozilla.org/en-US/docs/Web/CSS/:focus-within).\nالحل: :focus-within على الأب بدل تتبع الـ focus بالجافاسكربت.\nبتستخدم :focus-within؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post267",
    "tag": "#267_tricky_job",
    "topic": "GIT",
    "date": "السبت 14 أغسطس · 12:00 ظهرًا",
    "video": "videos/post267.mp4",
    "poster": "videos/post267.jpg",
    "caption": "#267_tricky_job\nنسيت تعديل في commit قديم؟\nGIT\nتوثيق Git بيقول إن --fixup بيعمل commit عنوانه fixup! للـ commit المطلوب، و--autosquash بيرتّبه في المكان الصح (git-scm.com/docs/git-commit).\nالحل: git commit --fixup=<sha> ثم rebase -i --autosquash.\nبتنضف الـ commits؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post268",
    "tag": "#268_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 15 أغسطس · 12:00 ظهرًا",
    "video": "videos/post268.mp4",
    "poster": "videos/post268.jpg",
    "caption": "#268_tricky_job\nالتاب بينط لحقل غلط؟\nFLUTTER\nتوثيق Flutter بيقول إن textInputAction بتحدد زر الإجراء في الكيبورد، وnext بتنقل للحقل اللي بعده (api.flutter.dev/flutter/services/TextInputAction.html).\nالحل: textInputAction: TextInputAction.next مع FocusScope.of(context).nextFocus().\nبتحدد زر الكيبورد؟\n#Neo #tricky_job #Flutter #MobileDev #UI"
  },
  {
    "id": "post269",
    "tag": "#269_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 16 أغسطس · 12:00 ظهرًا",
    "video": "videos/post269.mp4",
    "poster": "videos/post269.jpg",
    "caption": "#269_tricky_job\nالفورم بيتبعت وهو فاضي؟\nFLUTTER\nتوثيق Flutter بيقول إن validate بتشغّل كل validators في الـ Form وترجّع true لو كلهم عدّوا (api.flutter.dev/flutter/widgets/FormState/validate.html).\nالحل: GlobalKey<FormState> على الـ Form وvalidate قبل الإرسال.\nبتتحقق من الفورم إزاي؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post270",
    "tag": "#270_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 17 أغسطس · 12:00 ظهرًا",
    "video": "videos/post270.mp4",
    "poster": "videos/post270.jpg",
    "caption": "#270_tricky_job\nالملف بيتنفذ لما حد يستورده؟\nPYTHON\nتوثيق Python بيقول إن __name__ بيبقى '__main__' بس لما الملف يتشغّل مباشرة، واسم الموديول لما يتستورد (docs.python.org/3/library/__main__.html).\nالحل: حط التنفيذ تحت if __name__ == '__main__'.\nبتستخدم الحارس ده؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post271",
    "tag": "#271_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 18 أغسطس · 12:00 ظهرًا",
    "video": "videos/post271.mp4",
    "poster": "videos/post271.jpg",
    "caption": "#271_tricky_job\nبتقرا حقل جوه عمود JSON؟\nSQL\nتوثيق PostgreSQL بيقول إن -> بترجّع json و->> بترجّع النص، فالفلتر والمقارنة بتحتاج ->> (postgresql.org/docs/current/functions-json.html).\nالحل: data->>'key' في SELECT وWHERE بدل تحليل الـ JSON في التطبيق.\nبتستخدم jsonb؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post272",
    "tag": "#272_tricky_job",
    "topic": "GIT",
    "date": "الخميس 19 أغسطس · 12:00 ظهرًا",
    "video": "videos/post272.mp4",
    "poster": "videos/post272.jpg",
    "caption": "#272_tricky_job\nبتدوّر على إضافة سطر معين؟\nGIT\nتوثيق Git بيقول إن -S بتعرض الـ commits اللي غيّرت عدد مرات ظهور النص ده (git-scm.com/docs/git-log).\nالحل: git log -S 'retryLimit' --oneline بدل مراجعة السجل كله.\nجربت الـ pickaxe؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post273",
    "tag": "#273_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 20 أغسطس · 12:00 ظهرًا",
    "video": "videos/post273.mp4",
    "poster": "videos/post273.jpg",
    "caption": "#273_tricky_job\nالكروت مش بتتمدد مع الشاشة؟\nCSS\nMDN بيشرح إن repeat مع auto-fit وminmax بتعمل أعمدة بعدد يتحدد من المساحة المتاحة (developer.mozilla.org/en-US/docs/Web/CSS/grid-template-columns).\nالحل: grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)).\nبتستخدم auto-fit؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post274",
    "tag": "#274_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 21 أغسطس · 12:00 ظهرًا",
    "video": "videos/post274.mp4",
    "poster": "videos/post274.jpg",
    "caption": "#274_tricky_job\nisNaN بتقول رقم وهو مش رقم؟\nJAVASCRIPT\nMDN بيشرح إن isNaN بتحوّل القيمة لرقم الأول، وNumber.isNaN بتسأل لو القيمة نفسها NaN من غير تحويل (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isNaN).\nالحل: Number.isNaN بدل isNaN، وNumber.isFinite للتحقق من رقم صالح.\nبتستخدم أنهي واحدة؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post275",
    "tag": "#275_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 22 أغسطس · 12:00 ظهرًا",
    "video": "videos/post275.mp4",
    "poster": "videos/post275.jpg",
    "caption": "#275_tricky_job\nعايز عنصر فوق التاني؟\nFLUTTER\nتوثيق Flutter بيقول إن Stack بترصّ الأبناء فوق بعض، وPositioned بتحدد مكان الابن من حواف الـ Stack (api.flutter.dev/flutter/widgets/Stack-class.html).\nالحل: Stack مع Positioned للعنصر اللي فوق.\nبتستخدم Stack إمتى؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post276",
    "tag": "#276_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 23 أغسطس · 12:00 ظهرًا",
    "video": "videos/post276.mp4",
    "poster": "videos/post276.jpg",
    "caption": "#276_tricky_job\nبتحسب نفس الدالة كل مرة؟\nPYTHON\nتوثيق Python بيقول إن lru_cache بتحفظ نتائج الدالة وترجّعها من الكاش لنفس الوسائط (docs.python.org/3/library/functools.html#functools.lru_cache).\nالحل: @lru_cache على الدالة البطيئة المتكررة، مع maxsize مناسب.\nبتستخدم الكاش؟\n#Neo #tricky_job #Python #LearnPython #Performance"
  },
  {
    "id": "post277",
    "tag": "#277_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الثلاثاء 24 أغسطس · 12:00 ظهرًا",
    "video": "videos/post277.mp4",
    "poster": "videos/post277.jpg",
    "caption": "#277_tricky_job\nالشرط بينفي نفسه؟\nBASIC PROGRAMMING\nتوثيق Python بيقول إن not بترجّع النقيض، وnot (a and b) بيساوي (not a) or (not b) حسب قوانين De Morgan (docs.python.org/3/reference/expressions.html#boolean-operations).\nالحل: افرد النفي على كل جزء واقلبه: not a or not b.\nبتقع في دي؟\n#Neo #tricky_job #Programming #Basics #CodingTips"
  },
  {
    "id": "post278",
    "tag": "#278_tricky_job",
    "topic": "DART",
    "date": "الأربعاء 25 أغسطس · 12:00 ظهرًا",
    "video": "videos/post278.mp4",
    "poster": "videos/post278.jpg",
    "caption": "#278_tricky_job\nبترجّع أكتر من قيمة من دالة؟\nDART\nتوثيق Dart بيقول إن الـ record بيجمع قيم بأنواعها وترجعها الدالة كقيمة واحدة (dart.dev/language/records).\nالحل: (int, String) كـ return type وdestructure النتيجة.\nجربت records؟\n#Neo #tricky_job #Dart #Flutter #CleanCode"
  },
  {
    "id": "post279",
    "tag": "#279_tricky_job",
    "topic": "SQL",
    "date": "الخميس 26 أغسطس · 12:00 ظهرًا",
    "video": "videos/post279.mp4",
    "poster": "videos/post279.jpg",
    "caption": "#279_tricky_job\nبتحسب الفرق بين تاريخين بإيدك؟\nSQL\nتوثيق PostgreSQL بيقول إن age بترجّع interval بالسنين والشهور والأيام بين تاريخين، وinterval بتضيف مدة لتاريخ (postgresql.org/docs/current/functions-datetime.html).\nالحل: age(now(), created_at) للفرق، وnow() - interval '7 days' للحد.\nبتستخدم interval؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post280",
    "tag": "#280_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 27 أغسطس · 12:00 ظهرًا",
    "video": "videos/post280.mp4",
    "poster": "videos/post280.jpg",
    "caption": "#280_tricky_job\nالأنيميشن بيلخبط ناس؟\nCSS\nMDN بيشرح إن @media (prefers-reduced-motion: reduce) بتشتغل لما المستخدم يطلب تقليل الحركة في نظامه (developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion).\nالحل: بلوك @media (prefers-reduced-motion: reduce) بيوقف الانتقالات.\nبتحترم الإعداد ده؟\n#Neo #tricky_job #CSS #WebDev #Accessibility"
  },
  {
    "id": "post281",
    "tag": "#281_tricky_job",
    "topic": "GIT",
    "date": "السبت 28 أغسطس · 12:00 ظهرًا",
    "video": "videos/post281.mp4",
    "poster": "videos/post281.jpg",
    "caption": "#281_tricky_job\nكل الملفات اتغيرت بعد clone؟\nGIT\nتوثيق Git بيقول إن .gitattributes بتحدد معالجة نهايات السطور لكل نوع ملف في المستودع (git-scm.com/docs/gitattributes).\nالحل: سطر eol=lf في .gitattributes لكل الملفات النصية.\nعندك .gitattributes؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post282",
    "tag": "#282_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 29 أغسطس · 12:00 ظهرًا",
    "video": "videos/post282.mp4",
    "poster": "videos/post282.jpg",
    "caption": "#282_tricky_job\nعايز فاصل بين عناصر الليستة؟\nFLUTTER\nتوثيق Flutter بيقول إن ListView.separated بتبني فاصل بين كل عنصرين من غير ما تضيفه جوه العنصر (api.flutter.dev/flutter/widgets/ListView/ListView.separated.html).\nالحل: ListView.separated مع separatorBuilder بدل الفاصل جوه العنصر.\nبتستخدم separated؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post283",
    "tag": "#283_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 30 أغسطس · 12:00 ظهرًا",
    "video": "videos/post283.mp4",
    "poster": "videos/post283.jpg",
    "caption": "#283_tricky_job\nبتلف الشاشات بكود متكرر؟\nFLUTTER\nتوثيق Flutter بيقول إن routes في MaterialApp بتربط اسم بالشاشة، وpushNamed بتفتح الشاشة بالاسم (api.flutter.dev/flutter/widgets/Navigator/pushNamed.html).\nالحل: عرّف routes في MaterialApp واستخدم pushNamed بالاسم.\nبتستخدم routes؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post284",
    "tag": "#284_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 31 أغسطس · 12:00 ظهرًا",
    "video": "videos/post284.mp4",
    "poster": "videos/post284.jpg",
    "caption": "#284_tricky_job\nبتسجّل بـ print وخلاص؟\nPYTHON\nتوثيق Python بيقول إن logging بيصنّف الرسالة (debug/info/warning) وبيوجّهها لمعالجات تحدد الشكل والمكان (docs.python.org/3/howto/logging.html).\nالحل: logging.info/debug/warning بدل print، وbasicConfig مرة واحدة في البداية.\nبتستخدم logging؟\n#Neo #tricky_job #Python #Debugging #CleanCode"
  },
  {
    "id": "post285",
    "tag": "#285_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 1 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post285.mp4",
    "poster": "videos/post285.jpg",
    "caption": "#285_tricky_job\nبتلف على شجرة أقسام؟\nSQL\nتوثيق PostgreSQL بيقول إن WITH RECURSIVE بتكرر الاستعلام على نتيجته لحد ما مفيش صفوف جديدة (postgresql.org/docs/current/queries-with.html#QUERIES-WITH-RECURSIVE).\nالحل: WITH RECURSIVE مع UNION ALL تربط الابن بالأب.\nعندك جداول شجرية؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post286",
    "tag": "#286_tricky_job",
    "topic": "GIT",
    "date": "الخميس 2 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post286.mp4",
    "poster": "videos/post286.jpg",
    "caption": "#286_tricky_job\nالتاريخ ضاع بعد الـ merge؟\nGIT\nتوثيق Git بيقول إن --no-ff بتعمل merge commit دايماً حتى لو كان ممكن fast-forward (git-scm.com/docs/git-merge).\nالحل: git merge --no-ff للبرانشات اللي عايز أثرها يبان.\nبتستخدم --no-ff؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post287",
    "tag": "#287_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 3 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post287.mp4",
    "poster": "videos/post287.jpg",
    "caption": "#287_tricky_job\nالكارت بيتغير حسب الشاشة مش حسب مكانه؟\nCSS\nMDN بيشرح إن @container بتطبّق الستايل حسب عرض الحاوية المحددة بـ container-type مش عرض الشاشة (developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries).\nالحل: container-type على الأب و@container على الابن.\nجربت container queries؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post288",
    "tag": "#288_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 4 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post288.mp4",
    "poster": "videos/post288.jpg",
    "caption": "#288_tricky_job\nآخر عنصر بتجيبه إزاي؟\nJAVASCRIPT\nMDN بيشرح إن at بتاخد فهرس سالب وتحسبه من آخر المصفوفة (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/at).\nالحل: arr.at(-1) بدل arr[arr.length - 1].\nبتستخدم at؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post289",
    "tag": "#289_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 5 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post289.mp4",
    "poster": "videos/post289.jpg",
    "caption": "#289_tricky_job\nبتعمل شاشات بتتزحلق؟\nFLUTTER\nتوثيق Flutter بيقول إن PageView بتبني صفحات بتتزحلق واحدة واحدة وبتقول أي صفحة ظاهرة (api.flutter.dev/flutter/widgets/PageView-class.html).\nالحل: PageView مع onPageChanged للمؤشر.\nبتستخدم PageView؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post290",
    "tag": "#290_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 6 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post290.mp4",
    "poster": "videos/post290.jpg",
    "caption": "#290_tricky_job\nبتحسب نفس التعبير مرتين؟\nPYTHON\nتوثيق Python بيقول إن := بتسند القيمة لجزء من تعبير وترجّعها في نفس الوقت (docs.python.org/3/reference/expressions.html#assignment-expressions).\nالحل: استخدم (n := expr) في الشرط واستعمل n بعده.\nبتستخدم الـ walrus؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post291",
    "tag": "#291_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الثلاثاء 7 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post291.mp4",
    "poster": "videos/post291.jpg",
    "caption": "#291_tricky_job\nالمتغير اللي جوه بيخفي اللي بره؟\nBASIC PROGRAMMING\nتوثيق Python بيقول إن الإسناد جوه دالة بيربط الاسم في نطاق الدالة، فالاسم بره بيفضل زي ما هو (docs.python.org/3/reference/executionmodel.html#binding-of-names).\nالحل: مرر القيمة وارجّعها، أو استخدم global لو فعلاً محتاج.\nوقعت في دي؟\n#Neo #tricky_job #Programming #Basics #CodingTips"
  },
  {
    "id": "post292",
    "tag": "#292_tricky_job",
    "topic": "DART",
    "date": "الأربعاء 8 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post292.mp4",
    "poster": "videos/post292.jpg",
    "caption": "#292_tricky_job\nالـ switch مش بيغطي كل الحالات؟\nDART\nتوثيق Dart بيقول إن sealed بتقفل الوراثة على المكتبة نفسها، فالـ switch بيبقى شامل بدون default (dart.dev/language/class-modifiers#sealed).\nالحل: sealed class للنتائج وswitch شامل بدون default.\nبتستخدم sealed؟\n#Neo #tricky_job #Dart #Flutter #CleanCode"
  },
  {
    "id": "post293",
    "tag": "#293_tricky_job",
    "topic": "SQL",
    "date": "الخميس 9 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post293.mp4",
    "poster": "videos/post293.jpg",
    "caption": "#293_tricky_job\nمسحت أب وفضلت صفوف يتيمة؟\nSQL\nتوثيق PostgreSQL بيقول إن ON DELETE CASCADE بتمسح الصفوف اللي بتشاور على الصف الممسوح (postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK).\nالحل: عرّف ON DELETE CASCADE على المفتاح الأجنبي، أو امسح الأبناء الأول.\nبتستخدم CASCADE؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post294",
    "tag": "#294_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 10 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post294.mp4",
    "poster": "videos/post294.jpg",
    "caption": "#294_tricky_job\nالعنوان بينزل بكلمة لوحدها؟\nCSS\nMDN بيشرح إن text-wrap: balance بتوزّع النص على الأسطر بالتساوي بدل ما تسيب كلمة لوحدها (developer.mozilla.org/en-US/docs/Web/CSS/text-wrap).\nالحل: text-wrap: balance على العنوان.\nلاحظت الفرق؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post295",
    "tag": "#295_tricky_job",
    "topic": "GIT",
    "date": "السبت 11 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post295.mp4",
    "poster": "videos/post295.jpg",
    "caption": "#295_tricky_job\nبترجع نسخة ملف من commit قديم؟\nGIT\nتوثيق Git بيقول إن restore --source بتاخد محتوى الملف من الـ commit المحدد وتسيب الـ HEAD زي ما هو (git-scm.com/docs/git-restore).\nالحل: git restore --source=<sha> -- path/to/file.\nجربتها؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post296",
    "tag": "#296_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 12 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post296.mp4",
    "poster": "videos/post296.jpg",
    "caption": "#296_tricky_job\nالمحتوى بيمتد لعرض الشاشة كلها؟\nFLUTTER\nتوثيق Flutter بيقول إن ConstrainedBox بتضيف قيود على أبعاد الابن، ومنها maxWidth (api.flutter.dev/flutter/widgets/ConstrainedBox-class.html).\nالحل: Center مع ConstrainedBox(maxWidth: 600) حوالين المحتوى.\nبتحدد عرض المحتوى؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post297",
    "tag": "#297_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 13 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post297.mp4",
    "poster": "videos/post297.jpg",
    "caption": "#297_tricky_job\nبيانات بتتغير باستمرار؟\nFLUTTER\nتوثيق Flutter بيقول إن StreamBuilder بتبني نفسها مع كل قيمة جديدة من الـ stream وبتبني حسب حالة الاتصال (api.flutter.dev/flutter/widgets/StreamBuilder-class.html).\nالحل: StreamBuilder بدل اشتراك يدوي وsetState لكل قيمة.\nبتستخدم StreamBuilder؟\n#Neo #tricky_job #Flutter #Dart #FlutterDev"
  },
  {
    "id": "post298",
    "tag": "#298_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 14 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post298.mp4",
    "poster": "videos/post298.jpg",
    "caption": "#298_tricky_job\nبتكتب __init__ لكل كلاس؟\nPYTHON\nتوثيق Python بيقول إن @dataclass بتولّد __init__ و__repr__ و__eq__ من تعريف الحقول (docs.python.org/3/library/dataclasses.html).\nالحل: @dataclass على الكلاس وحقول بأنواعها.\nبتستخدم dataclasses؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post299",
    "tag": "#299_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 15 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post299.mp4",
    "poster": "videos/post299.jpg",
    "caption": "#299_tricky_job\nالفهرس بيبطّأ الكتابة؟\nSQL\nتوثيق PostgreSQL بيقول إن الفهرس الجزئي بيتبني على الصفوف اللي تحقق شرط WHERE بس (postgresql.org/docs/current/indexes-partial.html).\nالحل: CREATE INDEX مع WHERE الشرط اللي بتستعلم بيه.\nبتستخدم partial indexes؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post300",
    "tag": "#300_tricky_job",
    "topic": "GIT",
    "date": "الخميس 16 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post300.mp4",
    "poster": "videos/post300.jpg",
    "caption": "#300_tricky_job\nالملف اتغيّر اسمه والسجل اتقطع؟\nGIT\nتوثيق Git بيقول إن --follow بيكمّل تتبّع تاريخ ملف واحد عبر تغيير الاسم (git-scm.com/docs/git-log).\nالحل: git log --follow -- path/to/file.\nجربت --follow؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post301",
    "tag": "#301_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 17 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post301.mp4",
    "poster": "videos/post301.jpg",
    "caption": "#301_tricky_job\nالحركة مش بتشتغل زي ما تتوقع؟\nCSS\nMDN بيشرح إن transition بتحرّك الخاصية لما قيمتها تتغير بين حالتين، والـ @keyframes للحركات اللي بتشتغل لوحدها (developer.mozilla.org/en-US/docs/Web/CSS/transition).\nالحل: transition لتغيير حالة زي hover، و@keyframes للحركة المستقلة.\nبتفرّق بينهم؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post302",
    "tag": "#302_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 18 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post302.mp4",
    "poster": "videos/post302.jpg",
    "caption": "#302_tricky_job\nطلب واحد فشل وقف كل حاجة؟\nJAVASCRIPT\nMDN بيشرح إن allSettled بتستنى كل الـ promises وتحرج حالة كل واحد بدل ما ترمي عند أول فشل (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled).\nالحل: Promise.allSettled لو محتاج نتيجة كل طلب، وall لو الكل لازم ينجح.\nبتستخدم أنهي واحدة؟\n#Neo #tricky_job #JavaScript #AsyncJS #WebDev"
  },
  {
    "id": "post303",
    "tag": "#303_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 19 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post303.mp4",
    "poster": "videos/post303.jpg",
    "caption": "#303_tricky_job\nالصورة بتظهر فجأة؟\nFLUTTER\nتوثيق Flutter بيقول إن loadingBuilder بتتبني مع تقدم التحميل وتقدر ترجّع مؤشر لحد ما الصورة تجهز (api.flutter.dev/flutter/widgets/Image/loadingBuilder.html).\nالحل: loadingBuilder مع مؤشر، وerrorBuilder للحالة التانية.\nبتستخدمها؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post304",
    "tag": "#304_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 20 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post304.mp4",
    "poster": "videos/post304.jpg",
    "caption": "#304_tricky_job\nبتدمج dict بـ update؟\nPYTHON\nتوثيق Python بيقول إن | بين قواميس بترجّع قاموس جديد، والقيمة من اليمين بتغلب (docs.python.org/3/library/stdtypes.html#dict).\nالحل: merged = a | b بدل تعديل a بـ update.\nبتستخدم |؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post305",
    "tag": "#305_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الثلاثاء 21 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post305.mp4",
    "poster": "videos/post305.jpg",
    "caption": "#305_tricky_job\nبتعدّل النص وما بيتغيرش؟\nBASIC PROGRAMMING\nتوثيق Python بيقول إن النصوص غير قابلة للتعديل، فأي عملية بترجّع نص جديد (docs.python.org/3/library/stdtypes.html#textseq).\nالحل: ابني نص جديد من الأجزاء بدل تعديل الحرف في مكانه.\nوقعت في دي؟\n#Neo #tricky_job #Programming #Basics #CodingTips"
  },
  {
    "id": "post306",
    "tag": "#306_tricky_job",
    "topic": "DART",
    "date": "الأربعاء 22 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post306.mp4",
    "poster": "videos/post306.jpg",
    "caption": "#306_tricky_job\nبتجمع نصوص بـ + في لوب؟\nDART\nتوثيق Dart بيقول إن StringBuffer بتجمع النصوص بكفاءة وتطلّعها بـ toString في الآخر (api.dart.dev/stable/dart-core/StringBuffer-class.html).\nالحل: StringBuffer مع write بدل += في اللوب.\nبتستخدم StringBuffer؟\n#Neo #tricky_job #Dart #Flutter #Performance"
  },
  {
    "id": "post307",
    "tag": "#307_tricky_job",
    "topic": "SQL",
    "date": "الخميس 23 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post307.mp4",
    "poster": "videos/post307.jpg",
    "caption": "#307_tricky_job\nعايز استعلام فرعي لكل صف؟\nSQL\nتوثيق PostgreSQL بيقول إن LATERAL بتسمح للاستعلام الفرعي يستخدم أعمدة الصفوف اللي قبله في FROM (postgresql.org/docs/current/queries-table-expressions.html#QUERIES-LATERAL).\nالحل: JOIN LATERAL (...) ON true مع شرط بيربط بصف الأب.\nجربت LATERAL؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post308",
    "tag": "#308_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 24 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post308.mp4",
    "poster": "videos/post308.jpg",
    "caption": "#308_tricky_job\nبتكتب بديل لكل خاصية جديدة؟\nCSS\nMDN بيشرح إن @supports بتطبّق البلوك لو المتصفح بيدعم الخاصية والقيمة المذكورين (developer.mozilla.org/en-US/docs/Web/CSS/@supports).\nالحل: @supports (property: value) للجديد، والقديم بره البلوك.\nبتستخدم @supports؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post309",
    "tag": "#309_tricky_job",
    "topic": "GIT",
    "date": "السبت 25 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post309.mp4",
    "poster": "videos/post309.jpg",
    "caption": "#309_tricky_job\nبتراجع تغييراتك قبل الـ commit؟\nGIT\nتوثيق Git بيقول إن --staged بتعرض الفرق بين الـ staging area وآخر commit (git-scm.com/docs/git-diff).\nالحل: git diff --staged قبل كل commit.\nبتعملها؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post310",
    "tag": "#310_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 26 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post310.mp4",
    "poster": "videos/post310.jpg",
    "caption": "#310_tricky_job\nعايز المستخدم يرتّب الليستة؟\nFLUTTER\nتوثيق Flutter بيقول إن ReorderableListView بتخلي العناصر تتسحب وتتنقل وبتنادي onReorder بالموقعين (api.flutter.dev/flutter/material/ReorderableListView-class.html).\nالحل: ReorderableListView.builder مع onReorder لتحديث الليستة.\nمحتاج ترتيب في تطبيقك؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post311",
    "tag": "#311_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 27 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post311.mp4",
    "poster": "videos/post311.jpg",
    "caption": "#311_tricky_job\nOpacity حوالين كل حاجة؟\nFLUTTER\nتوثيق Flutter بيقول إن Opacity بتضيف طبقة وبتعيد رسم الابن، وإن AnimatedOpacity بتعمل الحركة على مدة بدل ما تتحسب في كل فريم (api.flutter.dev/flutter/widgets/Opacity-class.html).\nالحل: AnimatedOpacity للحركة، وColor.withOpacity للون بدل لف ويدجت.\nبتستخدم Opacity كتير؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post312",
    "tag": "#312_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 28 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post312.mp4",
    "poster": "videos/post312.jpg",
    "caption": "#312_tricky_job\nبتفصص صفوف CSV بالفهرس؟\nPYTHON\nتوثيق Python بيقول إن DictReader بيقرا أول صف كأسماء أعمدة ويرجّع كل صف قاموس بالمفاتيح دي (docs.python.org/3/library/csv.html#csv.DictReader).\nالحل: csv.DictReader واقرا القيمة بالمفتاح.\nبتقرا CSV إزاي؟\n#Neo #tricky_job #Python #LearnPython #CodingTips"
  },
  {
    "id": "post313",
    "tag": "#313_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 29 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post313.mp4",
    "poster": "videos/post313.jpg",
    "caption": "#313_tricky_job\nبيانات غلط داخلة الجدول؟\nSQL\nتوثيق PostgreSQL بيقول إن CHECK بتحدد شرط لازم يتحقق في كل صف جديد أو معدّل (postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-CHECK-CONSTRAINTS).\nالحل: CHECK على العمود بدل التحقق في التطبيق بس.\nعندك CHECK constraints؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post314",
    "tag": "#314_tricky_job",
    "topic": "GIT",
    "date": "الخميس 30 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post314.mp4",
    "poster": "videos/post314.jpg",
    "caption": "#314_tricky_job\nالـ rebase اتلخبط ووقف؟\nGIT\nتوثيق Git بيقول إن --abort بتوقف العملية وترجّع الـ HEAD والبرانش لحالتهم قبل ما تبدأ (git-scm.com/docs/git-rebase).\nالحل: git rebase --abort ثم ابدأ من جديد بخطوات أصغر.\nحصلت معاك؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post315",
    "tag": "#315_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 1 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post315.mp4",
    "poster": "videos/post315.jpg",
    "caption": "#315_tricky_job\nطبقة فوق زرار وبتاكل الضغطات؟\nCSS\nMDN بيشرح إن pointer-events: none بتخلي العنصر مش هدف لأحداث المؤشر فالأحداث بتوصل للي تحته (developer.mozilla.org/en-US/docs/Web/CSS/pointer-events).\nالحل: pointer-events: none على الطبقة الشفافة.\nوقعت في دي؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post316",
    "tag": "#316_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 2 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post316.mp4",
    "poster": "videos/post316.jpg",
    "caption": "#316_tricky_job\nالأرقام مش متنسّقة للمستخدم؟\nJAVASCRIPT\nMDN بيشرح إن Intl.NumberFormat بتنسّق الأرقام حسب اللغة، ومنها العملة والفواصل (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat).\nالحل: Intl.NumberFormat مع style وcurrency بدل جمع النص.\nبتنسّق الأرقام إزاي؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post317",
    "tag": "#317_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 3 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post317.mp4",
    "poster": "videos/post317.jpg",
    "caption": "#317_tricky_job\nعايز نتيجة من الشيت السفلي؟\nFLUTTER\nتوثيق Flutter بيقول إن showModalBottomSheet بترجّع Future بالقيمة اللي اتبعتت مع pop (api.flutter.dev/flutter/material/showModalBottomSheet.html).\nالحل: await showModalBottomSheet مع pop(context, value).\nبتستخدمها؟\n#Neo #tricky_job #Flutter #UI #FlutterDev"
  },
  {
    "id": "post318",
    "tag": "#318_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 4 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post318.mp4",
    "poster": "videos/post318.jpg",
    "caption": "#318_tricky_job\nبتستخدم assert للتحقق من المدخلات؟\nPYTHON\nتوثيق Python بيقول إن assert بتتشال لما الكود يتشغّل بـ -O، فمش بديل عن التحقق الحقيقي (docs.python.org/3/reference/simple_stmts.html#the-assert-statement).\nالحل: raise ValueError للتحقق، وassert للتأكيدات الداخلية بس.\nبتستخدم assert فين؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post319",
    "tag": "#319_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الثلاثاء 5 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post319.mp4",
    "poster": "videos/post319.jpg",
    "caption": "#319_tricky_job\nالمتغير بيبدأ بقيمة مش متوقعة؟\nBASIC PROGRAMMING\nتوثيق Python بيقول إن الاسم لازم يتربط بقيمة قبل ما تقراه، وإلا بيطلع NameError (docs.python.org/3/tutorial/introduction.html#first-steps-towards-programming).\nالحل: هيّئ المتغير بقيمة البداية قبل اللوب.\nحصلت معاك؟\n#Neo #tricky_job #Programming #Basics #CodingTips"
  },
  {
    "id": "post320",
    "tag": "#320_tricky_job",
    "topic": "DART",
    "date": "الأربعاء 6 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post320.mp4",
    "poster": "videos/post320.jpg",
    "caption": "#320_tricky_job\nالـ enum محتاج بيانات معاه؟\nDART\nتوثيق Dart بيقول إن الـ enum بتقبل حقول وكونستراكتور فكل قيمة بتحمل بياناتها (dart.dev/language/enum).\nالحل: enum بحقول وconst constructor بدل switch لكل مكان.\nبتستخدم enhanced enums؟\n#Neo #tricky_job #Dart #Flutter #CleanCode"
  },
  {
    "id": "post321",
    "tag": "#321_tricky_job",
    "topic": "SQL",
    "date": "الخميس 7 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post321.mp4",
    "poster": "videos/post321.jpg",
    "caption": "#321_tricky_job\nالتقرير ناقص الأيام الفاضية؟\nSQL\nتوثيق PostgreSQL بيقول إن generate_series بتولّد صفوف من بداية لنهاية بخطوة، وتقدر تعمل LEFT JOIN عليها (postgresql.org/docs/current/functions-srf.html).\nالحل: generate_series للأيام مع LEFT JOIN على الجدول.\nبتعمل تقارير زمنية؟\n#Neo #tricky_job #SQL #PostgreSQL #DataEngineering"
  },
  {
    "id": "post322",
    "tag": "#322_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 8 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post322.mp4",
    "poster": "videos/post322.jpg",
    "caption": "#322_tricky_job\nبتكرر نفس القاعدة لكل عنصر؟\nCSS\nMDN بيشرح إن :is() بتاخد ليستة محدِدات وتطابق أي واحد فيهم (developer.mozilla.org/en-US/docs/Web/CSS/:is).\nالحل: :is(h1, h2, h3) بدل تكرار نفس القاعدة.\nبتستخدم :is؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post323",
    "tag": "#323_tricky_job",
    "topic": "GIT",
    "date": "السبت 9 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post323.mp4",
    "poster": "videos/post323.jpg",
    "caption": "#323_tricky_job\nالـ blame بيحسبك على المسافات؟\nGIT\nتوثيق Git بيقول إن -w بتتجاهل تغييرات المسافات في blame فالسطر بيرجع لصاحبه الحقيقي (git-scm.com/docs/git-blame).\nالحل: git blame -w بدل blame العادي بعد أي reformat.\nبتستخدم -w؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post324",
    "tag": "#324_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 10 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post324.mp4",
    "poster": "videos/post324.jpg",
    "caption": "#324_tricky_job\nقارئ الشاشة مش شايف الزرار؟\nFLUTTER\nتوثيق Flutter بيقول إن Semantics بتوصف معنى الويدجت لقارئات الشاشة، ومنها label والدور (api.flutter.dev/flutter/widgets/Semantics-class.html).\nالحل: Semantics(label: ..., button: true) حوالين العناصر المخصصة.\nبتحسب accessibility؟\n#Neo #tricky_job #Flutter #Accessibility #UI"
  },
  {
    "id": "post325",
    "tag": "#325_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 11 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post325.mp4",
    "poster": "videos/post325.jpg",
    "caption": "#325_tricky_job\nالسكرول بيهنج في الليستة الطويلة؟\nFLUTTER\nتوثيق Flutter بيقول إن itemExtent بيدّي الليستة ارتفاع كل عنصر مقدماً، فبتحسب مدى السكرول من غير ما تقيس العناصر (api.flutter.dev/flutter/widgets/ListView/itemExtent.html).\nالحل: itemExtent لما كل العناصر بنفس الارتفاع.\nبتحدد itemExtent؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post326",
    "tag": "#326_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 12 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post326.mp4",
    "poster": "videos/post326.jpg",
    "caption": "#326_tricky_job\nبتبني مسار الملف بـ +؟\nPYTHON\nتوثيق Python بيقول إن Path بتتعامل مع المسار كأجزاء وبتختار الفاصل الصح حسب النظام، والـ / بتضم جزء جديد (docs.python.org/3/library/pathlib.html).\nالحل: Path(base) / name بدل جمع نصوص.\nبتستخدم pathlib؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post327",
    "tag": "#327_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 13 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post327.mp4",
    "poster": "videos/post327.jpg",
    "caption": "#327_tricky_job\nبتحاول تحدّث صف مش موجود؟\nSQL\nتوثيق PostgreSQL بيقول إن ON CONFLICT بتحدد إجراء بديل لما الإدخال يتعارض مع قيد فريد، وexcluded بيشير للصف اللي كان هيتدخل (postgresql.org/docs/current/sql-insert.html).\nالحل: INSERT ... ON CONFLICT (id) DO UPDATE.\nبتعمل upsert إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post328",
    "tag": "#328_tricky_job",
    "topic": "GIT",
    "date": "الخميس 14 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post328.mp4",
    "poster": "videos/post328.jpg",
    "caption": "#328_tricky_job\nعايز تنقل commit واحد لبرانش تاني؟\nGIT\nتوثيق Git بيقول إن git cherry-pick بياخد التغيير اللي عمله commit معيّن ويعيد تطبيقه على الفرع الحالي كـ commit جديد (git-scm.com/docs/git-cherry-pick).\nالحل: git cherry-pick <hash> بدل merge كامل.\nاستخدمت cherry-pick؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post329",
    "tag": "#329_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 15 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post329.mp4",
    "poster": "videos/post329.jpg",
    "caption": "#329_tricky_job\nبتعمل JS عشان تعرف إن الحقل مليان؟\nCSS\nMDN بيشرح إن :has() بتختار العنصر لو فيه عنصر جواه بيحقق المحدد اللي بين الأقواس، فبتقدر تعتمد على حالة الابن (developer.mozilla.org/en-US/docs/Web/CSS/:has).\nالحل: :has() على الأب بدل مستمعين على كل حقل.\nجربت :has()؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post330",
    "tag": "#330_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 16 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post330.mp4",
    "poster": "videos/post330.jpg",
    "caption": "#330_tricky_job\nالصفر بيتحوّل لقيمة افتراضية؟\nJAVASCRIPT\nMDN بيشرح إن ?? بترجّع الطرف اليمين بس لو الشمال null أو undefined، مش مع باقي القيم اللي بتتحسب false (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing).\nالحل: ?? لما الصفر أو النص الفاضي قيمة صحيحة.\nبتفرّق بينهم؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post331",
    "tag": "#331_tricky_job",
    "topic": "DART",
    "date": "الأحد 17 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post331.mp4",
    "poster": "videos/post331.jpg",
    "caption": "#331_tricky_job\nبتعمل helper class لدوال بسيطة؟\nDART\nتوثيق Dart بيقول إن extension بتضيف أعضاء لنوع موجود من غير ما تغيّره ولا تعمل كلاس جديد (dart.dev/language/extension-methods).\nالحل: extension on String بدل كلاس أدوات.\nبتستخدم extensions؟\n#Neo #tricky_job #Dart #Flutter #CleanCode"
  },
  {
    "id": "post332",
    "tag": "#332_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 18 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post332.mp4",
    "poster": "videos/post332.jpg",
    "caption": "#332_tricky_job\nالحركة بتأثر على سكرول الليستة؟\nFLUTTER\nتوثيق Flutter بيقول إن RepaintBoundary بتخلي الابن في طبقة رسم منفصلة، فلما الابن يتغير الأب مش بيتعاد رسمه (api.flutter.dev/flutter/widgets/RepaintBoundary-class.html).\nالحل: RepaintBoundary حوالين الجزء اللي بيتحرك لوحده.\nبتستخدم RepaintBoundary؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post333",
    "tag": "#333_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 19 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post333.mp4",
    "poster": "videos/post333.jpg",
    "caption": "#333_tricky_job\nبتعمل try/except فاضي عشان تتجاهل خطأ؟\nPYTHON\nتوثيق Python بيقول إن contextlib.suppress بتتجاهل الاستثناءات المحددة اللي بتحصل جوه بلوك with وترجّع التحكم بعد البلوك (docs.python.org/3/library/contextlib.html#contextlib.suppress).\nالحل: with suppress(FileNotFoundError): بدل try/except pass.\nبتستخدم suppress؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post334",
    "tag": "#334_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 20 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post334.mp4",
    "poster": "videos/post334.jpg",
    "caption": "#334_tricky_job\nعايز كذا عدّاد في استعلام واحد؟\nSQL\nتوثيق PostgreSQL بيقول إن جملة FILTER بعد الدالة التجميعية بتحدد الصفوف اللي بتدخل في الحساب بس من غير ما تغيّر باقي الاستعلام (postgresql.org/docs/current/sql-expressions.html#SYNTAX-AGGREGATES).\nالحل: count(*) FILTER (WHERE ...) بدل استعلام لكل حالة.\nجربت FILTER؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post335",
    "tag": "#335_tricky_job",
    "topic": "GIT",
    "date": "الخميس 21 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post335.mp4",
    "poster": "videos/post335.jpg",
    "caption": "#335_tricky_job\nمش عارف أي commit كسر الحاجة؟\nGIT\nتوثيق Git بيقول إن git bisect بيعمل بحث ثنائي بين commit سليم وcommit بايظ وبيختار النسخة اللي في النص كل خطوة (git-scm.com/docs/git-bisect).\nالحل: git bisect start وحدد good وbad وسيبه ينصّف.\nاستخدمت bisect؟\n#Neo #tricky_job #Git #VersionControl #Debugging"
  },
  {
    "id": "post336",
    "tag": "#336_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 22 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post336.mp4",
    "poster": "videos/post336.jpg",
    "caption": "#336_tricky_job\nالصورة بتاخد مساحة غلط قبل التحميل؟\nCSS\nMDN بيشرح إن aspect-ratio بتحدد نسبة العرض للارتفاع للعنصر، فالمتصفح بيحجز المساحة قبل ما الصورة تتحمّل (developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio).\nالحل: aspect-ratio مع object-fit بدل ارتفاع ثابت.\nبتحدد النسبة؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post337",
    "tag": "#337_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "السبت 23 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post337.mp4",
    "poster": "videos/post337.jpg",
    "caption": "#337_tricky_job\nالدالة بتتنفذ وهي مش محتاجة؟\nBASIC PROGRAMMING\nMDN بيشرح إن && بتوقف التقييم عند أول قيمة falsy وبترجّعها، والطرف اليمين مش بيتنفّذ أصلاً (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND).\nالحل: && لما الطرف التاني مش آمن يتنفّذ لوحده.\nبتحسب ترتيب الشروط؟\n#Neo #tricky_job #Programming #CleanCode #DevTips"
  },
  {
    "id": "post338",
    "tag": "#338_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 24 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post338.mp4",
    "poster": "videos/post338.jpg",
    "caption": "#338_tricky_job\nبتعمل setState للشاشة كلها لرقم واحد؟\nFLUTTER\nتوثيق Flutter بيقول إن ValueListenableBuilder بتسمع على ValueNotifier وبتعيد بناء الجزء اللي جواها بس لما القيمة تتغير (api.flutter.dev/flutter/widgets/ValueListenableBuilder-class.html).\nالحل: ValueNotifier مع ValueListenableBuilder بدل setState للصفحة.\nبتستخدم ValueNotifier؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post339",
    "tag": "#339_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 25 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post339.mp4",
    "poster": "videos/post339.jpg",
    "caption": "#339_tricky_job\nالكارد مش عارف عرضه؟\nFLUTTER\nتوثيق Flutter بيقول إن LayoutBuilder بتبني الابن بالقيود اللي جاية من الأب، وbox.maxWidth هو العرض المتاح فعلاً (api.flutter.dev/flutter/widgets/LayoutBuilder-class.html).\nالحل: LayoutBuilder وخد العرض من maxWidth بدل الشاشة.\nبتستخدم LayoutBuilder؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post340",
    "tag": "#340_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 26 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post340.mp4",
    "poster": "videos/post340.jpg",
    "caption": "#340_tricky_job\nبتلف بـ range وتجيب العنصر بالفهرس؟\nPYTHON\nتوثيق Python بيقول إن enumerate بترجّع أزواج (فهرس، قيمة) من أي iterable، وتقدر تحدد بداية العد من start (docs.python.org/3/library/functions.html#enumerate).\nالحل: for i, item in enumerate(items) بدل range(len()).\nبتستخدم enumerate؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post341",
    "tag": "#341_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 27 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post341.mp4",
    "poster": "videos/post341.jpg",
    "caption": "#341_tricky_job\nعايز ترتيب جوه كل مجموعة؟\nSQL\nتوثيق PostgreSQL بيقول إن OVER بتحدد نافذة الصفوف اللي بتتحسب عليها الدالة، وPARTITION BY بتقسّمها لمجموعات (postgresql.org/docs/current/tutorial-window.html).\nالحل: row_number() OVER (PARTITION BY ... ORDER BY ...) بدل الترتيب في التطبيق.\nبتستخدم window functions؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post342",
    "tag": "#342_tricky_job",
    "topic": "GIT",
    "date": "الخميس 28 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post342.mp4",
    "poster": "videos/post342.jpg",
    "caption": "#342_tricky_job\nمحتاج تلغي commit من غير ما تمسح التاريخ؟\nGIT\nتوثيق Git بيقول إن git revert بيعمل commit جديد بيلغي تغيير commit قديم، فالتاريخ اللي اتنشر مابيتغيّرش (git-scm.com/docs/git-revert).\nالحل: git revert <hash> على الفروع المشتركة، وreset للمحلي بس.\nبتستخدم revert ولا reset؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post343",
    "tag": "#343_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 29 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post343.mp4",
    "poster": "videos/post343.jpg",
    "caption": "#343_tricky_job\nبتحط margin بين كل عنصر؟\nCSS\nMDN بيشرح إن gap بتحدد المسافة بين صفوف وأعمدة العناصر في flex وgrid، ومن غير أي مسافة على الأطراف (developer.mozilla.org/en-US/docs/Web/CSS/gap).\nالحل: gap على الحاوية بدل margin على كل عنصر.\nبتستخدم gap؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post344",
    "tag": "#344_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 30 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post344.mp4",
    "poster": "videos/post344.jpg",
    "caption": "#344_tricky_job\nالطلب لسه راجع بعد ما المشترك قفل؟\nJAVASCRIPT\nMDN بيشرح إن AbortController بتبعت إشارة signal للطلب، ولما تنادي abort بيتلغي الـ fetch وبيترمي AbortError (developer.mozilla.org/en-US/docs/Web/API/AbortController).\nالحل: signal مع AbortController وabort في الـ cleanup.\nبتلغي الطلبات القديمة؟\n#Neo #tricky_job #JavaScript #WebDev #AsyncJS"
  },
  {
    "id": "post345",
    "tag": "#345_tricky_job",
    "topic": "DART",
    "date": "الأحد 31 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post345.mp4",
    "poster": "videos/post345.jpg",
    "caption": "#345_tricky_job\nبتستنى فيوتشر ورا فيوتشر؟\nDART\nتوثيق Dart بيقول إن Future.wait بتستنى لستة فيوتشرز مع بعض وترجّع ليستة نتايجهم بنفس الترتيب (api.dart.dev/stable/dart-async/Future/wait.html).\nالحل: Future.wait للطلبات المستقلة بدل await ورا await.\nبتوازي طلباتك؟\n#Neo #tricky_job #Dart #AsyncDart #Performance"
  },
  {
    "id": "post346",
    "tag": "#346_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 1 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post346.mp4",
    "poster": "videos/post346.jpg",
    "caption": "#346_tricky_job\nالمحتوى داخل تحت النوتش؟\nFLUTTER\nتوثيق Flutter بيقول إن SafeArea بتضيف حشو حوالين الابن بقدر منطقة الأمان اللي بيحددها النظام (api.flutter.dev/flutter/widgets/SafeArea-class.html).\nالحل: SafeArea حوالين محتوى الشاشة الأساسي.\nبتستخدم SafeArea؟\n#Neo #tricky_job #Flutter #FlutterDev #MobileDev"
  },
  {
    "id": "post347",
    "tag": "#347_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 2 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post347.mp4",
    "poster": "videos/post347.jpg",
    "caption": "#347_tricky_job\nبتطبع اسم المتغير وقيمته مرتين؟\nPYTHON\nتوثيق Python بيقول إن علامة = بعد التعبير جوه الـ f-string بتطبع نص التعبير نفسه وبعده قيمته (docs.python.org/3/reference/lexical_analysis.html#f-strings).\nالحل: f'{var = }' بدل كتابة الاسم في كل print.\nجربت الـ = في الـ f-string؟\n#Neo #tricky_job #Python #LearnPython #Debugging"
  },
  {
    "id": "post348",
    "tag": "#348_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 3 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post348.mp4",
    "poster": "videos/post348.jpg",
    "caption": "#348_tricky_job\nبتخمّن الاستعلام بطيء ليه؟\nSQL\nتوثيق PostgreSQL بيقول إن EXPLAIN ANALYZE بينفّذ الاستعلام فعلاً وبيطبع الخطة مع الوقت الحقيقي لكل خطوة (postgresql.org/docs/current/using-explain.html).\nالحل: EXPLAIN ANALYZE قبل أي فهرس جديد.\nبتقرا الخطة؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post349",
    "tag": "#349_tricky_job",
    "topic": "GIT",
    "date": "الخميس 4 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post349.mp4",
    "poster": "videos/post349.jpg",
    "caption": "#349_tricky_job\nمسحت برانش بالغلط؟\nGIT\nتوثيق Git بيقول إن git reflog بيسجّل كل حركة للـ HEAD، فتقدر ترجّع commit كان على برانش اتمسح (git-scm.com/docs/git-reflog).\nالحل: git reflog وشوف آخر commit قبل الحذف.\nاستخدمت reflog قبل كده؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post350",
    "tag": "#350_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 5 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post350.mp4",
    "poster": "videos/post350.jpg",
    "caption": "#350_tricky_job\nالسكرول بيوقف في نص الكارت؟\nCSS\nMDN بيشرح إن scroll-snap-type على الحاوية بتخلي السكرول يقف عند نقاط snap، وscroll-snap-align بتحدد النقطة في العنصر (developer.mozilla.org/en-US/docs/Web/CSS/scroll-snap-type).\nالحل: scroll-snap-type مع scroll-snap-align على العناصر.\nبتستخدم scroll-snap؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post351",
    "tag": "#351_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "السبت 6 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post351.mp4",
    "poster": "videos/post351.jpg",
    "caption": "#351_tricky_job\nالحساب بيطلع غلط من غير سبب؟\nBASIC PROGRAMMING\nMDN بيشرح إن العوامل بتتنفّذ بترتيب أسبقية ثابت (الضرب قبل الجمع)، والأقواس بتغيّر الترتيب ده (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence).\nالحل: أقواس صريحة في أي تعبير فيه أكتر من عملية.\nبتكتب أقواس زيادة؟\n#Neo #tricky_job #Programming #CleanCode #DevTips"
  },
  {
    "id": "post352",
    "tag": "#352_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 7 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post352.mp4",
    "poster": "videos/post352.jpg",
    "caption": "#352_tricky_job\nبتعمل أنيميشن يدوي لتغيير حجم؟\nFLUTTER\nتوثيق Flutter بيقول إن AnimatedContainer بتحرّك القيم اللي بتتغير (الحجم واللون والحواف) على المدة المحددة من غير controller (api.flutter.dev/flutter/widgets/AnimatedContainer-class.html).\nالحل: AnimatedContainer بدل Container لما القيمة بتتغير.\nبتستخدم implicit animations؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post353",
    "tag": "#353_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 8 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post353.mp4",
    "poster": "videos/post353.jpg",
    "caption": "#353_tricky_job\nالانتقال بين الشاشات فجائي؟\nFLUTTER\nتوثيق Flutter بيقول إن Hero بتعمل حركة للعنصر بين صفحتين لما الاتنين يكون ليهم نفس الـ tag (api.flutter.dev/flutter/widgets/Hero-class.html).\nالحل: Hero بنفس الـ tag في الصفحتين.\nبتستخدم Hero؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post354",
    "tag": "#354_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 9 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post354.mp4",
    "poster": "videos/post354.jpg",
    "caption": "#354_tricky_job\nبتضّم ليستتين بطولين مختلفين؟\nPYTHON\nتوثيق Python بيقول إن zip بـ strict=True بترمي ValueError لو المتتاليات مش بنفس الطول (docs.python.org/3/library/functions.html#zip).\nالحل: zip(..., strict=True) لما الطولين لازم يتساووا.\nبتستخدم strict؟\n#Neo #tricky_job #Python #LearnPython #Debugging"
  },
  {
    "id": "post355",
    "tag": "#355_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 10 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post355.mp4",
    "poster": "videos/post355.jpg",
    "caption": "#355_tricky_job\nالمبلغ بيطلع كسور غريبة؟\nSQL\nتوثيق PostgreSQL بيقول إن numeric بتخزن القيم العشرية بدقة تامة، وreal وdouble precision بيخزنوا تقريب (postgresql.org/docs/current/datatype-numeric.html).\nالحل: numeric للفلوس، وfloat للقياسات التقريبية بس.\nبتخزن الفلوس إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post356",
    "tag": "#356_tricky_job",
    "topic": "GIT",
    "date": "الخميس 11 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post356.mp4",
    "poster": "videos/post356.jpg",
    "caption": "#356_tricky_job\nبترجع لإصدار قديم ومش لاقيه؟\nGIT\nتوثيق Git بيقول إن git tag -a بيعمل tag معنون فيه رسالة وبيثبّت على commit معيّن وبيفضل ثابت (git-scm.com/docs/git-tag).\nالحل: git tag -a vX.Y -m '...' مع push للـ tag.\nبتعمل tags؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post357",
    "tag": "#357_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 12 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post357.mp4",
    "poster": "videos/post357.jpg",
    "caption": "#357_tricky_job\nالصورة متمططة في الكارت؟\nCSS\nMDN بيشرح إن object-fit بتحدد إزاي محتوى العنصر يتملا الصندوق من غير ما تتغيّر نسبته، زي cover وcontain (developer.mozilla.org/en-US/docs/Web/CSS/object-fit).\nالحل: object-fit: cover مع ارتفاع ثابت للصندوق.\nبتستخدم object-fit؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post358",
    "tag": "#358_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 13 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post358.mp4",
    "poster": "videos/post358.jpg",
    "caption": "#358_tricky_job\nبتعمل map وبعدها flat؟\nJAVASCRIPT\nMDN بيشرح إن flatMap بتعمل map لكل عنصر وبتفكّ النتيجة مستوى واحد في نفس الخطوة (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flatMap).\nالحل: flatMap بدل map ثم flat.\nبتستخدم flatMap؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post359",
    "tag": "#359_tricky_job",
    "topic": "DART",
    "date": "الأحد 14 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post359.mp4",
    "poster": "videos/post359.jpg",
    "caption": "#359_tricky_job\nبتحسب القيمة في constructor وخلاص؟\nDART\nتوثيق Dart بيقول إن late final بتأجّل التهيئة لأول قراءة، والقيمة بتتحسب مرة واحدة بس (dart.dev/language/variables).\nالحل: late final للحقول الغالية اللي مش بتتقرا دايماً.\nبتستخدم late؟\n#Neo #tricky_job #Dart #Flutter #Performance"
  },
  {
    "id": "post360",
    "tag": "#360_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 15 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post360.mp4",
    "poster": "videos/post360.jpg",
    "caption": "#360_tricky_job\nعايز المستخدم يحدّث بالسحب؟\nFLUTTER\nتوثيق Flutter بيقول إن RefreshIndicator بتعمل سحب للتحديث وبتنادي onRefresh، والسبينر بيفضل لحد ما الـ Future يخلص (api.flutter.dev/flutter/material/RefreshIndicator-class.html).\nالحل: RefreshIndicator حوالين الليستة وonRefresh بيرجّع Future.\nبتعمل pull to refresh؟\n#Neo #tricky_job #Flutter #FlutterDev #MobileDev"
  },
  {
    "id": "post361",
    "tag": "#361_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 16 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post361.mp4",
    "poster": "videos/post361.jpg",
    "caption": "#361_tricky_job\nبتشيل البداية بـ replace؟\nPYTHON\nتوثيق Python بيقول إن removeprefix بتشيل البادئة من أول النص بس، ولو مش موجودة بترجّع النص زي ما هو (docs.python.org/3/library/stdtypes.html#str.removeprefix).\nالحل: removeprefix وremovesuffix بدل replace للبادئة.\nكنت بتستخدم replace؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post362",
    "tag": "#362_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 17 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post362.mp4",
    "poster": "videos/post362.jpg",
    "caption": "#362_tricky_job\nالصفحة التانية بتكرر صفوف؟\nSQL\nتوثيق PostgreSQL بيقول إن LIMIT مع OFFSET لازم يقرا الصفوف اللي اتخطّيتها، والترقيم بالـ keyset بيكمّل من قيمة آخر صف (postgresql.org/docs/current/queries-limit.html).\nالحل: WHERE created_at < آخر قيمة بدل OFFSET.\nبتعمل ترقيم إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post363",
    "tag": "#363_tricky_job",
    "topic": "GIT",
    "date": "الخميس 18 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post363.mp4",
    "poster": "videos/post363.jpg",
    "caption": "#363_tricky_job\nملفات مش عارف جت منين؟\nGIT\nتوثيق Git بيقول إن git clean بيشيل الملفات غير المتتبعة، و-n بيعرض اللي هيتشال من غير ما يمسح (git-scm.com/docs/git-clean).\nالحل: git clean -nd قبل git clean -fd.\nبتستخدم clean؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post364",
    "tag": "#364_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 19 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post364.mp4",
    "poster": "videos/post364.jpg",
    "caption": "#364_tricky_job\nبتكتب top وright وbottom وleft؟\nCSS\nMDN بيشرح إن inset هي اختصار لـ top وright وbottom وleft بنفس ترتيب قيم الحشو (developer.mozilla.org/en-US/docs/Web/CSS/inset).\nالحل: inset: 0 بدل الأربعة مع بعض.\nبتستخدم inset؟\n#Neo #tricky_job #CSS #WebDev #CleanCode"
  },
  {
    "id": "post365",
    "tag": "#365_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 20 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post365.mp4",
    "poster": "videos/post365.jpg",
    "caption": "#365_tricky_job\nالنسخة بتتغير مع الأصل؟\nJAVASCRIPT\nMDN بيشرح إن structuredClone بتعمل نسخة عميقة من الكائن، فالمراجع الجوه بتتنسخ مش بتتشارك (developer.mozilla.org/en-US/docs/Web/API/structuredClone).\nالحل: structuredClone بدل spread للكائنات المتداخلة.\nبتنسخ الحالة إزاي؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post366",
    "tag": "#366_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأحد 21 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post366.mp4",
    "poster": "videos/post366.jpg",
    "caption": "#366_tricky_job\nبتشيل من الليستة وانت بتلف عليها؟\nBASIC PROGRAMMING\nMDN بيشرح إن splice بتغيّر المصفوفة نفسها، فلو بتلف عليها في نفس الوقت العناصر بتتزحلق وبتتخطى (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice).\nالحل: filter لبناء ليستة جديدة بدل التعديل أثناء اللف.\nبتحصل معاك؟\n#Neo #tricky_job #Programming #CleanCode #DevTips"
  },
  {
    "id": "post367",
    "tag": "#367_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 22 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post367.mp4",
    "poster": "videos/post367.jpg",
    "caption": "#367_tricky_job\nالتبديل بين التابات بيبطّأ؟\nFLUTTER\nتوثيق Flutter بيقول إن IndexedStack بتبني كل الأبناء وبتعرض واحد بس حسب index، فحالة كل صفحة بتفضل محفوظة (api.flutter.dev/flutter/widgets/IndexedStack-class.html).\nالحل: IndexedStack للتابات اللي محتاجة تحتفظ بحالتها.\nبتستخدم IndexedStack؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post368",
    "tag": "#368_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 23 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post368.mp4",
    "poster": "videos/post368.jpg",
    "caption": "#368_tricky_job\nبتعدّ التكرارات بديكشنري؟\nPYTHON\nتوثيق Python بيقول إن Counter بتحسب تكرار العناصر وبتديك most_common للترتيب (docs.python.org/3/library/collections.html#collections.Counter).\nالحل: Counter(words) بدل العد اليدوي.\nبتستخدم Counter؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post369",
    "tag": "#369_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 24 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post369.mp4",
    "poster": "videos/post369.jpg",
    "caption": "#369_tricky_job\nمحتاج الـ id بعد الإدخال؟\nSQL\nتوثيق PostgreSQL بيقول إن RETURNING بترجّع الأعمدة من الصفوف اللي اتأثرت في نفس أمر الإدخال (postgresql.org/docs/current/dml-returning.html).\nالحل: RETURNING id بدل استعلام تاني بعد الإدخال.\nبتستخدم RETURNING؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post370",
    "tag": "#370_tricky_job",
    "topic": "GIT",
    "date": "الخميس 25 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post370.mp4",
    "poster": "videos/post370.jpg",
    "caption": "#370_tricky_job\nالـ commits باسم غلط؟\nGIT\nتوثيق Git بيقول إن user.name وuser.email هما اللي بيتكتبوا كصاحب الـ commit، و--global بيطبقهم على كل المستودعات (git-scm.com/docs/git-config).\nالحل: git config --global user.name وuser.email قبل أول commit.\nظبطت الإعدادات؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post371",
    "tag": "#371_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 26 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post371.mp4",
    "poster": "videos/post371.jpg",
    "caption": "#371_tricky_job\nالفوكس بيبان وانت بتستخدم الماوس؟\nCSS\nMDN بيشرح إن :focus-visible بتطابق الفوكس اللي المتصفح بيحسب إنه محتاج مؤشر واضح، وده غالباً الكيبورد مش الكليك (developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible).\nالحل: :focus-visible بدل :focus لحلقة الفوكس.\nبتستخدم :focus-visible؟\n#Neo #tricky_job #CSS #WebDev #Accessibility"
  },
  {
    "id": "post372",
    "tag": "#372_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 27 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post372.mp4",
    "poster": "videos/post372.jpg",
    "caption": "#372_tricky_job\nبتبني الكويري سترينج بإيدك؟\nJAVASCRIPT\nMDN بيشرح إن URLSearchParams بتتعامل مع باراميترات الـ query وبتعمل الترميز الصحيح للقيم (developer.mozilla.org/en-US/docs/Web/API/URLSearchParams).\nالحل: URLSearchParams بدل تجميع النص بإيدك.\nبتستخدمها؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post373",
    "tag": "#373_tricky_job",
    "topic": "DART",
    "date": "الأحد 28 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post373.mp4",
    "poster": "videos/post373.jpg",
    "caption": "#373_tricky_job\nبتبني Stream بإضافة يدوية؟\nDART\nتوثيق Dart بيقول إن دالة async* بترجّع Stream وبتستخدم yield لتبعت القيم واحدة واحدة (dart.dev/language/functions#generators).\nالحل: async* مع yield بدل StreamController.\nبتستخدم async*؟\n#Neo #tricky_job #Dart #AsyncDart #CleanCode"
  },
  {
    "id": "post374",
    "tag": "#374_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 29 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post374.mp4",
    "poster": "videos/post374.jpg",
    "caption": "#374_tricky_job\nالصفوف مش بتتساوى في الطول؟\nFLUTTER\nتوثيق Flutter بيقول إن IntrinsicHeight بتخلي الابن ياخد ارتفاعه الطبيعي وبتساوي عناصر الصف على أطولهم (api.flutter.dev/flutter/widgets/IntrinsicHeight-class.html).\nالحل: IntrinsicHeight حوالين Row لما العناصر لازم تتساوى.\nبتستخدمها؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post375",
    "tag": "#375_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 30 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post375.mp4",
    "poster": "videos/post375.jpg",
    "caption": "#375_tricky_job\nبتعمل if key in dict قبل كل إضافة؟\nPYTHON\nتوثيق Python بيقول إن setdefault بترجّع القيمة الموجودة، ولو المفتاح مش موجود بتحط القيمة الافتراضية وترجّعها (docs.python.org/3/library/stdtypes.html#dict.setdefault).\nالحل: d.setdefault(k, []).append(v) بدل الشرط.\nبتستخدمها؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post376",
    "tag": "#376_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 1 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post376.mp4",
    "poster": "videos/post376.jpg",
    "caption": "#376_tricky_job\nعايز مجاميع جزئية وإجمالي؟\nSQL\nتوثيق PostgreSQL بيقول إن GROUPING SETS بتحدد أكتر من مجموعة تجميع في نفس الاستعلام فبترجّع المجاميع الجزئية والإجمالي مع بعض (postgresql.org/docs/current/queries-table-expressions.html).\nالحل: GROUPING SETS بدل استعلام لكل مستوى.\nجربتها؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post377",
    "tag": "#377_tricky_job",
    "topic": "GIT",
    "date": "الخميس 2 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post377.mp4",
    "poster": "videos/post377.jpg",
    "caption": "#377_tricky_job\nمش عارف مين كتب إيه؟\nGIT\nتوثيق Git بيقول إن git shortlog بيجمّع الـ commits حسب الكاتب، و-sn بيديك العدد بس مرتّب (git-scm.com/docs/git-shortlog).\nالحل: git shortlog -sn بدل العد اليدوي.\nبتستخدمه؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post378",
    "tag": "#378_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 3 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post378.mp4",
    "poster": "videos/post378.jpg",
    "caption": "#378_tricky_job\nالوضع الليلي بيتظبط إزاي؟\nCSS\nMDN بيشرح إن @media (prefers-color-scheme: dark) بتطبق القواعد لما المستخدم يختار الوضع الغامق في نظامه (developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme).\nالحل: media query للوضع الغامق بدل لون واحد.\nبتدعم الوضع الليلي؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post379",
    "tag": "#379_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 4 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post379.mp4",
    "poster": "videos/post379.jpg",
    "caption": "#379_tricky_job\nبتلف على الليستة عشان تعرف فيها عنصر؟\nJAVASCRIPT\nMDN بيشرح إن some بترجّع true عند أول عنصر بيحقق الشرط وبتوقف المرور، وevery بتوقف عند أول عنصر مش محقق (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/some).\nالحل: some وevery بدل متغير وfor كامل.\nبتستخدمهم؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post380",
    "tag": "#380_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأحد 5 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post380.mp4",
    "poster": "videos/post380.jpg",
    "caption": "#380_tricky_job\nكل الكولباك بياخد آخر قيمة؟\nBASIC PROGRAMMING\nMDN بيشرح إن let بتعمل ربط جديد لكل دورة في الـ for، بينما var متغير واحد بتشاركه كل الكولباكس (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let).\nالحل: let في اللوب بدل var لما فيه كولباك.\nحصلت معاك؟\n#Neo #tricky_job #Programming #CleanCode #DevTips"
  },
  {
    "id": "post381",
    "tag": "#381_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 6 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post381.mp4",
    "poster": "videos/post381.jpg",
    "caption": "#381_tricky_job\nالحواف المدوّرة مش بتشتغل مع الصورة؟\nFLUTTER\nتوثيق Flutter بيقول إن ClipRRect بتقص الابن على شكل مستطيل بحواف مدوّرة، فالحدود بتطبق على المحتوى نفسه (api.flutter.dev/flutter/widgets/ClipRRect-class.html).\nالحل: ClipRRect حوالين الصورة بدل decoration على الحاوية.\nبتستخدم ClipRRect؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post382",
    "tag": "#382_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 7 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post382.mp4",
    "poster": "videos/post382.jpg",
    "caption": "#382_tricky_job\nبتجمّع عناصر متجاورة بإيدك؟\nPYTHON\nتوثيق Python بيقول إن groupby بتجمّع العناصر المتجاورة اللي ليها نفس المفتاح في مجموعات، فالمدخل لازم يكون مرتّب بالمفتاح ده (docs.python.org/3/library/itertools.html#itertools.groupby).\nالحل: groupby(data, key=...) بدل المقارنة اليدوية.\nبتستخدم groupby؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post383",
    "tag": "#383_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 8 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post383.mp4",
    "poster": "videos/post383.jpg",
    "caption": "#383_tricky_job\nالاستعلام بطيء بعد حذف كتير؟\nSQL\nتوثيق PostgreSQL بيقول إن VACUUM بيسترجع المساحة اللي خدتها الصفوف المحذوفة، وANALYZE بيحدّث إحصاءات المخطط اللي بيتعتمد عليها (postgresql.org/docs/current/sql-vacuum.html).\nالحل: VACUUM ANALYZE بعد الحذف الكبير.\nبتعمل vacuum؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post384",
    "tag": "#384_tricky_job",
    "topic": "GIT",
    "date": "الخميس 9 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post384.mp4",
    "poster": "videos/post384.jpg",
    "caption": "#384_tricky_job\nبتدوّر على commit برسالة معينة؟\nGIT\nتوثيق Git بيقول إن --grep بيفلتر الـ commits اللي رسالتها بتطابق النمط، و-i بتتجاهل حالة الحروف (git-scm.com/docs/git-log).\nالحل: git log --grep='...' -i بدل تمرير المخرجات على grep.\nبتستخدم --grep؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post385",
    "tag": "#385_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 10 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post385.mp4",
    "poster": "videos/post385.jpg",
    "caption": "#385_tricky_job\nبتعمل layout بكود كتير؟\nCSS\nMDN بيشرح إن grid-template-areas بترسم الشبكة كنص بأسماء المناطق، وgrid-area بيربط العنصر باسم المنطقة (developer.mozilla.org/en-US/docs/Web/CSS/grid-template-areas).\nالحل: grid-template-areas مع grid-area بدل أرقام الخطوط.\nبتستخدم areas؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post386",
    "tag": "#386_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 11 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post386.mp4",
    "poster": "videos/post386.jpg",
    "caption": "#386_tricky_job\nبتلف على المفاتيح عشان تجيب القيم؟\nJAVASCRIPT\nMDN بيشرح إن Object.entries بترجّع ليستة أزواج [مفتاح، قيمة] للمفاتيح الخاصة بالكائن بس (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries).\nالحل: Object.entries مع for..of بدل for..in.\nبتستخدم entries؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post387",
    "tag": "#387_tricky_job",
    "topic": "DART",
    "date": "الأحد 12 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post387.mp4",
    "poster": "videos/post387.jpg",
    "caption": "#387_tricky_job\nبتكتب نوع الدالة كل مرة؟\nDART\nتوثيق Dart بيقول إن typedef بتدي اسم لنوع دالة، فتقدر تستخدم الاسم بدل كتابة التوقيع كل مرة (dart.dev/language/typedefs).\nالحل: typedef للتواقيع المتكررة.\nبتستخدم typedef؟\n#Neo #tricky_job #Dart #Flutter #CleanCode"
  },
  {
    "id": "post388",
    "tag": "#388_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 13 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post388.mp4",
    "poster": "videos/post388.jpg",
    "caption": "#388_tricky_job\nالديلوج مش بيرجّع اختيار المستخدم؟\nFLUTTER\nتوثيق Flutter بيقول إن showDialog بترجّع Future بالقيمة اللي بيقفل بيها الـ dialog، وnull لو المستخدم قفله من بره (api.flutter.dev/flutter/material/showDialog.html).\nالحل: await showDialog<bool> واستخدم Navigator.pop(context, true).\nبترجّع قيمة من الديلوج؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post389",
    "tag": "#389_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 14 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post389.mp4",
    "poster": "videos/post389.jpg",
    "caption": "#389_tricky_job\nبتحسب الـ property كل مرة؟\nPYTHON\nتوثيق Python بيقول إن cached_property بتحسب القيمة أول مرة وبتخزنها في قاموس الكائن فبترجع نفس القيمة بعد كده (docs.python.org/3/library/functools.html#functools.cached_property).\nالحل: cached_property للحسابات الغالية اللي مبتتغيرش.\nبتستخدمها؟\n#Neo #tricky_job #Python #LearnPython #Performance"
  },
  {
    "id": "post390",
    "tag": "#390_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 15 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post390.mp4",
    "poster": "videos/post390.jpg",
    "caption": "#390_tricky_job\nصفوف بتتعدل مرتين في نفس الوقت؟\nSQL\nتوثيق PostgreSQL بيقول إن FOR UPDATE بتقفل الصفوف المختارة لحد نهاية المعاملة، فأي معاملة تانية بتستنى (postgresql.org/docs/current/sql-select.html).\nالحل: SELECT ... FOR UPDATE حوالين القراءة والكتابة.\nبتستخدم FOR UPDATE؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post391",
    "tag": "#391_tricky_job",
    "topic": "GIT",
    "date": "الخميس 16 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post391.mp4",
    "poster": "videos/post391.jpg",
    "caption": "#391_tricky_job\nالفرع فيه commits صغيرة كتير؟\nGIT\nتوثيق Git بيقول إن merge --squash بتاخد تغييرات الفرع وتحطها في الشغلة الحالية من غير ما تعمل commit دمج أو تسجّل الفرع كأب (git-scm.com/docs/git-merge).\nالحل: git merge --squash ثم commit واحد واضح.\nبتستخدم squash؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post392",
    "tag": "#392_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 17 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post392.mp4",
    "poster": "videos/post392.jpg",
    "caption": "#392_tricky_job\nبتستثني عناصر بقواعد متكررة؟\nCSS\nMDN بيشرح إن :not() بتمثل العنصر اللي مش مطابق للمحدد اللي بين الأقواس، فبتستثنيه من القاعدة (developer.mozilla.org/en-US/docs/Web/CSS/:not).\nالحل: :not() بدل قاعدة استثناء منفصلة.\nبتستخدم :not؟\n#Neo #tricky_job #CSS #WebDev #CleanCode"
  },
  {
    "id": "post393",
    "tag": "#393_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 18 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post393.mp4",
    "poster": "videos/post393.jpg",
    "caption": "#393_tricky_job\nبتعمل replace في لوب عشان تغيّر الكل؟\nJAVASCRIPT\nMDN بيشرح إن replaceAll بتستبدل كل المطابقات للنص أو النمط، مش أول واحدة زي replace مع نص (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replaceAll).\nالحل: replaceAll بدل اللوب على replace.\nبتستخدم replaceAll؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post394",
    "tag": "#394_tricky_job",
    "topic": "BASIC PROGRAMMING",
    "date": "الأحد 19 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post394.mp4",
    "poster": "videos/post394.jpg",
    "caption": "#394_tricky_job\nالشرط بيفشل مع النص الفاضي؟\nBASIC PROGRAMMING\nMDN بيشرح إن القيم الفاضية زي '' و0 وnull وundefined بتتحسب false في الشرط، وباقي القيم true (developer.mozilla.org/en-US/docs/Glossary/Falsy).\nالحل: افحص القيمة اللي انت عايزها بالظبط بدل الاعتماد على truthiness.\nبتفحص إزاي؟\n#Neo #tricky_job #Programming #CleanCode #DevTips"
  },
  {
    "id": "post395",
    "tag": "#395_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 20 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post395.mp4",
    "poster": "videos/post395.jpg",
    "caption": "#395_tricky_job\nالخط بيكبر مع إعدادات النظام؟\nFLUTTER\nتوثيق Flutter بيقول إن MediaQuery.textScalerOf بترجّع معامل تكبير النص اللي المستخدم اختاره في النظام (api.flutter.dev/flutter/widgets/MediaQuery/textScalerOf.html).\nالحل: textScaler بدل أحجام ثابتة، وclamp لو عندك حد.\nبتدعم تكبير الخط؟\n#Neo #tricky_job #Flutter #FlutterDev #Accessibility"
  },
  {
    "id": "post396",
    "tag": "#396_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 21 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post396.mp4",
    "poster": "videos/post396.jpg",
    "caption": "#396_tricky_job\nبتعمل if/elif طويل على الشكل؟\nPYTHON\nتوثيق Python بيقول إن match بتطابق الشكل والقيم في case، وتقدر تفكّ القواميس والليستات جوه النمط (docs.python.org/3/reference/compound_stmts.html#the-match-statement).\nالحل: match/case بدل if/elif المتداخلة على الشكل.\nبتستخدم match؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post397",
    "tag": "#397_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 22 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post397.mp4",
    "poster": "videos/post397.jpg",
    "caption": "#397_tricky_job\nIN بطيء مع ليستة كبيرة؟\nSQL\nتوثيق PostgreSQL بيقول إن EXISTS بتختبر وجود صف واحد على الأقل في الاستعلام الفرعي وبتوقف عند أول تطابق (postgresql.org/docs/current/functions-subquery.html).\nالحل: EXISTS مع شرط ربط بدل IN على ليستة كبيرة.\nبتستخدم أنهي واحدة؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post398",
    "tag": "#398_tricky_job",
    "topic": "GIT",
    "date": "الخميس 23 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post398.mp4",
    "poster": "videos/post398.jpg",
    "caption": "#398_tricky_job\nالريبو بقى تقيل؟\nGIT\nتوثيق Git بيقول إن git gc بيجمّع الأجسام في packfiles وبيشيل اللي مش متوصّل بيه، فبيصغّر المستودع (git-scm.com/docs/git-gc).\nالحل: git gc --prune=now بعد حذف فروع كتير.\nجربت gc؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post399",
    "tag": "#399_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 24 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post399.mp4",
    "poster": "videos/post399.jpg",
    "caption": "#399_tricky_job\nبتحسب اللون الشفاف بإيدك؟\nCSS\nMDN بيشرح إن color-mix() بتمزج لونين بنسبة محددة في مساحة لون معيّنة (developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix).\nالحل: color-mix بدل حساب الشفافية بإيدك.\nجربتها؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post400",
    "tag": "#400_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 25 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post400.mp4",
    "poster": "videos/post400.jpg",
    "caption": "#400_tricky_job\nبتستنى كل الطلبات عشان واحد بس؟\nJAVASCRIPT\nMDN بيشرح إن Promise.race بتحسم بأول promise بتتحل أو بتفشل، وبترجّع نتيجتها هي (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race).\nالحل: Promise.race لما محتاج أسرع مصدر يرد.\nبتستخدم race؟\n#Neo #tricky_job #JavaScript #AsyncJS #WebDev"
  },
  {
    "id": "post401",
    "tag": "#401_tricky_job",
    "topic": "DART",
    "date": "الأحد 26 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post401.mp4",
    "poster": "videos/post401.jpg",
    "caption": "#401_tricky_job\nبتكرر الكود في كلاسات مش بينها وراثة؟\nDART\nتوثيق Dart بيقول إن mixin بتعرّف كود تقدر تضيفه لأكتر من كلاس بكلمة with من غير وراثة (dart.dev/language/mixins).\nالحل: mixin مع with بدل تكرار الكود.\nبتستخدم mixins؟\n#Neo #tricky_job #Dart #Flutter #CleanCode"
  },
  {
    "id": "post402",
    "tag": "#402_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 27 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post402.mp4",
    "poster": "videos/post402.jpg",
    "caption": "#402_tricky_job\nالليستة جوه كولوم بتكسر؟\nFLUTTER\nتوثيق Flutter بيقول إن shrinkWrap بتخلي الليستة تاخد قد محتواها بدل ما تتمدد على المساحة المتاحة (api.flutter.dev/flutter/widgets/ListView/shrinkWrap.html).\nالحل: shrinkWrap للليستة القصيرة جوه كولوم، وSliver للطويلة.\nوقعت في دي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post403",
    "tag": "#403_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 28 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post403.mp4",
    "poster": "videos/post403.jpg",
    "caption": "#403_tricky_job\nبتحلل arguments بإيدك؟\nPYTHON\nتوثيق Python بيقول إن argparse بيحلل الوسائط وبيتحقق من الأنواع وبيولّد رسالة --help تلقائياً (docs.python.org/3/library/argparse.html).\nالحل: ArgumentParser بدل قراءة sys.argv.\nبتستخدم argparse؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post404",
    "tag": "#404_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 29 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post404.mp4",
    "poster": "videos/post404.jpg",
    "caption": "#404_tricky_job\nبترفع داتا سطر سطر؟\nSQL\nتوثيق PostgreSQL بيقول إن COPY بيحمّل صفوف ملف كامل في الجدول مرة واحدة، وده أسرع بكتير من INSERT لكل صف (postgresql.org/docs/current/sql-copy.html).\nالحل: COPY FROM للتحميل الجماعي.\nبتستخدم COPY؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post405",
    "tag": "#405_tricky_job",
    "topic": "CSS",
    "date": "الخميس 30 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post405.mp4",
    "poster": "videos/post405.jpg",
    "caption": "#405_tricky_job\nالسكرول بيكمّل للصفحة؟\nCSS\nMDN بيشرح إن overscroll-behavior بتمنع سلسلة السكرول لما توصل لنهاية العنصر (developer.mozilla.org/en-US/docs/Web/CSS/overscroll-behavior).\nالحل: overscroll-behavior: contain على العناصر اللي بتسكرول لوحدها.\nعانيت منها؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post406",
    "tag": "#406_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الجمعة 31 ديسمبر · 12:00 ظهرًا",
    "video": "videos/post406.mp4",
    "poster": "videos/post406.jpg",
    "caption": "#406_tricky_job\nكل case بينفّذ اللي بعده؟\nJAVASCRIPT\nMDN بيشرح إن switch بتنفّذ من الـ case المطابق وتكمّل على اللي بعده لحد أول break أو نهاية الـ switch (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch).\nالحل: break بعد كل فرع، أو return.\nحصلت معاك؟\n#Neo #tricky_job #JavaScript #CleanCode #DevTips"
  },
    {
    "id": "post407",
    "tag": "#407_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 1 يناير · 12:00 ظهرًا",
    "video": "videos/post407.mp4",
    "poster": "videos/post407.jpg",
    "caption": "#407_tricky_job\nالكيبورد بيفضل مفتوح بعد الإرسال؟\nFLUTTER\nتوثيق Flutter بيقول إن FocusScope.of(context).unfocus() بتشيل الفوكس من العنصر الحالي فالكيبورد بيقفل (api.flutter.dev/flutter/widgets/FocusScope-class.html).\nالحل: unfocus بعد ما تبعت الفورم.\nبتقفل الكيبورد؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
    {
    "id": "post408",
    "tag": "#408_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 2 يناير · 12:00 ظهرًا",
    "video": "videos/post408.mp4",
    "poster": "videos/post408.jpg",
    "caption": "#408_tricky_job\nالليستة الافتراضية بتتشارك بين النسخ؟\nPYTHON\nتوثيق Python بيقول إن default_factory بيتنادى لكل كائن جديد، وده الفرق بينه وبين قيمة افتراضية واحدة بتتشارك (docs.python.org/3/library/dataclasses.html#dataclasses.field).\nالحل: field(default_factory=list) بدل قيمة افتراضية مباشرة.\nوقعت في دي؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
    {
    "id": "post409",
    "tag": "#409_tricky_job",
    "topic": "SQL",
    "date": "الأحد 3 يناير · 12:00 ظهرًا",
    "video": "videos/post409.mp4",
    "poster": "videos/post409.jpg",
    "caption": "#409_tricky_job\nالفهرس بيقفل الجدول؟\nSQL\nتوثيق PostgreSQL بيقول إن CREATE INDEX CONCURRENTLY بتبني الفهرس من غير ما تمنع الكتابة على الجدول، بس بتبقى أبطأ (postgresql.org/docs/current/sql-createindex.html).\nالحل: CONCURRENTLY على الجداول اللي بيتكتب فيها.\nبتستخدم CONCURRENTLY؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
    {
    "id": "post410",
    "tag": "#410_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 4 يناير · 12:00 ظهرًا",
    "video": "videos/post410.mp4",
    "poster": "videos/post410.jpg",
    "caption": "#410_tricky_job\nبتضيف الملف كله وانت عايز جزء منه؟\nGIT\nتوثيق Git بيقول إن git add -p بيعرض التغييرات جزء جزء وبتختار اللي يتضاف، وده بيسمح بـ commit نضيف (git-scm.com/docs/git-add).\nالحل: git add -p واختار الـ hunks.\nبتستخدم -p؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
    {
    "id": "post411",
    "tag": "#411_tricky_job",
    "topic": "CSS",
    "date": "الثلاثاء 5 يناير · 12:00 ظهرًا",
    "video": "videos/post411.mp4",
    "poster": "videos/post411.jpg",
    "caption": "#411_tricky_job\nالسطور بتلزق في بعض؟\nCSS\nMDN بيشرح إن line-height من غير وحدة بتتحسب نسبة من حجم الخط نفسه، فبتفضل متناسبة لما الخط يتغيّر (developer.mozilla.org/en-US/docs/Web/CSS/line-height).\nالحل: line-height: 1.5 أو 1.6 على النص.\nبتحددها؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
    {
    "id": "post412",
    "tag": "#412_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 6 يناير · 12:00 ظهرًا",
    "video": "videos/post412.mp4",
    "poster": "videos/post412.jpg",
    "caption": "#412_tricky_job\nبترجّع -1 وبتقارن بيها؟\nJAVASCRIPT\nMDN بيشرح إن includes بترجّع true أو false، بينما indexOf بترجّع الموضع أو -1 (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes).\nالحل: includes للوجود، وindexOf لما محتاج الموضع.\nبتستخدم أنهي واحدة؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
    {
    "id": "post413",
    "tag": "#413_tricky_job",
    "topic": "DART",
    "date": "الخميس 7 يناير · 12:00 ظهرًا",
    "video": "videos/post413.mp4",
    "poster": "videos/post413.jpg",
    "caption": "#413_tricky_job\nالويدجت بيتبني من جديد كل مرة؟\nDART\nتوثيق Dart بيقول إن الـ const constructor بيعمل كائن ثابت بيتحسب وقت الترجمة، فالنفس التعبير بيرجّع نفس الكائن (dart.dev/language/constructors).\nالحل: const على الويدجت اللي مش بتتغير.\nبتستخدم const؟\n#Neo #tricky_job #Dart #Flutter #Performance"
  },
    {
    "id": "post414",
    "tag": "#414_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 8 يناير · 12:00 ظهرًا",
    "video": "videos/post414.mp4",
    "poster": "videos/post414.jpg",
    "caption": "#414_tricky_job\nبتعمل setState قبل أول بناء؟\nFLUTTER\nتوثيق Flutter بيقول إن addPostFrameCallback بينادي الدالة بعد ما أول إطار يترسم، فالأبعاد بتكون جاهزة (api.flutter.dev/flutter/widgets/WidgetsBinding/addPostFrameCallback.html).\nالحل: addPostFrameCallback بدل setState في initState.\nوقعت في دي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
    {
    "id": "post415",
    "tag": "#415_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 9 يناير · 12:00 ظهرًا",
    "video": "videos/post415.mp4",
    "poster": "videos/post415.jpg",
    "caption": "#415_tricky_job\nبتقيس الوقت بـ time.time؟\nPYTHON\nتوثيق Python بيقول إن perf_counter بترجّع عدّاد بأعلى دقة متاحة وبيتحرك لقدام بس، فمش بيتأثر بتعديل ساعة النظام (docs.python.org/3/library/time.html#time.perf_counter).\nالحل: perf_counter لقياس المدة.\nبتقيس إزاي؟\n#Neo #tricky_job #Python #Performance #Debugging"
  },
    {
    "id": "post416",
    "tag": "#416_tricky_job",
    "topic": "SQL",
    "date": "الأحد 10 يناير · 12:00 ظهرًا",
    "video": "videos/post416.mp4",
    "poster": "videos/post416.jpg",
    "caption": "#416_tricky_job\nمين واخد قفل على الجدول؟\nSQL\nتوثيق PostgreSQL بيقول إن pg_stat_activity فيها صف لكل اتصال وفيه حالته وwait_event_type اللي بيقول مستني إيه (postgresql.org/docs/current/monitoring-stats.html).\nالحل: اقرا pg_stat_activity قبل أي restart.\nبتبص عليها؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
    {
    "id": "post417",
    "tag": "#417_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 11 يناير · 12:00 ظهرًا",
    "video": "videos/post417.mp4",
    "poster": "videos/post417.jpg",
    "caption": "#417_tricky_job\nبتدوّر على استخدام في الكود كله؟\nGIT\nتوثيق Git بيقول إن git grep بيدوّر في الملفات المتتبعة في الـ commit المحدد من غير ما يلمس الملفات المولّدة (git-scm.com/docs/git-grep).\nالحل: git grep بدل grep -r على المجلد.\nبتستخدم git grep؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
    {
    "id": "post418",
    "tag": "#418_tricky_job",
    "topic": "CSS",
    "date": "الثلاثاء 12 يناير · 12:00 ظهرًا",
    "video": "videos/post418.mp4",
    "poster": "videos/post418.jpg",
    "caption": "#418_tricky_job\nالليبل بيفضل فوق الحقل الفاضي؟\nCSS\nMDN بيشرح إن :placeholder-shown بتطابق الحقل اللي لسه بيعرض الـ placeholder، يعني فاضي (developer.mozilla.org/en-US/docs/Web/CSS/:placeholder-shown).\nالحل: :not(:placeholder-shown) لتحريك الليبل.\nجربتها؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
    {
    "id": "post419",
    "tag": "#419_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 13 يناير · 12:00 ظهرًا",
    "video": "videos/post419.mp4",
    "poster": "videos/post419.jpg",
    "caption": "#419_tricky_job\nالتاريخ بيطلع بشكل غريب للمستخدم؟\nJAVASCRIPT\nMDN بيشرح إن Intl.DateTimeFormat بتنسّق التاريخ حسب اللغة والمنطقة اللي بتحددها (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat).\nالحل: Intl.DateTimeFormat بدل تجميع الأرقام.\nبتنسّق التواريخ إزاي؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
    {
    "id": "post420",
    "tag": "#420_tricky_job",
    "topic": "FLUTTER",
    "date": "الخميس 14 يناير · 12:00 ظهرًا",
    "video": "videos/post420.mp4",
    "poster": "videos/post420.jpg",
    "caption": "#420_tricky_job\nالليستة الطويلة بتتقل؟\nFLUTTER\nتوثيق Flutter بيقول إن SliverList بتبني العناصر اللي في الشاشة بس وبتضيف الباقي وقت السكرول (api.flutter.dev/flutter/widgets/SliverList-class.html).\nالحل: CustomScrollView مع SliverList بدل Column جوه ScrollView.\nبتستخدم slivers؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post421",
    "tag": "#421_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 15 يناير · 12:00 ظهرًا",
    "video": "videos/post421.mp4",
    "poster": "videos/post421.jpg",
    "caption": "#421_tricky_job\nالـ FutureBuilder بيعيد الطلب كل مرة؟\nFLUTTER\nتوثيق Flutter بيقول إن الـ future لازم يتعمل قبل build، لأن كل build بيعمل future جديد فالـ FutureBuilder بيرجع لحالة الانتظار (api.flutter.dev/flutter/widgets/FutureBuilder-class.html).\nالحل: اعمل الـ future في initState وابعته للـ builder.\nبتعمل الـ future فين؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post422",
    "tag": "#422_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 16 يناير · 12:00 ظهرًا",
    "video": "videos/post422.mp4",
    "poster": "videos/post422.jpg",
    "caption": "#422_tricky_job\nالكائنات كتير والذاكرة بتخلص؟\nPYTHON\nتوثيق Python بيقول إن __slots__ بتمنع إنشاء __dict__ لكل كائن، فبتوفر ذاكرة لما يكون عندك ملايين الكائنات (docs.python.org/3/reference/datamodel.html#slots).\nالحل: __slots__ في الكلاسات اللي ليها كائنات كتير.\nجربتها؟\n#Neo #tricky_job #Python #LearnPython #Performance"
  },
  {
    "id": "post423",
    "tag": "#423_tricky_job",
    "topic": "SQL",
    "date": "الأحد 17 يناير · 12:00 ظهرًا",
    "video": "videos/post423.mp4",
    "poster": "videos/post423.jpg",
    "caption": "#423_tricky_job\nWHERE مبتقبلش التجميع؟\nSQL\nتوثيق PostgreSQL بيقول إن HAVING بتفلتر المجموعات بعد GROUP BY، أما WHERE فبتفلتر الصفوف قبل التجميع (postgresql.org/docs/current/sql-select.html).\nالحل: HAVING لشروط التجميع.\nبتكتبها صح؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post424",
    "tag": "#424_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 18 يناير · 12:00 ظهرًا",
    "video": "videos/post424.mp4",
    "poster": "videos/post424.jpg",
    "caption": "#424_tricky_job\nعايز تشوف فرع تاني وشغلك لسه ناقص؟\nGIT\nتوثيق Git بيقول إن git stash بيحفظ التغييرات غير الملتزمة ويرجّع الشجرة لحالة آخر commit، وبعدين git stash pop بيرجّعهم (git-scm.com/docs/git-stash).\nالحل: stash قبل التبديل وpop بعده.\nبتستخدم stash؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post425",
    "tag": "#425_tricky_job",
    "topic": "CSS",
    "date": "الثلاثاء 19 يناير · 12:00 ظهرًا",
    "video": "videos/post425.mp4",
    "poster": "videos/post425.jpg",
    "caption": "#425_tricky_job\nبتحط margin على كل عنصر في الـ flex؟\nCSS\nMDN بيشرح إن gap بتحدد المسافة بين عناصر flex من غير ما تضيف مسافة على الحدود الخارجية (developer.mozilla.org/en-US/docs/Web/CSS/gap).\nالحل: gap على الأب بدل margins.\nبتستخدم gap؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post426",
    "tag": "#426_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 20 يناير · 12:00 ظهرًا",
    "video": "videos/post426.mp4",
    "poster": "videos/post426.jpg",
    "caption": "#426_tricky_job\nالـ forEach مش مستني الـ await؟\nJAVASCRIPT\nMDN بيشرح إن forEach مش بتستنى الـ callback اللي بيرجّع Promise، فالكود اللي بعدها بيكمل قبل ما الشغل يخلص (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach).\nالحل: for...of لو محتاج ترتيب.\nوقعت في دي؟\n#Neo #tricky_job #JavaScript #WebDev #Async"
  },
  {
    "id": "post427",
    "tag": "#427_tricky_job",
    "topic": "FLUTTER",
    "date": "الخميس 21 يناير · 12:00 ظهرًا",
    "video": "videos/post427.mp4",
    "poster": "videos/post427.jpg",
    "caption": "#427_tricky_job\nالعناصر بتتبدل مكانها بعد الترتيب؟\nFLUTTER\nتوثيق Flutter بيقول إن الـ keys بتعرّف العنصر لما ترتيب الليستة يتغيّر، فالحالة بتفضل مع العنصر مش مع المكان (api.flutter.dev/flutter/foundation/ValueKey-class.html).\nالحل: ValueKey(id) على كل عنصر.\nبتحط keys؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post428",
    "tag": "#428_tricky_job",
    "topic": "PYTHON",
    "date": "الجمعة 22 يناير · 12:00 ظهرًا",
    "video": "videos/post428.mp4",
    "poster": "videos/post428.jpg",
    "caption": "#428_tricky_job\nالطلبات بتستنى بعض ليه؟\nPYTHON\nتوثيق Python بيقول إن asyncio.gather بتشغّل الـ awaitables في نفس الوقت وبترجّع النتايج بترتيبها (docs.python.org/3/library/asyncio-task.html#asyncio.gather).\nالحل: gather بدل loop بـ await.\nبتستخدم gather؟\n#Neo #tricky_job #Python #Async #Performance"
  },
  {
    "id": "post429",
    "tag": "#429_tricky_job",
    "topic": "SQL",
    "date": "السبت 23 يناير · 12:00 ظهرًا",
    "video": "videos/post429.mp4",
    "poster": "videos/post429.jpg",
    "caption": "#429_tricky_job\nالـ NULL بيضيّع الصف في الشرط؟\nSQL\nتوثيق PostgreSQL بيقول إن COALESCE بترجّع أول قيمة مش NULL، وده بيخلي المقارنة تشمل الصفوف اللي فيها NULL (postgresql.org/docs/current/functions-conditional.html#FUNCTIONS-COALESCE-NVL-IFNULL).\nالحل: COALESCE في الشرط أو IS NOT NULL.\nوقعت في دي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post430",
    "tag": "#430_tricky_job",
    "topic": "CSS",
    "date": "الأحد 24 يناير · 12:00 ظهرًا",
    "video": "videos/post430.mp4",
    "poster": "videos/post430.jpg",
    "caption": "#430_tricky_job\nالـ sticky مش بيلزق؟\nCSS\nMDN بيشرح إن position: sticky بيلزق جوه أقرب حاوية ليها scroll، فلو الأب فيه overflow: hidden الالتصاق بيتلغي (developer.mozilla.org/en-US/docs/Web/CSS/position).\nالحل: شيل overflow: hidden من الأب.\nحصلت معاك؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post431",
    "tag": "#431_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الاثنين 25 يناير · 12:00 ظهرًا",
    "video": "videos/post431.mp4",
    "poster": "videos/post431.jpg",
    "caption": "#431_tricky_job\nالترتيب بيطلع غلط للأرقام؟\nJAVASCRIPT\nMDN بيشرح إن sort من غير دالة مقارنة بتحوّل العناصر لنصوص وبتقارنها أبجدياً، فالترتيب الرقمي بيطلع غلط (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort).\nالحل: sort((a, b) => a - b) للأرقام.\nجربتها؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post432",
    "tag": "#432_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 26 يناير · 12:00 ظهرًا",
    "video": "videos/post432.mp4",
    "poster": "videos/post432.jpg",
    "caption": "#432_tricky_job\nsetState بعد ما الشاشة اتقفلت؟\nFLUTTER\nتوثيق Flutter بيقول إن setState بعد dispose بيرمي خطأ، فلازم تتأكد من mounted بعد أي await قبل تحديث الحالة (api.flutter.dev/flutter/widgets/State/mounted.html).\nالحل: if (!mounted) return بعد الـ await.\nبتعمل التشييك؟\n#Neo #tricky_job #Flutter #FlutterDev #Debug"
  },
  {
    "id": "post433",
    "tag": "#433_tricky_job",
    "topic": "GIT",
    "date": "الأربعاء 27 يناير · 12:00 ظهرًا",
    "video": "videos/post433.mp4",
    "poster": "videos/post433.jpg",
    "caption": "#433_tricky_job\nالملف لسه ظاهر بعد .gitignore؟\nGIT\nتوثيق Git بيقول إن .gitignore بتأثر على الملفات غير المتتبَّعة بس، فلو الملف متتبَّع لازم يتشال من الفهرس بـ git rm --cached (git-scm.com/docs/gitignore).\nالحل: git rm --cached للملف المتتبَّع.\nحصلت معاك؟\n#Neo #tricky_job #Git #VersionControl #Security"
  },
  {
    "id": "post434",
    "tag": "#434_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 28 يناير · 12:00 ظهرًا",
    "video": "videos/post434.mp4",
    "poster": "videos/post434.jpg",
    "caption": "#434_tricky_job\nبتنسى تقفل الملف؟\nPYTHON\nتوثيق Python بيقول إن with بتضمن إن الملف يتقفل حتى لو حصل خطأ جوه البلوك (docs.python.org/3/reference/compound_stmts.html#the-with-statement).\nالحل: with open(...) بدل open ثم close.\nبتستخدم with؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
    {
    "id": "post435",
    "tag": "#435_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 29 يناير · 12:00 ظهرًا",
    "video": "videos/post435.mp4",
    "poster": "videos/post435.jpg",
    "caption": "#435_tricky_job\nالأنيميشن بيسيب استهلاك بعد الخروج؟\nFLUTTER\nتوثيق Flutter بيقول إن AnimationController لازم يتم عمله dispose في dispose بتاع الـ State، وإلا الـ ticker بيفضل شغال (api.flutter.dev/flutter/animation/AnimationController/dispose.html).\nالحل: dispose للكونترولر مع الشاشة.\nبتعمل dispose؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
    {
    "id": "post436",
    "tag": "#436_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 30 يناير · 12:00 ظهرًا",
    "video": "videos/post436.mp4",
    "poster": "videos/post436.jpg",
    "caption": "#436_tricky_job\nبتطبع المتغير ومش عارف قيمته؟\nPYTHON\nتوثيق Python بيقول إن إضافة = بعد التعبير جوه f-string بتطبع اسم التعبير وقيمته مع بعض (docs.python.org/3/reference/lexical_analysis.html#f-strings).\nالحل: f'{x=}' في الـ print.\nجربتها؟\n#Neo #tricky_job #Python #LearnPython #Debug"
  },
    {
    "id": "post437",
    "tag": "#437_tricky_job",
    "topic": "SQL",
    "date": "الأحد 31 يناير · 12:00 ظهرًا",
    "video": "videos/post437.mp4",
    "poster": "videos/post437.jpg",
    "caption": "#437_tricky_job\nمقارنة الصفوف بتفشل مع NULL؟\nSQL\nتوثيق PostgreSQL بيقول إن IS DISTINCT FROM بتقارن وبتعتبر NULL قيمة عادية، عكس <> اللي بترجّع NULL لما يكون فيه NULL (postgresql.org/docs/current/functions-comparison.html).\nالحل: IS DISTINCT FROM بدل <>.\nوقعت في دي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
    {
    "id": "post438",
    "tag": "#438_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 1 فبراير · 12:00 ظهرًا",
    "video": "videos/post438.mp4",
    "poster": "videos/post438.jpg",
    "caption": "#438_tricky_job\nبعّت commit وفيه غلطة صغيرة؟\nGIT\nتوثيق Git بيقول إن git commit --amend بتبدّل آخر commit بواحد جديد، ولو الـ commit اتبعت للريموت لازم force-with-lease بعدها (git-scm.com/docs/git-commit).\nالحل: amend قبل ما تدفع.\nبتستخدم amend؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
    {
    "id": "post439",
    "tag": "#439_tricky_job",
    "topic": "CSS",
    "date": "الثلاثاء 2 فبراير · 12:00 ظهرًا",
    "video": "videos/post439.mp4",
    "poster": "videos/post439.jpg",
    "caption": "#439_tricky_job\nالعنصر الطويل بيكسر الـ flex؟\nCSS\nMDN بيشرح إن عناصر flex ليها min-width: auto افتراضياً، فمبتنكمشش أقل من محتواها، وmin-width: 0 بتسمح بالانكماش (developer.mozilla.org/en-US/docs/Web/CSS/min-width).\nالحل: min-width: 0 على العنصر.\nحصلت معاك؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
    {
    "id": "post440",
    "tag": "#440_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 3 فبراير · 12:00 ظهرًا",
    "video": "videos/post440.mp4",
    "poster": "videos/post440.jpg",
    "caption": "#440_tricky_job\nالكود بيكسر لو الحقل فاضي؟\nJAVASCRIPT\nMDN بيشرح إن ?. بترجّع undefined بدل ما ترمي خطأ لما يكون الجزء اللي قبلها null أو undefined (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining).\nالحل: ?. على المسار اللي ممكن يكون فاضي.\nبتستخدمها؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
    {
    "id": "post441",
    "tag": "#441_tricky_job",
    "topic": "FLUTTER",
    "date": "الخميس 4 فبراير · 12:00 ظهرًا",
    "video": "videos/post441.mp4",
    "poster": "videos/post441.jpg",
    "caption": "#441_tricky_job\nحقل النص بيفضل في الذاكرة؟\nFLUTTER\nتوثيق Flutter بيقول إن TextEditingController لازم يتم عمله dispose، وإن إنشاءه جوه build بيعمل controller جديد كل مرة (api.flutter.dev/flutter/widgets/TextEditingController/dispose.html).\nالحل: controller في initState وdispose في dispose.\nبتعمله فين؟\n#Neo #tricky_job #Flutter #FlutterDev #Debug"
  },
    {
    "id": "post442",
    "tag": "#442_tricky_job",
    "topic": "PYTHON",
    "date": "الجمعة 5 فبراير · 12:00 ظهرًا",
    "video": "videos/post442.mp4",
    "poster": "videos/post442.jpg",
    "caption": "#442_tricky_job\nمقارنة الأرقام العشرية بتفشل؟\nPYTHON\nتوثيق Python بيقول إن math.isclose بتقارن رقمين بتفاوت نسبي أو مطلق بدل المقارنة بالظبط، وده بيحل أخطاء التمثيل العشري (docs.python.org/3/library/math.html#math.isclose).\nالحل: math.isclose بدل ==.\nوقعت في دي؟\n#Neo #tricky_job #Python #Testing #CleanCode"
  },
    {
    "id": "post443",
    "tag": "#443_tricky_job",
    "topic": "SQL",
    "date": "السبت 6 فبراير · 12:00 ظهرًا",
    "video": "videos/post443.mp4",
    "poster": "videos/post443.jpg",
    "caption": "#443_tricky_job\nمسح الجدول بيسيب مساحة مش فاضية؟\nSQL\nتوثيق PostgreSQL بيقول إن TRUNCATE بتمسح كل صفوف الجدول بسرعة من غير مسح صف صف، وبتعيد المساحة (postgresql.org/docs/current/sql-truncate.html).\nالحل: TRUNCATE لو عايز تفضّي الجدول كله.\nبتستخدم إيه؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
    {
    "id": "post444",
    "tag": "#444_tricky_job",
    "topic": "CSS",
    "date": "الأحد 7 فبراير · 12:00 ظهرًا",
    "video": "videos/post444.mp4",
    "poster": "videos/post444.jpg",
    "caption": "#444_tricky_job\nالأنيميشن بيهنج على الموبايل؟\nCSS\nMDN بيشرح إن transform وopacity بيتحركوا على الـ compositor من غير إعادة layout، عكس تغيير width اللي بيعيد حساب الصفحة كل إطار (developer.mozilla.org/en-US/docs/Web/CSS/transform).\nالحل: transform بدل خصائص الليّاوت.\nبتأنيميشن إيه؟\n#Neo #tricky_job #CSS #Performance #Frontend"
  },
    {
    "id": "post445",
    "tag": "#445_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الاثنين 8 فبراير · 12:00 ظهرًا",
    "video": "videos/post445.mp4",
    "poster": "videos/post445.jpg",
    "caption": "#445_tricky_job\nconst مش بيمنع التعديل؟\nJAVASCRIPT\nMDN بيشرح إن const بتمنع إعادة الإسناد للمتغير بس، ومحتوى الكائن لسه بيتغيّر، وObject.freeze هي اللي بتقفل التعديل (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze).\nالحل: Object.freeze للكائن اللي مش بيتغيّر.\nكنت فاكرها كده؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
    {
    "id": "post446",
    "tag": "#446_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الثلاثاء 9 فبراير · 12:00 ظهرًا",
    "video": "videos/post446.mp4",
    "poster": "videos/post446.jpg",
    "caption": "#446_tricky_job\nالرقم بيتحول لصفر؟\nJAVASCRIPT\nMDN بيشرح إن parseInt بتحتاج الأساس تاني باراميتر، ومن غيره بتحاول تخمّنه من شكل النص وده بيعمل نتايج غريبة مع الأصفار في الأول (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt).\nالحل: parseInt(s, 10) دايماً.\nبتحدد الأساس؟\n#Neo #tricky_job #JavaScript #WebDev #Debug"
  },
    {
    "id": "post447",
    "tag": "#447_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 10 فبراير · 12:00 ظهرًا",
    "video": "videos/post447.mp4",
    "poster": "videos/post447.jpg",
    "caption": "#447_tricky_job\nالكود بيكسر لو المفتاح مش موجود؟\nPYTHON\nتوثيق Python بيقول إن dict.get بترجّع None أو القيمة الافتراضية اللي بتحددها لو المفتاح مش موجود، بدل ما ترمي KeyError (docs.python.org/3/library/stdtypes.html#dict.get).\nالحل: get مع قيمة افتراضية.\nبتستخدم get؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
    {
    "id": "post448",
    "tag": "#448_tricky_job",
    "topic": "CSS",
    "date": "الخميس 11 فبراير · 12:00 ظهرًا",
    "video": "videos/post448.mp4",
    "poster": "videos/post448.jpg",
    "caption": "#448_tricky_job\nالعرض بيطلع أكبر من اللي حسبته؟\nCSS\nMDN بيشرح إن box-sizing: border-box بتخلي العرض يشمل البادينج والحدود، فالعنصر بيفضل بنفس العرض المكتوب (developer.mozilla.org/en-US/docs/Web/CSS/box-sizing).\nالحل: box-sizing: border-box على الكل.\nبتستخدمها؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post449",
    "tag": "#449_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 12 فبراير · 12:00 ظهرًا",
    "video": "videos/post449.mp4",
    "poster": "videos/post449.jpg",
    "caption": "#449_tricky_job\nالـ ListView جوه Column مش بيظهر؟\nFLUTTER\nتوثيق Flutter بيقول إن الـ ListView محتاجة طول محدد، وجوه Column الطول غير محدود، فالـ Expanded بتديها المساحة الباقية (api.flutter.dev/flutter/widgets/Expanded-class.html).\nالحل: Expanded حوالين الليستة.\nحصلت معاك؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post450",
    "tag": "#450_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 13 فبراير · 12:00 ظهرًا",
    "video": "videos/post450.mp4",
    "poster": "videos/post450.jpg",
    "caption": "#450_tricky_job\nالوقت بيطلع غلط على السيرفر؟\nPYTHON\nتوثيق Python بيقول إن utcnow بترجّع وقت بلا tzinfo وده اتشال في 3.12، والبديل now(timezone.utc) اللي بيرجّع وقت واعي بالمنطقة (docs.python.org/3/library/datetime.html#datetime.datetime.utcnow).\nالحل: now(timezone.utc) في كل مكان.\nبتستخدم إيه؟\n#Neo #tricky_job #Python #Backend #Debug"
  },
  {
    "id": "post451",
    "tag": "#451_tricky_job",
    "topic": "SQL",
    "date": "الأحد 14 فبراير · 12:00 ظهرًا",
    "video": "videos/post451.mp4",
    "poster": "videos/post451.jpg",
    "caption": "#451_tricky_job\nأول صف بيختلف كل مرة؟\nSQL\nتوثيق PostgreSQL بيقول إن LIMIT من غير ORDER BY بترجّع صفوف بأي ترتيب، فمفيش ضمان إنها نفس الصفوف كل مرة (postgresql.org/docs/current/queries-limit.html).\nالحل: ORDER BY قبل LIMIT دايماً.\nبتكتب ORDER BY؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post452",
    "tag": "#452_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 15 فبراير · 12:00 ظهرًا",
    "video": "videos/post452.mp4",
    "poster": "videos/post452.jpg",
    "caption": "#452_tricky_job\nبتنسى تعمل فرع جديد؟\nGIT\nتوثيق Git بيقول إن git switch -c بتنشئ الفرع وتنقلك له في خطوة واحدة، وهي البديل الأوضح من checkout (git-scm.com/docs/git-switch).\nالحل: switch -c بدل branch ثم checkout.\nبتستخدم switch؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post453",
    "tag": "#453_tricky_job",
    "topic": "CSS",
    "date": "الثلاثاء 16 فبراير · 12:00 ظهرًا",
    "video": "videos/post453.mp4",
    "poster": "videos/post453.jpg",
    "caption": "#453_tricky_job\nالقسم بيطلع أطول من شاشة الموبايل؟\nCSS\nMDN بيشرح إن 100vh بيتحسب على أكبر ارتفاع للمنفذ، أما dvh فبيتغير مع شريط المتصفح الظاهر، فالمحتوى بيفضل جوه الشاشة (developer.mozilla.org/en-US/docs/Web/CSS/length).\nالحل: 100dvh بدل 100vh على الموبايل.\nحصلت معاك؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post454",
    "tag": "#454_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 17 فبراير · 12:00 ظهرًا",
    "video": "videos/post454.mp4",
    "poster": "videos/post454.jpg",
    "caption": "#454_tricky_job\nالمقارنة بترجّع true غلط؟\nJAVASCRIPT\nMDN بيشرح إن == بتحوّل النوعين قبل المقارنة، أما === فبتقارن النوع والقيمة مع بعض من غير تحويل (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality).\nالحل: === في كل مقارنة.\nبتستخدم ==؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post455",
    "tag": "#455_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 18 فبراير · 12:00 ظهرًا",
    "video": "videos/post455.mp4",
    "poster": "videos/post455.jpg",
    "caption": "#455_tricky_job\nتجميع النص في لوب بطيء؟\nPYTHON\nتوثيق Python بيقول إن النصوص ثابتة، فكل + بيعمل نص جديد، وstr.join بتجمعهم في عملية واحدة (docs.python.org/3/library/stdtypes.html#str.join).\nالحل: join بدل + جوه اللوب.\nبتستخدم join؟\n#Neo #tricky_job #Python #LearnPython #Performance"
  },
  {
    "id": "post456",
    "tag": "#456_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 19 فبراير · 12:00 ظهرًا",
    "video": "videos/post456.mp4",
    "poster": "videos/post456.jpg",
    "caption": "#456_tricky_job\nالصور بتاكل الذاكرة؟\nFLUTTER\nتوثيق Flutter بيقول إن cacheWidth بتخلي الصورة تتفك بحجم أصغر قبل ما تتعرض، فبتوفر ذاكرة في الليستات (api.flutter.dev/flutter/widgets/Image/Image.network.html).\nالحل: cacheWidth بحجم العرض الفعلي.\nبتحددها؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post457",
    "tag": "#457_tricky_job",
    "topic": "CSS",
    "date": "السبت 20 فبراير · 12:00 ظهرًا",
    "video": "videos/post457.mp4",
    "poster": "videos/post457.jpg",
    "caption": "#457_tricky_job\nالـ z-index مش شغال؟\nCSS\nMDN بيشرح إن z-index بتأثر على العناصر اللي ليها position غير static، أو عناصر flex وgrid، فمن غير position مالهاش تأثير (developer.mozilla.org/en-US/docs/Web/CSS/z-index).\nالحل: position قبل z-index.\nوقعت في دي؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post458",
    "tag": "#458_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأحد 21 فبراير · 12:00 ظهرًا",
    "video": "videos/post458.mp4",
    "poster": "videos/post458.jpg",
    "caption": "#458_tricky_job\nالاستبدال بيشتغل على أول واحد بس؟\nJAVASCRIPT\nMDN بيشرح إن replace بتبدّل أول مطابقة لما يكون النمط نص، وreplaceAll بتبدّل كل المطابقات (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replaceAll).\nالحل: replaceAll بدل replace.\nكنت فاكرها كده؟\n#Neo #tricky_job #JavaScript #WebDev #Debug"
  },
  {
    "id": "post459",
    "tag": "#459_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 22 فبراير · 12:00 ظهرًا",
    "video": "videos/post459.mp4",
    "poster": "videos/post459.jpg",
    "caption": "#459_tricky_job\nالإعدادات ناقصة على السيرفر؟\nPYTHON\nتوثيق Python بيقول إن os.environ.get بترجّع None أو القيمة الافتراضية لو المتغير مش موجود، بدل ما ترمي KeyError (docs.python.org/3/library/os.html#os.environ).\nالحل: environ.get وبعدها تشييك واضح.\nبتعمل إيه؟\n#Neo #tricky_job #Python #Backend #DevOps"
  },
  {
    "id": "post460",
    "tag": "#460_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 23 فبراير · 12:00 ظهرًا",
    "video": "videos/post460.mp4",
    "poster": "videos/post460.jpg",
    "caption": "#460_tricky_job\nالـ clone بياخد وقت طويل؟\nGIT\nتوثيق Git بيقول إن --depth بيعمل shallow clone بيجيب عدد محدود من الـ commits بدل التاريخ كله (git-scm.com/docs/git-clone).\nالحل: --depth 1 في الـ CI.\nبتستخدمها؟\n#Neo #tricky_job #Git #CI #DevOps"
  },
  {
    "id": "post461",
    "tag": "#461_tricky_job",
    "topic": "CSS",
    "date": "الأربعاء 24 فبراير · 12:00 ظهرًا",
    "video": "videos/post461.mp4",
    "poster": "videos/post461.jpg",
    "caption": "#461_tricky_job\nالـ blur مش باين؟\nCSS\nMDN بيشرح إن backdrop-filter بيفلتر اللي ورا العنصر، فلو الخلفية مصمتة مفيش حاجة تتفلتر (developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter).\nالحل: خلفية شفافة تحت الـ blur.\nجربتها؟\n#Neo #tricky_job #CSS #UI #Frontend"
  },
  {
    "id": "post462",
    "tag": "#462_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 25 فبراير · 12:00 ظهرًا",
    "video": "videos/post462.mp4",
    "poster": "videos/post462.jpg",
    "caption": "#462_tricky_job\nالتقريب بيطلع لنص اللي فوق؟\nPYTHON\nتوثيق Python بيقول إن round بتقرّب للنص الزوجي عند التعادل، وده بيخلي 2.5 تبقى 2 مش 3 (docs.python.org/3/library/functions.html#round).\nالحل: Decimal مع ROUND_HALF_UP للفلوس.\nكنت متوقع إيه؟\n#Neo #tricky_job #Python #Money #Debug"
  },
  {
    "id": "post463",
    "tag": "#463_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 26 فبراير · 12:00 ظهرًا",
    "video": "videos/post463.mp4",
    "poster": "videos/post463.jpg",
    "caption": "#463_tricky_job\nالنص بيطلع بره الكارت؟\nFLUTTER\nتوثيق Flutter بيقول إن TextOverflow.ellipsis بيقص النص اللي مش داخل ويحط ثلاث نقط، بدل ما يطلع بره الحدود (api.flutter.dev/flutter/rendering/TextOverflow.html).\nالحل: overflow: TextOverflow.ellipsis مع maxLines.\nبتستخدمها؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post464",
    "tag": "#464_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 27 فبراير · 12:00 ظهرًا",
    "video": "videos/post464.mp4",
    "poster": "videos/post464.jpg",
    "caption": "#464_tricky_job\nالترتيب بيلخبط الليستة الأصلية؟\nPYTHON\nتوثيق Python بيقول إن list.sort بتعدل الليستة نفسها وبترجّع None، أما sorted فبترجّع ليستة جديدة وبتسيب الأصل (docs.python.org/3/howto/sorting.html).\nالحل: sorted بدل sort لو الأصل مهم.\nبتستخدم إيه؟\n#Neo #tricky_job #Python #LearnPython #CleanCode"
  },
  {
    "id": "post465",
    "tag": "#465_tricky_job",
    "topic": "SQL",
    "date": "الأحد 28 فبراير · 12:00 ظهرًا",
    "video": "videos/post465.mp4",
    "poster": "videos/post465.jpg",
    "caption": "#465_tricky_job\nالمواعيد بتختلف بين السيرفرات؟\nSQL\nتوثيق PostgreSQL بيقول إن timestamptz بيخزن اللحظة كـ UTC وبيحوّلها حسب منطقة الاتصال، أما timestamp فبلا منطقة خالص (postgresql.org/docs/current/datatype-datetime.html).\nالحل: timestamptz بدل timestamp.\nبتستخدم إيه؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post466",
    "tag": "#466_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 1 مارس · 12:00 ظهرًا",
    "video": "videos/post466.mp4",
    "poster": "videos/post466.jpg",
    "caption": "#466_tricky_job\nالفروع القديمة لسه بتظهر؟\nGIT\nتوثيق Git بيقول إن --prune بيمسح الـ refs البعيدة اللي اتمسحت من السيرفر قبل ما يجيب الجديد (git-scm.com/docs/git-fetch).\nالحل: fetch --prune كل فترة.\nبتستخدمها؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post467",
    "tag": "#467_tricky_job",
    "topic": "CSS",
    "date": "الثلاثاء 2 مارس · 12:00 ظهرًا",
    "video": "videos/post467.mp4",
    "poster": "videos/post467.jpg",
    "caption": "#467_tricky_job\nالعناصر بتطلع بره السطر؟\nCSS\nMDN بيشرح إن flex-wrap: wrap بتسمح للعناصر تنزل لسطر جديد لما المساحة متكفيش، بدل ما تفضل في سطر واحد (developer.mozilla.org/en-US/docs/Web/CSS/flex-wrap).\nالحل: flex-wrap: wrap على الحاوية.\nبتستخدمها؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post468",
    "tag": "#468_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 3 مارس · 12:00 ظهرًا",
    "video": "videos/post468.mp4",
    "poster": "videos/post468.jpg",
    "caption": "#468_tricky_job\nالعربي بيطلع رموز في الـ JSON؟\nPYTHON\nتوثيق Python بيقول إن ensure_ascii لما تبقى False بتكتب الحروف زي ما هي بدل ما تحولها لـ escape sequences (docs.python.org/3/library/json.html#json.dump).\nالحل: ensure_ascii=False مع encoding utf-8.\nوقعت في دي؟\n#Neo #tricky_job #Python #Backend #Debug"
  },
  {
    "id": "post469",
    "tag": "#469_tricky_job",
    "topic": "FLUTTER",
    "date": "الخميس 4 مارس · 12:00 ظهرًا",
    "video": "videos/post469.mp4",
    "poster": "videos/post469.jpg",
    "caption": "#469_tricky_job\nالشاشة كلها بتتبني من جديد؟\nFLUTTER\nتوثيق Flutter بيقول إن Theme.of بيعمل rebuild للودجت اللي بتقرا الثيم لما يتغيّر، فالأفضل تقرا الجزء المحتاجه بس من colorScheme (api.flutter.dev/flutter/material/Theme/of.html).\nالحل: خد الجزء المحتاجه من الثيم مرة واحدة.\nبتعمل إيه؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post470",
    "tag": "#470_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الجمعة 5 مارس · 12:00 ظهرًا",
    "video": "videos/post470.mp4",
    "poster": "videos/post470.jpg",
    "caption": "#470_tricky_job\nالفحص بيقول object وانت متوقع null؟\nJAVASCRIPT\nMDN بيشرح إن typeof null بترجّع object، وده سلوك قديم في اللغة، فلازم تفحص null لوحده قبل ما تعتمد على typeof (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof).\nالحل: v === null في الأول.\nوقعت في دي؟\n#Neo #tricky_job #JavaScript #WebDev #Debug"
  },
  {
    "id": "post471",
    "tag": "#471_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 6 مارس · 12:00 ظهرًا",
    "video": "videos/post471.mp4",
    "poster": "videos/post471.jpg",
    "caption": "#471_tricky_job\nبتكتب نفس الاختبار بعشر مدخلات؟\nPYTHON\nتوثيق pytest بيقول إن parametrize بتشغّل نفس الاختبار على قايمة من المدخلات وبتديك نتيجة منفصلة لكل حالة (docs.pytest.org/en/stable/how-to/parametrize.html).\nالحل: parametrize بدل نسخ الاختبار.\nبتستخدمها؟\n#Neo #tricky_job #Python #Testing #CleanCode"
  },
  {
    "id": "post472",
    "tag": "#472_tricky_job",
    "topic": "SQL",
    "date": "الأحد 7 مارس · 12:00 ظهرًا",
    "video": "videos/post472.mp4",
    "poster": "videos/post472.jpg",
    "caption": "#472_tricky_job\nالاسم بيتقص لوحده؟\nSQL\nتوثيق PostgreSQL بيقول إن varchar(n) بترفض أي نص أطول من n، وtext بتخزن أي طول من غير حد (postgresql.org/docs/current/datatype-character.html).\nالحل: text للأسماء والنصوص الحرة.\nبتستخدم إيه؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post473",
    "tag": "#473_tricky_job",
    "topic": "CSS",
    "date": "الاثنين 8 مارس · 12:00 ظهرًا",
    "video": "videos/post473.mp4",
    "poster": "videos/post473.jpg",
    "caption": "#473_tricky_job\nالـ transition مش بيشتغل مع display؟\nCSS\nMDN بيشرح إن transition بتشتغل على الخصائص اللي ليها قيم وسطية، وdisplay مش منها، فبتتنقل فجأة من none لـ block (developer.mozilla.org/en-US/docs/Web/CSS/transition).\nالحل: opacity وvisibility بدل display.\nحصلت معاك؟\n#Neo #tricky_job #CSS #UI #Frontend"
  },
  {
    "id": "post474",
    "tag": "#474_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 9 مارس · 12:00 ظهرًا",
    "video": "videos/post474.mp4",
    "poster": "videos/post474.jpg",
    "caption": "#474_tricky_job\nالـ type hints بتمنع القيم الغلط؟\nPYTHON\nتوثيق Python بيقول إن الـ annotations بتتخزن في __annotations__ ومفيش فحص للنوع وقت التشغيل، فالتلميح للقارئ وللأدوات بس (docs.python.org/3/tutorial/controlflow.html#function-annotations).\nالحل: isinstance لو محتاج فحص حقيقي.\nكنت فاكرها كده؟\n#Neo #tricky_job #Python #CleanCode #Debug"
  },
  {
    "id": "post475",
    "tag": "#475_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 10 مارس · 12:00 ظهرًا",
    "video": "videos/post475.mp4",
    "poster": "videos/post475.jpg",
    "caption": "#475_tricky_job\nالدالة بترجّع Promise وانت مش واخد بالك؟\nJAVASCRIPT\nMDN بيشرح إن أي دالة async بترجّع Promise دايمًا، حتى لو رجّعت قيمة عادية، فلازم await أو then عشان توصل للقيمة (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function).\nالحل: await على نتيجة الدالة.\nحصلت معاك؟\n#Neo #tricky_job #JavaScript #Async #Debug"
  },
  {
    "id": "post476",
    "tag": "#476_tricky_job",
    "topic": "CSS",
    "date": "الخميس 11 مارس · 12:00 ظهرًا",
    "video": "videos/post476.mp4",
    "poster": "videos/post476.jpg",
    "caption": "#476_tricky_job\nالعنصر الثابت بيتحرك مع السكرول؟\nCSS\nMDN بيشرح إن position: fixed بيتثبت بالنسبة للمنفذ، لكن لو فيه أب فيه transform بيتثبت بالنسبة للأب ده بدل المنفذ (developer.mozilla.org/en-US/docs/Web/CSS/position).\nالحل: شيل transform من الحاوية.\nوقعت في دي؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
{
    "id": "post477",
    "tag": "#477_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 12 مارس · 12:00 ظهرًا",
    "video": "videos/post477.mp4",
    "poster": "videos/post477.jpg",
    "caption": "#477_tricky_job\nالرسالة مش بتظهر بعد الـ await؟\nFLUTTER\nتوثيق Flutter بيقول إن ScaffoldMessenger.of(context) بيرجّع الميسنجر المرتبط بالسياق، والأفضل تخده قبل الـ await وتستخدمه بعده (api.flutter.dev/flutter/material/ScaffoldMessenger/of.html).\nالحل: خد الميسنجر قبل الـ await.\nحصلت معاك؟\n#Neo #tricky_job #Flutter #FlutterDev #Debug"
  },
  {
    "id": "post478",
    "tag": "#478_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 13 مارس · 12:00 ظهرًا",
    "video": "videos/post478.mp4",
    "poster": "videos/post478.jpg",
    "caption": "#478_tricky_job\nالأمر بيفشل ومفيش خطأ؟\nPYTHON\nتوثيق Python بيقول إن check=True بيخلي run ترمي CalledProcessError لو الأمر رجع بكود غير صفر (docs.python.org/3/library/subprocess.html#subprocess.run).\nالحل: check=True في كل استدعاء.\nبتستخدمها؟\n#Neo #tricky_job #Python #DevOps #Debug"
  },
  {
    "id": "post479",
    "tag": "#479_tricky_job",
    "topic": "SQL",
    "date": "الأحد 14 مارس · 12:00 ظهرًا",
    "video": "videos/post479.mp4",
    "poster": "videos/post479.jpg",
    "caption": "#479_tricky_job\nخطأ في النص بيرجّع كل الشغل؟\nSQL\nتوثيق PostgreSQL بيقول إن SAVEPOINT بتعمل نقطة جوه المعاملة وROLLBACK TO بيرجّع لها بس، والباقي بيفضل (postgresql.org/docs/current/sql-savepoint.html).\nالحل: SAVEPOINT بين الخطوات.\nبتستخدمها؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post480",
    "tag": "#480_tricky_job",
    "topic": "CSS",
    "date": "الاثنين 15 مارس · 12:00 ظهرًا",
    "video": "videos/post480.mp4",
    "poster": "videos/post480.jpg",
    "caption": "#480_tricky_job\nالعنصر المطلق بيطلع بره الكارت؟\nCSS\nMDN بيشرح إن position: absolute بتتمرتب بالنسبة لأقرب أب عنده position غير static، ولو مفيش بتمرتب على الصفحة (developer.mozilla.org/en-US/docs/Web/CSS/position).\nالحل: position: relative على الأب.\nوقعت في دي؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post481",
    "tag": "#481_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الثلاثاء 16 مارس · 12:00 ظهرًا",
    "video": "videos/post481.mp4",
    "poster": "videos/post481.jpg",
    "caption": "#481_tricky_job\nsetTimeout صفر بيشتغل قبل اللي بعده؟\nJAVASCRIPT\nMDN بيشرح إن setTimeout بتحدد تأخير أدنى مش وقت تنفيذ، والكولباك بيتنفذ بعد ما الكود الحالي يخلص (developer.mozilla.org/en-US/docs/Web/API/setTimeout).\nالحل: متعتبرش صفر تنفيذ فوري.\nكنت فاكرها كده؟\n#Neo #tricky_job #JavaScript #Async #Debug"
  },
  {
    "id": "post482",
    "tag": "#482_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 17 مارس · 12:00 ظهرًا",
    "video": "videos/post482.mp4",
    "poster": "videos/post482.jpg",
    "caption": "#482_tricky_job\nالملف المؤقت بيفضل على القرص؟\nPYTHON\nتوثيق Python بيقول إن tempfile بيعمل ملف باسم فريد جوه مجلد مؤقت، وبيتمسح لما تقفل الـ context (docs.python.org/3/library/tempfile.html).\nالحل: tempfile بدل مسار ثابت.\nبتستخدم إيه؟\n#Neo #tricky_job #Python #Backend #CleanCode"
  },
  {
    "id": "post483",
    "tag": "#483_tricky_job",
    "topic": "GIT",
    "date": "الخميس 18 مارس · 12:00 ظهرًا",
    "video": "videos/post483.mp4",
    "poster": "videos/post483.jpg",
    "caption": "#483_tricky_job\nبتنسى تشغّل الاختبارات قبل الـ commit؟\nGIT\nتوثيق Git بيقول إن هوك pre-commit بيشتغل قبل ما الـ commit يتكتب، ولو رجع بكود غير صفر الـ commit بيتوقف (git-scm.com/docs/githooks).\nالحل: pre-commit hook للاختبارات السريعة.\nعندك هوك؟\n#Neo #tricky_job #Git #Testing #DevTips"
  },
  {
    "id": "post484",
    "tag": "#484_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 19 مارس · 12:00 ظهرًا",
    "video": "videos/post484.mp4",
    "poster": "videos/post484.jpg",
    "caption": "#484_tricky_job\nالنص الطويل مش بيتقص بثلاث نقط؟\nCSS\nMDN بيشرح إن text-overflow بتشتغل على النص اللي في سطر واحد ومقطوع بـ overflow، فلازم white-space: nowrap معاها (developer.mozilla.org/en-US/docs/Web/CSS/text-overflow).\nالحل: nowrap و overflow مع ellipsis.\nبتستخدمها؟\n#Neo #tricky_job #CSS #UI #Frontend"
  },
  {
    "id": "post485",
    "tag": "#485_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "السبت 20 مارس · 12:00 ظهرًا",
    "video": "videos/post485.mp4",
    "poster": "videos/post485.jpg",
    "caption": "#485_tricky_job\nبتضيف listener لكل عنصر؟\nJAVASCRIPT\nMDN بيشرح إن الحدث بيفضل يطلع للأب، فتقدر تحط listener واحد على الحاوية وتستخدم closest لتحدد العنصر (developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events).\nالحل: listener واحد على الحاوية.\nبتعمل إيه؟\n#Neo #tricky_job #JavaScript #WebDev #Performance"
  },
  {
    "id": "post486",
    "tag": "#486_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 21 مارس · 12:00 ظهرًا",
    "video": "videos/post486.mp4",
    "poster": "videos/post486.jpg",
    "caption": "#486_tricky_job\nإزاي تتأكد إن الملف ما اتغيرش؟\nPYTHON\nتوثيق Python بيقول إن hashlib.sha256 بتحسب بصمة ثابتة للمحتوى، فأي تغيير ولو بايت واحد بيغيّر البصمة (docs.python.org/3/library/hashlib.html).\nالحل: sha256 على المحتوى مش الحجم.\nبتتحقق إزاي؟\n#Neo #tricky_job #Python #Security #DevOps"
  },
  {
    "id": "post487",
    "tag": "#487_tricky_job",
    "topic": "FLUTTER",
    "date": "الاثنين 22 مارس · 12:00 ظهرًا",
    "video": "videos/post487.mp4",
    "poster": "videos/post487.jpg",
    "caption": "#487_tricky_job\nعايز تمنع الرجوع بالزرار؟\nFLUTTER\nتوثيق Flutter بيقول إن PopScope هو البديل الحالي لـ WillPopScope، وبستخدم canPop وonPopInvoked للتحكم في الرجوع (api.flutter.dev/flutter/widgets/PopScope-class.html).\nالحل: PopScope بدل WillPopScope.\nمهاجر خلاص؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post488",
    "tag": "#488_tricky_job",
    "topic": "SQL",
    "date": "الثلاثاء 23 مارس · 12:00 ظهرًا",
    "video": "videos/post488.mp4",
    "poster": "videos/post488.jpg",
    "caption": "#488_tricky_job\nالصف بيتكرر في الجدول؟\nSQL\nتوثيق PostgreSQL بيقول إن قيد UNIQUE بيمنع تكرار القيمة في العمود وبيعمل فهرس فريد تلقائي (postgresql.org/docs/current/ddl-constraints.html).\nالحل: UNIQUE على البريد.\nعندك قيد؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post489",
    "tag": "#489_tricky_job",
    "topic": "CSS",
    "date": "الأربعاء 24 مارس · 12:00 ظهرًا",
    "video": "videos/post489.mp4",
    "poster": "videos/post489.jpg",
    "caption": "#489_tricky_job\nالصفحة الطويلة بتتقّل؟\nCSS\nMDN بيشرح إن content-visibility: auto بتخلي المتصفح يتخطى رسم المحتوى اللي بره الشاشة لحد ما يقرب (developer.mozilla.org/en-US/docs/Web/CSS/content-visibility).\nالحل: content-visibility: auto على الأقسام.\nجربتها؟\n#Neo #tricky_job #CSS #Performance #Frontend"
  },
  {
    "id": "post490",
    "tag": "#490_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الخميس 25 مارس · 12:00 ظهرًا",
    "video": "videos/post490.mp4",
    "poster": "videos/post490.jpg",
    "caption": "#490_tricky_job\nالتنظيف مش بيحصل لو الكود فشل؟\nJAVASCRIPT\nMDN بيشرح إن finally بيتنفذ سواء الـ try نجح أو رمى خطأ، فهو المكان الصح للتنظيف (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch).\nالحل: finally للتنظيف.\nبتستخدمها؟\n#Neo #tricky_job #JavaScript #CleanCode #Async"
  },
{
    "id": "post491",
    "tag": "#491_tricky_job",
    "topic": "CSS",
    "date": "الجمعة 26 مارس · 12:00 ظهرًا",
    "video": "videos/post491.mp4",
    "poster": "videos/post491.jpg",
    "caption": "#491_tricky_job\nالخط بيختفي أول ما الصفحة تفتح؟\nCSS\nMDN بيشرح إن font-display: swap بتخلي المتصفح يعرض نص بخط بديل على طول ويبدّله لما الخط يتحمّل، بدل ما يخفي النص (developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display).\nالحل: font-display: swap في @font-face.\nبتستخدمها؟\n#Neo #tricky_job #CSS #Performance #Frontend"
  },
  {
    "id": "post492",
    "tag": "#492_tricky_job",
    "topic": "CSS",
    "date": "السبت 27 مارس · 12:00 ظهرًا",
    "video": "videos/post492.mp4",
    "poster": "videos/post492.jpg",
    "caption": "#492_tricky_job\nالصفحة بتنتط وأنت بتقرا؟\nCSS\nMDN بيشرح إن تحديد width وheight للصورة بيخلي المتصفح يحجز مساحتها قبل التحميل، فالمحتوى مش بيتزحزح، وloading=lazy بيأجل تحميل اللي بره الشاشة (developer.mozilla.org/en-US/docs/Web/HTML/Element/img).\nالحل: width وheight مع loading=lazy.\nبتحدد الأبعاد؟\n#Neo #tricky_job #CSS #Performance #Frontend"
  },
  {
    "id": "post493",
    "tag": "#493_tricky_job",
    "topic": "CSS",
    "date": "الأحد 28 مارس · 12:00 ظهرًا",
    "video": "videos/post493.mp4",
    "poster": "videos/post493.jpg",
    "caption": "#493_tricky_job\nالصورة الكبيرة بتنزل على الموبايل؟\nCSS\nMDN بيشرح إن srcset بتدي المتصفح أكتر من مقاس للصورة، وsizes بتقول له عرض الصورة على الشاشة، فهو بيختار الأنسب (developer.mozilla.org/en-US/docs/Web/HTML/Element/img).\nالحل: srcset مع sizes بدل ملف واحد.\nبتستخدمها؟\n#Neo #tricky_job #CSS #Performance #Frontend"
  },
  {
    "id": "post494",
    "tag": "#494_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 29 مارس · 12:00 ظهرًا",
    "video": "videos/post494.mp4",
    "poster": "videos/post494.jpg",
    "caption": "#494_tricky_job\nبتعمل توكن بـ random؟\nPYTHON\nتوثيق Python بيقول إن موديول secrets مخصص للأمان وبستخدم مولّد أرقام عشوائية آمن، أما random فمش مناسب للتوكينات (docs.python.org/3/library/secrets.html).\nالحل: secrets بدل random للتوكينات.\nبتستخدم إيه؟\n#Neo #tricky_job #Python #Security #Backend"
  },
  {
    "id": "post495",
    "tag": "#495_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الثلاثاء 30 مارس · 12:00 ظهرًا",
    "video": "videos/post495.mp4",
    "poster": "videos/post495.jpg",
    "caption": "#495_tricky_job\nالمفاتيح بتترتب غلط في الأوبجيكت؟\nJAVASCRIPT\nMDN بيشرح إن مفاتيح الأوبجيكت الرقمية بتترتب تصاعدياً، أما Map فبتحفظ ترتيب الإدخال وبتقبل أي نوع مفتاح (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map).\nالحل: Map لو الترتيب مهم.\nبتستخدم إيه؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post496",
    "tag": "#496_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 31 مارس · 12:00 ظهرًا",
    "video": "videos/post496.mp4",
    "poster": "videos/post496.jpg",
    "caption": "#496_tricky_job\nبتعمل id بالتاريخ؟\nJAVASCRIPT\nMDN بيشرح إن crypto.randomUUID بترجّع معرّف فريد من نوعه بصيغة UUID v4، وده أنسب من الطابع الزمني اللي ممكن يتكرر (developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID).\nالحل: randomUUID بدل التاريخ.\nبتعمل id إزاي؟\n#Neo #tricky_job #JavaScript #WebDev #Debug"
  },
  {
    "id": "post497",
    "tag": "#497_tricky_job",
    "topic": "CSS",
    "date": "الخميس 1 أبريل · 12:00 ظهرًا",
    "video": "videos/post497.mp4",
    "poster": "videos/post497.jpg",
    "caption": "#497_tricky_job\nالصفحة بتترجرج وأنت بتسكرول؟\nCSS\nMDN بيشرح إن contain: content بتعزل العنصر عن بقية الصفحة في الليّاوت والرسم، فأي تغيير جواه مش بيعيد حساب الصفحة كلها (developer.mozilla.org/en-US/docs/Web/CSS/contain).\nالحل: contain: content على الكروت.\nجربتها؟\n#Neo #tricky_job #CSS #Performance #Frontend"
  },
  {
    "id": "post498",
    "tag": "#498_tricky_job",
    "topic": "PYTHON",
    "date": "الجمعة 2 أبريل · 12:00 ظهرًا",
    "video": "videos/post498.mp4",
    "poster": "videos/post498.jpg",
    "caption": "#498_tricky_job\nبتقص النص بإيدك؟\nPYTHON\nتوثيق Python بيقول إن textwrap.fill بتلف النص عند حدود الكلمات حسب العرض اللي بتحدده، بدل القص عند رقم ثابت (docs.python.org/3/library/textwrap.html).\nالحل: textwrap.fill بدل القص.\nبتستخدمها؟\n#Neo #tricky_job #Python #CleanCode #Backend"
  },
  {
    "id": "post499",
    "tag": "#499_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 3 أبريل · 12:00 ظهرًا",
    "video": "videos/post499.mp4",
    "poster": "videos/post499.jpg",
    "caption": "#499_tricky_job\nنسخ الملف بيضيّع التاريخ؟\nPYTHON\nتوثيق Python بيقول إن shutil.copy2 بتنسخ الملف مع بياناته الوصفية زي وقت التعديل والصلاحيات، أما copy فبتنسخ المحتوى والصلاحيات بس (docs.python.org/3/library/shutil.html).\nالحل: copy2 بدل copy.\nبتستخدم إيه؟\n#Neo #tricky_job #Python #DevOps #CleanCode"
  },
  {
    "id": "post500",
    "tag": "#500_tricky_job",
    "topic": "FLUTTER",
    "date": "الأحد 4 أبريل · 12:00 ظهرًا",
    "video": "videos/post500.mp4",
    "poster": "videos/post500.jpg",
    "caption": "#500_tricky_job\nرسالة الخطأ مش بتظهر غير بعد الإرسال؟\nFLUTTER\nتوثيق Flutter بيقول إن autovalidateMode.onUserInteraction بتخلي الفحص يشتغل بعد ما المستخدم يتفاعل مع الحقل، بدل ما يستنى الإرسال (api.flutter.dev/flutter/widgets/AutovalidateMode.html).\nالحل: onUserInteraction في الفورم.\nبتستخدمها؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post501",
    "tag": "#501_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 5 أبريل · 12:00 ظهرًا",
    "video": "videos/post501.mp4",
    "poster": "videos/post501.jpg",
    "caption": "#501_tricky_job\nالرقم بيطلع بكسور كتير؟\nPYTHON\nتوثيق Python بيقول إن الـ format spec بعد النقطتين بيتحكم في عدد الخانات العشرية، زي :.2f اللي بتعرض خانتين (docs.python.org/3/library/string.html#format-specification-mini-language).\nالحل: :.2f للفلوس.\nبتستخدمها؟\n#Neo #tricky_job #Python #Money #CleanCode"
  },
  {
    "id": "post502",
    "tag": "#502_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الثلاثاء 6 أبريل · 12:00 ظهرًا",
    "video": "videos/post502.mp4",
    "poster": "videos/post502.jpg",
    "caption": "#502_tricky_job\nالسكرول بيتلخبط وانت بتسحب؟\nJAVASCRIPT\nMDN بيشرح إن passive: true بتقول للمتصفح إن الـ listener مش هيمنع السلوك الافتراضي، فبيبدأ السكرول على طول بدل ما يستنى الكود (developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener).\nالحل: passive: true على scroll وtouch.\nبتستخدمها؟\n#Neo #tricky_job #JavaScript #Performance #Frontend"
  },
  {
    "id": "post503",
    "tag": "#503_tricky_job",
    "topic": "CSS",
    "date": "الأربعاء 7 أبريل · 12:00 ظهرًا",
    "video": "videos/post503.mp4",
    "poster": "videos/post503.jpg",
    "caption": "#503_tricky_job\nالكارت عريض على الموبايل؟\nCSS\nMDN بيشرح إن min() بترجّع أصغر قيمة من اللي بتديها، فـ min(400px, 100%) بتملأ الشاشة على الموبايل وتقف عند 400 على الشاشات الكبيرة (developer.mozilla.org/en-US/docs/Web/CSS/min).\nالحل: min(400px, 100%) بدل عرض ثابت.\nبتستخدمها؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post504",
    "tag": "#504_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الخميس 8 أبريل · 12:00 ظهرًا",
    "video": "videos/post504.mp4",
    "poster": "videos/post504.jpg",
    "caption": "#504_tricky_job\nالليستة فيها تكرار؟\nJAVASCRIPT\nMDN بيشرح إن Set بتحتفظ بقيمة واحدة لكل عنصر، فتحويل الليستة لـ Set وبعدين فردها بيرجّع القيم الفريدة (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set).\nالحل: [...new Set(items)] للتفريد.\nبتستخدمها؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
{
    "id": "post505",
    "tag": "#505_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 9 أبريل · 12:00 ظهرًا",
    "video": "videos/post505.mp4",
    "poster": "videos/post505.jpg",
    "caption": "#505_tricky_job\nالصورة بتبدّل فجأة من غير حركة؟\nFLUTTER\nتوثيق Flutter بيقول إن AnimatedSwitcher بيعمل انتقال بين الودجت القديم والجديد لما الـ child يتغيّر، بمدة تحددها إنت (api.flutter.dev/flutter/widgets/AnimatedSwitcher-class.html).\nالحل: AnimatedSwitcher حوالين العنصر اللي بيتغير.\nبتستخدمها؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post506",
    "tag": "#506_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 10 أبريل · 12:00 ظهرًا",
    "video": "videos/post506.mp4",
    "poster": "videos/post506.jpg",
    "caption": "#506_tricky_job\nعايز المستخدم يمسح بالسحب؟\nFLUTTER\nتوثيق Flutter بيقول إن Dismissible بيمسح العنصر لما المستخدم يسحبه، ولازم key مميز لكل عنصر عشان الحالة تفضل صح (api.flutter.dev/flutter/widgets/Dismissible-class.html).\nالحل: Dismissible مع key لكل صف.\nجربتها؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post507",
    "tag": "#507_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 11 أبريل · 12:00 ظهرًا",
    "video": "videos/post507.mp4",
    "poster": "videos/post507.jpg",
    "caption": "#507_tricky_job\nبتعمل sort لكل الليستة عشان أكبر تلاتة؟\nPYTHON\nتوثيق Python بيقول إن heapq.nlargest بترجّع أكبر k عنصر من غير ما ترتب الليستة كلها، وده أسرع لما k صغيرة (docs.python.org/3/library/heapq.html).\nالحل: nlargest بدل sort كامل.\nبتستخدمها؟\n#Neo #tricky_job #Python #Performance #CleanCode"
  },
  {
    "id": "post508",
    "tag": "#508_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 12 أبريل · 12:00 ظهرًا",
    "video": "videos/post508.mp4",
    "poster": "videos/post508.jpg",
    "caption": "#508_tricky_job\npop من أول الليستة بطيء؟\nPYTHON\nتوثيق Python بيقول إن deque معمولة للإضافة والسحب من الطرفين بسرعة ثابتة، عكس الليستة اللي بتحرك كل العناصر لما تسحب من الأول (docs.python.org/3/library/collections.html#collections.deque).\nالحل: deque بدل list للطوابير.\nبتستخدمها؟\n#Neo #tricky_job #Python #Performance #Backend"
  },
  {
    "id": "post509",
    "tag": "#509_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 13 أبريل · 12:00 ظهرًا",
    "video": "videos/post509.mp4",
    "poster": "videos/post509.jpg",
    "caption": "#509_tricky_job\nبترجع tuples ومش فاكر الترتيب؟\nPYTHON\nتوثيق Python بيقول إن namedtuple بيضيف أسماء للحقول مع إنه لسه tuple، فبتقدر تقرا القيمة بالاسم وتفكها زي العادي (docs.python.org/3/library/collections.html#collections.namedtuple).\nالحل: namedtuple بدل tuple عريان.\nبتستخدمها؟\n#Neo #tricky_job #Python #CleanCode #Backend"
  },
  {
    "id": "post510",
    "tag": "#510_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 14 أبريل · 12:00 ظهرًا",
    "video": "videos/post510.mp4",
    "poster": "videos/post510.jpg",
    "caption": "#510_tricky_job\nعايز ترتيب كل صف جوه مجموعته؟\nSQL\nتوثيق PostgreSQL بيقول إن RANK مع PARTITION BY بترتب الصفوف جوه كل مجموعة لوحدها، وبتدي نفس الرقم للقيم المتساوية (postgresql.org/docs/current/functions-window.html).\nالحل: RANK OVER PARTITION BY.\nبتستخدم window؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post511",
    "tag": "#511_tricky_job",
    "topic": "SQL",
    "date": "الخميس 15 أبريل · 12:00 ظهرًا",
    "video": "videos/post511.mp4",
    "poster": "videos/post511.jpg",
    "caption": "#511_tricky_job\nبتعمل join عشان تجمع أسماء؟\nSQL\nتوثيق PostgreSQL بيقول إن array_agg بتجمع قيم المجموعة في مصفوفة واحدة، فبترجّع صف واحد لكل مجموعة بدل صف لكل عنصر (postgresql.org/docs/current/functions-aggregate.html).\nالحل: array_agg مع GROUP BY.\nبتستخدمها؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post512",
    "tag": "#512_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 16 أبريل · 12:00 ظهرًا",
    "video": "videos/post512.mp4",
    "poster": "videos/post512.jpg",
    "caption": "#512_tricky_job\nالريبو الكبير بطيء على جهازك؟\nGIT\nتوثيق Git بيقول إن sparse-checkout بتخليك تشتغل على جزء من الشجرة بس، وباقي الملفات بتفضل في التاريخ من غير ما تتحط على القرص (git-scm.com/docs/git-sparse-checkout).\nالحل: sparse-checkout للمجلد بتاعك.\nجربتها؟\n#Neo #tricky_job #Git #Performance #DevTips"
  },
  {
    "id": "post513",
    "tag": "#513_tricky_job",
    "topic": "GIT",
    "date": "السبت 17 أبريل · 12:00 ظهرًا",
    "video": "videos/post513.mp4",
    "poster": "videos/post513.jpg",
    "caption": "#513_tricky_job\nبتنسخ مكتبة جوه مشروعك؟\nGIT\nتوثيق Git بيقول إن submodule بيسجّل commit محدد من ريبو تاني جوه مشروعك، فبتعرف بالظبط إنت على أنهي نسخة (git-scm.com/docs/git-submodule).\nالحل: submodule بدل نسخ يدوي.\nبتستخدمها؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post514",
    "tag": "#514_tricky_job",
    "topic": "CSS",
    "date": "الأحد 18 أبريل · 12:00 ظهرًا",
    "video": "videos/post514.mp4",
    "poster": "videos/post514.jpg",
    "caption": "#514_tricky_job\nالـ z-index بيطلع فوق اللي قبله؟\nCSS\nMDN بيشرح إن isolation: isolate بتعمل سياق ترتيب جديد للعنصر، فالأولاد بيتسابقوا جواه بس ومش بيتدخلوا في ترتيب الصفحة (developer.mozilla.org/en-US/docs/Web/CSS/isolation).\nالحل: isolation على الكارت.\nجربتها؟\n#Neo #tricky_job #CSS #UI #Frontend"
  },
  {
    "id": "post515",
    "tag": "#515_tricky_job",
    "topic": "CSS",
    "date": "الاثنين 19 أبريل · 12:00 ظهرًا",
    "video": "videos/post515.mp4",
    "poster": "videos/post515.jpg",
    "caption": "#515_tricky_job\nوش الشخص بيتقطع في الصورة؟\nCSS\nMDN بيشرح إن object-position بتحدد الجزء الظاهر من الصورة لما object-fit بتقصها، فبتقدر تخلي القص من فوق بدل النص (developer.mozilla.org/en-US/docs/Web/CSS/object-position).\nالحل: object-position: top للصور الشخصية.\nوقعت في دي؟\n#Neo #tricky_job #CSS #UI #Frontend"
  },
  {
    "id": "post516",
    "tag": "#516_tricky_job",
    "topic": "CSS",
    "date": "الثلاثاء 20 أبريل · 12:00 ظهرًا",
    "video": "videos/post516.mp4",
    "poster": "videos/post516.jpg",
    "caption": "#516_tricky_job\nالألوان بتبان مختلفة على الشاشات؟\nCSS\nMDN بيشرح إن oklch بتعتمد على نموذج لون بيقيس الإضاءة زي ما العين شايفاها، فدرجات اللون بتبقى متساوية في السطوع (developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch).\nالحل: oklch لدرجات اللون.\nجربتها؟\n#Neo #tricky_job #CSS #Design #Frontend"
  },
  {
    "id": "post517",
    "tag": "#517_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 21 أبريل · 12:00 ظهرًا",
    "video": "videos/post517.mp4",
    "poster": "videos/post517.jpg",
    "caption": "#517_tricky_job\nالترتيب بيغيّر الليستة الأصلية؟\nJAVASCRIPT\nMDN بيشرح إن toSorted بترجّع نسخة جديدة مرتبة وبتسيب الأصل زي ما هو، عكس sort اللي بتعدل الليستة نفسها (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted).\nالحل: toSorted بدل sort.\nبتستخدمها؟\n#Neo #tricky_job #JavaScript #WebDev #CleanCode"
  },
  {
    "id": "post518",
    "tag": "#518_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الخميس 22 أبريل · 12:00 ظهرًا",
    "video": "videos/post518.mp4",
    "poster": "videos/post518.jpg",
    "caption": "#518_tricky_job\nالكود بيتنفذ بعد الرسم ولا قبله؟\nJAVASCRIPT\nMDN بيشرح إن queueMicrotask بتحط الدالة في طابور الميكروتاسك اللي بيتنفذ بعد الكود الحالي وقبل ما المتصفح يرسم، عكس setTimeout (developer.mozilla.org/en-US/docs/Web/API/queueMicrotask).\nالحل: queueMicrotask قبل الرسم.\nكنت فاكرها كده؟\n#Neo #tricky_job #JavaScript #Performance #Debug"
  },
{
    "id": "post519",
    "tag": "#519_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 23 أبريل · 12:00 ظهرًا",
    "video": "videos/post519.mp4",
    "poster": "videos/post519.jpg",
    "caption": "#519_tricky_job\nالانتقال بين الشاشتين جاف؟\nFLUTTER\nتوثيق Flutter بيقول إن Hero بيعمل حركة للودجت المشترك بين شاشتين، وبيعتمد على tag واحد متطابق في الاتنين (api.flutter.dev/flutter/widgets/Hero-class.html).\nالحل: Hero بنفس tag في الشاشتين.\nجربتها؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post520",
    "tag": "#520_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 24 أبريل · 12:00 ظهرًا",
    "video": "videos/post520.mp4",
    "poster": "videos/post520.jpg",
    "caption": "#520_tricky_job\nعايز تتحكم في الـ PageView من بره؟\nFLUTTER\nتوثيق Flutter بيقول إن PageController بيديك تحكم في الصفحة الحالية وبيسمح بالتنقل بالكود عبر animateToPage، ولازم يتعمله dispose (api.flutter.dev/flutter/widgets/PageController-class.html).\nالحل: PageController واعمله dispose.\nبتستخدمها؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post521",
    "tag": "#521_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 25 أبريل · 12:00 ظهرًا",
    "video": "videos/post521.mp4",
    "poster": "videos/post521.jpg",
    "caption": "#521_tricky_job\nبتعمل لوب جوه لوب عشان تجمع ليستتين؟\nPYTHON\nتوثيق Python بيقول إن itertools.chain بتعدي على أكتر من iterable كأنهم واحد، من غير ما تعمل نسخة جديدة من الداتا (docs.python.org/3/library/itertools.html#itertools.chain).\nالحل: chain بدل لوبين متداخلين.\nبتستخدمها؟\n#Neo #tricky_job #Python #CleanCode #Performance"
  },
  {
    "id": "post522",
    "tag": "#522_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 26 أبريل · 12:00 ظهرًا",
    "video": "videos/post522.mp4",
    "poster": "videos/post522.jpg",
    "caption": "#522_tricky_job\nzip بيقطع عند الأقصر؟\nPYTHON\nتوثيق Python بيقول إن zip بتقف عند أقصر iterable، وzip_longest بتكمل لحد أطولهم وبتستخدم fillvalue للناقص (docs.python.org/3/library/itertools.html#itertools.zip_longest).\nالحل: zip_longest لو الطول مختلف.\nوقعت في دي؟\n#Neo #tricky_job #Python #Debug #CleanCode"
  },
  {
    "id": "post523",
    "tag": "#523_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 27 أبريل · 12:00 ظهرًا",
    "video": "videos/post523.mp4",
    "poster": "videos/post523.jpg",
    "caption": "#523_tricky_job\nعايز كل التوليفات الممكنة؟\nPYTHON\nتوثيق Python بيقول إن combinations بترجّع كل التوليفات الممكنة بطول محدد من غير تكرار ومن غير ترتيب مختلف (docs.python.org/3/library/itertools.html#itertools.combinations).\nالحل: combinations بدل اللوب اليدوي.\nجربتها؟\n#Neo #tricky_job #Python #CleanCode #Math"
  },
  {
    "id": "post524",
    "tag": "#524_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 28 أبريل · 12:00 ظهرًا",
    "video": "videos/post524.mp4",
    "poster": "videos/post524.jpg",
    "caption": "#524_tricky_job\nالقسمة على صفر بتوقف الاستعلام؟\nSQL\nتوثيق PostgreSQL بيقول إن NULLIF بترجّع NULL لو القيمتين متساويتين، فبتحمي القسمة من المقام اللي قيمته صفر (postgresql.org/docs/current/functions-conditional.html#FUNCTIONS-NULLIF).\nالحل: NULLIF على المقام.\nوقعت في دي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post525",
    "tag": "#525_tricky_job",
    "topic": "SQL",
    "date": "الخميس 29 أبريل · 12:00 ظهرًا",
    "video": "videos/post525.mp4",
    "poster": "videos/post525.jpg",
    "caption": "#525_tricky_job\nعايز تحوّل مصفوفة لصفوف؟\nSQL\nتوثيق PostgreSQL بيقول إن unnest بتفرد المصفوفة لصفوف، فبتقدر تعمل group by على العناصر وتعدها عادي (postgresql.org/docs/current/functions-array.html).\nالحل: unnest قبل التجميع.\nبتستخدمها؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post526",
    "tag": "#526_tricky_job",
    "topic": "SQL",
    "date": "الجمعة 30 أبريل · 12:00 ظهرًا",
    "video": "videos/post526.mp4",
    "poster": "videos/post526.jpg",
    "caption": "#526_tricky_job\nعايز كل اللي تعادل مع آخر واحد؟\nSQL\nتوثيق PostgreSQL بيقول إن WITH TIES بترجّع الصفوف اللي ليها نفس قيمة الترتيب بتاع آخر صف، حتى لو زادت عن العدد المطلوب (postgresql.org/docs/current/sql-select.html).\nالحل: FETCH FIRST n ROWS WITH TIES.\nجربتها؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post527",
    "tag": "#527_tricky_job",
    "topic": "GIT",
    "date": "السبت 1 مايو · 12:00 ظهرًا",
    "video": "videos/post527.mp4",
    "poster": "videos/post527.jpg",
    "caption": "#527_tricky_job\nعايز تنقل commits لفرع تاني؟\nGIT\nتوثيق Git بيقول إن --onto بتنقل commits من نقطة معينة لفرع تاني، فبتعيد تشغيل اللي إنت عايزه بس مش كل حاجة (git-scm.com/docs/git-rebase).\nالحل: rebase --onto main old-base topic.\nجربتها؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post528",
    "tag": "#528_tricky_job",
    "topic": "GIT",
    "date": "الأحد 2 مايو · 12:00 ظهرًا",
    "video": "videos/post528.mp4",
    "poster": "videos/post528.jpg",
    "caption": "#528_tricky_job\nبتنقل ريبو على فلاشة؟\nGIT\nتوثيق Git بيقول إن git bundle بتحزم الريبو في ملف واحد بيتقرا زي أي remote، فبتقدر تعمل clone أو fetch منه (git-scm.com/docs/git-bundle).\nالحل: bundle بدل ضغط مجلد .git.\nجربتها؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post529",
    "tag": "#529_tricky_job",
    "topic": "CSS",
    "date": "الاثنين 3 مايو · 12:00 ظهرًا",
    "video": "videos/post529.mp4",
    "poster": "videos/post529.jpg",
    "caption": "#529_tricky_job\nاللينك بينط تحت الهيدر الثابت؟\nCSS\nMDN بيشرح إن scroll-margin-top بتضيف مسافة حوالين العنصر لما الصفحة تسكرول له، فبيوقف قبل الهيدر الثابت (developer.mozilla.org/en-US/docs/Web/CSS/scroll-margin-top).\nالحل: scroll-margin-top بقيمة الهيدر.\nوقعت في دي؟\n#Neo #tricky_job #CSS #WebDev #Frontend"
  },
  {
    "id": "post530",
    "tag": "#530_tricky_job",
    "topic": "CSS",
    "date": "الثلاثاء 4 مايو · 12:00 ظهرًا",
    "video": "videos/post530.mp4",
    "poster": "videos/post530.jpg",
    "caption": "#530_tricky_job\nعايز النص يبان على الصورة بشكل مقروء؟\nCSS\nMDN بيشرح إن mix-blend-mode بتحدد إزاي العنصر بيتخلط مع اللي تحته، فالنص بيبان على الخلفيات الفاتحة والغامقة (developer.mozilla.org/en-US/docs/Web/CSS/mix-blend-mode).\nالحل: mix-blend-mode على النص.\nجربتها؟\n#Neo #tricky_job #CSS #Design #Frontend"
  },
  {
    "id": "post531",
    "tag": "#531_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 5 مايو · 12:00 ظهرًا",
    "video": "videos/post531.mp4",
    "poster": "videos/post531.jpg",
    "caption": "#531_tricky_job\nبتستنى أول نتيجة تنجح؟\nJAVASCRIPT\nMDN بيشرح إن Promise.any بتتحقق بأول promise بينجح، وبتفشل بس لو كلهم فشلوا، عكس all اللي بتفشل بأول خطأ (developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any).\nالحل: Promise.any للنسخ المتعددة.\nبتستخدمها؟\n#Neo #tricky_job #JavaScript #Async #Performance"
  },
  {
    "id": "post532",
    "tag": "#532_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الخميس 6 مايو · 12:00 ظهرًا",
    "video": "videos/post532.mp4",
    "poster": "videos/post532.jpg",
    "caption": "#532_tricky_job\nبتعمل listener للسكرول عشان تعرف العنصر ظهر؟\nJAVASCRIPT\nMDN بيشرح إن IntersectionObserver بتنبّهك لما العنصر يدخل أو يخرج من الشاشة، بدل ما تحسب المواضع بنفسك مع كل حدث سكرول (developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver).\nالحل: IntersectionObserver بدل scroll listener.\nبتستخدمها؟\n#Neo #tricky_job #JavaScript #Performance #Frontend"
  },
{
    "id": "post533",
    "tag": "#533_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 7 مايو · 12:00 ظهرًا",
    "video": "videos/post533.mp4",
    "poster": "videos/post533.jpg",
    "caption": "#533_tricky_job\nالعداد بينط للأرقام النهائية؟\nFLUTTER\nتوثيق Flutter بيقول إن TweenAnimationBuilder بيعمل حركة لقيمة لما تتغير، وبيبني الودجت بقيمة الحركة الحالية في كل إطار (api.flutter.dev/flutter/widgets/TweenAnimationBuilder-class.html).\nالحل: TweenAnimationBuilder حوالين النص.\nبتستخدمها؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post534",
    "tag": "#534_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 8 مايو · 12:00 ظهرًا",
    "video": "videos/post534.mp4",
    "poster": "videos/post534.jpg",
    "caption": "#534_tricky_job\nعايز العنصر يظهر بشفافية؟\nFLUTTER\nتوثيق Flutter بيقول إن FadeTransition بتغيّر شفافية الابن حسب قيمة Animation، فبتقدر تربطها بأي أنيميشن عندك (api.flutter.dev/flutter/widgets/FadeTransition-class.html).\nالحل: FadeTransition مع AnimationController.\nجربتها؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post535",
    "tag": "#535_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 9 مايو · 12:00 ظهرًا",
    "video": "videos/post535.mp4",
    "poster": "videos/post535.jpg",
    "caption": "#535_tricky_job\nبتلف دالة عشان تثبّت باراميتر؟\nPYTHON\nتوثيق Python بيقول إن functools.partial بتعمل نسخة من الدالة بباراميترات مثبتة، فبتقدر تمررها ككولباك من غير لامبدا (docs.python.org/3/library/functools.html#functools.partial).\nالحل: partial بدل لامبدا.\nبتستخدمها؟\n#Neo #tricky_job #Python #CleanCode #Backend"
  },
  {
    "id": "post536",
    "tag": "#536_tricky_job",
    "topic": "PYTHON",
    "date": "الاثنين 10 مايو · 12:00 ظهرًا",
    "video": "videos/post536.mp4",
    "poster": "videos/post536.jpg",
    "caption": "#536_tricky_job\nبتعمل if على نوع الكائن في كل دالة؟\nPYTHON\nتوثيق Python بيقول إن singledispatch بتخليك تسجّل نسخة من الدالة لكل نوع، وهي بتختار النسخة الصح حسب نوع أول باراميتر (docs.python.org/3/library/functools.html#functools.singledispatch).\nالحل: singledispatch بدل سلسلة if.\nجربتها؟\n#Neo #tricky_job #Python #CleanCode #Architecture"
  },
  {
    "id": "post537",
    "tag": "#537_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 11 مايو · 12:00 ظهرًا",
    "video": "videos/post537.mp4",
    "poster": "videos/post537.jpg",
    "caption": "#537_tricky_job\nمقارنة التوكينات بتسرب توقيت؟\nPYTHON\nتوثيق Python بيقول إن secrets.compare_digest بتقارن في وقت ثابت قدر الإمكان، وده بيمنع اللي يحاول يخمّن القيمة من فرق التوقيت (docs.python.org/3/library/secrets.html#secrets.compare_digest).\nالحل: compare_digest لكل توكين.\nبتقارن إزاي؟\n#Neo #tricky_job #Python #Security #Backend"
  },
  {
    "id": "post538",
    "tag": "#538_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 12 مايو · 12:00 ظهرًا",
    "video": "videos/post538.mp4",
    "poster": "videos/post538.jpg",
    "caption": "#538_tricky_job\nالـ id بيتكرر بعد الاستيراد؟\nSQL\nتوثيق PostgreSQL بيقول إن أعمدة identity جزء من تعريف العمود نفسه وبتتدار من الجدول، عكس serial اللي بيعتمد على تسلسل منفصل ممكن يتزامن غلط (postgresql.org/docs/current/ddl-identity-columns.html).\nالحل: identity بدل serial.\nبتستخدم إيه؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post539",
    "tag": "#539_tricky_job",
    "topic": "SQL",
    "date": "الخميس 13 مايو · 12:00 ظهرًا",
    "video": "videos/post539.mp4",
    "poster": "videos/post539.jpg",
    "caption": "#539_tricky_job\nالاستعلام مستني قفل للأبد؟\nSQL\nتوثيق PostgreSQL بيقول إن lock_timeout بيحدد أقصى وقت يستنى فيه الاستعلام قفل، وبعده بيرجع بخطأ بدل ما يفضل معلق (postgresql.org/docs/current/runtime-config-client.html).\nالحل: lock_timeout على الجلسة.\nبتحددها؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post540",
    "tag": "#540_tricky_job",
    "topic": "SQL",
    "date": "الجمعة 14 مايو · 12:00 ظهرًا",
    "video": "videos/post540.mp4",
    "poster": "videos/post540.jpg",
    "caption": "#540_tricky_job\nقراءتين بيعملوا نفس الحساب مرتين؟\nSQL\nتوثيق PostgreSQL بيقول إن مستوى SERIALIZABLE بيمنع التعارضات اللي بتخلي نتيجة معاملتين مختلفة عن تنفيذهم بالترتيب، بس ممكن يحتاج إعادة محاولة (postgresql.org/docs/current/transaction-iso.html).\nالحل: SERIALIZABLE في منطق الفلوس.\nبتستخدم إيه؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post541",
    "tag": "#541_tricky_job",
    "topic": "SQL",
    "date": "السبت 15 مايو · 12:00 ظهرًا",
    "video": "videos/post541.mp4",
    "poster": "videos/post541.jpg",
    "caption": "#541_tricky_job\nالباك أب طلع ناقص؟\nSQL\nتوثيق PostgreSQL بيقول إن pg_dump بياخد نسخة متسقة من قاعدة البيانات وقت التشغيل، وpg_restore بيرجعها بالصيغة المخصصة (postgresql.org/docs/current/app-pgdump.html).\nالحل: pg_dump -Fc بدل نسخ الملفات.\nبتعمل باك أب إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #DevOps"
  },
  {
    "id": "post542",
    "tag": "#542_tricky_job",
    "topic": "GIT",
    "date": "الأحد 16 مايو · 12:00 ظهرًا",
    "video": "videos/post542.mp4",
    "poster": "videos/post542.jpg",
    "caption": "#542_tricky_job\nالفيديو بيكبّر الريبو؟\nGIT\nتوثيق Git LFS بيقول إن الملفات الكبيرة بتتخزن بره تاريخ الريبو، والريبو بيحتفظ بمرجع صغير للملف، فالحجم بيفضل معقول (git-lfs.com).\nالحل: lfs track قبل الإضافة.\nبتستخدم LFS؟\n#Neo #tricky_job #Git #DevOps #Performance"
  },
  {
    "id": "post543",
    "tag": "#543_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 17 مايو · 12:00 ظهرًا",
    "video": "videos/post543.mp4",
    "poster": "videos/post543.jpg",
    "caption": "#543_tricky_job\nعايز تسلّم نسخة من غير مجلد git؟\nGIT\nتوثيق Git بيقول إن git archive بتبني ملف مضغوط من الملفات المتتبعة عند commit معين، من غير مجلد .git ولا الملفات المتجاهلة (git-scm.com/docs/git-archive).\nالحل: archive بدل نسخ المجلد.\nجربتها؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post544",
    "tag": "#544_tricky_job",
    "topic": "CSS",
    "date": "الثلاثاء 18 مايو · 12:00 ظهرًا",
    "video": "videos/post544.mp4",
    "poster": "videos/post544.jpg",
    "caption": "#544_tricky_job\nالوصف الطويل بيكسر الكارت؟\nCSS\nMDN بيشرح إن line-clamp بتحدد عدد أسطر النص الظاهرة وبتحط نقط في الآخر، بس محتاجة display وoverflow معاها (developer.mozilla.org/en-US/docs/Web/CSS/line-clamp).\nالحل: line-clamp على الوصف.\nبتستخدمها؟\n#Neo #tricky_job #CSS #UI #Frontend"
  },
  {
    "id": "post545",
    "tag": "#545_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الأربعاء 19 مايو · 12:00 ظهرًا",
    "video": "videos/post545.mp4",
    "poster": "videos/post545.jpg",
    "caption": "#545_tricky_job\nبتحسب مكان العنصر بإيدك؟\nJAVASCRIPT\nMDN بيشرح إن getBoundingClientRect بترجّع موضع وأبعاد العنصر بالنسبة للمنفذ، وبتشيل عنك حساب السكرول والحدود (developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect).\nالحل: getBoundingClientRect بدل الحساب اليدوي.\nبتستخدمها؟\n#Neo #tricky_job #JavaScript #WebDev #Debug"
  },
  {
    "id": "post546",
    "tag": "#546_tricky_job",
    "topic": "JAVASCRIPT",
    "date": "الخميس 20 مايو · 12:00 ظهرًا",
    "video": "videos/post546.mp4",
    "poster": "videos/post546.jpg",
    "caption": "#546_tricky_job\nبتقرا عرض الشاشة مع كل resize؟\nJAVASCRIPT\nMDN بيشرح إن matchMedia بتختبر استعلام ميديا وبتديك حدث لما نتيجته تتغير، فمش محتاج تقرا العرض مع كل حركة (developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia).\nالحل: matchMedia بدل قراءة العرض.\nبتستخدمها؟\n#Neo #tricky_job #JavaScript #WebDev #Performance"
  },
{
    "id": "post547",
    "tag": "#547_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 21 مايو · 12:00 ظهرًا",
    "video": "videos/post547.mp4",
    "poster": "videos/post547.jpg",
    "caption": "#547_tricky_job\nالليستة بتتحدث من غير حركة؟\nFLUTTER\nتوثيق Flutter بيقول إن AnimatedList بتشغّل حركة للعناصر اللي بتتضاف أو تتشال، وبتناديها من GlobalKey بـ insertItem و removeItem (api.flutter.dev/flutter/widgets/AnimatedList-class.html).\nالحل: AnimatedList مع GlobalKey.\nبتستخدمها؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post548",
    "tag": "#548_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 22 مايو · 12:00 ظهرًا",
    "video": "videos/post548.mp4",
    "poster": "videos/post548.jpg",
    "caption": "#548_tricky_job\nمحتاج تعدي على نفس الداتا مرتين؟\nPYTHON\nتوثيق Python بيقول إن itertools.tee بتعمل كذا iterator مستقل من iterator واحد، وكل واحد بيقرا العناصر بنفس الترتيب (docs.python.org/3/library/itertools.html#itertools.tee).\nالحل: tee بدل تحويلها ليستة.\nبتعملها إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post549",
    "tag": "#549_tricky_job",
    "topic": "SQL",
    "date": "الأحد 23 مايو · 12:00 ظهرًا",
    "video": "videos/post549.mp4",
    "poster": "videos/post549.jpg",
    "caption": "#549_tricky_job\nالجدول بقى تقيل ومساحته كبيرة؟\nSQL\nتوثيق PostgreSQL بيقول إن VACUUM العادي بيرجع المساحة لإعادة الاستخدام جوه الجدول، لكن VACUUM FULL بيعيد كتابة الجدول في ملف جديد وبياخد قفل حصري طول التنفيذ (postgresql.org/docs/current/sql-vacuum.html).\nالحل: VACUUM FULL في نافذة صيانة.\nجربته قبل كده؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post550",
    "tag": "#550_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 24 مايو · 12:00 ظهرًا",
    "video": "videos/post550.mp4",
    "poster": "videos/post550.jpg",
    "caption": "#550_tricky_job\nبتحل نفس التعارض كل مرة؟\nGIT\nتوثيق Git بيقول إن rerere بتسجل شكل الحل اللي عملته لأي تعارض، ولما يتكرر نفس التعارض بتحله لوحدها من غير ما تسألك (git-scm.com/docs/git-rerere).\nالحل: شغّل git rerere مرة واحدة.\nعندك تعارضات متكررة؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post551",
    "tag": "#551_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 25 مايو · 12:00 ظهرًا",
    "video": "videos/post551.mp4",
    "poster": "videos/post551.jpg",
    "caption": "#551_tricky_job\nعايز تسحب عنصر وتحطه في مكان؟\nFLUTTER\nتوثيق Flutter بيقول إن Draggable بتخلي الودجت يتسحب وبتعرض feedback أثناء السحب، وDragTarget بتستقبل اللي بيتساب فوقها (api.flutter.dev/flutter/widgets/Draggable-class.html).\nالحل: Draggable مع DragTarget.\nمحتاجها في مشروع؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post552",
    "tag": "#552_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 26 مايو · 12:00 ظهرًا",
    "video": "videos/post552.mp4",
    "poster": "videos/post552.jpg",
    "caption": "#552_tricky_job\nعايز أول جزء من ليستة كبيرة؟\nPYTHON\nتوثيق Python بيقول إن itertools.islice بتاخد جزء من iterator ببداية ونهاية وخطوة، من غير ما تنسخ العناصر اللي قبله (docs.python.org/3/library/itertools.html#itertools.islice).\nالحل: islice بدل slicing.\nبتقرا ملفات كبيرة؟\n#Neo #tricky_job #Python #PythonTips #Performance"
  },
  {
    "id": "post553",
    "tag": "#553_tricky_job",
    "topic": "SQL",
    "date": "الخميس 27 مايو · 12:00 ظهرًا",
    "video": "videos/post553.mp4",
    "poster": "videos/post553.jpg",
    "caption": "#553_tricky_job\nمش عارف أي استعلام بياكل الوقت؟\nSQL\nتوثيق PostgreSQL بيقول إن امتداد pg_stat_statements بيسجل كل استعلام بيتنفذ وبيعطي عدد المرات ومتوسط الوقت والصفوف اللي رجعت (postgresql.org/docs/current/pgstatstatements.html).\nالحل: فعّل الامتداد وقيس.\nبتقيس الأداء إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post554",
    "tag": "#554_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 28 مايو · 12:00 ظهرًا",
    "video": "videos/post554.mp4",
    "poster": "videos/post554.jpg",
    "caption": "#554_tricky_job\nعايز تدرج لوني على نص؟\nFLUTTER\nتوثيق Flutter بيقول إن ShaderMask بتطبق Shader على الابن، وblendMode هو اللي بيحدد إزاي الشيدر بيتداخل مع شكل العنصر (api.flutter.dev/flutter/widgets/ShaderMask-class.html).\nالحل: ShaderMask مع LinearGradient.\nجربتها في تصميم؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post555",
    "tag": "#555_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 29 مايو · 12:00 ظهرًا",
    "video": "videos/post555.mp4",
    "poster": "videos/post555.jpg",
    "caption": "#555_tricky_job\nعايز المجموع التراكمي بسطر؟\nPYTHON\nتوثيق Python بيقول إن itertools.accumulate بترجع المجاميع التراكمية، وبتقبل دالة تجميع بدل الجمع العادي، وinitial عشان تبدأ من رقم (docs.python.org/3/library/itertools.html#itertools.accumulate).\nالحل: accumulate بدل اللفة.\nبتجمع الإجماليات إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post556",
    "tag": "#556_tricky_job",
    "topic": "SQL",
    "date": "الأحد 30 مايو · 12:00 ظهرًا",
    "video": "videos/post556.mp4",
    "poster": "videos/post556.jpg",
    "caption": "#556_tricky_job\nجدول ضخم وبتسأل بالتاريخ؟\nSQL\nتوثيق PostgreSQL بيقول إن BRIN بيخزن ملخص لكل مجموعة صفحات بدل كل صف، فبيبقى صغير جدا وبيشتغل أحسن لما البيانات مترتبة طبيعيا زي التواريخ (postgresql.org/docs/current/brin.html).\nالحل: BRIN على عمود التاريخ.\nبتستخدم BRIN؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post557",
    "tag": "#557_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 31 مايو · 12:00 ظهرًا",
    "video": "videos/post557.mp4",
    "poster": "videos/post557.jpg",
    "caption": "#557_tricky_job\nblame بيقولك آخر واحد لمس الملف؟\nGIT\nتوثيق Git بيقول إن خيار C بيخلي blame يدور على الأسطر اللي اتنقلت أو اتنسخت من ملفات تانية في نفس الكوميت، وبتقدر تكرره أوسع (git-scm.com/docs/git-blame).\nالحل: blame -C -C على الملف.\nبتستخدم blame إمتى؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post558",
    "tag": "#558_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 1 يونيو · 12:00 ظهرًا",
    "video": "videos/post558.mp4",
    "poster": "videos/post558.jpg",
    "caption": "#558_tricky_job\nعايز خلفية ضبابية فوق صورة؟\nFLUTTER\nتوثيق Flutter بيقول إن BackdropFilter بتطبق فلتر على كل اللي مرسوم تحتها مش على الابن بس، عشان كده بتحطها جوه ClipRect (api.flutter.dev/flutter/widgets/BackdropFilter-class.html).\nالحل: BackdropFilter جوه ClipRect.\nبتستخدمها في التصميم؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post559",
    "tag": "#559_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 2 يونيو · 12:00 ظهرًا",
    "video": "videos/post559.mp4",
    "poster": "videos/post559.jpg",
    "caption": "#559_tricky_job\nبتعمل نسخة معدلة من dataclass؟\nPYTHON\nتوثيق Python بيقول إن dataclasses.replace بترجع نسخة جديدة وبتحدد فيها الحقول اللي عايز تغيرها بس، والباقي بياخده من الأصل (docs.python.org/3/library/dataclasses.html#dataclasses.replace).\nالحل: replace بدل النسخ اليدوي.\nبتستخدم dataclasses؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post560",
    "tag": "#560_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 3 يونيو · 12:00 ظهرًا",
    "video": "videos/post560.mp4",
    "poster": "videos/post560.jpg",
    "caption": "#560_tricky_job\nالترتيب محتاج مقارنة بين اتنين؟\nPYTHON\nتوثيق Python بيقول إن functools.cmp_to_key بتحول دالة مقارنة بتاخد عنصرين لـ key ينفع مع sorted (docs.python.org/3/library/functools.html#functools.cmp_to_key).\nالحل: cmp_to_key حوالين دالة المقارنة.\nبترتب الحاجات المعقدة إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
{
    "id": "post561",
    "tag": "#561_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 4 يونيو · 12:00 ظهرًا",
    "video": "videos/post561.mp4",
    "poster": "videos/post561.jpg",
    "caption": "#561_tricky_job\nعايز ترسم شكل مش موجود؟\nFLUTTER\nتوثيق Flutter بيقول إن CustomPaint بترسم عن طريق CustomPainter، والرسم كله بيتكتب في paint على Canvas، وshouldRepaint بتحدد إعادة الرسم (api.flutter.dev/flutter/widgets/CustomPaint-class.html).\nالحل: CustomPainter على Canvas.\nبترسم إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post562",
    "tag": "#562_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 5 يونيو · 12:00 ظهرًا",
    "video": "videos/post562.mp4",
    "poster": "videos/post562.jpg",
    "caption": "#562_tricky_job\nليستة ليستات وعايز لفة واحدة؟\nPYTHON\nتوثيق Python بيقول إن itertools.chain.from_iterable بتاخد iterable من iterables وبترجع عناصرهم ورا بعض من غير ليستة جديدة (docs.python.org/3/library/itertools.html#itertools.chain.from_iterable).\nالحل: chain.from_iterable بدل حلقتين.\nبتجمع النتايج إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post563",
    "tag": "#563_tricky_job",
    "topic": "SQL",
    "date": "الأحد 6 يونيو · 12:00 ظهرًا",
    "video": "videos/post563.mp4",
    "poster": "videos/post563.jpg",
    "caption": "#563_tricky_job\nالجدول بيكبر لوحده؟\nSQL\nتوثيق PostgreSQL بيقول إن autovacuum عملية خلفية بتنضف الصفوف الميتة وتحدّث الإحصائيات لوحدها، وبتقدر تظبط إعداداتها لكل جدول (postgresql.org/docs/current/runtime-config-autovacuum.html).\nالحل: ظبط autovacuum لكل جدول.\nبتتابعه إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post564",
    "tag": "#564_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 7 يونيو · 12:00 ظهرًا",
    "video": "videos/post564.mp4",
    "poster": "videos/post564.jpg",
    "caption": "#564_tricky_job\nباج ظهر ومش عارف فين؟\nGIT\nتوثيق Git بيقول إن git bisect run بينفذ أمر على كل كوميت ويقسم المدى نصين لحد ما يوصل لأول كوميت وحش (git-scm.com/docs/git-bisect).\nالحل: bisect run مع اختبار بيفشل.\nبتحاول إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post565",
    "tag": "#565_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 8 يونيو · 12:00 ظهرًا",
    "video": "videos/post565.mp4",
    "poster": "videos/post565.jpg",
    "caption": "#565_tricky_job\nعايز هيدر بيصغر بالسكرول؟\nFLUTTER\nتوثيق Flutter بيقول إن SliverAppBar بتشتغل جوه CustomScrollView، وexpandedHeight وflexibleSpace هما اللي بيخلوها تتقلص مع السكرول (api.flutter.dev/flutter/material/SliverAppBar-class.html).\nالحل: SliverAppBar جوه CustomScrollView.\nبتعملها إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post566",
    "tag": "#566_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 9 يونيو · 12:00 ظهرًا",
    "video": "videos/post566.mp4",
    "poster": "videos/post566.jpg",
    "caption": "#566_tricky_job\nمحتاج كل التوليفات؟\nPYTHON\nتوثيق Python بيقول إن itertools.product بترجع الضرب الديكارتي للـ iterables، وبتقبل repeat عشان تكرر نفس المجموعة (docs.python.org/3/library/itertools.html#itertools.product).\nالحل: product بدل الحلقات.\nبتعملها إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post567",
    "tag": "#567_tricky_job",
    "topic": "SQL",
    "date": "الخميس 10 يونيو · 12:00 ظهرًا",
    "video": "videos/post567.mp4",
    "poster": "videos/post567.jpg",
    "caption": "#567_tricky_job\nاستعلام واحد معلّق الداتابيز؟\nSQL\nتوثيق PostgreSQL بيقول إن statement_timeout بيحدد أقصى مدة لأي استعلام، ولو عدّاها السيرفر بيقطع التنفيذ ويرجع خطأ (postgresql.org/docs/current/runtime-config-client.html#GUC-STATEMENT-TIMEOUT).\nالحل: statement_timeout على الجلسة.\nحاططه في برودكشن؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post568",
    "tag": "#568_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 11 يونيو · 12:00 ظهرًا",
    "video": "videos/post568.mp4",
    "poster": "videos/post568.jpg",
    "caption": "#568_tricky_job\nالسطر كله بيتغير على الفاضي؟\nGIT\nتوثيق Git بيقول إن --word-diff بيقارن بالكلمة بدل السطر، و--word-diff=color بيصبغ التغيير لو الطرفية بتدعم الألوان (git-scm.com/docs/git-diff).\nالحل: word-diff وقت المراجعة.\nبتراجع إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post569",
    "tag": "#569_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 12 يونيو · 12:00 ظهرًا",
    "video": "videos/post569.mp4",
    "poster": "videos/post569.jpg",
    "caption": "#569_tricky_job\nعايز نسبة ثابتة للصورة؟\nFLUTTER\nتوثيق Flutter بيقول إن AspectRatio بتحدد نسبة العرض للارتفاع، والابن بياخد أكبر مساحة ممكنة بالنسبة دي جوه القيود اللي حواليه (api.flutter.dev/flutter/widgets/AspectRatio-class.html).\nالحل: AspectRatio حوالين الصورة.\nبتظبط النسب إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post570",
    "tag": "#570_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 13 يونيو · 12:00 ظهرًا",
    "video": "videos/post570.mp4",
    "poster": "videos/post570.jpg",
    "caption": "#570_tricky_job\nموارد كتير ومحتاج تقفلها؟\nPYTHON\nتوثيق Python بيقول إن contextlib.ExitStack بتسجل مديري سياق وتقفلهم كلهم في الآخر بالترتيب المعاكس، حتى لو حصل خطأ (docs.python.org/3/library/contextlib.html#contextlib.ExitStack).\nالحل: ExitStack بدل try متداخلة.\nبتقفل الموارد إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post571",
    "tag": "#571_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 14 يونيو · 12:00 ظهرًا",
    "video": "videos/post571.mp4",
    "poster": "videos/post571.jpg",
    "caption": "#571_tricky_job\nالترتيب بينزل على القرص؟\nSQL\nتوثيق PostgreSQL بيقول إن work_mem بيحدد الذاكرة المتاحة لكل عملية ترتيب أو hash، ولو الاستعلام محتاج أكتر بيروح لملفات مؤقتة على القرص (postgresql.org/docs/current/runtime-config-resource.html#GUC-WORK-MEM).\nالحل: ارفع work_mem للجلسة.\nعندك ترتيب تقيل؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post572",
    "tag": "#572_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 15 يونيو · 12:00 ظهرًا",
    "video": "videos/post572.mp4",
    "poster": "videos/post572.jpg",
    "caption": "#572_tricky_job\nالريبو فيه حاجة مكسورة؟\nGIT\nتوثيق Git بيقول إن git fsck بيتحقق من كائنات الريبو وروابطه، و--lost-found بيطلع الكائنات اللي مش مربوطة بفرع (git-scm.com/docs/git-fsck).\nالحل: fsck قبل النسخ الاحتياطي.\nجربته قبل كده؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post573",
    "tag": "#573_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 16 يونيو · 12:00 ظهرًا",
    "video": "videos/post573.mp4",
    "poster": "videos/post573.jpg",
    "caption": "#573_tricky_job\nبتقول للمستخدم إن العملية نجحت؟\nFLUTTER\nتوثيق Flutter بيقول إن SnackBar بتتعرض بـ ScaffoldMessenger.of(context).showSnackBar، وبتظهر تحت وبتختفي لوحدها بعد مدة (api.flutter.dev/flutter/material/ScaffoldMessenger-class.html).\nالحل: SnackBar مع ScaffoldMessenger.\nبتعمل الرسايل إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post574",
    "tag": "#574_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 17 يونيو · 12:00 ظهرًا",
    "video": "videos/post574.mp4",
    "poster": "videos/post574.jpg",
    "caption": "#574_tricky_job\nبتحتاج شكل الكلاس مش الكلاس؟\nPYTHON\nتوثيق Python بيقول إن typing.Protocol بتعرّف الشكل المطلوب، وأي كلاس فيه نفس الميثودز بيبقى مطابق من غير وراثة (docs.python.org/3/library/typing.html#typing.Protocol).\nالحل: Protocol بدل كلاس محدد.\nبتستخدمها؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
{
    "id": "post575",
    "tag": "#575_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 18 يونيو · 12:00 ظهرًا",
    "video": "videos/post575.mp4",
    "poster": "videos/post575.jpg",
    "caption": "#575_tricky_job\nعايز تحط عنصر فوق التاني؟\nFLUTTER\nتوثيق Flutter بيقول إن Stack بترص الأبناء فوق بعض بالترتيب، وPositioned بتحدد مكان كل واحد جوه المساحة (api.flutter.dev/flutter/widgets/Stack-class.html).\nالحل: Stack مع Positioned.\nبتعمل التراكب إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post576",
    "tag": "#576_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 19 يونيو · 12:00 ظهرًا",
    "video": "videos/post576.mp4",
    "poster": "videos/post576.jpg",
    "caption": "#576_tricky_job\nبتقارن كل عنصر باللي قبله؟\nPYTHON\nتوثيق Python بيقول إن itertools.pairwise بترجع أزواج متتالية من الـ iterable، كل عنصر مع اللي بعده (docs.python.org/3/library/itertools.html#itertools.pairwise).\nالحل: pairwise بدل المتغير المحمول.\nبتعملها إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post577",
    "tag": "#577_tricky_job",
    "topic": "SQL",
    "date": "الأحد 20 يونيو · 12:00 ظهرًا",
    "video": "videos/post577.mp4",
    "poster": "videos/post577.jpg",
    "caption": "#577_tricky_job\nعمّال كتير على نفس الجدول؟\nSQL\nتوثيق PostgreSQL بيقول إن SKIP LOCKED بتتخطى الصفوف المقفولة من جلسة تانية بدل ما تستنى، وده أساس بناء طابور شغل (postgresql.org/docs/current/sql-select.html).\nالحل: FOR UPDATE SKIP LOCKED.\nبتعمل طابور إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post578",
    "tag": "#578_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 21 يونيو · 12:00 ظهرًا",
    "video": "videos/post578.mp4",
    "poster": "videos/post578.jpg",
    "caption": "#578_tricky_job\nmerge غلط وعايز ترجعه؟\nGIT\nتوثيق Git بيقول إن كوميت المرج ليه أكتر من أب، فلازم -m يحدد الأب الرئيسي قبل ما revert يقلب التغييرات (git-scm.com/docs/git-revert).\nالحل: revert -m 1 على المرج.\nجربته قبل كده؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post579",
    "tag": "#579_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 22 يونيو · 12:00 ظهرًا",
    "video": "videos/post579.mp4",
    "poster": "videos/post579.jpg",
    "caption": "#579_tricky_job\nعايز نسبة من مساحة الأب؟\nFLUTTER\nتوثيق Flutter بيقول إن FractionallySizedBox بتحدد العرض والارتفاع كنسبة من المساحة المتاحة، وalignment بيحدد مكانها (api.flutter.dev/flutter/widgets/FractionallySizedBox-class.html).\nالحل: widthFactor بدل رقم ثابت.\nبتظبط المقاسات إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post580",
    "tag": "#580_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 23 يونيو · 12:00 ظهرًا",
    "video": "videos/post580.mp4",
    "poster": "videos/post580.jpg",
    "caption": "#580_tricky_job\nبتفتح مورد وتقفله بإيدك؟\nPYTHON\nتوثيق Python بيقول إن contextlib.contextmanager بتحول دالة فيها yield لمدير سياق، والكود بعد yield بيتنفذ حتى لو حصل خطأ (docs.python.org/3/library/contextlib.html#contextlib.contextmanager).\nالحل: contextmanager حوالين الإعداد.\nبتكتب مديري سياق؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post581",
    "tag": "#581_tricky_job",
    "topic": "SQL",
    "date": "الخميس 24 يونيو · 12:00 ظهرًا",
    "video": "videos/post581.mp4",
    "poster": "videos/post581.jpg",
    "caption": "#581_tricky_job\nالتحديث على الجدول بطيء؟\nSQL\nتوثيق PostgreSQL بيقول إن fillfactor بيحدد نسبة امتلاء صفحة الجدول، والباقي بيتساب للتحديثات عشان تلاقي مكان في نفس الصفحة (postgresql.org/docs/current/sql-createtable.html).\nالحل: fillfactor أقل للجداول المتحركة.\nجربت تظبطه؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post582",
    "tag": "#582_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 25 يونيو · 12:00 ظهرًا",
    "video": "videos/post582.mp4",
    "poster": "videos/post582.jpg",
    "caption": "#582_tricky_job\nبتراجع نفس الفرع كل جولة؟\nGIT\nتوثيق Git بيقول إن git range-diff بيقارن نسختين من نفس مجموعة الكوميتات وبيوضح الفرق بينهم (git-scm.com/docs/git-range-diff).\nالحل: range-diff بين الجولتين.\nجربته؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post583",
    "tag": "#583_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 26 يونيو · 12:00 ظهرًا",
    "video": "videos/post583.mp4",
    "poster": "videos/post583.jpg",
    "caption": "#583_tricky_job\nعايز ودجت مخفي وحالته محفوظة؟\nFLUTTER\nتوثيق Flutter بيقول إن Offstage بتشيل الابن من الرسم واللمس من غير ما تشيله من الشجرة، فحالته بتفضل موجودة (api.flutter.dev/flutter/widgets/Offstage-class.html).\nالحل: Offstage بدل إزالة الودجت.\nبتحفظ الحالة إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post584",
    "tag": "#584_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 27 يونيو · 12:00 ظهرًا",
    "video": "videos/post584.mp4",
    "poster": "videos/post584.jpg",
    "caption": "#584_tricky_job\nدالة واحدة لأنواع مختلفة؟\nPYTHON\nتوثيق Python بيقول إن functools.singledispatchmethod بتسجل نسخة من الميثود لكل نوع، وبتختار النسخة حسب نوع الوسيط الأول (docs.python.org/3/library/functools.html#functools.singledispatchmethod).\nالحل: singledispatchmethod بدل isinstance.\nبتتعامل مع الأنواع إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post585",
    "tag": "#585_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 28 يونيو · 12:00 ظهرًا",
    "video": "videos/post585.mp4",
    "poster": "videos/post585.jpg",
    "caption": "#585_tricky_job\nالمخطط بيختار خطة غلط؟\nSQL\nتوثيق PostgreSQL بيقول إن CREATE STATISTICS بتجمع إحصائيات على أكتر من عمود مع بعض، فالمخطط بيعرف ارتباط القيم ويختار خطة أحسن (postgresql.org/docs/current/sql-createstatistics.html).\nالحل: إحصائيات على الأعمدة المترابطة.\nجربتها؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post586",
    "tag": "#586_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 29 يونيو · 12:00 ظهرًا",
    "video": "videos/post586.mp4",
    "poster": "videos/post586.jpg",
    "caption": "#586_tricky_job\nعايز تسجل ملاحظة على كوميت؟\nGIT\nتوثيق Git بيقول إن git notes بتخزن ملاحظات مرتبطة بالكوميت من غير ما تغير الكوميت نفسه، وبتظهر في git log (git-scm.com/docs/git-notes).\nالحل: notes بدل تعديل الكوميت.\nبتسجل الملاحظات إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post587",
    "tag": "#587_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 30 يونيو · 12:00 ظهرًا",
    "video": "videos/post587.mp4",
    "poster": "videos/post587.jpg",
    "caption": "#587_tricky_job\nالشاشة بتتبني كلها مع كل تغيير؟\nFLUTTER\nتوثيق Flutter بيقول إن ChangeNotifier بتشعر المستمعين بالتغيير، وListenableBuilder بتبني الجزء اللي بيعتمد عليها بس (api.flutter.dev/flutter/foundation/ChangeNotifier-class.html).\nالحل: ChangeNotifier مع ListenableBuilder.\nبتدير الحالة إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post588",
    "tag": "#588_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 1 يوليو · 12:00 ظهرًا",
    "video": "videos/post588.mp4",
    "poster": "videos/post588.jpg",
    "caption": "#588_tricky_job\nعايز تفلتر بقناع؟\nPYTHON\nتوثيق Python بيقول إن itertools.compress بتاخد الداتا وليستة اختيار وبترجع العناصر اللي اختيارها true، وبتقف لما واحد منهم يخلص (docs.python.org/3/library/itertools.html#itertools.compress).\nالحل: compress بدل zip وشرط.\nبتفلتر إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
{
    "id": "post589",
    "tag": "#589_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 2 يوليو · 12:00 ظهرًا",
    "video": "videos/post589.mp4",
    "poster": "videos/post589.jpg",
    "caption": "#589_tricky_job\nبتعرف إمتى تجيب صفحة جديدة؟\nFLUTTER\nتوثيق Flutter بيقول إن NotificationListener بتسمع إشعارات السكرول زي ScrollNotification، وposition.pixels وmaxScrollExtent بيقولوا إنت فين (api.flutter.dev/flutter/widgets/NotificationListener-class.html).\nالحل: NotificationListener حوالين الليستة.\nبتعمل التحميل إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post590",
    "tag": "#590_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 3 يوليو · 12:00 ظهرًا",
    "video": "videos/post590.mp4",
    "poster": "videos/post590.jpg",
    "caption": "#590_tricky_job\nدالة على ليستة من الصفوف؟\nPYTHON\nتوثيق Python بيقول إن itertools.starmap بتفك كل صف وتنادي الدالة بيه، والنتيجة كسولة (docs.python.org/3/library/itertools.html#itertools.starmap).\nالحل: starmap بدل الحلقة.\nبتطبقها إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post591",
    "tag": "#591_tricky_job",
    "topic": "SQL",
    "date": "الأحد 4 يوليو · 12:00 ظهرًا",
    "video": "videos/post591.mp4",
    "poster": "videos/post591.jpg",
    "caption": "#591_tricky_job\nبتقارن عمودين فيهم NULL؟\nSQL\nتوثيق PostgreSQL بيقول إن GREATEST بترجع أكبر قيمة وبتتجاهل NULL، وLEAST بتعمل العكس (postgresql.org/docs/current/functions-conditional.html).\nالحل: GREATEST بدل CASE.\nبتستخدمها؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post592",
    "tag": "#592_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 5 يوليو · 12:00 ظهرًا",
    "video": "videos/post592.mp4",
    "poster": "videos/post592.jpg",
    "caption": "#592_tricky_job\nعايز رقم إصدار من الريبو؟\nGIT\nتوثيق Git بيقول إن git describe بياخد أقرب tag وبيضيف عدد الكوميتات والهاش، و--tags بيوسع المدى (git-scm.com/docs/git-describe).\nالحل: describe في سكربت الإصدار.\nبتعمل الإصدارات إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post593",
    "tag": "#593_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 6 يوليو · 12:00 ظهرًا",
    "video": "videos/post593.mp4",
    "poster": "videos/post593.jpg",
    "caption": "#593_tricky_job\nبتتحقق من الفورم حقل حقل؟\nFLUTTER\nتوثيق Flutter بيقول إن Form بتجمع الحقول اللي فيها validator، وvalidate على الـ GlobalKey بترجع النتيجة وتظهر الرسايل (api.flutter.dev/flutter/widgets/Form-class.html).\nالحل: Form مع GlobalKey.\nبتتحقق إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post594",
    "tag": "#594_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 7 يوليو · 12:00 ظهرًا",
    "video": "videos/post594.mp4",
    "poster": "videos/post594.jpg",
    "caption": "#594_tricky_job\nحقل محسوب جوه dataclass؟\nPYTHON\nتوثيق Python بيقول إن __post_init__ بتتنفذ بعد تعيين الحقول، فبتقدر تحسب القيم المشتقة جواها (docs.python.org/3/library/dataclasses.html#post-init-processing).\nالحل: __post_init__ للحقل المشتق.\nبتعملها إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post595",
    "tag": "#595_tricky_job",
    "topic": "SQL",
    "date": "الخميس 8 يوليو · 12:00 ظهرًا",
    "video": "videos/post595.mp4",
    "poster": "videos/post595.jpg",
    "caption": "#595_tricky_job\nبتمسح صف وبيطلعلك خطأ؟\nSQL\nتوثيق PostgreSQL بيقول إن ON DELETE بتحدد سلوك الأبناء وقت حذف الأب: CASCADE أو SET NULL أو RESTRICT (postgresql.org/docs/current/ddl-constraints.html).\nالحل: ON DELETE صريح على المفتاح.\nبتظبطه إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post596",
    "tag": "#596_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 9 يوليو · 12:00 ظهرًا",
    "video": "videos/post596.mp4",
    "poster": "videos/post596.jpg",
    "caption": "#596_tricky_job\nتقرير عن الفروع والـ tags؟\nGIT\nتوثيق Git بيقول إن for-each-ref بيلف على المراجع وبيطبع الحقول اللي تحددها بصيغة تنسيق (git-scm.com/docs/git-for-each-ref).\nالحل: for-each-ref في سكربت.\nبتعمل التقرير إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post597",
    "tag": "#597_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 10 يوليو · 12:00 ظهرًا",
    "video": "videos/post597.mp4",
    "poster": "videos/post597.jpg",
    "caption": "#597_tricky_job\nعايز صورة دائرية؟\nFLUTTER\nتوثيق Flutter بيقول إن ClipOval بتقص الابن على شكل بيضاوي جوه حدود الأب (api.flutter.dev/flutter/widgets/ClipOval-class.html).\nالحل: ClipOval حوالين الصورة.\nبتعملها إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post598",
    "tag": "#598_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 11 يوليو · 12:00 ظهرًا",
    "video": "videos/post598.mp4",
    "poster": "videos/post598.jpg",
    "caption": "#598_tricky_job\nعايز تجبر الأبناء ينفذوا ميثود؟\nPYTHON\nتوثيق Python بيقول إن abc.abstractmethod بتمنع إنشاء الكلاس الأساسي، وأي ابن مش منفذ الميثود مش هيتعمل منه كائن (docs.python.org/3/library/abc.html).\nالحل: abstractmethod على الميثود.\nبتفرض الشكل إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post599",
    "tag": "#599_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 12 يوليو · 12:00 ظهرًا",
    "video": "videos/post599.mp4",
    "poster": "videos/post599.jpg",
    "caption": "#599_tricky_job\nالفهرس بقى تقيل أو تالف؟\nSQL\nتوثيق PostgreSQL بيقول إن REINDEX بيعيد بناء الفهرس من البيانات من الأول، وبينضف المساحة الزايدة (postgresql.org/docs/current/sql-reindex.html).\nالحل: REINDEX CONCURRENTLY.\nجربته؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post600",
    "tag": "#600_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 13 يوليو · 12:00 ظهرًا",
    "video": "videos/post600.mp4",
    "poster": "videos/post600.jpg",
    "caption": "#600_tricky_job\nعملت tag غلط وعايز تشيله؟\nGIT\nتوثيق Git بيقول إن git tag -d بتمسح الـ tag محليا، ومسحه من الريموت بيحتاج git push origin --delete (git-scm.com/docs/git-tag).\nالحل: امسح محليا ومرفوع.\nبتمسح الإصدارات إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post601",
    "tag": "#601_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 14 يوليو · 12:00 ظهرًا",
    "video": "videos/post601.mp4",
    "poster": "videos/post601.jpg",
    "caption": "#601_tricky_job\nالأنيميشن بياكل بطارية؟\nFLUTTER\nتوثيق Flutter بيقول إن TickerProvider بيوفر المؤقت للـ AnimationController، والحركة بتتوقف لما الشاشة مش ظاهرة (api.flutter.dev/flutter/scheduler/TickerProvider-class.html).\nالحل: SingleTickerProviderStateMixin.\nبتعمل الأنيميشن إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #Performance"
  },
  {
    "id": "post602",
    "tag": "#602_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 15 يوليو · 12:00 ظهرًا",
    "video": "videos/post602.mp4",
    "poster": "videos/post602.jpg",
    "caption": "#602_tricky_job\nشروط كتير على نفس القيمة؟\nPYTHON\nتوثيق Python بيقول إن match-case بتقارن القيمة بأنماط، وبتشتغل مع الأنواع والقوائم والقواميس (docs.python.org/3/reference/compound_stmts.html#the-match-statement).\nالحل: match-case بدل سلسلة elif.\nبتكتب الشروط إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
{
    "id": "post603",
    "tag": "#603_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 16 يوليو · 12:00 ظهرًا",
    "video": "videos/post603.mp4",
    "poster": "videos/post603.jpg",
    "caption": "#603_tricky_job\nعايز العنصر يكبر لما تدوس؟\nFLUTTER\nتوثيق Flutter بيقول إن Transform.scale بتعمل تحويل مقياس حوالين الابن، وalignment بتحدد نقطة التحويل (api.flutter.dev/flutter/widgets/Transform-class.html).\nالحل: Transform.scale مع أنيميشن.\nبتعمل تأثير الضغط إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post604",
    "tag": "#604_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 17 يوليو · 12:00 ظهرًا",
    "video": "videos/post604.mp4",
    "poster": "videos/post604.jpg",
    "caption": "#604_tricky_job\nبتجمع ليستة في قيمة واحدة؟\nPYTHON\nتوثيق Python بيقول إن functools.reduce بتطبق دالة على عنصرين وتمرر النتيجة مع اللي بعده لحد ما تخلص (docs.python.org/3/library/functools.html#functools.reduce).\nالحل: reduce للعمليات التراكمية.\nبتجمع القيم إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post605",
    "tag": "#605_tricky_job",
    "topic": "SQL",
    "date": "الأحد 18 يوليو · 12:00 ظهرًا",
    "video": "videos/post605.mp4",
    "poster": "videos/post605.jpg",
    "caption": "#605_tricky_job\nجلسات مفتوحة ومفيش شغل؟\nSQL\nتوثيق PostgreSQL بيقول إن idle_in_transaction_session_timeout بيقفل الجلسة اللي قاعدة في ترانزاكشن من غير شغل بعد المدة (postgresql.org/docs/current/runtime-config-client.html).\nالحل: مهلة على الجلسة الخاملة.\nبتتابعها إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post606",
    "tag": "#606_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 19 يوليو · 12:00 ظهرًا",
    "video": "videos/post606.mp4",
    "poster": "videos/post606.jpg",
    "caption": "#606_tricky_job\nعايز تشوف شكل الفروع؟\nGIT\nتوثيق Git بيقول إن --graph بيرسم الكوميتات بخطوط توضح الفروع والدمج، و--all بيضيف كل المراجع (git-scm.com/docs/git-log).\nالحل: log --graph --all.\nجربته؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post607",
    "tag": "#607_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 20 يوليو · 12:00 ظهرًا",
    "video": "videos/post607.mp4",
    "poster": "videos/post607.jpg",
    "caption": "#607_tricky_job\nبتعرض شبكة صور؟\nFLUTTER\nتوثيق Flutter بيقول إن GridView بتعرض الأبناء في شبكة، وSliverGridDelegate بتحدد عدد الأعمدة أو عرض الخلية (api.flutter.dev/flutter/widgets/GridView-class.html).\nالحل: GridView.builder للشبكة.\nبتعرض الشبكات إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post608",
    "tag": "#608_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 21 يوليو · 12:00 ظهرًا",
    "video": "videos/post608.mp4",
    "poster": "videos/post608.jpg",
    "caption": "#608_tricky_job\nعايز حاصل ضرب الأرقام؟\nPYTHON\nتوثيق Python بيقول إن math.prod بترجع حاصل ضرب عناصر الـ iterable، وبتقبل start كقيمة ابتدائية (docs.python.org/3/library/math.html#math.prod).\nالحل: math.prod بدل الحلقة.\nبتحسبها إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post609",
    "tag": "#609_tricky_job",
    "topic": "SQL",
    "date": "الخميس 22 يوليو · 12:00 ظهرًا",
    "video": "videos/post609.mp4",
    "poster": "videos/post609.jpg",
    "caption": "#609_tricky_job\nالاستعلام بينزل للجدول كتير؟\nSQL\nتوثيق PostgreSQL بيقول إن أعمدة INCLUDE بتتخزن في أوراق الفهرس من غير ما تدخل في الترتيب، فبتخلي الفهرس يغطي الاستعلام (postgresql.org/docs/current/sql-createindex.html).\nالحل: INCLUDE للأعمدة الزيادة.\nبتبني الفهارس إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Performance"
  },
  {
    "id": "post610",
    "tag": "#610_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 23 يوليو · 12:00 ظهرًا",
    "video": "videos/post610.mp4",
    "poster": "videos/post610.jpg",
    "caption": "#610_tricky_job\nعايز تقرا كوميت من غير checkout؟\nGIT\nتوثيق Git بيقول إن cat-file بيقرا أي كائن بالهاش، و-p بيطبع المحتوى و-t النوع و-s الحجم (git-scm.com/docs/git-cat-file).\nالحل: cat-file بدل checkout.\nجربته؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post611",
    "tag": "#611_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 24 يوليو · 12:00 ظهرًا",
    "video": "videos/post611.mp4",
    "poster": "videos/post611.jpg",
    "caption": "#611_tricky_job\nعايز انتقال بشكل مخصوص؟\nFLUTTER\nتوثيق Flutter بيقول إن PageRouteBuilder بتديك transitionDuration وpageBuilder وtransitionsBuilder للتحكم في انتقال الصفحة (api.flutter.dev/flutter/widgets/PageRouteBuilder-class.html).\nالحل: PageRouteBuilder للانتقال.\nبتعمل الانتقالات إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post612",
    "tag": "#612_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 25 يوليو · 12:00 ظهرًا",
    "video": "videos/post612.mp4",
    "poster": "videos/post612.jpg",
    "caption": "#612_tricky_job\nبتبني JSON بإيدك؟\nPYTHON\nتوثيق Python بيقول إن json.dumps بتحول الكائن لنص JSON، ومعاها ensure_ascii وindent وdefault (docs.python.org/3/library/json.html#json.dumps).\nالحل: json.dumps بدل النص اليدوي.\nبتبني الـ JSON إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post613",
    "tag": "#613_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 26 يوليو · 12:00 ظهرًا",
    "video": "videos/post613.mp4",
    "poster": "videos/post613.jpg",
    "caption": "#613_tricky_job\nعمود بيتحسب تلقائي؟\nSQL\nتوثيق PostgreSQL بيقول إن العمود المولّد بيتحسب من تعبير على أعمدة تانية مع كل كتابة، ومش بيتكتب من التطبيق (postgresql.org/docs/current/ddl-generated-columns.html).\nالحل: GENERATED ALWAYS AS.\nبتعملها إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post614",
    "tag": "#614_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 27 يوليو · 12:00 ظهرًا",
    "video": "videos/post614.mp4",
    "poster": "videos/post614.jpg",
    "caption": "#614_tricky_job\nعايز كل المراجع وهاشاتها؟\nGIT\nتوثيق Git بيقول إن show-ref بيطبع كل المراجع بالهاش، و--heads و--tags بيفلتروا النوع (git-scm.com/docs/git-show-ref).\nالحل: show-ref بدل branch.\nبتفحص المراجع إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post615",
    "tag": "#615_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 28 يوليو · 12:00 ظهرًا",
    "video": "videos/post615.mp4",
    "poster": "videos/post615.jpg",
    "caption": "#615_tricky_job\nبتاخد إدخال من المستخدم؟\nFLUTTER\nتوثيق Flutter بيقول إن TextField بتاخد TextEditingController للتحكم في النص، وonChanged وkeyboardType للتفاعل (api.flutter.dev/flutter/material/TextField-class.html).\nالحل: TextField مع controller.\nبتاخد الإدخال إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post616",
    "tag": "#616_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 29 يوليو · 12:00 ظهرًا",
    "video": "videos/post616.mp4",
    "poster": "videos/post616.jpg",
    "caption": "#616_tricky_job\nقاموس بمفاتيح وقيم فاضية؟\nPYTHON\nتوثيق Python بيقول إن dict.fromkeys بتعمل قاموس من ليستة مفاتيح بقيمة واحدة لكلهم، والقيمة المترابطة بتتشترك (docs.python.org/3/library/stdtypes.html#dict.fromkeys).\nالحل: fromkeys للقيم الثابتة بس.\nبتعملها إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
{
    "id": "post617",
    "tag": "#617_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 30 يوليو · 12:00 ظهرًا",
    "video": "videos/post617.mp4",
    "poster": "videos/post617.jpg",
    "caption": "#617_tricky_job\nودجت عريض وودجت ياخد الباقي؟\nFLUTTER\nتوثيق Flutter بيقول إن Flexible بتدي الابن مساحة مرنة جوه Row أو Column، وflex بيحدد نصيبه، وExpanded بتفرض أكبر مساحة (api.flutter.dev/flutter/widgets/Flexible-class.html).\nالحل: Flexible بدل العرض الثابت.\nبتوزع المساحات إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post618",
    "tag": "#618_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 31 يوليو · 12:00 ظهرًا",
    "video": "videos/post618.mp4",
    "poster": "videos/post618.jpg",
    "caption": "#618_tricky_job\nعايز تلف وتعيد من الأول؟\nPYTHON\nتوثيق Python بيقول إن itertools.cycle بتخزن العناصر وبترجعها من الأول لما تخلص، فبتولد للأبد (docs.python.org/3/library/itertools.html#itertools.cycle).\nالحل: cycle بدل حساب المؤشر.\nبتعمل التوزيع إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post619",
    "tag": "#619_tricky_job",
    "topic": "SQL",
    "date": "الأحد 1 أغسطس · 12:00 ظهرًا",
    "video": "videos/post619.mp4",
    "poster": "videos/post619.jpg",
    "caption": "#619_tricky_job\nعملية لازم تشتغل مرة واحدة؟\nSQL\nتوثيق PostgreSQL بيقول إن advisory locks مش مربوطة بجدول، انت بتحدد المفتاح، والجلسة التانية بتستنى أو تفشل حسب الدالة (postgresql.org/docs/current/explicit-locking.html).\nالحل: pg_try_advisory_lock للتنسيق.\nبتنسق بين النسخ إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post620",
    "tag": "#620_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 2 أغسطس · 12:00 ظهرًا",
    "video": "videos/post620.mp4",
    "poster": "videos/post620.jpg",
    "caption": "#620_tricky_job\nكود مشترك بين كذا ريبو؟\nGIT\nتوثيق Git بيقول إن submodule بيسجل مسار وكوميت من ريبو تاني، فالمشروع بيعرف النسخة اللي بيستخدمها (git-scm.com/docs/git-submodule).\nالحل: submodule بدل نسخ المجلد.\nبتشارك الكود إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post621",
    "tag": "#621_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 3 أغسطس · 12:00 ظهرًا",
    "video": "videos/post621.mp4",
    "poster": "videos/post621.jpg",
    "caption": "#621_tricky_job\nعايز مسافة مرنة بين عنصرين؟\nFLUTTER\nتوثيق Flutter بيقول إن Spacer بياخد المساحة الفاضية في Row أو Column وبيوزعها حسب flex (api.flutter.dev/flutter/widgets/Spacer-class.html).\nالحل: Spacer بدل المسافة الثابتة.\nبتعمل المسافات إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post622",
    "tag": "#622_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 4 أغسطس · 12:00 ظهرًا",
    "video": "videos/post622.mp4",
    "poster": "videos/post622.jpg",
    "caption": "#622_tricky_job\nعايز تقسم ليستة لمجموعات؟\nPYTHON\nتوثيق Python بيقول إن itertools.batched بتاخد iterable وحجم وبترجع tuples، وآخر مجموعة ممكن تبقى أصغر (docs.python.org/3/library/itertools.html#itertools.batched).\nالحل: batched بدل الشرائح.\nبتقسم الداتا إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post623",
    "tag": "#623_tricky_job",
    "topic": "SQL",
    "date": "الخميس 5 أغسطس · 12:00 ظهرًا",
    "video": "videos/post623.mp4",
    "poster": "videos/post623.jpg",
    "caption": "#623_tricky_job\nالجدول بيكبر والمساحة مش راجعة؟\nSQL\nتوثيق PostgreSQL بيقول إن التحديث والحذف بيسيبوا نسخ قديمة، والتنضيف بيرجع المساحة للجدول مش للسيستم، فالحجم بيكبر (postgresql.org/docs/current/routine-vacuuming.html).\nالحل: قيس n_dead_tup قبل أي حكم.\nبتتابع الحجم إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post624",
    "tag": "#624_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 6 أغسطس · 12:00 ظهرًا",
    "video": "videos/post624.mp4",
    "poster": "videos/post624.jpg",
    "caption": "#624_tricky_job\nعايز تنقل ريبو من غير شبكة؟\nGIT\nتوثيق Git بيقول إن bundle بتحزم الكائنات والمراجع في ملف واحد، وبتعمله clone أو fetch زي أي ريموت (git-scm.com/docs/git-bundle).\nالحل: bundle بدل نسخ .git.\nبتعمل النسخ إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post625",
    "tag": "#625_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 7 أغسطس · 12:00 ظهرًا",
    "video": "videos/post625.mp4",
    "poster": "videos/post625.jpg",
    "caption": "#625_tricky_job\nعناصر كتير وعايزهم يلفوا؟\nFLUTTER\nتوثيق Flutter بيقول إن Wrap بتحط الأبناء في سطر وتنقل للي بعده لما المساحة تخلص، وspacing وrunSpacing للفواصل (api.flutter.dev/flutter/widgets/Wrap-class.html).\nالحل: Wrap بدل Row.\nبتعمل التخطيط إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post626",
    "tag": "#626_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 8 أغسطس · 12:00 ظهرًا",
    "video": "videos/post626.mp4",
    "poster": "videos/post626.jpg",
    "caption": "#626_tricky_job\nبتعمل compile للنمط كل مرة؟\nPYTHON\nتوثيق Python بيقول إن re.compile بتبني كائن النمط مرة واحدة، وبيستخدم في search وmatch من غير إعادة تحليل (docs.python.org/3/library/re.html#re.compile).\nالحل: compile بره الحلقة.\nبتستخدم النمط إزاي؟\n#Neo #tricky_job #Python #PythonTips #Performance"
  },
  {
    "id": "post627",
    "tag": "#627_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 9 أغسطس · 12:00 ظهرًا",
    "video": "videos/post627.mp4",
    "poster": "videos/post627.jpg",
    "caption": "#627_tricky_job\nقيود بتوقف الترتيب الصح؟\nSQL\nتوثيق PostgreSQL بيقول إن القيد لو DEFERRABLE INITIALLY DEFERRED بيتحقق في آخر الترانزاكشن بدل كل جملة (postgresql.org/docs/current/sql-set-constraints.html).\nالحل: DEFERRABLE على القيد.\nبتظبط القيود إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post628",
    "tag": "#628_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 10 أغسطس · 12:00 ظهرًا",
    "video": "videos/post628.mp4",
    "poster": "videos/post628.jpg",
    "caption": "#628_tricky_job\nبتفصل نص عند علامة؟\nPYTHON\nتوثيق Python بيقول إن str.partition بترجع اللي قبل العلامة والعلامة واللي بعدها، ولو العلامة مش موجودة بترجع النص وجزئين فاضيين (docs.python.org/3/library/stdtypes.html#str.partition).\nالحل: partition بدل split.\nبتفصل النصوص إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post629",
    "tag": "#629_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 11 أغسطس · 12:00 ظهرًا",
    "video": "videos/post629.mp4",
    "poster": "videos/post629.jpg",
    "caption": "#629_tricky_job\nعايز العنصر يدخل من الجنب؟\nFLUTTER\nتوثيق Flutter بيقول إن SlideTransition بتطبق إزاحة على الابن حسب Animation، وبتتظبط بـ Tween من Offset (api.flutter.dev/flutter/widgets/SlideTransition-class.html).\nالحل: SlideTransition مع Tween.\nبتعمل الانتقالات إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post630",
    "tag": "#630_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 12 أغسطس · 12:00 ظهرًا",
    "video": "videos/post630.mp4",
    "poster": "videos/post630.jpg",
    "caption": "#630_tricky_job\nملف مؤقت جوه الكود؟\nPYTHON\nتوثيق Python بيقول إن tempfile.NamedTemporaryFile بتعمل ملف باسم فريد وبتحذفه لما تقفل، وdelete=False بتسيبه (docs.python.org/3/library/tempfile.html#tempfile.NamedTemporaryFile).\nالحل: NamedTemporaryFile بدل اسم ثابت.\nبتتعامل مع المؤقت إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
{
    "id": "post631",
    "tag": "#631_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 13 أغسطس · 12:00 ظهرًا",
    "video": "videos/post631.mp4",
    "poster": "videos/post631.jpg",
    "caption": "#631_tricky_job\nهيدر بيختفي وليستة وراه؟\nFLUTTER\nتوثيق Flutter بيقول إن NestedScrollView بتخلي مناطق السكرول تشتغل مع بعض، والهيدر بيتحرك مع الليستة (api.flutter.dev/flutter/widgets/NestedScrollView-class.html).\nالحل: NestedScrollView للربط.\nبتعملها إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post632",
    "tag": "#632_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 14 أغسطس · 12:00 ظهرًا",
    "video": "videos/post632.mp4",
    "poster": "videos/post632.jpg",
    "caption": "#632_tricky_job\nالديكوريتور ضيّع اسم الدالة؟\nPYTHON\nتوثيق Python بيقول إن functools.wraps بينقل الاسم والـ docstring والخصائص للدالة المزيّنة (docs.python.org/3/library/functools.html#functools.wraps).\nالحل: wraps على الدالة الداخلية.\nبتكتب الديكوريتور إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post633",
    "tag": "#633_tricky_job",
    "topic": "SQL",
    "date": "الأحد 15 أغسطس · 12:00 ظهرًا",
    "video": "videos/post633.mp4",
    "poster": "videos/post633.jpg",
    "caption": "#633_tricky_job\nالداتابيز واقفة ومين ماسك؟\nSQL\nتوثيق PostgreSQL بيقول إن pg_locks بيعرض الأقفال الحالية بنوعها والعلاقة والجلسة اللي طلبتها (postgresql.org/docs/current/view-pg-locks.html).\nالحل: اقرا pg_locks مع pg_stat_activity.\nبتفحص الأقفال إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post634",
    "tag": "#634_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 16 أغسطس · 12:00 ظهرًا",
    "video": "videos/post634.mp4",
    "poster": "videos/post634.jpg",
    "caption": "#634_tricky_job\nعايز ترجع كوميتات محلية؟\nGIT\nتوثيق Git بيقول إن reset --soft بيسيب التغييرات مرحّلة، و--mixed بترجعها للشغل، و--hard بيمسحها (git-scm.com/docs/git-reset).\nالحل: soft أو mixed حسب الحاجة.\nبترجع الكوميتات إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post635",
    "tag": "#635_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 17 أغسطس · 12:00 ظهرًا",
    "video": "videos/post635.mp4",
    "poster": "videos/post635.jpg",
    "caption": "#635_tricky_job\nإعدادات على أكتر من مستوى؟\nPYTHON\nتوثيق Python بيقول إن ChainMap بتجمع كذا قاموس وبتدور فيهم بالترتيب، وأول قيمة بتلاقيها هي اللي بترجع (docs.python.org/3/library/collections.html#collections.ChainMap).\nالحل: ChainMap بدل النسخ.\nبتدير الإعدادات إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post636",
    "tag": "#636_tricky_job",
    "topic": "SQL",
    "date": "الأربعاء 18 أغسطس · 12:00 ظهرًا",
    "video": "videos/post636.mp4",
    "poster": "videos/post636.jpg",
    "caption": "#636_tricky_job\nمين الجداول اللي عليها شغل؟\nSQL\nتوثيق PostgreSQL بيقول إن pg_stat_user_tables بيعرض الصفوف الحية والميتة وعدد التحديثات وآخر تنضيف (postgresql.org/docs/current/monitoring-stats.html).\nالحل: قيس من pg_stat_user_tables.\nبتتابع الجداول إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post637",
    "tag": "#637_tricky_job",
    "topic": "GIT",
    "date": "الخميس 19 أغسطس · 12:00 ظهرًا",
    "video": "videos/post637.mp4",
    "poster": "videos/post637.jpg",
    "caption": "#637_tricky_job\nعايز حجم التغيير قبل الكوميت؟\nGIT\nتوثيق Git بيقول إن --stat بيعرض ملخص لكل ملف بعدد الأسطر المضافة والمحذوفة وإجمالي (git-scm.com/docs/git-diff).\nالحل: diff --stat قبل الكوميت.\nبتشوف الحجم إزاي؟\n#Neo #tricky_job #Git #DevOps #DevTips"
  },
  {
    "id": "post638",
    "tag": "#638_tricky_job",
    "topic": "PYTHON",
    "date": "الجمعة 20 أغسطس · 12:00 ظهرًا",
    "video": "videos/post638.mp4",
    "poster": "videos/post638.jpg",
    "caption": "#638_tricky_job\nبترتب بمفتاح من قاموس؟\nPYTHON\nتوثيق Python بيقول إن operator.itemgetter بتعمل دالة بترجع العنصر المحدد، وبتنفع كـ key في sorted (docs.python.org/3/library/operator.html#operator.itemgetter).\nالحل: itemgetter بدل لامبدا.\nبترتب إزاي؟\n#Neo #tricky_job #Python #PythonTips #Data"
  },
  {
    "id": "post639",
    "tag": "#639_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 21 أغسطس · 12:00 ظهرًا",
    "video": "videos/post639.mp4",
    "poster": "videos/post639.jpg",
    "caption": "#639_tricky_job\nبتسجل الخدمات بإيدك؟\nFLUTTER\nتوثيق GetIt بيقول إنك بتسجل الكائنات مرة واحدة وبتجيبها من أي مكان، مع خيارات singleton وlazy (pub.dev/packages/get_it).\nالحل: سجل الخدمات في GetIt.\nبتسجل الخدمات إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #Architecture"
  },
  {
    "id": "post640",
    "tag": "#640_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 22 أغسطس · 12:00 ظهرًا",
    "video": "videos/post640.mp4",
    "poster": "videos/post640.jpg",
    "caption": "#640_tricky_job\nقاموس بمفاتيح معروفة؟\nPYTHON\nتوثيق Python بيقول إن TypedDict بتعرّف مفاتيح القاموس وأنواعها، وأدوات الفحص بتلاقي المفتاح أو النوع الغلط (docs.python.org/3/library/typing.html#typing.TypedDict).\nالحل: TypedDict لشكل القاموس.\nبتعرّف الشكل إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post641",
    "tag": "#641_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 23 أغسطس · 12:00 ظهرًا",
    "video": "videos/post641.mp4",
    "poster": "videos/post641.jpg",
    "caption": "#641_tricky_job\nعايز تنقل التغييرات لداتابيز تانية؟\nSQL\nتوثيق PostgreSQL بيقول إن logical replication بتبعت التغييرات على مستوى الصفوف من الناشر للمشترك، وبتقدر تختار الجداول (postgresql.org/docs/current/logical-replication.html).\nالحل: publication وsubscription.\nبتنقل التغييرات إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post642",
    "tag": "#642_tricky_job",
    "topic": "PYTHON",
    "date": "الثلاثاء 24 أغسطس · 12:00 ظهرًا",
    "video": "videos/post642.mp4",
    "poster": "videos/post642.jpg",
    "caption": "#642_tricky_job\nبتكتب أرقام الثوابت بإيدك؟\nPYTHON\nتوثيق Python بيقول إن enum.auto بتدي كل عضو قيمة تلقائية، فمش محتاج تكتب الأرقام بنفسك (docs.python.org/3/library/enum.html#enum.auto).\nالحل: auto بدل الترقيم.\nبتعرّف الثوابت إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post643",
    "tag": "#643_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 25 أغسطس · 12:00 ظهرًا",
    "video": "videos/post643.mp4",
    "poster": "videos/post643.jpg",
    "caption": "#643_tricky_job\nعايز تخفف شفافية عنصر؟\nFLUTTER\nتوثيق Flutter بيقول إن Opacity بتطبق شفافية على الابن، ولو صفر مش بيترسم لكن مساحته بتفضل (api.flutter.dev/flutter/widgets/Opacity-class.html).\nالحل: Opacity بدل الإخفاء.\nبتخفف الشفافية إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post644",
    "tag": "#644_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 26 أغسطس · 12:00 ظهرًا",
    "video": "videos/post644.mp4",
    "poster": "videos/post644.jpg",
    "caption": "#644_tricky_job\nعايز تحول dataclass لقاموس؟\nPYTHON\nتوثيق Python بيقول إن dataclasses.asdict بتحول الكائن وقيمه المتداخلة لقواميس وليستات (docs.python.org/3/library/dataclasses.html#dataclasses.asdict).\nالحل: asdict بدل التحويل اليدوي.\nبتحول الكائنات إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
{
    "id": "post645",
    "tag": "#645_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 27 أغسطس · 12:00 ظهرًا",
    "video": "videos/post645.mp4",
    "poster": "videos/post645.jpg",
    "caption": "#645_tricky_job\nنص فيه أجزاء ملوّنة؟\nFLUTTER\nتوثيق Flutter بيقول إن Text.rich بتاخد TextSpan وكل جزء ليه ستايله، والسبانز بتتداخل (api.flutter.dev/flutter/widgets/Text/Text.rich.html).\nالحل: Text.rich بدل Row.\nبتنسّق النصوص إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post646",
    "tag": "#646_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 28 أغسطس · 12:00 ظهرًا",
    "video": "videos/post646.mp4",
    "poster": "videos/post646.jpg",
    "caption": "#646_tricky_job\nعايز أول جزء بس من ليستة؟\nPYTHON\nتوثيق Python بيقول إن takewhile بترجع العناصر طول ما الشرط true وأول ما يبقى false بتقف (docs.python.org/3/library/itertools.html#itertools.takewhile).\nالحل: takewhile للجزء الأول.\nبتاخد الجزء الأول إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post647",
    "tag": "#647_tricky_job",
    "topic": "SQL",
    "date": "الأحد 29 أغسطس · 12:00 ظهرًا",
    "video": "videos/post647.mp4",
    "poster": "videos/post647.jpg",
    "caption": "#647_tricky_job\nكل مستخدم يشوف صفوفه بس؟\nSQL\nتوثيق PostgreSQL بيقول إن Row Level Security بتخلي الداتابيز تفلتر الصفوف لكل دور حسب السياسة (postgresql.org/docs/current/ddl-rowsecurity.html).\nالحل: RLS وسياسة للصفوف.\nبتأمن الصفوف إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post648",
    "tag": "#648_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 30 أغسطس · 12:00 ظهرًا",
    "video": "videos/post648.mp4",
    "poster": "videos/post648.jpg",
    "caption": "#648_tricky_job\nعايز الكوميتات من غير تفاصيل؟\nGIT\nتوثيق Git بيقول إن rev-list بيطبع الهاشات بس وبيقبل مدى وفلترة بالتاريخ والمؤلف (git-scm.com/docs/git-rev-list).\nالحل: rev-list بدل log.\nبتعد الكوميتات إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post649",
    "tag": "#649_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 31 أغسطس · 12:00 ظهرًا",
    "video": "videos/post649.mp4",
    "poster": "videos/post649.jpg",
    "caption": "#649_tricky_job\nالنص طالع بره الكارت؟\nFLUTTER\nتوثيق Flutter بيقول إن FittedBox بتكبر أو تصغر الابن عشان يدخل في القيود المتاحة (api.flutter.dev/flutter/widgets/FittedBox-class.html).\nالحل: FittedBox حوالين النص.\nبتظبط المقاسات إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post650",
    "tag": "#650_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 1 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post650.mp4",
    "poster": "videos/post650.jpg",
    "caption": "#650_tricky_job\nعايز تتخطى أول جزء؟\nPYTHON\nتوثيق Python بيقول إن dropwhile بتتخطى العناصر طول ما الشرط true وبعدها بترجع الباقي (docs.python.org/3/library/itertools.html#itertools.dropwhile).\nالحل: dropwhile للتخطي.\nبتتخطى الأجزاء إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post651",
    "tag": "#651_tricky_job",
    "topic": "SQL",
    "date": "الخميس 2 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post651.mp4",
    "poster": "videos/post651.jpg",
    "caption": "#651_tricky_job\nالتطبيق داخل بصلاحية المالك؟\nSQL\nتوثيق PostgreSQL بيقول إن GRANT بتدي صلاحيات محددة على جداول أو schemas لدور معين (postgresql.org/docs/current/sql-grant.html).\nالحل: دور محدود وGRANT محدد.\nبتدير الصلاحيات إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post652",
    "tag": "#652_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 3 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post652.mp4",
    "poster": "videos/post652.jpg",
    "caption": "#652_tricky_job\nأنهي فرع اندمج فعلًا؟\nGIT\nتوثيق Git بيقول إن show-branch بيعرض الفروع جنب بعض بعلامات توضح الكوميتات المشتركة والمختلفة (git-scm.com/docs/git-show-branch).\nالحل: show-branch قبل الدمج.\nبتفحص الفروع إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post653",
    "tag": "#653_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 4 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post653.mp4",
    "poster": "videos/post653.jpg",
    "caption": "#653_tricky_job\nالمستخدم عايز ينسخ النص؟\nFLUTTER\nتوثيق Flutter بيقول إن SelectableText بتعرض النص وتسمح بتحديده ونسخه (api.flutter.dev/flutter/material/SelectableText-class.html).\nالحل: SelectableText بدل Text.\nبتعرض النصوص إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post654",
    "tag": "#654_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 5 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post654.mp4",
    "poster": "videos/post654.jpg",
    "caption": "#654_tricky_job\nعايز رقم بحجم ثابت؟\nPYTHON\nتوثيق Python بيقول إن zfill بتحط أصفار على الشمال لحد الطول المطلوب (docs.python.org/3/library/stdtypes.html#str.zfill).\nالحل: zfill بدل الحلقات.\nبتظبط الأرقام إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post655",
    "tag": "#655_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 6 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post655.mp4",
    "poster": "videos/post655.jpg",
    "caption": "#655_tricky_job\nالاستعلام بياخد جدول غلط؟\nSQL\nتوثيق PostgreSQL بيقول إن search_path بيحدد ترتيب البحث عن الجداول والدوال (postgresql.org/docs/current/ddl-schemas.html#DDL-SCHEMAS-PATH).\nالحل: search_path واضح.\nبتدير الـ schemas إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post656",
    "tag": "#656_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 7 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post656.mp4",
    "poster": "videos/post656.jpg",
    "caption": "#656_tricky_job\nإيه الملفات اللي Git بيتابعها؟\nGIT\nتوثيق Git بيقول إن ls-files بيطبع الملفات المتتبعة في الفهرس (git-scm.com/docs/git-ls-files).\nالحل: ls-files بدل find.\nبتفحص الملفات إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post657",
    "tag": "#657_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 8 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post657.mp4",
    "poster": "videos/post657.jpg",
    "caption": "#657_tricky_job\nقسم يفتح ويقفل لوحده؟\nFLUTTER\nتوثيق Flutter بيقول إن ExpansionTile بتعرض عنوان وبتفتح على محتوى لما تدوس (api.flutter.dev/flutter/material/ExpansionTile-class.html).\nالحل: ExpansionTile للأقسام.\nبتعمل الأقسام دي إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post658",
    "tag": "#658_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 9 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post658.mp4",
    "poster": "videos/post658.jpg",
    "caption": "#658_tricky_job\nفين مكان العنصر في ليستة مرتبة؟\nPYTHON\nتوثيق Python بيقول إن bisect_left بترجع نقطة الإدخال اللي تحافظ على الترتيب (docs.python.org/3/library/bisect.html#bisect.bisect_left).\nالحل: bisect_left بدل اللف.\nبتدخل العناصر إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
{
    "id": "post659",
    "tag": "#659_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 10 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post659.mp4",
    "poster": "videos/post659.jpg",
    "caption": "#659_tricky_job\nعنصرين بيتبدلوا بخشونة؟\nFLUTTER\nتوثيق Flutter بيقول إن AnimatedCrossFade بتعمل انتقال بين عنصرين حسب crossFadeState (api.flutter.dev/flutter/widgets/AnimatedCrossFade-class.html).\nالحل: AnimatedCrossFade بين العنصرين.\nبتعمل الانتقال إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post660",
    "tag": "#660_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 11 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post660.mp4",
    "poster": "videos/post660.jpg",
    "caption": "#660_tricky_job\nالحساب التقيل بيتكرر كل مرة؟\nPYTHON\nتوثيق Python بيقول إن cached_property بتحسب القيمة أول مرة وبتخزنها على الكائن (docs.python.org/3/library/functools.html#functools.cached_property).\nالحل: cached_property بدل property.\nبتخزن القيم المحسوبة إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post661",
    "tag": "#661_tricky_job",
    "topic": "SQL",
    "date": "الأحد 12 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post661.mp4",
    "poster": "videos/post661.jpg",
    "caption": "#661_tricky_job\nإدخال مكرر بيوقع السكربت؟\nSQL\nتوثيق PostgreSQL بيقول إن ON CONFLICT بيعالج تعارض القيد الفريد بدل ما يرمي خطأ (postgresql.org/docs/current/sql-insert.html).\nالحل: ON CONFLICT DO NOTHING.\nبتتعامل مع التكرار إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post662",
    "tag": "#662_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 13 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post662.mp4",
    "poster": "videos/post662.jpg",
    "caption": "#662_tricky_job\nforce push بيمسح شغل غيرك؟\nGIT\nتوثيق Git بيقول إن --force-with-lease بيرفض الدفع لو الفرع البعيد اتغير بعد آخر fetch (git-scm.com/docs/git-push).\nالحل: --force-with-lease بدل --force.\nبتعمل force push إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post663",
    "tag": "#663_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 14 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post663.mp4",
    "poster": "videos/post663.jpg",
    "caption": "#663_tricky_job\nدروب داون مش واضح للمستخدم؟\nFLUTTER\nتوثيق Flutter بيقول إن SegmentedButton بتعرض مجموعة أزرار متصلة وبتدير الاختيار (api.flutter.dev/flutter/material/SegmentedButton-class.html).\nالحل: SegmentedButton بدل الدروب داون.\nبتعرض الاختيارات إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post664",
    "tag": "#664_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 15 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post664.mp4",
    "poster": "videos/post664.jpg",
    "caption": "#664_tricky_job\nفلترة بقناع من true وfalse؟\nPYTHON\nتوثيق Python بيقول إن compress بترجع العناصر اللي قناعها true وبتقف عند أقصر مدخل (docs.python.org/3/library/itertools.html#itertools.compress).\nالحل: compress بدل الحلقة.\nبتفلتر بالقناع إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post665",
    "tag": "#665_tricky_job",
    "topic": "SQL",
    "date": "الخميس 16 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post665.mp4",
    "poster": "videos/post665.jpg",
    "caption": "#665_tricky_job\nاستعلام تقيل كل مرة؟\nSQL\nتوثيق PostgreSQL بيقول إن Materialized View بتحفظ نتيجة الاستعلام على القرص وبتتحدث بـ REFRESH (postgresql.org/docs/current/rules-materializedviews.html).\nالحل: Materialized view مع refresh.\nبتسرع الاستعلام إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post666",
    "tag": "#666_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 17 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post666.mp4",
    "poster": "videos/post666.jpg",
    "caption": "#666_tricky_job\nمحتاج فرعين في نفس الوقت؟\nGIT\nتوثيق Git بيقول إن worktree بيضيف مجلد شغال تاني على فرع مختلف من نفس الريبو (git-scm.com/docs/git-worktree).\nالحل: worktree بدل الـ stash.\nبتشتغل على فرعين إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post667",
    "tag": "#667_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 18 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post667.mp4",
    "poster": "videos/post667.jpg",
    "caption": "#667_tricky_job\nContainer لمجرد خلفية؟\nFLUTTER\nتوثيق Flutter بيقول إن DecoratedBox بترسم Decoration حوالين الابن (api.flutter.dev/flutter/widgets/DecoratedBox-class.html).\nالحل: DecoratedBox بدل Container.\nبتزوق العناصر إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post668",
    "tag": "#668_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 19 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post668.mp4",
    "poster": "videos/post668.jpg",
    "caption": "#668_tricky_job\nنص متعدد السطور طالع مزحلق؟\nPYTHON\nتوثيق Python بيقول إن dedent بتشيل المسافة المشتركة من بداية كل سطر (docs.python.org/3/library/textwrap.html#textwrap.dedent).\nالحل: dedent قبل الطباعة.\nبتظبط النصوص إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post669",
    "tag": "#669_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 20 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post669.mp4",
    "poster": "videos/post669.jpg",
    "caption": "#669_tricky_job\nقيد جديد بيقفل الجدول؟\nSQL\nتوثيق PostgreSQL بيقول إن القيد بـ NOT VALID بيتطبق على الجديد بس وبيتحقق بعدها بـ VALIDATE CONSTRAINT (postgresql.org/docs/current/sql-altertable.html).\nالحل: NOT VALID ثم VALIDATE.\nبتضيف القيود إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post670",
    "tag": "#670_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 21 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post670.mp4",
    "poster": "videos/post670.jpg",
    "caption": "#670_tricky_job\nمين الكوميت اللي كسر الكود؟\nGIT\nتوثيق Git بيقول إن bisect بيعمل بحث ثنائي بين كوميت سليم وكوميت بايظ (git-scm.com/docs/git-bisect).\nالحل: bisect بدل التجربة اليدوية.\nبتلاقي الكوميت البايظ إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post671",
    "tag": "#671_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 22 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post671.mp4",
    "poster": "videos/post671.jpg",
    "caption": "#671_tricky_job\nأقسام الشاشة بتبدل إزاي؟\nFLUTTER\nتوثيق Flutter بيقول إن TabBar مع TabBarView بيتشاركوا controller فالسحب والضغط بيتزامنوا (api.flutter.dev/flutter/material/TabBar-class.html).\nالحل: TabBar مع TabBarView.\nبتعمل التابات إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post672",
    "tag": "#672_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 23 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post672.mp4",
    "poster": "videos/post672.jpg",
    "caption": "#672_tricky_job\nالتوقيت بيتحول غلط؟\nPYTHON\nتوثيق Python بيقول إن ZoneInfo بتحمل المنطقة من قاعدة بيانات IANA وبتاخد التوقيت الصيفي في الحساب (docs.python.org/3/library/zoneinfo.html).\nالحل: zoneinfo بدل التوقيت المحلي.\nبتظبط التوقيت إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
{
    "id": "post673",
    "tag": "#673_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 24 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post673.mp4",
    "poster": "videos/post673.jpg",
    "caption": "#673_tricky_job\nعنصر بيطير بين الشاشتين؟\nFLUTTER\nتوثيق Flutter بيقول إن Hero بيربط عنصرين بنفس الـ tag وبيعمل حركة بينهم وقت التنقل (api.flutter.dev/flutter/widgets/Hero-class.html).\nالحل: Hero بنفس الـ tag في الاتنين.\nبتعمل الانتقال ده إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post674",
    "tag": "#674_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 25 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post674.mp4",
    "poster": "videos/post674.jpg",
    "caption": "#674_tricky_job\nاختبار بيعمل طلب شبكة؟\nPYTHON\nتوثيق Python بيقول إن patch بيستبدل الكائن بمحاكي في نطاق محدد وبيرجعه بعد النطاق (docs.python.org/3/library/unittest.mock.html#unittest.mock.patch).\nالحل: patch بدل الطلب الحقيقي.\nبتعمل الاختبارات إزاي؟\n#Neo #tricky_job #Python #PythonTips #Testing"
  },
  {
    "id": "post675",
    "tag": "#675_tricky_job",
    "topic": "SQL",
    "date": "الأحد 26 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post675.mp4",
    "poster": "videos/post675.jpg",
    "caption": "#675_tricky_job\nالاستعلام بطيء ومش عارف ليه؟\nSQL\nتوثيق PostgreSQL بيقول إن EXPLAIN مع ANALYZE وBUFFERS بيطلع الخطة بأوقات فعلية وقراءة الكاش والقرص (postgresql.org/docs/current/sql-explain.html).\nالحل: EXPLAIN (ANALYZE, BUFFERS).\nبتحلل الاستعلامات إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post676",
    "tag": "#676_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 27 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post676.mp4",
    "poster": "videos/post676.jpg",
    "caption": "#676_tricky_job\nفروع بعيدة ميتة في القايمة؟\nGIT\nتوثيق Git بيقول إن --prune بيشيل المراجع البعيدة اللي بقت مش موجودة على السيرفر (git-scm.com/docs/git-fetch).\nالحل: fetch --prune كل يوم.\nبتنضف الفروع إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post677",
    "tag": "#677_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 28 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post677.mp4",
    "poster": "videos/post677.jpg",
    "caption": "#677_tricky_job\nصورة محتاجة تكبير وسحب؟\nFLUTTER\nتوثيق Flutter بيقول إن InteractiveViewer بتدعم التكبير والسحب مع حدود للمقياس (api.flutter.dev/flutter/widgets/InteractiveViewer-class.html).\nالحل: InteractiveViewer حوالين الصورة.\nبتعمل التكبير إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post678",
    "tag": "#678_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 29 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post678.mp4",
    "poster": "videos/post678.jpg",
    "caption": "#678_tricky_job\nتغيير امتداد ملف بأمان؟\nPYTHON\nتوثيق Python بيقول إن with_suffix بترجع مسار جديد بنفس الاسم بامتداد تاني (docs.python.org/3/library/pathlib.html#pathlib.PurePath.with_suffix).\nالحل: with_suffix بدل التقسيم.\nبتغير الامتدادات إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post679",
    "tag": "#679_tricky_job",
    "topic": "SQL",
    "date": "الخميس 30 سبتمبر · 12:00 ظهرًا",
    "video": "videos/post679.mp4",
    "poster": "videos/post679.jpg",
    "caption": "#679_tricky_job\nسكربت بيشتغل مرتين مع بعض؟\nSQL\nتوثيق PostgreSQL بيقول إن pg_advisory_lock بتمسك قفل على مستوى التطبيق بمفتاح تختاره (postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADVISORY-LOCKS).\nالحل: advisory lock حوالين المهمة.\nبتمنع التداخل إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post680",
    "tag": "#680_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 1 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post680.mp4",
    "poster": "videos/post680.jpg",
    "caption": "#680_tricky_job\nملف دخل التجهيز بالغلط؟\nGIT\nتوثيق Git بيقول إن restore --staged بتشيل الملف من منطقة التجهيز وبتسيب تعديلاتك زي ما هي (git-scm.com/docs/git-restore).\nالحل: restore --staged للملف.\nبتظبط التجهيز إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post681",
    "tag": "#681_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 2 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post681.mp4",
    "poster": "videos/post681.jpg",
    "caption": "#681_tricky_job\nكارت بحواف مايلة؟\nFLUTTER\nتوثيق Flutter بيقول إن ClipPath بتقص الابن بمسار من CustomClipper (api.flutter.dev/flutter/widgets/ClipPath-class.html).\nالحل: ClipPath مع CustomClipper.\nبتقص العناصر إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post682",
    "tag": "#682_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 3 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post682.mp4",
    "poster": "videos/post682.jpg",
    "caption": "#682_tricky_job\nملفات مؤقتة بتتراكم؟\nPYTHON\nتوثيق Python بيقول إن TemporaryDirectory بتعمل مجلد مؤقت وبتشيله وكل اللي جواه بعد النطاق (docs.python.org/3/library/tempfile.html#tempfile.TemporaryDirectory).\nالحل: TemporaryDirectory في with.\nبتدير الملفات المؤقتة إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post683",
    "tag": "#683_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 4 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post683.mp4",
    "poster": "videos/post683.jpg",
    "caption": "#683_tricky_job\nخطوة فشلت وضيّعت الشغل؟\nSQL\nتوثيق PostgreSQL بيقول إن SAVEPOINT بتعمل نقطة ترجع لها بـ ROLLBACK TO SAVEPOINT جوه الترانزاكشن (postgresql.org/docs/current/sql-savepoint.html).\nالحل: SAVEPOINT بين الخطوات.\nبتدير الترانزاكشن إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post684",
    "tag": "#684_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 5 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post684.mp4",
    "poster": "videos/post684.jpg",
    "caption": "#684_tricky_job\nمحتاج محتوى كوميت قديم؟\nGIT\nتوثيق Git بيقول إن cat-file بيطبع نوع الكائن ومحتواه أو حجمه (git-scm.com/docs/git-cat-file).\nالحل: cat-file بدل checkout.\nبتفحص الكائنات إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post685",
    "tag": "#685_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 6 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post685.mp4",
    "poster": "videos/post685.jpg",
    "caption": "#685_tricky_job\nسحب عنصر بعد ضغطة طويلة؟\nFLUTTER\nتوثيق Flutter بيقول إن LongPressDraggable بتبدأ السحب بعد ضغطة طويلة وبتقبل feedback وonDragEnd (api.flutter.dev/flutter/widgets/LongPressDraggable-class.html).\nالحل: LongPressDraggable في الليستة.\nبتعمل السحب إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post686",
    "tag": "#686_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 7 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post686.mp4",
    "poster": "videos/post686.jpg",
    "caption": "#686_tricky_job\nمحتاج تعرف باراميترات دالة؟\nPYTHON\nتوثيق Python بيقول إن signature بترجع توقيع الدالة بباراميتراته وقيمه الافتراضية (docs.python.org/3/library/inspect.html#inspect.signature).\nالحل: signature بدل التحقق اليدوي.\nبتقرا التوقيعات إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
{
    "id": "post687",
    "tag": "#687_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 8 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post687.mp4",
    "poster": "videos/post687.jpg",
    "caption": "#687_tricky_job\nعنصر بيتحرك لمكان جديد؟\nFLUTTER\nتوثيق Flutter بيقول إن AnimatedPositioned جوه Stack بتعمل انتقال بين القيم القديمة والجديدة (api.flutter.dev/flutter/widgets/AnimatedPositioned-class.html).\nالحل: AnimatedPositioned جوه Stack.\nبتعمل الحركة إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post688",
    "tag": "#688_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 9 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post688.mp4",
    "poster": "videos/post688.jpg",
    "caption": "#688_tricky_job\nمهام async والأخطاء بتضيع؟\nPYTHON\nتوثيق Python بيقول إن TaskGroup بتشغل المهام مع بعض وبتجمع أخطائها في ExceptionGroup (docs.python.org/3/library/asyncio-task.html#task-groups).\nالحل: TaskGroup بدل gather.\nبتجمع المهام إزاي؟\n#Neo #tricky_job #Python #PythonTips #Async"
  },
  {
    "id": "post689",
    "tag": "#689_tricky_job",
    "topic": "SQL",
    "date": "الأحد 10 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post689.mp4",
    "poster": "videos/post689.jpg",
    "caption": "#689_tricky_job\nعمال بيكتسحوا نفس الصفوف؟\nSQL\nتوثيق PostgreSQL بيقول إن SKIP LOCKED بيتخطى الصفوف المقفولة بدل ما يستنى (postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE).\nالحل: FOR UPDATE SKIP LOCKED.\nبتوزع الشغل إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post690",
    "tag": "#690_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 11 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post690.mp4",
    "poster": "videos/post690.jpg",
    "caption": "#690_tricky_job\nمين كتب السطر ده؟\nGIT\nتوثيق Git بيقول إن blame -L بتحدد مدى السطور اللي هتظهر (git-scm.com/docs/git-blame).\nالحل: blame -L للمدى.\nبتتتبع السطور إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post691",
    "tag": "#691_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 12 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post691.mp4",
    "poster": "videos/post691.jpg",
    "caption": "#691_tricky_job\nزرار بيكبر لما تدوس عليه؟\nFLUTTER\nتوثيق Flutter بيقول إن ScaleTransition بتستخدم Animation<double> كمقياس للابن (api.flutter.dev/flutter/widgets/ScaleTransition-class.html).\nالحل: ScaleTransition مع controller.\nبتعمل التكبير إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post692",
    "tag": "#692_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 13 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post692.mp4",
    "poster": "videos/post692.jpg",
    "caption": "#692_tricky_job\nكود تقيل بيوقف الحلقة؟\nPYTHON\nتوثيق Python بيقول إن asyncio.to_thread بتشغل الدالة في ثريد وبترجع النتيجة بشكل awaitable (docs.python.org/3/library/asyncio-task.html#asyncio.to_thread).\nالحل: to_thread للكود المتزامن.\nبتشغل الكود التقيل إزاي؟\n#Neo #tricky_job #Python #PythonTips #Async"
  },
  {
    "id": "post693",
    "tag": "#693_tricky_job",
    "topic": "SQL",
    "date": "الخميس 14 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post693.mp4",
    "poster": "videos/post693.jpg",
    "caption": "#693_tricky_job\nاستعلام بيعطل الشغل؟\nSQL\nتوثيق PostgreSQL بيقول إن pg_cancel_backend بتبعت إلغاء للاستعلام الجاري في الجلسة (postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADMIN-SIGNAL).\nالحل: pg_cancel_backend للاستعلام.\nبتوقف الاستعلامات إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post694",
    "tag": "#694_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 15 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post694.mp4",
    "poster": "videos/post694.jpg",
    "caption": "#694_tricky_job\nملف متجاهل ولسه ظاهر؟\nGIT\nتوثيق Git بيقول إن check-ignore بيبين أنهي قاعدة تجاهل طبقها ومن أنهي ملف (git-scm.com/docs/git-check-ignore).\nالحل: check-ignore -v للملف.\nبتفحص التجاهل إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post695",
    "tag": "#695_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 16 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post695.mp4",
    "poster": "videos/post695.jpg",
    "caption": "#695_tricky_job\nالحركة خطية وباردة؟\nFLUTTER\nتوثيق Flutter بيقول إن CurvedAnimation بتطبق منحنى على أنيميشن موجود (api.flutter.dev/flutter/animation/CurvedAnimation-class.html).\nالحل: CurvedAnimation على الـ controller.\nبتظبط الحركة إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post696",
    "tag": "#696_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 17 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post696.mp4",
    "poster": "videos/post696.jpg",
    "caption": "#696_tricky_job\nثريدين بيعدلوا نفس المتغير؟\nPYTHON\nتوثيق Python بيقول إن Lock بيضمن إن ثريد واحد بس يدخل الجزء الحرج (docs.python.org/3/library/threading.html#threading.Lock).\nالحل: with lock حوالين التعديل.\nبتحمي البيانات إزاي؟\n#Neo #tricky_job #Python #PythonTips #Concurrency"
  },
  {
    "id": "post697",
    "tag": "#697_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 18 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post697.mp4",
    "poster": "videos/post697.jpg",
    "caption": "#697_tricky_job\nالمخطط بيختار فهرس غلط؟\nSQL\nتوثيق PostgreSQL بيقول إن default_statistics_target بيحدد حجم العينة اللي ANALYZE بيجمعها (postgresql.org/docs/current/runtime-config-query.html#GUC-DEFAULT-STATISTICS-TARGET).\nالحل: ارفع statistics للعمود.\nبتظبط الإحصائيات إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post698",
    "tag": "#698_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 19 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post698.mp4",
    "poster": "videos/post698.jpg",
    "caption": "#698_tricky_job\nتبعت تعديلاتك من غير ريبو مشترك؟\nGIT\nتوثيق Git بيقول إن format-patch بيعمل ملفات فيها الكوميتات بصيغة تنفع تتبعت بالإيميل (git-scm.com/docs/git-format-patch).\nالحل: format-patch للمدى.\nبتبعت التعديلات إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post699",
    "tag": "#699_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 20 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post699.mp4",
    "poster": "videos/post699.jpg",
    "caption": "#699_tricky_job\nشكل السكرول مختلف بين المنصات؟\nFLUTTER\nتوثيق Flutter بيقول إن OverscrollIndicator بيحدد شكل التأثير لما السحب يعدي آخر العنصر (api.flutter.dev/flutter/widgets/ScrollConfiguration-class.html).\nالحل: OverscrollIndicator في ScrollConfiguration.\nبتظبط السكرول إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post700",
    "tag": "#700_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 21 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post700.mp4",
    "poster": "videos/post700.jpg",
    "caption": "#700_tricky_job\nمعرف فريد من غير تنسيق؟\nPYTHON\nتوثيق Python بيقول إن uuid4 بتولد معرف عشوائي من 128 بت (docs.python.org/3/library/uuid.html#uuid.uuid4).\nالحل: uuid4 بدل العدادات.\nبتعمل المعرفات إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
{
    "id": "post701",
    "tag": "#701_tricky_job",
    "topic": "FLUTTER",
    "date": "الجمعة 22 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post701.mp4",
    "poster": "videos/post701.jpg",
    "caption": "#701_tricky_job\nأيقونة تلف حوالين نفسها؟\nFLUTTER\nتوثيق Flutter بيقول إن AnimatedRotation بتاخد عدد اللفات في turns وبتعمل انتقال عليه (api.flutter.dev/flutter/widgets/AnimatedRotation-class.html).\nالحل: AnimatedRotation مع turns.\nبتعمل الدوران إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post702",
    "tag": "#702_tricky_job",
    "topic": "PYTHON",
    "date": "السبت 23 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post702.mp4",
    "poster": "videos/post702.jpg",
    "caption": "#702_tricky_job\nبتفتح مية طلب مرة واحدة؟\nPYTHON\nتوثيق Python بيقول إن Semaphore بيحدد عدد المهام اللي بتشتغل في نفس الوقت (docs.python.org/3/library/asyncio-sync.html#asyncio.Semaphore).\nالحل: Semaphore حوالين الطلبات.\nبتحدد التزامن إزاي؟\n#Neo #tricky_job #Python #PythonTips #Async"
  },
  {
    "id": "post703",
    "tag": "#703_tricky_job",
    "topic": "SQL",
    "date": "الأحد 24 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post703.mp4",
    "poster": "videos/post703.jpg",
    "caption": "#703_tricky_job\nفهرس على الجدول كله ومش مستخدم؟\nSQL\nتوثيق PostgreSQL بيقول إن الفهرس الجزئي بيتحفظ على الصفوف اللي بتحقق شرط WHERE بس (postgresql.org/docs/current/indexes-partial.html).\nالحل: Partial index بـ WHERE.\nبتعمل فهارس أصغر إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post704",
    "tag": "#704_tricky_job",
    "topic": "GIT",
    "date": "الاثنين 25 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post704.mp4",
    "poster": "videos/post704.jpg",
    "caption": "#704_tricky_job\nكوميت غلط وعايز تعدل من غير ما تضيع الشغل؟\nGIT\nتوثيق Git بيقول إن reset --soft بيرجع الـ HEAD ويسيب التعديلات في منطقة التجهيز (git-scm.com/docs/git-reset).\nالحل: reset --soft بدل --hard.\nبترجع عن الكوميت إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post705",
    "tag": "#705_tricky_job",
    "topic": "FLUTTER",
    "date": "الثلاثاء 26 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post705.mp4",
    "poster": "videos/post705.jpg",
    "caption": "#705_tricky_job\nطبقة فوق الصورة بتاخد الدوس؟\nFLUTTER\nتوثيق Flutter بيقول إن IgnorePointer بتخلي الابن مش قابل للإيماءات وقت ما ignoring شغالة (api.flutter.dev/flutter/widgets/IgnorePointer-class.html).\nالحل: IgnorePointer على الطبقة.\nبتتحكم في الدوس إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post706",
    "tag": "#706_tricky_job",
    "topic": "PYTHON",
    "date": "الأربعاء 27 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post706.mp4",
    "poster": "videos/post706.jpg",
    "caption": "#706_tricky_job\nحساب الفلوس بيطلع كسور غريبة؟\nPYTHON\nتوثيق Python بيقول إن Decimal بتشتغل بالتدوير العشري وبتقبل دقة وتقريب محددين (docs.python.org/3/library/decimal.html).\nالحل: Decimal بدل float.\nبتعمل حسابات مالية إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post707",
    "tag": "#707_tricky_job",
    "topic": "SQL",
    "date": "الخميس 28 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post707.mp4",
    "poster": "videos/post707.jpg",
    "caption": "#707_tricky_job\nجدول بيكبر ومحدش بيقدر يحذف؟\nSQL\nتوثيق PostgreSQL بيقول إن التقسيم بيخلي الجدول مجموعة partitions والمخطط بيقص اللي محتاجه بس (postgresql.org/docs/current/ddl-partitioning.html).\nالحل: PARTITION BY RANGE.\nبتقسم الجداول إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post708",
    "tag": "#708_tricky_job",
    "topic": "GIT",
    "date": "الجمعة 29 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post708.mp4",
    "poster": "videos/post708.jpg",
    "caption": "#708_tricky_job\nأنهي نسخة دي بالظبط؟\nGIT\nتوثيق Git بيقول إن describe بيدور على أقرب tag ويضيف عدد الكوميتات والهاش المختصر (git-scm.com/docs/git-describe).\nالحل: describe --tags.\nبتعمل إصداراتك إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post709",
    "tag": "#709_tricky_job",
    "topic": "FLUTTER",
    "date": "السبت 30 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post709.mp4",
    "poster": "videos/post709.jpg",
    "caption": "#709_tricky_job\nالكارت بيفتح بقفزة؟\nFLUTTER\nتوثيق Flutter بيقول إن AnimatedSize بتحرك الحجم لما الابن يتغير (api.flutter.dev/flutter/widgets/AnimatedSize-class.html).\nالحل: AnimatedSize حوالين المحتوى.\nبتظبط الأحجام إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post710",
    "tag": "#710_tricky_job",
    "topic": "PYTHON",
    "date": "الأحد 31 أكتوبر · 12:00 ظهرًا",
    "video": "videos/post710.mp4",
    "poster": "videos/post710.jpg",
    "caption": "#710_tricky_job\nprint في كل حتة؟\nPYTHON\nتوثيق Python بيقول إن getLogger بترجع logger باسم الموديول وبتجمعه في التسلسل الهرمي (docs.python.org/3/library/logging.html#logging.getLogger).\nالحل: logging بدل print.\nبتسجل الأخطاء إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  },
  {
    "id": "post711",
    "tag": "#711_tricky_job",
    "topic": "SQL",
    "date": "الاثنين 1 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post711.mp4",
    "poster": "videos/post711.jpg",
    "caption": "#711_tricky_job\nفهارس كتير ومحدش عارف نافع مين؟\nSQL\nتوثيق PostgreSQL بيقول إن pg_stat_all_indexes بيعرض عدد مرات قراءة كل فهرس والصفوف اللي رجعها (postgresql.org/docs/current/monitoring-stats.html#MONITORING-PG-STAT-ALL-INDEXES-VIEW).\nالحل: راجع idx_scan واحذف الميت.\nبتراجع الفهارس إزاي؟\n#Neo #tricky_job #SQL #PostgreSQL #Database"
  },
  {
    "id": "post712",
    "tag": "#712_tricky_job",
    "topic": "GIT",
    "date": "الثلاثاء 2 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post712.mp4",
    "poster": "videos/post712.jpg",
    "caption": "#712_tricky_job\nشغل مؤقت مسيف ونسيته؟\nGIT\nتوثيق Git بيقول إن stash list بيعرض النسخ المحفوظة بمراجع زي stash@{0} (git-scm.com/docs/git-stash).\nالحل: stash list قبل ما تنسى.\nبتدير الشغل المؤقت إزاي؟\n#Neo #tricky_job #Git #VersionControl #DevTips"
  },
  {
    "id": "post713",
    "tag": "#713_tricky_job",
    "topic": "FLUTTER",
    "date": "الأربعاء 3 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post713.mp4",
    "poster": "videos/post713.jpg",
    "caption": "#713_tricky_job\nتنبيه بيطلع فجأة؟\nFLUTTER\nتوثيق Flutter بيقول إن AnimatedSlide بتاخد offset كنسبة من حجم الابن (api.flutter.dev/flutter/widgets/AnimatedSlide-class.html).\nالحل: AnimatedSlide للتنبيه.\nبتعمل الانزلاق إزاي؟\n#Neo #tricky_job #Flutter #FlutterDev #UI"
  },
  {
    "id": "post714",
    "tag": "#714_tricky_job",
    "topic": "PYTHON",
    "date": "الخميس 4 نوفمبر · 12:00 ظهرًا",
    "video": "videos/post714.mp4",
    "poster": "videos/post714.jpg",
    "caption": "#714_tricky_job\nالتحقق بيقبل حروف زيادة؟\nPYTHON\nتوثيق Python بيقول إن fullmatch بتطابق النمط مع النص كله من الأول للآخر (docs.python.org/3/library/re.html#re.fullmatch).\nالحل: fullmatch بدل search.\nبتتحقق من النصوص إزاي؟\n#Neo #tricky_job #Python #PythonTips #CleanCode"
  }
];
