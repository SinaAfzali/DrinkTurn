import Link from "next/link";
import { Card } from "@/ui/components";
import { ThemeToggle } from "@/ui/components/theme-toggle";
import { t } from "@/ui/locales";

export default function Home() {
  return (
    <main className="home-shell">
      <header className="home-shell__header">
        <p className="home-shell__brand">{t("app.brand")}</p>
        <ThemeToggle
          labels={{
            switchToDark: t("theme.switchToDark"),
            switchToLight: t("theme.switchToLight"),
          }}
        />
      </header>
      <Card className="home-shell__card">
        <h1 className="home-shell__title">{t("shell.heading")}</h1>
        <p className="home-shell__description">{t("shell.description")}</p>
        <Link
          className="button button--primary home-shell__dashboard-link"
          href="/dashboard"
        >
          {t("owner.dashboard.title")}
        </Link>
      </Card>
    </main>
  );
}
