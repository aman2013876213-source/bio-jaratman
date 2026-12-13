"use client";

import React from "react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import {
    BookOpen,
    Globe,
    BrainCircuit,
    Target,
    Users,
    Rocket,
    ArrowLeft,
    Lightbulb
} from "lucide-react";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function AboutPage() {
    const locale = useLocale();
    const isRu = locale === "ru";

    return (
        <div className="min-h-screen bg-[#FDFDFC] font-sans selection:bg-emerald-200 selection:text-emerald-900 pb-20">
            {/* Navigation Bar */}
            <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-emerald-100/50">
                <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
                    <Link href="/" className="flex items-center gap-1.5 sm:gap-2 text-emerald-700 hover:text-emerald-800 transition-colors font-bold text-xs sm:text-sm shrink-0">
                        <ArrowLeft size={18} />
                        <span className="hidden sm:inline">{isRu ? "Вернуться на главную" : "Башкы бетке кайтуу"}</span>
                        <span className="sm:hidden">{isRu ? "Главная" : "Башкы бет"}</span>
                    </Link>
                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <LanguageSwitcher />
                        <Logo showTextOnMobile={false} />
                    </div>
                </div>
            </nav>

            <main className="pt-32 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">

                {/* Hero / Introduction */}
                <section className="text-center space-y-6">
                    <div className="inline-flex items-center justify-center p-3 bg-emerald-100 rounded-2xl mb-4">
                        <Globe className="text-emerald-600" size={32} />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                        {isRu ? "О проекте BioJaratman" : "BioJaratman жөнүндө"}
                    </h1>
                    <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-3xl mx-auto">
                        {isRu ? (
                            "BioJaratman — современная онлайн-платформа, созданная для стремления молодежи к знаниям. Проект основан Аманбаем Талиповым."
                        ) : (
                            "BioJaratman — билимге умтулган жаштар үчүн түзүлгөн заманбап онлайн билим берүү платформасы. Долбоор Талипов Аманбай тарабынан негизделген."
                        )}
                    </p>
                </section>

                {/* History & Problem */}
                <section className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-emerald-100/50">
                    <div className="flex items-start gap-4 mb-6">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
                            <Lightbulb size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 mb-3">
                                {isRu ? "История создания и проблемы" : "Жааралуу Тарыхы жана Көйгөй"}
                            </h2>
                            <p className="text-slate-600 leading-relaxed mb-4">
                                {isRu ? (
                                    "Участвуя в олимпиадах по биологии, основатель заметил нехватку единой платформы для качественной, структурированной подготовки олимпиадного уровня."
                                ) : (
                                    "Негиздөөчү биология боюнча олимпиадаларга катышып жүрүп, сапаттуу, структураланган жана олимпиада деңгээлиндеги даярдык көрүүгө арналган бирдиктүү платформанын жетишсиз экенин байкаган."
                                )}
                            </p>
                            <p className="text-slate-600 leading-relaxed">
                                {isRu ? (
                                    "Большинство учеников ищут информацию в разных источниках и теряют время. Однако понятной теории и практических заданий не хватает. Чтобы решить эту проблему, создана платформа BioJaratman — интеллектуальная экосистема для глубокого понимания биологии."
                                ) : (
                                    "Көпчүлүк окуучулар маалыматты ар кайсы булактардан издеп, убакыт коротушат. Бирок системалуу программа, түшүнүктүү теория жана анализге багытталган тапшырмалар жетишсиз. Ушул көйгөйдү чечүү максатында BioJaratman платформасы ишке киргизилди."
                                )}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Philosophy */}
                <section>
                    <div className="flex items-center justify-center gap-3 mb-8">
                        <BookOpen className="text-emerald-500" size={28} />
                        <h2 className="text-3xl font-bold text-slate-900 text-center">
                            {isRu ? "Философия обучения" : "Билим берүү философиясы"}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="border border-emerald-100/50 shadow-sm bg-emerald-50/30 rounded-2xl p-6">
                            <h3 className="font-bold text-lg mb-2 text-slate-900">
                                {isRu ? "Учить пониманию, а не зубрежке" : "Түшүнүүгө Үйрөтүү"}
                            </h3>
                            <p className="text-slate-600 leading-relaxed">
                                {isRu ? "Один из главных принципов платформы — учить логическому пониманию биологических процессов." : "Платформанын негизги принциптеринин бири — жаттатууга эмес, түшүнүүгө үйрөтүү."}
                            </p>
                        </div>

                        <div className="border border-emerald-100/50 shadow-sm bg-emerald-50/30 rounded-2xl p-6">
                            <h3 className="font-bold text-lg mb-2 text-slate-900">
                                {isRu ? "Международные стандарты" : "Эл Аралык Стандарт"}
                            </h3>
                            <p className="text-slate-600 leading-relaxed">
                                {isRu ? "Материалы основаны на концепциях всемирно известного учебника Campbell Biology." : "Материалдар дүйнөлүк академик стандарттарга таянып даярдалат (Campbell Biology)."}
                            </p>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
