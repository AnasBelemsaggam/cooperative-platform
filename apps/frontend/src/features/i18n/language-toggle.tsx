"use client";

import { useLanguage } from "./use-language";

export function LanguageToggle({ className = "language-toggle" }: { className?: string }) {
  const { hydrated, isArabic, toggleLanguage } = useLanguage();

  return <button className={className} type="button" onClick={toggleLanguage} suppressHydrationWarning>
    {!hydrated ? "..." : isArabic ? "Français" : "العربية"}
  </button>;
}
