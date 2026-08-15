import { useEffect } from "react";
import { useNotesStore } from "../store/notesStore";
import type { SeedNote } from "../types/note";

export function useSeedBoard() {
  const hasSeeded = useNotesStore((s) => s.hasSeeded);
  const noteCount = useNotesStore((s) => Object.keys(s.notes).length);
  const loadSeedNotes = useNotesStore((s) => s.loadSeedNotes);

  useEffect(() => {
    if (hasSeeded || noteCount > 0) return;

    let cancelled = false;

    fetch("/seed-notes.json")
      .then((res) => res.json())
      .then((data: SeedNote[]) => {
        if (!cancelled) {
          loadSeedNotes(data);
        }
      })
      .catch((err) => {
        console.error("Failed to load seed notes:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [hasSeeded, noteCount, loadSeedNotes]);
}
