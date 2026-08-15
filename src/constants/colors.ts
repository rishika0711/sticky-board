import type { NoteColor } from "../types/note";

export const NOTE_COLORS: NoteColor[] = ["yellow", "pink", "green", "blue"];

export const COLOR_STYLES: Record<
  NoteColor,
  { bg: string; border: string; shadow: string }
> = {
  yellow: {
    bg: "bg-amber-200",
    border: "border-amber-300",
    shadow: "shadow-amber-900/10",
  },
  pink: {
    bg: "bg-pink-200",
    border: "border-pink-300",
    shadow: "shadow-pink-900/10",
  },
  green: {
    bg: "bg-emerald-200",
    border: "border-emerald-300",
    shadow: "shadow-emerald-900/10",
  },
  blue: {
    bg: "bg-sky-200",
    border: "border-sky-300",
    shadow: "shadow-sky-900/10",
  },
};

export const SWATCH_STYLES: Record<NoteColor, string> = {
  yellow: "bg-amber-300",
  pink: "bg-pink-300",
  green: "bg-emerald-300",
  blue: "bg-sky-300",
};
