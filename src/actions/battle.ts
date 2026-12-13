"use server";

import { db } from "@/lib/db";
import { getRandomBattleQuestions, BattleQuestion } from "@/data/battle-questions";

function generateRoomCode(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "BIO-";
    for (let i = 0; i < 4; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

export interface PlayerAnswer {
    questionIndex: number;
    selectedOptionIndex: number;
    isCorrect: boolean;
    timeTakenMs: number;
    score: number;
}

export async function createBattleRoom({
    playerName,
    playerId,
    topic = "ALL",
    isAi = false,
    aiDifficulty = "NORMAL"
}: {
    playerName: string;
    playerId?: string | null;
    topic?: string;
    isAi?: boolean;
    aiDifficulty?: "EASY" | "NORMAL" | "HARD";
}) {
    try {
        let code = generateRoomCode();
        // Check collision
        let existing = await db.battleRoom.findUnique({ where: { code } });
        while (existing) {
            code = generateRoomCode();
            existing = await db.battleRoom.findUnique({ where: { code } });
        }

        const questions = getRandomBattleQuestions(5, topic);

        const room = await db.battleRoom.create({
            data: {
                code,
                topic,
                questions: JSON.stringify(questions),
                player1Name: playerName || "Оюнчу 1",
                player1Id: playerId || null,
                player1Score: 0,
                player1Answers: "[]",
                player1Status: "READY",
                player2Name: isAi ? "ЖИ Биолог (AI)" : null,
                player2Id: isAi ? "ai-bot" : null,
                player2Score: 0,
                player2Answers: "[]",
                player2Status: isAi ? "READY" : "WAITING",
                isAiOpponent: isAi,
                aiDifficulty: isAi ? aiDifficulty : null,
                status: isAi ? "IN_PROGRESS" : "WAITING",
            }
        });

        return { success: true, code: room.code, room };
    } catch (error: any) {
        console.error("createBattleRoom error:", error);
        return { success: false, error: error.message || "Бөлмө түзүүдө ката кетти" };
    }
}

export async function joinBattleRoom({
    code,
    playerName,
    playerId
}: {
    code: string;
    playerName: string;
    playerId?: string | null;
}) {
    try {
        const cleanCode = code.trim().toUpperCase();
        const room = await db.battleRoom.findUnique({ where: { code: cleanCode } });

        if (!room) {
            return { success: false, error: "Мындай бөлмө табылган жок. Кодду текшериңиз!" };
        }

        // If user is already Player 1
        if (room.player1Name === playerName || (playerId && room.player1Id === playerId)) {
            return { success: true, room, playerNum: 1 };
        }

        // If user is already Player 2
        if (room.player2Name === playerName || (playerId && room.player2Id === playerId)) {
            return { success: true, room, playerNum: 2 };
        }

        // If room is full
        if (room.player2Name && room.player2Status !== "WAITING") {
            return { success: false, error: "Бул бөлмө толгон же оюн башталып кеткен!" };
        }

        // Join as Player 2
        const updated = await db.battleRoom.update({
            where: { id: room.id },
            data: {
                player2Name: playerName || "Оюнчу 2",
                player2Id: playerId || null,
                player2Status: "READY",
                status: "IN_PROGRESS"
            }
        });

        return { success: true, room: updated, playerNum: 2 };
    } catch (error: any) {
        console.error("joinBattleRoom error:", error);
        return { success: false, error: error.message || "Бөлмөгө кирүүдө ката кетти" };
    }
}

export async function getBattleRoomState({ code }: { code: string }) {
    try {
        const cleanCode = code.trim().toUpperCase();
        let room = await db.battleRoom.findUnique({ where: { code: cleanCode } });
        if (!room) return { success: false, error: "Бөлмө табылган жок" };

        const questions: BattleQuestion[] = JSON.parse(room.questions || "[]");
        let player1Answers: PlayerAnswer[] = JSON.parse(room.player1Answers || "[]");
        let player2Answers: PlayerAnswer[] = JSON.parse(room.player2Answers || "[]");

        // AI opponent simulation
        if (room.isAiOpponent && room.status === "IN_PROGRESS") {
            const now = Date.now();
            const startedAt = new Date(room.createdAt).getTime();
            const elapsedSeconds = (now - startedAt) / 1000;

            // AI answers a question every ~4.5 seconds
            const targetAiAnswerCount = Math.min(5, Math.floor(elapsedSeconds / 4.5));

            if (targetAiAnswerCount > player2Answers.length) {
                const diff = room.aiDifficulty || "NORMAL";
                const accuracy = diff === "HARD" ? 0.95 : diff === "NORMAL" ? 0.8 : 0.6;

                let currentScore = room.player2Score;
                for (let i = player2Answers.length; i < targetAiAnswerCount; i++) {
                    const q = questions[i];
                    const isCorrect = Math.random() < accuracy;
                    const selectedOption = isCorrect
                        ? q.correctIndex
                        : (q.correctIndex + 1) % 4;
                    const simulatedTimeMs = 3000 + Math.floor(Math.random() * 2500);
                    const roundScore = isCorrect
                        ? 100 + Math.max(0, Math.round((15000 - simulatedTimeMs) / 100))
                        : 0;

                    currentScore += roundScore;
                    player2Answers.push({
                        questionIndex: i,
                        selectedOptionIndex: selectedOption,
                        isCorrect,
                        timeTakenMs: simulatedTimeMs,
                        score: roundScore
                    });
                }

                const aiFinished = player2Answers.length >= 5;
                const p1Finished = player1Answers.length >= 5;

                let newStatus = room.status;
                let newWinner = room.winner;

                if (aiFinished && p1Finished) {
                    newStatus = "FINISHED";
                    if (room.player1Score > currentScore) newWinner = "PLAYER1";
                    else if (currentScore > room.player1Score) newWinner = "PLAYER2";
                    else newWinner = "DRAW";
                }

                room = await db.battleRoom.update({
                    where: { id: room.id },
                    data: {
                        player2Answers: JSON.stringify(player2Answers),
                        player2Score: currentScore,
                        player2Status: aiFinished ? "FINISHED" : "PLAYING",
                        status: newStatus,
                        winner: newWinner
                    }
                });
            }
        }

        return {
            success: true,
            room: {
                ...room,
                parsedQuestions: questions,
                parsedPlayer1Answers: player1Answers,
                parsedPlayer2Answers: player2Answers
            }
        };
    } catch (error: any) {
        console.error("getBattleRoomState error:", error);
        return { success: false, error: error.message };
    }
}

export async function submitBattleAnswer({
    code,
    playerNum,
    questionIndex,
    selectedOptionIndex,
    timeTakenMs,
    userId
}: {
    code: string;
    playerNum: 1 | 2;
    questionIndex: number;
    selectedOptionIndex: number;
    timeTakenMs: number;
    userId?: string | null;
}) {
    try {
        const cleanCode = code.trim().toUpperCase();
        const room = await db.battleRoom.findUnique({ where: { code: cleanCode } });
        if (!room) return { success: false, error: "Бөлмө табылган жок" };

        const questions: BattleQuestion[] = JSON.parse(room.questions || "[]");
        const currentQ = questions[questionIndex];
        if (!currentQ) return { success: false, error: "Суроо табылган жок" };

        const isCorrect = currentQ.correctIndex === selectedOptionIndex;
        const roundScore = isCorrect
            ? 100 + Math.max(0, Math.round((15000 - Math.min(15000, timeTakenMs)) / 100))
            : 0;

        let p1Answers: PlayerAnswer[] = JSON.parse(room.player1Answers || "[]");
        let p2Answers: PlayerAnswer[] = JSON.parse(room.player2Answers || "[]");

        let p1Score = room.player1Score;
        let p2Score = room.player2Score;
        let p1Status = room.player1Status;
        let p2Status = room.player2Status;

        const newAnswer: PlayerAnswer = {
            questionIndex,
            selectedOptionIndex,
            isCorrect,
            timeTakenMs,
            score: roundScore
        };

        if (playerNum === 1) {
            // Avoid duplicate answers
            if (!p1Answers.some(a => a.questionIndex === questionIndex)) {
                p1Answers.push(newAnswer);
                p1Score += roundScore;
            }
            if (p1Answers.length >= 5) {
                p1Status = "FINISHED";
            }
        } else {
            if (!p2Answers.some(a => a.questionIndex === questionIndex)) {
                p2Answers.push(newAnswer);
                p2Score += roundScore;
            }
            if (p2Answers.length >= 5) {
                p2Status = "FINISHED";
            }
        }

        let newStatus = room.status;
        let winner = room.winner;

        // Check if both finished
        if (p1Status === "FINISHED" && p2Status === "FINISHED") {
            newStatus = "FINISHED";
            if (p1Score > p2Score) winner = "PLAYER1";
            else if (p2Score > p1Score) winner = "PLAYER2";
            else winner = "DRAW";

            // Award XP to logged-in users
            if (userId) {
                const isWinner = (playerNum === 1 && winner === "PLAYER1") || (playerNum === 2 && winner === "PLAYER2");
                const xpGain = isWinner ? 150 : winner === "DRAW" ? 75 : 30;
                try {
                    await db.user.updateMany({
                        where: { clerkId: userId },
                        data: { xp: { increment: xpGain } }
                    });
                } catch (e) {
                    console.error("XP update error:", e);
                }
            }
        }

        const updated = await db.battleRoom.update({
            where: { id: room.id },
            data: {
                player1Score: p1Score,
                player2Score: p2Score,
                player1Answers: JSON.stringify(p1Answers),
                player2Answers: JSON.stringify(p2Answers),
                player1Status: p1Status,
                player2Status: p2Status,
                status: newStatus,
                winner
            }
        });

        return {
            success: true,
            room: {
                ...updated,
                parsedQuestions: questions,
                parsedPlayer1Answers: p1Answers,
                parsedPlayer2Answers: p2Answers
            },
            roundScore,
            isCorrect
        };
    } catch (error: any) {
        console.error("submitBattleAnswer error:", error);
        return { success: false, error: error.message };
    }
}
