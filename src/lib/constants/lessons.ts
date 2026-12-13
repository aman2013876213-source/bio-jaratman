export type DiagnosticParams = {
    goal: string;
    targetScore: string;
    weakTopics: string[];
    dailyTime: string;
    examDate?: string;
    level?: string;
    locale?: string;
};

export type DayPlan = {
    day: number;
    dayLabel: string;
    tasks: {
        type: "lesson" | "quiz" | "review" | "practice";
        lessonId?: string;
        courseId?: string;
        title: string;
        duration: string;
        xp: number;
    }[];
    totalMinutes: number;
    totalXP: number;
};

export type WeekPlan = {
    weekNumber: number;
    theme: string;
    focus: string;
    days: DayPlan[];
};

export type StudyPlan = {
    title: string;
    subtitle: string;
    aiMessage: string;
    totalWeeks: number;
    totalLessons: number;
    dailyMinutes: number;
    goal: string;
    level: string;
    weeks: WeekPlan[];
};

export type StageTask = {
    id: number;
    lessonId: string;
    courseId: string;
    title: string;
    subtitle: string;
    category: string;
    status: "COMPLETED" | "ACTIVE" | "LOCKED";
    xp: number;
    description: string;
    interactiveType: "LESSON_QUIZ" | "AI_DIALOGUE" | "ORT_SIMULATOR";
    dayNumber?: number;
    weekNumber?: number;
};

export const REAL_PLATFORM_LESSONS = [
    {
        id: 1,
        lessonId: "gb-l1",
        courseId: "generalBiology",
        title: "1-Этап: Клетканын химиялык курамы жана органикалык эмес заттар",
        subtitle: "Макро жана микроэлементтер, суунун касиеттери",
        category: "Цитология",
        xp: 100,
        description: "Клеткадагы химиялык элементтер жана ЖРТда эң көп суралган минералдык туздардын ролун өздөштүрүү."
    },
    {
        id: 2,
        lessonId: "gb-l2",
        courseId: "generalBiology",
        title: "2-Этап: Белоктор (Протеиндер), түзүмү жана функциялары",
        subtitle: "Аминокислоталар жана ферменттик активдүүлүк",
        category: "Биохимия",
        xp: 150,
        description: "Белоктордун 4 деңгээлдүү түзүмү жана денатурация процессин изилдөө."
    },
    {
        id: 3,
        lessonId: "gb-l3",
        courseId: "generalBiology",
        title: "3-Этап: Углеводдор жана Липиддер (Майлар)",
        subtitle: "Моносахариддер, полисахариддер жана энергиялык маалымат",
        category: "Биохимия",
        xp: 200,
        description: "Глюкоза, гликоген, крахмал жана клетка мембранасындагы липиддер."
    },
    {
        id: 4,
        lessonId: "gb-l4",
        courseId: "generalBiology",
        title: "4-Этап: Нуклеин кислоталары: ДНК жана РНК",
        subtitle: "Чаргафф эрежеси жана ДНК репликациясы",
        category: "Молекулярдык Биология",
        xp: 250,
        description: "ДНКнын кош спиралы, Чаргафф эрежеси боюнча ЖРТ маселелерин чыгаруу."
    },
    {
        id: 5,
        lessonId: "gb-l5",
        courseId: "generalBiology",
        title: "5-Этап: Клетка органоиддери жана түзүлүшү",
        subtitle: "Митохондрия, хлоропласт жана ЭПТ",
        category: "Цитология",
        xp: 300,
        description: "Прокариот жана эукариот клеткаларынын айырмасы, органоиддердин кызматы."
    },
    {
        id: 6,
        lessonId: "gb-l6",
        courseId: "generalBiology",
        title: "6-Этап: Фотосинтез жана Хемосинтез",
        subtitle: "Жарык жана карарыңкы фазалары",
        category: "Физиология",
        xp: 350,
        description: "Хлоропласттагы АТФ жана НАДФ-Н синтези, Кальвин цикли."
    },
    {
        id: 7,
        lessonId: "gb-l7",
        courseId: "generalBiology",
        title: "7-Этап: Энергетикалык алмашуу (Катаболизм)",
        subtitle: "Гликолиз жана Кребс цикли",
        category: "Зат алмашуу",
        xp: 400,
        description: "38 АТФ молекуласынын пайда болушу жана аэробдук ажыроо."
    },
    {
        id: 8,
        lessonId: "gb-l8",
        courseId: "generalBiology",
        title: "8-Этап: Митоз жана Мейоз. Клеткалык цикл",
        subtitle: "Профаза, метафаза, анафаза, телофаза",
        category: "Генетика",
        xp: 450,
        description: "Хромосомалардын бөлүнүшү жана кроссинговер процесси."
    },
    {
        id: 9,
        lessonId: "gb-l9",
        courseId: "generalBiology",
        title: "9-Этап: Мендель мыйзамдары жана Генетикалык маселелер",
        subtitle: "Моногибриддик жана дигибриддик аргындаштыруу",
        category: "Генетика маселелери",
        xp: 500,
        description: "ЖРТ предметтик тестиндеги генетика маселелерин тез чечүү алгоритми."
    },
    {
        id: 10,
        lessonId: "gb-l10",
        courseId: "generalBiology",
        title: "10-Этап: Гормоналдык жөнгө салуу жана Менструалдык цикл",
        subtitle: "ФСГ, ЛГ, Эстроген жана Прогестерон",
        category: "Репродукция жана Анатомия",
        xp: 600,
        description: "Овуляция, аналык жана жатын фазаларынын толук гормоналдык диаграммасы."
    }
];

