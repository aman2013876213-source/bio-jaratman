"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, CheckCircle2, XCircle, RotateCcw, Trophy } from "lucide-react";

interface DictionaryTerm {
    id: string;
    term: string;
    definition: string;
    courseId?: string;
}

interface Question {
    correctTerm: string;
    definition: string;
    options: string[];
}

interface QuizModeProps {
    dictionaryData: DictionaryTerm[];
}

export default function QuizMode({ dictionaryData }: QuizModeProps) {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isFinished, setIsFinished] = useState(false);
    
    // Generate a new 10-question quiz
    const generateQuiz = () => {
        if (dictionaryData.length < 10) return; // safety check
        
        // Pick 10 random terms
        const shuffledData = [...dictionaryData].sort(() => 0.5 - Math.random());
        const selectedTerms = shuffledData.slice(0, 10);
        
        const generatedQuestions: Question[] = selectedTerms.map(termObj => {
            // Find 3 random distractors
            const distractors = [...dictionaryData]
                .filter(t => t.id !== termObj.id)
                .sort(() => 0.5 - Math.random())
                .slice(0, 3)
                .map(t => t.term);
                
            const options = [...distractors, termObj.term].sort(() => 0.5 - Math.random());
            
            return {
                correctTerm: termObj.term,
                definition: termObj.definition,
                options
            };
        });
        
        setQuestions(generatedQuestions);
        setCurrentIndex(0);
        setScore(0);
        setSelectedAnswer(null);
        setIsFinished(false);
    };

    useEffect(() => {
        generateQuiz();
    }, [dictionaryData]);

    const handleAnswer = (option: string) => {
        if (selectedAnswer !== null) return; // Prevent multiple clicks
        
        setSelectedAnswer(option);
        
        const isCorrect = option === questions[currentIndex].correctTerm;
        if (isCorrect) {
            setScore(prev => prev + 1);
        }
        
        setTimeout(() => {
            setCurrentIndex(prevIndex => {
                if (prevIndex < questions.length - 1) {
                    setSelectedAnswer(null);
                    return prevIndex + 1;
                } else {
                    setIsFinished(true);
                    return prevIndex;
                }
            });
        }, 1200);
    };

    if (questions.length === 0) {
        return <div className="p-8 text-center text-slate-500 font-medium">Тест жүктөлүүдө...</div>;
    }

    if (isFinished) {
        return (
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-xl mx-auto mt-12 bg-white p-8 rounded-3xl shadow-xl border border-slate-100 text-center"
            >
                <div className="w-20 h-20 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Trophy size={40} />
                </div>
                <h2 className="text-3xl font-black text-slate-900 mb-2">Тест аяктады!</h2>
                <p className="text-slate-500 font-medium mb-8">
                    Сиз {questions.length} суроонун ичинен <span className="text-emerald-600 font-bold">{score}</span> туура жооп таптыңыз.
                </p>
                
                <button 
                    onClick={generateQuiz}
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl mx-auto transition-colors"
                >
                    <RotateCcw size={20} />
                    Кайра баштоо
                </button>
            </motion.div>
        );
    }

    const currentQuestion = questions[currentIndex];

    return (
        <div className="max-w-2xl mx-auto mt-8">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2 text-slate-500 font-bold">
                    <Brain size={20} className="text-purple-500" />
                    <span>Суроо: {currentIndex + 1} / {questions.length}</span>
                </div>
                <div className="text-slate-500 font-bold">
                    Упай: <span className="text-emerald-600">{score}</span>
                </div>
            </div>

            <div className="bg-white p-6 md:p-10 rounded-3xl shadow-lg border border-slate-100 mb-8">
                <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-4">Бул кайсы терминдин түшүндүрмөсү?</p>
                <h3 className="text-xl md:text-2xl font-black text-slate-900 leading-relaxed mb-6">
                    "{currentQuestion.definition}"
                </h3>
                
                <div className="space-y-3">
                    {currentQuestion.options.map((option, idx) => {
                        const isSelected = selectedAnswer === option;
                        const isCorrectAnswer = option === currentQuestion.correctTerm;
                        
                        let buttonStyle = "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700";
                        
                        // Apply colors after an answer is selected
                        if (selectedAnswer !== null) {
                            if (isCorrectAnswer) {
                                buttonStyle = "bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm"; // green for correct option
                            } else if (isSelected && !isCorrectAnswer) {
                                buttonStyle = "bg-red-50 border-red-500 text-red-800 shadow-sm"; // red for incorrect selection
                            } else {
                                buttonStyle = "bg-slate-50 border-slate-200 text-slate-400 opacity-50"; // fade others
                            }
                        }

                        return (
                            <button
                                key={idx}
                                disabled={selectedAnswer !== null}
                                onClick={() => handleAnswer(option)}
                                className={`w-full text-left px-4 md:px-6 py-4 rounded-2xl border-2 font-bold transition-all flex items-center justify-between gap-4 ${buttonStyle}`}
                            >
                                <span className="flex-1 whitespace-normal break-words leading-snug">{option}</span>
                                {selectedAnswer !== null && isCorrectAnswer && <CheckCircle2 className="text-emerald-600 shrink-0" size={24} />}
                                {selectedAnswer !== null && isSelected && !isCorrectAnswer && <XCircle className="text-red-600 shrink-0" size={24} />}
                            </button>
                        );
                    })}
                </div>
            </div>
            
            {/* Progress Bar */}
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-emerald-500 transition-all duration-300" 
                    style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
                />
            </div>
        </div>
    );
}
