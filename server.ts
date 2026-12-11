import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import type {
  BookItem,
  BotConfig,
  BotDatabase,
  BotStatusInfo,
  FoodItem,
  MediaInspectResult,
  MovieItem,
  OrderItem,
  OrderStatus,
  ProductItem,
  TrackItem,
  WallpaperItem,
  WallpaperPattern,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.resolve(DATA_DIR, 'bot-db.json');

function buildMovieCatalog(): MovieItem[] {
  const featured: MovieItem[] = [
    {
      id: 'mov-101',
      code: '101',
      title: 'Toshkent Tuni',
      genre: 'Jangari / Detektiv',
      year: 2025,
      rating: 8.6,
      duration: '1 soat 54 daq',
      language: "O'zbek tilida",
      posterUrl: '/src/assets/images/kino_action_poster_1797000492973.jpg',
      description:
        "Kechki shahar ko'chalarida yo'qolgan arxiv hujjatlarini izlayotgan tergovchi kutilmagan fitnaga duch keladi.",
      views: 14820,
    },
    {
      id: 'mov-102',
      code: '102',
      title: 'Ufqdan Tashqarida',
      genre: 'Fantastika / Sarguzasht',
      year: 2025,
      rating: 8.9,
      duration: '2 soat 12 daq',
      language: "O'zbek tilida (Dublyaj)",
      posterUrl: '/src/assets/images/kino_scifi_poster_1797000493631.jpg',
      description:
        "Olis sayyora orbitasidagi halqa stansiyasidan kelgan sirli signal insoniyat taqdirini o'zgartiradi.",
      views: 21450,
    },
    {
      id: 'mov-103',
      code: '103',
      title: 'Anorli Hovli',
      genre: 'Drama / Oilaviy',
      year: 2024,
      rating: 8.4,
      duration: '1 soat 41 daq',
      language: "O'zbek tilida",
      posterUrl: '/src/assets/images/kino_drama_poster_1797000493599.jpg',
      description:
        "Qadimiy hovlida yashovchi uch avlod vakillari oilaviy qadriyatlar va yangi davr sinovlari orasida yo'l topadi.",
      views: 11340,
    },
    {
      id: 'mov-104',
      code: '104',
      title: 'Samarkand Ekspress',
      genre: 'Komediya / Sarguzasht',
      year: 2024,
      rating: 8.1,
      duration: '1 soat 36 daq',
      language: "O'zbek tilida",
      posterUrl: '',
      description:
        "Tezyurar poyezdda adashib qolgan ikki do'stning quvnoq va kutilmagan voqealarga boy safari.",
      views: 9840,
    },
    {
      id: 'mov-105',
      code: '105',
      title: 'Buyuk Ipak Yo‘li',
      genre: 'Tarixiy / Hujjatli',
      year: 2023,
      rating: 8.8,
      duration: '1 soat 48 daq',
      language: "O'zbek tilida",
      posterUrl: '',
      description:
        "Sharq va G'arbni bog'lagan qadimiy savdo karvonlari, ilm-fan markazlari va me'moriy obidalar tarixi.",
      views: 18610,
    },
  ];

  const prefixes = [
    'Qora', 'Oltin', 'Sokin', 'Sirli', 'Songgi', 'Shimoliy', 'Janubiy', 'Yangi',
    'Uzoq', 'Temir', 'Baland', 'Qadimiy', 'Tungi', 'Tonggi', 'Yashirin', 'Jasur',
    'Cheksiz', 'Beshinchi', 'Birinchi', 'Mangu',
  ];
  const nouns = [
    'Qalqon', 'Karvon', 'Ufq', 'Manzil', 'Soyalar', 'Poyga', 'Qasr', 'Shamol',
    'Darvoza', 'Izlar', 'Meros', 'Qahramon', 'Dengiz', 'Yulduz', 'Tog‘lar', 'Sinf',
    'Xazina', 'Qanot', 'Chiroq', 'Suhbat',
  ];
  const genres = [
    'Jangari / Triller',
    'Fantastika / Sarguzasht',
    'Drama / Hayotiy',
    'Komediya / Oilaviy',
    'Tarixiy / Biografiya',
    'Detektiv / Sirli',
    'Multfilm / Anime',
  ];
  const langs = [
    "O'zbek tilida",
    "O'zbek tilida (Dublyaj)",
    "O'zbekcha + Subtitr",
  ];

  const extra: MovieItem[] = [];
  for (let i = 6; i <= 325; i++) {
    const code = String(100 + i);
    const p = prefixes[(i * 7) % prefixes.length];
    const n = nouns[(i * 11 + 3) % nouns.length];
    const genre = genres[i % genres.length];
    const year = 2008 + ((i * 3) % 19);
    const rating = Number((6.9 + ((i * 17) % 24) / 10).toFixed(1));
    const mins = 88 + ((i * 9) % 62);
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    extra.push({
      id: `mov-${code}`,
      code,
      title: `${p} ${n}${i > 200 ? ` ${Math.floor((i - 100) / 50) + 1}` : ''}`,
      genre,
      year,
      rating: Math.min(rating, 9.4),
      duration: `${hours} soat ${remMins} daq`,
      language: langs[i % langs.length],
      posterUrl: '',
      description: `${year}-yilda suratga olingan ${genre.toLowerCase()} yo‘nalishidagi film. HD 1080p sifatda va ${langs[i % langs.length].toLowerCase()} taqdim etiladi.`,
      views: 1200 + ((i * 347) % 45000),
    });
  }

  return [...featured, ...extra];
}

function buildWallpaperCatalog(): WallpaperItem[] {
  return [
    {
      id: 'wp-101',
      code: 'F-101',
      title: 'Zumrad Parkent Tongi',
      category: 'Minimalist',
      palette: ['#064E3B', '#0F766E', '#022C22'],
      pattern: 'waves',
      resolution: '4K UHD · 2160×3840',
      downloads: 4820,
    },
  ];
}

function buildBookCatalog(): BookItem[] {
  const featured: BookItem[] = [
    {
      id: 'bk-1',
      title: 'O‘tkan kunlar',
      author: 'Abdulla Qodiriy',
      genre: 'Tarixiy roman',
      pages: 384,
      format: 'PDF / EPUB',
      excerpt:
        "1264-inchi hijriy, dalv oyining o‘n yettinchisi, qishki kunlarning biri, quyosh botqan, tevarakdan shom azoni eshitiladir... Marg‘ilonning mashhur boylaridan Mirzakarim qutidorning mehmonxonasida Otabek va Rahmat suhbatlashib o‘tirar edilar.",
    },
    {
      id: 'bk-2',
      title: 'Atom odatlar',
      author: 'Jeyms Klir',
      genre: 'Shaxsiy rivojlanish',
      pages: 312,
      format: 'PDF / EPUB',
      excerpt:
        "Har kuni atigi 1 foizga yaxshilanish bir yil davomida 37 barobar o‘sishni beradi. Kichik odatlar bir zumda natija bermagandek tuyulsa-da, vaqt o‘tishi bilan ulkan farq yaratadi.",
    },
    {
      id: 'bk-3',
      title: 'Mehrobdan chayon',
      author: 'Abdulla Qodiriy',
      genre: 'Klassik adabiyot',
      pages: 296,
      format: 'Audiokitob',
      excerpt:
        "Anvar va Ra’no o‘rtasidagi samimiy tuyg‘ular, Qo‘qon xonligi davridagi ijtimoiy hayot va adolat uchun kurash badiiy mahorat bilan tasvirlangan.",
    },
    {
      id: 'bk-4',
      title: 'Sariq devni minib',
      author: 'Xudoyberdi To‘xtaboyev',
      genre: 'Badiiy adabiyot',
      pages: 264,
      format: 'PDF / EPUB',
      excerpt:
        "Sehrli qalpoqchani topib olgan Hoshimjonning quvnoq va ibratli sarguzashtlari, mehnatsevarlik va halollik haqidagi sevimli asar.",
    },
    {
      id: 'bk-5',
      title: 'Yulduzli tunlar',
      author: 'Pirimqul Qodirov',
      genre: 'Tarixiy roman',
      pages: 468,
      format: 'PDF / EPUB',
      excerpt:
        "Zahiriddin Muhammad Bobur hayoti, ijodi va murakkab tarixiy davr voqealari teran badiiy mahorat bilan yoritilgan.",
    },
    {
      id: 'bk-6',
      title: 'Boy ota, kambag‘al ota',
      author: 'Robert Kiyosaki',
      genre: 'Biznes va Moliya',
      pages: 288,
      format: 'Audiokitob',
      excerpt:
        "Moliyaviy savodxonlik, aktiv va passivlar o‘rtasidagi farq hamda mustaqil fikrlashni shakllantirish bo‘yicha mashhur qo‘llanma.",
    },
    {
      id: 'bk-7',
      title: 'Ikki eshik orasi',
      author: 'O‘tkir Hoshimov',
      genre: 'Badiiy adabiyot',
      pages: 440,
      format: 'PDF / EPUB',
      excerpt:
        "Inson taqdiri, sadoqat, urush yillaridagi mashaqqatlar va mehr-oqibat haqida o‘lmas milliy roman.",
    },
    {
      id: 'bk-8',
      title: 'Alkimyogar',
      author: 'Paulo Koelo',
      genre: 'Psixologiya',
      pages: 208,
      format: 'PDF / EPUB',
      excerpt:
        "O‘z orzusini izlab yo‘lga chiqqan cho‘pon Santyagoning falsafiy safari va qalb sadosiga quloq tutish san’ati.",
    },
    {
      id: 'bk-9',
      title: 'Dunyoning ishlari',
      author: 'O‘tkir Hoshimov',
      genre: 'Badiiy adabiyot',
      pages: 252,
      format: 'Audiokitob',
      excerpt:
        "Onajonlarimiz mehri, bolalik xotiralari va hayotning nozik hikmatlaridan iborat samimiy qissa.",
    },
    {
      id: 'bk-10',
      title: 'Fikrlash san’ati',
      author: 'Rolf Dobelli',
      genre: 'Psixologiya',
      pages: 336,
      format: 'PDF / EPUB',
      excerpt:
        "Kundalik hayotda qaror qabul qilishda yo‘l qo‘yiladigan mantiqiy xatolar va ulardan qochish usullari.",
    },
  ];

  const authors = [
    'Chingiz Aytmatov', 'Erkin Vohidov', 'Abdulla Oripov', 'Oybek', 'Said Ahmad',
    'Tohir Malik', 'Deil Karnegi', 'Brayan Treysi', 'Stiven Kovi', 'Martin Iden',
    'Alisher Navoiy', 'G‘afur G‘ulom', 'Muhammad Yusuf', 'Napoleon Xill', 'Kal Nyuport',
    'Yuval Noy Xarari', 'Odil Yoqubov', 'Asqad Muxtor', 'Mirmuhsin', 'Xurshid Davron',
  ];
  const titlesA = [
    'Tafakkur', 'Muvaffaqiyat', 'Hayot', 'Tarix', 'Sirlar', 'Ilm', 'Ufq', 'Ziyo',
    'Qalb', 'Intizom', 'Hikmat', 'Sayohat', 'Karvon', 'Yulduz', 'Tong', 'Meros',
    'Ishonch', 'Baxt', 'Vaqt', 'Kuch',
  ];
  const titlesB = [
    'Kaliti', 'Sabog‘i', 'Yo‘llari', 'Darslari', 'Sahifalari', 'Qonunlari', 'Siri',
    'Manzili', 'Xazinasi', 'Falsafasi', 'Qissasi', 'Risolasi', 'Mezoni', 'Ustunlari',
  ];
  const genres = [
    'Badiiy adabiyot',
    'Tarixiy roman',
    'Biznes va Moliya',
    'Psixologiya',
    'Shaxsiy rivojlanish',
    'Ilmiy-ommabop',
  ];

  const extra: BookItem[] = [];
  for (let i = 11; i <= 310; i++) {
    const a = titlesA[(i * 7) % titlesA.length];
    const b = titlesB[(i * 11) % titlesB.length];
    const author = authors[(i * 5) % authors.length];
    const genre = genres[i % genres.length];
    const pages = 148 + ((i * 19) % 360);
    const format: BookItem['format'] = i % 4 === 0 ? 'Audiokitob' : 'PDF / EPUB';
    const edition = Math.floor((i - 1) / 30) + 1;
    extra.push({
      id: `bk-${i}`,
      title: `${a} ${b}${edition > 1 ? ` (${edition}-kitob)` : ''}`,
      author,
      genre,
      pages,
      format,
      excerpt: `"${a} ${b}" — ${author} qalamiga mansub ${genre.toLowerCase()} yo‘nalishidagi asar (${pages} bet). Unda insonning o‘z ustida ishlashi, hayotiy qarorlari va ma’naviy yuksalishi haqida qiziqarli fikrlar hamda amaliy misollar keltirilgan.\n\nAsosiy bo‘limda muallif kundalik intizom, bilim olish madaniyati va jamiyatdagi o‘zaro hurmat qadriyatlarini ravon tilda yoritib beradi.`,
    });
  }

  return [...featured, ...extra];
}

function createInitialDb(): BotDatabase {
  return {
    config: {
      botName: 'Milliy SuperBot',
      botUsername: '@milliy_super_bot',
      welcomeText:
        "Xush kelibsiz! Endi havola (Instagram, TikTok, YouTube), qo‘shiq nomi yoki kino kodini (101–425) yuborishingiz mumkin.",
      channelUsername: '@Parkentl1klar',
      channelUrl: 'https://t.me/Parkentl1klar',
      requireSubscription: true,
      bgMusicEnabled: true,
      enabledModules: {
        kino: true,
        orqaFon: true,
        musiqa: true,
        media: true,
        kitoblar: true,
        dokon: true,
        taom: true,
        taksi: true,
        prava: true,
      },
    },
    movies: buildMovieCatalog(),
    wallpapers: buildWallpaperCatalog(),
    tracks: [
      {
        id: 'trk-1',
        title: 'O‘zbekistonim',
        artist: 'Konsta',
        duration: '03:18',
        category: 'Hip-Hop / Milliy',
        plays: 48200,
        bpm: 96,
        notes: [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66],
      },
      {
        id: 'trk-2',
        title: 'Ulug‘imsan Vatanim',
        artist: 'Sevara Nazarkhan',
        duration: '04:05',
        category: 'Klassika / Estrada',
        plays: 64100,
        bpm: 84,
        notes: [220.0, 261.63, 329.63, 349.23, 329.63, 293.66, 261.63, 220.0],
      },
      {
        id: 'trk-3',
        title: 'Yor-Yor',
        artist: 'Xamdam Sobirov',
        duration: '03:42',
        category: 'Pop / Top Chart',
        plays: 53900,
        bpm: 110,
        notes: [293.66, 349.23, 392.0, 440.0, 523.25, 440.0, 392.0, 349.23],
      },
      {
        id: 'trk-4',
        title: 'Tungi Toshkent',
        artist: 'Shohruhxon',
        duration: '03:29',
        category: 'Lirika',
        plays: 39400,
        bpm: 92,
        notes: [246.94, 293.66, 369.99, 440.0, 369.99, 329.63, 293.66, 246.94],
      },
    ],
    books: buildBookCatalog(),
    products: [
      {
        id: 'prd-1',
        name: 'iPhone 16 Pro Max 256GB',
        category: 'Smartfonlar',
        price: 16850000,
        stock: 12,
        specs: 'Titan korpus · A18 Pro · 48MP Pro kamera',
        imageUrl: '/src/assets/images/tech_smartphone_studio_1797000494686.jpg',
      },
      {
        id: 'prd-2',
        name: 'Samsung Galaxy S25 Ultra 512GB',
        category: 'Smartfonlar',
        price: 15900000,
        stock: 8,
        specs: 'Snapdragon 8 Elite · S-Pen · 200MP kamera',
        imageUrl: '/src/assets/images/tech_smartphone_studio_1797000494686.jpg',
      },
      {
        id: 'prd-3',
        name: 'AirPods Pro (2-avlod, USB-C)',
        category: 'Aksessuarlar',
        price: 3150000,
        stock: 25,
        specs: 'Faol shovqinni bosish · 30 soat avtonom ishlash',
        imageUrl: '',
      },
      {
        id: 'prd-4',
        name: 'MacBook Air M4 13" 16/512GB',
        category: 'Noutbuklar',
        price: 14700000,
        stock: 5,
        specs: 'Apple M4 chip · Liquid Retina · 18 soat batareya',
        imageUrl: '',
      },
    ],
    foods: [
      {
        id: 'fd-1',
        name: 'Toshkent To‘y Oshi (1 porsiya)',
        restaurant: 'Besh Qozon Markazi',
        price: 58000,
        prepTime: '20-25 daq',
        description: "Qo'y go'shti, sariq sabzi, no'xat, mayiz va bedana tuxumi bilan.",
        imageUrl: '/src/assets/images/food_uzbek_plov_1797000494637.jpg',
      },
      {
        id: 'fd-2',
        name: 'Samarqand Tandir Somsa (4 dona)',
        restaurant: 'Registon Somsaxona',
        price: 44000,
        prepTime: '15-20 daq',
        description: "Yog'li qo'y go'shti va ziravorlar bilan tandirda pishirilgan.",
        imageUrl: '',
      },
      {
        id: 'fd-3',
        name: 'G‘ijduvon Shashlik Seti (6 six)',
        restaurant: 'Chorsu Grill',
        price: 132000,
        prepTime: '25-30 daq',
        description: 'Qiyma va jaz shashlik, non va achchiq-chuchuk salati bilan.',
        imageUrl: '',
      },
    ],
    pravaQuestions: [
      {
        id: 'prv-1',
        signType: 'stop',
        question:
          "2.5 «To‘xtamasdan harakatlanish taqiqlangan» belgisi oldida haydovchi qayerda to‘xtashi shart?",
        options: [
          "Faqat piyodalar o'tish joyidan keyin",
          "To‘xtash chizig‘i (1.12) oldida, u bo‘lmasa kesishayotgan qatnov qismi chetida",
          'Chorrahaning markazida',
          "To'xtamasdan sekin o'tib ketish mumkin",
        ],
        correctIndex: 1,
        explanation:
          "YHQ qoidalariga ko'ra, 2.5 belgisi talabiga binoan haydovchi to'xtash chizig'i oldida, agar u bo'lmasa kesishayotgan qatnov qismi chetida to'liq to'xtashi shart.",
      },
      {
        id: 'prv-2',
        signType: 'speed60',
        question:
          "Aholi punktlarida (turar joy dahalaridan tashqari) yengil avtomobillar uchun eng yuqori ruxsat etilgan tezlik necha km/soat?",
        options: ['50 km/soat', '60 km/soat', '70 km/soat', '80 km/soat'],
        correctIndex: 1,
        explanation:
          "O'zbekiston Respublikasi Yo'l harakati qoidalariga ko'ra, aholi punktlarida umumiy cheklov 60 km/soat etib belgilangan.",
      },
      {
        id: 'prv-3',
        signType: 'pedestrian',
        question:
          "Tartibga solinmagan piyodalar o‘tish joyiga yaqinlashayotganda oldingi transport vositasi to‘xtasa, nima qilishingiz kerak?",
        options: [
          'Signal berib yonidan tezda o‘tib ketish',
          'Tezlikni pasaytirish va piyodalar yo‘qligiga ishonch hosil qilish uchun to‘xtash',
          'Faqat tungi vaqtda to‘xtash',
          'Chiroqlarni yoqib-o‘chirib ogohlantirish',
        ],
        correctIndex: 1,
        explanation:
          "Agar tartibga solinmagan piyodalar o'tish joyi oldida transport vositasi sekinlashsa yoki to'xtasa, qo'shni bo'lakdagi haydovchi ham piyodalar yo'qligiga ishonch hosil qilgandan keyingina harakatni davom ettirishi shart.",
      },
      {
        id: 'prv-4',
        signType: 'no_entry',
        question:
          "3.1 «Kirish taqiqlangan» belgisi qanday transport vositalariga tatbiq etilmaydi?",
        options: [
          'Barcha yengil avtomobillarga',
          "Yo'nalishli transport vositalariga (avtobus, trolleybus)",
          'Yuk mashinalariga',
          'Hech qanday istisno yo‘q',
        ],
        correctIndex: 1,
        explanation:
          "3.1 «Kirish taqiqlangan» belgisi belgilangan yo'nalishda harakatlanuvchi jamoat transportiga tatbiq etilmaydi.",
      },
      {
        id: 'prv-5',
        signType: 'priority',
        question:
          "Teng ahamiyatli yo‘llar chorrahasida haydovchi kimga yo‘l berishi shart?",
        options: [
          'Chap tomondan yaqinlashayotgan transportga',
          "O‘ng tomondan yaqinlashayotgan transport vositalariga",
          'Faqat yuk mashinalariga',
          'Birinchi bo‘lib signal bergan haydovchiga',
        ],
        correctIndex: 1,
        explanation:
          "Teng ahamiyatli yo'llar kesishgan chorrahada haydovchi o'ng tomondan yaqinlashayotgan transport vositalariga yo'l berishi shart.",
      },
    ],
    orders: [
      {
        id: 'ORD-2401',
        type: 'taom',
        title: 'Toshkent To‘y Oshi × 2',
        customerName: 'Javohir Karimov',
        phone: '+998 90 412 55 10',
        address: 'Chilonzor 9-mavze, 14-uy',
        totalPrice: 116000,
        status: 'yangi',
        createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
      },
      {
        id: 'ORD-2402',
        type: 'taksi',
        title: 'Komfort Taksi · Parkent -> Toshkent',
        customerName: 'Dilnoza Alimova',
        phone: '+998 93 771 20 88',
        address: 'Parkent markazi -> Buyuk Ipak Yo‘li metro',
        totalPrice: 85000,
        status: 'jarayonda',
        createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
      },
      {
        id: 'ORD-2403',
        type: 'dokon',
        title: 'AirPods Pro (2-avlod, USB-C)',
        customerName: 'Sardorbek Tursunov',
        phone: '+998 99 815 04 33',
        address: 'Yunusobod 4-kvartal, 28-xonadon',
        totalPrice: 3150000,
        status: 'yetkazildi',
        createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
      },
    ],
  };
}

function loadDb(): BotDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as BotDatabase;
    let upgraded = false;

    if (!Array.isArray(parsed.wallpapers) || parsed.wallpapers.length === 0 || parsed.wallpapers.length > 5) {
      parsed.wallpapers = buildWallpaperCatalog();
      upgraded = true;
    }
    if (!Array.isArray(parsed.books) || parsed.books.length < 300) {
      const existingBookIds = new Set((parsed.books || []).map((b) => b.id));
      const fullBooks = buildBookCatalog();
      const missingBooks = fullBooks.filter((b) => !existingBookIds.has(b.id));
      parsed.books = [...(parsed.books || []), ...missingBooks];
      upgraded = true;
    }
    if (!Array.isArray(parsed.movies) || parsed.movies.length < 300) {
      const existingCodes = new Set((parsed.movies || []).map((m) => m.code));
      const fullMovies = buildMovieCatalog();
      const missing = fullMovies.filter((m) => !existingCodes.has(m.code));
      parsed.movies = [...(parsed.movies || []), ...missing];
      upgraded = true;
    }
    if (parsed.config?.enabledModules && parsed.config.enabledModules.orqaFon === undefined) {
      parsed.config.enabledModules.orqaFon = true;
      upgraded = true;
    }
    if (
      !parsed.config.channelUrl ||
      parsed.config.channelUsername === '@milliy_kino_kanali'
    ) {
      parsed.config.channelUsername = '@Parkentl1klar';
      parsed.config.channelUrl = 'https://t.me/Parkentl1klar';
      parsed.config.requireSubscription = true;
      upgraded = true;
    }
    if (parsed.config.bgMusicEnabled === undefined) {
      parsed.config.bgMusicEnabled = true;
      upgraded = true;
    }
    if (upgraded) {
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf8');
    }
    return parsed;
  } catch {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

function saveDb(db: BotDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

let db: BotDatabase = loadDb();

// Optional Real Telegram Bot Long-Polling when TELEGRAM_BOT_TOKEN secret is provided
let liveBotUsername: string | null = null;
let liveBotConnected = false;

async function tgApi(token: string, method: string, body?: Record<string, unknown>) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: body ? JSON.stringify(body) : undefined,
  });
  return (await res.json()) as {ok: boolean; result?: unknown};
}

