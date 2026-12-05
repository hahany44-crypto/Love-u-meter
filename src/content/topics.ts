import type { LOpts, MiniItem, Topic, TopicId } from './types'
import t1 from './topics/t1'
import t2 from './topics/t2'
import t3 from './topics/t3'
import t4 from './topics/t4'
import t5 from './topics/t5'
import t6 from './topics/t6'
import t7 from './topics/t7'
import t8 from './topics/t8'
import t9 from './topics/t9'

const PACKS = [t1, t2, t3, t4, t5, t6, t7, t8, t9]

// Round three: the pool of words. The first ten are the v1 words; the rest come from ./topics/*.
const BASE_TOPICS: Topic[] = [
  { id: 'food', emoji: '🍽️', name: { ar: 'الأكل', en: 'Food' } },
  { id: 'love', emoji: '❤️', name: { ar: 'الحب', en: 'Love' } },
  { id: 'drama', emoji: '🎭', name: { ar: 'الدراما', en: 'Drama' } },
  { id: 'jealousy', emoji: '💚', name: { ar: 'الغيرة', en: 'Jealousy' } },
  { id: 'death', emoji: '🕊️', name: { ar: 'الموت', en: 'Death' } },
  { id: 'travel', emoji: '✈️', name: { ar: 'السفر', en: 'Travel' } },
  { id: 'laughter', emoji: '😂', name: { ar: 'الضحك', en: 'Laughter' } },
  { id: 'dancing', emoji: '💃', name: { ar: 'الرقص', en: 'Dancing' } },
  { id: 'crying', emoji: '😢', name: { ar: 'البكا', en: 'Crying' } },
  { id: 'sports', emoji: '⚽', name: { ar: 'الرياضة', en: 'Sports' } },
]

/** Unknown ids (a topic removed from the pool) still render, so old history never breaks. */
export const TOPICS: Topic[] = [...BASE_TOPICS, ...PACKS.flatMap((p) => p.topics)]

export const topicById = (id: TopicId): Topic => TOPICS.find((t) => t.id === id) ?? { id, emoji: '❤️', name: { ar: id, en: id } }

const eatTonight = {
  q: { ar: 'تاكلوها على العشا النهارده؟', en: 'Having it for dinner tonight?' },
  options: { ar: ['أيوه! 😋', 'مرة تانية', 'لأ مش بحبها'], en: ['Yes! 😋', 'Another time', 'Not my thing'] },
}
const travelThere = {
  q: { ar: 'تحطوها في خطة السفر الجاية؟', en: 'Put it on your next trip plan?' },
  options: { ar: ['أيوه يلا ✈️', 'يمكن بعدين', 'لأ'], en: ["Yes, let's go ✈️", 'Maybe later', 'No'] },
}
const whoOpts: LOpts = { ar: ['أنا', 'شريكي', 'الاتنين', 'ولا حد 😂'], en: ['Me', 'My partner', 'Both of us', 'Neither 😂'] }

