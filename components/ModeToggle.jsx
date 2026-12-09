"use client";

import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { Monitor, Moon, Sun } from "lucide-react";
import { setThemeMode } from "@/hooks/use-theme-mode";

export function ModeToggle() {
  return (
    <DropdownMenu
      button={{
        label: "Change theme",
        isIconOnly: true,
        variant: "ghost",
        icon: <Sun size={18} />,
      }}
      hasChevron={false}
      items={[
        { label: "Light", icon: <Sun size={16} />, onClick: () => setThemeMode("light") },
        { label: "Dark", icon: <Moon size={16} />, onClick: () => setThemeMode("dark") },
        { label: "System", icon: <Monitor size={16} />, onClick: () => setThemeMode("system") },
      ]}
    />
  );
}
