"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/config/theme";

const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const read = () => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) || "light";
  } catch {
    return "light";
  }
};

export const setThemeMode = (mode) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {}
  listeners.forEach((listener) => listener());
};

export const useThemeMode = () =>
  useSyncExternalStore(subscribe, read, () => "light");
