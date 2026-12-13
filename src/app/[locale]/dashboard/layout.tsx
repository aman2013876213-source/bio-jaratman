"use client";

import React, { useState, useEffect } from "react";
import { 
    LayoutDashboard, MapPin, BookOpen, Award, Settings, LogOut, 
    MessageSquareMore, Menu, X, Swords, Book, Trophy, StickyNote, Dna, Gamepad2 
} from "lucide-react";
import Logo from "@/components/Logo";
import { useUser, UserButton } from "@clerk/nextjs";
import { useRouter, usePathname } from "@/i18n/routing";
import { useLocale } from "next-intl";
import MobileBottomNav from "@/components/MobileBottomNav";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { isSparkDemoSession, clearSparkDemoSession } from "@/lib/demo-auth";

function NavItem({ 
    icon, 
    label, 
    active = false, 
    onClick,
    badge
}: { 
    icon: React.ReactNode; 
    label: string; 
    active?: boolean; 
    onClick?: () => void;
    badge?: string;
}) {
    return (
        <div
            onClick={onClick}
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl cursor-pointer transition-all ${
                active
                    ? "bg-emerald-50 text-emerald-700 font-bold shadow-xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
            }`}
        >
            <div className="flex items-center gap-3 min-w-0">
                <span className="shrink-0">{icon}</span>
                <span className="text-sm truncate">{label}</span>
            </div>
            {badge && (
                <span className="ml-2 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 rounded-full shadow-2xs shrink-0">
                    {badge}
                </span>
            )}
        </div>
    );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, isLoaded, isSignedIn } = useUser();
    const router = useRouter();
    const pathname = usePathname();
    const locale = useLocale();
    const isRu = locale === "ru";
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isDemo, setIsDemo] = useState(false);

    useEffect(() => {
        const demo = isSparkDemoSession();
        setIsDemo(demo);
        if (!demo && isLoaded && !isSignedIn) {
            router.push("/login");
        }
    }, [isLoaded, isSignedIn, router]);

    if (!isDemo && (!isLoaded || !isSignedIn)) {
        return <div className="min-h-screen bg-[#FDFDFC]"></div>; 
    }

    const navItems = [
        { href: "/dashboard", label: isRu ? "Главная панель" : "Башкы панель", icon: <LayoutDashboard size={19} /> },
        { href: "/roadmap", label: isRu ? "Обучение (План)" : "Окуу планым", icon: <MapPin size={19} className="text-emerald-600" /> },
        { href: "/courses", label: isRu ? "Все уроки (10)" : "Бардык сабактар", icon: <BookOpen size={19} /> },
        { href: "/olympiad", label: isRu ? "Олимпиады" : "Олимпиадалар", icon: <Award size={19} className="text-amber-500" />, badge: "2021+" },
        { href: "/games", label: isRu ? "Игры и Развлечения" : "Оюн-зоок", icon: <Gamepad2 size={19} className="text-purple-600" />, badge: isRu ? "Батл / ДНК" : "Батл / ДНК" },
        { href: "/dictionary", label: isRu ? "Био-словарь" : "Биология сөздүгү", icon: <Book size={19} /> },
        { href: "/dashboard/achievements", label: isRu ? "Достижения" : "Жетишкендиктер", icon: <Trophy size={19} /> },
        { href: "/notes", label: isRu ? "Мои заметки" : "Жазууларым", icon: <StickyNote size={19} /> },
        { href: "/dashboard/support", label: isRu ? "Служба поддержки" : "Колдоо кызматы", icon: <MessageSquareMore size={19} /> },
        { href: "/dashboard/settings", label: isRu ? "Настройки" : "Жөндөөлөр", icon: <Settings size={19} /> },
    ];

    const handleNav = (href: string) => {
        setIsMobileMenuOpen(false);
        router.push(href);
    };

    return (
        <div className="min-h-screen bg-[#FDFDFC] relative overflow-hidden flex flex-col md:flex-row">
            {/* Desktop Sidebar */}
            <aside className="w-64 bg-white/80 backdrop-blur-xl border-r border-slate-100 hidden md:flex flex-col fixed h-full z-10">
                <div className="p-6 pb-4">
                    <Logo showText={true} />
                </div>
                <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
                    {navItems.map(item => {
                        const isActive = pathname.endsWith(item.href) || 
                            (item.href === "/dashboard" && pathname.match(/dashboard\/?$/));
                        return (
                            <NavItem 
                                key={item.href} 
                                icon={item.icon} 
                                label={item.label} 
                                active={!!isActive} 
                                onClick={() => handleNav(item.href)} 
                                badge={item.badge}
                            />
                        );
                    })}
                </nav>
                 <div className="p-4 border-t border-slate-100">
                     <div 
                         onClick={() => handleNav("/dashboard/settings")}
                         className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 cursor-pointer transition-colors"
                     >
                          <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold shrink-0">
                              {isDemo ? "G" : (user?.firstName?.charAt(0) || "U")}
                          </div>
                          <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-slate-900 truncate">{isDemo ? "Gemini Spark (VIP)" : user?.fullName}</p>
                              <p className="text-[11px] text-slate-400 truncate">{user?.primaryEmailAddress?.emailAddress}</p>
                          </div>
                          <Settings size={16} className="text-slate-400 shrink-0" />
                      </div>
                </div>
            </aside>
            
            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 md:hidden transition-opacity"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Sidebar Drawer */}
            <aside 
                className={`fixed top-0 bottom-0 left-0 w-80 max-w-[85vw] bg-white flex flex-col z-50 transform transition-transform duration-300 ease-out md:hidden shadow-2xl ${
                    isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <Logo showText={true} />
                    <button
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors active:scale-95"
                        aria-label="Жабуу"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4 mx-4 my-3 bg-emerald-50/70 border border-emerald-100 rounded-2xl flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold shrink-0 shadow-sm">
                        {isDemo ? "G" : (user?.firstName?.charAt(0) || "U")}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-black text-slate-900 truncate">{isDemo ? "Gemini Spark (VIP)" : (user?.fullName || "Окуучу")}</p>
                        <p className="text-xs text-emerald-700 font-semibold truncate">{user?.primaryEmailAddress?.emailAddress}</p>
                    </div>
                </div>

                <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
                    {navItems.map(item => {
                        const isActive = pathname.endsWith(item.href) || 
                            (item.href === "/dashboard" && pathname.match(/dashboard\/?$/));
                        return (
                            <NavItem 
                                key={item.href} 
                                icon={item.icon} 
                                label={item.label} 
                                active={!!isActive} 
                                onClick={() => handleNav(item.href)} 
                                badge={item.badge}
                            />
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-100 space-y-2 bg-slate-50/60">
                    <div className="flex items-center justify-between px-2 py-1">
                        <span className="text-xs font-bold text-slate-500">{isRu ? "Язык" : "Тил"}</span>
                        <LanguageSwitcher />
                    </div>
                    <div 
                        onClick={() => handleNav("/dashboard/settings")}
                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white cursor-pointer text-slate-600 text-sm font-semibold transition-colors"
                    >
                        <Settings size={18} />
                        <span>{isRu ? "Настройки аккаунта" : "Аккаунт жөндөөлөрү"}</span>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 md:ml-64 relative flex flex-col min-h-screen max-w-[100vw] overflow-x-hidden pb-20 md:pb-8">
                <div className="fixed inset-0 bg-mesh -z-10 pointer-events-none opacity-50" />

                {/* Mobile Top App Bar */}
                <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 px-3 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between gap-2 shadow-xs">
                    <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                        <button
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors active:scale-95 shrink-0"
                            aria-label="Менюну ачуу"
                        >
                            <Menu size={22} />
                        </button>
                        <Logo showTextOnMobile={false} />
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <LanguageSwitcher />
                        {isDemo ? (
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-xs shrink-0">
                                G
                            </div>
                        ) : (
                            <div className="shrink-0 flex items-center">
                                <UserButton />
                            </div>
                        )}
                    </div>
                </header>

                {children}

                {/* Sticky Mobile Bottom Navigation */}
                <MobileBottomNav />
            </main>
        </div>
    );
}
