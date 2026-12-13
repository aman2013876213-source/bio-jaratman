"use client";

import React, { useState, useRef, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Send, User, Bot, Loader2, MessageSquare, Trash2, ImagePlus } from "lucide-react";
import { askBioTutor } from "@/actions/ai-tutor";
import { getCoursesData } from "@/app/[locale]/courses/coursesData";

const LOCAL_STORAGE_KEY = "bio_jaratman_ai_chat";

export default function AITutor() {
    const t = useTranslations("AITutor");
    const locale = useLocale();
    const isRu = locale === "ru";
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Determine current lesson context based on URL
    let contextStr: string | undefined = undefined;
    if (pathname && pathname.includes('/courses/')) {
        const parts = pathname.split('/');
        const coursesIndex = parts.indexOf('courses');
        if (coursesIndex !== -1) {
            const courseId = parts[coursesIndex + 1];
            const lessonId = parts[coursesIndex + 2];
            const courses = getCoursesData(locale);
            const course = (courses as any)[courseId];
            if (course && lessonId) {
                const lesson = course.lessons?.find((l: any) => l.id === lessonId);
                if (lesson) {
                    contextStr = isRu
                        ? `Курс: ${course.title}\nТема урока: ${lesson.title}\nДетальный контент: ${lesson.content}`
                        : `Курс: ${course.title}\nСабактын темасы: ${lesson.title}\nДеталдуу контент: ${lesson.content}`;
                }
            }
        }
    }

    // Lazy initialization from localStorage
    const [chatHistory, setChatHistory] = useState<{ role: "user" | "model"; parts: ({ text: string } | { inlineData: { data: string; mimeType: string } })[] }[]>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (saved) {
                try {
                    return JSON.parse(saved);
                } catch (e) {
                    console.error("Failed to parse chat history", e);
                }
            }
        }
        return [];
    });

    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Save to localStorage whenever chatHistory changes
    useEffect(() => {
        if (typeof window !== "undefined") {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(chatHistory));
        }
    }, [chatHistory]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [chatHistory, isOpen]); // Also scroll down when opened

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Resize/compress image before sending
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement("canvas");
                let width = img.width;
                let height = img.height;

                // Max dimensions
                const MAX_WIDTH = 800;
                const MAX_HEIGHT = 800;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx?.drawImage(img, 0, 0, width, height);
                
                // Get base64 string
                const dataUrl = canvas.toDataURL(file.type);
                setSelectedImage(dataUrl);
            };
            img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    const handleSend = async () => {
        if ((!message.trim() && !selectedImage) || isLoading) return;

        const userMsg = message;
        const currentImage = selectedImage;
        
        setMessage("");
        setSelectedImage(null); // Clear preview instantly
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        let userParts: ({ text: string } | { inlineData: { data: string; mimeType: string } })[] = [{ text: userMsg || (isRu ? "Изображение:" : "Сүрөт:") }];
        let imageDataObj: { data: string; mimeType: string } | undefined = undefined;

        if (currentImage) {
            // currentImage is a local data URI like "data:image/jpeg;base64,..."
            const match = currentImage.match(/^data:(.*?);base64,(.*)$/);
            if (match) {
                const mimeType = match[1];
                const base64Data = match[2];
                imageDataObj = { data: base64Data, mimeType };
                userParts.push({ inlineData: imageDataObj });
            }
        }

        // Optimistic update
        const newHistory = [...chatHistory, { role: "user" as const, parts: userParts }];
        setChatHistory(newHistory);
        setIsLoading(true);

        const defaultPrompt = isRu ? "Объясните подробнее." : "Кененирээк түшүндүрүп бериңиз.";
        const result = await askBioTutor(userMsg || defaultPrompt, chatHistory, contextStr, imageDataObj, locale);

        if (result.success) {
            setChatHistory(prev => [...prev, { role: "model", parts: [{ text: result.text }] }]);
        } else {
            setChatHistory(prev => [...prev, { role: "model", parts: [{ text: result.text }] }]);
        }

        setIsLoading(false);
    };

    const clearHistory = () => {
        if (confirm(isRu ? "Очистить историю чата?" : "Чат тарыхын толугу менен тазалоону каалайсызбы?")) {
            setChatHistory([]);
            if (typeof window !== "undefined") {
                localStorage.removeItem(LOCAL_STORAGE_KEY);
            }
        }
    };

    return (
        <>
            {/* Floating Button */}
            <motion.button
                drag
                dragMomentum={false}
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(true)}
                className="fixed bottom-20 right-4 sm:bottom-8 sm:right-8 w-13 h-13 sm:w-16 sm:h-16 bg-emerald-600 text-white rounded-full shadow-[0_12px_36px_rgba(16,185,129,0.35)] flex items-center justify-center z-[45] border-3 sm:border-4 border-white cursor-grab active:cursor-grabbing touch-none"
                title={isRu ? "ИИ Помощник" : "AI Жардамчы"}
            >
                <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 animate-pulse" />
            </motion.button>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed top-0 right-0 w-full md:w-1/2 lg:w-1/3 h-full bg-white shadow-[-10px_0_30px_rgba(0,0,0,0.1)] z-[101] flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-emerald-600 p-6 text-white flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                    <Bot size={24} />
                                </div>
                                <div>
                                    <h3 className="font-black text-lg">{t("title")}</h3>
                                    <p className="text-xs text-emerald-100 font-bold uppercase tracking-widest">{t("status")}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {chatHistory.length > 0 && (
                                    <button
                                        onClick={clearHistory}
                                        title={isRu ? "Очистить" : "Тазалоо"}
                                        className="hover:bg-white/10 p-2 rounded-lg transition-colors text-emerald-100 hover:text-white"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                )}
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="hover:rotate-90 transition-transform p-2"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                        </div>

                        {/* Chat Content */}
                        <div
                            ref={scrollRef}
                            className="flex-1 overflow-y-auto px-6 pt-6 pb-12 space-y-6 scroll-smooth bg-slate-50/50"
                        >
                            {chatHistory.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                                    <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                                        <MessageSquare size={32} />
                                    </div>
                                    <p className="text-slate-400 font-medium">{t("greeting")}</p>
                                </div>
                            )}
                            {chatHistory.map((chat, i) => (
                                <div
                                    key={i}
                                    className={`flex ${chat.role === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    <div className={`flex gap-3 max-w-[90%] ${chat.role === "user" ? "flex-row-reverse" : ""}`}>
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-auto ${chat.role === "user" ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-600"
                                            }`}>
                                            {chat.role === "user" ? <User size={16} /> : <Bot size={16} />}
                                        </div>
                                        <div className={`p-4 rounded-2xl text-[15px] leading-relaxed font-medium whitespace-pre-wrap ${chat.role === "user"
                                            ? "bg-emerald-600 text-white rounded-br-none shadow-md shadow-emerald-200"
                                            : "bg-white border border-slate-100 text-slate-700 shadow-sm rounded-bl-none"
                                            }`}>
                                            <div className="flex flex-col gap-2">
                                                {chat.parts.map((p, pIdx) => {
                                                    if ('text' in p) {
                                                        return <span key={pIdx}>{p.text}</span>;
                                                    } else if ('inlineData' in p) {
                                                        return (
                                                            // eslint-disable-next-line @next/next/no-img-element
                                                            <img 
                                                                key={pIdx} 
                                                                src={`data:${p.inlineData.mimeType};base64,${p.inlineData.data}`} 
                                                                alt={isRu ? "Загруженное изображение" : "Сайтка жүктөлгөн сүрөт"} 
                                                                className="rounded-lg max-w-full h-auto mt-2 cursor-pointer border border-emerald-400/30"
                                                                style={{ maxHeight: '200px', objectFit: 'contain', backgroundColor: 'rgba(255,255,255,0.1)' }}
                                                            />
                                                        );
                                                    }
                                                    return null;
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="flex gap-3 max-w-[90%]">
                                        <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center shrink-0 mt-auto">
                                            <Bot size={16} />
                                        </div>
                                        <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-bl-none flex items-center gap-3 shadow-sm">
                                            <Loader2 size={16} className="animate-spin text-emerald-600" />
                                            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{t("thinking")}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input Area */}
                        
                        {/* Image Preview Area */}
                        {selectedImage && (
                            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200 bg-white relative">
                                        <img src={selectedImage} alt={isRu ? "Выбранное изображение" : "Тандалган сүрөт"} className="w-full h-full object-cover" />
                                    </div>
                                    <span className="text-xs font-semibold text-slate-500">{isRu ? "Изображение прикреплено" : "Сүрөт тиркелди"}</span>
                                </div>
                                <button 
                                    onClick={() => setSelectedImage(null)}
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        )}

                        <div className="p-4 bg-white border-t border-slate-100 drop-shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
                            <div className="relative flex items-center gap-2">
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="hidden" 
                                    ref={fileInputRef} 
                                    onChange={handleImageSelect}
                                />
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-3 text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-colors shrink-0 border border-emerald-100 shadow-sm"
                                    title={isRu ? "Загрузить фото" : "Сүрөт жүктөө"}
                                >
                                    <ImagePlus size={22} />
                                </button>
                                <input
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    type="text"
                                    placeholder={t("placeholder")}
                                    className="flex-1 bg-slate-50 border border-slate-200 focus:border-emerald-300 rounded-2xl px-5 py-4 text-sm font-medium focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all placeholder:text-slate-400"
                                />
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleSend}
                                    disabled={isLoading || (!message.trim() && !selectedImage)}
                                    className="w-14 h-14 shrink-0 bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-200 flex items-center justify-center hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:shadow-none"
                                >
                                    <Send size={20} className={(message.trim() || selectedImage) ? "translate-x-0.5 -translate-y-0.5" : ""} />
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
