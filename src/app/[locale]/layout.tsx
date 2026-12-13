import type { Metadata } from "next";
import "../globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import AITutor from "@/components/AITutor";
import SplashScreen from "@/components/SplashScreen";

export const metadata: Metadata = {
  metadataBase: new URL("https://bio-jaratman.vercel.app"),
  alternates: {
    canonical: "./",
    languages: {
      "ky": "/kg",
      "kg": "/kg",
      "ru": "/ru",
      "x-default": "/kg"
    }
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BioJaratman",
  },
  title: {
    default: "BioJaratman - Кыргызстандагы №1 Биология Платформасы",
    template: "%s | BioJaratman"
  },
  description: "Кыргызча биология курстары, ЖРТ (ОРТ) жана олимпиадага даярдануу, интерактивдүү тесттер жана ЖИ тьютор.",
  keywords: [
    "биология",
    "биология кыргызча",
    "орт биология",
    "жрт биология",
    "олимпиада биология",
    "biojaratman",
    "биожаратман",
    "кыргызстан биология курсу",
    "биология тесттер"
  ],
  authors: [{ name: "BioJaratman Team" }],
  creator: "BioJaratman",
  publisher: "BioJaratman",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "kg_KG",
    url: "https://bio-jaratman.vercel.app",
    siteName: "BioJaratman",
    title: "BioJaratman - Кыргызстандагы №1 Биология Платформасы",
    description: "Кыргызча биология курстары, ЖРТ (ОРТ) даярдыгы жана интерактивдүү ЖИ тутор.",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 800,
        alt: "BioJaratman Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BioJaratman - Биология платформасы",
    description: "Кыргызча биология курстары жана ЖРТ (ОРТ) даярдыгы.",
    images: ["/logo.png"],
  },
  verification: {
    google: "gQbPF4q80YozhkIiX1h13q8lffvBXcxa2pYm08hzFyI",
  },
  icons: {
    icon: "/logo.png",
  },
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Providing all messages to the client-side
  const messages = await getMessages();

  return (
    <ClerkProvider
      appearance={{
        layout: {
          logoImageUrl: "/logo.png",
          logoPlacement: "inside",
        },
        variables: {
          colorPrimary: "#059669", // emerald-600
        }
      }}
    >
      <html lang={locale}>
        <head>
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="default" />
          <meta name="apple-mobile-web-app-title" content="BioJaratman" />
          <meta name="theme-color" content="#059669" />
          <link rel="apple-touch-icon" href="/logo.png" />
          <link rel="manifest" href="/manifest.json" />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "EducationalOrganization",
                "name": "BioJaratman",
                "url": "https://bio-jaratman.vercel.app",
                "logo": "https://bio-jaratman.vercel.app/logo.png",
                "description": "Кыргызча биология курстары, ЖРТ жана олимпиада даярдыгы",
                "inLanguage": ["ky", "ru"],
                "sameAs": []
              })
            }}
          />
        </head>
        <body className="antialiased">
          <NextIntlClientProvider messages={messages}>
            <SplashScreen />
            <AITutor />
            
            {children}
          </NextIntlClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
