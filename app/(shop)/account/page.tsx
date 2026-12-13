"use client";

import Link from "next/link";
import { useState } from "react";
import { authenticate, signOut, useAccount, type AuthError } from "@/lib/account";
import { useT, type TKey } from "@/lib/i18n";

const errorKeys: Record<AuthError, TKey> = {
  wrong: "wrongCredentials",
  taken: "emailTaken",
  invalid: "invalidSignUp",
  generic: "genericError",
};

export default function AccountPage() {
  const { t } = useT();
  const { ready, user, enabled } = useAccount();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState<AuthError | null>(null);
  const [busy, setBusy] = useState(false);

  if (!ready) return null;

  if (user) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-5 md:py-10">
        <h1 className="text-3xl font-bold tracking-tight md:text-[40px]">{user.name}</h1>
        <p className="text-sm text-muted">
          {t("signedInAs")} <span className="font-semibold text-ink">{user.email}</span>
        </p>
        <div className="flex flex-col gap-2">
          <Link href="/profile" className="btn">{t("profile")}</Link>
          <Link href="/orders" className="btn btn-ghost">{t("myOrders")}</Link>
          <button type="button" className="btn btn-ghost" onClick={() => signOut()}>{t("signOut")}</button>
        </div>
      </div>
    );
  }

  if (!enabled) return <p className="text-muted">{t("genericError")}</p>;

  const isRegister = mode === "register";

  return (
    <form
      className="mx-auto flex w-full max-w-md flex-col gap-5 md:py-10"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setBusy(true);
        setError(
          await authenticate(mode, {
            name: String(form.get("name") ?? ""),
            email: String(form.get("email")),
            password: String(form.get("password")),
          }),
        );
        setBusy(false);
      }}
    >
      <h1 className="text-3xl font-bold tracking-tight md:text-[40px]">{isRegister ? t("signUp") : t("signIn")}</h1>
      <p className="text-sm text-muted">{t("accountGuest")}</p>

      {isRegister && (
        <label className="text-[13px] text-muted">
          {t("fullName")}
          <input name="name" required maxLength={80} autoComplete="name" className="field mt-1.5 text-ink" />
        </label>
      )}
      <label className="text-[13px] text-muted">
        {t("email")}
        <input name="email" type="email" required autoComplete="email" className="field mt-1.5 text-ink" />
      </label>
      <label className="text-[13px] text-muted">
        {t("password")}
        <input
          name="password"
          type="password"
          required
          minLength={isRegister ? 8 : undefined}
          autoComplete={isRegister ? "new-password" : "current-password"}
          className="field mt-1.5 text-ink"
        />
        {isRegister && <span className="mt-1 block text-xs text-muted">{t("passwordHint")}</span>}
      </label>

      {error && <p role="alert" className="text-sm text-error">{t(errorKeys[error])}</p>}

      <button type="submit" className="btn py-4" disabled={busy}>
        {isRegister ? t("signUp") : t("signIn")}
      </button>
      <p className="text-center text-sm text-muted">
        {isRegister ? t("haveAccount") : t("noAccountYet")}{" "}
        <button
          type="button"
          className="font-medium text-primary hover:underline"
          onClick={() => {
            setMode(isRegister ? "login" : "register");
            setError(null);
          }}
        >
          {isRegister ? t("signIn") : t("signUp")}
        </button>
      </p>
    </form>
  );
}
