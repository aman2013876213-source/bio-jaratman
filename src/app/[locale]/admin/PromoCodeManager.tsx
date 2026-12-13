"use client";

import React, { useState } from 'react';
import { generatePromoCode } from '@/actions/admin-promo';
import { Key, Plus, Check, Clock, ShieldCheck, Calendar, HelpCircle, XCircle } from 'lucide-react';

type PromoCode = {
    id: string;
    code: string;
    durationMonths: number | null;
    durationDays: number | null;
    durationHours: number | null;
    premiumEndsAt: Date | string | null;
    expiresAt: Date | string | null;
    maxUsages: number;
    currentUsages: number;
    isActive: boolean;
    createdAt: Date | string;
};

export default function PromoCodeManager({ initialCodes }: { initialCodes: PromoCode[] }) {
    const [codes, setCodes] = useState<PromoCode[]>(initialCodes);
    const [loading, setLoading] = useState(false);
    const [durationType, setDurationType] = useState<"permanent" | "months" | "days" | "hours" | "date">("permanent");
    const [durationValue, setDurationValue] = useState<number | string>("");
    const [expiresAtValue, setExpiresAtValue] = useState<string>(""); // When the code itself expires

    const handleGenerate = async () => {
        setLoading(true);
        
        let durationMonths: number | null = null;
        let durationDays: number | null = null;
        let durationHours: number | null = null;
        let premiumEndsAt: string | null = null;

        if (durationType === "months") {
            durationMonths = Number(durationValue) || 1;
        } else if (durationType === "days") {
            durationDays = Number(durationValue) || 1;
        } else if (durationType === "hours") {
            durationHours = Number(durationValue) || 1;
        } else if (durationType === "date") {
            premiumEndsAt = durationValue ? new Date(durationValue).toISOString() : null;
        }

        const expiresAt = expiresAtValue ? new Date(expiresAtValue).toISOString() : null;

        const result = await generatePromoCode({
            durationMonths,
            durationDays,
            durationHours,
            premiumEndsAt,
            expiresAt
        });
        
        if (result.success && result.code) {
            const newCode: PromoCode = {
                id: Math.random().toString(),
                code: result.code,
                durationMonths,
                durationDays,
                durationHours,
                premiumEndsAt,
                expiresAt,
                maxUsages: 1,
                currentUsages: 0,
                isActive: true,
                createdAt: new Date()
            };
            setCodes([newCode, ...codes]);
            alert(`Ийгиликтүү түзүлдү: ${result.code}`);
            setDurationValue("");
            setExpiresAtValue("");
        } else {
            alert(result.error || "Ката кетти.");
        }
        setLoading(false);
    };

    const getDurationText = (c: PromoCode) => {
        if (c.premiumEndsAt) {
            return `Календарлык датага чейин: ${new Date(c.premiumEndsAt).toLocaleString("ru-RU", { dateStyle: 'short', timeStyle: 'short' })}`;
        }
        if (c.durationMonths) {
            return `${c.durationMonths} ай`;
        }
        if (c.durationDays) {
            return `${c.durationDays} күн`;
        }
        if (c.durationHours) {
            return `${c.durationHours} саат`;
        }
        return "Чексиз (Түбөлүк)";
    };

    const isCodeExpired = (expiresAt: Date | string | null) => {
        if (!expiresAt) return false;
        return new Date() > new Date(expiresAt);
    };

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mt-8">
            <div className="p-6 border-b border-slate-100 flex flex-col gap-6">
                <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                    <Key className="text-blue-500" />
                    Промокод Башкаруу
                </h2>
                
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col gap-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* 1. Select Duration Type */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-black text-slate-500 uppercase tracking-wider">Премиум Убактысы</label>
                            <select 
                                value={durationType} 
                                onChange={(e) => {
                                    setDurationType(e.target.value as any);
                                    setDurationValue("");
                                }}
                                className="bg-white border border-slate-200 text-slate-700 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3 w-full font-semibold shadow-sm focus:outline-none"
                            >
                                <option value="permanent">Чексиз (Түбөлүк)</option>
                                <option value="months">Айлар менен</option>
                                <option value="days">Күндөр менен</option>
                                <option value="hours">Сааттар менен</option>
                                <option value="date">Белгилүү бир датага чейин</option>
                            </select>
                        </div>

                        {/* 2. Set Duration Value */}
                        {durationType !== "permanent" && (
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-wider font-sans">
                                    {durationType === "date" ? "Аяктоо убактысы" : "Мөөнөтүнүн саны"}
                                </label>
                                {durationType === "date" ? (
                                    <input 
                                        type="datetime-local"
                                        value={durationValue}
                                        onChange={(e) => setDurationValue(e.target.value)}
                                        className="bg-white border border-slate-200 text-slate-700 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3 w-full font-semibold shadow-sm focus:outline-none"
                                        required
                                    />
                                ) : (
                                    <input 
                                        type="number"
                                        min="1"
                                        placeholder={`Мис. ${durationType === "months" ? "3 ай" : durationType === "days" ? "7 күн" : "12 саат"}`}
                                        value={durationValue}
                                        onChange={(e) => setDurationValue(e.target.value)}
                                        className="bg-white border border-slate-200 text-slate-700 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3 w-full font-semibold shadow-sm focus:outline-none"
                                        required
                                    />
                                )}
                            </div>
                        )}

                        {/* 3. Promo Code Expiration Limit */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                                Коддун өзүнүн мөөнөтү
                                <span className="group relative cursor-help">
                                    <HelpCircle size={14} className="text-slate-400" />
                                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-900 text-white text-[10px] font-medium p-2 rounded-lg w-48 shadow-lg z-10 leading-normal">
                                        Колдонуучу бул кодду ушул убакытка чейин гана иштете алат. Кийин жараксыз болуп калат.
                                    </span>
                                </span>
                            </label>
                            <input 
                                type="datetime-local"
                                value={expiresAtValue}
                                onChange={(e) => setExpiresAtValue(e.target.value)}
                                className="bg-white border border-slate-200 text-slate-700 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3 w-full font-semibold shadow-sm focus:outline-none"
                                placeholder="Мөөнөтсүз"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200/60">
                        <button 
                            onClick={handleGenerate}
                            disabled={loading || (durationType !== "permanent" && !durationValue)}
                            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-black py-3 px-6 rounded-xl transition-colors disabled:opacity-50 shadow-md shadow-blue-100"
                        >
                            {loading ? <Clock className="animate-spin" size={18} /> : <Plus size={18} />}
                            Код жаратуу
                        </button>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {codes.map(c => {
                        const expired = isCodeExpired(c.expiresAt);
                        const activated = c.currentUsages >= c.maxUsages;
                        return (
                            <div key={c.id} className={`border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 transition-colors ${activated ? 'bg-slate-50 opacity-75' : expired ? 'bg-red-50/30' : 'bg-slate-50/50 hover:bg-slate-50'}`}>
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-xl font-bold tracking-widest text-slate-800 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm">
                                        {c.code}
                                    </span>
                                    {activated ? (
                                        <span className="bg-slate-200 text-slate-600 text-[10px] font-black uppercase px-2 py-1 rounded-md flex items-center gap-1"><ShieldCheck size={12}/> Колдонулду</span>
                                    ) : expired ? (
                                        <span className="bg-red-100 text-red-600 text-[10px] font-black uppercase px-2 py-1 rounded-md flex items-center gap-1"><XCircle size={12}/> Мөөнөтү бүткөн</span>
                                    ) : (
                                        <span className="bg-emerald-100 text-emerald-600 text-[10px] font-black uppercase px-2 py-1 rounded-md flex items-center gap-1"><Check size={12}/> Жаңы</span>
                                    )}
                                </div>
                                <div className="text-xs text-slate-500 flex flex-col gap-1.5">
                                    <p>🎁 Премиум убактысы: <span className="font-bold text-slate-700">{getDurationText(c)}</span></p>
                                    <p>👥 Колдонулду: <span className="font-bold text-slate-700">{c.currentUsages} / {c.maxUsages}</span></p>
                                    
                                    {c.expiresAt && (
                                        <p className="flex items-center gap-1 font-sans">
                                            <Calendar size={12} className="text-slate-400" />
                                            Коддун мөөнөтү: <span className={`font-semibold ${expired ? 'text-red-500 line-through' : 'text-slate-700'}`}>{new Date(c.expiresAt).toLocaleString("ru-RU", { dateStyle: 'short', timeStyle: 'short' })}</span>
                                        </p>
                                    )}

                                    <p className="text-[10px] mt-1 pt-2 border-t border-slate-200/50 text-slate-400">Жаратылган убактысы: {new Date(c.createdAt).toLocaleString("ru-RU")}</p>
                                </div>
                            </div>
                        );
                    })}
                    {codes.length === 0 && (
                        <p className="text-slate-500 italic col-span-full">Азырынча промокоддор жаратыла элек.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
