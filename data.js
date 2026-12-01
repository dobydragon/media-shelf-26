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
    id: "post11",
    tag: "#11_tricky_job",
    topic: "FLUTTER",
    video: "videos/post11.mp4",
    poster: "videos/post11.jpg",
    caption: `#11_tricky_job
الـ UI مش بيتحدث بعد ما غيّرت الـ state؟ المشكلة في ==
FLUTTER | مستوى: مبتدئ لمتوسط

عاوز الشاشة تتحدث لما الـ state يتغير، بـ freezed بدل == بإيدي.

ليه؟ Bloc و Cubit بيقارنوا الـ state الجديد بالقديم. لو == بتقول إنهم متساويين، الـ state بيتتجاهل والشاشة ما بتتحدثش (ده مكتوب في توثيق Bloc الرسمي).

المشكلة: ضفت حقل ونسيته في == اللي كتبتها بإيدك. التغيير في الحقل ده ما بيوصلش للشاشة، ومفيش error.

الحل: freezed بتولّد == و hashCode و toString و copyWith من تعريف الكلاس. أي حقل جديد بيدخل في المقارنة لوحده.

الخطوات:
- أضف freezed_annotation، وفي dev: freezed و build_runner.
- اكتب الكلاس بـ @freezed و factory constructor.
- حط السطر: part 'user.freezed.dart';
- شغّل: dart run build_runner build -d

ملحوظة: بعد كل تعديل على الكلاس شغّل الـ generator تاني.

انت بتكتب == بإيدك ولا بتستخدم generator؟

#Flutter #Dart #Bloc #FlutterDev`
  },
  {
    id: "post12",
    tag: "#12_tricky_job",
    topic: "JAVASCRIPT",
    video: "videos/post12.mp4",
    poster: "videos/post12.jpg",
    caption: `#12_tricky_job
عملت await جوه forEach والكود كمّل من غير ما يستنى؟

JAVASCRIPT | مستوى: مبتدئ لمتوسط

عاوز الكود يستنى كل save يخلص، بـ for...of بدل forEach(async).

ليه؟ forEach مبيستناش الـ promises اللي بترجعها الـ callback. هو بيشغّل كل callback ويكمّل على طول، فالسطر اللي بعده بيتنفذ قبل ما الحفظ يخلص. ده مكتوب في توثيق MDN الرسمي.

المشكلة: await جوه callback بتاع forEach بيوقف الـ callback ده بس، مش الـ loop ولا اللي بعده.

الحل:
- محتاج ترتيب؟ for...of مع await.
- محتاج كلهم في نفس الوقت؟ await Promise.all(items.map(save)).

ملحوظة: Promise.all بيشغّل الكل مرة واحدة، فمش مناسب لو الترتيب مهم أو لو في حد أقصى للطلبات.

انت اتقابلت مع المشكلة دي قبل كده؟

#JavaScript #AsyncAwait #WebDevelopment #Programming`
  },
  {
    id: "post13",
    tag: "#13_tricky_job",
    topic: "JAVASCRIPT",
    video: "videos/post13.mp4",
    poster: "videos/post13.jpg",
    caption: `#13_tricky_job
عملت map(parseInt) وطلع [1, NaN, NaN]؟

JAVASCRIPT | مستوى: مبتدئ لمتوسط

عاوز تحوّل مصفوفة strings لأرقام، بـ parseInt(s, 10) بدل map(parseInt).

ليه؟ map بتبعت للـ callback تلات حاجات: العنصر والـ index والمصفوفة. و parseInt بياخد تاني حاجة كـ radix، فالـ index بيتفهم كأنه الأساس. ده مكتوب في توثيق MDN الرسمي.

المشكلة: parseInt("2", 1) بترجع NaN، لأن radix 1 مش مدعوم. فالنتيجة [1, NaN, NaN] ومفيش error.

الحل:
- ['1','2','3'].map((s) => parseInt(s, 10)) ترجع [1, 2, 3].
- أو ['1','2','3'].map(Number).

ملحوظة: Number بتقبل كمان الكسور والأس (مثلا "1.1")، لكن parseInt بتقطع عند أول رقم صحيح.

انت اتقابلت مع المشكلة دي قبل كده؟

#JavaScript #WebDevelopment #Programming #Frontend`
  },
  {
    id: "post14",
    tag: "#14_tricky_job",
    topic: "PYTHON",
    video: "videos/post14.mp4",
    poster: "videos/post14.jpg",
    caption: `#14_tricky_job
نادّيت الدالة مرتين وLIST القيمة الافتراضية فضلت تكبر؟

PYTHON | مستوى: مبتدئ لمتوسط

عاوز كل نداء يبدأ بـ list فاضية، بـ None كقيمة افتراضية بدل [].

ليه؟ القيمة الافتراضية بتتحسب مرة واحدة بس، وقت تعريف الدالة. لو هي list أو dict، نفس الـ object بيتستخدم في كل النداءات. ده تحذير مكتوب في توثيق Python الرسمي.

المشكلة: add(1) بترجع [1]، وبعدها add(2) بترجع [1, 2] مش [2]. ومفيش error.

الحل:
def add(x, items=None):
    if items is None:
        items = []
    items.append(x)
    return items

انت اتقابلت مع المشكلة دي قبل كده؟

#Python #Programming #CodingTips #Backend`
  }
];