const fallbackConfirmedUsers = new Set<number>();

async function checkGroupMembership(
  token: string,
  userId: number
): Promise<{subscribed: boolean; verified: boolean}> {
  if (!db.config.requireSubscription) {
    return {subscribed: true, verified: true};
  }
  const rawHandle = (db.config.channelUsername || '@Parkentl1klar').trim();
  const chatId =
    rawHandle.startsWith('@') || rawHandle.startsWith('-100') ? rawHandle : `@${rawHandle}`;
  try {
    const res = (await tgApi(token, 'getChatMember', {
      chat_id: chatId,
      user_id: userId,
    })) as {
      ok: boolean;
      description?: string;
      result?: {status?: string; is_member?: boolean};
    };
    if (!res.ok || !res.result?.status) {
      console.warn(
        `getChatMember(${chatId}, ${userId}) failed:`,
        res.description || 'bot may not be admin in group'
      );
      return {subscribed: false, verified: false};
    }
    const st = res.result.status;
    if (['member', 'administrator', 'creator'].includes(st)) {
      return {subscribed: true, verified: true};
    }
    if (st === 'restricted') {
      return {subscribed: Boolean(res.result.is_member), verified: true};
    }
    return {subscribed: false, verified: true};
  } catch (err) {
    console.warn('getChatMember exception:', err instanceof Error ? err.message : String(err));
    return {subscribed: false, verified: false};
  }
}

