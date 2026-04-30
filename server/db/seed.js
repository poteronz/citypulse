const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const db = require("./index"); // uses index.js which creates tables

const run = (sql, params = []) =>
  new Promise((res, rej) =>
    db.run(sql, params, function (err) {
      if (err) rej(err);
      else res({ lastID: this.lastID });
    })
  );

const today = new Date();
const dateOffset = (days) => {
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};

const events = [
  {
    title: "Джаз в темноте: Трио Бутмана",
    category: "Концерты",
    description: "Уникальный формат: джазовый концерт в полной темноте. Трио Игоря Бутмана представит программу из классических стандартов и авторских композиций. Зал погрузится в абсолютную темноту на 60 минут — останется только музыка и ваши эмоции. Вход для лиц старше 12 лет.",
    short_desc: "Джаз, которого вы никогда не видели — буквально",
    date: dateOffset(2), time: "20:00", end_time: "22:00",
    venue: "Клуб Козлова", address: "ул. Маросейка, 9, Москва",
    price: 2500, price_max: 5000, total_tickets: 120, tickets_sold: 87,
    tags: '["джаз","живая музыка","камерный","вечер"]',
    organizer: "Jazz Club Moscow", rating: 4.8, reviews_count: 24, featured: 1,
  },
  {
    title: "Выставка «Код Вселенной» — цифровое искусство",
    category: "Выставки",
    description: "Иммерсивная выставка на стыке науки и искусства. 12 залов с интерактивными инсталляциями: генеративное искусство, нейросетевая живопись, звуковые ландшафты космоса. Каждый посетитель получает браслет, который влияет на визуализацию в залах — выставка реагирует на вас. Среднее время прохождения: 90 минут.",
    short_desc: "12 залов интерактивного цифрового искусства",
    date: dateOffset(1), time: "10:00", end_time: "21:00",
    venue: "ЦСИ Винзавод", address: "4-й Сыромятнический пер., 1/8с6",
    price: 1200, price_max: 1800, total_tickets: 300, tickets_sold: 210,
    tags: '["искусство","технологии","иммерсивный","интерактив"]',
    organizer: "Digital Art Foundation", rating: 4.9, reviews_count: 56, featured: 1,
  },
  {
    title: "Лекция: Как AI меняет креативные профессии",
    category: "Лекции",
    description: "Спикер — Андрей Себрант, директор по маркетингу Яндекса. Обсудим: какие профессии AI уже заменил, какие усилил, и почему дизайнеры и копирайтеры не останутся без работы (но изменятся). Формат: 60 минут лекция + 30 минут Q&A. После — нетворкинг с кофе.",
    short_desc: "Андрей Себрант о будущем креативных профессий",
    date: dateOffset(3), time: "19:00", end_time: "21:30",
    venue: "Точка кипения", address: "ул. Мясницкая, 13с18",
    price: 0, total_tickets: 200, tickets_sold: 178,
    tags: '["AI","технологии","лекция","бесплатно","нетворкинг"]',
    organizer: "Яндекс", rating: 4.7, reviews_count: 31, featured: 1,
  },
  {
    title: "Фестиваль уличной еды Street Food Weekend",
    category: "Фестивали",
    description: "Главный гастрофестиваль лета! 40 ресторанов и стритфуд-точек, 3 музыкальных сцены, маркет локальных брендов, зона для детей. Специальный гость — шеф-повар White Rabbit Владимир Мухин с мастер-классом по ферментации. Вход свободный, еда за отдельную плату.",
    short_desc: "40 ресторанов, 3 сцены, шеф White Rabbit",
    date: dateOffset(5), time: "12:00", end_time: "23:00",
    venue: "Парк Горького", address: "ул. Крымский Вал, 9",
    price: 0, total_tickets: 5000, tickets_sold: 0,
    tags: '["еда","фестиваль","музыка","на улице","бесплатно","семейный"]',
    organizer: "Moscow Food Fest", rating: 4.5, reviews_count: 89, featured: 1,
  },
  {
    title: "Спектакль «Три сестры» — новое прочтение",
    category: "Концерты",
    description: "Режиссёр Тимофей Кулябин перенёс действие в современный мегаполис. Три сестры — три айтишницы, мечтающие переехать из Новосибирска в Москву. Язык жестов, проекции на стенах, живая электроника. Продолжительность: 2 часа 40 минут с антрактом.",
    short_desc: "Чехов в цифровую эпоху. Без слов.",
    date: dateOffset(4), time: "19:30", end_time: "22:10",
    venue: "Театр Наций", address: "Петровский пер., 3",
    price: 3000, price_max: 8000, total_tickets: 450, tickets_sold: 412,
    tags: '["театр","современный","премьера","Чехов"]',
    organizer: "Театр Наций", rating: 4.6, reviews_count: 18, featured: 0,
  },
  {
    title: "Кинопоказ: «Анора» — оскароносный фильм",
    category: "Выставки",
    description: "Специальный показ фильма Шона Бэйкера «Анора» с обсуждением после сеанса. Ведущий — кинокритик Антон Долин. Фильм рассказывает о секс-работнице из Нью-Йорка и сыне русского олигарха. Оскар за лучший фильм 2025.",
    short_desc: "Обсуждение с Антоном Долиным",
    date: dateOffset(6), time: "18:30", end_time: "22:00",
    venue: "Кинотеатр «Художественный»", address: "Арбатская пл., 14",
    price: 800, total_tickets: 350, tickets_sold: 290,
    tags: '["кино","обсуждение","Оскар","культура"]',
    organizer: "Москино", rating: 4.4, reviews_count: 12, featured: 0,
  },
  {
    title: "Забег «Ночная Москва» — 10 км по набережным",
    category: "Фестивали",
    description: "Ночной забег по самым красивым набережным Москвы: старт у Красного Октября, финиш у Парка Горького. Трасса подсвечена, медали всем финишировавшим, фото-зоны, горячее какао после финиша. Регистрация обязательна. Старт в 22:00.",
    short_desc: "10 км по подсвеченным набережным",
    date: dateOffset(8), time: "22:00", end_time: "01:00",
    venue: "Красный Октябрь", address: "Берсеневская наб., 6",
    price: 1500, total_tickets: 2000, tickets_sold: 1650,
    tags: '["спорт","бег","ночной","на улице"]',
    organizer: "Moscow Run Club", rating: 4.3, reviews_count: 44, featured: 0,
  },
  {
    title: "Мастер-класс по керамике: чашка за 2 часа",
    category: "Лекции",
    description: "Сделаете свою первую чашку от начала до конца: замес глины, работа на гончарном круге, формовка, декор. Все материалы включены. Чашку заберёте через неделю после обжига. Максимум 12 человек в группе — внимание мастера каждому.",
    short_desc: "Гончарный круг, глина, ваша чашка за 2 часа",
    date: dateOffset(3), time: "14:00", end_time: "16:00",
    venue: "Мастерская «Глина»", address: "ул. Покровка, 27с1",
    price: 3500, total_tickets: 12, tickets_sold: 9,
    tags: '["мастер-класс","керамика","творчество","камерный"]',
    organizer: "Мастерская Глина", rating: 4.9, reviews_count: 67, featured: 0,
  },
  {
    title: "Stand-up: Открытый микрофон в баре",
    category: "Концерты",
    description: "Еженедельный открытый микрофон: 8 начинающих комиков по 7 минут + хедлайнер. Атмосферный бар, крафтовое пиво, можно с друзьями. Вход — 500₽ + депозит в баре. Возрастное ограничение: 18+.",
    short_desc: "8 комиков, крафт, атмосферный бар",
    date: dateOffset(1), time: "21:00", end_time: "23:30",
    venue: "Бар «Стендап»", address: "Столешников пер., 11",
    price: 500, total_tickets: 80, tickets_sold: 62,
    tags: '["юмор","stand-up","бар","вечер","18+"]',
    organizer: "StandUp Club", rating: 4.2, reviews_count: 33, featured: 0,
  },
  {
    title: "Маркет «Ламбада» — дизайнерские вещи и винтаж",
    category: "Фестивали",
    description: "Крупнейший маркет локальных дизайнеров: одежда, аксессуары, керамика, принты, косметика. 150 брендов, DJ-сет, фудкорт, лекции о sustainable fashion. Вход свободный. Работает в субботу и воскресенье.",
    short_desc: "150 локальных брендов + DJ + лекции",
    date: dateOffset(6), time: "11:00", end_time: "20:00",
    venue: "Хлебозавод", address: "ул. Новодмитровская, 1",
    price: 0, total_tickets: 3000, tickets_sold: 0,
    tags: '["маркет","дизайн","мода","бесплатно","шоппинг"]',
    organizer: "Lambada Market", rating: 4.6, reviews_count: 120, featured: 1,
  },
  {
    title: "Экскурсия: Тайны московского метро",
    category: "Лекции",
    description: "Пешая экскурсия по 5 самым красивым станциям московского метро: история, архитектура, мозаики, секреты строительства. Гид — историк-урбанист Павел Гнилорыбов. Продолжительность: 2.5 часа. Сбор у станции «Площадь Революции».",
    short_desc: "5 станций, секреты архитектуры, 2.5 часа",
    date: dateOffset(7), time: "11:00", end_time: "13:30",
    venue: "Станция «Площадь Революции»", address: "Площадь Революции, Москва",
    price: 900, total_tickets: 25, tickets_sold: 22,
    tags: '["экскурсия","история","архитектура","метро","Москва"]',
    organizer: "Москва глазами инженера", rating: 4.8, reviews_count: 95, featured: 0,
  },
  {
    title: "Электронная музыка: Afterlife Moscow",
    category: "Концерты",
    description: "Лейбл Afterlife (Tale Of Us) впервые в Москве. Лайн-ап: Tale Of Us, Anyma (live), Recondite, Coeus. Два танцпола, визуальное шоу от Мэтью Сиснероса. Начало в 23:00, окончание в 06:00. Dress code: black preferred. 18+.",
    short_desc: "Tale Of Us, Anyma live, два танцпола до утра",
    date: dateOffset(9), time: "23:00", end_time: "06:00",
    venue: "Mutabor", address: "ул. Нижняя Сыромятническая, 5/7",
    price: 4000, price_max: 8000, total_tickets: 2500, tickets_sold: 2100,
    tags: '["электроника","клуб","ночной","18+","танцы"]',
    organizer: "Afterlife Records", rating: 4.7, reviews_count: 15, featured: 1,
  },
  {
    title: "Yoga на крыше: рассветная практика",
    category: "Фестивали",
    description: "Практика хатха-йоги на крыше с видом на Москву-реку. Встречаем рассвет в асанах. Коврики и чай предоставляются. Уровень: для начинающих и продолжающих. Ведущий — сертифицированный инструктор (500h YTT).",
    short_desc: "Йога на рассвете с видом на Москву-реку",
    date: dateOffset(2), time: "05:30", end_time: "07:00",
    venue: "Крыша ARTPLAY", address: "ул. Нижняя Сыромятническая, 10",
    price: 1200, total_tickets: 30, tickets_sold: 28,
    tags: '["йога","утро","спорт","на улице","камерный"]',
    organizer: "Rooftop Yoga Moscow", rating: 4.9, reviews_count: 41, featured: 0,
  },
  {
    title: "Кинопоказ под открытым небом: Inception",
    category: "Выставки",
    description: "Культовый фильм Кристофера Нолана на большом экране под звёздами. Пледы и подушки предоставляются. Попкорн и напитки в баре. Начало после заката. В случае дождя — перенос на следующий день.",
    short_desc: "Нолан, звёзды, пледы, попкорн",
    date: dateOffset(4), time: "21:30", end_time: "00:00",
    venue: "Парк Музеон", address: "ул. Крымский Вал, 2",
    price: 600, total_tickets: 200, tickets_sold: 165,
    tags: '["кино","вечер","на улице","романтика"]',
    organizer: "Пионер Cinema", rating: 4.3, reviews_count: 27, featured: 0,
  },
  {
    title: "Воркшоп: Создай свой бренд за 1 день",
    category: "Лекции",
    description: "Интенсив для предпринимателей: от идеи до логотипа за 8 часов. Нейминг, позиционирование, визуальная айдентика, Figma-макет. Обед включён. Максимум 15 участников — персональный фидбек каждому.",
    short_desc: "От нейминга до Figma за 8 часов",
    date: dateOffset(7), time: "10:00", end_time: "18:00",
    venue: "Коворкинг SOK", address: "Берсеневская наб., 8с1",
    price: 8000, total_tickets: 15, tickets_sold: 11,
    tags: '["бизнес","дизайн","воркшоп","интенсив"]',
    organizer: "BrandLab", rating: 4.7, reviews_count: 19, featured: 0,
  },
  {
    title: "Фестиваль крафтового пива Craft Fest",
    category: "Фестивали",
    description: "30 пивоварен со всей России. 150+ сортов крафтового пива. Живая музыка, фудтраки, пивная викторина, дегустации с пивоварами. 18+. Вход — стартовый пак (бокал + 3 жетона).",
    short_desc: "150 сортов крафта, 30 пивоварен, живая музыка",
    date: dateOffset(6), time: "14:00", end_time: "23:00",
    venue: "Дизайн-завод Flacon", address: "ул. Б. Новодмитровская, 36",
    price: 900, total_tickets: 1500, tickets_sold: 980,
    tags: '["пиво","фестиваль","еда","музыка","18+"]',
    organizer: "Craft Russia", rating: 4.4, reviews_count: 73, featured: 1,
  },
  {
    title: "Мастер-класс: Фуд-фотография на телефон",
    category: "Лекции",
    description: "Научитесь снимать еду так, чтобы собирать лайки. Разберём свет, композицию, обработку в Lightroom Mobile. Практика на реальных блюдах (предоставляются). Подходит для начинающих.",
    short_desc: "Свет, композиция, Lightroom — на реальных блюдах",
    date: dateOffset(5), time: "12:00", end_time: "15:00",
    venue: "Студия Moments", address: "Покровский бульвар, 8с1",
    price: 2500, total_tickets: 20, tickets_sold: 17,
    tags: '["фотография","мастер-класс","еда","творчество"]',
    organizer: "Food Photo School", rating: 4.6, reviews_count: 38, featured: 0,
  },
  {
    title: "Квартирник: авторские песни у камина",
    category: "Концерты",
    description: "Камерный концерт в формате квартирника. 3 автора-исполнителя, акустические гитары, свечи, вино. Максимум 25 гостей. Атмосфера домашнего тепла и живой музыки.",
    short_desc: "3 автора, акустика, свечи, 25 гостей",
    date: dateOffset(3), time: "20:00", end_time: "23:00",
    venue: "Арт-пространство «Тепло»", address: "Старосадский пер., 10",
    price: 1500, total_tickets: 25, tickets_sold: 23,
    tags: '["живая музыка","камерный","акустика","вечер","авторская песня"]',
    organizer: "Тепло", rating: 4.8, reviews_count: 52, featured: 0,
  },
  {
    title: "IT-конференция: Frontend Meetup Moscow",
    category: "Лекции",
    description: "Три доклада по 30 минут: новинки React 19, State of CSS 2026, AI в разработке интерфейсов. Спикеры из Яндекса, VK и Авито. После — пицца и нетворкинг. Стримится на YouTube.",
    short_desc: "React 19, CSS 2026, AI — спикеры из Яндекса и VK",
    date: dateOffset(10), time: "19:00", end_time: "22:00",
    venue: "Яндекс.Музей", address: "ул. Льва Толстого, 16",
    price: 0, total_tickets: 150, tickets_sold: 130,
    tags: '["IT","frontend","React","нетворкинг","бесплатно"]',
    organizer: "Moscow JS", rating: 4.5, reviews_count: 28, featured: 0,
  },
  {
    title: "Детский фестиваль «Мультимир»",
    category: "Фестивали",
    description: "Фестиваль для детей 3-12 лет: мастер-классы по мультипликации, рисование на воде, научное шоу, кукольный театр, аквагрим. Каждый ребёнок уходит со своим мини-мультфильмом!",
    short_desc: "Мультипликация, научное шоу, аквагрим",
    date: dateOffset(5), time: "10:00", end_time: "17:00",
    venue: "КЦ ЗИЛ", address: "ул. Восточная, 4к1",
    price: 800, price_max: 1500, total_tickets: 500, tickets_sold: 310,
    tags: '["дети","семейный","мастер-класс","мультфильм","творчество"]',
    organizer: "МультиМир", rating: 4.7, reviews_count: 64, featured: 0,
  },
];

