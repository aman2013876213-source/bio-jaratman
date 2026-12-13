"use server";

import { callAIWithFallback } from "@/lib/ai-provider";
import {
    DiagnosticParams,
    StudyPlan,
    StageTask,
    REAL_PLATFORM_LESSONS,
    buildStudyPlanLocally
} from "@/lib/constants/lessons";

/**
 * Generate a real AI-powered personalized study plan based on quiz answers
 */
export async function generatePersonalizedStudyPlan(params?: DiagnosticParams): Promise<{ success: boolean; plan?: StudyPlan; error?: string }> {
    try {
        const p = params || ({} as DiagnosticParams);
        const goalText = p.goal || "ЖРТ Биология";
        const weakTopics = Array.isArray(p.weakTopics) ? p.weakTopics : [];
        const weakText = weakTopics.length > 0 ? weakTopics.join(", ") : "жок";
        const levelText = p.level || "орто";
        const dailyMinutes = parseInt(p.dailyTime || "30") || 30;

        let aiMessage = "Сен ЖРТ Биологиядан эң жогорку натыйжага жете аласың! Күнүнө адаптивдүү сабактарды өтүп, билимиңди чыңда.";
        try {
            const aiPrompt = `
Сен BioJaratman платформасынын атайын ЖИ Тьюторусуң. Окуучунун жообуна негизделген жекече ШЫКТАНДЫРУУЧУ билдирүү жаз.

Окуучунун маалыматы:
- Максаты: ${goalText}
- Учурдагы деңгээли: ${levelText}
- Кыйын темалары: ${weakText}
- Күндөлүк убактысы: ${dailyMinutes} мүнөт

Жазуу шарттары:
1. 2-3 сүйлөм гана
2. Жекелештирилген, шыктандыруучу, спортчуга тренер сыяктуу
3. Конкреттүү максатты айт
4. Кыргызча жаз
5. Эч кандай markdown же HTML жок, жөн гана текст
`;

            const res = await callAIWithFallback({
                systemInstruction: "Сен кыргызча мотивациялык ЖИ Тьюторсуң. Кыска, шыктандыруучу текст жаз.",
                message: aiPrompt
            });
            if (res && typeof res === "string" && res.trim().length > 5) {
                aiMessage = res.trim();
            }
        } catch (aiErr) {
            console.warn("[STUDY_PLAN_AI_FALLBACK]", aiErr);
        }

        const plan = buildStudyPlanLocally(p, aiMessage);
        return { success: true, plan };
    } catch (error: any) {
        console.error("[GENERATE_PLAN]", error);
        // Even if anything fails, return built plan locally
        const fallbackPlan = buildStudyPlanLocally(params);
        return { success: true, plan: fallbackPlan };
    }
}

/**
 * Legacy: Generates an interactive learning roadmap mapping directly to real platform lessons.
 */
export async function generateInteractiveRoadmapAction(params: DiagnosticParams) {
    try {
        const prompt = `
Сен BioJaratman платформасынын ЖИ Тьюторусуң.
Окуучунун максаты: ${params.goal}
Алсыз темалары: ${params.weakTopics.join(", ")}
Шыктандыруучу 1-2 сүйлөмдүк жекелештирилген билдирүү жаз. Кыргызча.
`;

        const aiMessage = await callAIWithFallback({
            systemInstruction: "Сен кыргыз тилинде окуучуну ЖРТка баштаган ЖИ Тьюторсуң.",
            message: prompt
        });

        const stages: StageTask[] = REAL_PLATFORM_LESSONS.map((l, i) => ({
            ...l,
            status: i === 0 ? "ACTIVE" as const : "LOCKED" as const,
            interactiveType: "LESSON_QUIZ" as const
        }));

        return { success: true, stages, aiMessage };
    } catch (error: any) {
        console.error("[GENERATE_INTERACTIVE_ROADMAP]", error);
        return { success: false, error: "Окуу планын түзүүдө ката кетти." };
    }
}

export async function evaluateStageProgressAction(stageId: number, score: number, total: number) {
    try {
        const percentage = Math.round((score / total) * 100);
        let feedback = "";

        if (percentage >= 70) {
            feedback = `Куттуктайбыз! Сен ${percentage}% жыйынтык менен бул этапты ийгиликтүү аяктадың. Кийинки сабактын кулпусу ачылды! 🚀`;
        } else {
            feedback = `Жакшы аракет! Сен ${percentage}% балл алдың. Кийинки этапты ачуу үчүн сабакты кайрадан кунт коюп окуп чыгууну сунуштайбыз.`;
        }

        return { success: true, percentage, feedback, isPassed: percentage >= 70 };
    } catch (error: any) {
        return { success: false, error: "Текшерүүдө ката кетти." };
    }
}

export async function explainQuizErrorAction(
    paramsOrQuestion: string | { questionText: string; selectedOption: string; correctOption: string; topic?: string; explanation?: string },
    selectedOption?: string,
    correctOption?: string,
    topic?: string
) {
    try {
        let qText = "";
        let sOpt = "";
        let cOpt = "";
        let top = topic;

        if (typeof paramsOrQuestion === "object") {
            qText = paramsOrQuestion.questionText;
            sOpt = paramsOrQuestion.selectedOption;
            cOpt = paramsOrQuestion.correctOption;
            top = paramsOrQuestion.topic;
        } else {
            qText = paramsOrQuestion;
            sOpt = selectedOption || "";
            cOpt = correctOption || "";
        }

        const prompt = `
Сен Кыргызстандагы мыкты ЖРТ Биология тьюторусуң.
Суроо: "${qText}"
Окуучунун жообу: "${sOpt}"
Туура жооп: "${cOpt}"
${top ? `Тема: ${top}` : ""}

Эмне үчүн "${cOpt}" туура экенин 2-3 сүйлөм менен, кыргызча, жөнөкөй жана эсте калаарлык кылып түшүндүр.
`;

        const explanation = await callAIWithFallback({
            systemInstruction: "Сен кыргызча биология боюнча кыска жана так түшүндүрмө берүүчү ЖИ Тьюторсуң.",
            message: prompt
        });

        return { success: true, explanation };
    } catch (error: any) {
        return { success: false, error: "Түшүндүрмөнү алууда ката кетти." };
    }
}