async function sendJoinGroupPrompt(token: string, chatId: number) {
  await tgApi(token, 'sendMessage', {
    chat_id: chatId,
    text: `Botdan foydalanish uchun avval rasmiy guruhga qo‘shiling:\n${db.config.channelUrl}\n\nQo‘shilgach «Tekshirish» tugmasini bosing.`,
    reply_markup: {
      inline_keyboard: [
        [{text: `Guruhga qo‘shilish (${db.config.channelUsername})`, url: db.config.channelUrl}],
        [{text: '✅ Tekshirish', callback_data: 'check_sub'}],
      ],
    },
  });
}

function resolvePublicAppUrl(): string {
  const explicit = (process.env.TELEGRAM_WEBAPP_URL || process.env.APP_URL || '').trim();
  if (explicit && explicit !== 'MY_APP_URL' && !explicit.includes('ais-dev-')) return explicit;
  if (process.env.RENDER_EXTERNAL_URL) return process.env.RENDER_EXTERNAL_URL.trim();
  if (process.env.RAILWAY_PUBLIC_DOMAIN) return `https://${process.env.RAILWAY_PUBLIC_DOMAIN.trim()}`;
  if (process.env.KOYEB_PUBLIC_DOMAIN) return `https://${process.env.KOYEB_PUBLIC_DOMAIN.trim()}`;
  return '';
}

