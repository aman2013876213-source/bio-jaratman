import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

import { NextResponse } from "next/server";

const intlMiddleware = createMiddleware(routing);

const isPublicRoute = createRouteMatcher([
    '/',
    '/api/(.*)',
    '/:locale',
    '/:locale/battle(.*)',
    '/:locale/olympiad(.*)',
    '/:locale/dna-game(.*)',
    '/:locale/games(.*)',
    '/:locale/courses(.*)',
    '/:locale/quiz(.*)',
    '/:locale/roadmap(.*)',
    '/:locale/about(.*)',
    '/:locale/premium(.*)',
    '/:locale/login(.*)',
    '/:locale/register(.*)',
    '/:locale/sign-in(.*)',
    '/:locale/sign-up(.*)',
    '/battle(.*)',
    '/olympiad(.*)',
    '/dna-game(.*)',
    '/games(.*)',
    '/courses(.*)',
    '/quiz(.*)',
    '/roadmap(.*)',
    '/about(.*)',
    '/premium(.*)',
    '/login(.*)',
    '/register(.*)',
    '/sign-in(.*)',
    '/sign-up(.*)'
]);

export default clerkMiddleware(async (auth, req) => {
    if (req.nextUrl.pathname.startsWith('/api')) {
        return NextResponse.next();
    }

    if (!isPublicRoute(req)) {
        await auth.protect();
    }

    return intlMiddleware(req);
});

export const config = {
    matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
