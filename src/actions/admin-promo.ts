"use server";

import { db } from "@/lib/db";
import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim() || "";

async function isAdmin() {
    const user = await currentUser();
    const primaryEmail = user?.emailAddresses.find(
        (email) => email.id === user.primaryEmailAddressId && email.verification?.status === "verified"
    )?.emailAddress;

    return !!user && primaryEmail === ADMIN_EMAIL;
}

export async function generatePromoCode(params: {
    durationMonths: number | null;
    durationDays: number | null;
    durationHours: number | null;
    premiumEndsAt: string | Date | null;
    expiresAt: string | Date | null;
}) {
    if (!(await isAdmin())) {
        return { success: false, error: "Уруксат жок." };
    }

    try {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let code = "BIO-";
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }

        const premiumEndsAtDate = params.premiumEndsAt ? new Date(params.premiumEndsAt) : null;
        const expiresAtDate = params.expiresAt ? new Date(params.expiresAt) : null;

        await db.promoCode.create({
            data: {
                code,
                durationMonths: params.durationMonths,
                durationDays: params.durationDays,
                durationHours: params.durationHours,
                premiumEndsAt: premiumEndsAtDate,
                expiresAt: expiresAtDate,
                maxUsages: 1, // Single use by default
            }
        });

        revalidatePath("/[locale]/admin", "page");
        return { success: true, code };
    } catch (error) {
        console.error(error);
        return { success: false, error: "Промокод жаратууда ката чыкты." };
    }
}

export async function getPromoCodes() {
    if (!(await isAdmin())) {
        return { success: false, data: [] };
    }

    try {
        const codes = await db.promoCode.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return { success: true, data: codes };
    } catch (error) {
        return { success: false, error: "Коддорду алууда ката чыкты." };
    }
}
