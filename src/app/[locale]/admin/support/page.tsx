import React from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import AdminSupportConsole from "./AdminSupportConsole";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim() || "";

export default async function AdminSupportPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;
    const user = await currentUser();

    const primaryEmail = user?.emailAddresses.find(
        (email) => email.id === user.primaryEmailAddressId && email.verification?.status === "verified"
    )?.emailAddress;

    // Strict Authorization check
    if (!user || primaryEmail !== ADMIN_EMAIL) {
        redirect("/");
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans p-6 md:p-12 text-slate-900 relative overflow-hidden">
            <div className="fixed inset-0 bg-mesh -z-10 pointer-events-none opacity-50" />
            
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-slate-100/50 shadow-sm shrink-0">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight">Колдоо чаттары (Support)</h1>
                        <p className="text-slate-500 font-medium mt-1">Окуучулар менен байланыш жана AI жардамчыны башкаруу</p>
                    </div>
                    <Link href={`/${params.locale}/admin`} className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors">
                        <ArrowLeft size={18} />
                        Админ панелге кайтуу
                    </Link>
                </div>

                {/* Console */}
                <AdminSupportConsole />
            </div>
        </div>
    );
}
