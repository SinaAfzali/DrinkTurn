import Link from "next/link";
import { Button, StatusMessage, TextField } from "@/ui/components";
import { t } from "@/ui/locales";

type RegisterPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const params = await searchParams;

  return (
    <>
      <h1 className="auth-title">{t("auth.register.title")}</h1>
      <p className="auth-description">{t("auth.register.description")}</p>
      {params.error ? (
        <StatusMessage className="auth-message" tone="error">
          {t("auth.register.error")}
        </StatusMessage>
      ) : null}
      <form action="/auth/sign-up" className="auth-form" method="post">
        <TextField
          autoComplete="email"
          label={t("auth.register.email")}
          name="email"
          required
          type="email"
        />
        <TextField
          autoComplete="new-password"
          hint={t("auth.register.passwordHint")}
          label={t("auth.register.password")}
          minLength={12}
          name="password"
          required
          type="password"
        />
        <Button className="auth-form__submit" type="submit">
          {t("auth.register.submit")}
        </Button>
      </form>
      <p className="auth-footer">
        {t("auth.register.alreadyRegistered")}{" "}
        <Link href="/login">{t("auth.register.signIn")}</Link>
      </p>
    </>
  );
}
