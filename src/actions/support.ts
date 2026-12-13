"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { callAIWithFallback } from "@/lib/ai-provider";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim() || "";

/**
 * Helper to check if current logged user is admin
 */
async function isAdmin() {
    const user = await currentUser();
    const primaryEmail = user?.emailAddresses.find(
        (email) => email.id === user.primaryEmailAddressId && email.verification?.status === "verified"
    )?.emailAddress;
    return user && primaryEmail === ADMIN_EMAIL;
}

/**
 * Gets or creates the support room for the current logged-in user
 */
export async function getOrCreateSupportRoom() {
    try {
        const { userId: clerkId } = await auth();
        if (!clerkId) {
            return { success: false, error: "Колдонуучу табылган жок." };
        }

        // Ensure user is in database
        const user = await db.user.upsert({
            where: { clerkId },
            update: {},
            create: { clerkId }
        });

        // Find or create SupportRoom
        let room = await db.supportRoom.findUnique({
            where: { userId: user.id }
        });

        if (!room) {
            room = await db.supportRoom.create({
                data: { userId: user.id }
            });
        }

        return { success: true, room };
    } catch (error) {
        console.error("[GET_OR_CREATE_SUPPORT_ROOM]", error);
        return { success: false, error: "Бөлмө түзүүдө ката чыкты." };
    }
}

/**
 * Retrieves all messages in a given support room
 */
export async function getSupportMessages(roomId: string) {
    try {
        const { userId: clerkId } = await auth();
        if (!clerkId) {
            return { success: false, error: "Авторизация талап кылынат." };
        }

        const user = await db.user.findUnique({ where: { clerkId } });
        if (!user) {
            return { success: false, error: "Колдонуучу базада табылган жок." };
        }

        const isUserAdmin = await isAdmin();
        
        // Find room to verify ownership or admin role
        const room = await db.supportRoom.findUnique({
            where: { id: roomId }
        });

        if (!room) {
            return { success: false, error: "Чат бөлмөсү табылган жок." };
        }

        if (room.userId !== user.id && !isUserAdmin) {
            return { success: false, error: "Уруксат жок." };
        }

        const messages = await db.supportMessage.findMany({
            where: { roomId },
            orderBy: { createdAt: "asc" }
        });

        return { success: true, messages };
    } catch (error) {
        console.error("[GET_SUPPORT_MESSAGES]", error);
        return { success: false, error: "Ката чыкты." };
    }
}

/**
 * Sends a message from the student (user)
 */
export async function sendUserMessage(roomId: string, content: string) {
    try {
        const { userId: clerkId } = await auth();
        if (!clerkId) {
            return { success: false, error: "Авторизация талап кылынат." };
        }

        const user = await db.user.findUnique({ where: { clerkId } });
        if (!user) {
            return { success: false, error: "Колдонуучу табылган жок." };
        }

        const room = await db.supportRoom.findUnique({
            where: { id: roomId }
        });

        if (!room || room.userId !== user.id) {
            return { success: false, error: "Уруксат жок же чат табылган жок." };
        }

        // Save User message
        const userMsg = await db.supportMessage.create({
            data: {
                roomId,
                sender: "USER",
                content: content.trim()
            }
        });

        // Update room timestamp
        await db.supportRoom.update({
            where: { id: roomId },
            data: { updatedAt: new Date() }
        });

        // Trigger AI reply if enabled
        if (room.aiEnabled) {
            try {
                // Fetch some recent history for context
                const recentMsgs = await db.supportMessage.findMany({
                    where: { roomId },
                    orderBy: { createdAt: "desc" },
                    take: 10
                });

                // Reverse for correct chronological history
                const history = recentMsgs.reverse().map(m => ({
                    role: m.sender === "USER" ? "user" as const : "model" as const,
                    parts: [{ text: m.content }]
                }));

                const aiText = await callAIWithFallback({
                    systemInstruction: `Сен BioJaratman биологиялык онлайн платформасынын акылдуу жана сылык AI жардамчысысың (Служба поддержки). 
Колдонуучунун суроолоруна биология окуу платформасы, премиум сатып алуу, чектерди жүктөө же сабактарды көрүү боюнча кыска, так жана кылдат жардам бер. 
Эгер суроого так жоопту билбесең, админ жакында байланышарын айт.
Сөзсүз түрдө кыргыз тилинде же колдонуучу кайсы тилде жазса ошол тилде (орусча жазса орусча) абдан сылык жооп жаз.`,
                    message: content.trim(),
                    history
                });

                if (aiText) {
                    await db.supportMessage.create({
                        data: {
                            roomId,
                            sender: "AI",
                            content: aiText.trim()
                        }
                    });
                    
                    await db.supportRoom.update({
                        where: { id: roomId },
                        data: { updatedAt: new Date() }
                    });
                }
            } catch (aiErr) {
                console.error("[SUPPORT_AI_REPLY_ERROR]", aiErr);
            }
        }

        revalidatePath(`/dashboard/support`);
        return { success: true };
    } catch (error) {
        console.error("[SEND_USER_MESSAGE]", error);
        return { success: false, error: "Билдирүү жөнөтүүдө ката чыкты." };
    }
}

