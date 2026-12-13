import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";

export default async function Page() {
    const isRu = await getLocale() === "ru";
    return (
        <main className="mx-auto max-w-2xl space-y-4 px-6 py-16">
            <h1 className="text-3xl font-semibold">{isRu ? "Диагностический тест" : "Диагностикалык тест"}</h1>
            <p>{isRu ? "Для практики откройте тест в учебном курсе." : "Көнүгүү үчүн курстагы тестти ачыңыз."}</p>
            <Link href="/courses" className="text-emerald-700 underline">{isRu ? "Открыть курсы" : "Курстарды ачуу"}</Link>
        </main>
    );
}
