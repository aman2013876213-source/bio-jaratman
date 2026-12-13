"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

/**
 * Gets the completion status of a specific lesson for the current user
 */
export async function getLessonProgress(courseId: string, lessonId: string) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return false;
        }

        const user = await db.user.findUnique({
            where: { clerkId: userId }
        });

        if (!user) return false;

        const progress = await db.lessonProgress.findUnique({
            where: {
                userId_courseId_lessonId: {
                    userId: user.id,
                    courseId,
                    lessonId,
                }
            }
        });

        return progress?.isCompleted || false;
    } catch (error) {
        console.error("[GET_LESSON_PROGRESS]", error);
        return false;
    }
}

/**
 * Marks a lesson as completed or uncompleted for the current user
 */
export async function toggleLessonComplete(courseId: string, lessonId: string, isCompleted: boolean) {
    try {
        const { userId } = await auth();

        if (!userId) {
            console.error("[TOGGLE] No userId found from Clerk auth()");
            throw new Error("Unauthorized");
        }

        console.log(`[TOGGLE_LESSON_COMPLETE] Starting for clerkId: ${userId}, courseId: ${courseId}, lessonId: ${lessonId}, isCompleted: ${isCompleted}`);

        const clerkUser = await currentUser();
        const primaryEmail = clerkUser?.emailAddresses.find(
            (email) => email.id === clerkUser.primaryEmailAddressId
        )?.emailAddress;

        // Ensure the User exists in our DB (syncing from Clerk if necessary)
        const user = await db.user.upsert({
            where: { clerkId: userId },
            update: {
                email: primaryEmail,
                firstName: clerkUser?.firstName || null,
                lastName: clerkUser?.lastName || null,
            },
            create: {
                clerkId: userId,
                email: primaryEmail,
                firstName: clerkUser?.firstName || null,
                lastName: clerkUser?.lastName || null,
                imageUrl: clerkUser?.imageUrl || null,
            }
        });

        console.log(`[TOGGLE_LESSON_COMPLETE] Upserted user in DB. Prisma User ID: ${user.id}`);

        if (isCompleted) {
            const existingProgress = await db.lessonProgress.findUnique({
                where: {
                    userId_courseId_lessonId: {
                        userId: user.id,
                        courseId,
                        lessonId,
                    }
                }
            });

            if (!existingProgress || !existingProgress.isCompleted) {
                // Shift to Kyrgyzstan local time (UTC+6) to find the correct local date
                const now = new Date();
                const kgOffset = 6 * 60 * 60 * 1000;
                const kgTodayStart = new Date(now.getTime() + kgOffset);
                kgTodayStart.setUTCHours(0, 0, 0, 0);
                const todayStart = new Date(kgTodayStart.getTime() - kgOffset);

                const completedTodayCount = await db.lessonProgress.count({
                    where: {
                        userId: user.id,
                        isCompleted: true,
                        updatedAt: { gte: todayStart }
                    }
                });

                if (completedTodayCount >= 3) {
                    return { success: false, error: "LIMIT_REACHED" };
                }
            }
        }

        const lessonProgress = await db.lessonProgress.upsert({
            where: {
                userId_courseId_lessonId: {
                    userId: user.id,
                    courseId,
                    lessonId,
                }
            },
            update: {
                isCompleted
            },
            create: {
                userId: user.id,
                courseId,
                lessonId,
                isCompleted
            }
        });

        console.log(`[TOGGLE_LESSON_COMPLETE] Successfully upserted lessonProgress! returned:`, lessonProgress);

        revalidatePath(`/courses/${courseId}/${lessonId}`);
        revalidatePath(`/courses/${courseId}`);
        return { success: true, data: lessonProgress };
    } catch (error: any) {
        console.error("[TOGGLE_LESSON_COMPLETE]", error);
        return { success: false, error: "INTERNAL_ERROR" };
    }
}

/**
 * Gets all completed lesson IDs for a specific course for the current user
 */