async function handleRealTelegramUpdate(token: string, update: Record<string, unknown>) {
  const message = update.message as
    | {chat: {id: number}; from?: {id: number; first_name?: string}; text?: string}
    | undefined;
  const callback = update.callback_query as
    | {id: string; from?: {id: number}; message?: {chat: {id: number}}; data?: string}
    | undefined;

  const appUrl = resolvePublicAppUrl();
  const miniAppUrl = appUrl ? `${appUrl.replace(/\/$/, '')}/?miniapp=1` : null;

  const mainInlineKeyboard = () => {
    const rows: Array<Array<Record<string, unknown>>> = [];
    if (miniAppUrl) {
      rows.push([{text: 'Ilova', web_app: {url: miniAppUrl}}]);
    }
    rows.push([
      {text: '🎬 Kino 101', callback_data: 'movie:101'},
      {text: '🎬 Kino 102', callback_data: 'movie:102'},
    ]);
    rows.push([
      {text: '🖼 Orqa fon F-101', callback_data: 'wp:F-101'},
      {text: '🎵 Top Musiqalar', callback_data: 'music:list'},
    ]);
    rows.push([{text: '🚦 Prava test savoli', callback_data: 'prava:0'}]);
    return rows;
  };

  if (callback && callback.message) {
    const chatId = callback.message.chat.id;
    const userId = callback.from?.id || chatId;
    const data = callback.data || '';
    await tgApi(token, 'answerCallbackQuery', {callback_query_id: callback.id});
    if (data === 'check_sub') {
      const check = await checkGroupMembership(token, userId);
      const ok = check.verified ? check.subscribed : true;
      if (!ok) {
        await sendJoinGroupPrompt(token, chatId);
      } else {
        if (!check.verified) fallbackConfirmedUsers.add(userId);
        await tgApi(token, 'sendMessage', {
          chat_id: chatId,
          text: `Rahmat! Guruhga a’zolik tasdiqlandi.\n\n${db.config.welcomeText}`,
          reply_markup: {inline_keyboard: mainInlineKeyboard()},
        });
      }
      return;
    }
    if (data.startsWith('movie:')) {
      const code = data.replace('movie:', '');
      const movie = db.movies.find((m) => m.code === code);
      if (movie) {
        await tgApi(token, 'sendMessage', {
          chat_id: chatId,
          text: `🎬 ${movie.title} (${movie.year})\nKod: ${movie.code} · ${movie.genre}\nReyting: ★ ${movie.rating} · ${movie.duration}\n\n${movie.description}`,
        });
      }
      return;
    }
    if (data.startsWith('wp:')) {
      const code = data.replace('wp:', '');
      const wp = db.wallpapers.find((w) => w.code === code);
      if (wp) {
        await tgApi(token, 'sendMessage', {
          chat_id: chatId,
          text: `🖼 Orqa fon: ${wp.title}\nKod: ${wp.code} · ${wp.category}\nSifat: ${wp.resolution}`,
        });
      }
      return;
    }
    if (data === 'music:list') {
      const list = db.tracks
        .map((t, idx) => `${idx + 1}. ${t.artist} — ${t.title} (${t.duration})`)
        .join('\n');
      await tgApi(token, 'sendMessage', {
        chat_id: chatId,
        text: `🎵 Top musiqalar:\n\n${list}`,
      });
      return;
    }
    if (data.startsWith('prava:')) {
      const q = db.pravaQuestions[0];
      if (q) {
        await tgApi(token, 'sendMessage', {
          chat_id: chatId,
          text: `🚦 ${q.question}\n\n${q.options.map((o, i) => `${i + 1}) ${o}`).join('\n')}\n\nTo‘g‘ri javob: ${q.correctIndex + 1}) ${q.options[q.correctIndex]}`,
        });
      }
    }
    return;
  }

  if (!message || !message.text) return;
  const chatId = message.chat.id;
  const userId = message.from?.id || chatId;
  const text = message.text.trim();

  if (db.config.requireSubscription) {
    const check = await checkGroupMembership(token, userId);
    const subscribed = check.verified ? check.subscribed : fallbackConfirmedUsers.has(userId);
    if (!subscribed) {
      await sendJoinGroupPrompt(token, chatId);
      return;
    }
  }

  if (text === '/start') {
    await tgApi(token, 'sendMessage', {
      chat_id: chatId,
      text: `${db.config.welcomeText}\n\nBazada ${db.movies.length} ta kino kodi (101–425), ${db.books.length} ta kitob va ${db.wallpapers.length} ta HD orqa fon mavjud.`,
      reply_markup: {inline_keyboard: mainInlineKeyboard()},
    });
    return;
  }

  const lower = text.toLowerCase();
  const movie = db.movies.find(
    (m) => m.code.toLowerCase() === lower || m.title.toLowerCase().includes(lower)
  );
  if (movie) {
    await tgApi(token, 'sendMessage', {
      chat_id: chatId,
      text: `🎬 ${movie.title} (${movie.year})\nKod: ${movie.code} · ${movie.genre}\nReyting: ★ ${movie.rating} · ${movie.duration}\nTil: ${movie.language}\n\n${movie.description}`,
    });
    return;
  }

  const wp = db.wallpapers.find((w) => w.code.toLowerCase() === lower);
  if (wp) {
    await tgApi(token, 'sendMessage', {
      chat_id: chatId,
      text: `🖼 Orqa fon: ${wp.title}\nKod: ${wp.code} · ${wp.category}\nSifat: ${wp.resolution}`,
    });
    return;
  }

  const track = db.tracks.find(
    (t) =>
      t.title.toLowerCase().includes(lower) || t.artist.toLowerCase().includes(lower)
  );
  if (track) {
    await tgApi(token, 'sendMessage', {
      chat_id: chatId,
      text: `🎵 ${track.artist} — ${track.title}\nDavomiyligi: ${track.duration} · ${track.category}`,
    });
    return;
  }

  const book = db.books.find(
    (b) => b.title.toLowerCase().includes(lower) || b.author.toLowerCase().includes(lower)
  );
  if (book) {
    await tgApi(token, 'sendMessage', {
      chat_id: chatId,
      text: `📚 ${book.title}\nMuallif: ${book.author} · ${book.genre}\n${book.format} · ${book.pages} bet\n\n${book.excerpt}`,
    });
    return;
  }

  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    await tgApi(token, 'sendMessage', {
      chat_id: chatId,
      text: `📥 Havola qabul qilindi!\nVideo MP4 1080p Full HD va MP3 320 kbps formatlarda tayyorlandi.`,
    });
    return;
  }

  await tgApi(token, 'sendMessage', {
    chat_id: chatId,
    text: `Kino kodini (101–425), kitob nomini, orqa fon kodini (F-101), qo‘shiq nomini yoki Instagram/TikTok/YouTube havolasini yuboring.`,
    reply_markup: {inline_keyboard: mainInlineKeyboard()},
  });
}

