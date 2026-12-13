"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

import { callAIWithFallback } from "@/lib/ai-provider";

export async function askBioTutor(
    message: string,
    history: { role: "user" | "model"; parts: ({ text: string } | { inlineData: { data: string; mimeType: string } })[] }[],
    context?: string,
    imageData?: { data: string; mimeType: string },
    locale?: string
) {
    try {
        const isRu = locale === "ru";
        const clerkUser = await auth();
        const clerkId = clerkUser.userId;
        if (!clerkId) {
            return { 
                success: false, 
                text: isRu 
                    ? "Ошибка: Требуется авторизация в системе." 
                    : "Ката: Системага кирүү талап кылынат (Авторизация)." 
            };
        }

        // Upsert user to ensure they exist
        const dbUser = await db.user.upsert({
            where: { clerkId },
            update: {},
            create: { clerkId }
        });

        const isPremium = dbUser.isPremium;

        // Rate Limiting Logic for Free Users
        const today = new Date().toISOString().split('T')[0];
        let usage = await db.aiUsage.findUnique({
            where: {
                userId_dateString: { userId: dbUser.id, dateString: today }
            }
        });

        if (!usage) {
            usage = await db.aiUsage.create({
                data: { userId: dbUser.id, dateString: today }
            });
        }

        if (!isPremium) {
            if (usage.textQueryCount >= 5) {
                return { 
                    success: false, 
                    limitReached: true, 
                    text: isRu
                        ? "Ваш бесплатный дневной лимит (5 вопросов) исчерпан! Перейдите на Премиум-план для безлимитного доступа к ИИ-тьютору."
                        : "Сиздин бүгүнкү 5 суроолук акысыз лимитиңиз бүттү! Био-Жардамчыны чексиз колдонуу үчүн Премиум (Акылуу) Планга өтүңүз." 
                };
            }
            if (imageData && usage.imageQueryCount >= 1) {
                return { 
                    success: false, 
                    limitReached: true, 
                    text: isRu
                        ? "Ваш бесплатный лимит загрузки фото (1 изображение) на сегодня исчерпан! Перейдите на Премиум для безлимитной загрузки."
                        : "Сиздин бүгүнкү 1 сүрөт жүктөө лимитиңиз бүттү! Сүрөттөрдү чексиз жүктөө үчүн Премиумга өтүңүз." 
                };
            }
        }

        let systemInstruction = isRu
            ? "Вы — умный ИИ-тьютор образовательной платформы BioJaratman. Ваша цель — объяснять биологию школьникам и абитуриентам, готовящимся к ОРТ и олимпиадам. Отвечайте на чистом русском языке, доброжелательно, понятно и структурированно. Если вопрос не относится к биологии, вежливо напомните, что вы помогаете только по биологии. Опирайтесь на проверенные научные данные (Campbell Biology, школьная программа)."
            : "Сиз BioJaratman платформасынын акылдуу AI Тьюторусуз. Сиздин максатыңыз - окуучуларга биологияны түшүндүрүү. Жоопторду кыргыз тилинде, жылуу жана жөнөкөй тилде бериңиз. Эгер суроо биологияга тиешеси жок болсо, адептүүлүк менен биология боюнча гана жардам бере аларыңызды айтыңыз. Campbell Biology китебине негизделген так маалыматтарды колдонуңуз.";

        if (context) {
            systemInstruction += isRu
                ? `\n\nОЧЕНЬ ВАЖНО: Ученик сейчас изучает следующую тему. Если вопрос связан с ней, опирайтесь на эту информацию:\n\n${context}`
                : `\n\nБУЛ ӨТӨ МААНИЛҮҮ: Студент азыр төмөнкү теманы окуп жатат. Эгер суроо ушул темага байланыштуу болсо, ушул маалыматка таянып жооп бериңиз:\n\n${context}`;
        }

        const text = await callAIWithFallback({
            systemInstruction,
            message,
            history,
            imageData,
            locale
        });

        // Increment usage
        await db.aiUsage.update({
            where: { id: usage.id },
            data: {
                textQueryCount: { increment: 1 },
                imageQueryCount: imageData ? { increment: 1 } : undefined
            }
        });

        return { success: true, text: text };
    } catch (error: any) {
        console.error("AI Tutor Final Error Log:", error);
        return { success: false, text: `Системалык ката: ${error.message || "Белгисиз ката"}. Сураныч, бир аздан кийин кайра аракет кылыңыз.` };
    }
}

