import React from 'react';
import { redirect } from 'next/navigation';
import { currentUser } from '@clerk/nextjs/server';
import { getAdminStats } from '@/actions/admin';
import { Users, BookOpen, GraduationCap, ArrowLeft, AlertCircle, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import PromoCodeManager from './PromoCodeManager';
import { getPromoCodes } from '@/actions/admin-promo';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim() || "";

export default async function AdminDashboard(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;
    const user = await currentUser();

    const primaryEmail = user?.emailAddresses.find(
        (email) => email.id === user.primaryEmailAddressId && email.verification?.status === "verified"
    )?.emailAddress;

    // Strict Authorization check
    if (!user || primaryEmail !== ADMIN_EMAIL) {
        redirect('/'); // Kick non-admins back to the homepage
    }

    const statsResult = await getAdminStats();

    if (!statsResult.success || !statsResult.data) {
        return (
            <div className="min-h-screen bg-slate-50 p-8 flex items-center justify-center">
                <div className="bg-red-50 text-red-600 p-6 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={24} />
                    <span className="font-bold">{statsResult.error || "Белгисиз ката чыкты."}</span>
                </div>
            </div>
        );
    }

    const { totalUsers, totalCompletedLessons, users } = statsResult.data;
    
    // Fetch Promo Codes
    const codesResult = await getPromoCodes();
    const initialCodes = codesResult.success && codesResult.data ? codesResult.data : [];

    return (
        <div className="min-h-screen bg-slate-50 font-sans p-6 md:p-12 relative overflow-hidden text-slate-900">
            <div className="fixed inset-0 bg-mesh -z-10 pointer-events-none opacity-50" />

            <div className="max-w-6xl mx-auto space-y-12">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-slate-100/50 shadow-sm">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Админ Панель</h1>
                        <p className="text-slate-500 font-medium mt-1">Окуучулардын статистикасы жана маалыматтары</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link href={`/${params.locale}/admin/support`} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors shadow-sm">
                            <MessageSquare size={18} />
                            Колдоо чаттары
                        </Link>
                        <Link href={`/${params.locale}/courses`} className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors">
                            <ArrowLeft size={18} />
                            Курстарга кайтуу
                        </Link>
                    </div>
                </div>

                {/* Overall Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5 relative overflow-hidden group">
                        <div className="absolute -right-6 -top-6 w-32 h-32 bg-blue-50 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out" />
                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center relative z-10 shrink-0">
                            <Users size={32} />
                        </div>
                        <div className="relative z-10">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Жалпы Окуучулар</p>
                            <p className="text-4xl font-black text-slate-800">{totalUsers}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5 relative overflow-hidden group">
                        <div className="absolute -right-6 -top-6 w-32 h-32 bg-emerald-50 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out" />
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center relative z-10 shrink-0">
                            <BookOpen size={32} />
                        </div>
                        <div className="relative z-10">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Бүткөн Сабактар</p>
                            <p className="text-4xl font-black text-slate-800">{totalCompletedLessons}</p>
                        </div>
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-6 border-b border-slate-100">
                        <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                            <GraduationCap className="text-emerald-500" />
                            Окуучулардын Тизмеси
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Окуучу</th>
                                    <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Электрондук почтасы</th>
                                    <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Бүткөн Сабагы</th>
                                    <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Катталган убактысы</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.length > 0 ? (
                                    users.map((u) => (
                                        <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="py-4 px-6 font-bold text-slate-800">{u.name}</td>
                                            <td className="py-4 px-6 text-slate-600 font-medium">{u.email}</td>
                                            <td className="py-4 px-6">
                                                <div className="flex justify-center">
                                                    <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-lg font-bold text-sm">
                                                        {u.completedLessons}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 text-slate-500 text-sm font-medium">
                                                {new Date(u.registeredAt).toLocaleDateString("ru-RU", {
                                                    day: "numeric",
                                                    month: "long",
                                                    year: "numeric"
                                                })}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center text-slate-500 font-medium">
                                            Азырынча окуучулар жок.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Promo Code Manager */}
                <PromoCodeManager initialCodes={initialCodes} />

            </div>
        </div>
    );
}
