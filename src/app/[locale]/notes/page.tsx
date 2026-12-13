"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Trash2, StickyNote, BookOpen, AlertCircle } from "lucide-react";
import { useRouter, Link } from "@/i18n/routing";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLocale } from "next-intl";
import { getUserNotes, deleteNote } from "@/actions/gamification";
import { isSparkDemoSession } from "@/lib/demo-auth";

interface Note {
    id: string;
    courseId: string;
    lessonId: string;
    content: string;
    createdAt: string;
}

export default function NotesPage() {
    const locale = useLocale();
    const isRu = locale === "ru";
    const router = useRouter();
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchNotes = async () => {
            if (isSparkDemoSession()) {
                setNotes([
                    {
                        id: "spark-note-1",
                        courseId: "generalBiology",
                        lessonId: "gb-l1",
                        content: isRu 
                            ? "Принцип комплементарности ДНК: Аденин связывается с Тимином (2 водородные связи), Гуанин с Цитозином (3 водородные связи)."
                            : "ДНКнын комплементардуулук принциби: Аденин дайыма Тимин менен (2 суутектик байланыш), Гуанин дайыма Цитозин менен (3 суутектик байланыш) жупташат.",
                        createdAt: new Date().toISOString()
                    },
                    {
                        id: "spark-note-2",
                        courseId: "generalBiology",
                        lessonId: "gb-l2",
                        content: isRu
                            ? "Митоз: Профаза, Метафаза, Анафаза, Телофаза (ПМАТ). В анафазе хроматиды расходятся к полюсам клетки."
                            : "Митоз: Профаза, Метафаза, Анафаза, Телофаза (ПМАТ). Анафазада хроматиддер клетканын уюлдарына ажырайт.",
                        createdAt: new Date(Date.now() - 86400000).toISOString()
                    }
                ]);
                setLoading(false);
                return;
            }

            try {
                const res = await getUserNotes();
                if (res.success && res.notes) {
                    setNotes(res.notes as any);
                } else {
                    setError(res.error || (isRu ? "Ошибка при загрузке заметок." : "Жазууларды жүктөөдө ката кетти."));
                }
            } catch (err) {
                console.error("Failed to load notes:", err);
                setError(isRu ? "Ошибка сети." : "Тармак катасы.");
            } finally {
                setLoading(false);
            }
        };

        fetchNotes();
    }, [isRu]);

    const handleDelete = async (noteId: string) => {
        if (!confirm(isRu ? "Удалить эту заметку?" : "Бул жазууну өчүрүүнү каалайсызбы?")) return;

        if (isSparkDemoSession()) {
            setNotes(prev => prev.filter(n => n.id !== noteId));
            return;
        }

        try {
            const res = await deleteNote(noteId);
            if (res.success) {
                setNotes(prev => prev.filter(n => n.id !== noteId));
            } else {
                alert(res.error || (isRu ? "Ошибка при удалении." : "Өчүрүүдө ката кетти."));
            }
        } catch (err) {
            console.error("Failed to delete note:", err);
            alert(isRu ? "Ошибка." : "Ката кетти.");
        }
    };

    const getCourseTitle = (courseId: string) => {
        const titlesRu: Record<string, string> = {
            generalBiology: "Общая Биология",
            anatomy: "Анатомия Человека",
            botany: "Ботаника",
            labs: "Виртуальная Лаборатория",
            zoology: "Зоология",
            genetics: "Генетика",
            evolution: "Эволюция",
            ecology: "Экология",
            humanHealth: "Здоровье",
            biologyMath: "Био-Задачи",
            biochemistry: "Биохимия",
            microbiology: "Микробиология",
            plantPhysiology: "Физиология Растений",
            biotechnology: "Биотехнология"
        };
        const titlesKg: Record<string, string> = {
            generalBiology: "Жалпы Биология",
            anatomy: "Адамдын Анатомиясы",
            botany: "Ботаника",
            labs: "Виртуалдык Лаборатория",
            zoology: "Зоология",
            genetics: "Генетика",
            evolution: "Эволюция",
            ecology: "Экология",
            humanHealth: "Ден-соолук",
            biologyMath: "Био-Маселелер",
            biochemistry: "Биохимия",
            microbiology: "Микробиология",
            plantPhysiology: "Өсүмдүктөрдүн физиологиясы",
            biotechnology: "Биотехнология"
        };
        return isRu ? (titlesRu[courseId] || "Курс") : (titlesKg[courseId] || "Курс");
    };

    return (
        <div className="min-h-screen bg-[#FDFDFC] relative overflow-hidden pb-20">
            <div className="fixed inset-0 bg-mesh -z-10 pointer-events-none" />

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
                <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors">
                            <ArrowLeft size={18} />
                        </Link>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{isRu ? "Профиль" : "Профиль"}</p>
                            <h1 className="text-lg font-black text-slate-900">{isRu ? "Мои заметки" : "Менин жазууларым"}</h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <LanguageSwitcher />
                        <Logo showText={false} iconSize={24} />
                    </div>
                </div>
            </nav>

            <main className="pt-28 px-6 max-w-4xl mx-auto">
                {error && (
                    <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 border border-red-100">
                        <AlertCircle size={20} />
                        <p className="font-semibold text-sm">{error}</p>
                    </div>
                )}

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                        <p className="text-sm font-bold text-slate-400">{isRu ? "Загрузка заметок..." : "Жазуулар жүктөлүүдө..."}</p>
                    </div>
                ) : notes.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-4">
                        <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
                            <StickyNote size={32} />
                        </div>
                        <h2 className="text-xl font-black text-slate-800">{isRu ? "Заметок пока нет" : "Жазуулар азырынча жок"}</h2>
                        <p className="text-sm text-slate-500 max-w-md mx-auto">
                            {isRu ? "Выделяйте важный текст во время уроков для сохранения в свои заметки." : "Сабак учурунда маанилүү тексттерди белгилеп, конспект катары сактап алыңыз."}
                        </p>
                        <Link
                            href="/courses"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors shadow-sm"
                        >
                            <BookOpen size={18} />
                            <span>{isRu ? "Перейти к курсам" : "Курстарга өтүү"}</span>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {notes.map(note => (
                            <motion.div
                                key={note.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100">
                                            {getCourseTitle(note.courseId)}
                                        </span>
                                        <button
                                            onClick={() => handleDelete(note.id)}
                                            className="text-slate-400 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-colors"
                                            title={isRu ? "Удалить" : "Өчүрүү"}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                    <p className="text-slate-700 text-sm font-medium leading-relaxed italic bg-slate-50 p-3 rounded-xl border border-slate-100">
                                        "{note.content}"
                                    </p>
                                </div>
                                <div className="flex items-center justify-between pt-2 border-t border-slate-50 text-xs text-slate-400">
                                    <span>{new Date(note.createdAt).toLocaleDateString(isRu ? "ru-RU" : "ky-KG")}</span>
                                    <Link
                                        href={`/courses/${note.courseId}/${note.lessonId}`}
                                        className="text-emerald-600 font-bold hover:underline"
                                    >
                                        {isRu ? "Открыть урок →" : "Сабакка өтүү →"}
                                    </Link>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