/**
 * Gets all support rooms for admin dashboard
 */
export async function getAdminRooms() {
    try {
        const isUserAdmin = await isAdmin();
        if (!isUserAdmin) {
            return { success: false, error: "Уруксат жок. Бул бөлүмгө админ гана кире алат." };
        }

        const rooms = await db.supportRoom.findMany({
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                        imageUrl: true
                    }
                },
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1
                }
            },
            orderBy: { updatedAt: "desc" }
        });

        const formattedRooms = rooms.map(r => ({
            id: r.id,
            aiEnabled: r.aiEnabled,
            createdAt: r.createdAt,
            updatedAt: r.updatedAt,
            user: {
                name: `${r.user.firstName || ""} ${r.user.lastName || ""}`.trim() || "Окуучу",
                email: r.user.email || "Почтасы жок",
                imageUrl: r.user.imageUrl
            },
            lastMessage: r.messages[0] || null
        }));

        return { success: true, rooms: formattedRooms };
    } catch (error) {
        console.error("[GET_ADMIN_ROOMS]", error);
        return { success: false, error: "Колдоо чаттарын алууда ката чыкты." };
    }
}

/**
 * Sends a message from the admin
 */
export async function sendAdminMessage(roomId: string, content: string) {
    try {
        const isUserAdmin = await isAdmin();
        if (!isUserAdmin) {
            return { success: false, error: "Уруксат жок." };
        }

        const adminMsg = await db.supportMessage.create({
            data: {
                roomId,
                sender: "ADMIN",
                content: content.trim()
            }
        });

        // Update room timestamp
        await db.supportRoom.update({
            where: { id: roomId },
            data: { updatedAt: new Date() }
        });

        revalidatePath(`/admin/support`);
        return { success: true };
    } catch (error) {
        console.error("[SEND_ADMIN_MESSAGE]", error);
        return { success: false, error: "Билдирүү жөнөтүүдө ката чыкты." };
    }
}

/**
 * Toggles the AI assistance status for a specific chat room
 */
export async function toggleAiSupport(roomId: string, enabled: boolean) {
    try {
        const isUserAdmin = await isAdmin();
        if (!isUserAdmin) {
            return { success: false, error: "Уруксат жок." };
        }

        const updatedRoom = await db.supportRoom.update({
            where: { id: roomId },
            data: { aiEnabled: enabled }
        });

        revalidatePath(`/admin/support`);
        return { success: true, aiEnabled: updatedRoom.aiEnabled };
    } catch (error) {
        console.error("[TOGGLE_AI_SUPPORT]", error);
        return { success: false, error: "Которууда ката чыкты." };
    }
}
