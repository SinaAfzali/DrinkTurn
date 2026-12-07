import { Button, StatusMessage, TextField } from "@/ui/components";
import { t } from "@/ui/locales";

type UpdatePasswordPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function UpdatePasswordPage({
  searchParams,
}: UpdatePasswordPageProps) {
  const params = await searchParams;

  return (
    <>
      <h1 className="auth-title">{t("auth.update.title")}</h1>
      <p className="auth-description">{t("auth.update.description")}</p>
      {params.error ? (
        <StatusMessage className="auth-message" tone="error">
          {t("auth.update.error")}
        </StatusMessage>
      ) : null}
      <form action="/auth/update-password" className="auth-form" method="post">
        <TextField
          autoComplete="new-password"
          label={t("auth.update.password")}
          minLength={12}
          name="password"
          required
          type="password"
        />
        <TextField
          autoComplete="new-password"
          label={t("auth.update.confirmPassword")}
          minLength={12}
          name="confirmPassword"
          required
          type="password"
        />
        <Button className="auth-form__submit" type="submit">
          {t("auth.update.submit")}
        </Button>
      </form>
    </>
  );
}
