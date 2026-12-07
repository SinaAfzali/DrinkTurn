import Script from "next/script";
import { ThemeProvider } from "@/ui/theme/theme-provider";
import { themeBootstrapScript } from "@/ui/theme/theme-bootstrap";
import "./globals.css";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html data-theme="light" suppressHydrationWarning>
      <body>
        <Script id="drinkturn-theme-bootstrap" strategy="beforeInteractive">
          {themeBootstrapScript}
        </Script>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
