"use client";

import React, { useState, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/routing";
import { 
    Lock, Check, Play, Star, BookOpen, ChevronRight,
    Trophy, Dna, Clock, Target, Flame, Zap, Calendar,
    Brain, ArrowRight, CheckCircle2, RotateCcw, Loader2,
    Sparkles, Gift, MapPin, X
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { 
    REAL_PLATFORM_LESSONS, 
    buildStudyPlanLocally, 
    StudyPlan, 
    DiagnosticParams 
} from "@/lib/constants/lessons";
import { generatePersonalizedStudyPlan } from "@/actions/study-plan";
import { checkUserIsPremium } from "@/actions/access";
import { useUser } from "@clerk/nextjs";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "@/components/Logo";
import { useLocale } from "next-intl";
import MobileBottomNav from "@/components/MobileBottomNav";
import { isSparkDemoSession } from "@/lib/demo-auth";

const GOAL_MAP: Record<string, string> = {
    ort_grant: "ЖРТ Биология — Медицина Гранты",
    ort_pass: "ЖРТ Биология — Жалпы Тапшыруу",
    olympiad: "Биология Олимпиадасы",
    school: "Мектепте Биологиядан '5' Алуу",
};
const GOAL_MAP_RU: Record<string, string> = {
    ort_grant: "ОРТ Биология — Медицинский Грант",
    ort_pass: "ОРТ Биология — Общее Поступление",
    olympiad: "Олимпиада по Биологии",
    school: "Оценка '5' по Биологии в школе",
};

const LEVEL_MAP: Record<string, string> = {
    beginner: "Жаңы баштоочу",
    basic: "Негизги деңгээл",
    medium: "Орто деңгээл",
    advanced: "Жогорку деңгээл",
};
const LEVEL_MAP_RU: Record<string, string> = {
    beginner: "Начинающий",
    basic: "Базовый уровень",
    medium: "Средний уровень",
    advanced: "Высокий уровень",
};

const TIME_MAP: Record<string, string> = {
    "15": "15 мин/күн",
    "30": "30 мин/күн",
    "60": "1 саат+/күн",
};
const TIME_MAP_RU: Record<string, string> = {
    "15": "15 мин/день",
    "30": "30 мин/день",
    "60": "1 час+/день",
};

const TASK_ICONS: Record<string, any> = {
    lesson: BookOpen,
    quiz: Brain,
    review: RotateCcw,
    practice: Target,
};
const TASK_COLORS: Record<string, string> = {
    lesson: "bg-emerald-100 text-emerald-700",
    quiz: "bg-purple-100 text-purple-700",
    review: "bg-amber-100 text-amber-700",
    practice: "bg-blue-100 text-blue-700",
};
const TASK_LABELS: Record<string, string> = {
    lesson: "Сабак",
    quiz: "Тест",
    review: "Кайталоо",
    practice: "Машыгуу",
};

function RoadmapContent() {
    const { user, isLoaded } = useUser();
    const searchParams = useSearchParams();
    const router = useRouter();
    const locale = useLocale();
    const isRu = locale === "ru";

    const [isPremiumChecked, setIsPremiumChecked] = useState<boolean | null>(null);
    const [viewMode, setViewMode] = useState<"duolingo" | "weekly">("duolingo");
    const [selectedLessonModal, setSelectedLessonModal] = useState<any | null>(null);
    const [chestRewardModal, setChestRewardModal] = useState<string | null>(null);

    // Track completed lessons and days dynamically
    const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
    const [completedDays, setCompletedDays] = useState<number[]>([]);

    useEffect(() => {
        let isMounted = true;
        async function verifyPremium() {
            if (isSparkDemoSession()) {
                if (isMounted) setIsPremiumChecked(true);
                return;
            }

            const isAdmin = user?.publicMetadata?.role === "admin";
            const clerkIsPremium = user?.publicMetadata?.isPremium === true;
            
            if (isAdmin || clerkIsPremium) {
                if (isMounted) setIsPremiumChecked(true);
                return;
            }

            const dbPremium = await checkUserIsPremium();
            if (isMounted) setIsPremiumChecked(dbPremium || isAdmin || false);
        }
        if (isLoaded) {
            verifyPremium();
        }
        return () => { isMounted = false; };
    }, [isLoaded, user]);

    useEffect(() => {
        if (isSparkDemoSession()) return;
        if (isLoaded && isPremiumChecked === false) {
            router.replace("/quiz/diagnostic");
        }
    }, [isLoaded, isPremiumChecked, router]);

    // Read real completed lessons from localStorage and DB
    const syncProgress = () => {
        try {
            const raw = localStorage.getItem("completedLessons");
            const doneIds: string[] = [];
            if (raw) {
                const parsed = JSON.parse(raw);
                Object.values(parsed).forEach((arr: any) => {
                    if (Array.isArray(arr)) doneIds.push(...arr);
                });
            }
            setCompletedLessonIds(doneIds);

            // Map to completed lesson day IDs (1..10)
            const daysDone: number[] = [];
            REAL_PLATFORM_LESSONS.forEach((l) => {
                if (doneIds.includes(l.lessonId)) {
                    daysDone.push(l.id);
                }
            });
            setCompletedDays(daysDone);
        } catch (e) {
            console.warn("[PROGRESS_SYNC_WARN]", e);
        }
    };

    useEffect(() => {
        syncProgress();
        window.addEventListener("storage", syncProgress);
        return () => window.removeEventListener("storage", syncProgress);
    }, []);

    const goal = searchParams.get("goal") || "ort_pass";
    const time = searchParams.get("time") || "30";
    const level = searchParams.get("level") || "basic";
    const weakRaw = searchParams.get("weak") || "";
    const weakTopics = weakRaw ? weakRaw.split(",").filter(Boolean) : [];
    const examDate = searchParams.get("exam") || "3months";

    const activeGoalMap = isRu ? GOAL_MAP_RU : GOAL_MAP;
    const activeLevelMap = isRu ? LEVEL_MAP_RU : LEVEL_MAP;
    const activeTimeMap = isRu ? TIME_MAP_RU : TIME_MAP;

    const paramsObj: DiagnosticParams = {
        goal: activeGoalMap[goal] || goal,
        targetScore: goal,
        weakTopics,
        dailyTime: time,
        examDate,
        level,
        locale,
    };

    const [plan, setPlan] = useState<StudyPlan>(() => buildStudyPlanLocally(paramsObj, undefined, locale));
    const [activeWeek, setActiveWeek] = useState(0);

    useEffect(() => {
        let isMounted = true;
        const generateAIQuote = async () => {
            try {
                const result = await generatePersonalizedStudyPlan(paramsObj);
                if (isMounted && result && result.plan) {
                    setPlan(result.plan);
                }
            } catch (err) {
                console.warn("[AI_STUDY_PLAN_NOTICE]", err);
            }
        };
        generateAIQuote();
        return () => { isMounted = false; };
    }, [goal, time, level, weakRaw, examDate, locale]);

    if (!isLoaded || isPremiumChecked === null || isPremiumChecked === false) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const goalLabel = activeGoalMap[goal] || goal;
    const timeLabel = activeTimeMap[time] || `${time} ${isRu ? "мин/день" : "мин/күн"}`;
    const levelLabel = activeLevelMap[level] || level;

    const weeks = plan?.weeks || [];
    const currentWeekPlan = weeks[activeWeek] || weeks[0];
    const totalXP = REAL_PLATFORM_LESSONS.reduce((s, l) => s + (l.xp || 0), 0);

    // Calculate current active node in Duolingo path
    // Day 1 is always unlocked. Next day is unlocked if previous day is done.
    const isDayUnlocked = (dayId: number) => {
        if (dayId === 1) return true;
        return completedDays.includes(dayId - 1);
    };

    // Current active day is the first unlocked day that is not yet completed
    const currentActiveDayId = REAL_PLATFORM_LESSONS.find(l => !completedDays.includes(l.id))?.id || 10;

    // Node offsets for the winding Duolingo curve
    const getNodeOffsetClass = (index: number) => {
        const pattern = [
            "translate-x-0",       // 1. Center
            "-translate-x-10 sm:-translate-x-14", // 2. Left
            "translate-x-10 sm:translate-x-14",   // 3. Right
            "translate-x-0",       // 4. Center
            "-translate-x-10 sm:-translate-x-14", // 5. Left
            "translate-x-10 sm:translate-x-14",   // 6. Right
            "translate-x-0",       // 7. Center
            "-translate-x-10 sm:-translate-x-14", // 8. Left
            "translate-x-10 sm:translate-x-14",   // 9. Right
            "translate-x-0",       // 10. Center (Trophy)
        ];
        return pattern[index % pattern.length];
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] pb-24 sm:pb-12 text-slate-900 selection:bg-emerald-500 selection:text-white">
            {/* Header */}
            <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 px-3 sm:px-6 py-2.5 sm:py-3 shadow-xs">
                <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
                    <Link href="/" className="flex items-center gap-2 shrink-0">
                        <Logo showTextOnMobile={false} />
                    </Link>

                    {/* Gamification stats pill */}
                    <div className="flex items-center gap-2 sm:gap-3 bg-slate-100/90 px-3 py-1.5 rounded-full border border-slate-200/70 text-xs font-black">
                        <div className="flex items-center gap-1 text-amber-600" title="Серия">
                            <Flame size={15} className="fill-amber-500 text-amber-500 animate-bounce" />
                            <span>2 {isRu ? "дня" : "күн"}</span>
                        </div>
                        <div className="w-1 h-3 bg-slate-300 rounded-full" />
                        <div className="flex items-center gap-1 text-emerald-700" title="XP">
                            <Zap size={15} className="fill-emerald-500 text-emerald-500" />
                            <span>590 XP</span>
                        </div>
                        <div className="w-1 h-3 bg-slate-300 rounded-full" />
                        <div className="flex items-center gap-1 text-blue-600" title="Деңгээл">
                            <Trophy size={14} className="text-blue-500" />
                            <span>{completedDays.length}/10</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <LanguageSwitcher />
                        <Link href="/dashboard" className="text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors hidden sm:flex items-center gap-1">
                            {isRu ? "Кабинет" : "Кабинет"} <ChevronRight size={14}/>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
                {/* Hero Module Card */}
                <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 rounded-3xl p-5 sm:p-7 text-white shadow-xl shadow-emerald-700/15 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative space-y-3">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-emerald-100 text-[11px] font-black uppercase tracking-wider">
                            <Sparkles size={13} className="text-amber-300" />
                            <span>{isRu ? "Модуль 1 · Цитология и Биохимия" : "1-Модуль · Цитология жана Биохимия"}</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                            {isRu ? "Клетканын химиялык курамынан генетикага чейин" : "Клетканын химиялык курамынан генетикага чейин"}
                        </h1>
                        <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">
                            {goalLabel} · {levelLabel} · {timeLabel}
                        </p>

                        {/* Progress bar */}
                        <div className="pt-2 space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-black text-emerald-100">
                                <span>{isRu ? "Прогресс прохождения" : "Окуу прогресси"}</span>
                                <span>{Math.round((completedDays.length / 10) * 100)}% ({completedDays.length}/10 {isRu ? "уроков" : "сабак"})</span>
                            </div>
                            <div className="w-full h-3 bg-black/20 rounded-full overflow-hidden p-0.5">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.min(100, (completedDays.length / 10) * 100)}%` }}
                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                    className="h-full bg-gradient-to-r from-amber-300 to-amber-400 rounded-full shadow-sm"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* View Switcher Tabs */}
                <div className="flex items-center justify-center p-1 bg-slate-200/80 rounded-2xl max-w-sm mx-auto shadow-inner">
                    <button
                        onClick={() => setViewMode("duolingo")}
                        className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                            viewMode === "duolingo"
                                ? "bg-white text-emerald-700 shadow-sm"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        <Sparkles size={14} className={viewMode === "duolingo" ? "text-emerald-600" : ""} />
                        <span>{isRu ? "Путь Дуолинго" : "Дуолинго Жолу"}</span>
                    </button>
                    <button
                        onClick={() => setViewMode("weekly")}
                        className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                            viewMode === "weekly"
                                ? "bg-white text-emerald-700 shadow-sm"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        <Calendar size={14} className={viewMode === "weekly" ? "text-emerald-600" : ""} />
                        <span>{isRu ? "По неделям" : "Жумалык план"}</span>
                    </button>
                </div>

                {/* ============================================================== */}
                {/* 🎮 VIEW 1: DUOLINGO-STYLE INTERACTIVE GAMIFIED PATH            */}
                {/* ============================================================== */}
                {viewMode === "duolingo" && (
                    <div className="relative py-6 max-w-md mx-auto">
                        <div className="text-center mb-6">
                            <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                                {isRu ? "Нажимайте на этапы для прохождения" : "Өтүү үчүн этапты басыңыз"}
                            </span>
                        </div>

                        {/* Winding Nodes */}
                        <div className="flex flex-col items-center space-y-8 relative">
                            {REAL_PLATFORM_LESSONS.map((lesson, idx) => {
                                const dayId = lesson.id;
                                const isDone = completedDays.includes(dayId);
                                const isUnlocked = isDayUnlocked(dayId);
                                const isCurrent = dayId === currentActiveDayId;
                                const offsetClass = getNodeOffsetClass(idx);

                                return (
                                    <React.Fragment key={lesson.id}>
                                        <div className={`relative flex flex-col items-center ${offsetClass}`}>
                                            {/* Floating Start Tooltip above current active node */}
                                            {isCurrent && !isDone && (
                                                <motion.div
                                                    initial={{ y: -6, opacity: 0 }}
                                                    animate={{ y: [0, -6, 0], opacity: 1 }}
                                                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                                                    className="absolute -top-11 z-20 bg-amber-500 text-white font-black text-[11px] px-3 py-1 rounded-xl shadow-lg shadow-amber-500/30 whitespace-nowrap"
                                                >
                                                    {isRu ? "НАЧНИТЕ ЗДЕСЬ!" : "БУЛ ЖЕРДЕН БАШТАҢЫЗ!"}
                                                    <div className="w-2.5 h-2.5 bg-amber-500 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2" />
                                                </motion.div>
                                            )}

                                            {/* The 3D Chunky Circular Duolingo Node Button */}
                                            <motion.button
                                                whileTap={{ scale: isUnlocked ? 0.92 : 1 }}
                                                onClick={() => {
                                                    if (isUnlocked) {
                                                        setSelectedLessonModal(lesson);
                                                    }
                                                }}
                                                className={`w-20 h-20 sm:w-22 sm:h-22 rounded-full flex flex-col items-center justify-center transition-all relative select-none ${
                                                    isDone
                                                        ? "bg-gradient-to-b from-emerald-500 to-emerald-600 border-b-[6px] border-emerald-700 text-white shadow-lg shadow-emerald-500/25 active:translate-y-1 active:border-b-2"
                                                        : isCurrent
                                                            ? "bg-gradient-to-b from-amber-400 to-amber-500 border-b-[6px] border-amber-700 text-white shadow-xl shadow-amber-500/35 ring-4 ring-amber-300/80 ring-offset-2 active:translate-y-1 active:border-b-2"
                                                            : isUnlocked
                                                                ? "bg-gradient-to-b from-teal-500 to-teal-600 border-b-[6px] border-teal-800 text-white shadow-md active:translate-y-1 active:border-b-2"
                                                                : "bg-slate-200 border-b-[6px] border-slate-300 text-slate-400 cursor-not-allowed"
                                                }`}
                                            >
                                                {/* Node Icon */}
                                                {isDone ? (
                                                    <Check size={32} strokeWidth={3.5} className="text-white drop-shadow-sm" />
                                                ) : isCurrent ? (
                                                    <Star size={32} className="fill-white text-white drop-shadow-sm animate-pulse" />
                                                ) : isUnlocked ? (
                                                    <Play size={26} className="fill-white text-white translate-x-0.5" />
                                                ) : (
                                                    <Lock size={26} className="text-slate-400" />
                                                )}

                                                {/* Stage Number Badge */}
                                                <span className={`absolute -bottom-2 px-2 py-0.5 rounded-full text-[10px] font-black shadow-xs ${
                                                    isDone
                                                        ? "bg-emerald-800 text-emerald-100"
                                                        : isCurrent
                                                            ? "bg-amber-800 text-amber-100"
                                                            : isUnlocked
                                                                ? "bg-teal-800 text-teal-100"
                                                                : "bg-slate-300 text-slate-600"
                                                }`}>
                                                    {lesson.id}-этап
                                                </span>
                                            </motion.button>

                                            {/* Stars for completed stage */}
                                            {isDone && (
                                                <div className="flex items-center gap-0.5 mt-3 text-amber-400">
                                                    <Star size={13} className="fill-amber-400" />
                                                    <Star size={15} className="fill-amber-400" />
                                                    <Star size={13} className="fill-amber-400" />
                                                </div>
                                            )}

                                            {/* Lesson Title snippet */}
                                            <p className="text-center font-bold text-xs text-slate-700 max-w-[150px] mt-2 line-clamp-1">
                                                {lesson.title.replace(/^\d+-Этап: /, "")}
                                            </p>
                                        </div>

                                        {/* Milestone Treasure Chest after Lesson 3 and Lesson 6 */}
                                        {(lesson.id === 3 || lesson.id === 6) && (
                                            <div className="py-2 flex flex-col items-center">
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => setChestRewardModal(lesson.id === 3 ? "150 XP жана Коло Кубок 🏆" : "300 XP жана Күмүш Кубок 🥈")}
                                                    className={`w-14 h-14 rounded-2xl flex items-center justify-center border-b-[5px] shadow-md transition-all ${
                                                        completedDays.includes(lesson.id)
                                                            ? "bg-amber-400 border-amber-600 text-amber-950 animate-bounce"
                                                            : "bg-slate-200 border-slate-300 text-slate-400"
                                                    }`}
                                                >
                                                    <Gift size={26} />
                                                </motion.button>
                                                <span className="text-[10px] font-black uppercase text-amber-600 mt-1">
                                                    {completedDays.includes(lesson.id) ? (isRu ? "Сыйлык даяр!" : "Сыйлык даяр!") : (isRu ? "Бонус сандык" : "Бонус сандык")}
                                                </span>
                                            </div>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ============================================================== */}
                {/* 📋 VIEW 2: WEEKLY PLAN DETAIL                                 */}
                {/* ============================================================== */}
                {viewMode === "weekly" && (
                    <div className="space-y-6">
                        {/* Week Tabs */}
                        {weeks.length > 0 && (
                            <div>
                                <h2 className="text-base font-black text-slate-900 mb-3">{isRu ? "План по неделям" : "Жуманын планы"}</h2>
                                <div className="flex gap-2 overflow-x-auto pb-2">
                                    {weeks.map((week, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setActiveWeek(i)}
                                            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-black transition-all ${
                                                activeWeek === i
                                                    ? "bg-emerald-600 text-white shadow-md"
                                                    : "bg-white text-slate-500 border border-slate-200 hover:border-emerald-300"
                                            }`}
                                        >
                                            {isRu ? `${week.weekNumber}-я неделя` : `${week.weekNumber}-жума`}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Current Week Detail */}
                        {currentWeekPlan && (
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeWeek}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -12 }}
                                    className="space-y-4"
                                >
                                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                                                <Calendar size={20} className="text-emerald-600"/>
                                            </div>
                                            <div>
                                                <h3 className="font-black text-slate-900">{currentWeekPlan.theme}</h3>
                                                <p className="text-xs text-slate-400 mt-0.5">{currentWeekPlan.focus}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {currentWeekPlan.days.map((day, dayIdx) => {
                                        const isDone = completedDays.includes(day.day);
                                        return (
                                            <motion.div
                                                key={day.day}
                                                initial={{ opacity: 0, x: -8 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: dayIdx * 0.05 }}
                                                className={`bg-white rounded-2xl border-2 transition-all shadow-sm ${
                                                    isDone ? "border-emerald-300" : "border-slate-100 hover:border-emerald-200"
                                                }`}
                                            >
                                                <div className="flex items-center justify-between px-5 pt-4 pb-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs ${
                                                            isDone ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-600"
                                                        }`}>
                                                            {isDone ? <Check size={14} strokeWidth={3}/> : day.day}
                                                        </div>
                                                        <span className="font-black text-slate-900 text-sm">{day.dayLabel}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3 text-xs">
                                                        <span className="flex items-center gap-1 text-slate-400 font-bold">
                                                            <Clock size={12}/> {day.totalMinutes} мин
                                                        </span>
                                                        <span className="flex items-center gap-1 text-amber-500 font-bold">
                                                            <Star size={12} className="fill-amber-400"/> +{day.totalXP} XP
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="px-4 pb-4 space-y-2">
                                                    {day.tasks.map((task, ti) => {
                                                        const Icon = TASK_ICONS[task.type] || BookOpen;
                                                        const targetCourseId = task.courseId || "generalBiology";
                                                        const targetLessonId = task.lessonId || (REAL_PLATFORM_LESSONS[(day.day + ti) % REAL_PLATFORM_LESSONS.length]?.lessonId || "gb-l1");
                                                        const targetHref = task.type === "quiz"
                                                            ? `/courses/${targetCourseId}/${targetLessonId}/quiz`
                                                            : `/courses/${targetCourseId}/${targetLessonId}`;

                                                        return (
                                                            <div key={ti} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                                                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${TASK_COLORS[task.type]}`}>
                                                                    <Icon size={15}/>
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{TASK_LABELS[task.type] || task.type}</span>
                                                                    <p className="text-sm font-bold text-slate-800 truncate">{task.title}</p>
                                                                </div>
                                                                <div className="flex items-center gap-2 shrink-0">
                                                                    <span className="text-xs text-slate-400 font-bold">{task.duration}</span>
                                                                    <Link
                                                                        href={targetHref}
                                                                        className="w-8 h-8 bg-emerald-600 rounded-xl flex items-center justify-center hover:bg-emerald-500 transition-colors shadow-sm"
                                                                    >
                                                                        <Play size={12} className="fill-white text-white"/>
                                                                    </Link>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>

                                                <div className="px-4 pb-4">
                                                    {isDone ? (
                                                        <div className="w-full py-2 bg-emerald-50 text-emerald-700 text-xs font-bold text-center rounded-xl border border-emerald-200 flex items-center justify-center gap-1.5">
                                                            <Check size={14} className="text-emerald-600" /> {isRu ? "Этот урок и тест завершены!" : "Бул сабак жана тест аяктады!"}
                                                        </div>
                                                    ) : (
                                                        <div className="w-full py-2 bg-slate-50 text-slate-400 text-xs font-bold text-center rounded-xl border border-slate-100">
                                                            {isRu ? "🔒 Откроется после завершения урока" : "🔒 Сабакты толук окуганда автоматтык ачылат"}
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </motion.div>
                            </AnimatePresence>
                        )}
                    </div>
                )}

                {/* ============================================================== */}
                {/* 📚 MODULE 1: LESSONS CURRICULUM OVERVIEW                       */}
                {/* ============================================================== */}
                <div className="pt-4">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-base font-black text-slate-900">
                            {isRu ? "1-Модуль: Основные уроки общей биологии" : "1-Модуль: Жалпы биологиянын негизги сабактары"}
                        </h2>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                            10 {isRu ? "уроков" : "сабак"}
                        </span>
                    </div>

                    <div className="space-y-2.5">
                        {REAL_PLATFORM_LESSONS.map((lesson, idx) => {
                            const isDone = completedDays.includes(lesson.id);
                            const isUnlocked = isDayUnlocked(lesson.id);

                            return (
                                <motion.div
                                    key={lesson.id}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.03 }}
                                    className={`bg-white rounded-2xl border p-4 flex items-center gap-3 sm:gap-4 shadow-xs transition-all ${
                                        isDone
                                            ? "border-emerald-200/80 bg-emerald-50/20"
                                            : isUnlocked
                                                ? "border-slate-200 hover:border-emerald-300"
                                                : "border-slate-100 opacity-60"
                                    }`}
                                >
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                                        isDone
                                            ? "bg-emerald-600 text-white"
                                            : isUnlocked
                                                ? "bg-slate-900 text-white"
                                                : "bg-slate-200 text-slate-400"
                                    }`}>
                                        {isDone ? <Check size={16} strokeWidth={3} /> : lesson.id}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider truncate">{lesson.category}</span>
                                            {isDone && (
                                                <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-md">
                                                    {isRu ? "Завершено" : "Аяктады ✓"}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{lesson.title.replace(/^\d+-Этап: /, "")}</p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="text-[11px] font-bold text-amber-500 hidden xs:flex items-center gap-0.5">
                                            <Star size={11} className="fill-amber-400"/> {lesson.xp} XP
                                        </span>
                                        {isUnlocked ? (
                                            <Link
                                                href={`/courses/${lesson.courseId}/${lesson.lessonId}`}
                                                className="px-3.5 py-1.5 bg-emerald-600 text-white text-xs font-black rounded-xl hover:bg-emerald-500 transition-colors flex items-center gap-1 shadow-xs active:scale-95"
                                            >
                                                <Play size={11} className="fill-white"/> {isDone ? (isRu ? "Повторить" : "Кайталоо") : (isRu ? "Открыть" : "Ачуу")}
                                            </Link>
                                        ) : (
                                            <div className="p-2 bg-slate-100 rounded-xl text-slate-400">
                                                <Lock size={14} />
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Bottom CTA to Dashboard */}
                <div className="pt-2">
                    <Link
                        href="/dashboard"
                        className="block w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-black text-sm rounded-2xl text-center shadow-lg transition-colors"
                    >
                        {isRu ? "Перейти в кабинет и посмотреть рейтинг →" : "Кабинетке өтүү жана рейтингди көрүү →"}
                    </Link>
                </div>
            </main>

            {/* Lesson Detail Interactive Modal (Duolingo Style Popup) */}
            <AnimatePresence>
                {selectedLessonModal && (
                    <React.Fragment>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.5 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedLessonModal(null)}
                            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50"
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 100, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 100, scale: 0.95 }}
                            className="fixed bottom-0 inset-x-0 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 max-w-lg mx-auto bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 sm:p-8 shadow-2xl z-50 border border-slate-100"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-xs font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                                    {selectedLessonModal.id}-этап · {selectedLessonModal.category}
                                </span>
                                <button
                                    onClick={() => setSelectedLessonModal(null)}
                                    className="p-1 text-slate-400 hover:text-slate-800 rounded-full"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-2">
                                {selectedLessonModal.title.replace(/^\d+-Этап: /, "")}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
                                {selectedLessonModal.description}
                            </p>

                            <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl mb-6 text-xs font-bold text-slate-600">
                                <div className="flex items-center gap-1 text-amber-500">
                                    <Star size={14} className="fill-amber-400" /> +{selectedLessonModal.xp} XP
                                </div>
                                <div className="w-1 h-3 bg-slate-300 rounded-full" />
                                <div className="flex items-center gap-1 text-slate-500">
                                    <Clock size={14} /> 25 {isRu ? "мин" : "мүнөт"}
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <Link
                                    href={`/courses/${selectedLessonModal.courseId}/${selectedLessonModal.lessonId}`}
                                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm rounded-2xl text-center shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 active:scale-95"
                                >
                                    <BookOpen size={18} />
                                    <span>{isRu ? "Читать урок" : "Сабакты окуу"}</span>
                                </Link>
                                <Link
                                    href={`/courses/${selectedLessonModal.courseId}/${selectedLessonModal.lessonId}/quiz`}
                                    className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-sm rounded-2xl text-center shadow-sm transition-all flex items-center justify-center gap-2 active:scale-95"
                                >
                                    <Brain size={18} />
                                    <span>{isRu ? "Сдать ЖРТ тест (+100 XP)" : "ЖРТ Тестин тапшыруу (+100 XP)"}</span>
                                </Link>
                            </div>
                        </motion.div>
                    </React.Fragment>
                )}
            </AnimatePresence>

            {/* Treasure Chest Bonus Modal */}
            <AnimatePresence>
                {chestRewardModal && (
                    <React.Fragment>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.5 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setChestRewardModal(null)}
                            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 max-w-sm w-[90%] bg-white rounded-[2.5rem] p-7 shadow-2xl z-50 border border-amber-200 text-center"
                        >
                            <div className="w-20 h-20 bg-amber-100 rounded-3xl flex items-center justify-center mx-auto mb-4 text-amber-600 animate-bounce">
                                <Gift size={40} />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 mb-2">
                                {isRu ? "Сундук с наградой!" : "Сыйлык сандыкчасы!"}
                            </h3>
                            <p className="text-sm font-bold text-amber-700 bg-amber-50 p-3 rounded-2xl mb-6">
                                {chestRewardModal}
                            </p>
                            <button
                                onClick={() => setChestRewardModal(null)}
                                className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-white font-black text-sm rounded-2xl shadow-md transition-all active:scale-95"
                            >
                                {isRu ? "Забрать" : "Кабыл алуу 🎉"}
                            </button>
                        </motion.div>
                    </React.Fragment>
                )}
            </AnimatePresence>

            <MobileBottomNav />
        </div>
    );
}

export default function RoadmapPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center space-y-4">
                    <Loader2 size={40} className="text-emerald-500 animate-spin mx-auto"/>
                    <p className="text-slate-400 text-sm font-bold">Жеке план даярдалып жатат... / Личный план составляется...</p>
                </div>
            </div>
        }>
            <RoadmapContent/>
        </Suspense>
    );
}
