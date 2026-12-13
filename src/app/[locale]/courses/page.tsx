"use client";

import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

import React from "react";
import { motion } from "framer-motion";
import {
    ChevronRight,
    Search,
    Dna,
    Leaf,
    Microscope,
    Bug,
    Atom,
    TrendingUp,
    Brain,
    ArrowLeft,
    LogIn,
    Globe,
    Heart,
    Beaker,
    Zap
} from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import Logo from "@/components/Logo";
import { getCoursesData } from "./coursesData";
import { useTranslations, useLocale } from 'next-intl';
import LanguageSwitcher from "@/components/LanguageSwitcher";
import MobileBottomNav from "@/components/MobileBottomNav";

const modules = [
    {
        id: "generalBiology",
        title: "Жалпы Биология. Цитология жана Генетика.",
        desc: "Клетканын биохимиясы, зат алмашуу жана генетикалык маселелерди чыгаруу.",
        level: "ЖРТ / Олимпиада",
        difficulty: "Hard",
        lessons: 6,
        icon: <Atom size={28} />,
        color: "bg-blue-600",
        tags: ["Foundation", "Olympiad"]
    },
    {
        id: "biologyMath",
        title: "Био-Маселелер: Генетика жана Молекулярдык эсептөөлөр",
        desc: "Гарди-Вайнберг теңдемеси, Менделдин мыйзамдары жана ДНК/Белок эсептеринин алгоритмдери.",
        level: "Олимпиадалык / ЖРТ",
        difficulty: "Hard",
        lessons: 3,
        icon: <Dna size={28} />,
        color: "bg-fuchsia-600",
        tags: ["Genetics", "Math", "IBO"]
    },
    {
        id: "anatomy",
        title: "Адамдын Анатомиясы",
        desc: "Нерв, Кан айлануу, Дем алуу жана Эндокриндүү системалар.",
        level: "Олимпиадалык",
        difficulty: "Medium",
        lessons: 2,
        icon: <Brain size={28} />,
        color: "bg-emerald-600",
        tags: ["Systems", "Health"]
    },
    {
        id: "botany",
        title: "Ботаника жана Практика",
        desc: "Венера чымын кармагычы ж.б. олимпиадалык лабораториялык тапшырмалар.",
        level: "Олимпиадалык",
        difficulty: "Hard",
        lessons: 1,
        icon: <Leaf size={28} />,
        color: "bg-lime-600",
        tags: ["Plants", "Lab"]
    },
    {
        id: "labs",
        title: "Виртуалдык Лабораториялар",
        desc: "Гарвард, Колорадо (PhET) ж.б. университеттердин интерактивдүү симуляцияларына негизделген практикалык иштер.",
        level: "Практика",
        difficulty: "Hard",
        lessons: 2,
        icon: <Microscope size={28} />,
        color: "bg-indigo-600",
        tags: ["Simulations", "PhET", "Lab"]
    },
    {
        id: "zoology",
        title: "Зоология",
        desc: "Жөнөкөйлөрдөн баштап сүт эмүүчүлөргө чейинки жаныбарлардын анатомиясы.",
        level: "ЖРТ / Олимпиада",
        difficulty: "Medium",
        lessons: 1,
        icon: <Bug size={28} />,
        color: "bg-amber-600",
        tags: ["Animals", "Diversity"]
    },
    {
        id: "genetics",
        title: "Генетика жана Селекция",
        desc: "Менделдин мыйзамдары жана маселелерди чыгаруу алгоритмдери.",
        level: "Олимпиадалык",
        difficulty: "Hard",
        lessons: 1,
        icon: <Dna size={28} />,
        color: "bg-purple-600",
        tags: ["Genetics", "Problems"]
    },
    {
        id: "evolution",
        title: "Эволюция жана Жашоонун келип чыгышы",
        desc: "Дарвиндин табигый тандоосу, микроэволюция жана макроэволюция.",
        level: "ЖРТ / Олимпиада",
        difficulty: "Medium",
        lessons: 1,
        icon: <TrendingUp size={28} />,
        color: "bg-orange-600",
        tags: ["Evolution", "History"]
    },
    {
        id: "ecology",
        title: "Экология жана Биосфера",
        desc: "Экосистемалар, азык чынжырлары жана биосфера жөнүндө окуу.",
        level: "ЖРТ / Олимпиада",
        difficulty: "Medium",
        lessons: 1,
        icon: <Globe size={28} />,
        color: "bg-cyan-600",
        tags: ["Ecology", "Environment"]
    },
    {
        id: "humanHealth",
        title: "Ден-соолук жана Иммунитет",
        desc: "Адамдын иммундук системасынын иштеши, вакцина жана оорулар.",
        level: "Баштапкы",
        difficulty: "Easy",
        lessons: 1,
        icon: <Heart size={28} />,
        color: "bg-rose-600",
        tags: ["Health", "Immunity"]
    },
    {
        id: "biochemistry",
        title: "Биохимия",
        desc: "",
        level: "Олимпиадалык",
        difficulty: "Hard",
        lessons: 1,
        icon: <Beaker size={28} />,
        color: "bg-fuchsia-500",
        tags: ["Biochemistry", "Molecular"]
    },
    {
        id: "microbiology",
        title: "Микробиология",
        desc: "",
        level: "Олимпиадалык",
        difficulty: "Hard",
        lessons: 1,
        icon: <Bug size={28} />,
        color: "bg-cyan-500",
        tags: ["Microbiology", "Viruses"]
    },
    {
        id: "plantPhysiology",
        title: "Өсүмдүктөрдүн Физиологиясы",
        desc: "",
        level: "Олимпиадалык",
        difficulty: "Hard",
        lessons: 1,
        icon: <Leaf size={28} />,
        color: "bg-lime-600",
        tags: ["Plants", "Physiology"]
    },
    {
        id: "biotechnology",
        title: "Биотехнология",
        desc: "",
        level: "Олимпиадалык",
        difficulty: "Hard",
        lessons: 1,
        icon: <Zap size={28} />,
        color: "bg-indigo-500",
        tags: ["Biotech", "Genetics"]
    }
];