export const REAL_PLATFORM_LESSONS_RU = [
    {
        id: 1,
        lessonId: "gb-l1",
        courseId: "generalBiology",
        title: "1-Этап: Химический состав клетки и неорганические вещества",
        subtitle: "Макро- и микроэлементы, свойства воды",
        category: "Цитология",
        xp: 100,
        description: "Освоение роли химических элементов и минеральных солей, наиболее часто встречающихся в ОРТ."
    },
    {
        id: 2,
        lessonId: "gb-l2",
        courseId: "generalBiology",
        title: "2-Этап: Белки (Протеины), структура и функции",
        subtitle: "Аминокислоты и ферментативная активность",
        category: "Биохимия",
        xp: 150,
        description: "Изучение 4 уровней структуры белков и процесса денатурации."
    },
    {
        id: 3,
        lessonId: "gb-l3",
        courseId: "generalBiology",
        title: "3-Этап: Углеводы и Липиды (Жиры)",
        subtitle: "Моносахариды, полисахариды и энергетическая информация",
        category: "Биохимия",
        xp: 200,
        description: "Глюкоза, гликоген, крахмал и липиды в клеточной мембране."
    },
    {
        id: 4,
        lessonId: "gb-l4",
        courseId: "generalBiology",
        title: "4-Этап: Нуклеиновые кислоты: ДНК и РНК",
        subtitle: "Правило Чаргаффа и репликация ДНК",
        category: "Молекулярная Биология",
        xp: 250,
        description: "Двойная спираль ДНК, решение задач ОРТ по правилу Чаргаффа."
    },
    {
        id: 5,
        lessonId: "gb-l5",
        courseId: "generalBiology",
        title: "5-Этап: Органоиды клетки и их строение",
        subtitle: "Митохондрии, хлоропласты и ЭПС",
        category: "Цитология",
        xp: 300,
        description: "Отличие прокариотических и эукариотических клеток, функции органоидов."
    },
    {
        id: 6,
        lessonId: "gb-l6",
        courseId: "generalBiology",
        title: "6-Этап: Фотосинтез и Хемосинтез",
        subtitle: "Световая и темновая фазы",
        category: "Физиология",
        xp: 350,
        description: "Синтез АТФ и НАДФ-Н в хлоропласте, цикл Кальвина."
    },
    {
        id: 7,
        lessonId: "gb-l7",
        courseId: "generalBiology",
        title: "7-Этап: Энергетический обмен (Катаболизм)",
        subtitle: "Гликолиз и цикл Кребса",
        category: "Обмен веществ",
        xp: 400,
        description: "Образование 38 молекул АТФ и аэробное расщепление."
    },
    {
        id: 8,
        lessonId: "gb-l8",
        courseId: "generalBiology",
        title: "8-Этап: Митоз и Мейоз. Клеточный цикл",
        subtitle: "Профаза, метафаза, анафаза, телофаза",
        category: "Генетика",
        xp: 450,
        description: "Деление хромосом и процесс кроссинговера."
    },
    {
        id: 9,
        lessonId: "gb-l9",
        courseId: "generalBiology",
        title: "9-Этап: Законы Менделя и Генетические задачи",
        subtitle: "Моногибридное и дигибридное скрещивание",
        category: "Задачи по генетике",
        xp: 500,
        description: "Алгоритм быстрого решения задач по генетике в предметном тесте ОРТ."
    },
    {
        id: 10,
        lessonId: "gb-l10",
        courseId: "generalBiology",
        title: "10-Этап: Гормональная регуляция и Менструальный цикл",
        subtitle: "ФСГ, ЛГ, Эстроген и Прогестерон",
        category: "Репродукция и Анатомия",
        xp: 600,
        description: "Овуляция, полная гормональная диаграмма яичниковой и маточной фаз."
    }
];

