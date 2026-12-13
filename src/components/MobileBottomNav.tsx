"use client";

import React from "react";
import { Link, usePathname } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { LayoutDashboard, MapPin, Award, Gamepad2, BookOpen } from "lucide-react";

export default function MobileBottomNav() {
    const pathname = usePathname();
    const locale = useLocale();
    const isRu = locale === "ru";

    const navItems = [
        {
            href: "/dashboard",
            label: isRu ? "Главная" : "Башкы",
            icon: LayoutDashboard,
            active: pathname === "/dashboard" || pathname.endsWith("/dashboard"),
        },
        {
            href: "/roadmap",
            label: isRu ? "Обучение" : "Окуу планым",
            icon: MapPin,
            active: pathname.includes("/roadmap"),
        },
        {
            href: "/olympiad",
            label: isRu ? "Олимпиада" : "Олимпиада",
            icon: Award,
            active: pathname.includes("/olympiad"),
        },
        {
            href: "/games",
            label: isRu ? "Игры" : "Оюн-зоок",
            icon: Gamepad2,
            active: pathname.includes("/games") || pathname.includes("/battle") || pathname.includes("/dna-game"),
        },
        {
            href: "/dictionary",
            label: isRu ? "Словарь" : "Сөздүк",
            icon: BookOpen,
            active: pathname.includes("/dictionary"),
        },
    ];

    return (
        <nav 
            aria-label="Mobile Navigation"
            className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200/80 z-40 md:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.04)] pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 transition-all"
        >
            <div className="grid grid-cols-5 items-center px-1 max-w-lg mx-auto">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.active;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all relative select-none ${
                                isActive 
                                    ? "text-emerald-600 font-black" 
                                    : "text-slate-500 hover:text-slate-800 font-semibold"
                            }`}
                        >
                            <div className={`relative flex items-center justify-center p-1 rounded-xl transition-colors ${
                                isActive ? "bg-emerald-50 text-emerald-600" : ""
                            }`}>
                                <Icon size={20} className={isActive ? "stroke-[2.5]" : "stroke-2"} />
                                {isActive && (
                                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                )}
                            </div>
                            <span className="text-[10px] tracking-tight truncate max-w-[68px] mt-0.5 leading-tight">
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