export async function analyzeQuizErrors(
    lessonTitle: string,
    questions: any[],
    userAnswers: (number | null)[]
) {
    try {
        const clerkUser = await auth();
        const clerkId = clerkUser.userId;
        if (!clerkId) {
            return { success: false, text: "Ката: Системага кирүү талап кылынат (Авторизация)." };
        }

        const systemInstruction = "Сиз BioJaratman платформасынын эксперт биологусуз. Студенттин тест жыйынтыгын талдап, анын каталарын кыргыз тилинде жылуу, дем берүүчү жана түшүнүктүү тилде түшүндүрүп беришиңиз керек. Ар бир ката боюнча тереңирээк 'разбор' бериңиз. МУКТАЖ: Жоопто эч кандай Markdown символдорун (мисалы, **, ###, ---, *, _, ж.б.) такыр колдонбоңуз. Темаларды баш тамга менен баштап, жөнөкөй абзацтар жана жаңы саптар менен гана кооз форматтаңыз.";

        let prompt = `Студент "${lessonTitle}" темасы боюнча тест тапшырды. Төмөндө анын каталары:\n\n`;

        questions.forEach((q, i) => {
            const userAnswerIndex = userAnswers[i];
            if (userAnswerIndex !== q.answer) {
                prompt += `Суроо: ${q.question}\n`;
                prompt += `Студенттин жообу: ${userAnswerIndex !== null ? q.options[userAnswerIndex] : "Жооп берилген жок"}\n`;
                prompt += `Туура жооп: ${q.options[q.answer]}\n`;
                prompt += `Сураныч, бул жерде студент эмнени туура эмес түшүнгөнүн жана туура жооптун себебин түшүндүрүп бер.\n\n`;
            }
        });

        let text = "";
        try {
            text = await callAIWithFallback({
                systemInstruction,
                message: prompt,
                locale: "kg"
            });
        } catch (aiErr) {
            console.warn("[QUIZ_ANALYSIS_FALLBACK]", aiErr);
            text = "Сиздин тест боюнча каталарды талдоо:\n\n";
            questions.forEach((q, i) => {
                const userAnswerIndex = userAnswers[i];
                if (userAnswerIndex !== q.answer) {
                    text += `Суроо: ${q.question}\n`;
                    text += `Сиз тандаган жооп: ${userAnswerIndex !== null ? q.options[userAnswerIndex] : "Жооп берилген жок"}\n`;
                    text += `Туура жооп: ${q.options[q.answer]}\n`;
                    text += `Түшүндүрмө: ЖРТ биология программасы боюнча ${q.options[q.answer]} туура болуп саналат. Бул сабакта берилген негизги мыйзам ченемдүүлүктөрдү кайталап чыгууну сунуштайбыз.\n\n`;
                }
            });
            text += "Кайра тапшырып, каталарыңызды бекемдеп көрүңүз!";
        }

        return { success: true, text: text };
    } catch (error: any) {
        console.error("AI Quiz Analysis Error:", error);
        return { success: false, text: error.message || "AI талдоо учурунда ката кетти." };
    }
}