export const FULL_CURRICULUM_WEEKS = [
    { week: 1, theme: "1-Жума: Клетканын химиялык курамы", focus: "Суу, минералдык туздар, липиддер жана углеводдор", lessons: [1] },
    { week: 2, theme: "2-Жума: Белоктун түзүлүшү жана ферменттер", focus: "Аминокислоталар, 1-4-структуралар жана ферменттик реакциялар", lessons: [2] },
    { week: 3, theme: "3-Жума: ДНК жана РНК биосинтези", focus: "Нуклеотиддер, Репликация, Транскрипция жана Трансляция", lessons: [3, 4] },
    { week: 4, theme: "4-Жума: Клеткалык энергетика жана фотосинтез", focus: "АТФ, Гликолиз, Кребс цикли жана Фотосинтез фазалары", lessons: [5, 6] },
    { week: 5, theme: "5-Жума: Клетканын бөлүнүшү — Митоз жана Мейоз", focus: "Профаза, Метафаза, Анафаза, Телофаза жана Кроссинговер", lessons: [7, 8] },
    { week: 6, theme: "6-Жума: Менделдин мыйзамдары жана Генетика маселелери", focus: "Моногибриддик аргындаштыруу, генотип жана фенотип катышы", lessons: [9] },
    { week: 7, theme: "7-Жума: Дигибриддик аргындаштыруу жана Хромосомалар", focus: "Экинчи жана үчүнчү мыйзам, Морган мыйзамы, илинчек тукум куучулук", lessons: [9] },
    { week: 8, theme: "8-Жума: Мутациялар жана Адам генетикасы", focus: "Геномдук, хромосомалык мутациялар жана тукум куучу оорулар", lessons: [9] },
    { week: 9, theme: "9-Жума: Адамдын каны жана Ички чөйрөсү", focus: "Эритроциттер, Лейкоциттер, Тромбоциттер жана Кан топтору", lessons: [10] },
    { week: 10, theme: "10-Жума: Жүрөк-кан тамыр системасы", focus: "Жүрөктүн түзүлүшү, чоң жана кичине кан айлануу тегереги", lessons: [10] },
    { week: 11, theme: "11-Жума: Гормоналдык жөнгө салуу жана Эндокринология", focus: "Гипофиз, Калкан бези, Адреналин, Инсулин жана Тамак сиңирүү", lessons: [10] },
    { week: 12, theme: "12-Жума: Менструалдык цикл жана Гормондор", focus: "ФСГ, ЛГ, Эстроген, Прогестерон жана овуляция фазасы", lessons: [10] },
    { week: 13, theme: "13-Жума: Нерв системасы жана Нейрондор", focus: "Нейрондор, синапс, рефлекс дугасы жана жүлүн", lessons: [10] },
    { week: 14, theme: "14-Жума: Баш мээнин түзүлүшү жана функциялары", focus: "Сүйрү мээ, мээче, аралык мээ жана сөөк-булчуң", lessons: [10] },
    { week: 15, theme: "15-Жума: Көрүү жана Угуу анализаторлору", focus: "Көздүн чечекейи, торчо чел, кулактын түзүлүшү", lessons: [10] },
    { week: 16, theme: "16-Жума: Иммунитет жана Вакцинация", focus: "Клеткалык жана гуморалдык иммунитет, антителолор", lessons: [10] },
    { week: 17, theme: "17-Жума: Өсүмдүк клеткасы жана Ткандар", focus: "Клетка кабыгы, вакуоль, пластидалар жана ткандар", lessons: [1, 6] },
    { week: 18, theme: "18-Жума: Вегетативдик органдар — Тамыр жана Сабак", focus: "Тамыр системалары, сабактын ички түзүлүшү жана минералдык азыктануу", lessons: [6] },
    { week: 19, theme: "19-Жума: Жалбырак, Транспирация жана Фотосинтез", focus: "Устьицалар, хлорофилл жана суу балансы", lessons: [6] },
    { week: 20, theme: "20-Жума: Гүл, Мөмө жана Уруктардын Чаңдашуусу", focus: "Гүлдүн формуласы, кош чаңдашуу жана уруктун өнүгүшү", lessons: [6, 8] },
    { week: 21, theme: "21-Жума: Бир клеткалуу жаныбарлар жана Жөнөкөйлөр", focus: "Амёба, инфузория туфелька жана эвглена", lessons: [1, 7] },
    { week: 22, theme: "22-Жума: Чувалчаңдар жана Муун буттуулар", focus: "Жалпак, жумуру, шакекче чувалчаңдар жана курт-кумурскалар", lessons: [7] },
    { week: 23, theme: "23-Жума: Балыктар жана Жер-сууда жашоочулар", focus: "Торчо чел, бакалоор, 2 камералуу жүрөк жана метаморфоз", lessons: [7, 10] },
    { week: 24, theme: "24-Жума: Сүт эмүүчүлөр жана Канаттуулар анатомиясы", focus: "4 камералуу жүрөк, жылуу кандуулук жана адаптация", lessons: [10] },
    { week: 25, theme: "25-Жума: Дарвинизм жана Табигый Тандоо", focus: "Түрдүн критерийлери, популяциялык генетика жана адаптация", lessons: [8, 9] },
    { week: 26, theme: "26-Жума: Эволюциянын далилдери жана Антропогенез", focus: "Гомологдук органдар, атавизмдер жана адамдын келип чыгышы", lessons: [8] },
    { week: 27, theme: "27-Жума: Экосистемалар жана Азык чынжырлары", focus: "Продуценттер, консументтер, редуценттер жана биомасса пирамидасы", lessons: [6] },
    { week: 28, theme: "28-Жума: Биосфера жана Ноосфера окуусу", focus: "В.И. Вернадскийдин окуусу жана заттардын айлануусу", lessons: [6] },
    { week: 29, theme: "29-Жума: Генетика жана Цитология татаал маселелер", focus: "Олимпиадалык деңгээлдеги генетикалык эсептер", lessons: [9] },
    { week: 30, theme: "30-Жума: Гормондор жана Анатомия ЖРТ симулятор", focus: "Диаграммалар, сүрөттөр жана оор логикалык суроолор", lessons: [10] },
    { week: 31, theme: "31-Жума: ЖРТ Эксперимент жана График анализи", focus: "Таблица, график жана илимий эксперимент суроолору", lessons: [1, 6, 9] },
    { week: 32, theme: "32-Жума: Финалдык 200+ баллдык ЖРТ Биология Спец-Тест", focus: "Толук ЖРТ Биология имитациясы жана Сертификация", lessons: [10] },
];

