"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "@/i18n/routing";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle, XCircle, RotateCcw, Trophy } from "lucide-react";
import { coursesData, getCoursesData } from "../../coursesData";
import Logo from "@/components/Logo";
import { markCourseComplete } from "@/actions/progress";

// Fisher-Yates shuffle
function shuffle(array: any[]) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

export default function CourseFinalExamPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.courseId as string;
    const locale = (params?.locale as string) || "kg";
    const isRu = locale === "ru";

    // @ts-ignore
    const allCourses = getCoursesData ? getCoursesData(locale) : coursesData;
    // @ts-ignore
    const course = allCourses[courseId] || coursesData[courseId];

    const [questions, setQuestions] = useState<any[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [showResults, setShowResults] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Initialize randomized complex quiz
    useEffect(() => {
        if (course && course.lessons) {
            // Pool all questions from all lessons
            const allQuestions = course.lessons.flatMap((l: any) => l.quizBank || []);
            
            // Pick max 15 questions randomly
            const shuffled = shuffle(allQuestions);
            setQuestions(shuffled.slice(0, 15));
        }
    }, [course]);

    if (!course || course.lessons.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FDFDFC]">
                <div className="text-center">
                    <h1 className="text-2xl font-black text-slate-900 mb-2">
                        {isRu ? "Курс не найден" : "Курс табылган жок"}
                    </h1>
                    <button
                        onClick={() => router.push(`/courses/${courseId}` as any)}
                        className="text-emerald-600 font-bold hover:underline"
                    >
                        {isRu ? "Вернуться к курсу" : "Курска кайтуу"}
                    </button>
                </div>
            </div>
        );
    }

    // 80% passing threshold
    const passingScore = Math.ceil(questions.length * 0.8);
    const isPass = questions.length > 0 ? score >= passingScore : false;

    if (questions.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FDFDFC]">
                <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];

    const handleSelectOption = (index: number) => {
        if (isAnswered) return;
        setSelectedAnswer(index);
        setIsAnswered(true);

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
            const passed = questions.length > 0 ? score >= passingScore : false;
            if (passed) {
                setIsSaving(true);
                try {
                    await markCourseComplete(courseId);
                    console.log("Successfully marked course as fully completed in DB.");
                } catch (error) {
                    console.error("Failed to save course completion progress in DB. Using local fallback:", error);
                    if (typeof window !== "undefined") {
                        localStorage.setItem(`course_completed_${courseId}`, "true");
                    }
                } finally {
                    setIsSaving(false);
                }
            }
        }
    };

    const handleRetry = () => {
        const allQuestions = course.lessons.flatMap((l: any) => l.quizBank || []);
        const shuffled = shuffle(allQuestions);
        setQuestions(shuffled.slice(0, 15));
        setCurrentIndex(0);
        setSelectedAnswer(null);
        setIsAnswered(false);
        setScore(0);
        setShowResults(false);
    };

    return (
        <div className="min-h-screen bg-[#FDFDFC] relative overflow-hidden flex flex-col">
            <div className="fixed inset-0 bg-mesh -z-10 pointer-events-none" />

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
                <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => {
                            if (typeof window !== "undefined" && window.history.length > 2) {
                                router.back();
                            } else {
                                router.push('/roadmap');
                            }
                        }}>
                            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors">
                                <ArrowLeft size={18} />
                            </div>
                        </button>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{isRu ? "Экзамен" : "Тест"}</p>
                            <h1 className="text-sm font-black text-slate-900 line-clamp-1">{course.title} - {isRu ? "Итоговый экзамен" : "Жыйынтыктоочу Тест"}</h1>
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
                                <span>{isRu ? `Вопрос ${currentIndex + 1} из ${questions.length}` : `Суроо ${currentIndex + 1} / ${questions.length}`}</span>
                                <div className="flex gap-1">
                                    {questions.map((_, i) => (
                                        <div
                                            key={i}
                                            className={`w-3 sm:w-6 h-1.5 rounded-full ${i === currentIndex ? 'bg-emerald-500' : i < currentIndex ? 'bg-emerald-200' : 'bg-slate-200'}`}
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
                                    className="mt-8 flex justify-end"
                                >
                                    <button
                                        onClick={handleNext}
                                        className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                                    >
                                        {currentIndex < questions.length - 1 
                                            ? (isRu ? "Следующий вопрос →" : "Кийинки суроо →") 
                                            : (isRu ? "Посмотреть результаты" : "Жыйынтыкты көрүү")}
                                    </button>
                                </motion.div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="result"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-2xl text-center relative overflow-hidden"
                        >
                            {isSaving && (
                                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-emerald-700">
                                    <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                                    <p className="font-bold">{isRu ? "Сохранение вашего результата..." : "Жыйынтыгыңыз сакталууда..."}</p>
                                </div>
                            )}

                            <div className={`w-28 h-28 mx-auto rounded-full flex items-center justify-center mb-6 shadow-xl ${isPass ? 'bg-emerald-500 text-white shadow-emerald-500/30' : 'bg-red-100 text-red-600 shadow-red-100/50'}`}>
                                {isPass ? <Trophy size={50} /> : <XCircle size={50} />}
                            </div>

                            <h2 className="text-3xl font-black text-slate-900 mb-2">
                                {isPass 
                                    ? (isRu ? "Поздравляем! Вы успешно завершили курс 🎉" : "Азаматсыз! Сиз курсту ийгиликтүү аяктадыңыз 🎉") 
                                    : (isRu ? "К сожалению, экзамен не пройден." : "Тилекке каршы, тесттен өтпөй калдыңыз.")}
                            </h2>
                            <p className="text-slate-500 font-medium mb-8 max-w-sm mx-auto">
                                {isRu 
                                    ? `Ваш результат: ${score} из ${questions.length} правильных ответов. (Для прохождения требуется минимум ${passingScore} баллов)`
                                    : `Сиздин жыйынтык: ${score} / ${questions.length} туура жооп. (Өтүү үчүн кеминде ${passingScore} туура жооп талап кылынат)`}
                            </p>

                            <div className="flex flex-col gap-3">
                                {isPass ? (
                                    <button
                                        disabled={isSaving}
                                        onClick={() => router.push('/roadmap')}
                                        className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black hover:bg-emerald-700 active:scale-95 transition"
                                    >
                                        {isRu ? "Вернуться к учебному плану" : "Окуу планыңызга кайтуу"}
                                    </button>
                                ) : (
                                    <>
                                        <button
                                            onClick={handleRetry}
                                            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black flex justify-center items-center gap-2 hover:bg-slate-800 active:scale-95 transition"
                                        >
                                            <RotateCcw size={18} />
                                            {isRu ? "Пройти заново" : "Кайра тапшыруу"}
                                        </button>
                                        <button
                                            onClick={() => router.push('/roadmap')}
                                            className="w-full bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold hover:bg-slate-200 active:scale-95 transition"
                                        >
                                            {isRu ? "Вернуться к учебному плану" : "Окуу планыңызга кайтуу"}
                                        </button>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main >
        </div >
    );
}
