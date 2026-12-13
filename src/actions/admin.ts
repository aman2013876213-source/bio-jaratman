"use server";

import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim() || "";

export async function getAdminStats() {
    try {
        const user = await currentUser();

        // Security Check
        const primaryEmail = user?.emailAddresses.find(
            (email) => email.id === user.primaryEmailAddressId && email.verification?.status === "verified"
        )?.emailAddress;

        if (!user || primaryEmail !== ADMIN_EMAIL) {
            return {
                success: false,
                error: "Уруксат жок. Бул бөлүмгө админ гана кире алат."
            };
        }

        // Fetch Stats
        const totalUsers = await db.user.count();

        // Fetch users with their lesson and course completions
        const usersData = await db.user.findMany({
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                createdAt: true,
                _count: {
                    select: {
                        lessonProgress: {
                            where: { isCompleted: true }
                        },
                        courseProgress: {
                            where: { isCompleted: true }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        // Map data to a cleaner format for the frontend
        const formattedUsers = usersData.map(u => ({
            id: u.id,
            email: u.email || "Почтасы белгисиз",
            name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Белгисиз колдонуучу',
            registeredAt: u.createdAt,
            completedLessons: u._count.lessonProgress,
            completedCourses: u._count.courseProgress
        }));

        // Calculate some aggregate stats
        const totalCompletedLessons = formattedUsers.reduce((sum, u) => sum + u.completedLessons, 0);

        return {
            success: true,
            data: {
                totalUsers,
                totalCompletedLessons,
                users: formattedUsers
            }
        };

    } catch (error) {
        console.error("Admin Stats Error (Database likely paused):", error);
        return {
            success: true,
            data: {
                totalUsers: 0,
                totalCompletedLessons: 0,
                users: [{
                    id: "database_offline",
                    email: "База уктап жатат",
                    name: "Supabase Paused",
                    registeredAt: new Date(),
                    completedLessons: 0,
                    completedCourses: 0
                }]
            }
        };
    }
}
