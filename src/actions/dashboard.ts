"use server";

import { PrismaClient } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";
import { coursesData } from "@/app/[locale]/courses/coursesData";

const prisma = new PrismaClient();

export async function getDashboardData() {
    try {
        const { userId } = await auth();
        
        if (!userId) {
            return {
                success: false,
                error: "Колдонуучу табылган жок."
            };
        }

        // Get user from our database
        const user = await prisma.user.findUnique({
            where: { clerkId: userId },
            include: {
                lessonProgress: true,
                courseProgress: true,
                quizResults: true,
                notes: true,
            }
        });

        if (!user) {
            return {
                success: true,
                data: {
                    level: 1,
                    levelTitle: "Жаңы баштоочу",
                    xp: 0,
                    streak: 0,
                    studyTime: "0 мин",
                    activeCourses: [{
                        id: "generalBiology",
                        title: coursesData.generalBiology.title || "Жалпы Биология",
                        progress: 0,
                        total: coursesData.generalBiology.lessons.length || 0,
                        completed: 0,
                        color: "bg-blue-600"
                    }],
                    radarData: [],
                    recentNotes: [],
                    isPremium: false
                }
            };
        }

        // Check for premium expiration
        let isPremium = user.isPremium;
        if (isPremium && user.premiumEndsAt && user.premiumEndsAt < new Date()) {
            isPremium = false;
            await prisma.user.update({
                where: { id: user.id },
                data: { isPremium: false }
            });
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
        }

        // 1. Level & XP
        const totalXp = user.xp;
        const level = user.level;
        
        let levelTitle = "Баштоочу";
        if (level >= 10) levelTitle = "Биолог-Окумуштуу";
        else if (level >= 5) levelTitle = "Өнүккөн Окуучу";
        else if (level >= 2) levelTitle = "Окуучу";

        // 2. Activity Streak
        const streak = user.streakCount;
        
        // Let's assume 1 lesson = 20 mins of reading time on average
        const completedLessons = user.lessonProgress.filter(lp => lp.isCompleted);
        const studyTimeInMinutes = completedLessons.length * 20;
        const studyHours = Math.floor(studyTimeInMinutes / 60);
        const studyMinutes = studyTimeInMinutes % 60;
        const studyTimeStr = studyHours > 0 
            ? `${studyHours} саат ${studyMinutes > 0 ? `${studyMinutes} м` : ''}`
            : `${studyMinutes} мин`;

        // 3. Radar Chart Data (Calculate averages per category)
        const categories = Array.from(new Set(user.quizResults.map(r => r.category)));
        const radarData = categories.map(cat => {
            const results = user.quizResults.filter(r => r.category === cat);
            const avgScore = results.reduce((acc, r) => acc + (r.score / r.total), 0) / results.length;
            return {
                subject: cat,
                A: Math.round(avgScore * 100),
                fullMark: 100
            };
        });

        // 4. Generate Course Progress
        const allSystemCourses = Object.values(coursesData);
        
        let validCoursesCount = 0;
        let completedValidCoursesCount = 0;

        const coursesWithProgress = allSystemCourses.map(courseDef => {
            const totalLessons = courseDef.lessons.length;
            const completedInCourse = completedLessons.filter(lp => lp.courseId === courseDef.id).length;
            const courseRecord = user.courseProgress.find(cp => cp.courseId === courseDef.id);
            
            let progressPercentage = 0;
            if (totalLessons > 0) {
                 progressPercentage = Math.round((completedInCourse / totalLessons) * 100);
                 validCoursesCount++;
            }

            if (courseRecord?.isCompleted) {
                progressPercentage = 100;
            } else if (progressPercentage === 100) {
                progressPercentage = 99;
            }

            if (totalLessons > 0 && progressPercentage === 100) {
                completedValidCoursesCount++;
            }

            let color = "bg-blue-500";
            if (courseDef.id === "generalBiology") color = "bg-blue-600";
            else if (courseDef.id === "anatomy") color = "bg-emerald-600";
            else if (courseDef.id === "botany") color = "bg-lime-600";
            else if (courseDef.id === "labs") color = "bg-indigo-600";
            else if (courseDef.id === "zoology") color = "bg-amber-600";
            else if (courseDef.id === "genetics") color = "bg-purple-600";
            else if (courseDef.id === "evolution") color = "bg-orange-600";
            else if (courseDef.id === "ecology") color = "bg-cyan-600";
            else if (courseDef.id === "humanHealth") color = "bg-rose-600";
            else color = "bg-slate-500";

            return {
                id: courseDef.id,
                title: courseDef.title,
                progress: progressPercentage,
                total: totalLessons,
                completed: completedInCourse,
                color: color
            };
        });

        const isAllCompleted = validCoursesCount > 0 && completedValidCoursesCount === validCoursesCount;

        // Filter to show only started courses.
        let activeCourses = coursesWithProgress.filter(c => c.progress > 0 || c.completed > 0);
        
        if (activeCourses.length === 0) {
            const defaultCourse = coursesWithProgress.find(c => c.id === "generalBiology");
            if (defaultCourse) {
                activeCourses = [defaultCourse];
            } else if (coursesWithProgress.length > 0) {
                 activeCourses = [coursesWithProgress[0]];
            }
        }

        return {
            success: true,
            data: {
                level: level,
                levelTitle: levelTitle,
                xp: totalXp,
                streak: streak,
                studyTime: studyTimeStr || "0 мин",
                activeCourses: activeCourses,
                isAllCompleted: isAllCompleted,
                radarData: radarData,
                recentNotes: user.notes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 5),
                isPremium: isPremium
            }
        };

    } catch (error) {
        console.error("Dashboard Data Fetch Error (Database likely paused):", error);
        
        // Return graceful default state when database is unreachable
        return { 
            success: true, 
            data: {
                level: 1,
                levelTitle: "База Уктап Жатат (Supabase Paused)",
                xp: 0,
                streak: 0,
                studyTime: "0 саат",
                activeCourses: [],
                radarData: [],
                recentNotes: [],
                isAllCompleted: false,
                isPremium: false
            } 
        };
    }
}

export async function getLeaderboardData() {
    try {
        const { userId } = await auth();
        
        if (!userId) {
            return {
                success: false,
                error: "Колдонуучу табылган жок."
            };
        }

        const users = await prisma.user.findMany({
            include: {
                lessonProgress: {
                    where: { isCompleted: true }
                }
            }
        });

        // 10 XP per completed lesson
        const leaderboard = users.map(u => ({
            id: u.id,
            name: `${u.firstName || "Окуучу"} ${u.lastName || ""}`.trim() || "Жашыруун Окуучу",
            xp: u.lessonProgress.length * 10,
            imageUrl: u.imageUrl,
            isCurrentUser: u.clerkId === userId
        })).sort((a, b) => b.xp - a.xp).slice(0, 50);

        const currentUserRank = leaderboard.findIndex(u => u.isCurrentUser) + 1; 
        
        return {
            success: true,
            data: {
                leaderboard,
                currentUserRank: currentUserRank > 0 ? currentUserRank : null 
            }
        };

    } catch (error) {
        console.error("Leaderboard Fetch Error:", error);
        return { success: false, error: "Рейтингди жүктөө мүмкүн болбоду." };
    }
}
