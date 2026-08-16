import clsx from "clsx";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { COLOR_STYLES } from "../constants/colors";
import { usePointerDrag } from "../hooks/usePointerDrag";
import { usePointerResize } from "../hooks/usePointerResize";
import {
  updateNoteColor,
  useIsSelected,
  useNotesStore,
} from "../store/notesStore";
import type { Note as NoteType } from "../types/note";
import { ColorPicker } from "./ColorPicker";
import { NoteEditor } from "./NoteEditor";

interface NoteProps {
  note: NoteType;
  canvasRef: React.RefObject<HTMLElement | null>;
}

function NoteComponent({ note, canvasRef }: NoteProps) {
  const noteRef = useRef<HTMLDivElement>(null);
  const resizeHandleRef = useRef<HTMLDivElement>(null);
  const isSelected = useIsSelected(note.id);
  const [isEditing, setIsEditing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const setSelectedNoteId = useNotesStore((s) => s.setSelectedNoteId);
  const updateNote = useNotesStore((s) => s.updateNote);
  const deleteNote = useNotesStore((s) => s.deleteNote);
  const bringToFront = useNotesStore((s) => s.bringToFront);

  const startEditing = useCallback(() => {
    setIsEditing(true);
    setSelectedNoteId(note.id);
    bringToFront(note.id);
  }, [note.id, setSelectedNoteId, bringToFront]);

  usePointerDrag({
    noteId: note.id,
    noteRef,
    canvasRef,
    disabled: isEditing,
    onClickWithoutDrag: startEditing,
  });

  usePointerResize({
    noteId: note.id,
    noteRef,
    handleRef: resizeHandleRef,
    disabled: isEditing,
  });

  useEffect(() => {
    if (isSelected && note.text === "" && !isEditing) {
      setIsEditing(true);
    }
  }, [isSelected, note.text, isEditing]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isSelected || isEditing) return;
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        deleteNote(note.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSelected, isEditing, note.id, deleteNote]);

  const styles = COLOR_STYLES[note.color];

  const handleSelect = () => {
    setSelectedNoteId(note.id);
    bringToFront(note.id);
  };

  return (
    <div
      ref={noteRef}
      className={clsx(
        "absolute flex flex-col rounded-sm border shadow-md transition-shadow",
        styles.bg,
        styles.border,
        styles.shadow,
        isSelected && "ring-2 ring-stone-500/50",
        isEditing ? "cursor-text" : "cursor-grab active:cursor-grabbing",
      )}
      style={{
        left: note.x,
        top: note.y,
        width: note.width,
        height: note.height,
        zIndex: note.zIndex,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("[data-no-drag]")) return;
        handleSelect();
      }}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <div
        className={clsx(
          "flex items-center justify-between px-2 py-1",
          isHovered || isSelected ? "opacity-100" : "opacity-0",
        )}
      >
        <ColorPicker
          value={note.color}
          onChange={(color) => updateNoteColor(note.id, color)}
        />
        <button
          type="button"
          data-no-drag
          aria-label="Delete note"
          className="rounded px-1 text-xs text-stone-600 hover:bg-stone-900/10 hover:text-red-700"
          onClick={(e) => {
            e.stopPropagation();
            deleteNote(note.id);
          }}
        >
          ✕
        </button>
      </div>

      <div className="min-h-0 flex-1 px-2 pb-2">
        {isEditing ? (
          <NoteEditor
            initialValue={note.text}
            onCommit={(text) => {
              if (text !== note.text) {
                updateNote(note.id, { text });
              }
              setIsEditing(false);
            }}
            onCancel={() => setIsEditing(false)}
            autoFocus
          />
        ) : (
          <p className="h-full overflow-hidden whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-800">
            {note.text || (
              <span className="text-stone-500/70">Click to write…</span>
            )}
          </p>
        )}
      </div>

      {!isEditing && (
        <div
          ref={resizeHandleRef}
          data-resize-handle
          className={clsx(
            "absolute bottom-0 right-0 h-4 w-4 cursor-nwse-resize",
            isHovered || isSelected ? "opacity-100" : "opacity-0",
          )}
          aria-label="Resize note"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-full w-full text-stone-500/60"
            aria-hidden
          >
            <path
              d="M14 14L14 8M14 14L8 14M14 14L10 10"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        </div>
      )}
    </div>
  );
}

export const Note = memo(NoteComponent, (prev, next) => {
  const a = prev.note;
  const b = next.note;
  return (
    a.id === b.id &&
    a.x === b.x &&
    a.y === b.y &&
    a.width === b.width &&
    a.height === b.height &&
    a.text === b.text &&
    a.color === b.color &&
    a.zIndex === b.zIndex &&
    prev.canvasRef === next.canvasRef
  );
});

Note.displayName = "Note";
