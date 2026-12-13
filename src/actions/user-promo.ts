"use server";

import { db } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function activatePromoCode(codeStr: string) {
    const { userId: clerkId } = await auth();
    if (!clerkId) return { success: false, error: "Системага кириңиз." };

    try {
        const user = await db.user.upsert({
            where: { clerkId },
            update: {},
            create: { clerkId }
        });

        if (user.isPremium) {
            return { success: false, error: "Сизде ансыз деле Премиум бар." };
        }

        const promo = await db.promoCode.findUnique({ where: { code: codeStr } });
        if (!promo) {
            return { success: false, error: "Бул промокод туура эмес же табылган жок." };
        }

        if (!promo.isActive || promo.currentUsages >= promo.maxUsages) {
            return { success: false, error: "Бул промокод колдонулуп бүткөн же жараксыз." };
        }

        if (promo.expiresAt && new Date() > new Date(promo.expiresAt)) {
            return { success: false, error: "Бул промокоддун жарактуулук мөөнөтү бүткөн." };
        }

        // Calculate expiration if duration is set
        let premiumEndsAt = null;
        if (promo.premiumEndsAt) {
            premiumEndsAt = promo.premiumEndsAt;
        } else if (promo.durationMonths) {
            const date = new Date();
            date.setMonth(date.getMonth() + promo.durationMonths);
            premiumEndsAt = date;
        } else if (promo.durationDays) {
            const date = new Date();
            date.setDate(date.getDate() + promo.durationDays);
            premiumEndsAt = date;
        } else if (promo.durationHours) {
            const date = new Date();
            date.setHours(date.getHours() + promo.durationHours);
            premiumEndsAt = date;
        }

        // Transaction to apply
        await db.$transaction([
            db.user.update({
                where: { id: user.id },
                data: { isPremium: true, premiumEndsAt }
            }),
            db.promoCode.update({
                where: { id: promo.id },
                data: { currentUsages: { increment: 1 } }
            })
        ]);

        // Sync to Clerk publicMetadata
        try {
            const { clerkClient } = await import("@clerk/nextjs/server");
            const client = await clerkClient();
            await client.users.updateUserMetadata(clerkId, {
                publicMetadata: {
                    isPremium: true
                }
            });
        } catch (clerkErr) {
            console.error("Failed to sync premium state to Clerk:", clerkErr);
        }

        revalidatePath("/", "layout");
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: "Активдештирүүдө ката чыкты." };
    }
}
