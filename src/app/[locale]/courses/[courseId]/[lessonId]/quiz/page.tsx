"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "@/i18n/routing";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle, XCircle, RotateCcw, Trophy, AlertCircle, Lightbulb } from "lucide-react";
import { coursesData, getCoursesData } from "../../../coursesData";
import Logo from "@/components/Logo";
import { toggleLessonComplete } from "@/actions/progress";

// Fisher-Yates shuffle
function shuffle(array: any[]) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function cleanMarkdown(text: string): string {
    return text
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/###\s*(.*)/g, "$1")
        .replace(/##\s*(.*)/g, "$1")
        .replace(/#\s*(.*)/g, "$1")
        .replace(/---\r?\n/g, "")
        .replace(/---/g, "")
        .replace(/^-\s*(.*)/gm, "• $1")
        .replace(/^\*\s*(.*)/gm, "• $1")
        .trim();
}

export default function QuizPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.courseId as string;
    const lessonId = params.lessonId as string;

    const locale = (params?.locale as string) || "kg";
    const isRu = locale === "ru";

    // @ts-ignore
    const allCourses = getCoursesData ? getCoursesData(locale) : coursesData;
    // @ts-ignore
    const course = allCourses[courseId] || coursesData[courseId];
    const lesson = course?.lessons?.find((l: any) => l.id === lessonId);

    const [questions, setQuestions] = useState<any[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]);
    const [isAnswered, setIsAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [showResults, setShowResults] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [limitReached, setLimitReached] = useState(false);

    // Initialize randomized quiz
    useEffect(() => {
        if (lesson?.quizBank) {
            // Pick max 5 questions randomly
            const shuffled = shuffle(lesson.quizBank);
            const selected = shuffled.slice(0, 5);
            setQuestions(selected);
            setUserAnswers(new Array(selected.length).fill(null));
        }
    }, [lesson]);

    if (!lesson || !lesson.quizBank) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FDFDFC]">
                <div className="text-center">
                    <h1 className="text-2xl font-black text-slate-900 mb-2">Тест табылган жок</h1>
                    <button
                        onClick={() => router.push(`/courses/${courseId}/${lessonId}` as any)}
                        className="text-emerald-600 font-bold hover:underline"
                    >
                        Сабакка кайтуу
                    </button>
                </div>
            </div>
        );
    }

    const isPass = questions.length > 0 ? score >= Math.ceil(questions.length * 0.8) : false; // 80% to pass

    if (questions.length === 0) return null; // Loading state

    const currentQuestion = questions[currentIndex];

    const handleSelectOption = (index: number) => {
        if (isAnswered) return;
        setSelectedAnswer(index);
        setIsAnswered(true);

        const newAnswers = [...userAnswers];
        newAnswers[currentIndex] = index;
        setUserAnswers(newAnswers);

        if (index === currentQuestion.answer) {
            setScore(prev => prev + 1);
        }
    };

    const handleNext = async () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setSelectedAnswer(null);
            setIsAnswered(false);
        } else {
            setShowResults(true);
            const passed = questions.length > 0 ? score >= Math.ceil(questions.length * 0.8) : false;
            
            // Save quiz result to database (XP, category stats)
            try {
                const { saveQuizResult } = await import("@/actions/gamification");
                // Use courseId as category (e.g. "genetics", "botany")
                await saveQuizResult(courseId, lessonId, courseId, score, questions.length);
            } catch (err) {
                console.error("Failed to save quiz result gamification:", err);
            }

            if (passed) {
                try {
                    const result = await toggleLessonComplete(courseId, lessonId, true);
                    if (result && !result.success) {
                        if (result.error === "LIMIT_REACHED") {
                            setLimitReached(true);
                            return;
                        } else {
                            throw new Error(result.error || "Failed to complete lesson");
                        }
                    }
                    console.log("Successfully saved lesson progress to DB");
                    if (typeof window !== "undefined") {
                        const fallback = JSON.parse(localStorage.getItem('completedLessons') || '{}');
                        if (!fallback[courseId]) fallback[courseId] = [];
                        if (!fallback[courseId].includes(lessonId)) {
                            fallback[courseId].push(lessonId);
                            localStorage.setItem('completedLessons', JSON.stringify(fallback));
                        }
                    }
                } catch (error) {
                    console.error("Failed to save progress to DB. Using LocalStorage fallback:", error);
                    // Fallback to LocalStorage if DB is paused
                    if (typeof window !== "undefined") {
                        const fallback = JSON.parse(localStorage.getItem('completedLessons') || '{}');
                        if (!fallback[courseId]) fallback[courseId] = [];
                        if (!fallback[courseId].includes(lessonId)) {
                            fallback[courseId].push(lessonId);
                            localStorage.setItem('completedLessons', JSON.stringify(fallback));
                        }
                    }
                }
            }
        }
    };

    const handleRetry = () => {
        const shuffled = shuffle(lesson.quizBank);
        const selected = shuffled.slice(0, 5);
        setQuestions(selected);
        setUserAnswers(new Array(selected.length).fill(null));
        setCurrentIndex(0);
        setSelectedAnswer(null);
        setIsAnswered(false);
        setScore(0);
        setShowResults(false);
        setAiAnalysis(null);
        setIsAnalyzing(false);
    };

    const handleAIAnalysis = async () => {
        setIsAnalyzing(true);
        try {
            const { analyzeQuizErrors } = await import("@/actions/ai-tutor");
            const result = await analyzeQuizErrors(lesson.title, questions, userAnswers);
            if (result.success) {
                setAiAnalysis(result.text);
            } else {
                setAiAnalysis("Ката кетти: " + result.text);
            }
        } catch (error) {
            setAiAnalysis("AI менен байланышууда ката кетти.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FDFDFC] relative overflow-hidden flex flex-col">
            <div className="fixed inset-0 bg-mesh -z-10 pointer-events-none" />

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
                <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.push(`/courses/${courseId}/${lessonId}` as any)}>
                            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors">
                                <ArrowLeft size={18} />
                            </div>
                        </button>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Тест</p>
                            <h1 className="text-sm font-black text-slate-900 line-clamp-1">{lesson.title}</h1>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow pt-32 pb-20 px-6 max-w-2xl mx-auto w-full flex flex-col justify-center">
                <AnimatePresence mode="wait">
                    {!showResults ? (
                        <motion.div
                            key="quiz"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <div className="mb-8 flex items-center justify-between text-sm font-bold text-slate-400">
                                <span>Суроо {currentIndex + 1} / {questions.length}</span>
                                <div className="flex gap-1">
                                    {questions.map((_, i) => (
                                        <div
                                            key={i}
                                            className={`w-8 h-1.5 rounded-full ${i === currentIndex ? 'bg-emerald-500' : i < currentIndex ? 'bg-emerald-200' : 'bg-slate-200'}`}
                                        />
                                    ))}
                                </div>
                            </div>

                            <h2 className="text-2xl font-black text-slate-900 mb-8 leading-snug">
                                {currentQuestion.question}
                            </h2>

                            <div className="space-y-3">
                                {currentQuestion.options.map((option: string, i: number) => {
                                    let btnClass = "bg-white border-2 border-slate-100 text-slate-700 hover:border-emerald-200 hover:bg-emerald-50";
                                    let icon = null;

                                    if (isAnswered) {
                                        if (i === currentQuestion.answer) {
                                            btnClass = "bg-emerald-50 border-2 border-emerald-500 text-emerald-800";
                                            icon = <CheckCircle size={20} className="text-emerald-600" />;
                                        } else if (i === selectedAnswer) {
                                            btnClass = "bg-red-50 border-2 border-red-500 text-red-800";
                                            icon = <XCircle size={20} className="text-red-600" />;
                                        } else {
                                            btnClass = "bg-white border-2 border-slate-100 text-slate-400 opacity-50";
                                        }
                                    }

                                    return (
                                        <button
                                            key={i}
                                            onClick={() => handleSelectOption(i)}
                                            disabled={isAnswered}
                                            className={`w-full text-left p-5 rounded-2xl font-bold transition-all flex justify-between items-center ${btnClass}`}
                                        >
                                            <span>{option}</span>
                                            {icon}
                                        </button>
                                    );
                                })}
                            </div>

                            {isAnswered && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-6 space-y-4"
                                >
                                    <div className={`p-5 rounded-2xl border-2 transition-all ${
                                        selectedAnswer === currentQuestion.answer
                                            ? "bg-emerald-50/90 border-emerald-300 text-emerald-950"
                                            : "bg-amber-50/90 border-amber-300 text-amber-950"
                                    }`}>
                                        <div className="flex items-start gap-3">
                                            <div className={`p-2 rounded-xl mt-0.5 shrink-0 ${
                                                selectedAnswer === currentQuestion.answer
                                                    ? "bg-emerald-200 text-emerald-800"
                                                    : "bg-amber-200 text-amber-800"
                                            }`}>
                                                <Lightbulb size={20} />
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className={`font-black text-sm uppercase tracking-wider ${
                                                        selectedAnswer === currentQuestion.answer ? "text-emerald-700" : "text-amber-800"
                                                    }`}>
                                                        {selectedAnswer === currentQuestion.answer
                                                            ? (isRu ? "✓ Правильный ответ!" : "✓ Туура жооп!")
                                                            : (isRu ? "✕ Ошибка в выборе" : "✕ Ката жооп")}
                                                    </span>
                                                </div>
                                                <p className="text-sm font-semibold">
                                                    <span className="text-slate-600">
                                                        {isRu ? "Правильный ответ: " : "Туура варианты: "}
                                                    </span>
                                                    <span className="font-black text-emerald-700 underline decoration-emerald-400">
                                                        {currentQuestion.options[currentQuestion.answer]}
                                                    </span>
                                                </p>
                                                <p className="text-xs text-slate-700 leading-relaxed pt-1 font-medium">
                                                    {currentQuestion.explanation || (
                                                        isRu
                                                            ? `💡 Обоснование: Согласно материалам темы «${lesson?.title || "Урок"}», правильным утверждением является: «${currentQuestion.options[currentQuestion.answer]}». Обратите внимание на этот факт при закреплении.`
                                                            : `💡 Түшүндүрмө: «${lesson?.title || "Сабак"}» темасынын негизинде туура жооп: «${currentQuestion.options[currentQuestion.answer]}». ЖРТ тестинде бул маалымат көп кездешет, эсиңизге тутуп алыңыз.`
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end">
                                        <button
                                            onClick={handleNext}
                                            className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 hover:shadow-slate-900/20 active:scale-[0.98]"
                                        >
                                            {currentIndex < questions.length - 1 
                                                ? (isRu ? "Следующий вопрос →" : "Кийинки суроо →")
                                                : (isRu ? "Посмотреть результат" : "Жыйынтыкты көрүү")}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="result"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-2xl text-center"
                        >
                            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 ${isPass ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                                {isPass ? <Trophy size={40} /> : <XCircle size={40} />}
                            </div>

                            <h2 className="text-3xl font-black text-slate-900 mb-2">
                                {isPass ? "Азаматсыз! Тесттен өттүңүз." : "Тесттен өтпөй калдыңыз."}
                            </h2>
                            <p className="text-slate-500 font-medium mb-8">
                                Сиздин жыйынтык: {score} / {questions.length} туура жооп
                            </p>

                            <div className="flex flex-col gap-3">
                                {isPass ? (
                                    <button
                                        onClick={() => router.push('/roadmap')}
                                        className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black hover:bg-emerald-700 transition"
                                    >
                                        Окуу планыңызга кайтуу
                                    </button>
                                ) : (
                                    <>
                                        <button
                                            onClick={handleAIAnalysis}
                                            disabled={isAnalyzing}
                                            className="w-full bg-emerald-50 text-emerald-700 py-4 rounded-2xl font-black flex justify-center items-center gap-2 hover:bg-emerald-100 transition border-2 border-emerald-100 disabled:opacity-50"
                                        >
                                            {isAnalyzing ? (
                                                <span className="flex items-center gap-2">
                                                    <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                                                    Талдап жатат...
                                                </span>
                                            ) : (
                                                <>
                                                    <Trophy size={18} className="text-emerald-600" />
                                                    AI менен каталарды талдоо
                                                </>
                                            )}
                                        </button>
                                        <button
                                            onClick={handleRetry}
                                            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black flex justify-center items-center gap-2 hover:bg-slate-800 transition"
                                        >
                                            <RotateCcw size={18} />
                                            Кайра тапшыруу
                                        </button>
                                        <button
                                            onClick={() => router.push(`/courses/${courseId}/${lessonId}` as any)}
                                            className="w-full bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold hover:bg-slate-200 transition"
                                        >
                                            Сабакты кайра окуу
                                        </button>
                                    </>
                                )}
                            </div>

                            {aiAnalysis && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    className="mt-8 p-6 bg-slate-50 rounded-3xl text-left border border-slate-100 overflow-hidden"
                                >
                                    <div className="flex items-center gap-2 mb-4 text-emerald-700 font-black uppercase tracking-wider text-xs">
                                         <div className="w-6 h-6 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 font-bold">
                                            AI
                                        </div>
                                        Каталардын анализи
                                    </div>
                                    <div className="prose prose-sm max-w-none text-slate-700 font-medium leading-relaxed">
                                        {cleanMarkdown(aiAnalysis).split('\n').map((line, i) => {
                                            if (!line.trim()) return <div key={i} className="h-2" />;
                                            return (
                                                <p key={i} className="mb-2 last:mb-0">
                                                    {line}
                                                </p>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </main >

            {/* Daily Limit Warning Modal */}
            <AnimatePresence>
                {limitReached && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/50 backdrop-blur-md"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ type: "spring", duration: 0.5 }}
                            className="bg-white/95 backdrop-blur-xl border border-slate-100 p-8 rounded-[2.5rem] shadow-2xl max-w-md w-full text-center relative overflow-hidden"
                        >
                            <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-amber-100">
                                <AlertCircle size={36} />
                            </div>

                            <h3 className="text-2xl font-black text-slate-900 mb-3">
                                Күнүмдүк чектөө!
                            </h3>
                            <p className="text-slate-600 font-bold mb-6 leading-relaxed">
                                Мээңизди чарчатып албаш үчүн күнүнө 3 сабактан ашык окууга мүмкүн эмес. Эртең улантыңыз!
                            </p>

                            <button
                                onClick={() => router.push(`/courses/${courseId}` as any)}
                                className="w-full bg-slate-950 text-white py-4 rounded-2xl font-black hover:bg-slate-800 transition shadow-lg shadow-slate-950/10 hover:shadow-slate-800/20 active:scale-[0.98]"
                            >
                                Курска кайтуу
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
}
