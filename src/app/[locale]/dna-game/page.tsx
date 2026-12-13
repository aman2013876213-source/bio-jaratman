"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Dna, Zap, Flame, Trophy, RotateCcw, Share2, Volume2, 
    VolumeX, Info, ArrowLeft, Check, Sparkles, AlertTriangle, 
    HelpCircle, X, ChevronRight, Award, Play
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import MobileBottomNav from "@/components/MobileBottomNav";

// Types
type BaseDNA = "A" | "T" | "G" | "C";
type BaseRNA = "A" | "U" | "G" | "C";
type Mode = "DNA_SPRINT" | "RNA_TRANSCRIPTION" | "ENDLESS";

interface BaseInfo {
    letter: string;
    nameKg: string;
    nameRu: string;
    color: string;
    border: string;
    text: string;
    lightBg: string;
}

const BASE_META: Record<string, BaseInfo> = {
    A: {
        letter: "A",
        nameKg: "Аденин",
        nameRu: "Аденин",
        color: "bg-emerald-500",
        border: "border-emerald-600",
        text: "text-emerald-700",
        lightBg: "bg-emerald-50"
    },
    T: {
        letter: "T",
        nameKg: "Тимин",
        nameRu: "Тимин",
        color: "bg-sky-500",
        border: "border-sky-600",
        text: "text-sky-700",
        lightBg: "bg-sky-50"
    },
    U: {
        letter: "U",
        nameKg: "Урацил",
        nameRu: "Урацил",
        color: "bg-indigo-500",
        border: "border-indigo-600",
        text: "text-indigo-700",
        lightBg: "bg-indigo-50"
    },
    G: {
        letter: "G",
        nameKg: "Гуанин",
        nameRu: "Гуанин",
        color: "bg-amber-500",
        border: "border-amber-600",
        text: "text-amber-700",
        lightBg: "bg-amber-50"
    },
    C: {
        letter: "C",
        nameKg: "Цитозин",
        nameRu: "Цитозин",
        color: "bg-rose-500",
        border: "border-rose-600",
        text: "text-rose-700",
        lightBg: "bg-rose-50"
    }
};

interface PairedStep {
    id: number;
    target: BaseDNA;
    matched: string;
    bonds: 2 | 3;
    isCorrect: boolean;
}

// Web Audio API Sound Synthesizer (Instant, zero file dependencies)
class SoundPlayer {
    private ctx: AudioContext | null = null;

    private getContext(): AudioContext | null {
        if (typeof window === "undefined") return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume();
        }
        return this.ctx;
    }

    playSuccess(combo: number) {
        try {
            const ctx = this.getContext();
            if (!ctx) return;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const baseFreq = 440;
            const pitch = baseFreq * Math.pow(1.06, Math.min(combo, 15));
            osc.frequency.setValueAtTime(pitch, ctx.currentTime);
            osc.type = "sine";
            gain.gain.setValueAtTime(0.12, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.15);
        } catch {
            // Audio ignore
        }
    }

    playError() {
        try {
            const ctx = this.getContext();
            if (!ctx) return;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.frequency.setValueAtTime(140, ctx.currentTime);
            osc.type = "sawtooth";
            gain.gain.setValueAtTime(0.15, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.25);
        } catch {
            // Audio ignore
        }
    }

    playLevelUp() {
        try {
            const ctx = this.getContext();
            if (!ctx) return;
            [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
                osc.type = "triangle";
                gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.08);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.2);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(ctx.currentTime + idx * 0.08);
                osc.stop(ctx.currentTime + idx * 0.08 + 0.2);
            });
        } catch {
            // Audio ignore
        }
    }
}

const soundManager = new SoundPlayer();

