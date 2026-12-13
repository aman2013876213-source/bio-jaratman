"use client";

import React from "react";
import { SignUp } from "@clerk/nextjs";
import Logo from "@/components/Logo";
import { motion } from "framer-motion";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { Sparkles, ArrowRight, ArrowLeft, Dna, ShieldCheck } from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import BioAuthShowcase from "@/components/BioAuthShowcase";

export default function RegisterPage() {
    const locale = useLocale();
    const isRu = locale === "ru";


    return (
        <div className="min-h-screen bg-[#FDFDFC] flex flex-col lg:flex-row relative overflow-hidden">
            {/* Left Side: Animated Biology Lab Showcase (Desktop) */}
            <div className="hidden lg:flex lg:w-1/2 relative">
                <BioAuthShowcase mode="register" />
            </div>

            {/* Right Side: Form & Access Controls */}
            <div className="w-full lg:w-1/2 flex flex-col justify-between items-center p-4 sm:p-8 min-h-screen relative z-10 overflow-y-auto">
                {/* Background Mesh & Floating Glow */}
                <div className="fixed inset-0 lg:left-1/2 bg-mesh -z-10 pointer-events-none opacity-60" />
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.15, 0.3, 0.15]
                    }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-12 right-12 w-72 h-72 bg-emerald-500/15 rounded-full blur-[80px] pointer-events-none"
                />

                {/* Top Nav Bar */}
                <header className="w-full max-w-md flex items-center justify-between pt-2 pb-4">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100/80 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 text-xs font-bold transition-all"
                    >
                        <ArrowLeft size={14} />
                        <span>{isRu ? "На главную" : "Башкы бетке"}</span>
                    </Link>

                    <div className="flex items-center gap-3">
                        <LanguageSwitcher />
                    </div>
                </header>

                {/* Main Card Section */}
                <div className="w-full max-w-md my-auto py-4">
                    {/* Glowing Aura Outer Wrapper */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="p-[1.5px] rounded-[2.5rem] bg-gradient-to-br from-emerald-500/30 via-teal-400/25 to-cyan-500/25 shadow-2xl shadow-emerald-900/10"
                    >
                        <div className="bg-white/95 backdrop-blur-2xl rounded-[2.4rem] p-6 sm:p-8 border border-slate-100/80">
                            {/* Card Header */}
                            <div className="text-center mb-6">
                                <motion.div
                                    whileHover={{ scale: 1.05, rotate: 5 }}
                                    className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-600/25 mx-auto mb-3"
                                >
                                    <Dna size={28} />
                                </motion.div>
                                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                                    {isRu ? "Регистрация в BioJaratman" : "Катталуу"}
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                                    {isRu
                                        ? "Создайте бесплатный аккаунт за 1 минуту"
                                        : "1 мүнөттө акысыз аккаунт ачып, даярдыкты баштаңыз"}
                                </p>
                            </div>

                            {/* Divider */}
                            <div className="relative flex py-2 items-center mb-4">
                                <div className="flex-grow border-t border-slate-200"></div>
                                <span className="flex-shrink mx-3 text-[11px] font-black uppercase tracking-wider text-slate-400 bg-white px-2">
                                    {isRu ? "или создать аккаунт" : "же аккаунт ачуу"}
                                </span>
                                <div className="flex-grow border-t border-slate-200"></div>
                            </div>

                            {/* Clerk SignUp with Bespoke Design */}
                            <div className="w-full">
                                <SignUp
                                    routing="path"
                                    path={`/${locale}/register`}
                                    fallbackRedirectUrl={`/${locale}/quiz/diagnostic`}
                                    forceRedirectUrl={`/${locale}/quiz/diagnostic`}
                                    appearance={{
                                        layout: {
                                            socialButtonsPlacement: "top",
                                            showOptionalFields: false,
                                        },
                                        variables: {
                                            colorPrimary: "#059669",
                                            colorText: "#0f172a",
                                            colorTextSecondary: "#64748b",
                                            colorInputBackground: "#f8fafc",
                                            colorInputText: "#0f172a",
                                            borderRadius: "1rem",
                                            fontFamily: "inherit",
                                        },
                                        elements: {
                                            rootBox: "w-full",
                                            cardBox: "w-full shadow-none border-none p-0",
                                            card: "w-full shadow-none border-none p-0 bg-transparent",
                                            header: "hidden",
                                            headerTitle: "hidden",
                                            headerSubtitle: "hidden",
                                            socialButtonsBlockButton: "w-full rounded-2xl border-2 border-slate-200/90 hover:border-emerald-500 hover:bg-emerald-50/40 py-3 font-bold text-slate-700 text-sm transition-all shadow-xs flex items-center justify-center gap-2.5",
                                            socialButtonsBlockButtonText: "font-bold text-slate-700 text-sm",
                                            dividerRow: "my-4",
                                            dividerLine: "bg-slate-200",
                                            dividerText: "text-[11px] font-black uppercase tracking-wider text-slate-400 bg-white px-3",
                                            formFieldLabel: "text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5 block",
                                            formFieldInput: "w-full rounded-2xl border-2 border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 font-semibold py-3 px-4 text-slate-900 transition-all text-sm outline-none",
                                            formButtonPrimary: "w-full rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 py-3.5 font-black text-white text-sm shadow-md shadow-emerald-600/25 active:scale-98 transition-all tracking-wide border-none cursor-pointer mt-2",
                                            footerAction: "hidden",
                                            footer: "hidden",
                                            identityPreviewText: "font-bold text-slate-800",
                                            identityPreviewEditButtonIcon: "text-emerald-600",
                                            formFieldErrorText: "text-xs font-bold text-rose-500 mt-1",
                                            alert: "rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold p-3 mb-4",
                                        }
                                    }}
                                />
                            </div>

                            {/* Custom Footer: Switch to Login */}
                            <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                                <p className="text-xs text-slate-500 font-medium">
                                    {isRu ? "Уже есть аккаунт?" : "Аккаунтуңуз барбы?"}{" "}
                                    <Link
                                        href="/login"
                                        className="text-emerald-600 hover:text-emerald-700 font-bold hover:underline ml-1"
                                    >
                                        {isRu ? "Войти в систему →" : "Кирүү →"}
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Footer Notice */}
                <footer className="w-full max-w-md text-center py-2">
                    <p className="text-[11px] text-slate-400 font-medium flex items-center justify-center gap-1.5">
                        <ShieldCheck size={14} className="text-emerald-500" />
                        <span>{isRu ? "BioJaratman · Безопасная регистрация" : "BioJaratman · Коопсуз платформа"}</span>
                    </p>
                </footer>
            </div>
        </div>
    );
}
