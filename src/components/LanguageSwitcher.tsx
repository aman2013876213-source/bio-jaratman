"use client";

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { useTransition } from 'react';

export default function LanguageSwitcher() {
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();

    const switchLanguage = (newLocale: string) => {
        if (newLocale === locale) return;
        startTransition(() => {
            router.replace(pathname, { locale: newLocale });
        });
    };

    return (
        <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-100/90 p-0.5 rounded-full border border-slate-200/80 shrink-0">
            <Globe size={12} className="text-slate-400 ml-1.5 mr-0.5 hidden xs:inline" />
            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => switchLanguage('kg')}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-black transition-all ${
                    locale === 'kg'
                        ? 'bg-white text-emerald-700 shadow-xs'
                        : 'text-slate-500 hover:text-emerald-600'
                }`}
                disabled={isPending}
            >
                KG
            </motion.button>
            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => switchLanguage('ru')}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-black transition-all ${
                    locale === 'ru'
                        ? 'bg-white text-emerald-700 shadow-xs'
                        : 'text-slate-500 hover:text-emerald-600'
                }`}
                disabled={isPending}
            >
                RU
            </motion.button>
        </div>
    );
}
