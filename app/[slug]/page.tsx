import { notFound } from "next/navigation";
import { Card } from "@/ui/components";
import { t } from "@/ui/locales";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import type { Json } from "@/infrastructure/supabase/database.types";

export const dynamic = "force-dynamic";

type JsonRecord = { [key: string]: Json | undefined };
type Assignment = { date: string; assignee: string | null; status: string };
type PublicView = {
  name: string;
  cycleSequence: number | null;
  schedule: Assignment[];
};

function record(value: Json | undefined): JsonRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value
    : null;
}

function stringValue(value: Json | undefined): string | null {
  return typeof value === "string" ? value : null;
}

function readPublicView(value: Json): PublicView | null {
  const root = record(value);
  const app = record(root?.app);
  const cycle = record(root?.cycle);
  const name = stringValue(app?.name);
  const sequence = cycle?.sequence;
  if (!name || typeof sequence !== "number") return null;

  const schedule = Array.isArray(root?.schedule)
    ? root.schedule.flatMap((item): Assignment[] => {
        const row = record(item);
        const date = stringValue(row?.date);
        const status = stringValue(row?.status);
        const assignee = row?.assignee;
        if (
          !date ||
          !status ||
          (assignee !== null && typeof assignee !== "string")
        ) {
          return [];
        }
        return [{ date, status, assignee }];
      })
    : [];

  return { name, cycleSequence: sequence, schedule };
}

export default async function PublicMiniAppPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc(
    "get_public_mini_app_current_by_slug",
    { p_slug: slug },
  );
  if (error)
    throw new Error("Unable to load the public mini-app.", { cause: error });

  let view: PublicView | null = data ? readPublicView(data) : null;
  if (!data) {
    const { data: shell, error: shellError } = await supabase.rpc(
      "get_public_mini_app_shell_by_slug",
      { p_slug: slug },
    );
    if (shellError)
      throw new Error("Unable to load the public mini-app.", {
        cause: shellError,
      });
    const shellRecord = record(shell ?? undefined);
    const app = record(shellRecord?.app);
    const name = stringValue(app?.name);
    if (!name || shellRecord?.has_active_cycle !== false) notFound();
    view = { name, cycleSequence: null, schedule: [] };
  }
  if (!view) notFound();

  return (
    <main className="public-app-shell">
      <Card className="public-app-card">
        <header>
          <p className="home-shell__brand">{t("app.brand")}</p>
          <h1>{view.name}</h1>
          {view.cycleSequence === null ? (
            <p>{t("miniApp.public.waitingCycle")}</p>
          ) : (
            <p>{t("miniApp.public.cycle", { sequence: view.cycleSequence })}</p>
          )}
        </header>
        <section
          aria-labelledby="public-schedule-title"
          className="public-schedule"
        >
          <h2 id="public-schedule-title">{t("miniApp.public.schedule")}</h2>
          {view.schedule.length === 0 ? (
            <p>{t("miniApp.public.emptySchedule")}</p>
          ) : (
            <ol>
              {view.schedule.map((assignment) => (
                <li key={`${assignment.date}-${assignment.status}`}>
                  {t("miniApp.public.assignment", {
                    date: assignment.date,
                    assignee: assignment.assignee ?? "—",
                    status: assignment.status,
                  })}
                </li>
              ))}
            </ol>
          )}
        </section>
      </Card>
    </main>
  );
}
