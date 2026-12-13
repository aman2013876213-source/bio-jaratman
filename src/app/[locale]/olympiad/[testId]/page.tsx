"use client";

import React, { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Clock, Award, CheckCircle2, XCircle, ArrowLeft, 
    ArrowRight, RotateCcw, AlertTriangle, ShieldCheck, 
    Sparkles, Trophy, Check, BookOpen, Home
} from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { getOlympiadTestById, OlympiadTest } from "@/data/olympiad-data";

export default function OlympiadTestTakingPage({
    params
}: {
    params: Promise<{ testId: string }>;
}) {
    const resolvedParams = use(params);
    const testId = resolvedParams.testId;

    const locale = useLocale();
    const isRu = locale === "ru";
    const router = useRouter();

    const test = getOlympiadTestById(testId);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [isFinished, setIsFinished] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(test ? test.timeMinutes * 60 : 2700);
    const [showConfirmFinish, setShowConfirmFinish] = useState(false);

    // Timer countdown
    useEffect(() => {
        if (isFinished || !test) return;

        const timer = setInterval(() => {
            setSecondsLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setIsFinished(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isFinished, test]);

    if (!test) {
        return (
            <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-4">
                <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
                <h2 className="text-xl font-bold mb-2">
                    {isRu ? "Тест не найден" : "Тест табылган жок"}
                </h2>
                <Link href="/olympiad" className="text-emerald-600 hover:underline text-sm font-semibold">
                    {isRu ? "← Вернуться к олимпиадам" : "← Олимпиадаларга кайтуу"}
                </Link>
            </div>
        );
    }

    const currentQ = test.questions[currentIndex];
    const totalQuestions = test.questions.length;
    const answeredCount = Object.keys(answers).length;

    const handleSelectOption = (optIndex: number) => {
        if (isFinished) return;
        setAnswers(prev => ({
            ...prev,
            [currentIndex]: optIndex
        }));
    };

    // Calculate Final Results
    let totalScore = 0;
    test.questions.forEach((q, idx) => {
        if (answers[idx] === q.correctIndex) {
            totalScore += q.points;
        }
    });

    const percentage = Math.round((totalScore / totalQuestions) * 100);

    const formatTimer = (totalSecs: number) => {
        const m = Math.floor(totalSecs / 60);
        const s = totalSecs % 60;
        return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    };

    // ==========================================
    // RENDER RESULTS AFTER FINISHING (LIGHT THEME)
    // ==========================================
    if (isFinished) {
        let badgeText = isRu ? "Участник олимпиады" : "Олимпиаданын катышуучусу";
        let badgeColor = "bg-slate-100 text-slate-700 border-slate-300";

        if (percentage >= 85) {
            badgeText = isRu ? "🥇 1-е место (Диплом I степени)" : "🥇 1-орун (I даражадагы диплом)";
            badgeColor = "bg-amber-100 text-amber-900 border-amber-300 shadow-sm";
        } else if (percentage >= 70) {
            badgeText = isRu ? "🥈 2-е место (Диплом II степени)" : "🥈 2-орун (II даражадагы диплом)";
            badgeColor = "bg-slate-200 text-slate-900 border-slate-400";
        } else if (percentage >= 50) {
            badgeText = isRu ? "🥉 3-е место (Диплом III степени)" : "🥉 3-орун (III даражадагы диплом)";
            badgeColor = "bg-orange-100 text-orange-900 border-orange-300";
        }

        return (
            <div className="min-h-screen bg-slate-50 text-slate-900 py-8 px-4 sm:px-6 relative">
                <div className="max-w-3xl mx-auto">
                    {/* Top Navigation */}
                    <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-200">
                        <Link href="/olympiad" className="text-slate-600 hover:text-slate-900 text-xs flex items-center gap-1.5 transition font-medium">
                            <ArrowLeft className="w-4 h-4" />
                            <span>{isRu ? "К списку олимпиад" : "Олимпиадалар тизмесине"}</span>
                        </Link>
                        <span className="text-xs font-mono text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                            {test.year}-жыл • {test.grade}-класс
                        </span>
                    </div>

                    {/* SCORE SUMMARY CARD */}
                    <motion.div
                        initial={{ scale: 0.98, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm text-center mb-8"
                    >
                        <div className={`inline-flex px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider border mb-4 ${badgeColor}`}>
                            {badgeText}
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mb-2">
                            {totalScore} / {totalQuestions} <span className="text-emerald-600">{isRu ? "баллов" : "упай"}</span>
                        </h1>
                        <p className="text-slate-600 text-sm mb-6 font-medium">
                            {isRu 
                                ? `Правильно решено: ${percentage}% олимпиадных заданий` 
                                : `Олимпиадалык тапшырмалардын ${percentage}% туура чыгарылды`}
                        </p>

                        <div className="grid grid-cols-3 gap-2 sm:gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 mb-6 text-center">
                            <div>
                                <div className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase">{isRu ? "Всего" : "Бардыгы"}</div>
                                <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-0.5">{totalQuestions}</div>
                            </div>
                            <div className="border-x border-slate-200">
                                <div className="text-[10px] sm:text-xs text-emerald-600 font-bold uppercase">{isRu ? "Верно" : "Туура"}</div>
                                <div className="text-xl sm:text-2xl font-black text-emerald-600 font-mono mt-0.5">{totalScore}</div>
                            </div>
                            <div>
                                <div className="text-[10px] sm:text-xs text-rose-600 font-bold uppercase">{isRu ? "Ошибки" : "Ката"}</div>
                                <div className="text-xl sm:text-2xl font-black text-rose-600 font-mono mt-0.5">{totalQuestions - totalScore}</div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                onClick={() => {
                                    setAnswers({});
                                    setIsFinished(false);
                                    setCurrentIndex(0);
                                    setSecondsLeft(test.timeMinutes * 60);
                                }}
                                className="flex-1 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <RotateCcw className="w-4 h-4" />
                                {isRu ? "Пройти заново" : "Кайра тапшыруу"}
                            </button>
                            <Link
                                href="/olympiad"
                                className="flex-1 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition border border-slate-200 flex items-center justify-center gap-2"
                            >
                                <BookOpen className="w-4 h-4" />
                                {isRu ? "Другие олимпиады" : "Башка олимпиадалар"}
                            </Link>
                        </div>
                    </motion.div>

                    {/* DETAILED QUESTION BREAKDOWN */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 px-1">
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                            <span>{isRu ? "Официальные решения и критерии (testing.kg):" : "Расмий жооптор жана критерийлер (testing.kg):"}</span>
                        </div>

                        {test.questions.map((q, qIdx) => {
                            const userAns = answers[qIdx];
                            const isCorrect = userAns === q.correctIndex;
                            const qText = isRu ? q.questionRu : q.questionKg;
                            const options = isRu ? q.optionsRu : q.optionsKg;
                            const explanation = isRu ? q.explanationRu : q.explanationKg;

                            return (
                                <div
                                    key={q.id}
                                    className={`p-5 rounded-3xl border transition-all ${
                                        isCorrect 
                                            ? "bg-white border-slate-200 shadow-sm" 
                                            : "bg-rose-50/50 border-rose-200"
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                        <div className="flex items-center gap-2">
                                            <span className="w-7 h-7 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-mono font-bold text-xs text-slate-700">
                                                {qIdx + 1}
                                            </span>
                                            <span className="text-xs font-semibold text-slate-500">
                                                {q.topic}
                                            </span>
                                        </div>
                                        <div className="shrink-0">
                                            {isCorrect ? (
                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                                    +1 {isRu ? "балл" : "упай"}
                                                </span>
                                            ) : (
                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                                                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                                                    0 {isRu ? "баллов" : "упай"}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <p className="text-sm sm:text-base font-bold text-slate-900 mb-4 leading-relaxed">
                                        {qText}
                                    </p>

                                    <div className="space-y-2 mb-4">
                                        {options.map((opt, optIdx) => {
                                            const isSelectedByUser = userAns === optIdx;
                                            const isTheCorrectOpt = q.correctIndex === optIdx;

                                            let optStyle = "bg-slate-50 border-slate-200 text-slate-700";
                                            if (isTheCorrectOpt) {
                                                optStyle = "bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold ring-1 ring-emerald-400";
                                            } else if (isSelectedByUser && !isTheCorrectOpt) {
                                                optStyle = "bg-rose-50 border-rose-400 text-rose-950 font-semibold";
                                            }

                                            return (
                                                <div 
                                                    key={optIdx}
                                                    className={`p-3 rounded-2xl border text-xs sm:text-sm flex items-center justify-between ${optStyle}`}
                                                >
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="w-5 h-5 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-[10px] text-slate-600 shrink-0">
                                                            {["A", "B", "C", "D"][optIdx]}
                                                        </span>
                                                        <span>{opt}</span>
                                                    </div>
                                                    {isTheCorrectOpt && (
                                                        <span className="text-[11px] text-emerald-700 font-bold shrink-0 ml-2">
                                                            ✓ {isRu ? "Правильный ответ" : "Туура жооп"}
                                                        </span>
                                                    )}
                                                    {isSelectedByUser && !isTheCorrectOpt && (
                                                        <span className="text-[11px] text-rose-600 font-bold shrink-0 ml-2">
                                                            ✗ {isRu ? "Ваш ответ" : "Сенин жообуң"}
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Official Explanation / Criteria */}
                                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                                        <div className="font-bold text-emerald-800 mb-1 flex items-center gap-1.5">
                                            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                                            {isRu ? "Официальное пояснение (testing.kg):" : "Расмий критерий жана түшүндүрмө (testing.kg):"}
                                        </div>
                                        {explanation}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    // ==========================================
    // RENDER INTERACTIVE TEST TAKING (LIGHT THEME)
    // ==========================================
    const qText = isRu ? currentQ.questionRu : currentQ.questionKg;
    const options = isRu ? currentQ.optionsRu : currentQ.optionsKg;
    const selectedOption = answers[currentIndex];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between py-6 px-4 sm:px-6 relative">
            {/* Top Bar */}
            <header className="max-w-4xl mx-auto w-full bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm mb-6">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link href="/olympiad" className="text-slate-400 hover:text-slate-800 transition">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate max-w-[180px] sm:max-w-md">
                                {isRu ? test.titleRu : test.titleKg}
                            </h2>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                                {isRu ? `Вопрос ${currentIndex + 1} из ${totalQuestions}` : `${totalQuestions} суроодон ${currentIndex + 1}-суроо`}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Countdown Timer */}
                        <div className={`px-3.5 py-1.5 rounded-2xl border flex items-center gap-2 font-mono font-bold text-sm ${
                            secondsLeft < 300 
                                ? "bg-rose-50 border-rose-300 text-rose-700 animate-pulse" 
                                : "bg-slate-50 border-slate-200 text-emerald-700"
                        }`}>
                            <Clock className="w-4 h-4 text-emerald-600" />
                            <span>{formatTimer(secondsLeft)}</span>
                        </div>

                        {/* Finish Test CTA */}
                        <button
                            onClick={() => setShowConfirmFinish(true)}
                            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition border border-slate-200 cursor-pointer"
                        >
                            {isRu ? "Завершить" : "Аяктоо"}
                        </button>
                    </div>
                </div>

                {/* Progress Indicators Navigator Grid */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {test.questions.map((_, idx) => {
                        const isAns = answers[idx] !== undefined;
                        const isCurr = idx === currentIndex;

                        let pillColor = "bg-slate-100 border-slate-200 text-slate-500";
                        if (isCurr) {
                            pillColor = "bg-emerald-600 text-white font-black border-emerald-600 ring-2 ring-emerald-600/30";
                        } else if (isAns) {
                            pillColor = "bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold";
                        }

                        return (
                            <button
                                key={idx}
                                onClick={() => setCurrentIndex(idx)}
                                className={`w-7 h-7 rounded-xl border text-xs font-mono transition-all flex items-center justify-center cursor-pointer ${pillColor}`}
                            >
                                {idx + 1}
                            </button>
                        );
                    })}
                </div>
            </header>

            {/* Question Arena */}
            <main className="max-w-3xl mx-auto w-full my-auto py-2">
                {/* Topic Pill */}
                <div className="flex justify-center mb-4">
                    <span className="px-3.5 py-1 text-xs font-bold rounded-full bg-white border border-slate-200 text-emerald-700 shadow-sm">
                        🧬 {currentQ.topic}
                    </span>
                </div>

                {/* Question Card */}
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm mb-6"
                >
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                        {isRu ? `Задание №${currentIndex + 1}` : `№${currentIndex + 1} Тапшырма`}
                    </div>
                    <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
                        {qText}
                    </h1>
                </motion.div>

                {/* 4 Interactive Options (A, B, C, D) */}
                <div className="grid grid-cols-1 gap-3 mb-6">
                    {options.map((opt, optIdx) => {
                        const isSelected = selectedOption === optIdx;

                        return (
                            <button
                                key={optIdx}
                                onClick={() => handleSelectOption(optIdx)}
                                className={`p-4 rounded-2xl border text-left font-medium text-sm sm:text-base transition-all flex items-center gap-3 cursor-pointer ${
                                    isSelected
                                        ? "bg-emerald-50 border-emerald-500 text-slate-900 shadow-sm ring-2 ring-emerald-500/30"
                                        : "bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50/50"
                                }`}
                            >
                                <span className={`w-8 h-8 rounded-xl border flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                                    isSelected
                                        ? "bg-emerald-600 text-white border-emerald-600"
                                        : "bg-slate-100 border-slate-200 text-slate-600"
                                }`}>
                                    {["A", "B", "C", "D"][optIdx]}
                                </span>
                                <span className="flex-1">{opt}</span>
                                {isSelected && (
                                    <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Navigation Buttons: Prev / Next */}
                <div className="flex items-center justify-between gap-4">
                    <button
                        onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                        disabled={currentIndex === 0}
                        className="px-5 py-3 rounded-2xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 disabled:opacity-40 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>{isRu ? "Назад" : "Артка"}</span>
                    </button>

                    {currentIndex < totalQuestions - 1 ? (
                        <button
                            onClick={() => setCurrentIndex(prev => Math.min(totalQuestions - 1, prev + 1))}
                            className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md shadow-emerald-600/20 flex items-center gap-1.5 cursor-pointer"
                        >
                            <span>{isRu ? "Следующий" : "Кийинкиси"}</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    ) : (
                        <button
                            onClick={() => setShowConfirmFinish(true)}
                            className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition shadow-md shadow-emerald-600/25 flex items-center gap-1.5 cursor-pointer"
                        >
                            <span>{isRu ? "Завершить тест" : "Тестти аяктоо"}</span>
                            <CheckCircle2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="max-w-4xl mx-auto w-full text-center text-xs text-slate-400 pt-4">
                testing.kg расмий олимпиадалык базасы • BioJaratman
            </footer>

            {/* Confirm Finish Modal */}
            <AnimatePresence>
                {showConfirmFinish && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-xl"
                        >
                            <Trophy className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                            <h3 className="text-xl font-bold text-slate-900 mb-2">
                                {isRu ? "Завершить олимпиаду?" : "Олимпиаданы аяктайсызбы?"}
                            </h3>
                            <p className="text-slate-600 text-xs mb-6">
                                {isRu 
                                    ? `Вы ответили на ${answeredCount} из ${totalQuestions} вопросов. После завершения вы увидите свой результат и официальный разбор заданий.`
                                    : `Сиз ${totalQuestions} суроонун ${answeredCount} суроосуна жооп бердиңиз. Аяктагандан кийин упайыңыз жана расмий түшүндүрмө чыгат.`}
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowConfirmFinish(false)}
                                    className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                                >
                                    {isRu ? "Продолжить" : "Улантуу"}
                                </button>
                                <button
                                    onClick={() => {
                                        setShowConfirmFinish(false);
                                        setIsFinished(true);
                                    }}
                                    className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md shadow-emerald-600/25 cursor-pointer"
                                >
                                    {isRu ? "Да, завершить" : "Ооба, аяктоо"}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
