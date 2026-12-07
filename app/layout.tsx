import type { Metadata } from "next";
import Script from "next/script";
import { ThemeProvider } from "@/ui/theme/theme-provider";
import { themeBootstrapScript } from "@/ui/theme/theme-bootstrap";
import { t, uiDirection, uiLocale } from "@/ui/locales";
import "./globals.css";

export const metadata: Metadata = {
  title: t("app.title"),
  description: t("app.description"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      data-theme="light"
      dir={uiDirection}
      lang={uiLocale}
      suppressHydrationWarning
    >
      <body>
        <Script id="drinkturn-theme-bootstrap" strategy="beforeInteractive">
          {themeBootstrapScript}
        </Script>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
