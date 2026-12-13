"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
    Award, BookOpen, Clock, ChevronRight, CheckCircle2, 
    Filter, Sparkles, Trophy, Compass, ShieldCheck, Flame, Home
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { OLYMPIAD_TESTS, OlympiadTest } from "@/data/olympiad-data";
import MobileBottomNav from "@/components/MobileBottomNav";

export default function OlympiadCatalogPage() {
    const locale = useLocale();
    const isRu = locale === "ru";

    const [selectedStage, setSelectedStage] = useState<string>("ALL");
    const [selectedYear, setSelectedYear] = useState<number | "ALL">("ALL");
    const [selectedGrade, setSelectedGrade] = useState<number | "ALL">("ALL");

    const filteredTests = OLYMPIAD_TESTS.filter(test => {
        if (selectedStage !== "ALL" && test.stage !== selectedStage) return false;
        if (selectedYear !== "ALL" && test.year !== selectedYear) return false;
        if (selectedGrade !== "ALL" && test.grade !== selectedGrade) return false;
        return true;
    });

    const totalQuestionsCount = OLYMPIAD_TESTS.reduce((acc, t) => acc + t.questions.length, 0);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-500 selection:text-white pt-6 pb-28 sm:py-8 px-4 sm:px-6 relative">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <header className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-slate-200 gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Link href="/dashboard" className="text-slate-500 hover:text-slate-900 text-xs flex items-center gap-1 transition">
                                <Home className="w-3.5 h-3.5" />
                                <span>{isRu ? "Кабинет" : "Кабинет"}</span>
                            </Link>
                            <span className="text-slate-300">•</span>
                            <span className="px-2.5 py-0.5 text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 rounded-full flex items-center gap-1">
                                <Award className="w-3 h-3 text-amber-600" />
                                {isRu ? "Официальные олимпиады" : "Расмий олимпиадалар"}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                {totalQuestionsCount}+ {isRu ? "вопросов" : "суроо"}
                            </span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 flex items-center gap-3">
                            {isRu ? "Олимпиадные тесты (testing.kg)" : "Олимпиадалык тесттер (testing.kg)"}
                        </h1>
                        <p className="text-slate-600 text-sm mt-1 max-w-xl">
                            {isRu 
                                ? "Реальные задания Республиканской олимпиады школьников по биологии за 2022–2024 гг. Интерактивный формат в стиле приложения «Булак» с официальными критериями."
                                : "2022–2024-жылдардагы Республикалык мектеп олимпиадасынын накта расмий тапшырмалары. «Булак» тиркемесинин форматында, расмий ачкычтар жана критерийлер менен."}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <LanguageSwitcher />
                        <Link 
                            href="/battle"
                            className="px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 text-emerald-700 text-xs font-bold transition flex items-center gap-2 shadow-sm"
                        >
                            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                            {isRu ? "1v1 Баттл" : "1v1 Батл"}
                        </Link>
                    </div>
                </header>

                {/* FILTERS */}
                <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm mb-8 space-y-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        <Filter className="w-3.5 h-3.5" />
                        <span>{isRu ? "Фильтры олимпиад" : "Олимпиада чыпкалары"}</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {/* Stages */}
                        {[
                            { id: "ALL", labelKg: "Бардык этаптар", labelRu: "Все этапы" },
                            { id: "district", labelKg: "🏛️ Райондук этап", labelRu: "🏛️ Районный этап" },
                            { id: "regional", labelKg: "🏔️ Облустук этап", labelRu: "🏔️ Областной этап" },
                            { id: "republic", labelKg: "🇰🇬 Республикалык (Финал)", labelRu: "🇰🇬 Республиканский (Финал)" }
                        ].map((st) => (
                            <button
                                key={st.id}
                                onClick={() => setSelectedStage(st.id)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                                    selectedStage === st.id
                                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                                        : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                                }`}
                            >
                                {isRu ? st.labelRu : st.labelKg}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs">
                        <div className="flex items-center gap-2">
                            <span className="text-slate-500 font-medium">{isRu ? "Год:" : "Жылы:"}</span>
                            {[
                                { id: "ALL", label: isRu ? "Все" : "Баары" },
                                { id: 2024, label: "2023-2024" },
                                { id: 2023, label: "2022-2023" }
                            ].map((yr) => (
                                <button
                                    key={yr.id}
                                    onClick={() => setSelectedYear(yr.id as any)}
                                    className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
                                        selectedYear === yr.id
                                            ? "bg-emerald-50 text-emerald-800 border border-emerald-300"
                                            : "text-slate-600 hover:text-slate-900 bg-slate-50"
                                    }`}
                                >
                                    {yr.label}
                                </button>
                            ))}
                        </div>

                        <span className="text-slate-300 hidden sm:inline">|</span>

                        <div className="flex items-center gap-2">
                            <span className="text-slate-500 font-medium">{isRu ? "Класс:" : "Класс:"}</span>
                            {[
                                { id: "ALL", label: isRu ? "Все" : "Баары" },
                                { id: 11, label: "11-класс" },
                                { id: 10, label: "10-класс" },
                                { id: 9, label: "9-класс" }
                            ].map((gr) => (
                                <button
                                    key={gr.id}
                                    onClick={() => setSelectedGrade(gr.id as any)}
                                    className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
                                        selectedGrade === gr.id
                                            ? "bg-emerald-50 text-emerald-800 border border-emerald-300"
                                            : "text-slate-600 hover:text-slate-900 bg-slate-50"
                                    }`}
                                >
                                    {gr.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* TEST CARDS GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredTests.map((test) => {
                        const title = isRu ? test.titleRu : test.titleKg;
                        const desc = isRu ? test.descriptionRu : test.descriptionKg;
                        const stageTitle = isRu ? test.stageTitleRu : test.stageTitleKg;

                        const stageColor = test.stage === "republic" 
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : test.stage === "regional"
                            ? "bg-blue-50 text-blue-800 border-blue-200"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200";

                        return (
                            <motion.div
                                key={test.id}
                                whileHover={{ y: -3 }}
                                className="bg-white border border-slate-200 hover:border-emerald-300 rounded-3xl p-6 transition-all shadow-sm hover:shadow-md flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <span className={`px-3 py-1 text-xs font-bold rounded-full border ${stageColor}`}>
                                            {stageTitle}
                                        </span>
                                        <span className="text-xs font-mono font-bold text-slate-500">
                                            {test.year}-жыл
                                        </span>
                                    </div>

                                    <h3 className="text-lg font-bold text-slate-900 mb-2 leading-snug">
                                        {title}
                                    </h3>
                                    <p className="text-xs text-slate-600 leading-relaxed mb-6">
                                        {desc}
                                    </p>
                                </div>

                                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                                        <span className="flex items-center gap-1.5">
                                            <BookOpen className="w-4 h-4 text-slate-400" />
                                            {test.questions.length} {isRu ? "вопросов" : "суроо"}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Clock className="w-4 h-4 text-slate-400" />
                                            {test.timeMinutes} {isRu ? "мин" : "мүнөт"}
                                        </span>
                                    </div>

                                    <Link
                                        href={`/olympiad/${test.id}`}
                                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md shadow-emerald-600/20 flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <span>{isRu ? "Начать тест" : "Тестти баштоо"}</span>
                                        <ChevronRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {filteredTests.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
                        <Award className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <h3 className="text-base font-bold text-slate-900 mb-1">
                            {isRu ? "Тесты не найдены" : "Тесттер табылган жок"}
                        </h3>
                        <p className="text-xs text-slate-500">
                            {isRu ? "Попробуйте изменить выбранные фильтры" : "Башка чыпкаларды тандап көрүңүз"}
                        </p>
                    </div>
                )}
            </div>

            <MobileBottomNav />
        </div>
    );
}