export const FULL_CURRICULUM_WEEKS_RU = [
    { week: 1, theme: "1-я неделя: Химический состав клетки", focus: "Вода, минеральные соли, липиды и углеводы", lessons: [1] },
    { week: 2, theme: "2-я неделя: Строение белка и ферменты", focus: "Аминокислоты, 1-4 структуры и ферментативные реакции", lessons: [2] },
    { week: 3, theme: "3-я неделя: Биосинтез ДНК и РНК", focus: "Нуклеотиды, Репликация, Транскрипция и Трансляция", lessons: [3, 4] },
    { week: 4, theme: "4-я неделя: Клеточная энергетика и фотосинтез", focus: "АТФ, Гликолиз, Цикл Кребса и фазы Фотосинтеза", lessons: [5, 6] },
    { week: 5, theme: "5-я неделя: Деление клетки — Митоз и Мейоз", focus: "Профаза, Метафаза, Анафаза, Телофаза и Кроссинговер", lessons: [7, 8] },
    { week: 6, theme: "6-я неделя: Законы Менделя и генетические задачи", focus: "Моногибридное скрещивание, соотношение генотипа и фенотипа", lessons: [9] },
    { week: 7, theme: "7-я неделя: Дигибридное скрещивание и хромосомы", focus: "Второй и третий законы, закон Моргана, сцепленное наследование", lessons: [9] },
    { week: 8, theme: "8-я неделя: Мутации и генетика человека", focus: "Геномные, хромосомные мутации и наследственные заболевания", lessons: [9] },
    { week: 9, theme: "9-я неделя: Кровь человека и внутренняя среда", focus: "Эритроциты, Лейкоциты, Тромбоциты и группы крови", lessons: [10] },
    { week: 10, theme: "10-я неделя: Сердечно-сосудистая система", focus: "Строение сердца, большой и малый круги кровообращения", lessons: [10] },
    { week: 11, theme: "11-я неделя: Гормональная регуляция и Эндокринология", focus: "Гипофиз, Щитовидная железа, Адреналин, Инсулин и Пищеварение", lessons: [10] },
    { week: 12, theme: "12-я неделя: Менструальный цикл и Гормоны", focus: "ФСГ, ЛГ, Эстроген, Прогестерон и фаза овуляции", lessons: [10] },
    { week: 13, theme: "13-я неделя: Нервная система и Нейроны", focus: "Нейроны, синапс, рефлекторная дуга и спинной мозг", lessons: [10] },
    { week: 14, theme: "14-я неделя: Строение и функции головного мозга", focus: "Продолговатый мозг, мозжечок, промежуточный мозг и скелетно-мышечная система", lessons: [10] },
    { week: 15, theme: "15-я неделя: Зрительный и Слуховой анализаторы", focus: "Хрусталик, сетчатка, строение уха", lessons: [10] },
    { week: 16, theme: "16-я неделя: Иммунитет и Вакцинация", focus: "Клеточный и гуморальный иммунитет, антитела", lessons: [10] },
    { week: 17, theme: "17-я неделя: Растительная клетка и Ткани", focus: "Клеточная стенка, вакуоль, пластиды и ткани", lessons: [1, 6] },
    { week: 18, theme: "18-я неделя: Вегетативные органы — Корень и Стебель", focus: "Корневые системы, внутреннее строение стебля и минеральное питание", lessons: [6] },
    { week: 19, theme: "19-я неделя: Лист, Транспирация и Фотосинтез", focus: "Устьица, хлорофилл и водный баланс", lessons: [6] },
    { week: 20, theme: "20-я неделя: Цветок, Плод и Опыление семян", focus: "Формула цветка, двойное оплодотворение и развитие семени", lessons: [6, 8] },
    { week: 21, theme: "21-я неделя: Одноклеточные животные и Простейшие", focus: "Амеба, инфузория туфелька и евглена", lessons: [1, 7] },
    { week: 22, theme: "22-я неделя: Черви и Членистоногие", focus: "Плоские, круглые, кольчатые черви и насекомые", lessons: [7] },
    { week: 23, theme: "23-я неделя: Рыбы и Земноводные", focus: "Сетчатка, жабры, 2-камерное сердце и метаморфоз", lessons: [7, 10] },
    { week: 24, theme: "24-я неделя: Млекопитающие и Анатомия птиц", focus: "4-камерное сердце, теплокровность и адаптация", lessons: [10] },
    { week: 25, theme: "25-я неделя: Дарвинизм и Естественный отбор", focus: "Критерии вида, популяционная генетика и адаптация", lessons: [8, 9] },
    { week: 26, theme: "26-я неделя: Доказательства эволюции и Антропогенез", focus: "Гомологичные органы, атавизмы и происхождение человека", lessons: [8] },
    { week: 27, theme: "27-я неделя: Экосистемы и Пищевые цепи", focus: "Продуценты, консументы, редуценты и пирамида биомассы", lessons: [6] },
    { week: 28, theme: "28-я неделя: Учение о Биосфере и Ноосфере", focus: "Учение В.И. Вернадского и круговорот веществ", lessons: [6] },
    { week: 29, theme: "29-я неделя: Сложные задачи по генетике и цитологии", focus: "Генетические расчеты олимпиадного уровня", lessons: [9] },
    { week: 30, theme: "30-я неделя: Симулятор ОРТ по Гормонам и Анатомии", focus: "Диаграммы, иллюстрации и сложные логические вопросы", lessons: [10] },
    { week: 31, theme: "31-я неделя: Эксперимент ОРТ и Анализ графиков", focus: "Вопросы по таблицам, графикам и научным экспериментам", lessons: [1, 6, 9] },
    { week: 32, theme: "32-я неделя: Финальный Спец-Тест ОРТ 200+ по Биологии", focus: "Полная имитация ОРТ по Биологии и Сертификация", lessons: [10] },
];

