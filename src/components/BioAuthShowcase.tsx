"use client";

import React from "react";
import { motion } from "framer-motion";
import { Dna, Trophy, Swords, Brain, Sparkles, CheckCircle2, Zap, Star } from "lucide-react";
import { useLocale } from "next-intl";

export default function BioAuthShowcase({ mode = "login" }: { mode?: "login" | "register" }) {
    const locale = useLocale();
    const isRu = locale === "ru";

    const features = [
        {
            icon: Dna,
            color: "from-emerald-500 to-teal-500",
            title: isRu ? "ДНК & Молекулярная Биология" : "ДНК & Молекулярдык Биология",
            desc: isRu ? "Репликация, транскрипция и задачи" : "Репликация, транскрипция жана маселелер",
            xp: "+150 XP",
            badge: isRu ? "Цитология" : "Цитология",
            delay: 0
        },
        {
            icon: Trophy,
            color: "from-amber-500 to-orange-500",
            title: isRu ? "Олимпиады (testing.kg)" : "Олимпиадалар (testing.kg)",
            desc: isRu ? "Официальные задания 2022–2024 гг." : "2022–2024-жылдардагы расмий тапшырмалар",
            xp: "40+ суроо",
            badge: "2024+",
            delay: 0.1
        },
        {
            icon: Swords,
            color: "from-purple-500 to-indigo-500",
            title: isRu ? "1v1 PvP Био-Баттл" : "1v1 PvP Биология Батлы",
            desc: isRu ? "Битва умов против друзей или бота" : "Достор же ЖИ Бот менен реалдуу таймаш",
            xp: "PvP ⚡",
            badge: isRu ? "Оюн" : "Оюн",
            delay: 0.2
        },
        {
            icon: Brain,
            color: "from-teal-500 to-cyan-500",
            title: isRu ? "ИИ-Тьютор на кыргызском" : "ЖИ Тьютор кыргыз тилинде",
            desc: isRu ? "Пошаговое объяснение сложных тем" : "Татаал темаларды жөнөкөй тилде чечмелөө",
            xp: "24/7",
            badge: "AI 🤖",
            delay: 0.3
        }
    ];

    return (
        <div className="relative w-full h-full flex flex-col justify-between p-8 sm:p-12 lg:p-16 text-white overflow-hidden bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-950">
            {/* Ambient Bioluminescent Glow Blobs */}
            <motion.div
                animate={{
                    scale: [1, 1.25, 1],
                    opacity: [0.35, 0.55, 0.35],
                    x: [0, 30, 0],
                    y: [0, -25, 0]
                }}
                transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/25 rounded-full blur-[100px] pointer-events-none"
            />
            <motion.div
                animate={{
                    scale: [1.2, 1, 1.2],
                    opacity: [0.3, 0.5, 0.3],
                    x: [0, -30, 0],
                    y: [0, 35, 0]
                }}
                transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-500/25 rounded-full blur-[100px] pointer-events-none"
            />
            <motion.div
                animate={{
                    opacity: [0.15, 0.35, 0.15],
                    scale: [0.9, 1.15, 0.9]
                }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-1/2 left-1/3 w-80 h-80 bg-amber-500/15 rounded-full blur-[90px] pointer-events-none"
            />

            {/* Floating Background DNA Graphic */}
            <div className="absolute right-0 top-1/4 opacity-15 pointer-events-none select-none">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                >
                    <Dna size={320} className="text-emerald-400" />
                </motion.div>
            </div>

            {/* Top Brand Tag */}
            <div className="relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: -15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-emerald-300 shadow-sm"
                >
                    <Sparkles size={14} className="text-amber-300 animate-pulse" />
                    <span>{isRu ? "Платформа #1 в Кыргызстане" : "Кыргызстандагы #1 Биология Платформасы"}</span>
                </motion.div>

                {/* Hero Headline */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="mt-6 space-y-3 max-w-xl"
                >
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15]">
                        {mode === "login" ? (
                            isRu ? (
                                <>
                                    С возвращением в <br />
                                    <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
                                        мир биологии!
                                    </span>
                                </>
                            ) : (
                                <>
                                    Биология дүйнөсүнө <br />
                                    <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
                                        кайрадан кош келиңиз!
                                    </span>
                                </>
                            )
                        ) : (
                            isRu ? (
                                <>
                                    Присоединяйтесь к <br />
                                    <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
                                        BioJaratman
                                    </span>
                                </>
                            ) : (
                                <>
                                    BioJaratman менен <br />
                                    <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
                                        жогорку баллга жет!
                                    </span>
                                </>
                            )
                        )}
                    </h1>
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-medium">
                        {isRu
                            ? "Подготовка к ОРТ и Республиканской олимпиаде по биологии в интерактивном формате с ИИ-тьютором."
                            : "ЖРТга жана Республикалык олимпиадага даярдануунун эң заманбап жолу. 10 терең сабак, 1v1 батлдар жана ЖИ Тьютор."}
                    </p>
                </motion.div>
            </div>

            {/* Interactive Feature Cards */}
            <div className="relative z-10 my-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-xl">
                {features.map((feat, i) => {
                    const Icon = feat.icon;
                    return (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 + feat.delay }}
                            whileHover={{ y: -4, scale: 1.02 }}
                            className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 hover:border-emerald-400/40 transition-all shadow-lg group"
                        >
                            <div className="flex items-center justify-between mb-2.5">
                                <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${feat.color} flex items-center justify-center text-white shadow-md shadow-emerald-500/20`}>
                                    <Icon size={18} />
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-white/10 text-emerald-300 border border-white/10">
                                        {feat.badge}
                                    </span>
                                    <span className="text-[11px] font-black text-amber-300">
                                        {feat.xp}
                                    </span>
                                </div>
                            </div>
                            <h3 className="font-bold text-sm text-white group-hover:text-emerald-300 transition-colors">
                                {feat.title}
                            </h3>
                            <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                                {feat.desc}
                            </p>
                        </motion.div>
                    );
                })}
            </div>

            {/* Bottom Social Proof & Trust Metric */}
            <div className="relative z-10 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                        {["G", "A", "N", "B"].map((char, idx) => (
                            <div
                                key={idx}
                                className="w-8 h-8 rounded-full border-2 border-slate-900 bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-black text-xs flex items-center justify-center shadow-xs"
                            >
                                {char}
                            </div>
                        ))}
                    </div>
                    <div>
                        <div className="flex items-center gap-1 text-amber-300">
                            {[...Array(5)].map((_, idx) => (
                                <Star key={idx} size={13} className="fill-amber-300" />
                            ))}
                            <span className="text-xs font-black ml-1 text-white">4.9 / 5</span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-medium">
                            {isRu ? "12 000+ учеников выбрали BioJaratman" : "12 000+ окуучу тандаган"}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                    <CheckCircle2 size={15} />
                    <span>{isRu ? "100% бесплатно" : "100% акысыз мүмкүнчүлүк"}</span>
                </div>
            </div>
        </div>
    );
}
