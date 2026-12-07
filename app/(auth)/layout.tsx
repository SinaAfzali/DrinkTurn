import type { ReactNode } from "react";
import { Card } from "@/ui/components";
import { t } from "@/ui/locales";

export default function AuthLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <main className="auth-shell">
      <Card className="auth-card">
        <p className="auth-card__brand">{t("app.brand")}</p>
        {children}
      </Card>
    </main>
  );
}
