"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    BookOpen, TrendingUp, Clock, User, ChevronRight,
    Star, Trophy, Flame, Zap, StickyNote, Calendar,
    Target, Brain, Play, ArrowRight, CheckCircle2, Dna,
    MapPin, BarChart3, Award, Sparkles, Lock, Swords, Book, Gamepad2
} from "lucide-react";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/routing";
import { useUser, UserButton } from "@clerk/nextjs";
import { getDashboardData } from "@/actions/dashboard";
import { recordUserActivity } from "@/actions/gamification";
import {
    Radar, RadarChart, PolarGrid,
    PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer
} from 'recharts';

interface DashboardData {
    level: number;
    levelTitle: string;
    xp: number;
    streak: number;
    studyTime: string;
    isPremium: boolean;
    isAllCompleted?: boolean;
    activeCourses: {
        id: string;
        title: string;
        progress: number;
        total: number;
        completed: number;
        color: string;
    }[];
    radarData: { subject: string; A: number; fullMark: number }[];
    recentNotes: any[];
}

import { isSparkDemoSession } from "@/lib/demo-auth";

const SPARK_VIP_DATA_KG: DashboardData = {
    level: 5,
    levelTitle: "Биолог-Окумуштуу (VIP)",
    xp: 1450,
    streak: 7,
    studyTime: "14 саат 30 мин",
    isPremium: true,
    isAllCompleted: false,
    activeCourses: [
        {
            id: "generalBiology",
            title: "Жалпы биология (Цитология & Генетика)",
            progress: 80,
            total: 10,
            completed: 8,
            color: "bg-emerald-600"
        },
        {
            id: "botany",
            title: "Ботаника жана өсүмдүктөр дүйнөсү",
            progress: 60,
            total: 10,
            completed: 6,
            color: "bg-teal-600"
        },
        {
            id: "zoology",
            title: "Зоология жана жаныбарлар дүйнөсү",
            progress: 40,
            total: 10,
            completed: 4,
            color: "bg-indigo-600"
        }
    ],
    radarData: [
        { subject: "Цитология", A: 92, fullMark: 100 },
        { subject: "Генетика", A: 88, fullMark: 100 },
        { subject: "Эволюция", A: 75, fullMark: 100 },
        { subject: "Экология", A: 82, fullMark: 100 },
        { subject: "Анатомия", A: 90, fullMark: 100 },
        { subject: "Ботаника", A: 85, fullMark: 100 },
    ],
    recentNotes: [
        {
            id: "note-1",
            content: "ДНКнын комплементардуулук принциби: Аденин дайыма Тимин менен (2 суутектик байланыш), Гуанин дайыма Цитозин менен (3 суутектик байланыш) жупташат.",
            createdAt: new Date().toISOString()
        },
        {
            id: "note-2",
            content: "Митоз 4 фазадан турат: Профаза, Метафаза, Анафаза, Телофаза.",
            createdAt: new Date(Date.now() - 86400000).toISOString()
        }
    ]
};

const SPARK_VIP_DATA_RU: DashboardData = {
    level: 5,
    levelTitle: "Биолог-Учёный (VIP)",
    xp: 1450,
    streak: 7,
    studyTime: "14 ч. 30 мин.",
    isPremium: true,
    isAllCompleted: false,
    activeCourses: [
        {
            id: "generalBiology",
            title: "Общая биология (Цитология & Генетика)",
            progress: 80,
            total: 10,
            completed: 8,
            color: "bg-emerald-600"
        },
        {
            id: "botany",
            title: "Ботаника и царство растений",
            progress: 60,
            total: 10,
            completed: 6,
            color: "bg-teal-600"
        },
        {
            id: "zoology",
            title: "Зоология и царство животных",
            progress: 40,
            total: 10,
            completed: 4,
            color: "bg-indigo-600"
        }
    ],
    radarData: [
        { subject: "Цитология", A: 92, fullMark: 100 },
        { subject: "Генетика", A: 88, fullMark: 100 },
        { subject: "Эволюция", A: 75, fullMark: 100 },
        { subject: "Экология", A: 82, fullMark: 100 },
        { subject: "Анатомия", A: 90, fullMark: 100 },
        { subject: "Ботаника", A: 85, fullMark: 100 },
    ],
    recentNotes: [
        {
            id: "note-1",
            content: "Принцип комплементарности ДНК: Аденин связывается с Тимином (2 водородные связи), Гуанин с Цитозином (3 водородные связи).",
            createdAt: new Date().toISOString()
        },
        {
            id: "note-2",
            content: "Фазы митоза: Профаза, Метафаза, Анафаза, Телофаза.",
            createdAt: new Date(Date.now() - 86400000).toISOString()
        }
    ]
};

