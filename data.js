// ============================================================
// LinguaQuest — Multi-Language Dataset with User-Specified YouTube Video Lessons
// English: https://youtu.be/Nj97sKnitKM -> embed/Nj97sKnitKM
// Russian: https://youtu.be/Vljna2m3WHI -> embed/Vljna2m3WHI
// Korean: https://youtu.be/I9RlXhc90Gk  -> embed/I9RlXhc90Gk
// Uzbek: https://youtu.be/Vuvlskrg1Bk   -> embed/Vuvlskrg1Bk
// ============================================================

const LANGUAGES = {
  english: {
    id: "english",
    name: "English",
    translationUz: "Ingliz tili",
    flag: "🇬🇧",
    color: "#3b82f6",
    colorLight: "#93c5fd",
    gradient: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
    levels: [
      {
        id: "beginner",
        name: "Beginner",
        nameUz: "Boshlang'ich",
        order: 1,
        topics: [
          {
            id: "eng_b_greetings",
            title: "Greetings & Introductions",
            titleUz: "Salomlashish va tanishuv",
            description: "Learn how to greet people and introduce yourself in everyday situations.",
            descriptionUz: "Kunning turli vaqtlarida salomlashish va o'zingizni tanishtirishni o'rganing.",
            icon: "👋",
            videoLesson: {
              title: "English Greetings & Self Introduction Video Lesson",
              titleUz: "Ingliz tilida salomlashish va tanishuv video darsi",
              embedUrl: "https://www.youtube.com/embed/Nj97sKnitKM",
              description: "Watch native English speakers demonstrate real daily greetings and conversations.",
              descriptionUz: "Videoni tomosha qilib, to'g'ri talaffuz va muloqot qoidalarini o'rganing.",
              notes: [
                "Eshitib talaffuzni takrorlang.",
                "Iboralarni daftaringizga yozib boring.",
                "Video yakunida +30 XP ball oling!"
              ]
            },
            flashcards: [
              { front: "Hello", back: "A universal greeting used at any time of day.", backUz: "Salom - kunning istalgan vaqtida salomlashish.", example: "Hello! How are you today?" },
              { front: "Good morning", back: "A greeting used before noon.", backUz: "Xayrli tong - tushgacha aytiladigan salom.", example: "Good morning, class!" },
              { front: "Nice to meet you", back: "Said when you meet someone for the first time.", backUz: "Tanishganimdan xursandman.", example: "I'm John. Nice to meet you!" },
              { front: "How are you?", back: "A common way to ask about someone's well-being.", backUz: "Qalaysiz? / Ahvollaringiz qanday?", example: "Hi Sarah! How are you today?" },
              { front: "Goodbye", back: "Said when leaving or ending a conversation.", backUz: "Xayr - xayrlashuv iborasi.", example: "It was great talking to you. Goodbye!" }
            ],
            dialog: {
              title: "Meeting a New Friend (Yangi do'st bilan tanishuv)",
              lines: [
                { speaker: "A", name: "Tom", text: "Hello! My name is Tom. What's your name?" },
                { speaker: "B", name: "Lisa", text: "Hi Tom! I'm Lisa. Nice to meet you!" },
                { speaker: "A", name: "Tom", text: "Nice to meet you too! Where are you from?" },
                { speaker: "B", name: "Lisa", text: "I'm from London. What about you?" }
              ],
              questions: [
                { question: "What is the girl's name? (Qizning ismi nima?)", options: ["Lisa (Lisa)", "Anna (Anna)", "Mary (Meri)", "Jane (Djeyn)"], correct: 0 },
                { question: "Where is Lisa from? (Lisa qayerdan?)", options: ["London (London)", "New York (Nyu-York)", "Paris (Parij)", "Tashkent (Toshkent)"], correct: 0 }
              ]
            },
            quiz: [
              { question: "Which phrase is used when meeting someone for the first time? (Birinchi tanishuvda qaysi ibora ishlatiladi?)", options: ["Nice to meet you (Tanishganimdan xursandman)", "See you later (Ko'rishguncha)", "Good night (Xayrli tun)", "Thank you (Rahmat)"], correct: 0 },
              { question: "What is the best greeting in the morning? (Ertalab qaysi salomlashuv ishlatiladi?)", options: ["Good morning (Xayrli tong)", "Good evening (Xayrli kech)", "Good night (Xayrli tun)", "Goodbye (Xayr)"], correct: 0 }
            ],
            speedWords: ["hello", "goodbye", "morning", "evening", "please", "thanks", "welcome", "friend", "meet", "name"]
          },
          {
            id: "eng_b_numbers",
            title: "Numbers & Counting",
            titleUz: "Raqamlar va sanoq",
            description: "Master numbers from 1 to 100 and learn to use them in daily life.",
            descriptionUz: "1 dan 100 gacha bo'lgan raqamlarni va sanashni o'rganing.",
            icon: "🔢",
            videoLesson: {
              title: "Counting & Numbers in English Video Lesson",
              titleUz: "Inglizcha raqamlar va sanash video darsi",
              embedUrl: "https://www.youtube.com/embed/Nj97sKnitKM",
              description: "Learn number pronunciation from 1 to 100 with clear audio visual aid.",
              descriptionUz: "1 dan 100 gacha sonlarning to'g'ri aytilishini video dars orqali o'rganing.",
              notes: ["Sonlarni eshitib birga ayting."]
            },
            flashcards: [
              { front: "One, Two, Three", back: "The first three counting numbers (1, 2, 3).", backUz: "Bir, ikki, uch (1, 2, 3).", example: "I have three books." },
              { front: "Ten", back: "The number 10.", backUz: "O'n raqami (10).", example: "There are ten students in the class." },
              { front: "Twenty", back: "The number 20.", backUz: "Yigirma raqami (20).", example: "She is twenty years old." }
            ],
            dialog: {
              title: "At the Market (Bozorda)",
              lines: [
                { speaker: "A", name: "Customer", text: "How much are these apples?" },
                { speaker: "B", name: "Seller", text: "They are two dollars per kilogram." }
              ],
              questions: [
                { question: "How much do apples cost per kg? (Olmaning bir kilosi qancha?)", options: ["Two dollars ($2) - Ikki dollar", "Three dollars ($3)", "Five dollars ($5)", "Ten dollars ($10)"], correct: 0 }
              ]
            },
            quiz: [
              { question: "What comes after twelve? (12 dan keyin qaysi raqam keladi?)", options: ["Thirteen (13) - O'n uch", "Fourteen (14)", "Eleven (11)", "Twenty (20)"], correct: 0 }
            ],
            speedWords: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]
          }
        ]
      },
      {
        id: "intermediate",
        name: "Intermediate",
        nameUz: "O'rta daraja",
        order: 2,
        topics: [
          {
            id: "eng_i_travel",
            title: "Travel & Directions",
            titleUz: "Sayohat va yo'nalishlar",
            description: "Navigate airports, hotels, and cities with confidence.",
            descriptionUz: "Aeroport, mehmonxona va shaharda erkin muloqot qiling.",
            icon: "✈️",
            videoLesson: {
              title: "English Travel Conversations & Hotel Booking Video",
              titleUz: "Sayohat va mehmonxona muloqotlari video darsi",
              embedUrl: "https://www.youtube.com/embed/Nj97sKnitKM",
              description: "Essential travel vocabulary for international trips.",
              descriptionUz: "Chet elga sayohat uchun eng muhim inglizcha iboralar.",
              notes: ["Aeroport va mehmonxona dialoglariga e'tibor bering."]
            },
            flashcards: [
              { front: "Airport", back: "A place where airplanes land.", backUz: "Aeroport.", example: "We arrived at the airport early." }
            ],
            dialog: {
              title: "Checking Into Hotel",
              lines: [{ speaker: "A", name: "Guest", text: "Good evening. I have a reservation." }],
              questions: [{ question: "Where is the guest?", options: ["Hotel", "Airport", "School", "Park"], correct: 0 }]
            },
            quiz: [
              { question: "What document is mandatory for travel?", options: ["Passport", "Library card", "Gym pass", "Ticket"], correct: 0 }
            ],
            speedWords: ["airport", "hotel", "ticket", "passport", "luggage", "flight", "train", "taxi", "map", "tourist"]
          }
        ]
      },
      {
        id: "advanced",
        name: "Advanced",
        nameUz: "Yuqori daraja",
        order: 3,
        topics: [
          {
            id: "eng_a_business",
            title: "Business English & Meetings",
            titleUz: "Biznes ingliz tili va majlislar",
            description: "Professional vocabulary for meetings, emails, and negotiations.",
            descriptionUz: "Ish uchrashuvlari, xatlar va muzokaralar uchun professional iboralar.",
            icon: "💼",
            videoLesson: {
              title: "Business English Meetings Video Lesson",
              titleUz: "Biznes majlislar va muzokaralar video darsi",
              embedUrl: "https://www.youtube.com/embed/Nj97sKnitKM",
              description: "Learn how to speak professionally in business environments.",
              descriptionUz: "Biznes muhitida professional muloqot qilish sirlari.",
              notes: ["Rasmiy ish iboralarini yod oling."]
            },
            flashcards: [
              { front: "Deadline", back: "The latest time something must be finished.", backUz: "Oxirgi muddat.", example: "The deadline is next Friday." }
            ],
            dialog: {
              title: "Quarterly Meeting",
              lines: [{ speaker: "A", name: "CEO", text: "Let us review our performance." }],
              questions: [{ question: "What is reviewed?", options: ["Performance", "Weather", "Lunch", "Vacation"], correct: 0 }]
            },
            quiz: [
              { question: "What does KPI stand for?", options: ["Key Performance Indicator", "Known Process Item", "Knowledge Index", "Key Product"], correct: 0 }
            ],
            speedWords: ["meeting", "project", "deadline", "budget", "client", "report", "strategy", "profit", "team", "goal"]
          }
        ]
      }
    ]
  },

  russian: {
    id: "russian",
    name: "Русский",
    translationUz: "Rus tili",
    flag: "🇷🇺",
    color: "#ef4444",
    colorLight: "#fca5a5",
    gradient: "linear-gradient(135deg, #ef4444, #b91c1c)",
    levels: [
      {
        id: "beginner",
        name: "Начальный",
        nameUz: "Boshlang'ich",
        order: 1,
        topics: [
          {
            id: "rus_b_greetings",
            title: "Приветствия и Знакомство",
            titleUz: "Salomlashish va tanishuv",
            description: "Научитесь здороваться и представляться на русском языке.",
            descriptionUz: "Rus tilida salomlashish va tanishish iboralarini o'rganing.",
            icon: "👋",
            videoLesson: {
              title: "Видео-урок: Приветствия на русском языке",
              titleUz: "Rus tilida salomlashish video darsi",
              embedUrl: "https://www.youtube.com/embed/Vljna2m3WHI",
              description: "Разговорный русский язык для начинающих — приветствия и фразы.",
              descriptionUz: "Boshlang'ich rus tili salomlashuv iboralari video darsi.",
              notes: ["Слушайте и повторяйте фразы.", "Eshitib takrorlang."]
            },
            flashcards: [
              { front: "Здравствуйте", back: "Формальное приветствие.", backUz: "Assalomu alaykum / Salomatmisiz.", example: "Здравствуйте! Как ваши дела?" },
              { front: "Привет", back: "Неформальное приветствие.", backUz: "Salom - norasmiy.", example: "Привет! Рад тебя видеть!" }
            ],
            dialog: {
              title: "Знакомство (Tanishuv)",
              lines: [
                { speaker: "A", name: "Анна", text: "Здравствуйте! Меня зовут Анна." },
                { speaker: "B", name: "Иван", text: "Привет! Я Иван. Очень приятно!" }
              ],
              questions: [
                { question: "Как зовут девушку? (Qizning ismi nima?)", options: ["Анна (Anna)", "Мария (Mariya)", "Елена (Yelena)", "Ольга (Olga)"], correct: 0 }
              ]
            },
            quiz: [
              { question: "Какое приветствие формальное? (Qaysi salomlashuv rasmiy?)", options: ["Здравствуйте (Assalomu alaykum)", "Привет (Salom)", "Здорово", "Пока"], correct: 0 }
            ],
            speedWords: ["привет", "спасибо", "пожалуйста", "да", "нет", "извините", "утро", "вечер", "друг", "имя"]
          }
        ]
      },
      {
        id: "intermediate",
        name: "Средний",
        nameUz: "O'rta daraja",
        order: 2,
        topics: [
          {
            id: "rus_i_travel",
            title: "Путешествия и Гостиница",
            titleUz: "Sayohat va mehmonxona",
            description: "Поездки, бронирование отелей и транспорт.",
            descriptionUz: "Sayohat qilish, mehmonxona bron qilish va transport.",
            icon: "✈️",
            videoLesson: {
              title: "Видео-урок: Разговорный русский для путешествий",
              titleUz: "Sayohat va mehmonxona uchun rus tili video darsi",
              embedUrl: "https://www.youtube.com/embed/Vljna2m3WHI",
              description: "Полезные фразы в отеле, аэропорту и городе.",
              descriptionUz: "Mehmonxona va aeroportdagi foydali ruscha iboralar.",
              notes: ["Фразы для бронирования отеля."]
            },
            flashcards: [
              { front: "Гостиница", back: "Отель для проживания.", backUz: "Mehmonxona.", example: "Мы забронировали гостиницу." }
            ],
            dialog: {
              title: "На вокзале",
              lines: [{ speaker: "A", name: "Турист", text: "Когда поезд?" }],
              questions: [{ question: "О чем спросил турист?", options: ["О поезде (Poyezd haqida)", "О погоде", "О еде", "О билете"], correct: 0 }]
            },
            quiz: [
              { question: "Где покупают билеты?", options: ["В кассе вокзала (Vokzal kassasidan)", "В аптеке", "В парке", "В кафе"], correct: 0 }
            ],
            speedWords: ["поезд", "самолёт", "город", "вокзал", "билет", "отель", "турист", "карта", "дорога", "виза"]
          }
        ]
      }
    ]
  },

  korean: {
    id: "korean",
    name: "한국어",
    translationUz: "Koreys tili",
    flag: "🇰🇷",
    color: "#a855f7",
    colorLight: "#d8b4fe",
    gradient: "linear-gradient(135deg, #a855f7, #7c3aed)",
    levels: [
      {
        id: "beginner",
        name: "초급",
        nameUz: "Boshlang'ich",
        order: 1,
        topics: [
          {
            id: "kor_b_greetings",
            title: "인사와 소개",
            titleUz: "Salomlashish va tanishuv",
            description: "한국어로 인사하고 자기소개하는 법을 배워보세요.",
            descriptionUz: "Koreys tilida salomlashish va o'zingizni tanishtirishni o'rganing.",
            icon: "👋",
            videoLesson: {
              title: "한국어 기초 인사와 자기소개 비디오 레슨",
              titleUz: "Koreys tili boshlang'ich salomlashuv va tanishuv video darsi",
              embedUrl: "https://www.youtube.com/embed/I9RlXhc90Gk",
              description: "Learn basic Korean greetings and pronunciation with video audio.",
              descriptionUz: "Koreys tili salomlashish va Hangul harflari video darsi.",
              notes: ["발음을 듣고 따라 하세요 (Eshitib takrorlang)."]
            },
            flashcards: [
              { front: "안녕하세요", back: "공손한 인사말입니다.", backUz: "Assalomu alaykum / Salom.", example: "안녕하세요! 반갑습니다." },
              { front: "감사합니다", back: "고마움을 표현하는 말입니다.", backUz: "Rahmat / Tashakkur.", example: "도와주셔서 감사합니다." }
            ],
            dialog: {
              title: "첫 만남 (Birinchi uchrashuv)",
              lines: [
                { speaker: "A", name: "민수", text: "안녕하세요! 저는 민수입니다." },
                { speaker: "B", name: "지민", text: "안녕하세요 민수 씨! 저는 지민이에요." }
              ],
              questions: [
                { question: "남자 이름은 무엇인가요? (Yigitning ismi nima?)", options: ["민수 (Minsu)", "지민 (Jimin)", "철수", "영희"], correct: 0 }
              ]
            },
            quiz: [
              { question: "공손한 인사말은? (Rasmiy salomlashuv qaysi?)", options: ["안녕하세요 (Annyeonghaseyo - Assalomu alaykum)", "야", "뭐해", "안녕"], correct: 0 }
            ],
            speedWords: ["안녕", "감사", "네", "아니요", "이름", "만나다", "반갑다", "사람", "친구", "여기"]
          }
        ]
      }
    ]
  },

  uzbek: {
    id: "uzbek",
    name: "O'zbek tili",
    translationUz: "O'zbek tili",
    flag: "🇺🇿",
    color: "#10b981",
    colorLight: "#6ee7b7",
    gradient: "linear-gradient(135deg, #10b981, #059669)",
    levels: [
      {
        id: "beginner",
        name: "Boshlang'ich",
        nameUz: "Boshlang'ich",
        order: 1,
        topics: [
          {
            id: "uzb_b_greetings",
            title: "Salomlashish",
            titleUz: "Salomlashish va iboralar",
            description: "O'zbek tilida salomlashish va tanishish iboralari.",
            descriptionUz: "O'zbek tilida salomlashish va tanishish iboralari.",
            icon: "👋",
            videoLesson: {
              title: "O'zbek Tilida Salomlashuv va Tanishuv Video Darsi",
              titleUz: "O'zbek tili salomlashish va tanishuv video darsi",
              embedUrl: "https://www.youtube.com/embed/Vuvlskrg1Bk",
              description: "O'zbek tilida to'g'ri salomlashish, muomala va tanishuv muloqotlari.",
              descriptionUz: "Boshlang'ich o'zbek tili muloqoti va salomlashuv qoidalari.",
              notes: [
                "Rasmiy va norasmiy salomlashuvga e'tibor bering.",
                "Video darsni oxirigacha ko'rib +30 XP oling!"
              ]
            },
            flashcards: [
              { front: "Assalomu alaykum", back: "Rasmiy salomlashish.", backUz: "Rasmiy salomlashuv iborasi.", example: "Assalomu alaykum! Yaxshimisiz?" },
              { front: "Salom", back: "Norasmiy salomlashish.", backUz: "Do'stona norasmiy salom.", example: "Salom! Qalaysan?" },
              { front: "Rahmat", back: "Minnatdorchilik bildirish.", backUz: "Tashakkur va minnatdorchilik.", example: "Yordam uchun rahmat!" }
            ],
            dialog: {
              title: "Tanishuv",
              lines: [
                { speaker: "A", name: "Jasur", text: "Assalomu alaykum! Mening ismim Jasur." },
                { speaker: "B", name: "Kamola", text: "Vaalaykum assalom! Men Kamolaman. Tanishganimdan xursandman." }
              ],
              questions: [
                { question: "Yigitning ismi nima?", options: ["Jasur (Jasur)", "Anvar (Anvar)", "Sardor", "Nodir"], correct: 0 }
              ]
            },
            quiz: [
              { question: "Rasmiy salomlashish qaysi?", options: ["Assalomu alaykum (Rasmiy)", "Salom (Norasmiy)", "Hey", "Chao"], correct: 0 }
            ],
            speedWords: ["salom", "rahmat", "xayr", "ism", "yaxshi", "kechirasiz", "marhamat", "bilaman", "iltimos", "bor"]
          }
        ]
      }
    ]
  }
};

