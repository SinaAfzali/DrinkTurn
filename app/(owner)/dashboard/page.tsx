import Link from "next/link";
import { EmptyState } from "@/ui/components";
import { t } from "@/ui/locales";
import { listOwnedMiniAppsForCurrentUser } from "@/infrastructure/supabase/mini-app-repository";

export default async function OwnerDashboardPage() {
  const apps = await listOwnedMiniAppsForCurrentUser();

  return (
    <main className="owner-dashboard">
      <header className="owner-dashboard__header">
        <div>
          <h1>{t("owner.dashboard.title")}</h1>
          <p>{t("owner.dashboard.description")}</p>
        </div>
        {apps.length > 0 ? (
          <Link className="button button--primary" href="/setup">
            {t("owner.dashboard.create")}
          </Link>
        ) : null}
      </header>

      {apps.length === 0 ? (
        <EmptyState
          title={t("owner.dashboard.emptyTitle")}
          description={t("owner.dashboard.emptyDescription")}
          action={
            <Link className="button button--primary" href="/setup">
              {t("owner.dashboard.create")}
            </Link>
          }
        />
      ) : (
        <ul className="owner-dashboard__apps">
          {apps.map((app) => (
            <li className="owner-dashboard-app" key={app.id}>
              <div>
                <h2>{app.name}</h2>
                <p className="owner-dashboard-app__slug">/{app.slug}</p>
                <p>
                  {app.publishedAt
                    ? t("miniApp.setup.published")
                    : t("miniApp.setup.unpublished")}
                </p>
              </div>
              <div className="owner-dashboard-app__actions">
                {app.publishedAt ? (
                  <Link href={`/${app.slug}`}>
                    {t("owner.dashboard.openPublic")}
                  </Link>
                ) : null}
                <Link href="/setup">{t("owner.navigation.setup")}</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