const TODAY_TASKS_KG = [
    { id: 1, title: "Клетканын химиялык курамы", category: "Цитология", duration: "25 мин", xp: 100, href: "/courses/generalBiology/gb-l1" },
    { id: 2, title: "Белоктор жана аминокислоталар", category: "Биохимия", duration: "20 мин", xp: 150, href: "/courses/generalBiology/gb-l2" },
];
const TODAY_TASKS_RU = [
    { id: 1, title: "Химический состав клетки", category: "Цитология", duration: "25 мин", xp: 100, href: "/courses/generalBiology/gb-l1" },
    { id: 2, title: "Белки и аминокислоты", category: "Биохимия", duration: "20 мин", xp: 150, href: "/courses/generalBiology/gb-l2" },
];

const STREAK_DAYS_KG = ["Дш", "Шш", "Шр", "Бш", "Жм", "Иш", "Жк"];
const STREAK_DAYS_RU = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function DailyPlanCard({ appData }: { appData: DashboardData }) {
    const locale = useLocale();
    const isRu = locale === "ru";
    const TODAY_TASKS = isRu ? TODAY_TASKS_RU : TODAY_TASKS_KG;
    const [taskDone, setTaskDone] = useState<number[]>([]);
    const totalXP = TODAY_TASKS.reduce((s, t) => s + t.xp, 0);
    const doneXP = TODAY_TASKS.filter(t => taskDone.includes(t.id)).reduce((s, t) => s + t.xp, 0);
    const progress = Math.round((doneXP / totalXP) * 100);

    return (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            {/* Card Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6">
                <div className="flex items-center justify-between mb-3">
                    <div>
                        <p className="text-emerald-200 text-xs font-bold uppercase tracking-wider">{isRu ? "Сегодняшний план" : "Бүгүнкү план"}</p>
                        <h2 className="text-white text-lg font-black mt-0.5">{isRu ? "Ваша дневная цель" : "Күндүк максатыңыз"}</h2>
                    </div>
                    <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                        <Calendar size={20} className="text-white"/>
                    </div>
                </div>
                {/* Progress */}
                <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-emerald-200">
                        <span>{doneXP}/{totalXP} XP</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-white rounded-full"
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                        />
                    </div>
                </div>
            </div>

            {/* Tasks */}
            <div className="p-4 space-y-3">
                {TODAY_TASKS.map((task) => {
                    const done = taskDone.includes(task.id);
                    return (
                        <div key={task.id} className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all ${done ? "border-emerald-200 bg-emerald-50" : "border-slate-100 hover:border-emerald-200"}`}>
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${done ? "bg-emerald-500" : "bg-slate-100"}`}>
                                {done ? <CheckCircle2 size={18} className="text-white"/> : <BookOpen size={16} className="text-slate-400"/>}
                            </div>
                            <div className="flex-1 min-w-0 pr-1">
                                <p className={`text-[11px] font-black uppercase tracking-wider ${done ? "text-emerald-600" : "text-slate-400"}`}>{task.category}</p>
                                <p className={`text-sm font-bold leading-snug line-clamp-2 ${done ? "text-emerald-800 line-through opacity-60" : "text-slate-800"}`}>{task.title}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[10px] font-bold text-amber-500">+{task.xp}xp</span>
                                {!done ? (
                                    <Link
                                        href={task.href}
                                        className="w-8 h-8 bg-emerald-600 rounded-xl flex items-center justify-center hover:bg-emerald-500 transition-colors"
                                    >
                                        <Play size={12} className="fill-white text-white"/>
                                    </Link>
                                ) : (
                                    <button
                                        onClick={() => setTaskDone(p => p.filter(id => id !== task.id))}
                                        className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 hover:bg-emerald-200 transition-colors text-xs font-black"
                                    >
                                        ✓
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
                <div className="pt-2 text-center">
                    <p className="text-[11px] text-slate-400 font-semibold flex items-center justify-center gap-1.5 bg-slate-50 py-2.5 px-3 rounded-xl border border-slate-100">
                        <span>🎯</span>
                        <span>
                            {isRu 
                                ? "Проходите уроки и тесты, чтобы закрывать ежедневные задачи" 
                                : "Күндөлүк планды аткаруу үчүн сабактарды окуп, тесттен өтүңүз"}
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}

function StreakCard({ streak }: { streak: number }) {
    const locale = useLocale();
    const isRu = locale === "ru";
    const STREAK_DAYS = isRu ? STREAK_DAYS_RU : STREAK_DAYS_KG;
    const today = new Date().getDay();
    // 0=Sun, remap to Mon-Sun
    const todayIdx = today === 0 ? 6 : today - 1;

    return (
        <div className="bg-gradient-to-br from-orange-500 to-rose-500 rounded-3xl p-5 text-white shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
                <div>
                    <p className="text-orange-200 text-xs font-bold uppercase tracking-wider">{isRu ? "Серия" : "Серия"}</p>
                    <p className="text-2xl font-black">{streak} {isRu ? "Дней 🔥" : "Күн 🔥"}</p>
                </div>
                <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                    <Flame size={20} className="text-white"/>
                </div>
            </div>
            <div className="flex gap-1 sm:gap-1.5 justify-between">
                {STREAK_DAYS.map((day, i) => (
                    <div key={day} className="flex-1 flex flex-col items-center gap-1">
                        <div className={`w-full max-w-[36px] aspect-square rounded-xl flex items-center justify-center text-[10px] sm:text-xs font-black transition-all ${
                            i < todayIdx
                                ? "bg-white text-orange-600 shadow-xs"
                                : i === todayIdx
                                    ? "bg-white/30 border-2 border-white text-white"
                                    : "bg-white/10 text-orange-200"
                        }`}>
                            {i < todayIdx ? "✓" : day[0]}
                        </div>
                        <span className="text-[9px] sm:text-[10px] text-orange-100 font-bold">{day}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function XPCard({ xp, level, levelTitle }: { xp: number; level: number; levelTitle: string }) {
    const locale = useLocale();
    const isRu = locale === "ru";
    const nextLevel = Math.pow(level + 1, 2) * 100;
    const progress = Math.min(100, (xp / nextLevel) * 100);
    const remaining = Math.max(0, nextLevel - xp);

    return (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 relative overflow-hidden">
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-emerald-50 rounded-full"/>
            <div className="absolute -top-2 -right-2 w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                <Zap size={24} className="text-emerald-500"/>
            </div>
            <div className="relative">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{isRu ? "Опыт" : "Тажрыйба"}</p>
                <p className="text-3xl font-black text-slate-900">{xp.toLocaleString()} XP</p>
                <p className="text-sm text-emerald-600 font-bold mt-0.5">{levelTitle} · {level}-{isRu ? "уровень" : "деңгээл"}</p>
                <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-400">
                        <span>{isRu ? "До следующего уровня" : "Кийинки деңгээлге"}</span>
                        <span>{remaining.toLocaleString()} XP</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function DashboardPage() {
    const { user, isLoaded, isSignedIn } = useUser();
    const [appData, setAppData] = useState<DashboardData | null>(null);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<"plan" | "progress" | "skills">("plan");
    const [isDemo, setIsDemo] = useState(false);
    const router = useRouter();
    const locale = useLocale();
    const isRu = locale === "ru";

    const isAdmin = user?.publicMetadata?.role === "admin";
    const isPremium = isDemo || isAdmin || user?.publicMetadata?.isPremium === true || (appData as any)?.user?.isPremium === true;

    useEffect(() => {
        const demo = isSparkDemoSession();
        setIsDemo(demo);
        if (demo) {
            setAppData(isRu ? SPARK_VIP_DATA_RU : SPARK_VIP_DATA_KG);
            setIsLoadingData(false);
            return;
        }
        if (isLoaded && !isSignedIn) {
            router.push("/login");
        }
    }, [isLoaded, isSignedIn, router, isRu]);

    useEffect(() => {
        if (isDemo) return;
        if (isLoaded && isSignedIn && user) {
            const fetchData = async () => {
                await recordUserActivity();
                const result = await getDashboardData();
                if (result.success && result.data) {
                    setAppData(result.data as any);
                } else {
                    setError(result.error || (isRu ? "Загрузка данных..." : "Маалымат жүктөлүп жатат."));
                }
                setIsLoadingData(false);
            };
            fetchData();
        }
    }, [isDemo, isLoaded, isSignedIn, user, isRu]);

    useEffect(() => {
        if (isDemo) return;
        if (isLoaded && isSignedIn && !isLoadingData && !isPremium) {
            router.replace("/quiz/diagnostic");
        }
    }, [isDemo, isLoaded, isSignedIn, isLoadingData, isPremium, router]);

    if (!isDemo && (!isLoaded || isLoadingData)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center">
                        <Dna size={24} className="text-white animate-pulse"/>
                    </div>
                    <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"/>
                    <p className="text-slate-400 text-sm font-bold">{isRu ? "Загрузка..." : "Жүктөлүп жатат..."}</p>
                </div>
            </div>
        );
    }

    if ((!user && !isDemo) || !appData) return null;

    const displayName = isDemo ? "Gemini Spark (VIP)" : (user?.firstName || (isRu ? "Пользователь" : "Колдонуучу"));

    const daysUntilOrt = (() => {
        const now = new Date();
        let target = new Date(now.getFullYear(), 4, 18);
        if (now.getTime() > target.getTime()) target = new Date(now.getFullYear() + 1, 4, 18);
        return Math.max(1, Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    })();

    const tabs = [
        { key: "plan", label: isRu ? "Сегодняшний план" : "Бүгүнкү план", icon: Calendar },
        { key: "progress", label: isRu ? "Прогресс" : "Прогресс", icon: BarChart3 },
        { key: "skills", label: isRu ? "Навыки" : "Жөндөмдөр", icon: Brain },
    ] as const;

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Desktop Top Header */}
            <div className="bg-white border-b border-slate-100 sticky top-0 z-30 px-6 py-4 hidden md:block">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-xs">
                            <Dna size={20} className="text-white"/>
                        </div>
                        <div>
                            <h1 className="text-sm font-black text-slate-900">{isRu ? `Добро пожаловать, ${displayName}! 👋` : `Кош келиңиз, ${displayName}! 👋`}</h1>
                            <p className="text-[11px] text-slate-400 font-bold">{appData.levelTitle} · {appData.level}-{isRu ? "уровень" : "деңгээл"}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="bg-rose-50 border border-rose-150 text-rose-600 px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-black text-xs shadow-xs">
                            <span className="text-sm">🎯</span>
                            <span>{isRu ? `До ОРТ: ${daysUntilOrt} дн.` : `ЖРТга: ${daysUntilOrt} күн`}</span>
                        </div>
                        <LanguageSwitcher />
                        <div className="bg-orange-50 border border-orange-100 text-orange-600 px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-black text-sm">
                            <Flame size={16} className="fill-orange-500"/>
                            {appData.streak}
                        </div>
                        <div className="bg-amber-50 border border-amber-100 text-amber-600 px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-black text-sm">
                            <Zap size={16} className="fill-amber-400"/>
                            {appData.xp.toLocaleString()}
                        </div>
                        {isDemo ? (
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-xs">
                                G
                            </div>
                        ) : (
                            <UserButton/>
                        )}
                    </div>
                </div>
            </div>

            <main className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 pb-28 md:pb-8">
                {/* Mobile Welcome & Quick Stats */}
                <div className="md:hidden bg-white border border-slate-100 rounded-3xl p-4 shadow-xs flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-xs shrink-0">
                            <Dna size={20} />
                        </div>
                        <div>
                            <h1 className="text-sm font-black text-slate-900 leading-tight">
                                {isRu ? `Привет, ${displayName}! 👋` : `Салам, ${displayName}! 👋`}
                            </h1>
                            <p className="text-[11px] text-slate-400 font-bold">{appData.levelTitle} · {appData.level}-{isRu ? "ур." : "деңгээл"}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="bg-rose-50 border border-rose-100 text-rose-600 px-2 py-1 rounded-xl flex items-center gap-1 font-black text-xs">
                            <span>🎯</span>
                            <span>{isRu ? `${daysUntilOrt} дн.` : `${daysUntilOrt} күн`}</span>
                        </div>
                        <div className="bg-orange-50 border border-orange-100 text-orange-600 px-2.5 py-1 rounded-xl flex items-center gap-1 font-black text-xs">
                            <Flame size={14} className="fill-orange-500"/>
                            {appData.streak}
                        </div>
                        <div className="bg-amber-50 border border-amber-100 text-amber-600 px-2.5 py-1 rounded-xl flex items-center gap-1 font-black text-xs">
                            <Zap size={14} className="fill-amber-400"/>
                            {appData.xp.toLocaleString()}
                        </div>
                    </div>
                </div>

                {/* Top Stats Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <XPCard xp={appData.xp} level={appData.level} levelTitle={appData.levelTitle}/>
                    <StreakCard streak={appData.streak}/>
                </div>

                {/* Tab Navigation */}
                <div className="bg-white rounded-2xl border border-slate-100 p-1.5 flex gap-1 shadow-xs">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-black transition-all ${
                                    activeTab === tab.key
                                        ? "bg-emerald-600 text-white shadow-sm"
                                        : "text-slate-400 hover:text-slate-700"
                                }`}
                            >
                                <Icon size={14}/>
                                <span className="inline">{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Tab Content */}
                <AnimatePresence mode="wait">
                    {activeTab === "plan" && (
                        <motion.div
                            key="plan"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className="space-y-4"
                        >
                            <DailyPlanCard appData={appData}/>

                            {/* Mini-Games Section Header */}
                            <div className="flex items-center justify-between pt-1">
                                <div className="flex items-center gap-2">
                                    <Gamepad2 size={18} className="text-purple-600" />
                                    <h3 className="font-black text-sm text-slate-900">{isRu ? "Игры и Развлечения" : "Оюн-зоок (Мини-оюндар)"}</h3>
                                </div>
                                <Link href="/games" className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                                    <span>{isRu ? "Все игры" : "Бардык оюндар"}</span>
                                    <ChevronRight size={14} />
                                </Link>
                            </div>

                            {/* Mini-Games Grid: 1v1 Battle & DNA Master */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* 1v1 PvP Battle Banner */}
                                <Link href="/battle" className="block relative overflow-hidden rounded-3xl p-4 sm:p-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md hover:shadow-lg transition-all group">
                                    <div className="absolute top-0 right-0 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none group-hover:scale-110 transition-transform" />
                                    <div className="relative flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shrink-0">
                                                <Swords size={22} className="text-white group-hover:rotate-12 transition-transform" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-black text-sm text-white">{isRu ? "1v1 Баттл" : "1v1 Батл"}</span>
                                                    <span className="px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 rounded-full shadow-2xs">PvP</span>
                                                </div>
                                                <p className="text-emerald-100 text-xs mt-0.5 line-clamp-1">{isRu ? "Сразись с другом или ботом!" : "Досуң же бот менен жарыш!"}</p>
                                            </div>
                                        </div>
                                        <div className="w-8 h-8 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center text-white group-hover:translate-x-1 transition-transform shrink-0">
                                            <ChevronRight size={16} />
                                        </div>
                                    </div>
                                </Link>

                                {/* DNA Master Game Banner */}
                                <Link href="/dna-game" className="block relative overflow-hidden rounded-3xl p-4 sm:p-5 bg-gradient-to-r from-teal-600 to-emerald-700 text-white shadow-md hover:shadow-lg transition-all group">
                                    <div className="absolute top-0 right-0 w-36 h-36 bg-amber-400/15 rounded-full blur-2xl pointer-events-none group-hover:scale-110 transition-transform" />
                                    <div className="relative flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shrink-0">
                                                <Dna size={22} className="text-white group-hover:rotate-45 transition-transform" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-black text-sm text-white">{isRu ? "ДНК-Мастер" : "ДНК-Мастер"}</span>
                                                    <span className="px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 rounded-full shadow-2xs">{isRu ? "Оюн" : "Жаңы"}</span>
                                                </div>
                                                <p className="text-emerald-100 text-xs mt-0.5 line-clamp-1">{isRu ? "Собери спираль на скорость!" : "Спиралды ылдамдыкка жый!"}</p>
                                            </div>
                                        </div>
                                        <div className="w-8 h-8 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center text-white group-hover:translate-x-1 transition-transform shrink-0">
                                            <ChevronRight size={16} />
                                        </div>
                                    </div>
                                </Link>
                            </div>

                            {/* Quick Links */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <Link href="/roadmap" className="bg-emerald-600 hover:bg-emerald-700 rounded-2xl p-4 text-white flex flex-col justify-between min-h-[96px] shadow-sm transition-all group">
                                    <MapPin size={22} className="group-hover:scale-110 transition-transform text-emerald-200"/>
                                    <div>
                                        <p className="font-black text-sm">{isRu ? "Обучение" : "Окуу планым"}</p>
                                        <p className="text-emerald-200 text-[11px]">{isRu ? "Личный план" : "Жекече график"}</p>
                                    </div>
                                </Link>
                                <Link href="/courses" className="bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl p-4 flex flex-col justify-between min-h-[96px] shadow-xs transition-all group">
                                    <BookOpen size={22} className="text-slate-600 group-hover:text-emerald-600 transition-colors"/>
                                    <div>
                                        <p className="font-black text-sm text-slate-900">{isRu ? "Все уроки" : "Бардык сабактар"}</p>
                                        <p className="text-slate-400 text-[11px]">{isRu ? "10 сабак" : "10 интерактивдүү"}</p>
                                    </div>
                                </Link>
                                <Link href="/olympiad" className="bg-gradient-to-tr from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-2xl p-4 text-slate-950 flex flex-col justify-between min-h-[96px] shadow-sm shadow-amber-500/20 transition-all group">
                                    <Award size={22} className="text-slate-950 group-hover:scale-110 transition-transform"/>
                                    <div>
                                        <p className="font-black text-sm">{isRu ? "Олимпиады" : "Олимпиадалар"}</p>
                                        <p className="text-amber-950/80 font-bold text-[11px]">{isRu ? "testing.kg базасы" : "testing.kg базасы"}</p>
                                    </div>
                                </Link>
                                <Link href="/dictionary" className="bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl p-4 flex flex-col justify-between min-h-[96px] shadow-xs transition-all group">
                                    <Book size={22} className="text-slate-600 group-hover:text-emerald-600 transition-colors"/>
                                    <div>
                                        <p className="font-black text-sm text-slate-900">{isRu ? "Био-словарь" : "Биология сөздүгү"}</p>
                                        <p className="text-slate-400 text-[11px]">{isRu ? "Термины и квиз" : "Терминдер & квиз"}</p>
                                    </div>
                                </Link>
                            </div>

                            {/* Notes Preview */}
                            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-black text-slate-900 text-sm">{isRu ? "Заметки" : "Жазуулар"}</h3>
                                    <Link href="/notes" className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-0.5">
                                        {isRu ? "Все" : "Баары"} <ChevronRight size={12}/>
                                    </Link>
                                </div>
                                {appData.recentNotes.length > 0 ? (
                                    <div className="space-y-2">
                                        {appData.recentNotes.slice(0, 2).map((note) => (
                                            <div key={note.id} className="p-3 bg-amber-50 rounded-2xl border border-amber-100">
                                                <p className="text-sm text-slate-700 font-medium line-clamp-2 italic">"{note.content}"</p>
                                                <p className="text-[10px] text-slate-400 font-bold mt-1">
                                                    {new Date(note.createdAt).toLocaleDateString(isRu ? "ru-RU" : "ky-KG")}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-6 text-slate-400">
                                        <StickyNote size={28} className="mx-auto mb-2 opacity-40"/>
                                        <p className="text-sm font-bold">{isRu ? "Пока заметок нет" : "Азырынча жазуулар жок"}</p>
                                        <p className="text-xs mt-0.5">{isRu ? "Вы можете добавлять заметки во время урока" : "Сабак учурунда жазуу кошо аласыз"}</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {activeTab === "progress" && (
                        <motion.div
                            key="progress"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className="space-y-4"
                        >
                            {/* Stat Cards */}
                            <div className="grid grid-cols-2 gap-3">
                                <StatMini
                                    icon={<TrendingUp size={18} className="text-emerald-500"/>}
                                    label={isRu ? "Завершенных уроков" : "Бүткөрүлгөн сабак"}
                                    value={appData.activeCourses.reduce((s, c) => s + c.completed, 0)}
                                    color="bg-emerald-50"
                                />
                                <StatMini
                                    icon={<Clock size={18} className="text-blue-500"/>}
                                    label={isRu ? "Время обучения" : "Окуган убакыт"}
                                    value={appData.studyTime}
                                    color="bg-blue-50"
                                />
                            </div>

                            {/* Courses Progress */}
                            <h3 className="font-black text-slate-900 text-sm">{isRu ? "Прогресс уроков" : "Сабактардын прогресси"}</h3>
                            <div className="space-y-3">
                                {appData.activeCourses.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        whileHover={{ y: -2 }}
                                        className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all"
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-2xl ${item.color} flex items-center justify-center text-white shrink-0`}>
                                                    <BookOpen size={18}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-black text-slate-900 text-sm truncate max-w-[160px]">{item.title}</h4>
                                                    <p className="text-xs text-slate-400 font-medium">{item.completed}/{item.total} {isRu ? "урок" : "сабак"}</p>
                                                </div>
                                            </div>
                                            <span className="text-xl font-black text-slate-900">{item.progress}%</span>
                                        </div>
                                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${item.progress}%` }}
                                                transition={{ duration: 1, ease: "easeOut" }}
                                                className={`h-full ${item.color} rounded-full`}
                                            />
                                        </div>
                                        <div className="mt-3 flex justify-end">
                                            <Link href={`/courses/${item.id}`} className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline">
                                             {item.progress === 100 ? (isRu ? "Повторить" : "Кайра көрүү") : (isRu ? "Продолжить" : "Улантуу")} <ChevronRight size={12}/>
                                            </Link>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {activeTab === "skills" && (
                        <motion.div
                            key="skills"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className="space-y-4"
                        >
                            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                                <h3 className="font-black text-slate-900 mb-4">{isRu ? "Сеть навыков" : "Жөндөмдөр желеси"}</h3>
                                <div className="h-[280px]">
                                    {appData.radarData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={appData.radarData}>
                                                <PolarGrid stroke="#f1f5f9"/>
                                                <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: 11, fontWeight: "bold" }}/>
                                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false}/>
                                                <Radar name={isRu ? "Навык" : "Жөндөм"} dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.35}/>
                                            </RadarChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-2xl">
                                            <Brain size={36} className="text-slate-300 mb-3"/>
                                            <p className="font-bold text-slate-500">{isRu ? "Начните проходить тесты" : "Тест тапшырып баштаңыз"}</p>
                                            <p className="text-xs text-slate-400 mt-1">{isRu ? "Сеть появится после прохождения тестов по категориям" : "Категориялардан тест өткөндөн кийин желе пайда болот"}</p>
                                            <Link href="/courses" className="mt-4 px-4 py-2 bg-emerald-600 text-white text-xs font-black rounded-xl hover:bg-emerald-500 transition-colors">
                                                {isRu ? "Начать →" : "Баштоо →"}
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>


                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}

function StatMini({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: any; color: string }) {
    return (
        <motion.div
            whileHover={{ y: -2 }}
            className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3"
        >
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center shrink-0`}>{icon}</div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{label}</p>
                <p className="text-lg font-black text-slate-900">{value}</p>
            </div>
        </motion.div>
    );
}
