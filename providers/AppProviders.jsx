"use client";

import NextLink from "next/link";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { LayerProvider } from "@astryxdesign/core/Layer";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import { useThemeMode } from "@/hooks/use-theme-mode";

export function AppProviders({ children }) {
  const mode = useThemeMode();

  return (
    <Theme theme={neutralTheme} mode={mode}>
      {/* Astryx links and buttons with href navigate through the Next router */}
      <LinkProvider component={NextLink}>
        {/* Hosts toasts shown with useToast() */}
        <LayerProvider>{children}</LayerProvider>
      </LinkProvider>
    </Theme>
  );
}
