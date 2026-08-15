import clsx from "clsx";
import { useEffect } from "react";
import {
  redo,
  undo,
  useCanRedo,
  useCanUndo,
  useNoteCount,
} from "../store/notesStore";

export function Toolbar() {
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const noteCount = useNoteCount();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;

      if (event.key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if (event.key === "z" && event.shiftKey) {
        event.preventDefault();
        redo();
      } else if (event.key === "y") {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="pointer-events-none absolute right-4 top-4 z-[10000] flex items-center gap-2">
      <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-stone-300/80 bg-white/90 px-2 py-1.5 shadow-sm backdrop-blur">
        <button
          type="button"
          disabled={!canUndo}
          onClick={() => undo()}
          className={clsx(
            "rounded px-2 py-1 text-sm text-stone-700 hover:bg-stone-100",
            !canUndo && "cursor-not-allowed opacity-40",
          )}
          title="Undo (Ctrl/Cmd+Z)"
        >
          Undo
        </button>
        <button
          type="button"
          disabled={!canRedo}
          onClick={() => redo()}
          className={clsx(
            "rounded px-2 py-1 text-sm text-stone-700 hover:bg-stone-100",
            !canRedo && "cursor-not-allowed opacity-40",
          )}
          title="Redo (Ctrl/Cmd+Shift+Z)"
        >
          Redo
        </button>
        <span className="ml-1 border-l border-stone-200 pl-2 text-xs text-stone-500">
          {noteCount} notes
        </span>
      </div>
    </div>
  );
}
