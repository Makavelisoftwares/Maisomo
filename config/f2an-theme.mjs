// Faith to Action Network colours, taken from faithtoactionetwork.org.
// After editing, run `npm run theme` and commit the generated files.
import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

// Brand: orange #E36123, blue #34A5DE, text #353535.
// White text on #E36123 is only 3.5:1, so filled controls and links use the
// darker orange below (above 4.5:1). Dark mode uses a lighter one.
export const f2anTheme = defineTheme({
  name: "f2an",
  extends: neutralTheme,
  // Replaces the base typography, which also re-applies its own font on small touch screens
  typography: {
    scale: { base: 14, ratio: 1.2 },
    body: { family: "var(--font-nunito)", fallbacks: "system-ui, sans-serif" },
    heading: {
      family: "var(--font-quicksand)",
      fallbacks: "system-ui, sans-serif",
      weights: { 1: "bold", 2: "bold", 3: "bold", 4: "bold" },
    },
  },
  tokens: {
    "--color-accent": ["#B84A14", "#FF9159"],
    "--color-accent-muted": ["#FCE3D6", "#4A2413"],
    "--color-on-accent": ["#FFFFFF", "#1F0E05"],
    "--color-text-accent": ["#A94310", "#FF9F6E"],
    "--color-icon-accent": ["#B84A14", "#FF9159"],
    "--color-text-primary": ["#353535", "#F2F2F2"],
  },
  components: {
    button: { base: { borderRadius: "999px" } },
  },
});
