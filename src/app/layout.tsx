import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { ThemeProvider } from "@/shared/providers/theme-provider";

import { ButtonStyleProvider } from "@/shared/providers/button-style-provider";
import { AppToaster } from "@/shared/providers/app-toaster";
import { QueryProvider } from "@/shared/providers/query-provider";
import { BrandProvider } from "@/shared/brand/brand-provider";
import { BrandFlagBridge } from "@/shared/brand/brand-flag-bridge";
import { BRAND_INIT_SCRIPT } from "@/shared/brand/brand-script";
import { buildThemeScript } from "@/shared/lib/theme-script";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Cedar Template",
  description: "Frontend UI template",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Cedar" },
  formatDetection: { telephone: false },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${inter.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full bg-slate-50 font-sans text-slate-900 antialiased dark:bg-[#0C1222] dark:text-slate-100">
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: buildThemeScript("class", "light", false, "theme") }}
        />
        <Script
          id="brand-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: BRAND_INIT_SCRIPT }}
        />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <BrandProvider>
            <BrandFlagBridge />
            <ButtonStyleProvider>
              <NextIntlClientProvider locale={locale} messages={messages}>
                <QueryProvider>
                  {children}
                  <AppToaster />
                </QueryProvider>
              </NextIntlClientProvider>
            </ButtonStyleProvider>
          </BrandProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
