"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "@/i18n/routing";
import { motion } from "framer-motion";
import { ArrowLeft, PlayCircle, Clock, BookOpen, ChevronRight, Lock, CheckCircle2, Trophy } from "lucide-react";
import { getCoursesData } from "../coursesData";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { getCompletedLessons, getCourseProgress, getUserPremiumStatus } from "@/actions/progress";
import dictionaryData from "@/data/dictionary_categorized.json";
import { isSparkDemoSession } from "@/lib/demo-auth";

export const dynamic = "force-dynamic";

export default function CourseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.courseId as string;

    const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
    const [isCourseCompleted, setIsCourseCompleted] = useState(false);
    const [isPremium, setIsPremium] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showAllTerms, setShowAllTerms] = useState(false);

    // Get localized data
    const locale = params.locale as string;
    const isRu = locale === "ru";
    const coursesData = getCoursesData(locale);

    // @ts-ignore
    const course = coursesData[courseId];
    
    const courseTerms = dictionaryData.filter((t: any) => t.courseId === courseId);
    const displayedTerms = showAllTerms ? courseTerms : courseTerms.slice(0, 5);

    useEffect(() => {
        async function fetchProgress() {
            try {
                const [completed, isFinished, premiumStatus] = await Promise.all([
                    getCompletedLessons(courseId),
                    getCourseProgress(courseId),
                    getUserPremiumStatus()
                ]);

                // Fallback for paused Database
                let finalCompleted = [...completed];
                let finalFinished = isFinished;
                if (typeof window !== "undefined") {
                    const localData = JSON.parse(localStorage.getItem('completedLessons') || '{}');
                    // Sync database state to LocalStorage to enforce limits and keep them in sync
                    localData[courseId] = completed;
                    localStorage.setItem('completedLessons', JSON.stringify(localData));

                    if (localStorage.getItem(`course_completed_${courseId}`) === 'true') {
                        finalFinished = true;
                    }
                }

                setCompletedLessonIds(finalCompleted);
                setIsCourseCompleted(finalFinished);
                setIsPremium(premiumStatus || isSparkDemoSession());
            } catch (error) {
                console.error("Failed to fetch completed lessons", error);
            } finally {
                setIsLoading(false);
            }
        }
        if (course) {
            fetchProgress();
        }
    }, [courseId, course]);

    if (!course) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FDFDFC]">
                <div className="text-center">
                    <h1 className="text-2xl font-black text-slate-900 mb-2">{isRu ? "Курс не найден" : "Курс табылган жок"}</h1>
                    <button
                        onClick={() => router.push('/roadmap')}
                        className="text-emerald-600 font-bold hover:underline"
                    >
                        {isRu ? "Вернуться к учебному плану" : "Окуу планыңызга кайтуу"}
                    </button>
                </div>
            </div>
        );
    }

    const progressPercentage = course.lessons.length > 0
        ? Math.round((completedLessonIds.length / course.lessons.length) * 100)
        : 0;

    return (
        <div className="min-h-screen bg-[#FDFDFC] relative overflow-hidden">
            {/* Background Mesh */}
            <div className="fixed inset-0 bg-mesh -z-10 pointer-events-none" />

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <motion.div
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="flex items-center justify-between glass rounded-3xl px-6 py-3 shadow-xl shadow-emerald-900/5 border-white/40"
                    >
                        <div className="flex items-center gap-4">
                            <button onClick={() => {
                                if (typeof window !== "undefined" && window.history.length > 2) {
                                    router.back();
                                } else {
                                    router.push('/roadmap');
                                }
                            }}>
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    className="w-10 h-10 bg-emerald-100/50 rounded-xl flex items-center justify-center text-emerald-900 cursor-pointer"
                                >
                                    <ArrowLeft size={18} />
                                </motion.div>
                            </button>
                            <Logo showText={true} textSize="text-lg" iconSize={16} />
                        </div>
                        <div className="flex items-center gap-3">
                            <LanguageSwitcher />
                        </div>
                    </motion.div>
                </div>
            </nav>

            <main className="pt-32 pb-20 px-6 max-w-5xl mx-auto">
                {/* Header */}
                <header className="mb-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass rounded-[3rem] p-10 md:p-14 border-white/50 shadow-xl shadow-emerald-900/5 relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                        <div className="relative z-10">
                            <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black uppercase tracking-widest mb-6">
                                {course.level}
                            </span>
                            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-6 leading-tight">
                                {course.title}
                            </h1>
                            <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-3xl">
                                {course.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-6 mt-8 text-slate-500 text-sm font-bold">
                                <div className="flex items-center gap-2">
                                    <BookOpen size={18} className="text-emerald-500" />
                                    <span>{course.lessons.length} {isRu ? "уроков" : "сабак"}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock size={18} className="text-emerald-500" />
                                    <span>~{course.lessons.length * 50} {isRu ? "мин" : "мин"}</span>
                                </div>
                                {!isLoading && progressPercentage > 0 && (
                                    <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg">
                                        <CheckCircle2 size={16} />
                                        <span>{progressPercentage}% {isRu ? "завершено" : "бүттү"}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </header>

                {/* Lesson List */}
                <div className="space-y-4">
                    <h2 className="text-2xl font-black text-slate-900 mb-6 px-4">
                        {isRu ? "Список уроков" : "Сабактардын тизмеси"}
                    </h2>

                    {course.lessons.map((lesson: any, index: number) => {
                        const isDone = completedLessonIds.includes(lesson.id);
                        const isLocked = !isPremium && !isSparkDemoSession() && index >= 2;

                        return (
                            <div key={lesson.id} onClick={() => {
                                if (isLocked) {
                                    router.push('/quiz/diagnostic');
                                } else {
                                    router.push(`/courses/${courseId}/${lesson.id}` as any);
                                }
                            }}>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    whileHover={{ scale: 1.01 }}
                                    className={`bg-white rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all cursor-pointer group flex items-center justify-between gap-6 ${isDone ? 'border-2 border-emerald-100 bg-emerald-50/10' : isLocked ? 'border border-amber-100 bg-amber-50/10 opacity-70' : 'border border-slate-100'}`}
                                >
                                    <div className="flex items-start gap-6">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg transition-colors shrink-0 ${isDone ? 'bg-emerald-500 text-white' : isLocked ? 'bg-amber-100 text-amber-600' : 'bg-slate-50 text-slate-400 group-hover:bg-emerald-500 group-hover:text-white'}`}>
                                            {isDone ? <CheckCircle2 size={24} /> : isLocked ? <Lock size={20} /> : index + 1}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                                                    index === 0 || index === 1 || index === 3 || index === 4
                                                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                                        : "bg-purple-100 text-purple-800 border border-purple-200"
                                                }`}>
                                                    {index === 0 || index === 1 || index === 3 || index === 4 
                                                        ? (isRu ? "Обязательно для ОРТ" : "ЖРТ үчүн сөзсүз") 
                                                        : (isRu ? "Олимпиада ⭐" : "Олимпиада ⭐")}
                                                </span>
                                            </div>
                                            <h3 className={`text-lg font-bold mb-1 transition-colors ${isDone ? 'text-emerald-900' : 'text-slate-900 group-hover:text-emerald-700'}`}>
                                                {lesson.title}
                                            </h3>
                                            <p className="text-sm text-slate-500 font-medium line-clamp-2">
                                                {lesson.desc}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="hidden md:flex items-center gap-4 shrink-0">
                                        <span className={`text-xs font-bold ${isDone ? 'text-emerald-600' : isLocked ? 'text-amber-600' : 'text-slate-300'}`}>
                                            {isDone ? (isRu ? 'Пройден' : 'Бүттү') : isLocked ? (isRu ? 'Премиум' : 'Премиум') : lesson.duration}
                                        </span>
                                        {isDone ? (
                                            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                                                <CheckCircle2 size={20} />
                                            </div>
                                        ) : isLocked ? (
                                            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-500">
                                                <Lock size={20} />
                                            </div>
                                        ) : (
                                            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500">
                                                <PlayCircle size={20} />
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            </div>
                        );
                    })}
                </div>

                {/* Dictionary Terms for this Course */}
                {courseTerms.length > 0 && (
                    <div className="mt-12">
                        <div className="flex items-center justify-between mb-6 px-4">
                            <h2 className="text-2xl font-black text-slate-900">
                                {isRu ? "Термины этого курса" : "Бул курска тиешелүү терминдер"}
                            </h2>
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-sm font-bold rounded-full">
                                {courseTerms.length} {isRu ? "терминов" : "термин"}
                            </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {displayedTerms.map((term: any, i: number) => (
                                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                    <h3 className="font-bold text-slate-900 mb-2 break-words whitespace-normal leading-tight">{term.term}</h3>
                                    <p className="text-sm text-slate-500 leading-relaxed font-medium">{term.definition}</p>
                                </motion.div>
                            ))}
                        </div>
                        {!showAllTerms && courseTerms.length > 5 && (
                            <button 
                                onClick={() => setShowAllTerms(true)} 
                                className="mt-6 w-full py-4 bg-slate-50 text-slate-600 font-bold rounded-2xl border border-slate-200 hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                            >
                                <BookOpen size={18} /> {isRu ? `Открыть все ${courseTerms.length} терминов` : `Бардык ${courseTerms.length} терминди ачуу`}
                            </button>
                        )}
                    </div>
                )}

                {/* Final Exam Section */}
                <div className="mt-12">
                     <h2 className="text-2xl font-black text-slate-900 mb-6 px-4">
                        {isRu ? "Итоговый тест" : "Жыйынтыктоочу Тест"}
                     </h2>
                     
                     <motion.div
                        className={`rounded-[3rem] p-8 md:p-12 relative overflow-hidden transition-all ${
                            isCourseCompleted 
                                ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/20' 
                                : completedLessonIds.length === course.lessons.length 
                                    ? 'bg-slate-900 text-white shadow-2xl shadow-slate-900/20'
                                    : 'bg-white border-2 border-slate-100 text-slate-400 opacity-80'
                        }`}
                     >
                        <div className="relative z-10 text-center max-w-2xl mx-auto">
                            <div className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center mb-6 shadow-inner ${
                                isCourseCompleted ? 'bg-emerald-400/50 text-white' : 
                                completedLessonIds.length === course.lessons.length ? 'bg-white/10 text-emerald-400' : 'bg-slate-50 text-slate-300'
                            }`}>
                                {isCourseCompleted ? <Trophy size={40} /> : <BookOpen size={40} />}
                            </div>
                            
                            <h3 className={`text-3xl font-black mb-4 ${!isCourseCompleted && completedLessonIds.length !== course.lessons.length ? 'text-slate-800' : ''}`}>
                                {isRu ? "Комплексный финальный тест" : "Комплекстүү Финалдык Тест"}
                            </h3>
                            
                            <p className={`font-medium mb-8 ${
                                isCourseCompleted ? 'text-emerald-50' :
                                completedLessonIds.length === course.lessons.length ? 'text-slate-300' : 'text-slate-500'
                            }`}>
                                {isCourseCompleted 
                                    ? (isRu 
                                        ? "Поздравляем! Вы успешно завершили этот курс и получили сертификат. Прогресс в вашем кабинете сохранен на 100%." 
                                        : "Куттуктайбыз! Сиз бул курсту ийгиликтүү аяктадыңыз жана тастыктама алдыңыз. Сиздин кабинетиңизде прогресс 100% болуп сакталды.")
                                    : completedLessonIds.length === course.lessons.length
                                        ? (isRu 
                                            ? "Вы завершили все уроки! Теперь пройдите финальный тест по всему курсу. Для успешного завершения необходимо набрать от 80% правильных ответов." 
                                            : "Сиз бардык сабактарды бүттүңүз! Эми жалпы курс боюнча билимди текшерүүчү финалдык тестти тапшырыңыз. Курсту толук аяктоо үчүн 80% туура жооп беришиңиз керек.")
                                        : (isRu 
                                            ? "Для доступа к итоговому тесту сначала изучите все уроки выше." 
                                            : "Мүмкүндүк алуу үчүн адегенде жогорудагы бардык сабактарды толук окуп чыгыңыз.")}
                            </p>

                            {!isCourseCompleted && (
                                <button
                                    disabled={completedLessonIds.length !== course.lessons.length}
                                    onClick={() => router.push(`/courses/${courseId}/exam` as any)}
                                    className={`px-8 py-4 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 mx-auto ${
                                        completedLessonIds.length === course.lessons.length
                                            ? 'bg-emerald-500 text-white hover:bg-emerald-400 hover:scale-105 active:scale-95'
                                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    }`}
                                >
                                    {completedLessonIds.length === course.lessons.length 
                                        ? (isRu ? "Начать тест" : "Баштоо") 
                                        : <><Lock size={20} /> {isRu ? "Закрыто" : "Жабык"}</>}
                                </button>
                            )}

                            {isCourseCompleted && (
                                <button
                                    onClick={() => router.push('/certificate' as any)}
                                    className="mt-6 px-8 py-4 rounded-2xl font-black text-lg bg-white text-emerald-600 hover:bg-emerald-50 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 mx-auto shadow-md"
                                >
                                    <Trophy size={20} /> {isRu ? "Получить сертификат" : "Сертификат алуу"}
                                </button>
                            )}
                        </div>
                     </motion.div>
                </div>
            </main>
        </div>
    );
}
