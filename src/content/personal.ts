import type { PersonalQ } from './types'

// Level 2: each player answers about themselves, the partner guesses.
// `{name}` in `guess` is replaced with the partner's name.
export const PERSONAL: PersonalQ[] = [
  {
    id: 'p01',
    self: { ar: 'إيه لونك المفضل؟', en: 'What is your favorite color?' },
    guess: { ar: 'إيه اللون المفضل عند {name}؟', en: "What is {name}'s favorite color?" },
    options: { ar: ['أحمر', 'أزرق', 'أخضر', 'أسود', 'أبيض', 'بنفسجي'], en: ['Red', 'Blue', 'Green', 'Black', 'White', 'Purple'] },
  },
  {
    id: 'p02',
    self: { ar: 'إنت مولود في أنهي شهر؟', en: 'Which month were you born in?' },
    guess: { ar: '{name} مولود في أنهي شهر؟', en: 'Which month was {name} born in?' },
    options: {
      ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
      en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    },
  },
  {
    id: 'p03',
    self: { ar: 'إيه أكلتك المفضلة؟', en: 'What is your favorite meal?' },
    guess: { ar: 'إيه الأكلة المفضلة عند {name}؟', en: "What is {name}'s favorite meal?" },
    options: { ar: ['كشري', 'محشي', 'مشويات', 'بيتزا', 'سوشي', 'ملوخية'], en: ['Koshari', 'Stuffed vegetables', 'Grills', 'Pizza', 'Sushi', 'Molokhia'] },
  },
  {
    id: 'p04',
    self: { ar: 'مشروبك السخن المفضل؟', en: 'Your favorite hot drink?' },
    guess: { ar: 'المشروب السخن المفضل عند {name}؟', en: "{name}'s favorite hot drink?" },
    options: { ar: ['قهوة', 'شاي', 'نسكافيه', 'شاي بلبن', 'كاكاو', 'ولا حاجة'], en: ['Coffee', 'Tea', 'Instant coffee', 'Milk tea', 'Hot chocolate', 'None'] },
  },
  {
    id: 'p05',
    self: { ar: 'مكان السفر اللي بتحلم بيه؟', en: 'Your dream travel destination?' },
    guess: { ar: 'مكان السفر اللي {name} بيحلم بيه؟', en: "{name}'s dream travel destination?" },
    options: { ar: ['باريس', 'المالديف', 'تركيا', 'اليابان', 'الأقصر وأسوان', 'نيويورك'], en: ['Paris', 'Maldives', 'Turkey', 'Japan', 'Luxor & Aswan', 'New York'] },
  },
  {
    id: 'p06',
    self: { ar: 'السهرة المثالية بالنسبالك؟', en: 'Your ideal evening?' },
    guess: { ar: 'السهرة المثالية عند {name}؟', en: "{name}'s ideal evening?" },
    options: { ar: ['فيلم في البيت', 'خروجة مع الصحاب', 'عشا برا', 'نوم بدري', 'تمشية', 'ألعاب'], en: ['Movie at home', 'Out with friends', 'Dinner out', 'Early sleep', 'A long walk', 'Games'] },
  },
  {
    id: 'p07',
    self: { ar: 'الصبح بتصحى إزاي؟', en: 'How do you wake up in the morning?' },
    guess: { ar: '{name} بيصحى إزاي الصبح؟', en: 'How does {name} wake up in the morning?' },
    options: { ar: ['بدري ونشيط', 'بالعافية', 'محتاج قهوة الأول', 'مش قبل الضهر'], en: ['Early and fresh', 'Barely', 'Coffee first', 'Not before noon'] },
  },
  {
    id: 'p08',
    self: { ar: 'لما تكون متضايق بتعمل إيه؟', en: 'What do you do when you are upset?' },
    guess: { ar: '{name} بيعمل إيه لما يكون متضايق؟', en: 'What does {name} do when upset?' },
    options: { ar: ['بسكت', 'بتكلم على طول', 'بنام', 'باكل', 'بخرج أتمشى', 'بعيّط'], en: ['Go quiet', 'Talk it out', 'Sleep', 'Eat', 'Go for a walk', 'Cry'] },
  },
  {
    id: 'p09',
    self: { ar: 'فصلك المفضل؟', en: 'Your favorite season?' },
    guess: { ar: 'الفصل المفضل عند {name}؟', en: "{name}'s favorite season?" },
    options: { ar: ['الصيف', 'الشتا', 'الربيع', 'الخريف'], en: ['Summer', 'Winter', 'Spring', 'Autumn'] },
  },
  {
    id: 'p10',
    self: { ar: 'إيه أكتر حاجة بتحسسك بالحب؟', en: 'What makes you feel loved the most?' },
    guess: { ar: 'إيه أكتر حاجة بتحسس {name} بالحب؟', en: 'What makes {name} feel loved the most?' },
    options: { ar: ['كلام حلو', 'هدايا', 'وقت مع بعض', 'مساعدة في الحاجات', 'حضن'], en: ['Sweet words', 'Gifts', 'Time together', 'Help with things', 'A hug'] },
  },
  {
    id: 'p11',
    self: { ar: 'حلوك المفضل؟', en: 'Your favorite dessert?' },
    guess: { ar: 'الحلو المفضل عند {name}؟', en: "{name}'s favorite dessert?" },
    options: { ar: ['شوكولاتة', 'كنافة', 'بسبوسة', 'آيس كريم', 'تشيز كيك', 'أم علي'], en: ['Chocolate', 'Kunafa', 'Basbousa', 'Ice cream', 'Cheesecake', 'Om Ali'] },
  },
  {
    id: 'p12',
    self: { ar: 'لو هتربي حيوان أليف، هيبقى إيه؟', en: 'If you got a pet, what would it be?' },
    guess: { ar: 'لو {name} هيربي حيوان أليف، هيبقى إيه؟', en: 'If {name} got a pet, what would it be?' },
    options: { ar: ['قطة', 'كلب', 'عصفورة', 'سمك', 'ولا أي حاجة'], en: ['Cat', 'Dog', 'Bird', 'Fish', 'No pets'] },
  },
  {
    id: 'p13',
    self: { ar: 'لو تختار قوة خارقة؟', en: 'Pick a superpower.' },
    guess: { ar: 'لو {name} هيختار قوة خارقة؟', en: 'Which superpower would {name} pick?' },
    options: { ar: ['الطيران', 'الاختفاء', 'قراية الأفكار', 'السفر عبر الزمن', 'قوة خارقة'], en: ['Flying', 'Invisibility', 'Mind reading', 'Time travel', 'Super strength'] },
  },
  {
    id: 'p14',
    self: { ar: 'نوع الأفلام المفضل عندك؟', en: 'Your favorite movie genre?' },
    guess: { ar: 'نوع الأفلام المفضل عند {name}؟', en: "{name}'s favorite movie genre?" },
    options: { ar: ['كوميدي', 'رومانسي', 'أكشن', 'رعب', 'دراما', 'كرتون'], en: ['Comedy', 'Romance', 'Action', 'Horror', 'Drama', 'Animation'] },
  },
  {
    id: 'p15',
    self: { ar: 'إيه أكتر حاجة بتخوّفك من دول؟', en: 'Which of these scares you most?' },
    guess: { ar: 'إيه أكتر حاجة بتخوّف {name} من دول؟', en: 'Which of these scares {name} most?' },
    options: { ar: ['الضلمة', 'المرتفعات', 'الحشرات', 'الوحدة', 'الفشل', 'الأماكن الضيقة'], en: ['The dark', 'Heights', 'Bugs', 'Loneliness', 'Failure', 'Tight spaces'] },
  },
  {
    id: 'p16',
    self: { ar: 'أكتر أبلكيشن بتفتحه؟', en: 'The app you open the most?' },
    guess: { ar: 'أكتر أبلكيشن {name} بيفتحه؟', en: 'The app {name} opens the most?' },
    options: { ar: ['واتساب', 'فيسبوك', 'إنستجرام', 'تيك توك', 'يوتيوب', 'ألعاب'], en: ['WhatsApp', 'Facebook', 'Instagram', 'TikTok', 'YouTube', 'Games'] },
  },
  {
    id: 'p17',
    self: { ar: 'بتنام إزاي؟', en: 'How do you sleep?' },
    guess: { ar: '{name} بينام إزاي؟', en: 'How does {name} sleep?' },
    options: { ar: ['على ضهري', 'على جنبي', 'على بطني', 'كل شوية وضع'], en: ['On my back', 'On my side', 'On my stomach', 'All over the place'] },
  },
  {
    id: 'p18',
    self: { ar: 'نوع الإجازة اللي بتحبها؟', en: 'Your kind of vacation?' },
    guess: { ar: 'نوع الإجازة اللي {name} بيحبها؟', en: "{name}'s kind of vacation?" },
    options: { ar: ['بحر', 'جبل', 'مدينة كبيرة', 'ريف وهدوء', 'مغامرة'], en: ['Beach', 'Mountains', 'Big city', 'Quiet countryside', 'Adventure'] },
  },
  {
    id: 'p19',
    self: { ar: 'شغلانة أحلامك؟', en: 'Your dream job?' },
    guess: { ar: 'شغلانة أحلام {name}؟', en: "{name}'s dream job?" },
    options: { ar: ['دكتور', 'فنان', 'رحّالة', 'صاحب مطعم', 'لاعب كورة', 'مدرّس'], en: ['Doctor', 'Artist', 'World traveler', 'Restaurant owner', 'Footballer', 'Teacher'] },
  },
  {
    id: 'p20',
    self: { ar: 'فطارك المفضل؟', en: 'Your favorite breakfast?' },
    guess: { ar: 'الفطار المفضل عند {name}؟', en: "{name}'s favorite breakfast?" },
    options: { ar: ['فول وطعمية', 'بيض', 'كرواسون', 'زبادي وفاكهة', 'مش بفطر'], en: ['Foul & falafel', 'Eggs', 'Croissant', 'Yogurt & fruit', 'I skip it'] },
  },
  {
    id: 'p21',
    self: { ar: 'بتسمع إيه أكتر؟', en: 'What do you listen to most?' },
    guess: { ar: '{name} بيسمع إيه أكتر؟', en: 'What does {name} listen to most?' },
    options: { ar: ['بوب عربي', 'طرب قديم', 'مهرجانات', 'أغاني أجنبي', 'فيروز', 'مزيكا هادية'], en: ['Arabic pop', 'Classic tarab', 'Mahraganat', 'Western music', 'Fairuz', 'Calm music'] },
  },
  {
    id: 'p22',
    self: { ar: 'لو نزلت تشتري، أكتر حاجة بتشتريها؟', en: 'When shopping, what do you buy most?' },
    guess: { ar: 'لما {name} ينزل يشتري، أكتر حاجة بيشتريها؟', en: 'When {name} goes shopping, what do they buy most?' },
    options: { ar: ['هدوم', 'أكل', 'إلكترونيات', 'كتب', 'منتجات عناية', 'مش بحب الشوبينج'], en: ['Clothes', 'Food', 'Gadgets', 'Books', 'Self-care', 'I hate shopping'] },
  },
  {
    id: 'p23',
    self: { ar: 'إنت مع الناس إزاي؟', en: 'How social are you?' },
    guess: { ar: '{name} مع الناس إزاي؟', en: 'How social is {name}?' },
    options: { ar: ['بحب الزحمة والناس', 'شلة صغيرة', 'لوحدي أحسن', 'حسب المود'], en: ['Love crowds', 'Small circle', 'Better alone', 'Depends on the mood'] },
  },
  {
    id: 'p24',
    self: { ar: 'موهبتك المستخبية؟', en: 'Your hidden talent?' },
    guess: { ar: 'موهبة {name} المستخبية؟', en: "{name}'s hidden talent?" },
    options: { ar: ['الطبخ', 'الرسم', 'الغنا', 'الرقص', 'الكلام والإقناع', 'تصليح الحاجات'], en: ['Cooking', 'Drawing', 'Singing', 'Dancing', 'Talking people round', 'Fixing things'] },
  },
  {
    id: 'p25',
    self: { ar: 'يوم الإجازة بتصحى إمتى؟', en: 'On a day off, when do you wake up?' },
    guess: { ar: '{name} بيصحى إمتى يوم الإجازة؟', en: 'When does {name} wake up on a day off?' },
    options: { ar: ['قبل 8', 'من 8 لـ 10', 'من 10 لـ 12', 'بعد الضهر'], en: ['Before 8', '8 to 10', '10 to 12', 'Afternoon'] },
  },
  {
    id: 'p26',
    self: { ar: 'أكتر حاجة بتضايقك من دول؟', en: 'Which of these annoys you most?' },
    guess: { ar: 'أكتر حاجة بتضايق {name} من دول؟', en: 'Which of these annoys {name} most?' },
    options: { ar: ['التأخير', 'الكدب', 'الزحمة', 'الدوشة', 'الإهمال', 'الملل'], en: ['Lateness', 'Lies', 'Crowds', 'Noise', 'Carelessness', 'Boredom'] },
  },
  {
    id: 'p27',
    self: { ar: 'رياضتك المفضلة؟', en: 'Your favorite sport?' },
    guess: { ar: 'الرياضة المفضلة عند {name}؟', en: "{name}'s favorite sport?" },
    options: { ar: ['كورة', 'سباحة', 'جيم', 'مشي', 'بادل', 'ولا رياضة'], en: ['Football', 'Swimming', 'Gym', 'Walking', 'Padel', 'No sport'] },
  },
  {
    id: 'p28',
    self: { ar: 'وانت صغير كان نفسك تبقى إيه؟', en: 'As a kid, what did you want to be?' },
    guess: { ar: '{name} وهو صغير كان نفسه يبقى إيه؟', en: 'As a kid, what did {name} want to be?' },
    options: { ar: ['دكتور', 'ظابط', 'مهندس', 'فنان', 'طيار', 'مدرّس'], en: ['Doctor', 'Officer', 'Engineer', 'Artist', 'Pilot', 'Teacher'] },
  },
  {
    id: 'p29',
    self: { ar: 'أحلى هدية ممكن تجيلك؟', en: 'The best gift you could get?' },
    guess: { ar: 'أحلى هدية ممكن تجيل {name}؟', en: 'The best gift {name} could get?' },
    options: { ar: ['ورد', 'إكسسوار', 'أكل', 'رحلة', 'جواب بخط الإيد', 'حاجة تكنولوجيا'], en: ['Flowers', 'Jewelry', 'Food', 'A trip', 'A handwritten letter', 'A gadget'] },
  },
  {
    id: 'p30',
    self: { ar: 'أحلى وقت في اليوم عندك؟', en: 'Your favorite time of day?' },
    guess: { ar: 'أحلى وقت في اليوم عند {name}؟', en: "{name}'s favorite time of day?" },
    options: { ar: ['الفجر', 'الصبح', 'العصر', 'المغرب', 'بالليل', 'نص الليل'], en: ['Dawn', 'Morning', 'Afternoon', 'Sunset', 'Evening', 'Midnight'] },
  },
]