export async function getCompletedLessons(courseId: string) {
    try {
        const { unstable_noStore: noStore } = await import('next/cache');
        noStore(); // Prevent Next.js from aggressively caching this action's response

        const { userId } = await auth();

        if (!userId) {
            return [];
        }

        const user = await db.user.findUnique({
            where: { clerkId: userId }
        });

        if (!user) return [];

        const completedLessons = await db.lessonProgress.findMany({
            where: {
                userId: user.id,
                courseId,
                isCompleted: true,
            },
            select: {
                lessonId: true
            }
        });

        return completedLessons.map(p => p.lessonId);
    } catch (error) {
        console.error("[GET_COMPLETED_LESSONS]", error);
        return [];
    }
}

/**
 * Gets the overall completion status of a specific course for the current user
 */
export async function getCourseProgress(courseId: string) {
    try {
        const { unstable_noStore: noStore } = await import('next/cache');
        noStore();

        const { userId } = await auth();
        if (!userId) return false;

        const user = await db.user.findUnique({
            where: { clerkId: userId }
        });
        if (!user) return false;

        const progress = await db.courseProgress.findUnique({
            where: {
                userId_courseId: {
                    userId: user.id,
                    courseId,
                }
            }
        });

        return progress?.isCompleted || false;
    } catch (error) {
        console.error("[GET_COURSE_PROGRESS]", error);
        return false;
    }
}

/**
 * Marks a course as fully completed after passing the final exam
 */
export async function markCourseComplete(courseId: string) {
    try {
        const { userId } = await auth();

        if (!userId) {
            throw new Error("Unauthorized");
        }

        const clerkUser = await currentUser();
        const primaryEmail = clerkUser?.emailAddresses.find(
            (email) => email.id === clerkUser.primaryEmailAddressId
        )?.emailAddress;

        const user = await db.user.upsert({
            where: { clerkId: userId },
            update: {
                email: primaryEmail,
                firstName: clerkUser?.firstName || null,
                lastName: clerkUser?.lastName || null,
            },
            create: {
                clerkId: userId,
                email: primaryEmail,
                firstName: clerkUser?.firstName || null,
                lastName: clerkUser?.lastName || null,
                imageUrl: clerkUser?.imageUrl || null,
            }
        });

        const courseProgress = await db.courseProgress.upsert({
            where: {
                userId_courseId: {
                    userId: user.id,
                    courseId,
                }
            },
            update: {
                isCompleted: true,
                progress: 100
            },
            create: {
                userId: user.id,
                courseId,
                isCompleted: true,
                progress: 100
            }
        });

        revalidatePath(`/courses/${courseId}`);
        revalidatePath(`/dashboard`);
        return courseProgress;
    } catch (error) {
        console.error("[MARK_COURSE_COMPLETE]", error);
        throw new Error("Internal Error");
    }
}

/**
 * Gets whether the user is premium
 */
export async function getUserPremiumStatus() {
    try {
        const { unstable_noStore: noStore } = await import('next/cache');
        noStore();

        const { userId } = await auth();
        console.log(`[GET_USER_PREMIUM_STATUS] Checking for userId: ${userId}`);
        
        if (!userId) return false;

        const user = await db.user.findUnique({
            where: { clerkId: userId }
        });
        
        const isPremium = !!user?.isPremium;
        console.log(`[GET_USER_PREMIUM_STATUS] Result for ${userId}: ${isPremium}`);
        
        // Safety check: if premium has expired, reset it
        if (isPremium && user?.premiumEndsAt && user.premiumEndsAt < new Date()) {
            console.log(`[GET_USER_PREMIUM_STATUS] Premium expired for ${userId}. Resetting...`);
            await db.user.update({
                where: { id: user.id },
                data: { isPremium: false }
            });
            // Update Clerk metadata as well
            try {
                const { clerkClient } = await import("@clerk/nextjs/server");
                const client = await clerkClient();
                await client.users.updateUserMetadata(userId, {
                    publicMetadata: {
                        isPremium: false
                    }
                });
            } catch (clerkErr) {
                console.error("Failed to reset premium state in Clerk:", clerkErr);
            }
            return false;
        }

        return isPremium;
    } catch (error) {
        console.error("[GET_PREMIUM_STATUS] Error:", error);
        return false;
    }
}
