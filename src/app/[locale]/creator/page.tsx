import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";

export default async function Page() {
    const isRu = await getLocale() === "ru";
    return (
        <main className="mx-auto max-w-2xl space-y-4 px-6 py-16">
            <h1 className="text-3xl font-semibold">{isRu ? "О Bio-Jaratman" : "Bio-Jaratman жөнүндө"}</h1>
            <p>{isRu ? "Платформа для изучения биологии на кыргызском и русском языках." : "Биологияны кыргыз жана орус тилдеринде үйрөнүү платформасы."}</p>
            <Link href="/courses" className="text-emerald-700 underline">{isRu ? "Открыть курсы" : "Курстарды ачуу"}</Link>
        </main>
    );
}
