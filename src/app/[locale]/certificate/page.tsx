"use client";

import React, { useState, useEffect } from "react";
import { getDashboardData } from "@/actions/dashboard";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Download, ArrowLeft, ShieldCheck, CheckCircle2, Trophy } from "lucide-react";
import Logo from "@/components/Logo";

export default function CertificatePage() {
    const { user, isLoaded } = useUser();
    const router = useRouter();
    const locale = useLocale();
    const isRu = locale === "ru";

    const [isAllCompleted, setIsAllCompleted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [validCourses, setValidCourses] = useState<{title: string}[]>([]);
    
    type Step = "INPUT" | "CERTIFICATE";
    const [step, setStep] = useState<Step>("INPUT");
    const [customName, setCustomName] = useState("");
    
    useEffect(() => {
        if (!isLoaded) return;
        
        async function fetchStatus() {
            const result = await getDashboardData();
            if (result.success && result.data) {
                if (!result.data.isAllCompleted) {
                    setIsAllCompleted(result.data.isAllCompleted || false);
                } else {
                    setIsAllCompleted(true);
                }
                
                // Show only fully completed (100% progress) courses on the certificate
                const courses = result.data.activeCourses
                    .filter(c => c.total > 0 && c.progress === 100)
                    .map(c => ({ title: c.title }));
                setValidCourses(courses);
            }
            // Set initial name 
            if (user?.fullName) {
                setCustomName(user.fullName);
            }
            setIsLoading(false);
        }
        
        fetchStatus();
    }, [isLoaded, user, router]);

    const handlePrint = () => {
        window.print();
    };

    if (isLoading || !isLoaded) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full" />
            </div>
        );
    }
    
    const dateStr = new Date().toLocaleDateString(isRu ? "ru-RU" : "ky-KG", {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const certId = `BJ-${user?.id?.substring(user.id.length - 8).toUpperCase() || "10293847"}`;

    if (validCourses.length === 0) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-amber-500" />
                    
                    <div className="w-20 h-20 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 mx-auto mb-6">
                        <Trophy size={40} className="stroke-[1.5]" />
                    </div>

                    <h1 className="text-2xl font-black text-slate-900 mb-2">
                        {isRu ? "Сертификаты" : "Сертификаттар"}
                    </h1>
                    <p className="text-slate-500 font-medium mb-8 leading-relaxed">
                        {isRu
                            ? "Вы ещё не завершили ни одного курса полностью. Для получения сертификата завершите курсы на 100% и пройдите итоговые тесты!"
                            : "Сиз азырынча бир дагы курсту толук аяктай элексиз. Сертификат алуу үчүн курстарды 100% бүтүрүп, жыйынтыктоочу тесттерден өтүңүз!"}
                    </p>

                    <button 
                        onClick={() => router.push("/courses")}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all shadow-md hover:shadow-lg"
                    >
                        {isRu ? "Перейти к курсам" : "Курстарга өтүү"}
                    </button>
                </div>
            </div>
        );
    }

    if (step === "INPUT") {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />
                    
                    <button 
                        onClick={() => router.push("/dashboard")}
                        className="text-slate-400 hover:text-slate-700 transition-colors mb-6 flex items-center gap-2 text-sm font-bold"
                    >
                        <ArrowLeft size={16} /> {isRu ? "Назад" : "Артка"}
                    </button>

                    <h1 className="text-2xl font-black text-slate-900 mb-2">
                        {isRu ? "Подготовка сертификата" : "Сертификатты даярдоо"}
                    </h1>
                    <p className="text-slate-500 font-medium mb-8">
                        {isRu
                            ? "Как вы хотите, чтобы ваше имя было указано в сертификате? Пожалуйста, введите ваше полное имя."
                            : "Сертификатка кандай ат менен жазылышын каалайсыз? Сураныч, толук аты-жөнүңүздү тууралап жазыңыз."}
                    </p>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">
                                {isRu ? "Ваше ФИО" : "Аты-жөнүңүз (ФИО)"}
                            </label>
                            <input 
                                type="text"
                                value={customName}
                                onChange={(e) => setCustomName(e.target.value)}
                                placeholder={isRu ? "Например: Иван Иванов Иванович" : "Мисалы: Асан Үсөн уулу"}
                                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none transition-colors font-bold text-slate-800 text-lg"
                            />
                        </div>

                        <button 
                            onClick={() => {
                                if (customName.trim().length > 2) {
                                    setStep("CERTIFICATE");
                                }
                            }}
                            disabled={customName.trim().length < 2}
                            className="w-full mt-4 bg-emerald-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                            <CheckCircle2 size={20} />
                            {isRu ? "Просмотреть сертификат" : "Сертификатты көрүү"}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 md:p-8 font-serif">
            
            {/* Action Bar (Not visible when printing) */}
            <div className="fixed top-0 left-0 right-0 p-4 bg-white border-b border-slate-200 flex items-center justify-between z-50 shadow-sm print:hidden">
                <button 
                    onClick={() => setStep("INPUT")}
                    className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-sans font-medium px-4 py-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                    <ArrowLeft size={18} /> {isRu ? "Изменить имя" : "Атын өзгөртүү"}
                </button>
                <div className="flex gap-4">
                    <button 
                        onClick={handlePrint}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-bold px-6 py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg"
                    >
                        <Download size={18} />
                        {isRu ? "Скачать (PDF)" : "Жүктөп алуу (PDF)"}
                    </button>
                </div>
            </div>

            {/* Warning if not actually completed (only for testing/admin edge cases) */}
            {!isAllCompleted && !isLoading && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-red-100 text-red-700 px-6 py-3 rounded-lg font-sans font-bold shadow-md print:hidden z-40 text-center w-full max-w-md">
                    {isRu
                        ? "⚠️ Вы ещё не завершили все курсы на 100%! Это только предварительный просмотр."
                        : "⚠️ Сиз бардык курстарды 100% бүтө элексиз! Бул жөн гана көрүнүш."}
                </div>
            )}

            {/* The Certificate Paper */}
            <div className="w-full max-w-[1100px] aspect-[1.414/1] bg-white relative shadow-2xl overflow-hidden print:shadow-none print:w-[100vw] print:h-[100vh] print:max-w-none print:aspect-auto mt-16 print:mt-0 flex flex-col justify-between">
                
                {/* Background Patterns */}
                <div className="absolute inset-0 border-[16px] md:border-[24px] border-[#134E4A] m-4 md:m-8 bg-[#FDFBF7] opacity-100 z-0" />
                <div className="absolute inset-0 border-2 border-dashed border-[#B45309] m-[28px] md:m-[44px] pointer-events-none z-0" />
                <div className="absolute inset-0 border-2 border-emerald-900/10 m-[36px] md:m-[52px] pointer-events-none z-0" />

                {/* Corner Decorations */}
                <div className="absolute top-8 left-8 w-16 h-16 border-t-4 border-l-4 border-[#B45309] z-0" />
                <div className="absolute top-8 right-8 w-16 h-16 border-t-4 border-r-4 border-[#B45309] z-0" />
                <div className="absolute bottom-8 left-8 w-16 h-16 border-b-4 border-l-4 border-[#B45309] z-0" />
                <div className="absolute bottom-8 right-8 w-16 h-16 border-b-4 border-r-4 border-[#B45309] z-0" />
                
                {/* Inner Content Wrapper */}
                <div className="relative z-10 m-12 md:m-16 flex-1 flex flex-col justify-between text-center pb-6 pt-4 md:pt-10">
                    
                    {/* Header */}
                    <div className="flex flex-col items-center">
                        <div className="mb-4 text-[#134E4A]">
                            <Logo showText={true} />
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-[#134E4A] tracking-widest uppercase mt-4 mb-2" style={{ fontFamily: 'Georgia, serif' }}>
                            {isRu ? "СЕРТИФИКАТ" : "СЕРТИФИКАТ"}
                        </h1>
                        <p className="text-sm md:text-base text-amber-700 tracking-[0.3em] uppercase font-bold">
                            {isRu
                                ? "Об Успешном Завершении Курса"
                                : "Курсту Ийгиликтүү Аяктагандыгы Тууралуу"}
                        </p>
                    </div>

                    {/* Middle Text & Name */}
                    <div className="flex flex-col items-center w-full max-w-3xl mx-auto px-8 my-auto">
                        <p className="text-[#064E3B] text-lg md:text-xl font-medium italic mb-6">
                            {isRu
                                ? "Настоящий сертификат с гордостью вручается следующему студенту:"
                                : "Бул сертификат сыймыктануу менен төмөнкү окуучуга ыйгарылат:"}
                        </p>
                        
                        <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-[#b45309] border-b-2 border-amber-200 pb-2 mb-8 leading-tight capitalize" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                            {customName}
                        </h2>
                        
                        <p className="text-base md:text-lg text-[#0F766E] leading-relaxed max-w-2xl px-4 font-medium mb-6">
                            {isRu
                                ? <>Настоящий сертификат подтверждает, что его обладатель успешно и в полной мере освоил все биологические курсы и программы на современной образовательной платформе <strong>Bio-Jaratman</strong>.</>
                                : <>Бул сертификат ээси <strong>Bio-Jaratman</strong> заманбап билим берүү платформасындагы бардык биологиялык багыттагы курстарды жана программаларды ийгиликтүү жана толук кандуу өздөштүргөндүгүн тастыктайт.</>}
                        </p>

                        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-2 px-10 text-sm md:text-base text-slate-700 font-medium">
                            {validCourses.length > 0 ? validCourses.map((c, i) => (
                                <span key={i} className="flex items-center gap-1.5 whitespace-nowrap">
                                    <ShieldCheck size={16} className="text-emerald-600" />
                                    {c.title}
                                </span>
                            )) : (
                                <span className="flex items-center gap-1.5">
                                    <ShieldCheck size={16} className="text-emerald-600" />
                                    {isRu ? "Общая Биология" : "Жалпы Биология"}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Footer / Signatures Grid */}
                    <div className="w-full flex items-end px-2 md:px-8 mt-6">
                        
                        {/* ID & Date (Left) */}
                        <div className="flex flex-col items-start w-1/3 text-left">
                            <span className="text-xs md:text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">
                                {isRu ? "Регистрационный номер:" : "Каттоо Номери:"}
                            </span>
                            <span className="text-base md:text-lg font-bold text-slate-800 border-b border-slate-300 w-[85%] mb-4 pb-1">{certId}</span>
                            
                            <span className="text-xs md:text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">
                                {isRu ? "Дата выдачи:" : "Берилген Күнү:"}
                            </span>
                            <span className="text-base md:text-lg font-bold text-slate-800 border-b border-slate-300 w-[85%] pb-1">{dateStr}</span>
                        </div>

                    </div>
                </div>
            </div>
            
            {/* Print styles specifically added here to ensure layout forces landscape on print */}
            <style jsx global>{`
                @media print {
                    @page {
                        size: A4 landscape;
                        margin: 0;
                    }
                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        background: white;
                    }
                }
            `}</style>
        </div>
    );
}
