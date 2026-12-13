"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    User, 
    ShieldCheck, 
    Zap, 
    LogOut, 
    Check, 
    Edit3, 
    Loader2, 
    Sparkles,
    AlertCircle
} from "lucide-react";
import { useUser, useClerk } from "@clerk/nextjs";
import { useTranslations, useLocale } from "next-intl";
import { getDashboardData } from "@/actions/dashboard";
import { useRouter } from "@/i18n/routing";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function SettingsPage() {
    const { user, isLoaded: isUserLoaded } = useUser();
    const { signOut } = useClerk();
    const t = useTranslations("Settings");
    const locale = useLocale();
    const router = useRouter();

    // Profile state
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [profileError, setProfileError] = useState<string | null>(null);

    // Goal state
    const [dailyGoal, setDailyGoal] = useState("20");
    const [showSuccessToast, setShowSuccessToast] = useState(false);

    // Database Premium Status
    const [isPremium, setIsPremium] = useState(false);
    const [premiumLoading, setPremiumLoading] = useState(true);

    useEffect(() => {
        if (user) {
            setFirstName(user.firstName || "");
            setLastName(user.lastName || "");
        }
    }, [user]);

    useEffect(() => {
        const savedGoal = localStorage.getItem("dailyStudyGoal");
        if (savedGoal) {
            setDailyGoal(savedGoal);
        }

        const fetchPremiumStatus = async () => {
            try {
                const res = await getDashboardData();
                if (res.success && res.data) {
                    setIsPremium(res.data.isPremium);
                }
            } catch (err) {
                console.error("Failed to fetch premium status:", err);
            } finally {
                setPremiumLoading(false);
            }
        };
        fetchPremiumStatus();
    }, []);

    const handleSaveProfile = async () => {
        if (!user) return;
        setIsSaving(true);
        setProfileError(null);
        try {
            await user.update({
                firstName: firstName.trim(),
                lastName: lastName.trim()
            });
            setIsEditing(false);
        } catch (err: any) {
            console.error("Failed to update profile:", err);
            setProfileError(err.message || "Error updating profile name.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveGoal = (goalValue: string) => {
        setDailyGoal(goalValue);
        localStorage.setItem("dailyStudyGoal", goalValue);
        setShowSuccessToast(true);
        setTimeout(() => setShowSuccessToast(false), 2000);
    };

    const handleSignOut = () => {
        signOut(() => {
            window.location.href = `/${locale}/login`;
        });
    };

    if (!isUserLoaded || !user) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-4xl mx-auto space-y-8 pt-8 md:pt-0"
        >
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-slate-900 mb-2">{t("title")}</h1>
                <p className="text-slate-500 font-medium">{t("description")}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* 1. Profile Card */}
                <div className="bg-white/80 backdrop-blur-xl border border-slate-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
                    <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <User className="text-emerald-500" size={20} />
                        {t("profile.title")}
                    </h2>

                    <div className="flex flex-col items-center sm:flex-row gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        {user.imageUrl ? (
                            <img 
                                src={user.imageUrl} 
                                alt={user.fullName || "User Avatar"} 
                                className="w-16 h-16 rounded-full border border-slate-200 object-cover"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-2xl font-bold">
                                {firstName.charAt(0) || "U"}
                            </div>
                        )}
                        <div className="flex-1 text-center sm:text-left min-w-0">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-wider">{t("profile.name")}</p>
                            <p className="text-base font-bold text-slate-800 truncate">
                                {user.fullName || `${firstName} ${lastName}`}
                            </p>
                            <p className="text-xs font-medium text-slate-400 mt-1 break-all">
                                {user.primaryEmailAddress?.emailAddress}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {isEditing ? (
                            <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-4 border-t border-slate-100 pt-4"
                            >
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-black text-slate-400 uppercase mb-1">Имя</label>
                                        <input 
                                            type="text" 
                                            value={firstName} 
                                            onChange={(e) => setFirstName(e.target.value)}
                                            className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black text-slate-400 uppercase mb-1">Фамилия</label>
                                        <input 
                                            type="text" 
                                            value={lastName} 
                                            onChange={(e) => setLastName(e.target.value)}
                                            className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        />
                                    </div>
                                </div>
                                {profileError && (
                                    <div className="text-xs text-red-500 flex items-center gap-1">
                                        <AlertCircle size={14} />
                                        {profileError}
                                    </div>
                                )}
                                <div className="flex gap-2 justify-end">
                                    <button 
                                        onClick={() => {
                                            setIsEditing(false);
                                            setFirstName(user.firstName || "");
                                            setLastName(user.lastName || "");
                                        }}
                                        className="px-4 py-2 border border-slate-200 text-slate-500 font-bold rounded-xl hover:bg-slate-50 transition-all text-xs"
                                    >
                                        Жокко чыгаруу
                                    </button>
                                    <button 
                                        onClick={handleSaveProfile}
                                        disabled={isSaving || !firstName.trim()}
                                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all text-xs flex items-center gap-1.5 disabled:opacity-50"
                                    >
                                        {isSaving && <Loader2 size={12} className="animate-spin" />}
                                        Сактоо
                                    </button>
                                </div>
                            </motion.div>
                        ) : (
                            <button 
                                onClick={() => setIsEditing(true)}
                                className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                            >
                                <Edit3 size={16} />
                                {t("profile.editButton")}
                            </button>
                        )}
                    </div>
                </div>

                {/* 2. Premium Status Card */}
                <div className="bg-white/80 backdrop-blur-xl border border-slate-100 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col justify-between space-y-6">
                    <div>
                        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2 mb-4">
                            <ShieldCheck className="text-emerald-500" size={20} />
                            {t("premium.title")}
                        </h2>

                        {premiumLoading ? (
                            <div className="h-28 flex items-center justify-center">
                                <Loader2 className="animate-spin text-emerald-600" />
                            </div>
                        ) : isPremium ? (
                            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-6 rounded-2xl border border-emerald-400/20 shadow-lg shadow-emerald-500/10 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-15 pointer-events-none">
                                    <Sparkles size={80} />
                                </div>
                                <div className="relative z-10 space-y-2">
                                    <div className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold tracking-wider uppercase mb-1">
                                        Active
                                    </div>
                                    <h3 className="text-2xl font-black">{t("premium.premiumStatus")}</h3>
                                    <p className="text-emerald-100 text-sm font-medium">
                                        Биология багытында бардык сабактарга жана куралдарга чексиз мүмкүнчүлүгүңүз бар!
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-3">
                                <div className="flex items-center gap-2 text-slate-700">
                                    <Zap size={18} className="text-amber-500" />
                                    <span className="font-bold">{t("premium.freeStatus")}</span>
                                </div>
                                <p className="text-slate-500 text-sm font-medium">
                                    {t("premium.freeDesc")}
                                </p>
                            </div>
                        )}
                    </div>

                    {!premiumLoading && !isPremium && (
                        <div className="flex flex-col sm:flex-row gap-3 mt-4">
                            <button 
                                onClick={() => router.push("/quiz/diagnostic")}
                                className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black rounded-2xl text-sm transition-all hover:opacity-90 shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2"
                            >
                                <Zap size={16} />
                                {t("premium.getPremium")}
                            </button>
                            <button 
                                onClick={() => router.push("/quiz/diagnostic")}
                                className="px-5 py-3 border border-slate-200 text-slate-600 font-bold rounded-2xl text-sm transition-all hover:bg-slate-50 flex items-center justify-center gap-1.5"
                            >
                                {t("premium.uploadReceipt")}
                            </button>
                        </div>
                    )}
                </div>

                {/* 3. Study Preferences Card */}
                <div className="bg-white/80 backdrop-blur-xl border border-slate-100 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
                    <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Sparkles className="text-emerald-500" size={20} />
                        {t("preferences.title")}
                    </h2>

                    {/* Language Switcher */}
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <span className="text-sm font-bold text-slate-700">{t("preferences.language")}</span>
                        <LanguageSwitcher />
                    </div>

                    {/* Daily Goals Selector */}
                    <div className="space-y-3">
                        <label className="block text-sm font-bold text-slate-700">{t("preferences.goal")}</label>
                        <div className="grid grid-cols-1 gap-2">
                            {[
                                { val: "10", label: t("preferences.goal10") },
                                { val: "20", label: t("preferences.goal20") },
                                { val: "30", label: t("preferences.goal30") },
                                { val: "60", label: t("preferences.goal60") }
                            ].map((g) => (
                                <button
                                    key={g.val}
                                    onClick={() => handleSaveGoal(g.val)}
                                    className={`w-full px-4 py-3 rounded-2xl font-bold text-xs sm:text-sm text-left border transition-all flex items-center justify-between ${
                                        dailyGoal === g.val
                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm"
                                            : "bg-slate-50/50 border-slate-100 text-slate-600 hover:bg-slate-50"
                                    }`}
                                >
                                    <span>{g.label}</span>
                                    {dailyGoal === g.val && (
                                        <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-sm shrink-0">
                                            <Check size={12} strokeWidth={3} />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 4. Security and Sign Out Card */}
                <div className="bg-white/80 backdrop-blur-xl border border-slate-100 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col justify-between space-y-6">
                    <div>
                        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                            <LogOut className="text-red-500" size={20} />
                            {t("security.title")}
                        </h2>
                        <p className="text-slate-500 text-sm font-medium mt-4">
                            Био-Жаратылыш аккаунтуңуздан коопсуз чыгып кетиңиз. Кийинки сапарга чейин маалыматтарыңыз ишенимдүү сакталат.
                        </p>
                    </div>

                    <button 
                        onClick={handleSignOut}
                        className="w-full py-4 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                        <LogOut size={16} />
                        {t("security.logout")}
                    </button>
                </div>
            </div>

            {/* Success Goal Toast Alert */}
            <AnimatePresence>
                {showSuccessToast && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="fixed bottom-8 right-8 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl font-bold text-sm flex items-center gap-2"
                    >
                        <Check size={16} strokeWidth={3} />
                        {t("preferences.goalSaved")}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
