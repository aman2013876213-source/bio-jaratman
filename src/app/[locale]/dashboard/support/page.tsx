"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, ChevronDown, Bot, Sparkles, User, Headset, ShieldCheck, Zap, HelpCircle, CheckCircle2 } from "lucide-react";
import { getOrCreateSupportRoom, getSupportMessages, sendUserMessage } from "@/actions/support";

interface Message {
    id: string;
    sender: string;
    content: string;
    createdAt: Date;
}

const FAQ_CATEGORIES = [
    { id: "all", label: "Баардыгы" },
    { id: "payment", label: "💳 Төлөм & Чек" },
    { id: "account", label: "⚡ Мөөнөт & Абонемент" },
    { id: "ai", label: "🤖 ЖИ Тьютор" },
    { id: "cert", label: "📜 Сертификат & Тест" },
];

const FAQ_ITEMS = [
    {
        category: "payment",
        q: "Төлөмдөн кийин сабактар ачылган жок. Эмне кылышым керек?",
        a: "Биздин Telegram ботубуз жана Ассистент чекти дароо текшерет. Чекти жүктөгөндөн кийин система 1-3 секунд ичинде бириктирет. Эгер кечигип жатса, оң тараптагы чат аркылуу жазсаңыз, администрация заматта ачып берет."
    },
    {
        category: "account",
        q: "Премиум аккаунттун баасы жана мүмкүндүк мөөнөтү канча?",
        a: "Премиум абонемент 55% арзандатуу менен айына 1499 сомду түзөт (негизги баасы 3330 сом). Бул сумманын ичине 32 жумалык ЖИ даярдык программасы, ЖРТ олимпиадалык симуляторлор жана 24/7 ЖИ Тьютор толугу менен кирет."
    },
    {
        category: "ai",
        q: "Био-Жардамчы (AI Tutor) канча суроого жооп бере алат?",
        a: "Премиум окуучулар үчүн ЖИ Тьюторго чектөө ЖОК! Сиз каалаган убакта каалаган татаал биолог маселесин же суроону берип, кыргызча терең түшүндүрмө ала аласыз."
    },
    {
        category: "cert",
        q: "Курсту аяктаганда сертификат кантип берилет?",
        a: "Платформадагы 32 жумалык окуу планын жана ЖРТ симулятор тесттерин 80% же андан жогору балл менен аяктаганда, Жеке Кабинетиңизде ЖРТ Биологиялык Жекече Сертификаты автоматтык түрдө генерацияланат."
    },
    {
        category: "cert",
        q: "ЖРТ Тесттеринен кантип өтөм жана каталарымды кантип көрөм?",
        a: "Ар бир сабактын жана жуманын аягындагы 'ЖРТ Тест' баскычын басып өтөсүз. ЖИ заматта каталарыңызды талдап, эмне үчүн ал жооп туура экенин түшүндүрүп берет."
    }
];

const QUICK_QUESTIONS = [
    "💳 Чек жүктөгөндөн же онлайн төлөгөндөн кийин канча убакытта ачылат?",
    "📅 1499 сомго канча ай сабак берилет?",
    "🎯 ЖРТ Генетика маселелерин кантип чечем?"
];