// Each topic has at least six items; a game uses five unseen ones.
const BASE_MINI: MiniItem[] = [
  // ---- Food: name the dish, then "dinner tonight?"
  { id: 'food-1', topic: 'food', emoji: '🍕', q: { ar: 'الأكلة دي اسمها إيه؟', en: 'What is this dish called?' }, options: { ar: ['بيتزا', 'برجر', 'شاورما', 'كريب'], en: ['Pizza', 'Burger', 'Shawarma', 'Crêpe'] }, answer: 0, follow: eatTonight },
  { id: 'food-2', topic: 'food', emoji: '🍣', q: { ar: 'الأكلة دي اسمها إيه؟', en: 'What is this dish called?' }, options: { ar: ['سوشي', 'سمك مشوي', 'صيادية', 'جمبري'], en: ['Sushi', 'Grilled fish', 'Fish & rice', 'Shrimp'] }, answer: 0, follow: eatTonight },
  { id: 'food-3', topic: 'food', emoji: '🌮', q: { ar: 'الأكلة دي اسمها إيه؟', en: 'What is this dish called?' }, options: { ar: ['تاكو', 'سندوتش فينو', 'كريب', 'حواوشي'], en: ['Taco', 'Baguette sandwich', 'Crêpe', 'Hawawshi'] }, answer: 0, follow: eatTonight },
  { id: 'food-4', topic: 'food', emoji: '🍝', q: { ar: 'الأكلة دي اسمها إيه؟', en: 'What is this dish called?' }, options: { ar: ['اسباجتي', 'نودلز', 'كشري', 'مكرونة بشاميل'], en: ['Spaghetti', 'Noodles', 'Koshari', 'Béchamel pasta'] }, answer: 0, follow: eatTonight },
  { id: 'food-5', topic: 'food', emoji: '🥞', q: { ar: 'الأكلة دي اسمها إيه؟', en: 'What is this dish called?' }, options: { ar: ['بان كيك', 'كنافة', 'بسبوسة', 'وافل'], en: ['Pancakes', 'Kunafa', 'Basbousa', 'Waffles'] }, answer: 0, follow: eatTonight },
  { id: 'food-6', topic: 'food', emoji: '🍔', q: { ar: 'الأكلة دي اسمها إيه؟', en: 'What is this dish called?' }, options: { ar: ['برجر', 'كفتة', 'حواوشي', 'شاورما'], en: ['Burger', 'Kofta', 'Hawawshi', 'Shawarma'] }, answer: 0, follow: eatTonight },
  { id: 'food-7', topic: 'food', emoji: '🍜', q: { ar: 'الأكلة دي اسمها إيه؟', en: 'What is this dish called?' }, options: { ar: ['رامن', 'شوربة عدس', 'ملوخية', 'كشري'], en: ['Ramen', 'Lentil soup', 'Molokhia', 'Koshari'] }, answer: 0, follow: eatTonight },

  // ---- Love
  { id: 'love-1', topic: 'love', emoji: '💌', q: { ar: 'أحلى طريقة تقولوا بيها "بحبك"؟', en: 'Best way to say "I love you"?' }, options: { ar: ['كلمة في الودن', 'جواب مكتوب', 'هدية مفاجأة', 'حضن طويل'], en: ['A whisper', 'A written note', 'A surprise gift', 'A long hug'] } },
  { id: 'love-2', topic: 'love', emoji: '🌹', q: { ar: 'أحلى ديت ليكم الأسبوع ده؟', en: 'Your best date this week?' }, options: { ar: ['عشا على الشموع', 'سينما', 'تمشية على النيل', 'قعدة في البيت'], en: ['Candlelit dinner', 'Cinema', 'A walk by the river', 'Cozy night in'] } },
  { id: 'love-3', topic: 'love', emoji: '🫶', q: { ar: 'أنهي إيموجي يوصف حبكم؟', en: 'Which emoji sums up your love?' }, options: { ar: ['🔥', '🥰', '😂', '🫶'], en: ['🔥', '🥰', '😂', '🫶'] } },
  { id: 'love-4', topic: 'love', emoji: '💍', q: { ar: 'خاتم الجواز بيتلبس عادةً في أنهي صباع؟', en: 'Which finger usually wears the wedding ring?' }, options: { ar: ['البنصر الشمال', 'السبابة اليمين', 'الإبهام', 'الخنصر'], en: ['Left ring finger', 'Right index finger', 'Thumb', 'Little finger'] }, answer: 0 },
  { id: 'love-5', topic: 'love', emoji: '💘', q: { ar: 'كيوبيد بيرمي إيه على الحبايب؟', en: 'What does Cupid shoot at lovers?' }, options: { ar: ['سهام', 'ورد', 'قلوب', 'شوكولاتة'], en: ['Arrows', 'Roses', 'Hearts', 'Chocolate'] }, answer: 0 },
  { id: 'love-6', topic: 'love', emoji: '🗓️', q: { ar: 'تحتفلوا بعيد الحب الجاي إزاي؟', en: "How will you celebrate next Valentine's?" }, options: { ar: ['خروجة', 'هدايا', 'سفرية صغيرة', 'في البيت بهدوء'], en: ['A night out', 'Gifts', 'A short trip', 'Quiet at home'] } },

  // ---- Drama
  { id: 'drama-1', topic: 'drama', emoji: '🎬', q: { ar: 'نوع المسلسل اللي تتفرجوا عليه سوا؟', en: 'What kind of series do you watch together?' }, options: { ar: ['كوميدي', 'رومانسي', 'أكشن وتشويق', 'تاريخي'], en: ['Comedy', 'Romance', 'Thriller', 'Historical'] } },
  { id: 'drama-2', topic: 'drama', emoji: '🍿', q: { ar: 'الفشار بالملح ولا بالكراميل؟', en: 'Popcorn: salty or caramel?' }, options: { ar: ['ملح', 'كراميل', 'الاتنين مع بعض', 'ولا ده ولا ده'], en: ['Salty', 'Caramel', 'Mixed', 'Neither'] } },
  { id: 'drama-3', topic: 'drama', emoji: '🎭', q: { ar: 'القناعين دول رمز لإيه؟', en: 'What do these two masks stand for?' }, options: { ar: ['المسرح', 'السيرك', 'الأوبرا', 'الحفلات التنكرية'], en: ['Theater', 'Circus', 'Opera', 'Costume parties'] }, answer: 0 },
  { id: 'drama-4', topic: 'drama', emoji: '📺', q: { ar: 'مين بيمسك الريموت في البيت؟', en: 'Who holds the remote at home?' }, options: { ar: ['أنا طبعًا', 'شريكي', 'بالدور', 'بنتخانق عليه 😂'], en: ['Me, obviously', 'My partner', 'We take turns', 'We fight over it 😂'] } },
  { id: 'drama-5', topic: 'drama', emoji: '😱', q: { ar: 'أنهي نهاية بتحبوها؟', en: 'Which ending do you love?' }, options: { ar: ['نهاية سعيدة', 'نهاية حزينة', 'نهاية مفتوحة', 'تويست صادم'], en: ['Happy', 'Sad', 'Open', 'Shocking twist'] } },
  { id: 'drama-6', topic: 'drama', emoji: '🏆', q: { ar: 'أشهر جايزة للأفلام في العالم؟', en: "The world's most famous film award?" }, options: { ar: ['الأوسكار', 'الجرامي', 'نوبل', 'الكرة الذهبية'], en: ['The Oscars', 'The Grammys', 'The Nobel', "The Ballon d'Or"] }, answer: 0 },

  // ---- Jealousy (playful)
  { id: 'jealousy-1', topic: 'jealousy', emoji: '📱', q: { ar: 'حد عمل لايك على صورة قديمة أوي لشريكك. رد فعلك؟', en: "Someone liked your partner's very old photo. Your move?" }, options: { ar: ['عادي خالص', 'هسأل بهزار', 'بلوك 😤', 'هعمل لايك أنا كمان'], en: ['Totally fine', 'Ask, jokingly', 'Block 😤', 'Like it too'] } },
  { id: 'jealousy-2', topic: 'jealousy', emoji: '💚', q: { ar: 'الغيرة في الإنجليزي بيوصفوها بأنهي لون؟', en: 'In English, jealousy is described as which color?' }, options: { ar: ['أخضر', 'أحمر', 'أصفر', 'أزرق'], en: ['Green', 'Red', 'Yellow', 'Blue'] }, answer: 0 },
  { id: 'jealousy-3', topic: 'jealousy', emoji: '😤', q: { ar: 'أنسب جرعة غيرة في العلاقة؟', en: 'The right dose of jealousy?' }, options: { ar: ['صفر', 'حبة صغيرة لطيفة', 'متوسطة', 'كتير 😅'], en: ['Zero', 'A cute little bit', 'Medium', 'A lot 😅'] } },
  { id: 'jealousy-4', topic: 'jealousy', emoji: '🐱', q: { ar: 'شريكك بيلعب مع قطة الجيران أكتر منك!', en: "Your partner plays with the neighbor's cat more than with you!" }, options: { ar: ['أغير من القطة 😾', 'ألعب معاهم', 'أصورهم', 'نجيب قطة لينا'], en: ['Jealous of the cat 😾', 'Join in', 'Take photos', 'Get our own cat'] } },
  { id: 'jealousy-5', topic: 'jealousy', emoji: '🧁', q: { ar: 'آخر حتة كيك راحت لحد تاني قبلك؟', en: 'Someone got the last slice of cake first?' }, options: { ar: ['نقسمها', 'آخدها بالذوق', 'أزعل خمس دقايق', 'نطلب واحدة جديدة'], en: ['Share it', 'Charm it away', 'Sulk for five minutes', 'Order another'] } },
  { id: 'jealousy-6', topic: 'jealousy', emoji: '📞', q: { ar: 'أحلى طريقة تطمّن بيها شريكك؟', en: 'Best way to reassure your partner?' }, options: { ar: ['مكالمة', 'رسالة', 'مشاركة اللوكيشن', 'أظهر فجأة'], en: ['A call', 'A text', 'Share location', 'Show up as a surprise'] } },

  // ---- Death (gentle: legacy and time)
  { id: 'death-1', topic: 'death', emoji: '🕊️', q: { ar: 'تحبوا الناس تفتكركم بإيه؟', en: 'What would you like to be remembered for?' }, options: { ar: ['الضحكة', 'الطيبة', 'النجاح', 'حبنا لبعض'], en: ['Our laughter', 'Our kindness', 'Our success', 'Our love'] } },
  { id: 'death-2', topic: 'death', emoji: '🌳', q: { ar: 'هتزرعوا شجرة سوا. تبقى إيه؟', en: 'You plant a tree together. Which one?' }, options: { ar: ['زيتون', 'مانجا', 'ياسمين', 'نخلة'], en: ['Olive', 'Mango', 'Jasmine', 'Palm'] } },
  { id: 'death-3', topic: 'death', emoji: '⏳', q: { ar: 'لو فاضل يوم واحد بس، تقضوه فين؟', en: 'One day left. Where do you spend it?' }, options: { ar: ['على البحر', 'مع العيلة', 'في رحلة مجنونة', 'في بيتنا سوا'], en: ['By the sea', 'With family', 'On a wild trip', 'At home, together'] } },
  { id: 'death-4', topic: 'death', emoji: '📜', q: { ar: 'أحلى حاجة تسيبوها لولادكم؟', en: 'The best thing to leave your children?' }, options: { ar: ['صور وذكريات', 'بيت دافي', 'أخلاق حلوة', 'حكايات'], en: ['Photos & memories', 'A warm home', 'Good values', 'Stories'] } },
  { id: 'death-5', topic: 'death', emoji: '🐢', q: { ar: 'أنهي حيوان ممكن يعيش أكتر من 150 سنة؟', en: 'Which animal can live over 150 years?' }, options: { ar: ['السلحفاة العملاقة', 'الفيل', 'الببغاء', 'القرش الأبيض'], en: ['Giant tortoise', 'Elephant', 'Parrot', 'Great white shark'] }, answer: 0 },
  { id: 'death-6', topic: 'death', emoji: '💫', q: { ar: 'الحب بيفضل فين بعد العمر؟', en: 'Where does love stay after a lifetime?' }, options: { ar: ['للأبد', 'في الذكريات', 'في الولاد', 'في قلوب اللي حبونا'], en: ['Forever', 'In memories', 'In our children', 'In the hearts of those who loved us'] } },

  // ---- Travel: quiz, then "add it to the plan?"
  { id: 'travel-1', topic: 'travel', emoji: '🗼', q: { ar: 'برج إيفل في أنهي مدينة؟', en: 'Which city is the Eiffel Tower in?' }, options: { ar: ['باريس', 'لندن', 'روما', 'مدريد'], en: ['Paris', 'London', 'Rome', 'Madrid'] }, answer: 0, follow: travelThere },
  { id: 'travel-2', topic: 'travel', emoji: '🏝️', q: { ar: 'جزر المالديف في أنهي محيط؟', en: 'Which ocean are the Maldives in?' }, options: { ar: ['الهندي', 'الأطلنطي', 'الهادي', 'المتجمد الشمالي'], en: ['Indian', 'Atlantic', 'Pacific', 'Arctic'] }, answer: 0, follow: travelThere },
  { id: 'travel-3', topic: 'travel', emoji: '🕌', q: { ar: 'الجامع الأزرق (السلطان أحمد) في أنهي مدينة؟', en: 'Which city is the Blue Mosque in?' }, options: { ar: ['إسطنبول', 'القاهرة', 'دبي', 'مراكش'], en: ['Istanbul', 'Cairo', 'Dubai', 'Marrakesh'] }, answer: 0, follow: travelThere },
  { id: 'travel-4', topic: 'travel', emoji: '🗻', q: { ar: 'جبل فوجي في أنهي بلد؟', en: 'Which country is Mount Fuji in?' }, options: { ar: ['اليابان', 'الصين', 'كوريا', 'نيبال'], en: ['Japan', 'China', 'Korea', 'Nepal'] }, answer: 0, follow: travelThere },
  { id: 'travel-5', topic: 'travel', emoji: '🧳', q: { ar: 'مين بيلم في شنطة السفر أكتر؟', en: 'Who overpacks?' }, options: whoOpts },
  { id: 'travel-6', topic: 'travel', emoji: '🛫', q: { ar: 'في الطيارة: الشباك ولا الممر؟', en: 'On the plane: window or aisle?' }, options: { ar: ['الشباك', 'الممر', 'المهم جنب بعض', 'مش بحب الطيارات'], en: ['Window', 'Aisle', 'As long as we sit together', 'I hate flying'] } },

  // ---- Laughter
  { id: 'laughter-1', topic: 'laughter', emoji: '😂', q: { ar: 'إيه أكتر حاجة بتضحككم؟', en: 'What makes you two laugh most?' }, options: { ar: ['الإفيهات', 'المقالب', 'الميمز', 'المواقف المحرجة'], en: ['One-liners', 'Pranks', 'Memes', 'Awkward moments'] } },
  { id: 'laughter-2', topic: 'laughter', emoji: '🐾', q: { ar: 'أنهي حيوان صوته بيتقال عليه "ضحكة"؟', en: 'Which animal is known for its "laugh"?' }, options: { ar: ['الضبع', 'الأسد', 'الزرافة', 'البطريق'], en: ['Hyena', 'Lion', 'Giraffe', 'Penguin'] }, answer: 0 },
  { id: 'laughter-3', topic: 'laughter', emoji: '🎤', q: { ar: 'مين فيكم دمه أخف؟', en: 'Who is funnier?' }, options: whoOpts },
  { id: 'laughter-4', topic: 'laughter', emoji: '📱', q: { ar: 'بتبعتوا ميمز لبعض قد إيه؟', en: 'How often do you send each other memes?' }, options: { ar: ['كل ساعة', 'كل يوم', 'ساعات', 'نادرًا'], en: ['Hourly', 'Daily', 'Sometimes', 'Rarely'] } },
  { id: 'laughter-5', topic: 'laughter', emoji: '🤭', q: { ar: 'الضحك وسط الخناقة؟', en: 'Laughing in the middle of an argument?' }, options: { ar: ['بيحلها على طول', 'بيزودها', 'حسب الموقف', 'بنضحك بعد الصلح'], en: ['Ends it instantly', 'Makes it worse', 'Depends', 'Only after we make up'] } },
  { id: 'laughter-6', topic: 'laughter', emoji: '🎬', q: { ar: 'فيلم كوميدي النهارده؟', en: 'A comedy tonight?' }, options: { ar: ['مصري قديم', 'جديد', 'أجنبي', 'كرتون'], en: ['An old classic', 'Something new', 'Foreign', 'Animated'] } },

  // ---- Dancing
  { id: 'dancing-1', topic: 'dancing', emoji: '💃', q: { ar: 'رقصة التانجو أصلها منين؟', en: 'Where does the tango come from?' }, options: { ar: ['الأرجنتين', 'إسبانيا', 'البرازيل', 'إيطاليا'], en: ['Argentina', 'Spain', 'Brazil', 'Italy'] }, answer: 0 },
  { id: 'dancing-2', topic: 'dancing', emoji: '🕺', q: { ar: 'مين بيرقص أحسن؟', en: 'Who dances better?' }, options: whoOpts },
  { id: 'dancing-3', topic: 'dancing', emoji: '🪩', q: { ar: 'أحلى مزيكا ترقصوا عليها؟', en: 'Best music to dance to?' }, options: { ar: ['مهرجانات', 'شعبي', 'بوب أجنبي', 'سلو رومانسي'], en: ['Mahraganat', 'Shaabi', 'Western pop', 'Slow & romantic'] } },
  { id: 'dancing-4', topic: 'dancing', emoji: '🦢', q: { ar: 'أشهر باليه فيه بجع اسمه إيه؟', en: 'The famous ballet with swans is…?' }, options: { ar: ['بحيرة البجع', 'كسارة البندق', 'الجميلة النائمة', 'جيزيل'], en: ['Swan Lake', 'The Nutcracker', 'Sleeping Beauty', 'Giselle'] }, answer: 0 },
  { id: 'dancing-5', topic: 'dancing', emoji: '🍳', q: { ar: 'بترقصوا في المطبخ وانتوا بتطبخوا؟', en: 'Do you dance in the kitchen while cooking?' }, options: { ar: ['دايمًا!', 'ساعات', 'هنجرب النهارده', 'لأ احنا جادين 😐'], en: ['Always!', 'Sometimes', "We'll try tonight", 'No, we are serious 😐'] } },
  { id: 'dancing-6', topic: 'dancing', emoji: '💿', q: { ar: 'سلو ولا سريع؟', en: 'Slow or fast?' }, options: { ar: ['سلو', 'سريع', 'الاتنين', 'مش بنرقص'], en: ['Slow', 'Fast', 'Both', "We don't dance"] } },

  // ---- Crying
  { id: 'crying-1', topic: 'crying', emoji: '🧅', q: { ar: 'أنهي خضار بيعيّطك وانت بتقطعه؟', en: 'Which vegetable makes you cry when you cut it?' }, options: { ar: ['البصل', 'الطماطم', 'الخيار', 'الجزر'], en: ['Onion', 'Tomato', 'Cucumber', 'Carrot'] }, answer: 0 },
  { id: 'crying-2', topic: 'crying', emoji: '🚢', q: { ar: 'فيلم تايتانيك نزل سنة كام؟', en: 'What year did Titanic come out?' }, options: { ar: ['1997', '2001', '1994', '2005'], en: ['1997', '2001', '1994', '2005'] }, answer: 0 },
  { id: 'crying-3', topic: 'crying', emoji: '🤗', q: { ar: 'لما شريكك يعيّط، تعمل إيه؟', en: 'When your partner cries, you…' }, options: { ar: ['حضن من غير كلام', 'أسمعه للآخر', 'أضحّكه', 'أجيبله شوكولاتة'], en: ['Hug, no words', 'Listen to the end', 'Make them laugh', 'Bring chocolate'] } },
  { id: 'crying-4', topic: 'crying', emoji: '😭', q: { ar: 'مين فيكم دموعه أقرب؟', en: 'Who cries more easily?' }, options: whoOpts },
  { id: 'crying-5', topic: 'crying', emoji: '🎞️', q: { ar: 'فيلم يبكّي تتفرجوا عليه سوا؟', en: 'Watch a tearjerker together?' }, options: { ar: ['أيوه ومعانا مناديل 🤧', 'لأ كفاية دراما', 'بس لو آخره سعيد'], en: ['Yes, tissues ready 🤧', 'No, enough drama', 'Only with a happy ending'] } },
  { id: 'crying-6', topic: 'crying', emoji: '🥲', q: { ar: 'العياط من الفرحة ولا من الزعل أكتر؟', en: 'More tears of joy or of sadness?' }, options: { ar: ['الفرحة', 'الزعل', 'الاتنين', 'مش بعيّط'], en: ['Joy', 'Sadness', 'Both', 'I never cry'] } },

  // ---- Sports
  { id: 'sports-1', topic: 'sports', emoji: '⚽', q: { ar: 'كاس العالم بيتلعب كل كام سنة؟', en: 'How often is the World Cup played?' }, options: { ar: ['كل 4 سنين', 'كل سنتين', 'كل 3 سنين', 'كل 5 سنين'], en: ['Every 4 years', 'Every 2 years', 'Every 3 years', 'Every 5 years'] }, answer: 0 },
  { id: 'sports-2', topic: 'sports', emoji: '🏸', q: { ar: 'رياضة تلعبوها سوا؟', en: 'A sport to play together?' }, options: { ar: ['بادل', 'جري', 'سباحة', 'بلايستيشن 😂'], en: ['Padel', 'Running', 'Swimming', 'PlayStation 😂'] } },
  { id: 'sports-3', topic: 'sports', emoji: '🏅', q: { ar: 'شعار الأوليمبياد فيه كام حلقة؟', en: 'How many rings are on the Olympic flag?' }, options: { ar: ['5', '4', '6', '7'], en: ['5', '4', '6', '7'] }, answer: 0 },
  { id: 'sports-4', topic: 'sports', emoji: '🏀', q: { ar: 'فريق السلة جوه الملعب كام لاعب؟', en: 'How many basketball players per team on court?' }, options: { ar: ['5', '6', '7', '11'], en: ['5', '6', '7', '11'] }, answer: 0 },
  { id: 'sports-5', topic: 'sports', emoji: '🧘', q: { ar: 'نتمرن الصبح ولا بالليل؟', en: 'Work out in the morning or at night?' }, options: { ar: ['الصبح', 'بالليل', 'لما نفتكر 😅', 'مش بنتمرن'], en: ['Morning', 'Night', 'Whenever we remember 😅', "We don't"] } },
  { id: 'sports-6', topic: 'sports', emoji: '🏆', q: { ar: 'بتشجعوا نفس الفريق؟', en: 'Do you support the same team?' }, options: { ar: ['أيوه', 'لأ ودي مشكلة 😤', 'مش بنتابع', 'بنشجع اللي بيكسب'], en: ['Yes', 'No, and it is a problem 😤', "We don't follow", 'Whoever is winning'] } },
]

export const MINI: MiniItem[] = [...BASE_MINI, ...PACKS.flatMap((p) => p.mini)]

export const miniByTopic = (t: TopicId) => MINI.filter((m) => m.topic === t)
export const miniById = (id: string) => MINI.find((m) => m.id === id)
