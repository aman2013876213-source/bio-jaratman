"use client";

import React, { useState, useMemo } from "react";
import { Link } from "@/i18n/routing";
import { Search, Book, ArrowLeft, Gamepad2 } from "lucide-react";
import dictionaryData from "@/data/dictionary.json";
import QuizMode from "./QuizMode";
import { useLocale } from "next-intl";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import MobileBottomNav from "@/components/MobileBottomNav";

export default function DictionaryPage() {
    const locale = useLocale();
    const isRu = locale === "ru";

    const [searchQuery, setSearchQuery] = useState("");
    const [activeLetter, setActiveLetter] = useState<string | null>(null);
    const [activeMode, setActiveMode] = useState<"search" | "quiz">("search");

    // Get unique starting letters
    const alphabet = useMemo(() => {
        const letters = new Set<string>();
        dictionaryData.forEach(item => {
            const firstChar = item.term.charAt(0).toUpperCase();
            if (/[А-ЯӨҮҢЭ]/.test(firstChar)) {
                letters.add(firstChar);
            }
        });
        return Array.from(letters).sort();
    }, []);

    const filteredTerms = useMemo(() => {
        let result = dictionaryData;

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(item => 
                item.term.toLowerCase().includes(query) || 
                item.definition.toLowerCase().includes(query)
            );
        } else if (activeLetter) {
            result = result.filter(item => item.term.toUpperCase().startsWith(activeLetter));
        }

        // Limit results to prevent UI freezing (show 200 max)
        return result.slice(0, 200);
    }, [searchQuery, activeLetter]);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 pb-28 sm:pb-20">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <Link href="/dashboard" className="p-2 -ml-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
                                <ArrowLeft className="w-5 h-5" />
                            </Link>
                            <div className="flex items-center gap-2">
                                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                                    <Book className="w-6 h-6" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold">{isRu ? "Биологический Словарь" : "Биологиялык Сөздүк"}</h1>
                                    <p className="text-sm text-slate-500">{dictionaryData.length} {isRu ? "терминов" : "термин"}</p>
                                </div>
                            </div>
                        </div>

                        {/* Mode Toggle */}
                        <div className="flex items-center gap-4">
                            <LanguageSwitcher />
                            <div className="flex bg-slate-100 p-1 rounded-xl shrink-0 self-start sm:self-center">
                                <button
                                    onClick={() => setActiveMode("search")}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeMode === "search" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                                >
                                    <Search size={16} />
                                    <span>{isRu ? "Поиск" : "Издөө"}</span>
                                </button>
                                <button
                                    onClick={() => setActiveMode("quiz")}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeMode === "quiz" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                                >
                                    <Gamepad2 size={16} />
                                    <span>{isRu ? "Викторина" : "Викторина"}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6">
                {activeMode === "quiz" ? (
                    <QuizMode dictionaryData={dictionaryData} />
                ) : (
                    <div className="space-y-6">
                        {/* Search Bar */}
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder={isRu ? "Поиск термина или определения..." : "Термин же аныктама издөө..."}
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    if (activeLetter) setActiveLetter(null);
                                }}
                                className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-4 font-medium text-slate-800 placeholder:text-slate-400 shadow-sm focus:outline-none focus:border-emerald-500 transition-colors"
                            />
                        </div>

                        {/* Alphabet Filter */}
                        <div className="flex flex-wrap gap-1.5 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
                            <button
                                onClick={() => {
                                    setActiveLetter(null);
                                    setSearchQuery("");
                                }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${!activeLetter && !searchQuery ? "bg-emerald-600 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
                            >
                                {isRu ? "Все" : "Баары"}
                            </button>
                            {alphabet.map(letter => (
                                <button
                                    key={letter}
                                    onClick={() => {
                                        setActiveLetter(letter === activeLetter ? null : letter);
                                        setSearchQuery("");
                                    }}
                                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${activeLetter === letter ? "bg-emerald-600 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
                                >
                                    {letter}
                                </button>
                            ))}
                        </div>

                        {/* Results Count */}
                        <div className="flex items-center justify-between text-sm text-slate-500 font-medium px-1">
                            <span>
                                {searchQuery ? (
                                    isRu ? `Результаты по запросу "${searchQuery}"` : `"${searchQuery}" боюнча жыйынтыктар`
                                ) : activeLetter ? (
                                    isRu ? `Термины на букву "${activeLetter}"` : `"${activeLetter}" тамгасынан башталган терминдер`
                                ) : (
                                    isRu ? "Все термины" : "Бардык терминдер"
                                )}
                            </span>
                            <span>{filteredTerms.length} {isRu ? "терминов" : "термин"}</span>
                        </div>

                        {/* Terms Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredTerms.map(item => (
                                <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-200 transition-colors space-y-2">
                                    <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                        {item.term}
                                    </h3>
                                    <p className="text-slate-600 text-sm leading-relaxed font-medium">
                                        {item.definition}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            <MobileBottomNav />
        </div>
    );
}
