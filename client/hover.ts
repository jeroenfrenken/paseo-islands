import type { PluginHostProps } from "@getpaseo/plugin/client";
import { Platform } from "react-native";

type Theme = PluginHostProps["theme"];

/** The text color at low strength, so a highlight stays soft on every surface and in every theme. */
function tint(theme: Theme, alpha: number): string {
  const hex = /^#([0-9a-f]{6})$/i.exec(theme.colors.foreground)?.[1];
  if (!hex) return theme.colors.surface2 ?? "transparent";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Background for anything pressable: hover is lightest, then the open or chosen one, then pressed. */
export function highlight(theme: Theme, state: { hovered?: boolean; pressed?: boolean; on?: boolean }) {
  const alpha = state.pressed ? 0.11 : state.on ? 0.075 : state.hovered ? 0.045 : 0;
  return {
    backgroundColor: tint(theme, alpha),
    ...(Platform.OS === "web" ? { transitionProperty: "background-color, opacity", transitionDuration: "120ms" } : {}),
  } as { backgroundColor: string };
}
