import { useCallback, useMemo, useRef } from "react";
import { useSeedBoard } from "../hooks/useSeedBoard";
import { useNoteCount, useNotesStore } from "../store/notesStore";
import { Note } from "./Note";
import { Toolbar } from "./Toolbar";

export function Board() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const createNote = useNotesStore((s) => s.createNote);
  const setSelectedNoteId = useNotesStore((s) => s.setSelectedNoteId);
  const notes = useNotesStore((s) => s.notes);
  const noteIds = useMemo(() => Object.keys(notes), [notes]);
  const noteCount = useNoteCount();

  useSeedBoard();

  const handleDoubleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if ((event.target as HTMLElement).closest("[data-note]")) return;

      const canvasEl = canvasRef.current;
      if (!canvasEl) return;

      const rect = canvasEl.getBoundingClientRect();
      const x = event.clientX - rect.left - 100;
      const y = event.clientY - rect.top - 70;

      createNote(Math.max(0, x), Math.max(0, y));
    },
    [createNote],
  );

  const handleBackgroundClick = () => {
    setSelectedNoteId(null);
  };

  return (
    <div className="relative h-full w-full">
      <Toolbar />
      <div
        className="board-surface relative h-full w-full overflow-auto"
        onDoubleClick={handleDoubleClick}
        onClick={handleBackgroundClick}
      >
        {noteCount === 0 && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-lg text-stone-500/50">
            Double-click anywhere to add a note
          </p>
        )}

        <div
          ref={canvasRef}
          className="relative min-h-[2200px] min-w-[3200px]"
        >
          {noteIds.map((id) => {
            const note = notes[id];
            if (!note) return null;
            return (
              <div key={id} data-note>
                <Note note={note} canvasRef={canvasRef} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
