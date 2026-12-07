import {
  Button,
  Card,
  EmptyState,
  StatusMessage,
  TextField,
} from "@/ui/components";
import { ShareLink } from "@/ui/components/share-link";
import { t } from "@/ui/locales";
import { getServerEnv } from "@/config/server-env";
import { listOwnedMiniAppsForCurrentUser } from "@/infrastructure/supabase/mini-app-repository";

import { createMiniAppAction, setMiniAppPublicationAction } from "./actions";

type SetupPageProps = {
  searchParams: Promise<{
    created?: string;
    error?: string;
  }>;
};

function setupErrorMessage(error?: string) {
  switch (error) {
    case "limit":
      return t("miniApp.setup.error.limit");
    case "conflict":
      return t("miniApp.setup.error.conflict");
    case "invalid":
      return t("miniApp.setup.error.invalid");
    case "publication":
      return t("miniApp.setup.error.publication");
    case "create":
      return t("miniApp.setup.error.generic");
    default:
      return null;
  }
}

export default async function SetupPage({ searchParams }: SetupPageProps) {
  const [params, apps] = await Promise.all([
    searchParams,
    listOwnedMiniAppsForCurrentUser(),
  ]);
  const errorMessage = setupErrorMessage(params.error);
  const created =
    params.created && apps.some((app) => app.slug === params.created);
  const { APP_BASE_URL } = getServerEnv();

  return (
    <main className="setup-shell">
      <header className="setup-header">
        <h1>{t("miniApp.setup.title")}</h1>
        <p>{t("miniApp.setup.description")}</p>
      </header>

      {errorMessage ? (
        <StatusMessage tone="error">{errorMessage}</StatusMessage>
      ) : null}
      {created ? (
        <StatusMessage tone="success">
          {t("miniApp.setup.created")}
        </StatusMessage>
      ) : null}

      <Card className="setup-card">
        <form action={createMiniAppAction} className="setup-form">
          <TextField
            autoComplete="organization"
            label={t("miniApp.setup.name")}
            maxLength={120}
            name="name"
            required
            hint={t("miniApp.setup.nameHint")}
          />
          <Button type="submit">{t("miniApp.setup.create")}</Button>
        </form>
      </Card>

      <section aria-labelledby="mini-app-list-title" className="setup-apps">
        <h2 id="mini-app-list-title">{t("miniApp.setup.apps")}</h2>
        {apps.length === 0 ? (
          <EmptyState
            title={t("miniApp.setup.empty")}
            description={t("miniApp.setup.description")}
          />
        ) : (
          <ul className="setup-app-list">
            {apps.map((app) => {
              const published = app.publishedAt !== null;
              const publicUrl = new URL(
                `/${app.slug}`,
                APP_BASE_URL,
              ).toString();
              return (
                <li className="setup-app-card" key={app.id}>
                  <div className="setup-app-card__details">
                    <h3>{app.name}</h3>
                    <p className="setup-app-card__slug">/{app.slug}</p>
                    <p>
                      {published
                        ? t("miniApp.setup.published")
                        : t("miniApp.setup.unpublished")}
                    </p>
                  </div>
                  <form action={setMiniAppPublicationAction}>
                    <input name="miniAppId" type="hidden" value={app.id} />
                    <input
                      name="published"
                      type="hidden"
                      value={String(!published)}
                    />
                    <Button type="submit" variant="secondary">
                      {published
                        ? t("miniApp.setup.unpublish")
                        : t("miniApp.setup.publish")}
                    </Button>
                  </form>
                  {published ? <ShareLink url={publicUrl} /> : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
