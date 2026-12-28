export type ShapeKind = 'bar' | 'circle' | 'grid' | 'unequalBar' | 'unequalCircle';

export type QuestionMode = 'choice' | 'build';

export interface FractionPair {
  num: number;
  den: number;
  shape: 'bar' | 'circle';
}

export interface QuizQuestion {
  id: string;
  mode: QuestionMode;
  title: string;
  shape: ShapeKind;
  parts: number;
  shaded: number;
  equal: boolean;
  options?: string[];
  answer?: string;
  targetShaded?: number;
  comparePair?: [FractionPair, FractionPair];
  hint: string;
  explainOk: string;
  explainErr: string;
  showNumberLine?: boolean;
  gridCols?: number;
}

export interface QuizStage {
  id: 'basics' | 'shapes' | 'equivalents';
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
}

export const QUIZ_STAGES: QuizStage[] = [
  {
    id: 'basics',
    title: '01. الأساسيات',
    subtitle: 'الأشرطة والبسط والمقام وتساوي الأجزاء',
    questions: [
      {
        id: 'b1',
        mode: 'choice',
        title: 'ما الكسر الذي يمثّل الجزء المظلّل في الشريط المقسّم إلى 5 أجزاء متساوية؟',
        shape: 'bar',
        parts: 5,
        shaded: 3,
        equal: true,
        options: ['3/5', '2/5', '5/3', '3/8'],
        answer: '3/5',
        hint: 'عدّي الأجزاء الملوّنة أولاً لتكتبيها في البسط (الأعلى)، ثم عدّي جميع الأجزاء للمقام (الأسفل).',
        explainOk: 'أحسنت! 3 أجزاء مظلّلة (البسط) من 5 أجزاء متساوية (المقام) = 3/5.',
        explainErr: 'محاولة غير موفقة؛ راجعي عدد الأجزاء المظلّلة (3) والعدد الكلي للأجزاء المتساوية (5) ثم جرّبي مجدداً.',
      },
      {
        id: 'b2',
        mode: 'choice',
        title: 'ما الكسر الذي يمثّل الجزء المظلّل في هذا الشريط؟',
        shape: 'bar',
        parts: 4,
        shaded: 1,
        equal: true,
        options: ['1/4', '4/1', '1/3', '3/4'],
        answer: '1/4',
        hint: 'انتبهي: المقام يشمل الجزء المظلّل والأجزاء البيضاء معاً.',
        explainOk: 'ممتاز! جزء واحد من 4 أجزاء متساوية هو رُبع (1/4).',
        explainErr: 'محاولة غير موفقة؛ عدّي جميع أجزاء الشريط الأربعة وليس البيضاء فقط، ثم جرّبي مجدداً.',
      },
      {
        id: 'b3',
        mode: 'choice',
        title: 'هل يمثّل هذا الشكل كسراً صحيحاً؟',
        shape: 'unequalBar',
        parts: 3,
        shaded: 1,
        equal: false,
        options: ['نعم، 1/3', 'لا، الأجزاء غير متساوية', 'نعم، 3/1', 'نعم، 2/3'],
        answer: 'لا، الأجزاء غير متساوية',
        hint: 'قارني بين عرض الجزء المظلّل وعرض الجزأين الآخرين بعينيك.',
        explainOk: 'صحيح! القاعدة الذهبية: لا كسر بلا تساوٍ في الأجزاء.',
        explainErr: 'محاولة غير موفقة؛ لاحظي أن الجزء الأول أكبر بكثير من الجزأين الآخرين، وتذكّري شرط تساوي الأجزاء.',
      },
      {
        id: 'b4',
        mode: 'choice',
        title: 'في الكسر 4/7، ما العدد الذي يمثّل المقام؟',
        shape: 'bar',
        parts: 7,
        shaded: 4,
        equal: true,
        options: ['7', '4', '11', '3'],
        answer: '7',
        hint: 'المقام يجلس أسفل خط الكسر، ويدلّ على العدد الكلي لجميع الأجزاء المتساوية.',
        explainOk: 'رائع! المقام هو العدد الأسفل (7) ويمثّل العدد الكلي للأجزاء المتساوية.',
        explainErr: 'محاولة غير موفقة؛ العدد الأعلى (4) هو البسط، أما المقام فهو العدد الأسفل في الكسر.',
      },
      {
        id: 'b5',
        mode: 'choice',
        title: 'ما الكسر الذي يمثّل الأجزاء المظلّلة في الشريط؟',
        shape: 'bar',
        parts: 8,
        shaded: 5,
        equal: true,
        options: ['5/8', '8/5', '3/8', '5/3'],
        answer: '5/8',
        hint: 'هناك 5 أجزاء ملوّنة و3 أجزاء غير ملوّنة؛ كم يصبح المجموع الكلي في المقام؟',
        explainOk: 'ممتاز! 5 أجزاء مظلّلة من 8 أجزاء متساوية = 5/8.',
        explainErr: 'محاولة غير موفقة؛ تأكّدي من وضع الأجزاء المظلّلة في البسط والمجموع الكلي (8) في المقام.',
      },
    ],
  },
  {
    id: 'shapes',
    title: '02. تحدّي الأشكال',
    subtitle: 'الدوائر والشبكات وبناء الكسور باللمس',
    questions: [
      {
        id: 's1',
        mode: 'choice',
        title: 'ما الكسر الذي يمثّل الجزء المظلّل من هذه الدائرة؟',
        shape: 'circle',
        parts: 6,
        shaded: 2,
        equal: true,
        options: ['2/6', '4/6', '2/4', '6/2'],
        answer: '2/6',
        hint: 'عدّي الشرائح الملوّنة ثم جميع الشرائح المتساوية في الدائرة الكاملة.',
        explainOk: 'أحسنت! شريحتان مظلّلتان من أصل 6 شرائح متساوية = 2/6 (ويكافئ 1/3).',
        explainErr: 'محاولة غير موفقة؛ انظري إلى عدد الشرائح الملوّنة ومجموع الشرائح الست في الدائرة.',
      },
      {
        id: 's2',
        mode: 'build',
        title: 'اظلّلي الأجزاء المناسبة لتمثيل الكسر 3/5 على الشريط:',
        shape: 'bar',
        parts: 5,
        shaded: 0,
        targetShaded: 3,
        equal: true,
        hint: 'اضغطي على 3 أجزاء من الشريط لتلوينها ثم تحقّقي من إجابتك.',
        explainOk: 'عمل رائع! لقد لوّنت 3 أجزاء من أصل 5 أجزاء متساوية لتمثيل الكسر 3/5.',
        explainErr: 'عدد الأجزاء المظلّلة غير مطابق للبسط المطلوب (3). اضغطي لإضافة أو إلغاء التظليل ثم تحقّقي مجدداً.',
      },
      {
        id: 's3',
        mode: 'choice',
        title: 'هل يمثّل التقسيم في هذه الدائرة كسر 1/2 (نصف)؟',
        shape: 'unequalCircle',
        parts: 2,
        shaded: 1,
        equal: false,
        options: ['نعم، يمثّل 1/2', 'لا، القسمان غير متساويين', 'نعم، يمثّل 1/3', 'نعم، يمثّل 2/2'],
        answer: 'لا، القسمان غير متساويين',
        hint: 'هل يمرّ خط التقسيم عبر مركز الدائرة ليقسمها إلى نصفين متطابقين؟',
        explainOk: 'ذكيّة جداً! وجود جزأين فقط لا يكفي، بل يجب أن يكونا متساويين تماماً في المساحة.',
        explainErr: 'انتبهي؛ أحد الجزأين أكبر من الآخر بوضوح، لذلك لا يمثّل نصفاً صحيحاً.',
      },
      {
        id: 's4',
        mode: 'choice',
        title: 'ما الكسر الذي يمثّل المربّعات المظلّلة في الشبكة؟',
        shape: 'grid',
        parts: 8,
        shaded: 3,
        equal: true,
        gridCols: 4,
        options: ['3/8', '5/8', '3/5', '8/3'],
        answer: '3/8',
        hint: 'تحتوي الشبكة على صفّين في كل صف 4 مربّعات متساوية.',
        explainOk: 'ممتاز! 3 مربّعات مظلّلة من 8 مربّعات متساوية = 3/8.',
        explainErr: 'راجعي عدد المربّعات الملوّنة والمجموع الكلي لمربّعات الشبكة (4 × 2 = 8).',
      },
      {
        id: 's5',
        mode: 'build',
        title: 'ابنِ الكسر 5/6 بتظليل الشرائح المناسبة في الدائرة:',
        shape: 'circle',
        parts: 6,
        shaded: 0,
        targetShaded: 5,
        equal: true,
        hint: 'تحتاجين إلى تلوين جميع الشرائح ما عدا شريحة واحدة بيضاء.',
        explainOk: 'أبدعت! تلوين 5 شرائح من 6 يمثّل الكسر 5/6، ويبقى سُدس واحد غير مظلّل.',
        explainErr: 'تحقّقي من عدد الشرائح الملوّنة؛ المطلوب تظليل 5 شرائح من أصل 6.',
      },
    ],
  },
  {
    id: 'equivalents',
    title: '03. التكافؤ والمقارنة',
    subtitle: 'الكسور المتساوية في القيمة ومقارنة الأطوال',
    questions: [
      {
        id: 'e1',
        mode: 'choice',
        title: 'أيّ كسر يكافئ الكسر 1/2 (له نفس المساحة المظلّلة تماماً)؟',
        shape: 'bar',
        parts: 2,
        shaded: 1,
        equal: true,
        comparePair: [
          { num: 1, den: 2, shape: 'bar' },
          { num: 2, den: 4, shape: 'bar' },
        ],
        options: ['2/4', '1/4', '3/4', '2/3'],
        answer: '2/4',
        hint: 'اضربي البسط والمقام معاً في 2 أو قارني طول الجزء المظلّل في الشريطين.',
        explainOk: 'رائع! 1/2 و2/4 متكافئان لأن لهما الطول نفسه بالضبط على نفس الواحد الصحيح.',
        explainErr: 'لاحظي الشريطين: نصف الشريط يعادل رُبعين تماماً.',
      },
      {
        id: 'e2',
        mode: 'choice',
        title: 'أيّ الكسرين أكبر حسب طول الجزء المظلّل؟',
        shape: 'bar',
        parts: 3,
        shaded: 2,
        equal: true,
        comparePair: [
          { num: 2, den: 3, shape: 'bar' },
          { num: 1, den: 2, shape: 'bar' },
        ],
        options: ['2/3', '1/2', 'متساويان', 'لا يمكن المقارنة'],
        answer: '2/3',
        hint: 'قارني أيهما يمتد لمسافة أبعد نحو نهاية الشريط الواحد.',
        explainOk: 'صحيح! الكسر 2/3 يغطّي مساحة أكبر من 1/2.',
        explainErr: 'انظري مباشرة إلى طول الجزء الأزرق (2/3) مقارنة بالجزء الكهرماني (1/2).',
      },
      {
        id: 'e3',
        mode: 'build',
        title: 'لوّني في شريط الأثمان كسراً مكافئاً لـ 1/2 (أي 4/8):',
        shape: 'bar',
        parts: 8,
        shaded: 0,
        targetShaded: 4,
        equal: true,
        showNumberLine: true,
        hint: 'نصف العدد 8 هو 4، لذا لوّني 4 أجزاء لتصلي إلى منتصف الشريط.',
        explainOk: 'ممتاز! 4 أجزاء من 8 تساوي نصف الشريط تماماً (4/8 = 1/2).',
        explainErr: 'عدد الأجزاء المظلّلة لا يساوي نصف الأجزاء الثمانية بعد. جرّبي تظليل 4 أجزاء.',
      },
      {
        id: 'e4',
        mode: 'choice',
        title: 'أيّ الكسرين أكبر عند تساوي البسط (1/3 أم 1/6)؟',
        shape: 'bar',
        parts: 3,
        shaded: 1,
        equal: true,
        comparePair: [
          { num: 1, den: 3, shape: 'bar' },
          { num: 1, den: 6, shape: 'bar' },
        ],
        options: ['1/3', '1/6', 'متساويان', '1/6 أكبر بمرتين'],
        answer: '1/3',
        hint: 'كلّما زاد عدد الأجزاء المقسّم إليها الواحد الصحيح، صغر حجم كل جزء.',
        explainOk: 'إجابة دقيقة! الثلث (1/3) أكبر من السدس (1/6) لأن تقسيم الكل على 3 يعطي أجزاء أكبر.',
        explainErr: 'قارني حجم قطعة واحدة من 3 قطع بحجم قطعة واحدة من 6 قطع في الرسم.',
      },
      {
        id: 'e5',
        mode: 'choice',
        title: 'ما الكسر الذي يمثّل الواحد الصحيح كاملاً في شريط من 6 أجزاء؟',
        shape: 'bar',
        parts: 6,
        shaded: 6,
        equal: true,
        options: ['6/6', '1/6', '5/6', '0/6'],
        answer: '6/6',
        hint: 'عندما يُظلّل الشكل كاملاً يصبح البسط مساوياً للمقام.',
        explainOk: 'ممتازة! عندما يتساوى البسط والمقام (6/6) فإن الكسر يساوي 1 صحيح.',
        explainErr: 'تأكّدي أن جميع الأجزاء الستة مظلّلة، لذا البسط يساوي 6 والمقام يساوي 6.',
      },
    ],
  },
];
