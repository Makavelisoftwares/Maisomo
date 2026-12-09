// Order matters: reset first, then component styles, theme, and app rules.
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "@astryxdesign/theme-neutral/theme.css";
import "@astryxdesign/theme-neutral/fonts.css";
import "@uploadthing/react/styles.css";
import "./globals.css";

import { siteConfig } from "@/config/site";
import { AppProviders } from "@/providers/AppProviders";
import { AuthSession } from "@/providers/AuthProvider";
import Modal from "@/providers/Modal";
import { ConfettiProvider } from "@/providers/confetti-provider";
import { THEME_STORAGE_KEY } from "@/config/theme";

export const metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: [{ url: "/logo.svg", href: "/logo.svg" }],
};

// Applies a saved colour mode before first paint, so dark mode does not flash.
const themeScript = `try{var m=localStorage.getItem("${THEME_STORAGE_KEY}");if(m==="dark"||m==="light")document.documentElement.setAttribute("data-theme",m);if(m==="system")document.documentElement.removeAttribute("data-theme")}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AuthSession>
          <AppProviders>
            <ConfettiProvider />
            <Modal />
            {children}
          </AppProviders>
        </AuthSession>
      </body>
    </html>
  );
}
