"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

export async function checkUserIsPremium() {
    const { userId: clerkId } = await auth();
    if (!clerkId) return false;

    try {
        const user = await db.user.findUnique({
            where: { clerkId }
        });
        if (!user) return false;

        if (user.isPremium) {
            if (!user.premiumEndsAt) return true;
            const now = new Date();
            if (new Date(user.premiumEndsAt) > now) {
                return true;
            } else {
                // Subscription expired after 30 days
                await db.user.update({
                    where: { id: user.id },
                    data: { isPremium: false }
                });
                return false;
            }
        }
    } catch (e) {
        console.error("DB premium check error", e);
    }

    return false;
}