export default function SupportPage() {
    const [faqOpen, setFaqOpen] = useState<number | null>(0);
    const [activeTab, setActiveTab] = useState("all");
    const [roomId, setRoomId] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [aiEnabled, setAiEnabled] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        async function initRoom() {
            const res = await getOrCreateSupportRoom();
            if (res.success && res.room) {
                setRoomId(res.room.id);
                setAiEnabled(res.room.aiEnabled);
                const msgRes = await getSupportMessages(res.room.id);
                if (msgRes.success && msgRes.messages) {
                    setMessages(msgRes.messages as any);
                }
            }
            setIsLoading(false);
        }
        initRoom();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        if (!roomId) return;
        const interval = setInterval(async () => {
            const msgRes = await getSupportMessages(roomId);
            if (msgRes.success && msgRes.messages) {
                setMessages(msgRes.messages as any);
            }
        }, 4000);
        return () => clearInterval(interval);
    }, [roomId]);

    const handleSend = async (textToSend?: string) => {
        const content = (textToSend || newMessage).trim();
        if (!content || !roomId || isSending) return;

        if (!textToSend) setNewMessage("");
        setIsSending(true);

        const tempId = Math.random().toString();
        const optimisticMsg: Message = {
            id: tempId,
            sender: "USER",
            content: content,
            createdAt: new Date()
        };
        setMessages(prev => [...prev, optimisticMsg]);

        const res = await sendUserMessage(roomId, content);
        if (res.success) {
            const msgRes = await getSupportMessages(roomId);
            if (msgRes.success && msgRes.messages) {
                setMessages(msgRes.messages as any);
            }
        } else {
            alert("Ката чыкты: Билдирүү жөнөтүлгөн жок.");
        }
        setIsSending(false);
    };

    const filteredFaqs = activeTab === "all"
        ? FAQ_ITEMS
        : FAQ_ITEMS.filter(f => f.category === activeTab);

    return (
        <div className="max-w-6xl mx-auto space-y-8 pt-8 md:pt-0 text-slate-800">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-x-10 -translate-y-10">
                    <Headset size={260} />
                </div>
                <div className="relative z-10 space-y-2 max-w-xl">
                    <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider text-emerald-100">
                        <Sparkles size={14} /> 24/7 Түз байланыш жана ЖИ кароо
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">Колдоо Жана Жаңы Акордеон Барагы</h1>
                    <p className="text-emerald-100 text-xs sm:text-sm font-medium leading-relaxed">
                        Платформа, төлөм жана ЖРТ даярдык тууралуу суроолорду акордеондордон табыңыз же ЖИ Жардамчыга дароо жазыңыз.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left side: Animated Accordions (Гармошкалар) */}
                <div className="lg:col-span-5 space-y-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                            <HelpCircle size={20} className="text-emerald-600" />
                            <span>Көп Берилүүчү Суроолор</span>
                        </h2>
                        <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                            {filteredFaqs.length} суроо
                        </span>
                    </div>

                    {/* Category Filter Chips */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                        {FAQ_CATEGORIES.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setActiveTab(cat.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all shrink-0 ${
                                    activeTab === cat.id
                                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                                }`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>

                    {/* Accordion List */}
                    <div className="space-y-3">
                        {filteredFaqs.map((item, idx) => {
                            const isOpen = faqOpen === idx;
                            return (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className={`bg-white rounded-2xl border-2 transition-all overflow-hidden ${
                                        isOpen ? "border-emerald-500 shadow-md shadow-emerald-50" : "border-slate-100 hover:border-emerald-200"
                                    }`}
                                >
                                    <button 
                                        onClick={() => setFaqOpen(isOpen ? null : idx)}
                                        className="w-full p-4.5 text-left flex justify-between items-center gap-3 font-bold text-xs sm:text-sm text-slate-800 hover:bg-slate-50/80 transition-colors"
                                    >
                                        <span className="leading-snug">{item.q}</span>
                                        <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
                                            isOpen ? 'bg-emerald-600 text-white rotate-180' : 'bg-slate-100 text-slate-400'
                                        }`}>
                                            <ChevronDown size={16} />
                                        </div>
                                    </button>
                                    
                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25, ease: "easeInOut" }}
                                            >
                                                <div className="px-4.5 pb-5 pt-1 text-slate-600 text-xs leading-relaxed font-medium border-t border-slate-100 bg-emerald-50/30">
                                                    <div className="flex items-start gap-2 pt-2">
                                                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                                                        <span>{item.a}</span>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Right side: Sleek Admin/AI Chat Console */}
                <div className="lg:col-span-7">
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col h-[580px] relative">
                        {/* Chat Header */}
                        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shadow-inner">
                                    <Headset size={22} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black tracking-tight">Администрация Жана ЖИ Ассистент</h3>
                                    <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
                                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                                        Администратор Онлайн
                                    </p>
                                </div>
                            </div>

                            {aiEnabled && (
                                <span className="flex items-center gap-1.5 bg-purple-500/20 text-purple-300 border border-purple-500/30 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider">
                                    <Bot size={14} /> AI Кошулду
                                </span>
                            )}
                        </div>

                        {/* Quick Prompt Chips */}
                        <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                            <span className="text-[10px] font-black uppercase text-slate-400 shrink-0">Тез суроо:</span>
                            {QUICK_QUESTIONS.map((qText, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSend(qText)}
                                    className="px-3 py-1 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 rounded-lg text-[11px] font-bold border border-slate-200 shrink-0 transition-colors"
                                >
                                    {qText}
                                </button>
                            ))}
                        </div>

                        {/* Chat Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/60">
                            {isLoading ? (
                                <div className="h-full flex items-center justify-center">
                                    <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400 max-w-sm mx-auto">
                                    <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mb-4 shadow-sm">
                                        <MessageSquare size={28} />
                                    </div>
                                    <p className="text-sm font-black text-slate-800">Билдирүү жазыңыз</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Сабактар, ЖРТ пландары же чек боюнча сурооңуз болсо, ылдый жазыңыз. ЖИ жана Админ заматта жооп берет!
                                    </p>
                                </div>
                            ) : (
                                messages.map((msg) => {
                                    const isUser = msg.sender === "USER";
                                    const isAi = msg.sender === "AI";
                                    
                                    return (
                                        <div 
                                            key={msg.id}
                                            className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium shadow-sm relative ${
                                                isUser 
                                                    ? 'bg-emerald-600 text-white rounded-tr-none' 
                                                    : isAi 
                                                        ? 'bg-purple-50 text-purple-950 border border-purple-200 rounded-tl-none'
                                                        : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                                            }`}>
                                                {isAi && (
                                                    <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-purple-700 mb-1">
                                                        <Sparkles size={10} /> AI Жардамчы
                                                    </div>
                                                )}
                                                {!isUser && !isAi && (
                                                    <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-emerald-700 mb-1">
                                                        <User size={10} /> Администратор
                                                    </div>
                                                )}
                                                
                                                <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                                
                                                <span className={`text-[9px] block text-right mt-1.5 font-bold ${isUser ? 'text-emerald-200' : 'text-slate-400'}`}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Box */}
                        <form 
                            onSubmit={(e) => { e.preventDefault(); handleSend(); }} 
                            className="p-4 bg-white border-t border-slate-200 flex gap-2 shrink-0"
                        >
                            <input 
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Сиздин сурооңуз же билдирүүңүз..."
                                disabled={isSending || isLoading || !roomId}
                                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400"
                            />
                            <button
                                type="submit"
                                disabled={isSending || isLoading || !newMessage.trim() || !roomId}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 rounded-xl font-black flex items-center justify-center transition-colors shrink-0 disabled:opacity-50 shadow-md shadow-emerald-200"
                            >
                                <Send size={18} />
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
