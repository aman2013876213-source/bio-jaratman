"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Star, Medal, Award, Crown, User as UserIcon } from "lucide-react";
import { getLeaderboardData, getDashboardData } from "@/actions/dashboard";
import { useUser } from "@clerk/nextjs";

interface LeaderboardUser {
    id: string;
    name: string;
    xp: number;
    imageUrl: string | null;
    isCurrentUser: boolean;
}

export default function AchievementsPage() {
    const { user, isLoaded } = useUser();
    const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
    const [userXp, setUserXp] = useState(0);
    const [userRank, setUserRank] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!isLoaded) return;
        
        async function fetchData() {
            try {
                const [boardRes, dashRes] = await Promise.all([
                    getLeaderboardData(),
                    getDashboardData()
                ]);

                if (boardRes.success && boardRes.data) {
                    setLeaderboard(boardRes.data.leaderboard);
                    setUserRank(boardRes.data.currentUserRank);
                }

                if (dashRes.success && dashRes.data) {
                    setUserXp(dashRes.data.xp);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }
        fetchData();
    }, [isLoaded]);

    const badges = [
        { id: "first_blood", title: "Алгачкы кадамың", desc: "1 сабакты бүтүрдүң", target: 10, icon: <Medal /> },
        { id: "scholar", title: "Илимдүү окуучу", desc: "100 XP топтодуң", target: 100, icon: <Star /> },
        { id: "scientist", title: "Биолог-Окумуштуу", desc: "200 XP топтодуң", target: 200, icon: <Award /> },
        { id: "legend", title: "Тирүү Легенда", desc: "500 XP чегине жеттиң!", target: 500, icon: <Crown /> },
    ];

    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <React.Fragment>
            <header className="mb-6 sm:mb-10">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2 truncate">Жетишкендиктер 🏆</h1>
                <p className="text-sm sm:text-base text-slate-500 font-medium">Кыйын окуучулар менен атаандашып, кубокторду чогултуңуз!</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Badges */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Trophy className="text-yellow-500" /> Сиздин Кубоктор
                        </h2>
                        
                        <div className="space-y-4">
                            {badges.map((badge, idx) => {
                                const isUnlocked = userXp >= badge.target;
                                const progress = Math.min((userXp / badge.target) * 100, 100);
                                
                                return (
                                    <motion.div 
                                        key={idx}
                                        whileHover={{ scale: 1.02 }}
                                        className={`p-4 rounded-2xl border ${isUnlocked ? 'border-yellow-200 bg-yellow-50' : 'border-slate-100 bg-slate-50'} flex gap-4 transition-colors`}
                                    >
                                        <div className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center ${isUnlocked ? 'bg-yellow-400 text-white shadow-lg shadow-yellow-400/30' : 'bg-slate-200 text-slate-400'}`}>
                                            {badge.icon}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className={`font-bold ${isUnlocked ? 'text-yellow-900' : 'text-slate-600'}`}>{badge.title}</h3>
                                            <p className={`text-xs ${isUnlocked ? 'text-yellow-700' : 'text-slate-500'} mb-2`}>{badge.desc}</p>
                                            
                                            {!isUnlocked && (
                                                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                                    <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${progress}%` }} />
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right Column: Leaderboard */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                <Award className="text-emerald-500" /> Топ-50 Рейтинг
                            </h2>
                            {userRank && (
                                <div className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl font-bold text-sm">
                                    Сиздин орун: #{userRank}
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            {leaderboard.length === 0 ? (
                                <div className="text-center p-8 text-slate-500">Азырынча рейтинг бош. Биринчи болуңуз!</div>
                            ) : (
                                leaderboard.map((lUser, idx) => {
                                    const rank = idx + 1;
                                    let badgeColor = "bg-slate-100 text-slate-600";
                                    let isTop3 = false;
                                    
                                    if (rank === 1) { badgeColor = "bg-yellow-400 text-white shadow-lg shadow-yellow-400/40"; isTop3 = true; }
                                    else if (rank === 2) { badgeColor = "bg-slate-300 text-slate-700 shadow-md"; isTop3 = true; }
                                    else if (rank === 3) { badgeColor = "bg-amber-600 text-white shadow-md"; isTop3 = true; }

                                    return (
                                        <motion.div 
                                            key={lUser.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className={`p-3 sm:p-4 rounded-2xl flex items-center gap-4 transition-colors ${lUser.isCurrentUser ? 'bg-emerald-50 border border-emerald-200' : 'hover:bg-slate-50 border border-transparent'}`}
                                        >
                                            <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-sm sm:text-base shrink-0 ${badgeColor}`}>
                                                {rank}
                                            </div>
                                            
                                            <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden shrink-0 border-2 border-white shadow-sm flex items-center justify-center">
                                                {lUser.imageUrl ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img src={lUser.imageUrl} alt={lUser.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <UserIcon className="text-slate-400" size={20} />
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <h3 className={`font-bold truncate text-sm sm:text-base ${lUser.isCurrentUser ? 'text-emerald-900' : 'text-slate-900'} ${isTop3 ? 'text-lg' : ''}`}>
                                                    {lUser.name} {lUser.isCurrentUser && "(Сиз)"}
                                                </h3>
                                            </div>

                                            <div className="shrink-0 flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-full">
                                                <Star size={14} className="text-yellow-500 fill-yellow-500" />
                                                <span className="font-bold text-slate-700 text-sm">{lUser.xp}</span>
                                            </div>
                                        </motion.div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </React.Fragment>
    );
}
