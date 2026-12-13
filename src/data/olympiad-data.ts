export interface OlympiadQuestion {
    id: number;
    questionKg: string;
    questionRu: string;
    optionsKg: string[];
    optionsRu: string[];
    correctIndex: number;
    topic: string;
    explanationKg: string;
    explanationRu: string;
    points: number;
}

export interface OlympiadTest {
    id: string;
    year: number;
    stage: "district" | "regional" | "republic";
    stageTitleKg: string;
    stageTitleRu: string;
    grade: 9 | 10 | 11;
    titleKg: string;
    titleRu: string;
    descriptionKg: string;
    descriptionRu: string;
    timeMinutes: number;
    questions: OlympiadQuestion[];
}

export const OLYMPIAD_TESTS: OlympiadTest[] = [];

export function getOlympiadTestById(id: string): OlympiadTest | undefined {
    return OLYMPIAD_TESTS.find(t => t.id === id);
}