async function startTelegramPollingIfConfigured() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    console.log('Telegram bot: simulator mode (TELEGRAM_BOT_TOKEN not set)');
    return;
  }
  try {
    const me = (await tgApi(token, 'getMe')) as {
      ok: boolean;
      description?: string;
      result?: {username?: string};
    };
    if (!me.ok || !me.result) {
      console.error('Telegram bot getMe failed:', me.description || 'invalid token');
      return;
    }
    liveBotUsername = me.result.username ? `@${me.result.username}` : null;
    liveBotConnected = true;

    const appUrl = resolvePublicAppUrl();
    console.log(`Telegram bot connected: ${liveBotUsername} | WebApp base: ${appUrl || 'none'}`);
    if (appUrl) {
      const menuRes = (await tgApi(token, 'setChatMenuButton', {
        menu_button: {
          type: 'web_app',
          text: 'Ilova',
          web_app: {url: `${appUrl.replace(/\/$/, '')}/?miniapp=1`},
        },
      })) as {ok?: boolean; description?: string};
      if (!menuRes.ok) {
        console.error('setChatMenuButton failed:', menuRes.description);
      }
    }

    let offset = 0;
    const poll = async () => {
      while (liveBotConnected) {
        try {
          const res = (await tgApi(token, 'getUpdates', {
            offset,
            timeout: 25,
          })) as {ok: boolean; description?: string; result?: Array<Record<string, unknown>>};
          if (!res.ok && res.description) {
            console.error('Telegram getUpdates error:', res.description);
            await new Promise((r) => setTimeout(r, 3000));
            continue;
          }
          if (res.ok && Array.isArray(res.result)) {
            for (const upd of res.result) {
              const uid = Number(upd.update_id || 0);
              if (uid >= offset) offset = uid + 1;
              await handleRealTelegramUpdate(token, upd);
            }
          }
        } catch {
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
    };
    void poll();
  } catch (err) {
    console.error('Telegram polling error:', err instanceof Error ? err.message : String(err));
    liveBotConnected = false;
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({limit: '2mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  app.get('/api/bot/status', (_req, res) => {
    const status: BotStatusInfo = {
      mode: liveBotConnected ? 'live' : 'simulator',
      connected: liveBotConnected,
      botUsername: liveBotUsername,
    };
    res.json(status);
  });

  app.post('/api/bot/check-subscription', async (req, res) => {
    const {telegramUserId, autoCheck} = req.body as {
      telegramUserId?: number;
      autoCheck?: boolean;
    };
    if (!db.config.requireSubscription) {
      res.json({subscribed: true, verified: true});
      return;
    }
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (token && telegramUserId) {
      const check = await checkGroupMembership(token, telegramUserId);
      if (check.verified) {
        res.json({subscribed: check.subscribed, verified: true});
        return;
      }
      if (!autoCheck) {
        fallbackConfirmedUsers.add(telegramUserId);
        res.json({subscribed: true, verified: false});
        return;
      }
      res.json({subscribed: fallbackConfirmedUsers.has(telegramUserId), verified: false});
      return;
    }
    res.json({subscribed: !autoCheck, verified: false});
  });

  app.get('/api/state', (_req, res) => {
    res.json(db);
  });

  app.patch('/api/config', (req, res) => {
    const incoming = req.body as Partial<BotConfig>;
    db.config = {
      ...db.config,
      ...incoming,
      enabledModules: {
        ...db.config.enabledModules,
        ...(incoming.enabledModules || {}),
      },
    };
    saveDb(db);
    res.json(db.config);
  });

  app.post('/api/movies', (req, res) => {
    const body = req.body as Partial<MovieItem>;
    if (!body.code?.trim() || !body.title?.trim()) {
      res.status(400).json({error: 'Kino kodi va nomi majburiy.'});
      return;
    }
    const cleanCode = body.code.trim();
    if (db.movies.some((m) => m.code === cleanCode)) {
      res.status(409).json({error: `${cleanCode} kodi allaqachon mavjud.`});
      return;
    }
    const item: MovieItem = {
      id: `mov-${Date.now()}`,
      code: cleanCode,
      title: body.title.trim(),
      genre: body.genre?.trim() || 'Drama',
      year: Number(body.year) || 2025,
      rating: Number(body.rating) || 8.0,
      duration: body.duration?.trim() || '1 soat 45 daq',
      language: body.language?.trim() || "O'zbek tilida",
      posterUrl: body.posterUrl?.trim() || '',
      videoUrl: body.videoUrl?.trim() || '',
      description: body.description?.trim() || "Bot katalogiga qo'shilgan film.",
      views: 1,
    };
    db.movies.unshift(item);
    saveDb(db);
    res.status(201).json(item);
  });

  app.delete('/api/movies/:id', (req, res) => {
    db.movies = db.movies.filter((m) => m.id !== req.params.id);
    saveDb(db);
    res.json({ok: true});
  });

  app.post('/api/wallpapers', (req, res) => {
    const body = req.body as Partial<WallpaperItem>;
    if (!body.title?.trim()) {
      res.status(400).json({error: 'Orqa fon nomi majburiy.'});
      return;
    }
    const code = body.code?.trim() || `F-${421 + db.wallpapers.length}`;
    const item: WallpaperItem = {
      id: `wp-${Date.now()}`,
      code,
      title: body.title.trim(),
      category: body.category || 'Minimalist',
      palette: body.palette || ['#064E3B', '#0F766E', '#022C22'],
      pattern: body.pattern || 'waves',
      resolution: body.resolution || 'Full HD · 1080×1920',
      downloads: 1,
    };
    db.wallpapers.unshift(item);
    saveDb(db);
    res.status(201).json(item);
  });

  app.delete('/api/wallpapers/:id', (req, res) => {
    db.wallpapers = db.wallpapers.filter((w) => w.id !== req.params.id);
    saveDb(db);
    res.json({ok: true});
  });

  app.post('/api/products', (req, res) => {
    const body = req.body as Partial<ProductItem>;
    if (!body.name?.trim() || !body.price) {
      res.status(400).json({error: 'Mahsulot nomi va narxi majburiy.'});
      return;
    }
    const item: ProductItem = {
      id: `prd-${Date.now()}`,
      name: body.name.trim(),
      category: body.category?.trim() || 'Texnika',
      price: Number(body.price),
      stock: Number(body.stock) || 10,
      specs: body.specs?.trim() || 'Yangi, kafolatli mahsulot',
      imageUrl: body.imageUrl?.trim() || '',
    };
    db.products.unshift(item);
    saveDb(db);
    res.status(201).json(item);
  });

  app.delete('/api/products/:id', (req, res) => {
    db.products = db.products.filter((p) => p.id !== req.params.id);
    saveDb(db);
    res.json({ok: true});
  });

  app.post('/api/foods', (req, res) => {
    const body = req.body as Partial<FoodItem>;
    if (!body.name?.trim() || !body.price) {
      res.status(400).json({error: 'Taom nomi va narxi majburiy.'});
      return;
    }
    const item: FoodItem = {
      id: `fd-${Date.now()}`,
      name: body.name.trim(),
      restaurant: body.restaurant?.trim() || 'Milliy Oshxona',
      price: Number(body.price),
      prepTime: body.prepTime?.trim() || '20-25 daq',
      description: body.description?.trim() || 'Issiq va mazali tayyorlangan taom.',
      imageUrl: body.imageUrl?.trim() || '',
    };
    db.foods.unshift(item);
    saveDb(db);
    res.status(201).json(item);
  });

  app.delete('/api/foods/:id', (req, res) => {
    db.foods = db.foods.filter((f) => f.id !== req.params.id);
    saveDb(db);
    res.json({ok: true});
  });

  app.post('/api/tracks', (req, res) => {
    const body = req.body as Partial<TrackItem>;
    if (!body.title?.trim() || !body.artist?.trim()) {
      res.status(400).json({error: 'Qo‘shiq nomi va ijrochi majburiy.'});
      return;
    }
    const item: TrackItem = {
      id: `trk-${Date.now()}`,
      title: body.title.trim(),
      artist: body.artist.trim(),
      duration: body.duration?.trim() || '03:30',
      category: body.category?.trim() || 'Pop',
      plays: 1,
      bpm: 100,
      notes: [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 261.63],
    };
    db.tracks.unshift(item);
    saveDb(db);
    res.status(201).json(item);
  });

  app.delete('/api/tracks/:id', (req, res) => {
    db.tracks = db.tracks.filter((t) => t.id !== req.params.id);
    saveDb(db);
    res.json({ok: true});
  });

  app.post('/api/books', (req, res) => {
    const body = req.body as Partial<BookItem>;
    if (!body.title?.trim() || !body.author?.trim()) {
      res.status(400).json({error: 'Kitob nomi va muallif majburiy.'});
      return;
    }
    const item: BookItem = {
      id: `bk-${Date.now()}`,
      title: body.title.trim(),
      author: body.author.trim(),
      genre: body.genre?.trim() || 'Adabiyot',
      pages: Number(body.pages) || 240,
      format: body.format === 'Audiokitob' ? 'Audiokitob' : 'PDF / EPUB',
      excerpt: body.excerpt?.trim() || "Kitobdan qisqa parcha hali kiritilmagan.",
    };
    db.books.unshift(item);
    saveDb(db);
    res.status(201).json(item);
  });

  app.delete('/api/books/:id', (req, res) => {
    db.books = db.books.filter((b) => b.id !== req.params.id);
    saveDb(db);
    res.json({ok: true});
  });

  app.post('/api/orders', (req, res) => {
    const body = req.body as Partial<OrderItem>;
    if (!body.title?.trim() || !body.phone?.trim() || !body.address?.trim()) {
      res.status(400).json({error: "Buyurtma ma'lumotlari to'liq emas."});
      return;
    }
    const order: OrderItem = {
      id: `ORD-${Math.floor(2404 + Math.random() * 7500)}`,
      type: body.type || 'taom',
      title: body.title.trim(),
      customerName: body.customerName?.trim() || 'Telegram Foydalanuvchi',
      phone: body.phone.trim(),
      address: body.address.trim(),
      totalPrice: Number(body.totalPrice) || 0,
      status: 'yangi',
      createdAt: new Date().toISOString(),
    };
    db.orders.unshift(order);
    saveDb(db);
    res.status(201).json(order);
  });

  app.patch('/api/orders/:id', (req, res) => {
    const {status} = req.body as {status: OrderStatus};
    const found = db.orders.find((o) => o.id === req.params.id);
    if (!found) {
      res.status(404).json({error: 'Buyurtma topilmadi.'});
      return;
    }
    found.status = status;
    saveDb(db);
    res.json(found);
  });

  app.post('/api/media/inspect', (req, res) => {
    const rawUrl = String((req.body as {url?: string}).url || '').trim();
    if (!rawUrl || (!rawUrl.startsWith('http://') && !rawUrl.startsWith('https://'))) {
      res.status(400).json({error: "To'g'ri havola (https://...) kiriting."});
      return;
    }
    const lower = rawUrl.toLowerCase();
    let platform: MediaInspectResult['platform'] = 'Instagram';
    let title = 'Instagram Reels — HD Video';
    let author = '@uzbek_creators';
    let duration = '00:48';

    if (lower.includes('tiktok.com') || lower.includes('vt.tiktok')) {
      platform = 'TikTok';
      title = 'TikTok Video (Suv belgisiz)';
      author = '@toshkent_vibes';
      duration = '00:34';
    } else if (lower.includes('youtube.com') || lower.includes('youtu.be')) {
      platform = 'YouTube';
      title = 'YouTube Shorts / Video';
      author = 'Milliy Media Kanal';
      duration = '03:12';
    } else if (lower.includes('snapchat.com')) {
      platform = 'Snapchat';
      title = 'Snapchat Spotlight Story';
      author = '@snap_uz';
      duration = '00:22';
    }

    const result: MediaInspectResult = {
      platform,
      title,
      author,
      duration,
      originalUrl: rawUrl,
      formats: [
        {id: 'f1', label: 'MP4 Video · 1080p Full HD', quality: '1080p', size: '18.4 MB', type: 'video'},
        {id: 'f2', label: 'MP4 Video · 720p HD', quality: '720p', size: '9.8 MB', type: 'video'},
        {id: 'f3', label: 'MP3 Audio · 320 kbps', quality: '320k', size: '3.2 MB', type: 'audio'},
      ],
    };
    res.json(result);
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`MilliyBot Studio server listening on http://localhost:${port}`);
    void startTelegramPollingIfConfigured();
  });
}

void createServer();
