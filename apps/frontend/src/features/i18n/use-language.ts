"use client";

import { useEffect, useState } from "react";

export type Language = "fr" | "ar";

const STORAGE_KEY = "taawoun_language";

function applyDocumentLanguage(language: Language) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.documentElement.dataset.preferredLang = language;
  document.documentElement.dataset.languageReady = "true";
}

export function getInitialLanguage(): Language {
  if (typeof window === "undefined") return "fr";
  return window.localStorage.getItem(STORAGE_KEY) === "ar" ? "ar" : "fr";
}

export function saveLanguage(language: Language) {
  window.localStorage.setItem(STORAGE_KEY, language);
  window.dispatchEvent(new CustomEvent("taawoun-language-change", { detail: language }));
}

export function useLanguage() {
  const [language, setLanguageState] = useState<Language>("fr");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const initial = getInitialLanguage();
    setLanguageState(initial);
    applyDocumentLanguage(initial);
    setHydrated(true);

    function sync(event: Event) {
      const custom = event as CustomEvent<Language>;
      const next = custom.detail ?? getInitialLanguage();
      setLanguageState(next);
      applyDocumentLanguage(next);
    }

    window.addEventListener("taawoun-language-change", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("taawoun-language-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function setLanguage(next: Language) {
    saveLanguage(next);
    applyDocumentLanguage(next);
    setLanguageState(next);
  }

  return {
    language,
    isArabic: language === "ar",
    hydrated,
    setLanguage,
    toggleLanguage: () => setLanguage(language === "fr" ? "ar" : "fr"),
  };
}
