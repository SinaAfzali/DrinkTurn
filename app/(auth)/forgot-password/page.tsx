import Link from "next/link";
import { Button, StatusMessage, TextField } from "@/ui/components";
import { t } from "@/ui/locales";

type ForgotPasswordPageProps = {
  searchParams: Promise<{ message?: string }>;
};

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const params = await searchParams;

  return (
    <>
      <h1 className="auth-title">{t("auth.forgot.title")}</h1>
      <p className="auth-description">{t("auth.forgot.description")}</p>
      {params.message === "if-account-exists" ? (
        <StatusMessage className="auth-message">
          {t("auth.forgot.message")}
        </StatusMessage>
      ) : null}
      <form action="/auth/recover" className="auth-form" method="post">
        <TextField
          autoComplete="email"
          label={t("auth.forgot.email")}
          name="email"
          required
          type="email"
        />
        <Button className="auth-form__submit" type="submit">
          {t("auth.forgot.submit")}
        </Button>
      </form>
      <p className="auth-footer">
        <Link href="/login">{t("auth.forgot.backToSignIn")}</Link>
      </p>
    </>
  );
}
