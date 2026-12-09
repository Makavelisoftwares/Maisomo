// Order matters: reset first, then component styles, theme, and app rules.
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "@/config/f2an.css";
import "@uploadthing/react/styles.css";
import "./globals.css";

import { Nunito_Sans, Quicksand } from "next/font/google";
import { siteConfig } from "@/config/site";
import { THEME_STORAGE_KEY } from "@/config/theme";
import { AppProviders } from "@/providers/AppProviders";
import { AuthSession } from "@/providers/AuthProvider";

// next/font downloads the files at build time, so learners load them from this server
const nunito = Nunito_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-nunito" });
const quicksand = Quicksand({ subsets: ["latin", "latin-ext"], variable: "--font-quicksand" });

export const metadata = {
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  icons: { icon: "/f2an-icon.jpg" },
};

// Applies a saved colour mode before first paint, so dark mode does not flash.
const themeScript = `try{var m=localStorage.getItem("${THEME_STORAGE_KEY}");if(m==="dark"||m==="light")document.documentElement.setAttribute("data-theme",m);if(m==="system")document.documentElement.removeAttribute("data-theme")}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" className={`${nunito.variable} ${quicksand.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AuthSession>
          <AppProviders>{children}</AppProviders>
        </AuthSession>
      </body>
    </html>
  );
}
