import Link from "next/link";
import { Button, StatusMessage, TextField } from "@/ui/components";
import { t } from "@/ui/locales";
import { safeRedirectPath } from "@/infrastructure/supabase/auth-path";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    message?: string;
    next?: string;
  }>;
};

function loginNotice(message?: string) {
  switch (message) {
    case "check-email":
      return t("auth.login.message.checkEmail");
    case "email-confirmed":
      return t("auth.login.message.emailConfirmed");
    case "password-updated":
      return t("auth.login.message.passwordUpdated");
    default:
      return null;
  }
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = safeRedirectPath(params.next);
  const notice = loginNotice(params.message);

  return (
    <>
      <h1 className="auth-title">{t("auth.login.title")}</h1>
      <p className="auth-description">{t("auth.login.description")}</p>
      {notice ? (
        <StatusMessage className="auth-message">{notice}</StatusMessage>
      ) : null}
      {params.error ? (
        <StatusMessage className="auth-message" tone="error">
          {t("auth.login.error")}
        </StatusMessage>
      ) : null}
      <form action="/auth/sign-in" className="auth-form" method="post">
        <input name="next" type="hidden" value={nextPath} />
        <TextField
          autoComplete="email"
          label={t("auth.login.email")}
          name="email"
          required
          type="email"
        />
        <TextField
          autoComplete="current-password"
          label={t("auth.login.password")}
          name="password"
          required
          type="password"
        />
        <Button className="auth-form__submit" type="submit">
          {t("auth.login.submit")}
        </Button>
      </form>
      <nav className="auth-links">
        <Link href={`/forgot-password?next=${encodeURIComponent(nextPath)}`}>
          {t("auth.login.forgotPassword")}
        </Link>
        <Link href="/register">{t("auth.login.createAccount")}</Link>
      </nav>
    </>
  );
}
