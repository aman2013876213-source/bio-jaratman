"use client";

import React from "react";
import { motion } from "framer-motion";

interface LogoProps {
    className?: string;
    iconSize?: number;
    textSize?: string;
    showText?: boolean;
    showTextOnMobile?: boolean;
    boxSize?: string;
}

export default function Logo({
    className = "",
    iconSize = 24,
    textSize = "text-base sm:text-lg md:text-xl",
    showText = true,
    showTextOnMobile = false,
    boxSize = "w-9 h-9 sm:w-10 sm:h-10"
}: LogoProps) {
    return (
        <div className={`flex items-center gap-2 sm:gap-2.5 shrink-0 ${className}`}>
            <motion.div
                whileHover={{ rotate: 5, scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`${boxSize} bg-white rounded-xl flex items-center justify-center shadow-xs border border-emerald-100/80 relative overflow-hidden shrink-0`}
            >
                <div className="flex items-center justify-center relative w-full h-full p-0.5">
                    <img
                        src="/logo.png"
                        alt="BioJaratman Logo"
                        className="w-full h-full object-contain"
                    />
                </div>
            </motion.div>
            {showText && (
                <span className={`${textSize} font-black tracking-tight text-emerald-900 truncate ${showTextOnMobile ? "inline" : "hidden sm:inline"}`}>
                    BioJaratman
                </span>
            )}
        </div>
    );
}
