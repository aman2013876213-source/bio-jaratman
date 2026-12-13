"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle, XCircle, Brain, AlertCircle, Award, Sparkles, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { explainQuizErrorAction } from "@/actions/study-plan";

// Mock AI Generated Quiz Data
const MOCK_QUIZ = {
    title: "Цитологиядагы негиздер",
    questions: [
        {
            id: 1,
            text: "Прокариоттук клеткалардын эң негизги өзгөчөлүгү эмнеде?",
            options: [
                "Ядросу жок",
                "Митохондриясы бар",
                "Көп клеткалуу",
                "Хлоропласты бар"
            ],
            correct: 0,
            explanation: "Прокариоттордо (бактерияларда) калыптанган ядро болбойт, ДНКсы цитоплазмада эркин жатат."
        },
        {
            id: 2,
            text: "Клетканын 'энергиялык станциясы' кайсы органоид?",
            options: [
                "Рибосома",
                "Митохондрия",
                "Лижосома",
                "Гольджи аппараты"
            ],
            correct: 1,
            explanation: "Митохондрия клеткалык дем алуу аркылуу АТФ (энергия) өндүрөт."
        },
        {
            id: 3,
            text: "Рибосоманын функциясы кандай?",
            options: [
                "Майларды синтездөө",
                "Белокторду синтездөө",
                "Фотосинтез жүргүзүү",
                "Клетканы коргоо"
            ],
            correct: 1,
            explanation: "Рибосомалар маалыматтык РНКнын негизинде аминокислоталардан белок чынжырын түзөт."
        }
    ]
};

