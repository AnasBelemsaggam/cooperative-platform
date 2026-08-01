import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Taâwoun — Plateforme des coopératives",
    template: "%s | Taâwoun",
  },
  description: "Créez, complétez et suivez votre dossier coopératif à Ouarzazate et dans la région Drâa-Tafilalet.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr" suppressHydrationWarning>
    <head>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{var l=localStorage.getItem("taawoun_language")==="ar"?"ar":"fr";document.documentElement.lang=l;document.documentElement.dir=l==="ar"?"rtl":"ltr";document.documentElement.dataset.preferredLang=l;}catch(e){}`,
        }}
      />
    </head>
    <body>{children}</body>
  </html>;
}
