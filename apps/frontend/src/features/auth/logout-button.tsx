"use client";

import { logout } from "@/features/auth/auth-session";
import { useLanguage } from "@/features/i18n/use-language";

export function LogoutButton() {
  const { hydrated, isArabic } = useLanguage();

  return (
    <button className="logout-button" type="button" onClick={logout} suppressHydrationWarning>
      {!hydrated ? "..." : isArabic ? "تسجيل الخروج" : "Se déconnecter"}
    </button>
  );
}
