"use server";

import { db as prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";

export async function recordUserActivity() {
    try {
        const { userId: clerkId } = await auth();
        if (!clerkId) return { success: false };

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const user = await prisma.user.findUnique({
            where: { clerkId }
        });

        if (!user) return { success: false };

        let newStreak = user.streakCount;
        const lastActive = user.lastActiveAt;

        if (lastActive) {
            const lastDate = new Date(lastActive);
            lastDate.setHours(0, 0, 0, 0);

            const diffTime = today.getTime() - lastDate.getTime();
            const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                // Consecutive day
                newStreak += 1;
            } else if (diffDays > 1) {
                // Streak broken
                newStreak = 1;
            }
            // If diffDays === 0, it's the same day, don't change streak
        } else {
            // First time activity
            newStreak = 1;
        }

        await prisma.user.update({
            where: { id: user.id },
            data: {
                streakCount: newStreak,
                lastActiveAt: new Date()
            }
        });

        return { success: true, streak: newStreak };
    } catch (error) {
        console.error("Failed to record activity:", error);
        return { success: false };
    }
}

export async function addXP(amount: number) {
    try {
        const { userId: clerkId } = await auth();
        if (!clerkId) return { success: false };

        const user = await prisma.user.findUnique({
            where: { clerkId }
        });

        if (!user) return { success: false };

        const newXP = user.xp + amount;
        // Level logic: Level = floor(sqrt(XP / 100)) + 1
        const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1;

        await prisma.user.update({
            where: { id: user.id },
            data: {
                xp: newXP,
                level: newLevel
            }
        });

        return { success: true, xp: newXP, level: newLevel, leveledUp: newLevel > user.level };
    } catch (error) {
        console.error("Failed to add XP:", error);
        return { success: false };
    }
}

export async function saveQuizResult(courseId: string, lessonId: string, category: string, score: number, total: number) {
    try {
        const { userId: clerkId } = await auth();
        if (!clerkId) return { success: false };

        const user = await prisma.user.findUnique({
            where: { clerkId }
        });

        if (!user) return { success: false };

        // Save the result
        await prisma.quizResult.create({
            data: {
                userId: user.id,
                courseId,
                lessonId,
                category,
                score,
                total
            }
        });

        // Add XP for quiz completion: 10 XP per correct answer + 50 XP bonus for perfect score
        let xpReward = score * 10;
        if (score === total && total > 0) xpReward += 50;

        await addXP(xpReward);

        return { success: true };
    } catch (error) {
        console.error("Failed to save quiz result:", error);
        return { success: false };
    }
}

export async function saveNote(courseId: string, lessonId: string, content: string) {
    try {
        const { userId: clerkId } = await auth();
        if (!clerkId) return { success: false };

        const user = await prisma.user.findUnique({
            where: { clerkId }
        });

        if (!user) return { success: false };

        await prisma.note.create({
            data: {
                userId: user.id,
                courseId,
                lessonId,
                content
            }
        });

        // Add small XP for taking notes
        await addXP(20);

        return { success: true };
    } catch (error) {
        console.error("Failed to save note:", error);
        return { success: false };
    }
}

export async function getUserNotes() {
    try {
        const { userId: clerkId } = await auth();
        if (!clerkId) return { success: false, error: "Колдонуучу табылган жок." };

        const user = await prisma.user.findUnique({
            where: { clerkId }
        });

        if (!user) return { success: false, error: "Колдонуучу табылган жок." };

        const notes = await prisma.note.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" }
        });

        return { success: true, notes: JSON.parse(JSON.stringify(notes)) };
    } catch (error) {
        console.error("Failed to get notes:", error);
        return { success: false, error: "Заметкаларды алуу мүмкүн болбоду." };
    }
}

export async function deleteNote(noteId: string) {
    try {
        const { userId: clerkId } = await auth();
        if (!clerkId) return { success: false, error: "Колдонуучу табылган жок." };

        const user = await prisma.user.findUnique({
            where: { clerkId }
        });

        if (!user) return { success: false, error: "Колдонуучу табылган жок." };

        const note = await prisma.note.findUnique({
            where: { id: noteId }
        });

        if (!note || note.userId !== user.id) {
            return { success: false, error: "Заметка табылган жок же сизге тиешелүү эмес." };
        }

        await prisma.note.delete({
            where: { id: noteId }
        });

        return { success: true };
    } catch (error) {
        console.error("Failed to delete note:", error);
        return { success: false, error: "Заметканы өчүрүү мүмкүн болбоду." };
    }
}