export async function explainImageAction(
    imageUrl: string,
    imageAlt: string,
    lessonTitle: string,
    courseTitle: string,
    locale: string
) {
    try {
        const clerkUser = await auth();
        const clerkId = clerkUser.userId;
        if (!clerkId) {
            return { success: false, text: locale === "ru" ? "Ошибка: Требуется авторизация." : "Ката: Системага кирүү талап кылынат (Авторизация)." };
        }

        let systemInstruction = "";
        let prompt = "";

        if (locale === "ru") {
            systemInstruction = "Вы эксперт-биолог платформы BioJaratman. Ваша задача — подробно, доступно и с научной точки зрения объяснить изображение (диаграмму, график, таблицу или схему) из урока биологии на русском языке. Ответ должен быть структурированным, ясным и мотивирующим к учебе.";
            prompt = `Тема урока: "${lessonTitle}" (Курс: "${courseTitle}").\nОписание картинки (Alt text): "${imageAlt}".\nСсылка на картинку (URL): "${imageUrl}".\n\nПожалуйста, подробно объясни, что изображено на этой картинке, какова роль описываемого биологического процесса или структуры, и как это связано с темой урока. Если это график или схема с кривыми, объясни значение каждого элемента.`;
        } else {
            systemInstruction = "Сиз BioJaratman платформасынын эксперт биологусуз. Сиздин максатыңыз — биология сабагындагы сүрөттү (диаграмма, график, таблица же схеманы) кыргыз тилинде өтө деталдуу, жөнөкөй жана илимий негизде түшүндүрүп берүү. Жоопту кооз, түшүнүктүү жана мотивация бергендей кылып түзүңүз.";
            prompt = `Сабактын темасы: "${lessonTitle}" (Курс: "${courseTitle}").\nСүрөттүн сүрөттөлүшү (Alt): "${imageAlt}".\nСүрөттүн шилтемеси (URL): "${imageUrl}".\n\nСураныч, бул сүрөттө эмне көрсөтүлгөнүн, андагы биологиялык процесстин же структуранын маанисин жана анын сабактын темасы менен кандай байланышы бар экенин кеңири түшүндүрүп бер. Эгерде бул график же схема болсо, андагы элементтердин маанисин чечмеле.`;
        }

        let text = "";
        try {
            text = await callAIWithFallback({
                systemInstruction,
                message: prompt,
                locale
            });
        } catch (aiErr) {
            console.warn("[IMAGE_EXPLAIN_FALLBACK]", aiErr);
            if (locale === "ru") {
                text = `Иллюстрация к теме: "${lessonTitle}"\n\nНа данном изображении наглядно представлен ключевой биологический процесс или структура ("${imageAlt || lessonTitle}").\n\nВажные детали для ОРТ:\n1. Обратите внимание на взаимосвязь между молекулами и структурами на схеме.\n2. В биологии структура определяет функцию: каждый элемент имеет строго определённую роль в жизнедеятельности клетки и организма.\n3. Данный процесс часто встречается в экзаменационных тестах. Рекомендуем внимательно запомнить обозначения на диаграмме.`;
            } else {
                text = `"${lessonTitle}" сабагына карата сүрөттөлүш:\n\nБул сүрөттө биологиянын маанилүү түзүлүшү же процесси ("${imageAlt || lessonTitle}") көрсөтүлгөн.\n\nЖРТ үчүн эң маанилүү эрежелер:\n1. Схемадагы түзүлүштөрдүн өз ара байланышына жана багыттарына көңүл буруңуз.\n2. Биологияда форма жана түзүлүш аткарган кызматын аныктайт: ар бир органоид же молекула өзүнчө маанилүү биологиялык ролду ойнойт.\n3. Бул тема ЖРТ предметтик тестинде көп кездешет. Схемадагы белгилерди эсиңизге сактап алыңыз.`;
            }
        }

        return { success: true, text: text };
    } catch (error: any) {
        console.error("AI Image Explanation Action Error:", error);
        return { success: false, text: error.message || (locale === "ru" ? "Ошибка при анализе изображения." : "Сүрөттү талдоо учурунда ката кетти.") };
    }
}