export default function QuizPage() {
    const router = useRouter();
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [score, setScore] = useState(0);
    const [showScore, setShowScore] = useState(false);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [aiExplanation, setAiExplanation] = useState<string | null>(null);
    const [isAiLoading, setIsAiLoading] = useState(false);

    const handleAnswerOptionClick = (index: number) => {
        if (isAnswered) return;

        setSelectedOption(index);
        setIsAnswered(true);

        if (index === MOCK_QUIZ.questions[currentQuestion].correct) {
            setScore(score + 1);
        }
    };

    const handleFetchAiExplanation = async () => {
        if (selectedOption === null) return;
        setIsAiLoading(true);
        const q = MOCK_QUIZ.questions[currentQuestion];
        const res = await explainQuizErrorAction({
            questionText: q.text,
            selectedOption: q.options[selectedOption],
            correctOption: q.options[q.correct],
            explanation: q.explanation
        });
        if (res.success && res.explanation) {
            setAiExplanation(res.explanation);
        }
        setIsAiLoading(false);
    };

    const handleNextQuestion = () => {
        const nextQuestion = currentQuestion + 1;
        if (nextQuestion < MOCK_QUIZ.questions.length) {
            setCurrentQuestion(nextQuestion);
            setSelectedOption(null);
            setIsAnswered(false);
            setAiExplanation(null);
        } else {
            setShowScore(true);
        }
    };

    return (
        <div className="min-h-screen bg-[#FDFDFC] relative overflow-hidden flex flex-col items-center justify-center p-6">
            <div className="fixed inset-0 bg-mesh -z-10 pointer-events-none" />

            {/* Header */}
            <nav className="fixed top-0 w-full z-50 p-6 flex justify-between items-center max-w-4xl mx-auto">
                <button onClick={() => router.back()} className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-500 hover:text-slate-900">
                    <ArrowLeft size={18} />
                </button>
                <div className="bg-white/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/50 text-xs font-bold text-slate-500">
                    AI Quiz Generator
                </div>
                <div className="w-10" />
            </nav>

            <AnimatePresence mode="wait">
                {showScore ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="bg-white rounded-[3rem] p-10 shadow-2xl shadow-emerald-900/10 border border-slate-100 max-w-md w-full text-center relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 to-blue-500" />
                        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600">
                            <Award size={48} />
                        </div>
                        <h2 className="text-3xl font-black text-slate-900 mb-2">Жыйынтык!</h2>
                        <p className="text-slate-500 font-medium mb-8">
                            Сиз {MOCK_QUIZ.questions.length} суроодон {score} туура жооп бердиңиз.
                        </p>

                        <div className="bg-slate-50 rounded-2xl p-6 mb-8 text-left">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">AI Анализ:</h3>
                            <p className="text-sm font-medium text-slate-600 leading-relaxed">
                                {score === MOCK_QUIZ.questions.length
                                    ? "Азаматсыз! Сиз бул теманы толук өздөштүрүпсүз. Прокариоттор менен Эукариоттордун айырмасын жакшы билесиз."
                                    : "Цитология боюнча дагы бир аз даярдануу керек. Митохондрия жана Рибосоманын функцияларын кайра карап чыгууну сунуштайм."}
                            </p>
                        </div>

                        <button
                            onClick={() => router.push('/dashboard')}
                            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-colors"
                        >
                            Жеке кабинетке кайтуу
                        </button>
                    </motion.div>
                ) : (
                    <motion.div
                        key={currentQuestion}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="w-full max-w-2xl"
                    >
                        {/* Progress Bar */}
                        <div className="mb-8 flex items-center gap-4">
                            <div className="flex-1 h-3 bg-white rounded-full overflow-hidden shadow-inner">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-emerald-400 to-blue-500"
                                    initial={{ width: `${((currentQuestion) / MOCK_QUIZ.questions.length) * 100}%` }}
                                    animate={{ width: `${((currentQuestion + 1) / MOCK_QUIZ.questions.length) * 100}%` }}
                                />
                            </div>
                            <span className="text-xs font-bold text-slate-400">
                                {currentQuestion + 1} / {MOCK_QUIZ.questions.length}
                            </span>
                        </div>

                        {/* Question Card */}
                        <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-slate-200/50 border border-white relative overflow-hidden">
                            <h2 className="text-xl md:text-2xl font-black text-slate-900 mb-8 leading-snug">
                                {MOCK_QUIZ.questions[currentQuestion].text}
                            </h2>

                            <div className="space-y-3">
                                {MOCK_QUIZ.questions[currentQuestion].options.map((option, index) => {
                                    const isSelected = selectedOption === index;
                                    const isCorrect = index === MOCK_QUIZ.questions[currentQuestion].correct;

                                    let buttonStyle = "border-slate-100 hover:border-emerald-200 hover:bg-emerald-50 text-slate-600";
                                    if (isAnswered) {
                                        if (isCorrect) buttonStyle = "bg-emerald-100 border-emerald-500 text-emerald-800";
                                        else if (isSelected) buttonStyle = "bg-red-50 border-red-200 text-red-800";
                                        else buttonStyle = "border-slate-100 opacity-50";
                                    }

                                    return (
                                        <button
                                            key={index}
                                            onClick={() => handleAnswerOptionClick(index)}
                                            disabled={isAnswered}
                                            className={`w-full text-left p-4 rounded-2xl border-2 font-bold transition-all flex items-center justify-between ${buttonStyle}`}
                                        >
                                            {option}
                                            {isAnswered && isCorrect && <CheckCircle size={20} className="text-emerald-600" />}
                                            {isAnswered && isSelected && !isCorrect && <XCircle size={20} className="text-red-500" />}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Explanation & Next Button */}
                            {isAnswered && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-8 pt-6 border-t border-slate-100 space-y-4"
                                >
                                    <div className="flex items-start gap-3">
                                        <AlertCircle size={20} className="text-blue-500 shrink-0 mt-0.5" />
                                        <p className="text-sm font-medium text-slate-600">
                                            <span className="font-bold text-slate-900 block mb-1">Негизги Түшүндүрмө:</span>
                                            {MOCK_QUIZ.questions[currentQuestion].explanation}
                                        </p>
                                    </div>

                                    {/* AI Instant Detailed Breakdown Button */}
                                    {aiExplanation ? (
                                        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 text-purple-950 space-y-1">
                                            <div className="flex items-center gap-1.5 text-xs font-black text-purple-700 uppercase tracking-wider">
                                                <Sparkles size={14} /> ЖИ Тьютордун Тердеп-Майдалаган Талдоосу:
                                            </div>
                                            <p className="text-xs font-medium leading-relaxed">{aiExplanation}</p>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={handleFetchAiExplanation}
                                            disabled={isAiLoading}
                                            className="w-full py-3 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 font-bold text-xs rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            {isAiLoading ? (
                                                <>
                                                    <RefreshCw size={14} className="animate-spin" /> ЖИ Түшүндүрмөнү Даярдоодо...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles size={14} /> ✨ ЖИден Эмне Үчүн Бул Жооп Туура Экенин Тердеп Суроо (AI Instant Analysis)
                                                </>
                                            )}
                                        </button>
                                    )}

                                    <button
                                        onClick={handleNextQuestion}
                                        className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                                    >
                                        {currentQuestion === MOCK_QUIZ.questions.length - 1 ? "Жыйынтыктоо" : "Кийинки суроо"}
                                        <ArrowLeft size={18} className="rotate-180" />
                                    </button>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
