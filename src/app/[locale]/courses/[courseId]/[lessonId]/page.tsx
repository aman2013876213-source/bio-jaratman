"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useRouter } from "@/i18n/routing";
import { ArrowLeft, CheckCircle, Lock, Zap, StickyNote, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getCoursesData } from "../../coursesData";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { getUserPremiumStatus } from "@/actions/progress";
import { isSparkDemoSession } from "@/lib/demo-auth";

export default function LessonPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.courseId as string;
    const lessonId = params.lessonId as string;

    // Get localized data
    const locale = (params?.locale as string) || "kg";
    const isRu = locale === "ru";
    const coursesData = getCoursesData(locale);

    // @ts-ignore
    const course = coursesData[courseId];
    const lessonIndex = course?.lessons.findIndex((l: any) => l.id === lessonId) ?? -1;
    const lesson = course?.lessons[lessonIndex];

    // null = still loading, true/false = result
    const [isPremium, setIsPremium] = React.useState<boolean | null>(null);
    const [isCompleted, setIsCompleted] = React.useState(false);
    const [isSavingComplete, setIsSavingComplete] = React.useState(false);

    // AI Image Explainer states
    const [isPanelOpen, setIsPanelOpen] = React.useState(false);
    const [panelImgSrc, setPanelImgSrc] = React.useState("");
    const [panelImgAlt, setPanelImgAlt] = React.useState("");
    const [panelExplanation, setPanelExplanation] = React.useState("");
    const [isPanelLoading, setIsPanelLoading] = React.useState(false);
    const [panelError, setPanelError] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (isSparkDemoSession()) {
            setIsPremium(true);
        } else {
            getUserPremiumStatus().then(status => {
                setIsPremium(status);
            });
        }

        // Check local storage completion
        try {
            const fallback = JSON.parse(localStorage.getItem('completedLessons') || '{}');
            if (fallback[courseId]?.includes(lessonId)) {
                setIsCompleted(true);
            }
        } catch {}

        // Check server progress
        async function fetchServerProgress() {
            try {
                const { getLessonProgress } = await import("@/actions/progress");
                const done = await getLessonProgress(courseId, lessonId);
                if (done) {
                    setIsCompleted(true);
                    try {
                        const fallback = JSON.parse(localStorage.getItem('completedLessons') || '{}');
                        if (!fallback[courseId]) fallback[courseId] = [];
                        if (!fallback[courseId].includes(lessonId)) {
                            fallback[courseId].push(lessonId);
                            localStorage.setItem('completedLessons', JSON.stringify(fallback));
                        }
                    } catch {}
                }
            } catch (e) {
                console.warn("[PROGRESS_FETCH_FAIL]", e);
            }
        }
        fetchServerProgress();
    }, [courseId, lessonId]);

    const handleMarkComplete = async () => {
        setIsSavingComplete(true);
        try {
            const { toggleLessonComplete } = await import("@/actions/progress");
            await toggleLessonComplete(courseId, lessonId, true);
        } catch (e) {
            console.warn("[TOGGLE_FAIL]", e);
        }
        setIsCompleted(true);
        setIsSavingComplete(false);
        try {
            const fallback = JSON.parse(localStorage.getItem('completedLessons') || '{}');
            if (!fallback[courseId]) fallback[courseId] = [];
            if (!fallback[courseId].includes(lessonId)) {
                fallback[courseId].push(lessonId);
                localStorage.setItem('completedLessons', JSON.stringify(fallback));
            }
            window.dispatchEvent(new Event("storage"));
        } catch {}
    };

    const processContent = (htmlContent: string) => {
        if (!htmlContent) return "";
        // Match <img> tags and extract src/alt to inject our custom button
        const imgRegex = /<img\s+([^>]*?)src="([^"]+)"([^>]*?)>/g;
        return htmlContent.replace(imgRegex, (match, beforeSrc, src, afterSrc) => {
            const altMatch = (beforeSrc + afterSrc).match(/alt="([^"]+)"/);
            const alt = altMatch ? altMatch[1] : "";
            
            return `
<div class="my-8 p-5 bg-slate-50/50 rounded-3xl border border-slate-100/80 flex flex-col items-center gap-4 img-container shadow-sm hover:shadow-md transition-all duration-300">
    <img ${beforeSrc}src="${src}"${afterSrc} class="rounded-2xl max-w-full h-auto shadow-sm border border-slate-200/50" />
    <button 
        type="button" 
        data-img-src="${src}" 
        data-img-alt="${alt}" 
        class="ai-explain-btn flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-2xl text-xs font-black shadow-md shadow-emerald-500/10 hover:shadow-lg hover:shadow-emerald-500/20 active:scale-95 transition-all duration-200 cursor-pointer border-none"
    >
        ✨ ${locale === "ru" ? "Объяснить с AI" : "Сүрөттү AI менен чечмелөө"}
    </button>
</div>
            `;
        });
    };

    const handleExplainImage = async (src: string, alt: string) => {
        setPanelImgSrc(src);
        setPanelImgAlt(alt);
        setIsPanelOpen(true);
        setIsPanelLoading(true);
        setPanelExplanation("");
        setPanelError(null);

        try {
            const { explainImageAction } = await import("@/actions/ai-tutor");
            const res = await explainImageAction(src, alt, lesson.title, course.title, locale);
            if (res.success && res.text) {
                setPanelExplanation(res.text);
            } else {
                setPanelError(res.text || (locale === "ru" ? "Не удалось получить объяснение." : "Түшүндүрмө алуу мүмкүн болбоду."));
            }
        } catch (err: any) {
            console.error("AI Image Explanation client error:", err);
            setPanelError(err.message || (locale === "ru" ? "Ошибка подключения к AI." : "AI тутумуна туташууда ката чыкты."));
        } finally {
            setIsPanelLoading(false);
        }
    };

    const handleArticleClick = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        const btn = target.closest(".ai-explain-btn") as HTMLButtonElement | null;
        if (btn) {
            e.preventDefault();
            e.stopPropagation();
            const src = btn.getAttribute("data-img-src") || "";
            const alt = btn.getAttribute("data-img-alt") || "";
            handleExplainImage(src, alt);
        }
    };

    if (!lesson) {
        return <div className="min-h-screen flex items-center justify-center font-bold text-slate-500">Сабак табылган жок</div>;
    }

    // Only lock if we've confirmed the user is NOT premium (null = still checking)
    const isLocked = lessonIndex >= 2 && isPremium === false && !isSparkDemoSession();
    const isChecking = lessonIndex >= 2 && isPremium === null && !isSparkDemoSession();

    const [isSavingNote, setIsSavingNote] = React.useState(false);
    const [noteContent, setNoteContent] = React.useState("");
    const [showNoteInput, setShowNoteInput] = React.useState(false);
    const [tooltipPosition, setTooltipPosition] = React.useState<{ x: number; y: number } | null>(null);
    const [selectedText, setSelectedText] = React.useState("");

    // Track text selection for desktop/laptop notes popup
    React.useEffect(() => {
        const handleSelection = () => {
            // Check if pointer is fine (indicates desktop/laptop with mouse/trackpad support)
            const isDesktop = window.matchMedia("(pointer: fine)").matches;
            if (!isDesktop) return;

            const activeElement = document.activeElement;
            if (activeElement && (activeElement.tagName === 'TEXTAREA' || activeElement.tagName === 'INPUT')) {
                setTooltipPosition(null);
                setSelectedText("");
                return;
            }

            // Small delay to allow the browser selection to finalize
            setTimeout(() => {
                const selection = window.getSelection();
                if (!selection) return;

                const text = selection.toString().trim();
                if (!text) {
                    setTooltipPosition(null);
                    setSelectedText("");
                    return;
                }

                if (selection.rangeCount > 0) {
                    const range = selection.getRangeAt(0);
                    const rect = range.getBoundingClientRect();
                    
                    // Position tooltip slightly above the selection center
                    setTooltipPosition({
                        x: rect.left + rect.width / 2 + window.scrollX,
                        y: rect.top - 45 + window.scrollY
                    });
                    setSelectedText(text);
                }
            }, 50);
        };

        const handleClearSelection = () => {
            setTimeout(() => {
                const selection = window.getSelection();
                if (!selection || !selection.toString().trim()) {
                    setTooltipPosition(null);
                    setSelectedText("");
                }
            }, 50);
        };

        document.addEventListener("mouseup", handleSelection);
        document.addEventListener("touchend", handleSelection);
        document.addEventListener("selectionchange", handleClearSelection);

        return () => {
            document.removeEventListener("mouseup", handleSelection);
            document.removeEventListener("touchend", handleSelection);
            document.removeEventListener("selectionchange", handleClearSelection);
        };
    }, []);

    const handleAddSelectedToNotes = async () => {
        if (!selectedText) return;
        setIsSavingNote(true);
        try {
            const { saveNote } = await import("@/actions/gamification");
            const res = await saveNote(courseId, lessonId, selectedText);
            if (res.success) {
                alert("Текст жазууларга кошулду! +20 XP");
                // Clear selection
                window.getSelection()?.removeAllRanges();
                setTooltipPosition(null);
                setSelectedText("");
            }
        } catch (err) {
            console.error("Failed to add selected text to notes:", err);
        } finally {
            setIsSavingNote(false);
        }
    };

    const handleSaveNote = async () => {
        if (!noteContent.trim()) return;
        setIsSavingNote(true);
        try {
            const { saveNote } = await import("@/actions/gamification");
            const res = await saveNote(courseId, lessonId, noteContent);
            if (res.success) {
                setNoteContent("");
                setShowNoteInput(false);
                alert(isRu ? "Заметка сохранена! +20 XP" : "Жазуу сакталды! +20 XP");
            }
        } catch (err) {
            console.error("Note save error:", err);
        } finally {
            setIsSavingNote(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FDFDFC] relative overflow-hidden">
            <div className="fixed inset-0 bg-mesh -z-10 pointer-events-none" />

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
                <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <button onClick={() => {
                            if (typeof window !== "undefined" && window.history.length > 2) {
                                router.back();
                            } else {
                                router.push('/roadmap');
                            }
                        }} className="w-9 h-9 sm:w-10 sm:h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors shrink-0">
                            <ArrowLeft size={18} />
                        </button>
                        <div className="min-w-0">
                            <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest truncate">{course.title}</p>
                            <h1 className="text-xs sm:text-base font-black text-slate-900 line-clamp-1">{lesson.title}</h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                        <LanguageSwitcher />
                        <button 
                            onClick={() => setShowNoteInput(!showNoteInput)}
                            className="w-8 h-8 sm:w-9 sm:h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center hover:bg-emerald-100 transition-colors shadow-xs"
                            title={isRu ? "Заметки" : "Жазуулар"}
                        >
                             <StickyNote size={16} />
                        </button>
                        <Logo showText={false} boxSize="w-8 h-8 sm:w-9 sm:h-9" />
                    </div>
                </div>
            </nav>

            <main className="pt-28 pb-20 px-6 max-w-4xl mx-auto">
                {/* Note Input Overlay */}
                {showNoteInput && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8 p-6 bg-white rounded-[2rem] border-2 border-emerald-100 shadow-xl shadow-emerald-500/5"
                    >
                        <h3 className="text-lg font-black text-slate-900 mb-3">
                            {isRu ? "Оставить заметку" : "Жазуу калтыруу"}
                        </h3>
                        <textarea
                            value={noteContent}
                            onChange={(e) => setNoteContent(e.target.value)}
                            placeholder={isRu ? "Запишите важные тезисы и моменты урока..." : "Маанилүү жерлерин жазып алыңыз..."}
                            className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500 min-h-[100px] text-slate-700 font-medium mb-4"
                        />
                        <div className="flex justify-end gap-3">
                            <button 
                                onClick={() => setShowNoteInput(false)}
                                className="px-6 py-2 rounded-xl font-bold text-slate-400 hover:bg-slate-50"
                            >
                                {isRu ? "Отмена" : "Жокко чыгаруу"}
                            </button>
                            <button 
                                onClick={handleSaveNote}
                                disabled={isSavingNote || !noteContent.trim()}
                                className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50"
                            >
                                {isSavingNote ? (isRu ? "Сохранение..." : "Сакталууда...") : (isRu ? "Сохранить" : "Сактоо")}
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Video Section — only rendered when videoUrl actually exists */}
                {lesson.videoUrl && (
                    <div className="aspect-video w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl mb-12">
                        <iframe
                            src={lesson.videoUrl}
                            className="w-full h-full"
                            title={lesson.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>
                )}

                {/* Content Section */}
                <article 
                    className="prose prose-lg prose-slate max-w-none"
                    onClick={handleArticleClick}
                >
                    <div dangerouslySetInnerHTML={{ __html: processContent(lesson.content || "") }} />
                </article>

                {/* Completion and Quiz Action Card */}
                <div className="mt-16 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm">
                    <div className="w-full sm:w-auto">
                        <button
                            onClick={handleMarkComplete}
                            disabled={isSavingComplete}
                            className={`w-full sm:w-auto px-6 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
                                isCompleted
                                    ? "bg-emerald-100 text-emerald-800 border-2 border-emerald-300 shadow-xs cursor-default"
                                    : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 active:scale-95"
                            }`}
                        >
                            <CheckCircle size={18} className={isCompleted ? "text-emerald-700" : "text-white"} />
                            {isCompleted
                                ? (isRu ? "Урок завершен! (+50 XP)" : "Сабак аяктады! (+50 XP)")
                                : (isSavingComplete
                                    ? (isRu ? "Сохранение..." : "Сакталууда...")
                                    : (isRu ? "Отметить урок прочитанным (+50 XP)" : "Сабакты толук окудум (+50 XP)"))}
                        </button>
                    </div>

                    <button
                        onClick={() => router.push(`/courses/${courseId}/${lessonId}/quiz` as any)}
                        className="w-full sm:w-auto px-6 py-3.5 rounded-2xl font-black text-sm bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                    >
                        <span>{isRu ? "Пройти ЖРТ тест (+100 XP) →" : "ЖРТ Тестине өтүү (+100 XP) →"}</span>
                    </button>
                </div>
            </main>

            {/* Loading overlay — while premium status is being fetched */}
            {isChecking && (
                <div
                    className="fixed inset-0 z-[9999] flex items-center justify-center"
                    style={{ backdropFilter: "blur(12px)", background: "rgba(255,255,255,0.75)" }}
                >
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                        <p className="font-bold text-slate-600">{isRu ? "Проверка доступа..." : "Текшерилүүдө..."}</p>
                    </div>
                </div>
            )}

            {/* Paywall overlay — shown when confirmed NOT premium. No redirect! */}
            {isLocked && (
                <div
                    className="fixed inset-0 z-[9999] flex items-center justify-center p-6"
                    style={{ backdropFilter: "blur(24px)", background: "rgba(15, 23, 42, 0.75)" }}
                >
                    <div className="bg-white rounded-[2rem] p-10 max-w-md w-full text-center shadow-2xl">
                        <div className="w-20 h-20 bg-amber-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <Lock size={36} className="text-amber-500" />
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 mb-3">
                            {isRu ? "Этот урок заблокирован" : "Бул сабак жабык"}
                        </h2>
                        <p className="text-slate-500 font-medium mb-8 leading-relaxed">
                            {isRu 
                                ? "Чтобы открыть все уроки платформы, перейдите на Премиум план или активируйте промокод."
                                : "Бардык сабактарды ачуу үчүн Премиум планга өтүңүз же промокодуңузду иштетиңиз."}
                        </p>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={() => { window.location.href = "/quiz/diagnostic"; }}
                                className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-white font-black rounded-2xl transition-all flex items-center justify-center gap-2 text-lg"
                            >
                                <Zap size={20} />
                                {isRu ? "Перейти на Премиум" : "Премиумга өтүү"}
                            </button>
                            <button
                                onClick={() => router.push('/roadmap')}
                                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all"
                            >
                                {isRu ? "Вернуться к учебному плану" : "Окуу планыңызга кайтуу"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Selection Tooltip for desktop */}
            {tooltipPosition && selectedText && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    style={{
                        position: 'absolute',
                        left: tooltipPosition.x,
                        top: tooltipPosition.y,
                        transform: 'translateX(-50%)',
                        zIndex: 1000,
                    }}
                    className="flex items-center gap-2 px-3 py-2 bg-slate-900 text-white rounded-full text-xs font-bold shadow-2xl hover:bg-slate-800 transition-colors pointer-events-auto cursor-pointer"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleAddSelectedToNotes();
                    }}
                >
                    <StickyNote size={14} className="text-emerald-400" />
                    <span>{isRu ? "Добавить в заметки" : "Заметкага кошуу"}</span>
                </motion.div>
            )}

            {/* AI Image Explainer Sliding Panel */}
            <AnimatePresence>
                {isPanelOpen && (
                    <React.Fragment>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.4 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsPanelOpen(false)}
                            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[10000]"
                        />
                        {/* Panel */}
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 h-full w-full sm:w-[500px] bg-white/95 backdrop-blur-2xl border-l border-slate-100 shadow-2xl z-[10001] flex flex-col overflow-hidden"
                        >
                            {/* Panel Header */}
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                                        <Sparkles className="text-emerald-500 animate-pulse" size={18} />
                                        {locale === "ru" ? "Объяснение AI" : "AI Сүрөт Чечмелөөчү"}
                                    </h3>
                                    <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest truncate max-w-[320px]">{lesson.title}</p>
                                </div>
                                <button 
                                    onClick={() => setIsPanelOpen(false)}
                                    className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-800 transition-all font-bold text-xl border-none bg-transparent cursor-pointer"
                                >
                                    &times;
                                </button>
                            </div>

                            {/* Panel Body */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {/* Image Preview */}
                                {panelImgSrc && (
                                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-3xl">
                                        <img src={panelImgSrc} alt={panelImgAlt} className="w-full h-48 object-contain rounded-2xl bg-white p-2 border border-slate-200/50 shadow-sm" />
                                        {panelImgAlt && (
                                            <p className="text-center text-xs font-bold text-slate-500 mt-3 px-2 italic">{panelImgAlt}</p>
                                        )}
                                    </div>
                                )}

                                {/* Loader / Skeleton */}
                                {isPanelLoading && (
                                    <div className="space-y-4 py-4">
                                        <div className="h-4 bg-slate-100 rounded-full animate-pulse w-3/4" />
                                        <div className="h-4 bg-slate-100 rounded-full animate-pulse w-full" />
                                        <div className="h-4 bg-slate-100 rounded-full animate-pulse w-5/6" />
                                        <div className="h-4 bg-slate-100 rounded-full animate-pulse w-2/3" />
                                        <div className="h-4 bg-slate-100 rounded-full animate-pulse w-full" />
                                        <div className="flex justify-center pt-8">
                                            <Loader2 className="animate-spin text-emerald-500" size={32} />
                                        </div>
                                    </div>
                                )}

                                {/* Error State */}
                                {panelError && (
                                    <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 font-medium text-sm">
                                        {panelError}
                                    </div>
                                )}

                                {/* Explanation Content */}
                                {!isPanelLoading && !panelError && panelExplanation && (
                                    <motion.div 
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="prose prose-sm prose-slate text-slate-700 font-medium leading-relaxed whitespace-pre-line bg-slate-50/50 p-5 rounded-3xl border border-slate-100/60"
                                    >
                                        {panelExplanation}
                                    </motion.div>
                                )}
                            </div>
                        </motion.div>
                    </React.Fragment>
                )}
            </AnimatePresence>
        </div>
    );
}
