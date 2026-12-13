"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Swords, Trophy, Users, Bot, Zap, Clock, CheckCircle2, 
    XCircle, Share2, Copy, Check, ArrowRight, RotateCcw, 
    Sparkles, ShieldAlert, Award, Flame, ChevronRight, Home
} from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { useUser } from "@clerk/nextjs";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { 
    createBattleRoom, 
    joinBattleRoom, 
    getBattleRoomState, 
    submitBattleAnswer,
    PlayerAnswer 
} from "@/actions/battle";
import { BattleQuestion } from "@/data/battle-questions";
import MobileBottomNav from "@/components/MobileBottomNav";

function BattleGameContent() {
    const locale = useLocale();
    const isRu = locale === "ru";
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, isLoaded } = useUser();

    // Mode state: 'LOBBY' | 'WAITING_FRIEND' | 'PLAYING' | 'FINISHED'
    const [gameState, setGameState] = useState<"LOBBY" | "WAITING_FRIEND" | "PLAYING" | "FINISHED">("LOBBY");
    const [lobbyTab, setLobbyTab] = useState<"FRIEND" | "AI">("FRIEND");

    // Inputs
    const [playerName, setPlayerName] = useState("");
    const [roomCodeInput, setRoomCodeInput] = useState("");
    const [aiDifficulty, setAiDifficulty] = useState<"EASY" | "NORMAL" | "HARD">("NORMAL");
    const [selectedTopic, setSelectedTopic] = useState<string>("ALL");
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [copiedLink, setCopiedLink] = useState(false);

    // Active Room State
    const [roomCode, setRoomCode] = useState<string>("");
    const [playerNum, setPlayerNum] = useState<1 | 2>(1);
    const [roomData, setRoomData] = useState<any>(null);

    // In-Game state
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [questionAnswered, setQuestionAnswered] = useState(false);
    const [lastScoreGained, setLastScoreGained] = useState<number | null>(null);
    const [isLastCorrect, setIsLastCorrect] = useState<boolean | null>(null);
    const [timeLeft, setTimeLeft] = useState(15);
    const questionStartTimeRef = useRef<number>(Date.now());
    const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Initialize player name from Clerk user
    useEffect(() => {
        if (user) {
            const name = user.firstName 
                ? `${user.firstName} ${user.lastName || ""}`.trim() 
                : user.username || "Биолог";
            setPlayerName(name);
        } else if (!playerName) {
            setPlayerName(isRu ? "Игрок" : "Оюнчу");
        }
    }, [user, isRu]);

    // Check if room param exists in URL
    useEffect(() => {
        const roomFromUrl = searchParams.get("room");
        if (roomFromUrl) {
            setRoomCodeInput(roomFromUrl.toUpperCase());
            setLobbyTab("FRIEND");
        }
    }, [searchParams]);

    // Polling room state when waiting for friend or playing
    useEffect(() => {
        if (!roomCode || (gameState !== "WAITING_FRIEND" && gameState !== "PLAYING")) {
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            return;
        }

        const poll = async () => {
            const res = await getBattleRoomState({ code: roomCode });
            if (res.success && res.room) {
                setRoomData(res.room);

                // If friend just joined while waiting
                if (gameState === "WAITING_FRIEND" && res.room.status === "IN_PROGRESS") {
                    setGameState("PLAYING");
                    questionStartTimeRef.current = Date.now();
                }

                // If match finished
                if (res.room.status === "FINISHED") {
                    setGameState("FINISHED");
                }
            }
        };

        // Poll immediately and then every 1200ms
        poll();
        pollIntervalRef.current = setInterval(poll, 1200);

        return () => {
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
        };
    }, [roomCode, gameState]);

    // Question Countdown Timer (15 seconds)
    useEffect(() => {
        if (gameState !== "PLAYING" || questionAnswered) return;

        setTimeLeft(15);
        questionStartTimeRef.current = Date.now();

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    // Time out: submit automatic wrong answer
                    handleAnswer(-1, 15000);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [gameState, currentQuestionIndex, questionAnswered]);

    // Handle Create Room
    const handleCreateRoom = async (isAi: boolean = false) => {
        if (!playerName.trim()) {
            setErrorMessage(isRu ? "Пожалуйста, введите ваше имя" : "Сураныч, өз атыңызды жазыңыз");
            return;
        }
        setLoading(true);
        setErrorMessage("");

        const res = await createBattleRoom({
            playerName: playerName.trim(),
            playerId: user?.id || null,
            topic: selectedTopic,
            isAi,
            aiDifficulty
        });

        setLoading(false);
        if (res.success && res.code && res.room) {
            setRoomCode(res.code);
            setPlayerNum(1);
            setRoomData(res.room);
            setCurrentQuestionIndex(0);
            setSelectedOption(null);
            setQuestionAnswered(false);

            if (isAi) {
                setGameState("PLAYING");
                questionStartTimeRef.current = Date.now();
            } else {
                setGameState("WAITING_FRIEND");
            }
        } else {
            setErrorMessage(res.error || (isRu ? "Ошибка создания комнаты" : "Бөлмө түзүүдө ката кетти"));
        }
    };

    // Handle Join Room
    const handleJoinRoom = async () => {
        if (!roomCodeInput.trim()) {
            setErrorMessage(isRu ? "Введите код комнаты" : "Бөлмө кодун жазыңыз");
            return;
        }
        if (!playerName.trim()) {
            setErrorMessage(isRu ? "Введите ваше имя" : "Өз атыңызды жазыңыз");
            return;
        }

        setLoading(true);
        setErrorMessage("");

        const res = await joinBattleRoom({
            code: roomCodeInput.trim(),
            playerName: playerName.trim(),
            playerId: user?.id || null
        });

        setLoading(false);
        if (res.success && res.room) {
            setRoomCode(res.room.code);
            setPlayerNum(res.playerNum as 1 | 2);
            setRoomData(res.room);
            setCurrentQuestionIndex(0);
            setSelectedOption(null);
            setQuestionAnswered(false);
            setGameState("PLAYING");
            questionStartTimeRef.current = Date.now();
        } else {
            setErrorMessage(res.error || (isRu ? "Не удалось войти" : "Бөлмөгө кирүү мүмкүн болбоду"));
        }
    };

    // Handle Answer Submission
    const handleAnswer = async (optionIndex: number, forcedTimeMs?: number) => {
        if (questionAnswered || !roomData) return;
        setQuestionAnswered(true);
        setSelectedOption(optionIndex);

        const timeTakenMs = forcedTimeMs !== undefined 
            ? forcedTimeMs 
            : Math.min(15000, Date.now() - questionStartTimeRef.current);

        const res = await submitBattleAnswer({
            code: roomCode,
            playerNum,
            questionIndex: currentQuestionIndex,
            selectedOptionIndex: optionIndex,
            timeTakenMs,
            userId: user?.id || null
        });

        if (res.success && res.room) {
            setRoomData(res.room);
            setLastScoreGained(res.roundScore || 0);
            setIsLastCorrect(!!res.isCorrect);

            // Wait 1.5s to show round feedback before advancing
            setTimeout(() => {
                if (currentQuestionIndex < 4) {
                    setCurrentQuestionIndex(prev => prev + 1);
                    setSelectedOption(null);
                    setQuestionAnswered(false);
                    setLastScoreGained(null);
                    setIsLastCorrect(null);
                    questionStartTimeRef.current = Date.now();
                } else {
                    setGameState("FINISHED");
                }
            }, 1500);
        }
    };

    const getShareUrl = () => {
        if (typeof window === "undefined") return "";
        return `${window.location.origin}/${locale}/battle?room=${roomCode}`;
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(getShareUrl());
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
    };

    const handleWhatsAppShare = () => {
        const text = isRu 
            ? `⚔️ Бросаю тебе вызов в Биологическом Баттле ОРТ! Сможешь победить меня? Заходи по ссылке: ${getShareUrl()}`
            : `⚔️ ЖРТ Биологиядан мага каршы чыгып көр! Ким күчтүү экенин көрөлү! Батлга кир: ${getShareUrl()}`;
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
    };

    const resetToLobby = () => {
        setGameState("LOBBY");
        setRoomCode("");
        setRoomData(null);
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setQuestionAnswered(false);
        setLastScoreGained(null);
        setIsLastCorrect(null);
    };

    // Questions array
    const questions: BattleQuestion[] = roomData?.parsedQuestions || [];
    const currentQ: BattleQuestion | undefined = questions[currentQuestionIndex];

    const myScore = playerNum === 1 ? (roomData?.player1Score || 0) : (roomData?.player2Score || 0);
    const opponentScore = playerNum === 1 ? (roomData?.player2Score || 0) : (roomData?.player1Score || 0);
    const myName = playerNum === 1 ? roomData?.player1Name : roomData?.player2Name;
    const opponentName = playerNum === 1 ? (roomData?.player2Name || (isRu ? "Ожидание..." : "Күтүлүүдө...")) : roomData?.player1Name;

    const myAnswers: PlayerAnswer[] = (playerNum === 1 ? roomData?.parsedPlayer1Answers : roomData?.parsedPlayer2Answers) || [];
    const opponentAnswers: PlayerAnswer[] = (playerNum === 1 ? roomData?.parsedPlayer2Answers : roomData?.parsedPlayer1Answers) || [];

    // ==========================================
    // RENDER LOBBY (LIGHT THEME)
    // ==========================================
    if (gameState === "LOBBY") {
        return (
            <div className="min-h-screen bg-slate-50 text-slate-900 relative flex flex-col justify-between pt-6 pb-28 px-4 selection:bg-emerald-500 selection:text-white">
                {/* Top Header */}
                <header className="max-w-4xl mx-auto w-full flex items-center justify-between pb-6 border-b border-slate-200">
                    <Link href="/dashboard" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition text-sm">
                        <Home className="w-4 h-4" />
                        <span>{isRu ? "Кабинет" : "Кабинет"}</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <LanguageSwitcher />
                        <span className="px-3 py-1 text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center gap-1.5 shadow-sm">
                            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            1v1 PvP Battle
                        </span>
                    </div>
                </header>

                {/* Main Card */}
                <main className="max-w-xl mx-auto w-full my-auto py-8">
                    <div className="text-center mb-8">
                        <motion.div 
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-emerald-100 border border-emerald-200 mb-4 shadow-sm"
                        >
                            <Swords className="w-10 h-10 text-emerald-600" />
                        </motion.div>
                        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 mb-2">
                            {isRu ? "Биологический Баттл" : "Биология Батлы"}
                        </h1>
                        <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto">
                            {isRu 
                                ? "Сразись 1 на 1 с другом или ИИ! 5 вопросов, 15 секунд на каждый, побеждает быстрейший."
                                : "Досуң же ЖИ менен 1v1 беттеш! 5 суроо, ар бирине 15 секунд, эң тез жана так тапканы жеңет."}
                        </p>
                    </div>

                    {/* Form Container */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                        {/* Name Input */}
                        <div className="mb-6">
                            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">
                                {isRu ? "Ваше имя в игре" : "Оюндагы атыңыз"}
                            </label>
                            <input
                                type="text"
                                value={playerName}
                                onChange={(e) => setPlayerName(e.target.value)}
                                placeholder={isRu ? "Например: Азамат" : "Мисалы: Азамат"}
                                className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition text-base font-semibold"
                                maxLength={25}
                            />
                        </div>

                        {/* Tabs */}
                        <div className="grid grid-cols-2 p-1.5 bg-slate-100 rounded-2xl mb-6 border border-slate-200">
                            <button
                                onClick={() => setLobbyTab("FRIEND")}
                                className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition cursor-pointer ${
                                    lobbyTab === "FRIEND"
                                        ? "bg-white text-emerald-700 shadow-sm"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                <Users className="w-4 h-4" />
                                {isRu ? "С другом" : "Дос менен"}
                            </button>
                            <button
                                onClick={() => setLobbyTab("AI")}
                                className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition cursor-pointer ${
                                    lobbyTab === "AI"
                                        ? "bg-white text-purple-700 shadow-sm"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                <Bot className="w-4 h-4" />
                                {isRu ? "С ИИ Ботом" : "ЖИ Бот менен"}
                            </button>
                        </div>

                        {/* Error Message */}
                        {errorMessage && (
                            <motion.div 
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center gap-2.5 font-medium"
                            >
                                <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" />
                                <span>{errorMessage}</span>
                            </motion.div>
                        )}

                        {/* TAB 1: Play with Friend */}
                        {lobbyTab === "FRIEND" && (
                            <div className="space-y-4">
                                <button
                                    onClick={() => handleCreateRoom(false)}
                                    disabled={loading}
                                    className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-base transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                >
                                    <Swords className="w-5 h-5" />
                                    {loading ? (isRu ? "Создание..." : "Түзүлүүдө...") : (isRu ? "Создать новую битву" : "Жаңы батл түзүү")}
                                </button>

                                <div className="relative flex py-2 items-center">
                                    <div className="flex-grow border-t border-slate-200"></div>
                                    <span className="flex-shrink mx-4 text-xs uppercase tracking-widest text-slate-400 font-bold">
                                        {isRu ? "Или войти по коду" : "Же код менен кирүү"}
                                    </span>
                                    <div className="flex-grow border-t border-slate-200"></div>
                                </div>

                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={roomCodeInput}
                                        onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                                        placeholder="BIO-XXXX"
                                        className="flex-1 px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 uppercase font-mono tracking-wider text-center font-bold"
                                        maxLength={10}
                                    />
                                    <button
                                        onClick={handleJoinRoom}
                                        disabled={loading}
                                        className="px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition disabled:opacity-50 cursor-pointer"
                                    >
                                        {isRu ? "Войти" : "Кирүү"}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* TAB 2: Play with AI */}
                        {lobbyTab === "AI" && (
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">
                                        {isRu ? "Сложность ИИ" : "ЖИ татаалдыгы"}
                                    </label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {[
                                            { id: "EASY", labelKg: "Жеңил", labelRu: "Легкий", desc: "60%" },
                                            { id: "NORMAL", labelKg: "Орточо (ЖРТ)", labelRu: "ОРТ уровень", desc: "80%" },
                                            { id: "HARD", labelKg: "Олимпиада", labelRu: "Хард", desc: "95%" }
                                        ].map((diff) => (
                                            <button
                                                key={diff.id}
                                                type="button"
                                                onClick={() => setAiDifficulty(diff.id as any)}
                                                className={`p-3 rounded-2xl border text-center transition cursor-pointer ${
                                                    aiDifficulty === diff.id
                                                        ? "bg-purple-50 border-purple-400 text-purple-900 shadow-sm"
                                                        : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900"
                                                }`}
                                            >
                                                <div className="text-xs font-bold">{isRu ? diff.labelRu : diff.labelKg}</div>
                                                <div className="text-[10px] text-slate-500 mt-0.5">{diff.desc}</div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleCreateRoom(true)}
                                    disabled={loading}
                                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-base transition shadow-md shadow-purple-600/25 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                >
                                    <Zap className="w-5 h-5 text-amber-300" />
                                    {loading ? (isRu ? "Запуск..." : "Башталууда...") : (isRu ? "Начать бой с ИИ" : "ЖИ менен беттешти баштоо")}
                                </button>
                            </div>
                        )}
                    </div>
                </main>

                <footer className="text-center text-xs text-slate-400 py-2">
                    BioJaratman 1v1 PvP Arena • ЖРТга даярдануу жана Олимпиада
                </footer>

                <MobileBottomNav />
            </div>
        );
    }

    // ==========================================
    // RENDER WAITING ROOM FOR FRIEND (LIGHT THEME)
    // ==========================================
    if (gameState === "WAITING_FRIEND") {
        return (
            <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between py-6 px-4 relative">
                <header className="max-w-xl mx-auto w-full flex items-center justify-between pb-6">
                    <button onClick={resetToLobby} className="text-slate-500 hover:text-slate-900 text-sm flex items-center gap-1.5 cursor-pointer">
                        <ChevronRight className="w-4 h-4 rotate-180" />
                        {isRu ? "Выйти" : "Чыгуу"}
                    </button>
                    <div className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                        {isRu ? "Ожидание соперника..." : "Каршылаш күтүлүүдө..."}
                    </div>
                </header>

                <main className="max-w-md mx-auto w-full my-auto text-center">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-50 border-2 border-emerald-300 flex items-center justify-center">
                        <Clock className="w-8 h-8 text-emerald-600 animate-pulse" />
                    </div>

                    <h2 className="text-2xl font-black text-slate-900 mb-2">
                        {isRu ? "Комната готова!" : "Бөлмө даяр!"}
                    </h2>
                    <p className="text-slate-600 text-sm mb-6 leading-relaxed">
                        {isRu 
                            ? "Отправь ссылку или код другу через WhatsApp. Игра начнется автоматически, как только он войдет!" 
                            : "Шилтемени же кодду WhatsApp аркылуу досуңа жөнөт. Ал кирген замат оюн автоматтык түрдө башталат!"}
                    </p>

                    {/* Room Code Display */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 flex items-center justify-between shadow-sm">
                        <div className="text-left">
                            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                                {isRu ? "КОД КОМНАТЫ" : "БӨЛМӨ КОДУ"}
                            </div>
                            <div className="text-2xl font-black text-emerald-600 font-mono tracking-widest">
                                {roomCode}
                            </div>
                        </div>
                        <button
                            onClick={handleCopyLink}
                            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border border-slate-200 cursor-pointer"
                        >
                            {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                            {copiedLink ? (isRu ? "Скопировано!" : "Көчүрүлдү!") : (isRu ? "Копировать" : "Көчүрүү")}
                        </button>
                    </div>

                    {/* WhatsApp Action Button */}
                    <button
                        onClick={handleWhatsAppShare}
                        className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-base transition shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2.5 cursor-pointer mb-3"
                    >
                        <Share2 className="w-5 h-5" />
                        {isRu ? "Отправить вызов в WhatsApp" : "WhatsApp аркылуу чакыруу"}
                    </button>

                    <button
                        onClick={() => handleCreateRoom(true)}
                        className="text-xs text-slate-500 hover:text-slate-800 transition underline underline-offset-4 cursor-pointer"
                    >
                        {isRu ? "Долго ждать? Сыграть с ИИ Ботом прямо сейчас" : "Күткүңүз келбейби? Анда азыр ЖИ Бот менен ойноңуз"}
                    </button>
                </main>

                <div className="text-center text-xs text-slate-400">
                    BioJaratman 1v1 PvP
                </div>
            </div>
        );
    }

    // ==========================================
    // RENDER IN-GAME BATTLE ARENA (LIGHT THEME)
    // ==========================================
    if (gameState === "PLAYING") {
        const questionText = isRu ? currentQ?.questionRu : currentQ?.questionKg;
        const optionsList = isRu ? currentQ?.optionsRu : currentQ?.optionsKg;

        return (
            <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between p-4 sm:p-6 relative">
                {/* TOP ARENA BAR: Players & Scores */}
                <header className="max-w-3xl mx-auto w-full bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm">
                    <div className="grid grid-cols-3 items-center">
                        {/* Player 1 (Left - Me or P1) */}
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center font-black text-emerald-700 text-base shadow-sm">
                                {myName?.charAt(0) || "P"}
                            </div>
                            <div className="min-w-0">
                                <div className="text-xs sm:text-sm font-bold text-slate-900 truncate max-w-[90px] sm:max-w-[130px]">
                                    {myName}
                                </div>
                                <div className="text-lg sm:text-2xl font-black text-emerald-600 font-mono">
                                    {myScore} <span className="text-[10px] sm:text-xs text-slate-400 font-sans font-normal">{isRu ? "баллов" : "упай"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Center: Timer & VS */}
                        <div className="flex flex-col items-center justify-center">
                            <div className="relative flex items-center justify-center">
                                <motion.div 
                                    key={timeLeft}
                                    initial={{ scale: 1.1 }}
                                    animate={{ scale: 1 }}
                                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 flex items-center justify-center font-mono font-black text-lg sm:text-xl shadow-sm transition-colors ${
                                        timeLeft <= 4
                                            ? "border-rose-400 text-rose-600 bg-rose-50"
                                            : timeLeft <= 8
                                            ? "border-amber-400 text-amber-700 bg-amber-50"
                                            : "border-emerald-400 text-emerald-700 bg-emerald-50"
                                    }`}
                                >
                                    {timeLeft}
                                </motion.div>
                            </div>
                            <div className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                                {isRu ? `Раунд ${currentQuestionIndex + 1} / 5` : `${currentQuestionIndex + 1} / 5-раунд`}
                            </div>
                        </div>

                        {/* Player 2 (Right - Opponent) */}
                        <div className="flex items-center justify-end gap-3 text-right">
                            <div className="min-w-0">
                                <div className="text-xs sm:text-sm font-bold text-slate-900 truncate max-w-[90px] sm:max-w-[130px]">
                                    {opponentName}
                                </div>
                                <div className="text-lg sm:text-2xl font-black text-purple-600 font-mono">
                                    {opponentScore} <span className="text-[10px] sm:text-xs text-slate-400 font-sans font-normal">{isRu ? "баллов" : "упай"}</span>
                                </div>
                            </div>
                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-purple-100 border border-purple-200 flex items-center justify-center font-black text-purple-700 text-base shadow-sm">
                                {roomData?.isAiOpponent ? <Bot className="w-6 h-6 text-purple-700" /> : (opponentName?.charAt(0) || "?")}
                            </div>
                        </div>
                    </div>

                    {/* Round Indicators Bubble Bar */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <div className="flex gap-1.5">
                            {[0, 1, 2, 3, 4].map(idx => {
                                const ans = myAnswers.find(a => a.questionIndex === idx);
                                return (
                                    <div
                                        key={idx}
                                        className={`w-3.5 h-3.5 rounded-full transition-all ${
                                            ans 
                                                ? ans.isCorrect ? "bg-emerald-500 ring-2 ring-emerald-200" : "bg-rose-500 ring-2 ring-rose-200"
                                                : idx === currentQuestionIndex ? "bg-amber-400 animate-pulse" : "bg-slate-200"
                                        }`}
                                    />
                                );
                            })}
                        </div>
                        <span className="text-[11px] text-slate-400 font-bold">VS</span>
                        <div className="flex gap-1.5">
                            {[0, 1, 2, 3, 4].map(idx => {
                                const ans = opponentAnswers.find(a => a.questionIndex === idx);
                                return (
                                    <div
                                        key={idx}
                                        className={`w-3.5 h-3.5 rounded-full transition-all ${
                                            ans 
                                                ? ans.isCorrect ? "bg-purple-500 ring-2 ring-purple-200" : "bg-rose-500 ring-2 ring-rose-200"
                                                : "bg-slate-200"
                                        }`}
                                    />
                                );
                            })}
                        </div>
                    </div>
                </header>

                {/* CENTER: Question and Options */}
                <main className="max-w-2xl mx-auto w-full my-auto py-4">
                    {/* Topic Badge */}
                    <div className="flex justify-center mb-3">
                        <span className="px-3.5 py-1 text-xs font-bold rounded-full bg-white border border-slate-200 text-emerald-700 shadow-sm">
                            🧬 {currentQ?.topic}
                        </span>
                    </div>

                    {/* Question Card */}
                    <motion.div 
                        key={currentQuestionIndex}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm mb-6 relative overflow-hidden"
                    >
                        <h2 className="text-lg sm:text-xl font-bold text-slate-900 text-center leading-relaxed">
                            {questionText}
                        </h2>

                        {/* Animated Score Popup feedback */}
                        <AnimatePresence>
                            {lastScoreGained !== null && (
                                <motion.div 
                                    initial={{ scale: 0.5, opacity: 0, y: 20 }}
                                    animate={{ scale: 1, opacity: 1, y: -10 }}
                                    exit={{ opacity: 0 }}
                                    className={`absolute inset-x-0 bottom-3 flex justify-center pointer-events-none`}
                                >
                                    <div className={`px-4 py-1.5 rounded-full font-bold text-sm shadow-md flex items-center gap-1.5 ${
                                        isLastCorrect
                                            ? "bg-emerald-600 text-white"
                                            : "bg-rose-600 text-white"
                                    }`}>
                                        {isLastCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                                        {isLastCorrect ? `+${lastScoreGained} ${isRu ? "баллов" : "упай"} ⚡` : (isRu ? "0 баллов (Неверно)" : "0 упай (Ката)")}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    {/* 4 Options Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {optionsList?.map((opt, idx) => {
                            const isSelected = selectedOption === idx;
                            const isCorrectOpt = currentQ?.correctIndex === idx;

                            let btnStyle = "bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50";
                            
                            if (questionAnswered) {
                                if (isCorrectOpt) {
                                    btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/30";
                                } else if (isSelected && !isCorrectOpt) {
                                    btnStyle = "bg-rose-50 border-rose-500 text-rose-950 ring-2 ring-rose-500/30";
                                } else {
                                    btnStyle = "bg-slate-50 border-slate-200 text-slate-400 opacity-60";
                                }
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleAnswer(idx)}
                                    disabled={questionAnswered}
                                    className={`p-4 rounded-2xl border text-left font-semibold text-sm sm:text-base transition-all flex items-center gap-3 relative cursor-pointer disabled:cursor-default ${btnStyle}`}
                                >
                                    <span className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs shrink-0 text-slate-600">
                                        {["A", "B", "C", "D"][idx]}
                                    </span>
                                    <span className="flex-1">{opt}</span>
                                    {questionAnswered && isCorrectOpt && (
                                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                                    )}
                                    {questionAnswered && isSelected && !isCorrectOpt && (
                                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </main>

                <div className="text-center text-xs text-slate-400">
                    {isRu ? "Быстрый ответ приносит больше очков!" : "Тезирээк жооп берсеңиз көбүрөөк упай аласыз!"}
                </div>
            </div>
        );
    }

    // ==========================================
    // RENDER FINISHED (LIGHT THEME)
    // ==========================================
    const isWinner = myScore > opponentScore;
    const isDraw = myScore === opponentScore;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between py-6 px-4 relative">
            <header className="max-w-2xl mx-auto w-full flex items-center justify-between pb-6 border-b border-slate-200">
                <button onClick={resetToLobby} className="text-slate-500 hover:text-slate-900 text-sm flex items-center gap-1.5 cursor-pointer">
                    <ChevronRight className="w-4 h-4 rotate-180" />
                    {isRu ? "В лобби" : "Лоббиге кайтуу"}
                </button>
                <div className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200">
                    Батл жыйынтыгы
                </div>
            </header>

            <main className="max-w-xl mx-auto w-full my-auto py-4">
                {/* VICTORY BANNER CARD */}
                <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm text-center mb-6"
                >
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-4 p-0.5 shadow-sm">
                        {isWinner ? (
                            <div className="w-full h-full bg-amber-100 border border-amber-300 rounded-3xl flex items-center justify-center shadow-sm">
                                <Trophy className="w-10 h-10 text-amber-600" />
                            </div>
                        ) : isDraw ? (
                            <div className="w-full h-full bg-blue-100 border border-blue-300 rounded-3xl flex items-center justify-center">
                                <Award className="w-10 h-10 text-blue-600" />
                            </div>
                        ) : (
                            <div className="w-full h-full bg-slate-100 border border-slate-300 rounded-3xl flex items-center justify-center">
                                <Swords className="w-10 h-10 text-slate-600" />
                            </div>
                        )}
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mb-2">
                        {isWinner 
                            ? (isRu ? "🏆 ВЫ ПОБЕДИЛИ!" : "🏆 СЕН ЖЕҢДИҢ!")
                            : isDraw 
                            ? (isRu ? "🤝 НИЧЬЯ!" : "🤝 ТЕҢ ЧЫГУУ!")
                            : (isRu ? "ТИЛЕККЕ КАРШЫ..." : "ТИЛЕККЕ КАРШЫ...")}
                    </h1>

                    <p className="text-slate-600 text-sm mb-6">
                        {isWinner 
                            ? (isRu ? "Отличная реакция и блестящие знания биологии!" : "Мыкты шамдагайлык жана биология боюнча терең билим!")
                            : isDraw 
                            ? (isRu ? "Равный и захватывающий поединок!" : "Эки мыкты биологдун теңме-тең таймашы!")
                            : (isRu ? "Не расстраивайся! Повтори темы и возьми реванш." : "Капа болбо! Каталарың менен иштеп, реванш ал.")}
                    </p>

                    {/* SCOREBOARD */}
                    <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 mb-6">
                        <div className="text-left border-r border-slate-200 pr-2">
                            <div className="text-xs text-slate-500 truncate font-bold">{myName} ({isRu ? "Вы" : "Сен"})</div>
                            <div className="text-3xl font-black text-emerald-600 font-mono mt-1">{myScore}</div>
                            <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                                {myAnswers.filter(a => a.isCorrect).length} / 5 {isRu ? "верно" : "туура"}
                            </div>
                        </div>
                        <div className="text-right pl-2">
                            <div className="text-xs text-slate-500 truncate font-bold">{opponentName}</div>
                            <div className="text-3xl font-black text-purple-600 font-mono mt-1">{opponentScore}</div>
                            <div className="text-[11px] text-purple-700 font-semibold mt-0.5">
                                {opponentAnswers.filter(a => a.isCorrect).length} / 5 {isRu ? "верно" : "туура"}
                            </div>
                        </div>
                    </div>

                    {/* Share & Rematch Action Buttons */}
                    <div className="space-y-3">
                        <button
                            onClick={handleWhatsAppShare}
                            className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-base transition shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <Share2 className="w-5 h-5" />
                            {isRu ? "Поделиться победой в WhatsApp" : "Жеңишти WhatsAppта бөлүшүү"}
                        </button>

                        <button
                            onClick={resetToLobby}
                            className="w-full py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition border border-slate-200 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <RotateCcw className="w-4 h-4" />
                            {isRu ? "Сыграть еще раз (Реванш)" : "Кайра ойноо (Реванш)"}
                        </button>
                    </div>
                </motion.div>

                {/* REVIEW ANSWERS ACCORDION */}
                <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        {isRu ? "Разбор вопросов и ответы" : "Суроолорду жана туура жоопторду талдоо"}
                    </h3>
                    <div className="space-y-3">
                        {questions.map((q, idx) => {
                            const myAns = myAnswers.find(a => a.questionIndex === idx);
                            const qText = isRu ? q.questionRu : q.questionKg;
                            const exp = isRu ? q.explanationRu : q.explanationKg;
                            const correctOptText = isRu ? q.optionsRu[q.correctIndex] : q.optionsKg[q.correctIndex];

                            return (
                                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                                    <div className="flex items-start justify-between gap-2 mb-1.5">
                                        <span className="font-bold text-slate-800">
                                            {idx + 1}. {qText}
                                        </span>
                                        {myAns?.isCorrect ? (
                                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold shrink-0">
                                                +{myAns.score}
                                            </span>
                                        ) : (
                                            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 font-bold shrink-0">
                                                0
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-emerald-700 font-semibold mb-1">
                                        ✓ {isRu ? "Правильный ответ:" : "Туура жообу:"} {correctOptText}
                                    </div>
                                    <div className="text-slate-600 text-[11px] leading-relaxed">
                                        💡 {exp}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>

            <footer className="text-center text-xs text-slate-400 py-2">
                BioJaratman 1v1 PvP Arena
            </footer>

            <MobileBottomNav />
        </div>
    );
}

export default function BattlePage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
            </div>
        }>
            <BattleGameContent />
        </Suspense>
    );
}
