import { MetadataRoute } from 'next';
import { coursesData } from './[locale]/courses/coursesData';

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://bio-jaratman.vercel.app';
    const locales = ['kg', 'ru'];
    
    // Статикалык барактар
    const staticPages = ['', '/about', '/courses', '/quiz', '/dictionary'];
    
    const sitemapEntries: MetadataRoute.Sitemap = [];

    // Статикалык барактарды кошуу
    locales.forEach((locale) => {
        staticPages.forEach((page) => {
            sitemapEntries.push({
                url: `${baseUrl}/${locale}${page}`,
                lastModified: new Date(),
                changeFrequency: page === '' ? 'daily' : 'weekly',
                priority: page === '' ? 1 : 0.8,
            });
        });
    });

    // Курстардын барактарын кошуу
    Object.keys(coursesData).forEach((courseId) => {
        locales.forEach((locale) => {
            sitemapEntries.push({
                url: `${baseUrl}/${locale}/courses/${courseId}`,
                lastModified: new Date(),
                changeFrequency: 'weekly',
                priority: 0.7,
            });
        });
    });

    return sitemapEntries;
}