// Maps Kyrgyz-only level labels to Russian equivalents
const LEVEL_MAP: Record<string, string> = {
    "ЖРТ / Олимпиада": "ОРТ / Олимпиада",
    "Олимпиадалык / ЖРТ": "Олимпийский / ОРТ",
    "Олимпиадалык": "Олимпийский",
    "Практика": "Практика",
    "Баштапкы": "Начальный",
};

export default function CoursesPage() {
    const t = useTranslations('courses');
    const locale = useLocale();
    const isRu = locale === "ru";
    const coursesData = getCoursesData(locale);
    const localizedModules = modules.filter(module => module.id in coursesData).map(module => ({
        ...module,
        title: (coursesData as any)[module.id]?.title || module.title,
        desc: (coursesData as any)[module.id]?.description || module.desc,
        lessons: (coursesData as any)[module.id]?.lessons?.length || module.lessons,
        level: isRu ? (LEVEL_MAP[module.level] || module.level) : module.level,
    }));

    return (
        <div className="min-h-screen bg-[#FDFDFC] relative overflow-hidden">
            {/* Background Mesh (Same as Home) */}
            <div className="fixed inset-0 bg-mesh -z-10 pointer-events-none" />

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <motion.div
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="flex items-center justify-between glass rounded-3xl px-6 py-3 shadow-xl shadow-emerald-900/5 border-white/40"
                    >
                        <div className="flex items-center gap-4">
                            <Link href="/roadmap">
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    className="w-10 h-10 bg-emerald-100/50 rounded-xl flex items-center justify-center text-emerald-900 cursor-pointer"
                                >
                                    <ArrowLeft size={18} />
                                </motion.div>
                            </Link>
                            <Logo showText={true} textSize="text-lg" iconSize={16} />
                        </div>

                        <div className="hidden md:flex items-center glass px-4 py-1.5 rounded-2xl border-white/20">
                            <Search size={16} className="text-slate-400 mr-2" />
                            <input
                                type="text"
                                placeholder={t('searchPlaceholder')}
                                className="bg-transparent border-none outline-none text-sm font-medium text-slate-600 placeholder:text-slate-300 w-48"
                            />
                        </div>

                        <div className="flex items-center gap-4">
                            <LanguageSwitcher />
                            {/* Auth UI */}
                            <SignedIn>
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full border-2 border-white shadow-lg flex items-center justify-center bg-white/50">
                                        <UserButton afterSignOutUrl="/courses" />
                                    </div>
                                </div>
                            </SignedIn>
                            <SignedOut>
                                <div className="flex items-center gap-2">
                                    <Link
                                        href="/login"
                                        className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-full font-medium hover:bg-emerald-700 transition-all shadow-sm hover:shadow-md ml-2 text-sm"
                                    >
                                        <LogIn size={16} />
                                        <span>{t('login')}</span>
                                    </Link>
                                </div>
                            </SignedOut>
                        </div>
                    </motion.div>
                </div>
            </nav>

            <main className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
                <header className="mb-16">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 mb-4"
                    >
                        <span className="w-12 h-0.5 bg-emerald-500 rounded-full"></span>
                        <span className="text-sm font-black text-emerald-600 uppercase tracking-widest">{t('headerBadge')}</span>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tighter leading-tight"
                    >
                        {t('headerTitle')}
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg text-slate-500 mt-6 max-w-2xl font-medium"
                    >
                        {t('headerDesc')}
                    </motion.p>
                </header>

                {/* Filters bar */}
                <div className="flex flex-wrap items-center gap-3 mb-12">
                    {[t('filters.all'), t('filters.beginner'), t('filters.intermediate'), t('filters.olympiad'), t('filters.international')].map((filter, i) => (
                        <motion.button
                            key={i}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${i === 0
                                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200"
                                : "bg-white border border-slate-100 text-slate-500 hover:border-emerald-200 hover:text-emerald-700 shadow-sm"
                                }`}
                        >
                            {filter}
                        </motion.button>
                    ))}
                </div>

                {/* Course Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {localizedModules.map((module, i) => (
                        <Link href={`/courses/${module.id}`} key={module.id} className="block">
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * i }}
                                whileHover={{ y: -8, scale: 1.02 }}
                                className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-emerald-200/40 p-1 tracking-tight group cursor-pointer relative h-full"
                            >
                                <div className="p-6 md:p-8 h-full flex flex-col">
                                    <div className={`w-14 h-14 ${module.color} text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:rotate-6 transition-transform`}>
                                        {module.icon}
                                    </div>

                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="text-[10px] font-black uppercase tracking-[0.15em] py-1 px-3 bg-slate-50 text-slate-400 rounded-full border border-slate-100">
                                            {module.level}
                                        </span>
                                        <span className="text-[10px] font-black uppercase tracking-[0.15em] py-1 px-3 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
                                            {module.lessons} {t('lessonCount')}
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-extrabold text-slate-950 mb-4 leading-snug group-hover:text-emerald-700 transition-colors">
                                        {module.title}
                                    </h3>
                                    <p className="text-sm text-slate-500 font-medium leading-relaxed mb-6 flex-grow">
                                        {module.desc}
                                    </p>

                                    <div className="flex items-center justify-between pt-6 border-t border-slate-50 mt-auto">
                                        <div className="flex -space-x-2">
                                            {[1, 2, 3].map(j => (
                                                <div key={j} className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[8px] font-bold text-slate-400">
                                                    {j}
                                                </div>
                                            ))}
                                        </div>
                                        <motion.div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-white group-hover:bg-emerald-600 transition-colors">
                                            <ChevronRight size={18} />
                                        </motion.div>
                                    </div>
                                </div>
                            </motion.div>
                        </Link>
                    ))}
                </div>

                {/* CTA Section */}
                <section className="mt-24 glass rounded-[4rem] p-12 text-center overflow-hidden relative">
                    <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
                        <Brain size={300} strokeWidth={0.5} className="text-emerald-900" />
                    </div>
                    <motion.h2
                        whileInView={{ opacity: 1, scale: 1 }}
                        initial={{ opacity: 0, scale: 0.9 }}
                        className="text-2xl sm:text-3xl md:text-4xl font-black text-emerald-900 mb-6 relative z-10"
                    >
                        {t('ctaTitle')}
                    </motion.h2>
                    <p className="text-slate-500 font-medium mb-10 max-w-xl mx-auto relative z-10">
                        {t('ctaDesc')}
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-emerald-900 text-white px-6 py-4 md:px-10 rounded-[2rem] font-black shadow-2xl relative z-10 flex items-center gap-3 mx-auto text-sm sm:text-base"
                    >
                        {t('ctaButton')}
                        <ChevronRight size={20} />
                    </motion.button>
                </section>
            </main>

            <footer className="py-12 pb-28 sm:pb-12 border-t border-slate-100 bg-white/50 flex flex-col items-center gap-4">
                <Logo textSize="text-xs" iconSize={12} className="opacity-50" />
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">BioJaratman Platform © 2026</p>
            </footer>

            <MobileBottomNav />
        </div>
    );
}