const DEFAULT_USERS = [
  { id: "demo_student", name: "Demo Talaba", email: "demo@student.com", password: "demo123", role: "student", language: null },
  { id: "student_jasur", name: "Jasur Mirzayev", email: "jasur@student.com", password: "student123", role: "student", language: null },
  { id: "student_dilnoza", name: "Dilnoza Karimova", email: "dilnoza@student.com", password: "student123", role: "student", language: null },
  { id: "student_malika", name: "Malika Toirova", email: "malika@student.com", password: "student123", role: "student", language: null },

  { id: "teacher_eng", name: "Mr. Johnson (Ingliz tili ustoz)", email: "teacher.eng@gmail.com", password: "teacher123", role: "teacher", language: "english" },
  { id: "teacher_eng_quick", name: "Mr. Johnson (Ingliz ustoz)", email: "eng@teacher.com", password: "teach123", role: "teacher", language: "english" },

  { id: "teacher_rus", name: "Елена Смирнова (Rus tili ustoz)", email: "teacher.rus@gmail.com", password: "teacher123", role: "teacher", language: "russian" },
  { id: "teacher_rus_quick", name: "Иванова А.П. (Rus ustoz)", email: "rus@teacher.com", password: "teach123", role: "teacher", language: "russian" },

  { id: "teacher_kor", name: "김선생님 (Koreys tili ustoz)", email: "teacher.kor@gmail.com", password: "teacher123", role: "teacher", language: "korean" },
  { id: "teacher_kor_quick", name: "Park Teacher (Koreys ustoz)", email: "kor@teacher.com", password: "teach123", role: "teacher", language: "korean" },

  { id: "teacher_uzb", name: "Anvar Karimov (O'zbek tili ustoz)", email: "teacher.uzb@gmail.com", password: "teacher123", role: "teacher", language: "uzbek" },
  { id: "teacher_uzb_quick", name: "Anvar Ustoz (O'zbek ustoz)", email: "uzb@teacher.com", password: "teach123", role: "teacher", language: "uzbek" }
];

const DEFAULT_CUSTOM_TOPICS = {};

const DEFAULT_LEADERBOARD = [
  { name: "Jasur Mirzayev", xp: 3450, level: 35, avatar: "🧑‍🎓" },
  { name: "Dilnoza Karimova", xp: 2890, level: 28, avatar: "👩‍🎓" },
  { name: "Sherzod R.", xp: 2450, level: 24, avatar: "🧑‍💻" },
  { name: "Malika Toirova", xp: 2100, level: 21, avatar: "👩‍💼" },
  { name: "Demo Talaba", xp: 1850, level: 18, avatar: "🌟" }
];

window.LANGUAGES = LANGUAGES;
window.DEFAULT_USERS = DEFAULT_USERS;
window.DEFAULT_CUSTOM_TOPICS = DEFAULT_CUSTOM_TOPICS;
window.DEFAULT_LEADERBOARD = DEFAULT_LEADERBOARD;
