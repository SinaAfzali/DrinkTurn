import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/ui/components";
import { ThemeToggle } from "@/ui/components/theme-toggle";
import { t } from "@/ui/locales";
import { getVerifiedUser } from "@/infrastructure/supabase/server";

export default async function OwnerLayout({ children }: Readonly<{ children: ReactNode }>) {
  if (!(await getVerifiedUser())) redirect("/login?next=%2Fdashboard");

  return (
    <div className="owner-layout">
      <header className="owner-header">
        <Link className="owner-header__brand" href="/dashboard">
          {t("app.brand")}
        </Link>
        <nav aria-label={t("owner.navigation.label")} className="owner-navigation">
          <Link href="/dashboard">{t("owner.navigation.dashboard")}</Link>
          <Link href="/setup">{t("owner.navigation.setup")}</Link>
        </nav>
        <div className="owner-header__actions">
          <ThemeToggle
            labels={{
              switchToDark: t("theme.switchToDark"),
              switchToLight: t("theme.switchToLight"),
            }}
          />
          <form action="/auth/sign-out" method="post">
            <Button type="submit" variant="ghost">
              {t("owner.navigation.signOut")}
            </Button>
          </form>
        </div>
      </header>
      <div className="owner-content">{children}</div>
    </div>
  );
}
