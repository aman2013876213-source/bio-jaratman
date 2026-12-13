"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
    Gamepad2, Swords, Dna, BookOpen, Trophy, Sparkles, 
    ChevronRight, ArrowLeft, Zap, Shield, Flame, Play, Clock, Users
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import MobileBottomNav from "@/components/MobileBottomNav";

export default function GamesHubPage() {
    const locale = useLocale();
    const isRu = locale === "ru";

    const games = [
        {
            id: "dna",
            title: isRu ? "ДНК-Мастер" : "ДНК-Мастер (DNA Speed Rush)",
            subtitle: isRu ? "Скоростная сборка спирали ДНК и РНК" : "ДНК жана РНК спиралин ылдамдыкка жыйноо",
            description: isRu 
                ? "Принцип комплементарности (А=Т, Г≡Ц), транскрипция РНК (Урацил!) и 60-секундный спринт на время. Тренируйте скорость реакции и биологию одновременно!"
                : "Комплементардуулук мыйзамы (А=Т, Г≡Ц), РНК транскрипциясы (Урацил!) жана 60 секунддук спринт жарышы. Рефлексти жана биологияны бирдей курчутуңуз!",
            href: "/dna-game",
            badge: isRu ? "Хит 🔥" : "Жаңы 🔥",
            badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
            icon: Dna,
            gradient: "from-emerald-600 to-teal-600",
            lightBg: "bg-emerald-50/60",
            borderColor: "border-emerald-200",
            stats: [
                { icon: Clock, text: "60 сек" },
                { icon: Zap, text: isRu ? "Репликация" : "Репликация" },
                { icon: Sparkles, text: isRu ? "ОРТ 100%" : "ЖРТ 100%" }
            ]
        },
        {
            id: "battle",
            title: isRu ? "1v1 Баттл (PvP Дуэль)" : "1v1 Биология Батлы (PvP Дуэль)",
            subtitle: isRu ? "Битва умов против друга или ИИ Бота" : "Досуң менен же ЖИ Бот менен реалдуу убакытта таймаш",
            description: isRu
                ? "Отправьте ссылку другу или бросьте вызов ИИ Боту в 7-раундовой биологической дуэли, чтобы определить сильнейшего знатока биологии!"
                : "Шилтемени WhatsApp аркылуу досуңа жөнөтүп чакырык ташта же ЖИ Ботко каршы 7 раунддук биологиялык дуэлде ким күчтүү экенин аныкта!",
            href: "/battle",
            badge: "PvP ⚡",
            badgeColor: "bg-teal-100 text-teal-800 border-teal-200",
            icon: Swords,
            gradient: "from-teal-600 to-cyan-600",
            lightBg: "bg-teal-50/60",
            borderColor: "border-teal-200",
            stats: [
                { icon: Users, text: isRu ? "2 игрока" : "2 оюнчу" },
                { icon: Zap, text: isRu ? "ИИ Бот" : "ЖИ Бот" },
                { icon: Trophy, text: isRu ? "Рейтинг" : "Рейтинг" }
            ]
        },
        {
            id: "dictionary_quiz",
            title: isRu ? "Термин-Квиз" : "Термин-Квиз (Био-Сөздүк)",
            subtitle: isRu ? "Интерактивный тест на знание терминов" : "Терминдерди жана органоиддерди ылдам табуу",
            description: isRu
                ? "Быстрый формат викторины для надежного запоминания органоидов клетки, биохимии и терминов генетики."
                : "Клетканын органоиддери, биохимия жана генетика терминдерин эс тутумга бекем сактоо үчүн ылдам суроо-жооп форматындагы машыгуу.",
            href: "/dictionary",
            badge: isRu ? "Словарь 📖" : "Сөздүк 📖",
            badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
            icon: BookOpen,
            gradient: "from-amber-500 to-orange-500",
            lightBg: "bg-amber-50/60",
            borderColor: "border-amber-200",
            stats: [
                { icon: BookOpen, text: isRu ? "200+ терминов" : "200+ термин" },
                { icon: Zap, text: isRu ? "Режим квиза" : "Квиз режими" },
                { icon: Sparkles, text: isRu ? "Быстрое запоминание" : "Тез жаттоо" }
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-500 selection:text-white pb-28 md:pb-12">
            {/* Top Navigation */}
            <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 px-3 sm:px-4 py-2.5 shadow-xs">
                <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <Link 
                            href="/dashboard"
                            className="p-1.5 sm:p-2 -ml-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-1 text-xs font-bold shrink-0"
                        >
                            <ArrowLeft size={18} />
                            <span className="hidden md:inline">{isRu ? "Кабинет" : "Кабинет"}</span>
                        </Link>
                        <div className="flex items-center gap-2 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs shrink-0">
                                <Gamepad2 size={18} />
                            </div>
                            <div className="min-w-0">
                                <h1 className="font-black text-xs sm:text-sm text-slate-900 leading-tight truncate">
                                    {isRu ? "Игры и Развлечения" : "Оюн-зоок Борбору"}
                                </h1>
                                <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider hidden xs:block truncate">
                                    {isRu ? "Биологические мини-игры" : "Биологиялык мини-оюндар"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <LanguageSwitcher />
                        <div className="hidden sm:flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-full text-xs font-black shadow-2xs">
                            <Sparkles size={14} className="text-emerald-600" />
                            <span>{isRu ? "3 активные игры" : "3 активдүү оюн"}</span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
                {/* Hero Header */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-emerald-600/15 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative max-w-xl space-y-2">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-emerald-100 text-xs font-black">
                            <Gamepad2 size={14} />
                            <span>{isRu ? "Геймификация обучения" : "Оюн аркылуу окутуу"}</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                            {isRu ? "Обучение через игру и азарт!" : "Ойноп жатып ЖРТга даярдан!"}
                        </h2>
                        <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">
                            {isRu 
                                ? "Здесь собраны интерактивные игры по биологии. Сражайся с друзьями, собирай ДНК на скорость и побеждай в дуэлях!" 
                                : "Бул жерде биология боюнча интерактивдүү оюндар топтолгон. Досуң менен таймаш, ДНК спиралин ылдамдыкка жый жана рекорд кой!"}
                        </p>
                    </div>
                </div>

                {/* Games Catalog Grid */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                        <h3 className="font-black text-slate-900 text-base sm:text-lg flex items-center gap-2">
                            <span>{isRu ? "Доступные игры" : "Оюндар тизмеги"}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold">
                                {games.length}
                            </span>
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {games.map((game, index) => {
                            const Icon = game.icon;
                            return (
                                <motion.div
                                    key={game.id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.08 }}
                                    className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all p-5 sm:p-6 group flex flex-col justify-between"
                                >
                                    <div className="space-y-3">
                                        {/* Top Badge & Tags */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${game.gradient} text-white flex items-center justify-center shadow-md shadow-emerald-600/15 group-hover:scale-105 transition-transform shrink-0`}>
                                                    <Icon size={24} />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="font-black text-base sm:text-lg text-slate-900 group-hover:text-emerald-700 transition-colors">
                                                            {game.title}
                                                        </h4>
                                                    </div>
                                                    <p className="text-xs text-slate-400 font-bold">
                                                        {game.subtitle}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className={`px-2.5 py-1 text-xs font-black rounded-full border shadow-2xs ${game.badgeColor}`}>
                                                {game.badge}
                                            </span>
                                        </div>

                                        {/* Description */}
                                        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                                            {game.description}
                                        </p>

                                        {/* Feature Tags */}
                                        <div className="flex flex-wrap items-center gap-2 pt-1">
                                            {game.stats.map((stat, sIdx) => {
                                                const StatIcon = stat.icon;
                                                return (
                                                    <span 
                                                        key={sIdx}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold"
                                                    >
                                                        <StatIcon size={13} className="text-emerald-600" />
                                                        <span>{stat.text}</span>
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Play Button */}
                                    <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                                            <Sparkles size={14} />
                                            <span>{isRu ? "+10 XP за каждый раунд" : "Ар бир раундга +XP"}</span>
                                        </span>

                                        <Link
                                            href={game.href}
                                            className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2 group-hover:gap-3"
                                        >
                                            <Play size={14} className="fill-white" />
                                            <span>{isRu ? "Играть" : "Ойноо"}</span>
                                            <ChevronRight size={16} />
                                        </Link>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Coming Soon Card */}
                <div className="bg-white/80 rounded-3xl border-2 border-dashed border-slate-200 p-5 sm:p-6 text-center space-y-2">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center font-black">
                        🛡️
                    </div>
                    <h4 className="font-black text-slate-800 text-sm sm:text-base">
                        {isRu ? "Скоро: «Клетканы коргоо» (Cell Defense)" : "Жакында: «Клетканы коргоо» (Cell Defense)"}
                    </h4>
                    <p className="text-slate-500 text-xs max-w-md mx-auto">
                        {isRu 
                            ? "Иммунная защита: уничтожай вирусы и патогены правильными антителами. Разработка идет полным ходом!"
                            : "Иммундук система: клетканы вирустардан коргоо аркадасы. Жакында кошулат!"}
                    </p>
                </div>
            </main>

            {/* Mobile Bottom Navigation */}
            <MobileBottomNav />
        </div>
    );
}
