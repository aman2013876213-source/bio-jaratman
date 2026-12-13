import { coursesDataKg } from "./coursesData.kg";
import { coursesDataRu } from "./coursesData.ru";

export const getCoursesData = (locale: string) => {
    return locale === 'ru' ? coursesDataRu : coursesDataKg;
};

// Fallback for statically imported places where locale isn't passed (legacy support)
export const coursesData = coursesDataKg;
