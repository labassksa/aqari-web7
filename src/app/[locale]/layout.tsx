import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import "../globals.css";

export const metadata: Metadata = {
  title: "أقورا | سوق العقارات الأول في السعودية",
  description:
    "أقورا — منصة عقارية متكاملة للبيع والإيجار والإيجار اليومي في المملكة العربية السعودية. ابحث، تواصل، وأتمّ صفقاتك بأمان.",
  keywords: "عقارات، سعودية، بيع، إيجار، أقورا، aqora",
  openGraph: {
    title: "أقورا | سوق العقارات الأول في السعودية",
    description: "منصة عقارية متكاملة لكل أطراف السوق العقاري السعودي",
    siteName: "أقورا",
    locale: "ar_SA",
  },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "ar" | "en")) {
    notFound();
  }

  const messages = await getMessages();
  const isRtl = locale === "ar";

  return (
    <html lang={locale} dir={isRtl ? "rtl" : "ltr"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-[#222222]">
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