export const WEEK_THEMES = FULL_CURRICULUM_WEEKS;

export function buildStudyPlanLocally(params?: DiagnosticParams, customAiMessage?: string, locale: string = "kg"): StudyPlan {
    const p = params || ({} as DiagnosticParams);
    const isRu = (locale === "ru" || p.locale === "ru");

    const activeLessons = isRu ? REAL_PLATFORM_LESSONS_RU : REAL_PLATFORM_LESSONS;
    const activeCurriculum = isRu ? FULL_CURRICULUM_WEEKS_RU : FULL_CURRICULUM_WEEKS;

    const dailyTimeStr = p.dailyTime || "30";
    const dailyMinutes = parseInt(dailyTimeStr) || 30;
    const daysPerWeek = 5;

    const goalText = p.goal || (isRu ? "ОРТ Биология" : "ЖРТ Биология");
    const levelText = p.level || (isRu ? "средний" : "орто");
    const examDateKey = p.examDate || "3months";

    // Determine target total weeks (1 to 8 months: 4, 8, 12, 16, 24, 32 weeks)
    let maxTargetWeeks = 12; // default 3 months (12 weeks)
    if (examDateKey === "1month" || examDateKey === "4weeks" || examDateKey === "4") maxTargetWeeks = 4;
    else if (examDateKey === "2months" || examDateKey === "8weeks" || examDateKey === "8") maxTargetWeeks = 8;
    else if (examDateKey === "3months" || examDateKey === "12weeks" || examDateKey === "12") maxTargetWeeks = 12;
    else if (examDateKey === "4months" || examDateKey === "16weeks" || examDateKey === "16") maxTargetWeeks = 16;
    else if (examDateKey === "6months" || examDateKey === "24weeks" || examDateKey === "24") maxTargetWeeks = 24;
    else if (examDateKey === "8months" || examDateKey === "year" || examDateKey === "32weeks" || examDateKey === "32") maxTargetWeeks = 32;

    const selectedCurriculum = activeCurriculum.slice(0, maxTargetWeeks);

    const defaultAiMsg = isRu
        ? `Вы получили ${maxTargetWeeks / 4}-месячный (${maxTargetWeeks} недель) план подготовки ИИ по ${goalText}! Проходите адаптивные уроки каждый день и поднимите свой балл до 100% максимального уровня.`
        : `Сен ${goalText} боюнча ${maxTargetWeeks / 4} айлык (${maxTargetWeeks} жумалык) ЖИ даярдык планын алдың! Күнүнө адаптивдүү сабактарды өтүп, баллыңды 100% максималдуу деңгээлге жеткир.`;

    const aiMessage = customAiMessage || defaultAiMsg;

    const weeks: WeekPlan[] = [];
    let dayCounter = 1;

    for (let w = 0; w < selectedCurriculum.length; w++) {
        const weekTheme = selectedCurriculum[w];
        const weekLessons = weekTheme.lessons.map(id => activeLessons.find(l => l.id === id)!).filter(Boolean);
        const days: DayPlan[] = [];
        let lessonPtr = 0;

        for (let d = 0; d < daysPerWeek; d++) {
            const dayLessons = [];

            if (lessonPtr < weekLessons.length) {
                const lesson = weekLessons[lessonPtr];
                dayLessons.push({
                    type: "lesson" as const,
                    lessonId: lesson.lessonId,
                    courseId: lesson.courseId,
                    title: lesson.title.replace(/^\d+-Этап:\s*/, ""),
                    duration: `${Math.min(dailyMinutes, 25)} ${isRu ? "мин" : "мин"}`,
                    xp: lesson.xp,
                });
                lessonPtr++;
            } else {
                // Repeat/practice assignment for rich multi-week plan
                const fallbackLesson = activeLessons[(w + d) % activeLessons.length];
                const deepText = isRu ? "(Углубление темы)" : "(Теманы тереңдетүү)";
                dayLessons.push({
                    type: "lesson" as const,
                    lessonId: fallbackLesson.lessonId,
                    courseId: fallbackLesson.courseId,
                    title: `${weekTheme.theme.split(":")[1] || weekTheme.theme} ${deepText}`,
                    duration: `${Math.min(dailyMinutes, 25)} ${isRu ? "мин" : "мин"}`,
                    xp: 150,
                });
            }

            if (d % 2 === 1) {
                const testPrefix = isRu ? "Тест ОРТ: " : "ЖРТ Тест: ";
                const checkLabel = isRu ? "Проверка" : "Текшерүү";
                dayLessons.push({
                    type: "quiz" as const,
                    title: testPrefix + (weekTheme.theme.split(":")[1]?.trim() || checkLabel),
                    duration: `${Math.max(5, Math.min(10, dailyMinutes - 15))} ${isRu ? "мин" : "мин"}`,
                    xp: 50,
                });
            }

            if (dayLessons.length > 0) {
                const dayLabel = isRu ? `${dayCounter}-й день` : `${dayCounter}-күн`;
                days.push({
                    day: dayCounter++,
                    dayLabel,
                    tasks: dayLessons,
                    totalMinutes: dayLessons.reduce((s, t) => s + (parseInt(t.duration) || 15), 0),
                    totalXP: dayLessons.reduce((s, t) => s + (t.xp || 0), 0),
                });
            }
        }

        if (days.length > 0) {
            weeks.push({
                weekNumber: w + 1,
                theme: weekTheme.theme,
                focus: weekTheme.focus,
                days,
            });
        }
    }

    const monthsCount = Math.round(weeks.length / 4);

    const titleStr = isRu
        ? `${goalText} — ${monthsCount}-месячный (${weeks.length} недель) план обучения ИИ`
        : `${goalText} — ${monthsCount} айлык (${weeks.length} жумалык) ЖИ окуу планы`;

    const subTitleStr = isRu
        ? `${dailyMinutes} мин/день · ${monthsCount}-месячная программа (${weeks.length} недель)`
        : `${dailyMinutes} мин/күн · ${monthsCount} айлык программа (${weeks.length} жума)`;

    return {
        title: titleStr,
        subtitle: subTitleStr,
        aiMessage: aiMessage.substring(0, 300),
        totalWeeks: weeks.length,
        totalLessons: activeLessons.length,
        dailyMinutes,
        goal: goalText,
        level: levelText,
        weeks,
    };
}
