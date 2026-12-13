import "server-only";
import { GoogleGenerativeAI } from "@google/generative-ai";

type FallbackParams = {
    systemInstruction: string;
    message: string;
    history?: { role: "user" | "model"; parts: ({ text: string } | { inlineData: { data: string; mimeType: string } })[] }[];
    imageData?: { data: string; mimeType: string };
    locale?: string;
};

/**
 * Universal fallback function that tries Gemini (Primary) -> Groq -> NVIDIA -> OpenRouter
 */
export async function callAIWithFallback({ systemInstruction, message, history, imageData, locale }: FallbackParams): Promise<string> {
    let errorLog: string[] = [];

    // 1. Google Gemini (Primary - High Speed, Multimodal Vision, Superior Kyrgyz)
    try {
        const rawKey = process.env.GEMINI_API_KEY || "";
        const apiKey = rawKey.trim().replace(/^["']|["']$/g, '').replace(/\\r|\\n|\r|\n/g, '');
        if (apiKey) {
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash", systemInstruction });
            
            const msgParts: any[] = [message];
            if (imageData) {
                msgParts.push({ inlineData: imageData });
            }

            if (history) {
                const chat = model.startChat({ history });
                const result = await Promise.race([
                    chat.sendMessage(msgParts),
                    new Promise((_, reject) => setTimeout(() => reject(new Error("Gemini timeout 9s")), 9000))
                ]) as any;
                const txt = await result.response.text();
                if (txt && txt.trim()) return txt.trim();
            } else {
                const result = await Promise.race([
                    model.generateContent(msgParts),
                    new Promise((_, reject) => setTimeout(() => reject(new Error("Gemini timeout 9s")), 9000))
                ]) as any;
                const txt = await result.response.text();
                if (txt && txt.trim()) return txt.trim();
            }
        } else {
            errorLog.push("Gemini API Key missing");
        }
    } catch (err: any) {
        errorLog.push(`Gemini: ${err.message}`);
        console.warn("[GEMINI_TRY_NOTICE]", err.message);
    }

    // OpenAI Compatible Message Formatter for Groq / NVIDIA / OpenRouter
    const formatMessages = () => {
        let msgs: any[] = [{ role: "system", content: systemInstruction }];
        if (history) {
            history.forEach(h => {
                const textPart = h.parts.find(p => 'text' in p) as any;
                if (textPart && textPart.text) {
                    msgs.push({ role: h.role === "model" ? "assistant" : "user", content: textPart.text });
                }
            });
        }
        
        if (imageData) {
            msgs.push({
                role: "user",
                content: [
                    { type: "text", text: message },
                    { type: "image_url", image_url: { url: `data:${imageData.mimeType};base64,${imageData.data}` } }
                ]
            });
        } else {
            msgs.push({ role: "user", content: message });
        }
        return msgs;
    };

    // 2. Groq (Secondary - Ultra Low Latency)
    if (!imageData) {
        try {
            const groqKey = process.env.GROQ_API_KEY?.trim();
            if (groqKey) {
                const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${groqKey}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        model: "llama-3.3-70b-versatile", 
                        messages: formatMessages(),
                        temperature: 0.2,
                        max_tokens: 1024
                    }),
                    signal: AbortSignal.timeout(6000)
                });
                
                if (response.ok) {
                    const data = await response.json();
                    const text = data.choices[0]?.message?.content;
                    if (text && text.trim()) return text.trim();
                } else {
                    const errText = await response.text();
                    errorLog.push(`Groq: ${errText}`);
                }
            }
        } catch (err: any) {
            errorLog.push(`Groq Exception: ${err.message}`);
        }
    }

    // 3. NVIDIA NIM API (Tertiary - with timeout to prevent hanging)
    const nvidiaKey = process.env.NVIDIA_API_KEY?.trim();
    if (nvidiaKey && !imageData) {
        try {
            const langPrompt = locale === "ru" 
                ? "\nОтвечайте на чистом русском языке, без грамматических ошибок, понятно и структурированно."
                : "\nЖоопту дароо кыргыз тилинде, грамматикалык катасы жок, түшүнүктүү жазыңыз.";
            let msgs: any[] = [{ role: "system", content: systemInstruction + langPrompt }];
            if (history) {
                history.forEach(h => {
                    const textPart = h.parts.find(p => 'text' in p) as any;
                    if (textPart && textPart.text) {
                        msgs.push({ role: h.role === "model" ? "assistant" : "user", content: textPart.text });
                    }
                });
            }
            msgs.push({ role: "user", content: message });

            const nvResponse = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${nvidiaKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "meta/llama-3.3-70b-instruct",
                    messages: msgs,
                    temperature: 0.2,
                    max_tokens: 1024
                }),
                signal: AbortSignal.timeout(6000)
            });

            if (nvResponse.ok) {
                const nvData = await nvResponse.json();
                const textContent = nvData.choices[0]?.message?.content;
                if (textContent && textContent.trim()) {
                    return textContent.trim();
                }
            } else {
                const errText = await nvResponse.text();
                errorLog.push(`NVIDIA NIM: ${errText}`);
            }
        } catch (err: any) {
            errorLog.push(`NVIDIA Exception: ${err.message}`);
        }
    }

    // 4. OpenRouter (Quaternary)
    try {
        const orKey = process.env.OPENROUTER_API_KEY?.trim();
        if (orKey) {
            const msgs = formatMessages();
            const modelName = imageData ? "google/gemini-2.5-flash" : "meta-llama/llama-3.3-70b-instruct";
            
            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${orKey}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://bio-jaratman.vercel.app",
                    "X-Title": "Bio-Jaratman"
                },
                body: JSON.stringify({
                    model: modelName,
                    messages: msgs
                }),
                signal: AbortSignal.timeout(7000)
            });
            
            if (response.ok) {
                const data = await response.json();
                const text = data.choices[0]?.message?.content;
                if (text && text.trim()) return text.trim();
            } else {
                const errText = await response.text();
                errorLog.push(`OpenRouter: ${errText}`);
            }
        }
    } catch (err: any) {
        errorLog.push(`OpenRouter Exception: ${err.message}`);
    }

    throw new Error(`Бардык ЖИ моделдери жеткиликсиз. Каталар: ${errorLog.join(" | ")}`);
}
