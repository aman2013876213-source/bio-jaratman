"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import {
    ChevronRight,
    Menu,
    X,
    Dna,
    Zap,
    Sparkles,
    CheckCircle2,
    Lock,
    Play,
    Star,
    Flame,
    ArrowRight,
    Brain,
    ClipboardList,
    BookOpen,
    Target,
    Users,
    Award
} from "lucide-react";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { SignedIn, SignedOut, UserButton, useUser } from "@clerk/nextjs";
import { useRouter } from "@/i18n/routing";

export default function HomePage() {
    const locale = useLocale();
    const isRu = locale === "ru";
    const router = useRouter();
    const { user, isLoaded, isSignedIn } = useUser();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Redirect logged-in non-admin students to /dashboard (they cannot view landing page)
    useEffect(() => {
        if (isLoaded && isSignedIn && user) {
            const isAdmin = user?.publicMetadata?.role === "admin";
            if (!isAdmin) {
                router.replace("/dashboard");
            }
        }
    }, [isLoaded, isSignedIn, user, router]);

    const DEMO_STAGES = isRu ? [
        { id: 1, title: "1-Этап: Начальная ИИ Диагностика", status: "COMPLETED", xp: 100, category: "Тест" },
        { id: 2, title: "2-Этап: Диалог с ИИ Тьютором по Генетике", status: "ACTIVE", xp: 250, category: "Интерактив" },
        { id: 3, title: "3-Этап: Имитация Предметного ОРТ", status: "LOCKED", xp: 500, category: "Имитация" }
    ] : [
        { id: 1, title: "1-Этап: Баштапкы ЖИ Диагностика", status: "COMPLETED", xp: 100, category: "Тест" },
        { id: 2, title: "2-Этап: ЖИ Тьютор менен Генетика диалогу", status: "ACTIVE", xp: 250, category: "Интерактив" },
        { id: 3, title: "3-Этап: ЖРТ Имитациялык Челлендж", status: "LOCKED", xp: 500, category: "Имитация" }
    ];

    const features = isRu ? [
        {
            icon: <Brain className="w-8 h-8 text-emerald-600" />,
            title: "ИИ Тьютор 24/7",
            desc: "Адаптивный ИИ объяснит любую сложную тему понятным языком с примерами."
        },
        {
            icon: <ClipboardList className="w-8 h-8 text-emerald-600" />,
            title: "Персональный план",
            desc: "ИИ проанализирует ваши слабые стороны и составит расписание на каждую неделю."
        },
        {
            icon: <BookOpen className="w-8 h-8 text-emerald-600" />,
            title: "Интерактивные уроки",
            desc: "Готовые учебные материалы по самым частым темам ОРТ и Олимпиад."
        },
        {
            icon: <Target className="w-8 h-8 text-emerald-600" />,
            title: "Пошаговая подготовка",
            desc: "Решайте тесты, получайте мгновенный разбор ошибок и поднимите результат до 200+ баллов."
        }
    ] : [
        {
            icon: <Brain className="w-8 h-8 text-emerald-600" />,
            title: "ЖИ Тьютор",
            desc: "Адаптивдүү ЖИ тьютор ар бир теманы кыргыз тилинде жекече түшүндүрүп берет."
        },
        {
            icon: <ClipboardList className="w-8 h-8 text-emerald-600" />,
            title: "Жекече окуу планы",
            desc: "ЖИ сенин алсыз жерлериңди анализдеп, күн сайын этап-этап окуу планын түзөт."
        },
        {
            icon: <BookOpen className="w-8 h-8 text-emerald-600" />,
            title: "10 негизги сабак",
            desc: "ЖРТ жана олимпиадада эң көп суралган темалар боюнча даяр интерактивдүү материалдар."
        },
        {
            icon: <Target className="w-8 h-8 text-emerald-600" />,
            title: "Этап-этап даярдануу",
            desc: "Суроолорду чечип, заматта ЖИ анализин алып, баллыңды 180+ га ишенимдүү көтөр."
        }
    ];

    const steps = isRu ? [
        { num: "1", title: "Регистрация или Вход", desc: "Создайте личный кабинет и сохраняйте свой прогресс." },
        { num: "2", title: "ИИ Диагностика", desc: "Пройдите 2-минутный тест для определения вашего уровня." },
        { num: "3", title: "Пошаговое Обучение", desc: "Уделяйте 15-30 минут в день и будьте готовы к ОРТ на 100%." }
    ] : [
        { num: "1", title: "Катталуу же Кирүү", desc: "Жеке кабинетиңди ачып, прогрессиңди сактап кой." },
        { num: "2", title: "ЖИ Диагностика", desc: "Максатыңды жана биологиядан учурдагы деңгээлиңди аныкта." },
        { num: "3", title: "Этап-этап Даярдануу", desc: "Күнүнө 15-30 мүнөт сабак өтүп, ЖРТга 100% даяр бол." }
    ];

    const stats = isRu ? [
        { icon: <BookOpen className="w-6 h-6 text-emerald-600" />, value: "10", label: "интерактивных уроков" },
        { icon: <Zap className="w-6 h-6 text-emerald-600" />, value: "1499 сом", label: "в месяц (-55%)" },
        { icon: <Star className="w-6 h-6 text-amber-500 fill-amber-500" />, value: "4.9 ★", label: "высокий рейтинг" }
    ] : [
        { icon: <BookOpen className="w-6 h-6 text-emerald-600" />, value: "10", label: "интерактивдүү сабак" },
        { icon: <Zap className="w-6 h-6 text-emerald-600" />, value: "1499 сом", label: "айына (-55%)" },
        { icon: <Star className="w-6 h-6 text-amber-500 fill-amber-500" />, value: "4.9 ★", label: "жогорку рейтинг" }
    ];

    if (!mounted) return null;

    return (
        <div className="relative min-h-screen bg-[#FDFDFC] text-slate-900 selection:bg-emerald-200 selection:text-emerald-900 font-sans overflow-hidden">
            {/* Soft Glow Orbs */}
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-100/40 rounded-full blur-[140px] pointer-events-none -z-10" />
            <div className="fixed top-1/3 right-0 w-[500px] h-[500px] bg-teal-100/30 rounded-full blur-[160px] pointer-events-none -z-10" />

            {/* Animated DNA Background Element */}
            <div className="fixed -right-20 top-20 opacity-15 -z-5 pointer-events-none">
                <motion.div
                    animate={{ rotate: 360, y: [0, 30, 0] }}
                    transition={{
                        rotate: { duration: 90, repeat: Infinity, ease: "linear" },
                        y: { duration: 12, repeat: Infinity, ease: "easeInOut" }
                    }}
                >
                    <Dna size={600} strokeWidth={0.6} className="text-emerald-600" />
                </motion.div>
            </div>

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-[100] transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
                    <motion.div
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="flex items-center justify-between bg-white/85 backdrop-blur-xl rounded-3xl px-3.5 py-2 sm:px-6 sm:py-3 shadow-xl shadow-slate-900/5 border border-slate-100/80 gap-2"
                    >
                        <div className="flex items-center gap-2 sm:gap-4 shrink-0 min-w-0">
                            <Logo showTextOnMobile={false} />
                            <LanguageSwitcher />
                        </div>

                        <div className="hidden md:flex items-center gap-6">
                            <Link href="/premium" className="text-xs font-black text-emerald-600 hover:text-emerald-700 transition-colors flex items-center gap-1 px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-200">
                                <Zap size={14} className="fill-emerald-600" /> {isRu ? "Тарифы (-55%)" : "Тарифтер (-55%)"}
                            </Link>
                            <Link href="/quiz/diagnostic" className="text-xs font-extrabold text-emerald-700 hover:text-emerald-800 transition-colors flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-50 border border-emerald-200/80 rounded-full">
                                <Sparkles size={14} className="text-emerald-600" /> {isRu ? "Начать подготовку" : "Даярдыкты баштоо"}
                            </Link>
                            <Link href="/about" className="text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors">{isRu ? "О нас" : "Биз жөнүндө"}</Link>
                            <Link href="/creator" className="text-xs font-bold text-amber-600 hover:text-amber-700 transition-colors">{isRu ? "Создателям ($25)" : "Креаторлорго ($25)"}</Link>

                            <SignedIn>
                                <Link href="/dashboard" className="text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors">{isRu ? "Кабинет" : "Кабинет"}</Link>
                                <UserButton afterSignOutUrl="/" />
                            </SignedIn>

                            <SignedOut>
                                <Link href="/login" className="px-6 py-2.5 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-md shadow-emerald-600/20">
                                    {isRu ? "Войти" : "Кирүү"}
                                </Link>
                            </SignedOut>
                        </div>

                        <button className="md:hidden text-slate-700" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </motion.div>
                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                    {isMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="absolute top-24 left-6 right-6 bg-white border border-slate-100 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 md:hidden"
                        >
                            <Link href="/premium" className="text-base font-black text-emerald-700 p-2 flex items-center gap-2 bg-emerald-50 rounded-2xl" onClick={() => setIsMenuOpen(false)}>
                                <Zap size={18} className="fill-emerald-600 text-emerald-600" /> {isRu ? "Тарифы и Подписка (-55%)" : "Тарифтер жана Жазылуу (-55%)"}
                            </Link>
                            <Link href="/quiz/diagnostic" className="text-base font-bold text-slate-700 p-2 flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
                                <Sparkles size={18} /> {isRu ? "Начать подготовку (План ИИ)" : "Даярдыкты баштоо (ЖИ Окуу Планы)"}
                            </Link>
                            <Link href="/about" className="text-base font-bold text-slate-700 p-2" onClick={() => setIsMenuOpen(false)}>
                                {isRu ? "О нас" : "Биз жөнүндө"}
                            </Link>
                            <Link href="/creator" className="text-base font-bold text-amber-600 p-2" onClick={() => setIsMenuOpen(false)}>
                                {isRu ? "Создателям ($25)" : "Креаторлорго ($25)"}
                            </Link>
                            <SignedIn>
                                <Link href="/dashboard" className="text-base font-bold text-slate-700 p-2" onClick={() => setIsMenuOpen(false)}>
                                    {isRu ? "Кабинет" : "Кабинет"}
                                </Link>
                                <div className="p-2 border-t border-slate-100 flex items-center justify-between">
                                    <span className="text-sm text-slate-500">{isRu ? "Аккаунт" : "Аккаунт"}</span>
                                    <UserButton afterSignOutUrl="/" />
                                </div>
                            </SignedIn>
                            <SignedOut>
                                <Link
                                    href="/login"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="w-full text-center py-3 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest mt-2 shadow-md shadow-emerald-600/20"
                                >
                                    {isRu ? "Войти" : "Кирүү"}
                                </Link>
                            </SignedOut>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-36 md:pt-48 pb-16 px-6 max-w-7xl mx-auto">
                <motion.div className="flex flex-col items-center text-center space-y-8">
                    {/* Badge */}
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full text-xs font-black uppercase tracking-widest shadow-sm"
                    >
                        <Sparkles size={14} className="animate-pulse shrink-0 text-emerald-600" />
                        <span>{isRu ? "ПЛАТФОРМА ИИ №1 В КЫРГЫЗСТАНЕ ПО ПОДГОТОВКЕ К ОРТ" : "КЫРГЫЗСТАНДАГЫ №1 ЭТАП-ЭТАП ЖИ ОКУУ ПЛАТФОРМАСЫ"}</span>
                    </motion.div>

                    <motion.h1
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-slate-900 leading-[1.1] max-w-5xl"
                    >
                        {isRu ? (
                            <>Шаг за шагом к заветному баллу по Биологии ОРТ с помощью <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700">ИИ шаг за шагом</span></>
                        ) : (
                            <>ЖРТ Биологиядан кыялданган баллыңа <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700">ЖИ менен ЭТАП-ЭТАП</span> кадам ташта</>
                        )}
                    </motion.h1>

                    <motion.p
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-base sm:text-lg md:text-xl text-slate-600 max-w-3xl leading-relaxed font-medium"
                    >
                        {isRu ? (
                            "Никакой сухой теории! Войдите в аккаунт, пройдите ИИ-диагностику уровня за 2 минуты. ИИ составит пошаговую программу от 12 до 32 недель и поможет получить высший балл на ОРТ по биологии!"
                        ) : (
                            "Жөнөкөй куру текст жок! Адегенде аккаунт ачып же кирип, ЖИ менен максатыңды аныктайсың. Андан соң платформадагы 10 негизги сабак боюнча этап-этап кадам таштап, ЖРТ Биология предметтик тестинен эң жогорку баллга жетесиң."
                        )}
                    </motion.p>

                    <motion.div
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
                    >
                        <Link
                            href="/quiz/diagnostic"
                            className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-10 py-5 rounded-2xl font-black text-lg shadow-xl shadow-emerald-600/25 flex items-center justify-center gap-3 transition-all hover:scale-[1.02]"
                        >
                            <Sparkles className="text-emerald-200 animate-pulse" />
                            <span>{isRu ? "🎯 Открыть План ИИ (ПОШАГОВО)" : "🎯 ЖИ Окуу Планын Ачуу (ЭТАП-ЭТАП)"}</span>
                            <ChevronRight />
                        </Link>
                        <Link
                            href="/about"
                            className="w-full sm:w-auto px-8 py-5 rounded-2xl font-bold text-base text-slate-700 border border-slate-200 bg-white hover:bg-slate-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                        >
                            {isRu ? "О нас" : "Биз жөнүндө"}
                        </Link>
                    </motion.div>

                    {/* Interactive Stepper Preview Card */}
                    <motion.div
                        initial={{ y: 40, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="w-full max-w-4xl mt-12 bg-white border border-slate-100 rounded-3xl p-6 md:p-8 text-left shadow-2xl shadow-slate-900/5 space-y-6 relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 rounded-full bg-rose-500" />
                                <div className="w-3 h-3 rounded-full bg-amber-500" />
                                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                                <span className="text-xs font-bold text-slate-500 ml-2">
                                    {isRu ? "Интерактивная Модель Пошагового Обучения ИИ" : "Интерактивдүү ЭТАП-ЭТАП Окутуу Модели"}
                                </span>
                            </div>
                            <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                                <Flame size={14} className="fill-emerald-600" /> {isRu ? "В РЕАЛЬНОМ ВРЕМЕНИ" : "ЖАНДУУ ИШТӨӨДӨ"}
                            </span>
                        </div>

                        <div className="space-y-4">
                            {DEMO_STAGES.map((stg) => (
                                <div
                                    key={stg.id}
                                    className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                                        stg.status === "COMPLETED"
                                            ? 'bg-emerald-50/50 border-emerald-200 text-slate-700'
                                            : stg.status === "ACTIVE"
                                                ? 'bg-white border-emerald-500 shadow-md shadow-emerald-900/5 ring-1 ring-emerald-500/30'
                                                : 'bg-slate-50/50 border-slate-100 text-slate-400'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                                            stg.status === "COMPLETED"
                                                ? 'bg-emerald-500 text-white'
                                                : stg.status === "ACTIVE"
                                                    ? 'bg-emerald-600 text-white animate-pulse'
                                                    : 'bg-slate-200 text-slate-400'
                                        }`}>
                                            {stg.status === "COMPLETED" ? <CheckCircle2 size={16} /> : stg.status === "LOCKED" ? <Lock size={14} /> : stg.id}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-sm text-slate-900">{stg.title}</h4>
                                            <span className="text-[10px] text-amber-600 font-bold flex items-center gap-1 mt-0.5">
                                                <Star size={10} className="fill-amber-500" /> +{stg.xp} XP
                                            </span>
                                        </div>
                                    </div>
                                    <div className="shrink-0">
                                        {stg.status === "ACTIVE" ? (
                                            <Link
                                                href="/quiz/diagnostic"
                                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-1"
                                            >
                                                <Play size={12} className="fill-white" /> {isRu ? "Выполнить" : "Аткаруу"}
                                            </Link>
                                        ) : stg.status === "COMPLETED" ? (
                                            <span className="text-xs font-bold text-emerald-600">{isRu ? "✓ Пройдено" : "✓ Өтүлдү"}</span>
                                        ) : (
                                            <span className="text-xs text-slate-400">{isRu ? "Заблокировано" : "Кулпуланган"}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </motion.div>
            </section>

            {/* Platform Features Section */}
            <section className="py-20 px-6 max-w-7xl mx-auto">
                <div className="text-center space-y-4 mb-16">
                    <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full">
                        {isRu ? "ВОЗМОЖНОСТИ ПЛАТФОРМЫ" : "Платформанын Мүмкүнчүлүктөрү"}
                    </span>
                    <h2 className="text-3xl sm:text-5xl font-black text-slate-900">
                        {isRu ? "Почему стоит готовиться с BioJaratman?" : "Эмне үчүн BioJaratman менен даярдануу керек?"}
                    </h2>
                    <p className="text-slate-600 text-base max-w-2xl mx-auto font-medium">
                        {isRu ? "ИИ объективно оценит знания ученика и предоставит наиболее эффективную систему." : "ЖИ ар бир окуучунун биологиядан билимин терең баалап, максималдуу натыйжа берүүчү системаны сунуштайт."}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((feat, idx) => (
                        <motion.div
                            key={feat.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-white border border-slate-100 rounded-3xl p-8 shadow-xl shadow-slate-900/5 hover:shadow-2xl hover:border-emerald-200 transition-all space-y-4 group"
                        >
                            <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                {feat.icon}
                            </div>
                            <h3 className="font-black text-xl text-slate-900">{feat.title}</h3>
                            <p className="text-sm text-slate-600 leading-relaxed font-medium">{feat.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-20 bg-slate-50/70 border-y border-slate-100 px-6">
                <div className="max-w-7xl mx-auto space-y-16">
                    <div className="text-center space-y-4">
                        <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full">
                            {isRu ? "КАК ЭТО РАБОТАЕТ?" : "Кантип Иштейт?"}
                        </span>
                        <h2 className="text-3xl sm:text-5xl font-black text-slate-900">
                            {isRu ? "Достигните результата за 3 простых шага" : "3 жөнөкөй кадам менен натыйжага жет"}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                        {steps.map((step, idx) => (
                            <motion.div
                                key={step.num}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.15 }}
                                className="bg-white rounded-3xl p-8 border border-slate-100 shadow-lg shadow-slate-900/5 relative space-y-4"
                            >
                                <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-md shadow-emerald-600/20">
                                    {step.num}
                                </div>
                                <h3 className="font-black text-xl text-slate-900">{step.title}</h3>
                                <p className="text-sm text-slate-600 leading-relaxed font-medium">{step.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-20 px-6 max-w-7xl mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {stats.map((st) => (
                        <div key={st.label} className="bg-white border border-slate-100 rounded-3xl p-6 text-center shadow-lg shadow-slate-900/5 space-y-2">
                            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center mx-auto mb-2">
                                {st.icon}
                            </div>
                            <div className="text-3xl sm:text-4xl font-black text-slate-900">{st.value}</div>
                            <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">{st.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Bottom CTA */}
            <section className="py-16 px-6 max-w-5xl mx-auto">
                <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 rounded-3xl p-10 md:p-16 text-white text-center shadow-2xl space-y-8 relative overflow-hidden">
                    <div className="space-y-4 max-w-2xl mx-auto relative z-10">
                        <h2 className="text-3xl sm:text-5xl font-black leading-tight">
                            {isRu ? "Начните подготовку к ОРТ по Биологии уже сегодня!" : "ЖРТ Биологиядан эң жогорку балл алууну бүгүн башта!"}
                        </h2>
                        <p className="text-emerald-100 text-base sm:text-lg font-medium">
                            {isRu ? "Откройте личный кабинет и сделайте шаг к 200+ баллам с планом ИИ." : "Аккаунт ачып, ЖИ түзгөн жекече окуу планың менен 180+ баллга кадам ташта."}
                        </p>
                    </div>
                    <div className="relative z-10">
                        <Link
                            href="/quiz/diagnostic"
                            className="inline-flex items-center gap-3 bg-white text-emerald-800 hover:bg-emerald-50 px-10 py-5 rounded-2xl font-black text-lg shadow-2xl transition-all hover:scale-105"
                        >
                            <span>{isRu ? "Начать Подготовку" : "Даярдыкты Баштоо"}</span>
                            <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-100 py-10 px-6 text-center text-xs text-slate-500 font-bold space-y-4">
                <div className="flex justify-center items-center gap-6">
                    <Link href="/about" className="hover:text-slate-900 transition-colors">{isRu ? "О нас" : "Биз жөнүндө"}</Link>
                    <Link href="/quiz/diagnostic" className="hover:text-slate-900 transition-colors">{isRu ? "Диагностика" : "Диагностика"}</Link>
                    <Link href="/creator" className="hover:text-slate-900 transition-colors">{isRu ? "Создателям" : "Креаторлорго"}</Link>
                </div>
                <p>© 2025 BioJaratman. {isRu ? "Платформа по Биологии №1 в Кыргызстане." : "Кыргызстандагы №1 Биология платформасы."}</p>
            </footer>
        </div>
    );
}