const reviewTexts = [
  "Потрясающая атмосфера! Обязательно приду снова.",
  "Хорошая организация, но очередь на входе затянулась.",
  "Одно из лучших событий в Москве этого сезона!",
  "Ожидал большего, но в целом неплохо.",
  "Прекрасная локация, приятная публика, всё на уровне.",
  "Огонь! Рекомендую всем друзьям. Стоит каждого рубля.",
  "Интересный формат, но звук можно было бы сделать лучше.",
  "Впервые на таком мероприятии — очень понравилось!",
];

async function seed() {
  await new Promise(r => setTimeout(r, 300));

  await run("DELETE FROM reviews");
  await run("DELETE FROM tickets");
  await run("DELETE FROM favorites");
  await run("DELETE FROM events");
  await run("DELETE FROM users");

  // Demo user
  const hash = await bcrypt.hash("demo1234", 10);
  const user = await run(
    "INSERT INTO users (name, email, password, phone, interests) VALUES (?,?,?,?,?)",
    ["Пётр Чапчахов", "demo@citypulse.ru", hash, "+7 (999) 123-45-67",
     '["музыка","искусство","технологии","еда"]']
  );
  const userId = user.lastID;

  // Events
  const eventIds = [];
  for (const e of events) {
    const r = await run(
      `INSERT INTO events (title, category, description, short_desc, date, time, end_time,
        venue, address, price, price_max, total_tickets, tickets_sold, tags,
        organizer, rating, reviews_count, featured)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [e.title, e.category, e.description, e.short_desc, e.date, e.time, e.end_time || null,
       e.venue, e.address || null, e.price, e.price_max || null, e.total_tickets, e.tickets_sold,
       e.tags, e.organizer || null, e.rating, e.reviews_count, e.featured]
    );
    eventIds.push(r.lastID);
  }

  // Reviews
  for (const eid of eventIds) {
    const n = Math.floor(Math.random() * 4) + 1;
    for (let i = 0; i < n; i++) {
      const rating = Math.floor(Math.random() * 2) + 4;
      const text = reviewTexts[Math.floor(Math.random() * reviewTexts.length)];
      await run("INSERT INTO reviews (event_id, user_id, rating, text) VALUES (?,?,?,?)",
        [eid, userId, rating, text]);
    }
  }

  // Some favorites for demo user
  await run("INSERT INTO favorites (user_id, event_id) VALUES (?,?)", [userId, eventIds[0]]);
  await run("INSERT INTO favorites (user_id, event_id) VALUES (?,?)", [userId, eventIds[2]]);
  await run("INSERT INTO favorites (user_id, event_id) VALUES (?,?)", [userId, eventIds[3]]);

  // A demo ticket
  await run(
    "INSERT INTO tickets (user_id, event_id, quantity, total_price, ticket_code) VALUES (?,?,?,?,?)",
    [userId, eventIds[1], 2, 2400, crypto.randomBytes(6).toString("hex").toUpperCase()]
  );

  console.log(`✅ Seeded ${events.length} events, demo user, reviews, favorites, tickets`);
  db.close();
}

seed().catch(e => { console.error(e); process.exit(1); });
