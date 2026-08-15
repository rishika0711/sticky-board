import clsx from "clsx";
import { NOTE_COLORS, SWATCH_STYLES } from "../constants/colors";
import type { NoteColor } from "../types/note";

interface ColorPickerProps {
  value: NoteColor;
  onChange: (color: NoteColor) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div
      className="flex gap-1"
      data-no-drag
      onPointerDown={(e) => e.stopPropagation()}
    >
      {NOTE_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          aria-label={`Set colour to ${color}`}
          className={clsx(
            "h-3.5 w-3.5 rounded-full border border-stone-400/40 transition-transform hover:scale-110",
            SWATCH_STYLES[color],
            value === color && "ring-2 ring-stone-600 ring-offset-1",
          )}
          onClick={(e) => {
            e.stopPropagation();
            onChange(color);
          }}
        />
      ))}
    </div>
  );
}