export default function DNAGamePage() {
    const locale = useLocale();
    const isRu = locale === "ru";

    // Game Mode
    const [mode, setMode] = useState<Mode>("DNA_SPRINT");
    const [gameState, setGameState] = useState<"IDLE" | "PLAYING" | "GAMEOVER">("IDLE");

    // Game Metrics
    const [score, setScore] = useState(0);
    const [combo, setCombo] = useState(0);
    const [maxCombo, setMaxCombo] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);
    const [errorCount, setErrorCount] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [lives, setLives] = useState(3);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [showRulesModal, setShowRulesModal] = useState(false);
    const [copiedShare, setCopiedShare] = useState(false);

    // Current Queue of Targets
    const [queue, setQueue] = useState<BaseDNA[]>([]);
    const [history, setHistory] = useState<PairedStep[]>([]);
    const [feedbackShake, setFeedbackShake] = useState(false);
    const [floatingText, setFloatingText] = useState<{ id: number; text: string; color: string }[]>([]);

    const nextIdRef = useRef(0);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // High Scores from localStorage
    const [highScore, setHighScore] = useState(0);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem(`bio_jaratman_dna_highscore_${mode}`);
            if (saved) setHighScore(parseInt(saved, 10));
        }
    }, [mode]);

    // Generate random DNA bases
    const getRandomBase = useCallback((): BaseDNA => {
        const bases: BaseDNA[] = ["A", "T", "G", "C"];
        return bases[Math.floor(Math.random() * bases.length)];
    }, []);

    // Get expected answer
    const getExpectedComplement = useCallback((target: BaseDNA, currentMode: Mode): string => {
        if (currentMode === "RNA_TRANSCRIPTION") {
            // RNA transcription rules: A -> U, T -> A, G -> C, C -> G
            if (target === "A") return "U";
            if (target === "T") return "A";
            if (target === "G") return "C";
            if (target === "C") return "G";
        } else {
            // Standard DNA rules: A <-> T, G <-> C
            if (target === "A") return "T";
            if (target === "T") return "A";
            if (target === "G") return "C";
            if (target === "C") return "G";
        }
        return "T";
    }, []);

    // Start Game
    const startGame = (selectedMode: Mode = mode) => {
        setMode(selectedMode);
        setGameState("PLAYING");
        setScore(0);
        setCombo(0);
        setMaxCombo(0);
        setCorrectCount(0);
        setErrorCount(0);
        setLives(3);
        setTimeLeft(selectedMode === "ENDLESS" ? 999 : 60);
        setHistory([]);
        setFloatingText([]);

        // Fill initial queue
        const initialQueue: BaseDNA[] = [];
        for (let i = 0; i < 6; i++) {
            initialQueue.push(getRandomBase());
        }
        setQueue(initialQueue);

        if (soundEnabled) soundManager.playLevelUp();
    };

    // Timer logic
    useEffect(() => {
        if (gameState !== "PLAYING") {
            if (timerRef.current) clearInterval(timerRef.current);
            return;
        }

        if (mode === "ENDLESS") return;

        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    endGame();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [gameState, mode]);

    // End Game
    const endGame = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        setGameState("GAMEOVER");

        // Save High Score
        if (typeof window !== "undefined") {
            const key = `bio_jaratman_dna_highscore_${mode}`;
            const prevHigh = parseInt(localStorage.getItem(key) || "0", 10);
            if (score > prevHigh) {
                localStorage.setItem(key, score.toString());
                setHighScore(score);
            }
        }
    };

    // Handle button input
    const handleInput = (playerChoice: string) => {
        if (gameState !== "PLAYING") return;
        if (queue.length === 0) return;

        const currentTarget = queue[0];
        const expected = getExpectedComplement(currentTarget, mode);
        const isMatch = playerChoice === expected;

        // Calculate hydrogen bonds (A=T or A=U is 2; G=C is 3)
        const bonds: 2 | 3 = (currentTarget === "A" || currentTarget === "T") ? 2 : 3;

        if (isMatch) {
            // Correct
            const newCombo = combo + 1;
            setCombo(newCombo);
            if (newCombo > maxCombo) setMaxCombo(newCombo);
            setCorrectCount(prev => prev + 1);

            // Base score: 10 + combo multiplier bonus
            const bonus = Math.min(newCombo * 2, 20);
            const pointsEarned = 10 + bonus;
            setScore(prev => prev + pointsEarned);

            if (soundEnabled) soundManager.playSuccess(newCombo);

            // Spawn floating text
            const textId = ++nextIdRef.current;
            const textLabel = newCombo >= 5 ? `🔥 +${pointsEarned} (x${newCombo})` : `+${pointsEarned}`;
            setFloatingText(prev => [...prev.slice(-3), { id: textId, text: textLabel, color: "text-emerald-600" }]);
            setTimeout(() => {
                setFloatingText(prev => prev.filter(t => t.id !== textId));
            }, 800);

            // Add to paired history
            setHistory(prev => [
                {
                    id: ++nextIdRef.current,
                    target: currentTarget,
                    matched: playerChoice,
                    bonds,
                    isCorrect: true
                },
                ...prev.slice(0, 7)
            ]);

            // Advance queue
            setQueue(prev => [...prev.slice(1), getRandomBase()]);
        } else {
            // Error (Mutation!)
            setCombo(0);
            setErrorCount(prev => prev + 1);
            setFeedbackShake(true);
            setTimeout(() => setFeedbackShake(false), 300);

            if (soundEnabled) soundManager.playError();

            // Spawn floating error text
            const textId = ++nextIdRef.current;
            setFloatingText(prev => [...prev.slice(-3), { id: textId, text: isRu ? "💥 Мутация!" : "💥 Мутация!", color: "text-rose-600" }]);
            setTimeout(() => {
                setFloatingText(prev => prev.filter(t => t.id !== textId));
            }, 800);

            // Endless mode: lose a life
            if (mode === "ENDLESS") {
                const nextLives = lives - 1;
                setLives(nextLives);
                if (nextLives <= 0) {
                    endGame();
                    return;
                }
            } else {
                // In sprint modes: -2 second penalty
                setTimeLeft(prev => Math.max(0, prev - 2));
            }

            // Still advance queue so player doesn't get stuck
            setHistory(prev => [
                {
                    id: ++nextIdRef.current,
                    target: currentTarget,
                    matched: playerChoice,
                    bonds,
                    isCorrect: false
                },
                ...prev.slice(0, 7)
            ]);
            setQueue(prev => [...prev.slice(1), getRandomBase()]);
        }
    };

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (gameState !== "PLAYING") return;
            const key = e.key.toUpperCase();

            if (key === "A" || key === "1" || key === "ARROWLEFT") {
                e.preventDefault();
                handleInput("A");
            } else if (key === "T" || key === "2" || key === "ARROWUP") {
                e.preventDefault();
                if (mode === "RNA_TRANSCRIPTION") {
                    handleInput("U");
                } else {
                    handleInput("T");
                }
            } else if (key === "U") {
                e.preventDefault();
                handleInput("U");
            } else if (key === "G" || key === "3" || key === "ARROWDOWN") {
                e.preventDefault();
                handleInput("G");
            } else if (key === "C" || key === "4" || key === "ARROWRIGHT") {
                e.preventDefault();
                handleInput("C");
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [gameState, queue, mode, combo]);

    // WhatsApp Share Text
    const handleShare = () => {
        const url = "https://bio-jaratman.vercel.app/kg/dna-game";
        const message = isRu
            ? `🧬 Я набрал ${score} очков в игре «ДНК-Мастер» на BioJaratman, соединив ${correctCount} нуклеотидов без мутаций! Сможешь превзойти мой рекорд? Сыграй тут: ${url}`
            : `🧬 Мен BioJaratman сайтындагы «ДНК-Мастер» оюнунда 60 секундда ${score} упай топтоп, ${correctCount} нуклеотидди мутациясыз курдум! Сен жете аласыңбы? Чакырыкты кабыл ал: ${url}`;
        
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, "_blank");
    };

    const handleCopy = () => {
        const url = "https://bio-jaratman.vercel.app/kg/dna-game";
        navigator.clipboard.writeText(url);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2000);
    };

    // Current target nucleotide
    const currentTarget = queue[0] || "A";
    const availableChoices: string[] = mode === "RNA_TRANSCRIPTION" 
        ? ["A", "U", "G", "C"] 
        : ["A", "T", "G", "C"];

    return (
        <div className={`min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-emerald-500 selection:text-white pb-24 md:pb-8 relative ${feedbackShake ? "animate-shake" : ""}`}>
            {/* Top Navigation Bar */}
            <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 px-4 py-3 shadow-xs">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link 
                            href="/dashboard"
                            className="p-2 -ml-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-bold"
                        >
                            <ArrowLeft size={18} />
                            <span className="hidden sm:inline">{isRu ? "Кабинет" : "Кабинет"}</span>
                        </Link>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs">
                                <Dna size={18} className="animate-pulse" />
                            </div>
                            <div>
                                <h1 className="font-black text-sm text-slate-900 leading-tight">
                                    {isRu ? "ДНК-Мастер" : "ДНК-Мастер"}
                                </h1>
                                <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">
                                    {mode === "DNA_SPRINT" && (isRu ? "ДНК Спринт" : "ДНК Спринт")}
                                    {mode === "RNA_TRANSCRIPTION" && (isRu ? "РНК Транскрипция" : "РНК Транскрипция")}
                                    {mode === "ENDLESS" && (isRu ? "Бесконечный режим" : "Чексиз режим")}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <LanguageSwitcher />
                        <button
                            onClick={() => setSoundEnabled(!soundEnabled)}
                            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                            title={soundEnabled ? (isRu ? "Выключить звук" : "Үндү өчүрүү") : (isRu ? "Включить звук" : "Үндү күйгүзүү")}
                        >
                            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                        </button>
                        <button
                            onClick={() => setShowRulesModal(true)}
                            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                            title={isRu ? "Правила" : "Эрежелер"}
                        >
                            <HelpCircle size={18} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Area */}
            <main className="max-w-2xl mx-auto w-full px-4 py-4 flex-1 flex flex-col justify-between">
                
                {/* 1. LOBBY / IDLE SCREEN */}
                {gameState === "IDLE" && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="my-auto py-6 space-y-6 text-center"
                    >
                        {/* Hero Badge */}
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black shadow-xs">
                            <Sparkles size={14} className="text-emerald-600" />
                            <span>{isRu ? "Интерактивная био-игра" : "Интерактивдүү био-оюн"}</span>
                        </div>

                        <div className="space-y-2">
                            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-xl shadow-emerald-600/25">
                                <Dna size={42} className="animate-spin" style={{ animationDuration: "12s" }} />
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                {isRu ? "Собери спираль ДНК!" : "ДНК Спиралин Жый!"}
                            </h2>
                            <p className="text-slate-600 text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
                                {isRu 
                                    ? "Используй закон комплементарности (А=Т, Г≡Ц). Нажимай правильные нуклеотиды на максимальной скорости и избегай мутаций!"
                                    : "Комплементардуулук мыйзамын (А=Т, Г≡Ц) колдон. Нуклеотиддерди максималдуу ылдамдыкта туташтырып, мутациялардан кач!"}
                            </p>
                        </div>

                        {/* Mode Selector */}
                        <div className="bg-white border border-slate-200/90 rounded-3xl p-3 shadow-sm max-w-md mx-auto space-y-2">
                            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest text-left px-3 pt-1">
                                {isRu ? "Выберите режим игры:" : "Оюндун режимин тандаңыз:"}
                            </div>
                            
                            <button
                                onClick={() => setMode("DNA_SPRINT")}
                                className={`w-full p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between text-left cursor-pointer ${
                                    mode === "DNA_SPRINT"
                                        ? "border-emerald-500 bg-emerald-50/70 text-slate-900 shadow-xs"
                                        : "border-slate-100 hover:border-slate-200 text-slate-600 bg-white"
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black shrink-0">
                                        ⚡
                                    </div>
                                    <div>
                                        <p className="font-black text-sm text-slate-900">{isRu ? "Классический ДНК Спринт" : "Классикалык ДНК Спринт"}</p>
                                        <p className="text-xs text-slate-500">60 сек · А ↔ Т, Г ↔ Ц</p>
                                    </div>
                                </div>
                                <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                                    {isRu ? "Популярный" : "Сунушталган"}
                                </span>
                            </button>

                            <button
                                onClick={() => setMode("RNA_TRANSCRIPTION")}
                                className={`w-full p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between text-left cursor-pointer ${
                                    mode === "RNA_TRANSCRIPTION"
                                        ? "border-indigo-500 bg-indigo-50/70 text-slate-900 shadow-xs"
                                        : "border-slate-100 hover:border-slate-200 text-slate-600 bg-white"
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black shrink-0">
                                        🧬
                                    </div>
                                    <div>
                                        <p className="font-black text-sm text-slate-900">{isRu ? "РНК Транскрипция" : "РНК Транскрипциясы"}</p>
                                        <p className="text-xs text-slate-500">60 сек · А ↔ У (Урацил!), Т ↔ А</p>
                                    </div>
                                </div>
                                <span className="text-xs font-black text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-full">
                                    ЖРТ / ОРТ
                                </span>
                            </button>

                            <button
                                onClick={() => setMode("ENDLESS")}
                                className={`w-full p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between text-left cursor-pointer ${
                                    mode === "ENDLESS"
                                        ? "border-amber-500 bg-amber-50/70 text-slate-900 shadow-xs"
                                        : "border-slate-100 hover:border-slate-200 text-slate-600 bg-white"
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black shrink-0">
                                        🛡️
                                    </div>
                                    <div>
                                        <p className="font-black text-sm text-slate-900">{isRu ? "Марафон без мутаций" : "Чексиз Марафон"}</p>
                                        <p className="text-xs text-slate-500">{isRu ? "3 жизни · Сколько соберешь?" : "3 өмүр · Канча жыйнай аласың?"}</p>
                                    </div>
                                </div>
                            </button>
                        </div>

                        {/* High Score Badge */}
                        {highScore > 0 && (
                            <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 py-2 px-4 rounded-full max-w-xs mx-auto shadow-2xs">
                                <Trophy size={15} className="text-amber-500" />
                                <span>{isRu ? `Ваш рекорд: ${highScore} очков` : `Сиздин рекордуңуз: ${highScore} упай`}</span>
                            </div>
                        )}

                        {/* Start Button */}
                        <div className="pt-2">
                            <button
                                onClick={() => startGame(mode)}
                                className="w-full max-w-md mx-auto py-4 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-black text-base shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                            >
                                <Play size={20} className="fill-white" />
                                <span>{isRu ? "Начать игру" : "Оюнду баштоо"}</span>
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* 2. ACTIVE GAMEPLAY SCREEN */}
                {gameState === "PLAYING" && (
                    <div className="flex-1 flex flex-col justify-between py-2 space-y-4">
                        {/* Top Live Stats Bar */}
                        <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-xs flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-3 py-1.5 rounded-xl font-black text-sm flex items-center gap-1.5">
                                    <Zap size={16} className="fill-emerald-500" />
                                    <span>{score} XP</span>
                                </div>
                                {combo >= 2 && (
                                    <motion.div 
                                        initial={{ scale: 0.8 }}
                                        animate={{ scale: 1 }}
                                        className="bg-orange-50 border border-orange-100 text-orange-600 px-2.5 py-1.5 rounded-xl font-black text-xs flex items-center gap-1"
                                    >
                                        <Flame size={14} className="fill-orange-500" />
                                        <span>x{combo}</span>
                                    </motion.div>
                                )}
                            </div>

                            {/* Timer or Lives */}
                            <div>
                                {mode === "ENDLESS" ? (
                                    <div className="flex items-center gap-1">
                                        {[1, 2, 3].map(heartIdx => (
                                            <span key={heartIdx} className={`text-base ${heartIdx <= lives ? "opacity-100" : "opacity-20 grayscale"}`}>
                                                ❤️
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <div className={`px-3 py-1.5 rounded-xl font-mono font-black text-sm flex items-center gap-1.5 ${
                                        timeLeft <= 10 
                                            ? "bg-rose-50 border border-rose-200 text-rose-600 animate-pulse" 
                                            : "bg-slate-100 text-slate-800"
                                    }`}>
                                        <span>⏱️</span>
                                        <span>{timeLeft}s</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Floating Text Overlay */}
                        <div className="relative h-6 flex items-center justify-center pointer-events-none">
                            <AnimatePresence>
                                {floatingText.map(item => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, y: 10, scale: 0.8 }}
                                        animate={{ opacity: 1, y: -15, scale: 1.1 }}
                                        exit={{ opacity: 0, y: -30 }}
                                        className={`absolute font-black text-sm sm:text-base ${item.color} drop-shadow-xs`}
                                    >
                                        {item.text}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>

                        {/* Central DNA Helix Ladder View */}
                        <div className="bg-white border-2 border-slate-200/90 rounded-3xl p-5 shadow-sm relative overflow-hidden flex flex-col items-center">
                            {/* DNA Axis Background line */}
                            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-dashed border-r border-slate-200 pointer-events-none" />

                            <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                                <span>{isRu ? "Целевой нуклеотид:" : "Кезектеги нуклеотид:"}</span>
                            </div>

                            {/* The Current Target to Match */}
                            <div className="w-full max-w-sm flex items-center justify-between px-4 py-2 relative z-10">
                                {/* Left strand: incoming template base */}
                                <motion.div 
                                    key={currentTarget + queue.length}
                                    initial={{ scale: 0.8, x: -20, opacity: 0 }}
                                    animate={{ scale: 1, x: 0, opacity: 1 }}
                                    transition={{ type: "spring", damping: 15 }}
                                    className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl ${BASE_META[currentTarget].color} text-white flex flex-col items-center justify-center shadow-lg border-2 ${BASE_META[currentTarget].border}`}
                                >
                                    <span className="text-3xl sm:text-4xl font-black">{currentTarget}</span>
                                    <span className="text-[10px] font-bold opacity-90">{BASE_META[currentTarget].nameKg}</span>
                                </motion.div>

                                {/* Central Hydrogen Bonds Indicator */}
                                <div className="flex flex-col items-center justify-center px-2">
                                    <div className="text-xs font-black text-slate-400 font-mono tracking-widest animate-pulse">
                                        {(currentTarget === "A" || currentTarget === "T") ? "═ 2 ═" : "≡ 3 ≡"}
                                    </div>
                                    <span className="text-[9px] font-bold text-slate-400 mt-0.5 text-center leading-tight">
                                        {isRu ? "связи" : "байланыш"}
                                    </span>
                                </div>

                                {/* Right strand: waiting for user input */}
                                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/50 flex flex-col items-center justify-center text-emerald-600 animate-pulse shadow-inner">
                                    <span className="text-2xl font-black">?</span>
                                    <span className="text-[10px] font-bold">{isRu ? "Выбери" : "Танда"}</span>
                                </div>
                            </div>

                            {/* Upcoming queue preview */}
                            <div className="mt-5 w-full max-w-xs pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 font-bold px-2">
                                <span>{isRu ? "Следующие:" : "Кийинкилер:"}</span>
                                <div className="flex items-center gap-1.5">
                                    {queue.slice(1, 5).map((base, idx) => (
                                        <div 
                                            key={idx}
                                            className={`w-7 h-7 rounded-lg ${BASE_META[base].lightBg} ${BASE_META[base].text} border ${BASE_META[base].border} flex items-center justify-center font-black text-xs shadow-2xs`}
                                        >
                                            {base}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Recent history / Successfully built ladder */}
                            {history.length > 0 && (
                                <div className="mt-4 w-full max-w-sm space-y-1.5 pt-3 border-t border-slate-100">
                                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 text-center">
                                        {isRu ? "Собранная цепочка:" : "Жыйылган спираль:"}
                                    </div>
                                    <div className="flex flex-col gap-1 max-h-24 overflow-hidden opacity-85">
                                        {history.slice(0, 3).map((item) => (
                                            <div 
                                                key={item.id}
                                                className={`flex items-center justify-between px-3 py-1 rounded-xl text-xs font-black ${
                                                    item.isCorrect 
                                                        ? "bg-slate-50 border border-slate-200 text-slate-700" 
                                                        : "bg-rose-50 border border-rose-200 text-rose-700"
                                                }`}
                                            >
                                                <span className={`${BASE_META[item.target]?.text}`}>{item.target} ({BASE_META[item.target]?.nameKg})</span>
                                                <span className="text-[10px] text-slate-400 font-mono">
                                                    {item.bonds === 2 ? "══" : "≡≡"}
                                                </span>
                                                <span className={`${BASE_META[item.matched]?.text}`}>
                                                    {item.matched} {item.isCorrect ? "✓" : "✗"}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Controls: 4 Big Touch Buttons */}
                        <div className="space-y-2">
                            <div className="text-center text-[11px] font-bold text-slate-400">
                                {isRu ? "Нажмите комплементарную пару:" : "Комплементардуу жубун басыңыз:"}
                            </div>
                            
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-md mx-auto">
                                {availableChoices.map((choice) => {
                                    const meta = BASE_META[choice];
                                    return (
                                        <button
                                            key={choice}
                                            onClick={() => handleInput(choice)}
                                            className={`p-4 rounded-2xl text-white font-black transition-all active:scale-95 shadow-md hover:shadow-lg flex flex-col items-center justify-center gap-1 cursor-pointer select-none ${meta.color} border-b-4 ${meta.border}`}
                                        >
                                            <span className="text-2xl sm:text-3xl leading-none">{choice}</span>
                                            <span className="text-[11px] font-bold opacity-95">{meta.nameKg}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Keyboard hint for desktop */}
                            <div className="hidden sm:flex justify-center items-center gap-4 text-[10px] font-bold text-slate-400 pt-1">
                                <span>Баскычтоп: A, T, G, C же 1, 2, 3, 4</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* 3. GAME OVER SCREEN */}
                {gameState === "GAMEOVER" && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="my-auto py-6 space-y-6 text-center max-w-md mx-auto w-full"
                    >
                        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-600 flex items-center justify-center text-white shadow-xl shadow-emerald-600/30">
                            <Trophy size={40} className="text-amber-300" />
                        </div>

                        <div>
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                                {isRu ? "Игра завершена!" : "Оюн аяктады!"}
                            </h2>
                            <p className="text-slate-500 text-xs sm:text-sm mt-1">
                                {mode === "DNA_SPRINT" && (isRu ? "Результаты 60-секундного ДНК спринта" : "60 секунддук ДНК спринт жыйынтыгы")}
                                {mode === "RNA_TRANSCRIPTION" && (isRu ? "Результаты РНК транскрипции" : "РНК транскрипциясынын жыйынтыгы")}
                                {mode === "ENDLESS" && (isRu ? "Результаты марафона" : "Марафондун жыйынтыгы")}
                            </p>
                        </div>

                        {/* Score Summary Card */}
                        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
                            <div className="py-2 border-b border-slate-100">
                                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                                    {isRu ? "Общий счет" : "Жалпы Упай"}
                                </span>
                                <div className="text-4xl font-black text-emerald-600 mt-1">
                                    {score} XP
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                                    <div className="text-lg font-black text-slate-800">{correctCount}</div>
                                    <div className="text-[10px] text-slate-400 font-bold">{isRu ? "Верно" : "Туура"}</div>
                                </div>
                                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                                    <div className="text-lg font-black text-orange-600">x{maxCombo}</div>
                                    <div className="text-[10px] text-slate-400 font-bold">Макс Комбо</div>
                                </div>
                                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                                    <div className="text-lg font-black text-rose-600">{errorCount}</div>
                                    <div className="text-[10px] text-slate-400 font-bold">{isRu ? "Мутации" : "Мутация"}</div>
                                </div>
                            </div>

                            {/* Accuracy Percentage */}
                            <div className="text-xs font-bold text-slate-600 flex items-center justify-between px-2 pt-1">
                                <span>{isRu ? "Точность репликации:" : "Репликация тактыгы:"}</span>
                                <span className="text-emerald-700 font-black">
                                    {(correctCount + errorCount) > 0 
                                        ? Math.round((correctCount / (correctCount + errorCount)) * 100) 
                                        : 0}%
                                </span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-2.5">
                            <button
                                onClick={() => startGame(mode)}
                                className="w-full py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base shadow-md shadow-emerald-600/25 transition flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <RotateCcw size={18} />
                                <span>{isRu ? "Сыграть еще раз" : "Кайра ойноо"}</span>
                            </button>

                            <button
                                onClick={handleShare}
                                className="w-full py-3.5 px-6 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-sm shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Share2 size={16} className="text-emerald-600" />
                                <span>{isRu ? "Поделиться рекордом в WhatsApp" : "Рекорд менен WhatsApp аркылуу мактануу"}</span>
                            </button>

                            <button
                                onClick={() => setGameState("IDLE")}
                                className="text-xs font-bold text-slate-400 hover:text-slate-700 py-1"
                            >
                                {isRu ? "Выбрать другой режим" : "Башка режимди тандоо"}
                            </button>
                        </div>
                    </motion.div>
                )}
            </main>

            {/* Rules Modal (Chargaff's Rules & RNA Cheat Sheet) */}
            <AnimatePresence>
                {showRulesModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-100"
                        >
                            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black">
                                        🧬
                                    </div>
                                    <h3 className="font-black text-base text-slate-900">
                                        {isRu ? "Правило комплементарности" : "Комплементардуулук эрежеси"}
                                    </h3>
                                </div>
                                <button
                                    onClick={() => setShowRulesModal(false)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                                <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl">
                                    <p className="font-black text-emerald-800 mb-1">
                                        {isRu ? "1. Правило Чаргаффа в ДНК:" : "1. ДНКдагы Чаргаффтын эрежеси:"}
                                    </p>
                                    <p>• <strong>А (Аденин)</strong> ═ <strong>Т (Тимин)</strong> (2 суутектик байланыш)</p>
                                    <p>• <strong>Г (Гуанин)</strong> ≡ <strong>Ц (Цитозин)</strong> (3 суутектик байланыш)</p>
                                    <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                                        {isRu ? "Формула: А = Т, Г = Ц жана (А+Г) = (Т+Ц)" : "Формула: А = Т, Г = Ц жана (А+Г) = (Т+Ц)"}
                                    </p>
                                </div>

                                <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-2xl">
                                    <p className="font-black text-indigo-800 mb-1">
                                        {isRu ? "2. РНК транскрипциясындагы айырма:" : "2. РНК транскрипциясындагы айырма:"}
                                    </p>
                                    <p>• РНКда Тимин жок, анын ордуна <strong>У (Урацил)</strong> болот!</p>
                                    <p>• ДНКдагы <strong>А</strong> ➔ РНКдагы <strong>У</strong></p>
                                    <p>• ДНКдагы <strong>Т</strong> ➔ РНКдагы <strong>А</strong></p>
                                    <p>• ДНКдагы <strong>Г</strong> ➔ РНКдагы <strong>Ц</strong>, <strong>Ц</strong> ➔ <strong>Г</strong></p>
                                </div>

                                <div className="bg-amber-50 border border-amber-100 p-3 rounded-2xl text-[11px]">
                                    <p className="font-black text-amber-800 mb-0.5">
                                        {isRu ? "⚡ Лайфхак для ОРТ:" : "⚡ ЖРТ үчүн кеңеш:"}
                                    </p>
                                    <p>
                                        {isRu 
                                            ? "Г-Ц байланышы 3 суутектик байланыш болгондуктан, А-Т байланышына караганда күчтүүрөөк жана ысыкка туруктуу келет!"
                                            : "Г-Ц ортосунда 3 суутектик байланыш болгондуктан, А-Т байланышына караганда бекем жана жогорку температурага чыдамдуу келет!"}
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowRulesModal(false)}
                                className="w-full py-3 rounded-xl bg-emerald-600 text-white font-black text-xs hover:bg-emerald-500 transition cursor-pointer"
                            >
                                {isRu ? "Понятно, играть!" : "Түшүндүм, ойнойм!"}
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Mobile Bottom Nav */}
            <MobileBottomNav />
        </div>
    );
}
