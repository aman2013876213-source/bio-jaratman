"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { BookOpen, Trophy, Users, Lightbulb } from "lucide-react";

export default function AnimeIntro() {
    const t = useTranslations("Register");
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Only run animation on client side, once component mounts
        const runAnimation = async () => {
            // @ts-expect-error - Anime.js TS bindings lack default export definition
            const anime = (await import('animejs')).default || await import('animejs');

            // Animation timeline
            const tl = anime.timeline({
                easing: 'easeOutExpo',
                duration: 1000
            });

            // Animate title letters
            const titleElements = document.querySelectorAll('.anime-title-letter');
            if (titleElements.length > 0) {
                tl.add({
                    targets: '.anime-title-letter',
                    translateY: [20, 0],
                    translateZ: 0,
                    opacity: [0, 1],
                    easing: "easeOutExpo",
                    duration: 1400,
                    delay: anime.stagger(20)
                });
            }

            // Animate description
            tl.add({
                targets: '.anime-desc',
                translateY: [20, 0],
                opacity: [0, 1],
                duration: 1000,
                offset: '-=800'
            });

            // Animate features
            tl.add({
                targets: '.anime-feature',
                translateY: [20, 0],
                opacity: [0, 1],
                duration: 800,
                delay: anime.stagger(150),
                offset: '-=600'
            });

            // Floating animation for icons (infinite)
            anime({
                targets: '.anime-icon',
                translateY: [-5, 5],
                direction: 'alternate',
                loop: true,
                easing: 'easeInOutSine',
                duration: 2000,
                delay: anime.stagger(200)
            });
        };

        runAnimation();

    }, []);

    return (
        <div
            ref={containerRef}
            className="hidden lg:flex flex-col justify-center w-full lg:w-1/2 p-12 lg:p-20 bg-gradient-to-br from-[#E6F3EA] to-[#FDFDFC] relative overflow-hidden"
        >
            {/* Decorative background circles */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#2B834F]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#21201D]/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

            <div className="z-10 max-w-lg">
                <h1 className="text-4xl lg:text-5xl lg:leading-[1.2] font-bold text-[#21201D] mb-6 flex flex-wrap">
                    {/* Split text into letters for Anime.js staggered animation */}
                    {"Bio-Jaratman'га кошулуңуз".split('').map((char, index) => (
                        char === ' ' ?
                            <span key={index} className="anime-title-letter opacity-0">&nbsp;</span> :
                            <span key={index} className="anime-title-letter opacity-0 inline-block">{char}</span>
                    ))}
                </h1>

                <p className="anime-desc opacity-0 text-lg text-[#21201D]/80 mb-12">
                    Илимдердин сырын бирге ачабыз. Бул платформа окуучуларды Улуттук жана Эл аралык олимпиадаларга, ошондой эле ЖРТга даярдоо үчүн түзүлгөн.
                </p>

                <div className="space-y-8">
                    <div className="anime-feature opacity-0 flex items-start gap-4">
                        <div className="anime-icon w-12 h-12 rounded-xl bg-[#2B834F]/10 text-[#2B834F] flex items-center justify-center shrink-0">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg text-[#21201D]">Сапаттуу материалдар</h3>
                            <p className="text-[#21201D]/70 mt-1">Кэмпбелл (Campbell Biology) сыяктуу эң мыкты китептердин негизинде түзүлгөн сабактар.</p>
                        </div>
                    </div>

                    <div className="anime-feature opacity-0 flex items-start gap-4">
                        <div className="anime-icon w-12 h-12 rounded-xl bg-[#2B834F]/10 text-[#2B834F] flex items-center justify-center shrink-0">
                            <Trophy size={24} />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg text-[#21201D]">Олимпиадага даярдык</h3>
                            <p className="text-[#21201D]/70 mt-1">Республикалык жана эл аралык (IBO) деңгээлдеги олимпиадаларга максаттуу даярдануу.</p>
                        </div>
                    </div>

                    <div className="anime-feature opacity-0 flex items-start gap-4">
                        <div className="anime-icon w-12 h-12 rounded-xl bg-[#2B834F]/10 text-[#2B834F] flex items-center justify-center shrink-0">
                            <Users size={24} />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg text-[#21201D]">AI-насаатчы</h3>
                            <p className="text-[#21201D]/70 mt-1">Сиздин суроолоруңузга күнү-түнү жооп берген акылдуу жардамчы.</p>
                        </div>
                    </div>

                    <div className="anime-feature opacity-0 flex items-start gap-4">
                        <div className="anime-icon w-12 h-12 rounded-xl bg-[#2B834F]/10 text-[#2B834F] flex items-center justify-center shrink-0">
                            <Lightbulb size={24} />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg text-[#21201D]">Интерактивдүү тесттер</h3>
                            <p className="text-[#21201D]/70 mt-1">Билимиңизди текшерип, темаларды тереңирээк түшүнүү үчүн практика.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
