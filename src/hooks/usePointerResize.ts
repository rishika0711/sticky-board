import { useEffect, useRef, type RefObject } from "react";
import {
  MIN_NOTE_HEIGHT,
  MIN_NOTE_WIDTH,
} from "../types/note";
import { useNotesStore } from "../store/notesStore";

interface UsePointerResizeOptions {
  noteId: string;
  noteRef: RefObject<HTMLElement | null>;
  handleRef: RefObject<HTMLElement | null>;
  disabled?: boolean;
}

interface ResizeSession {
  pointerId: number;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
}

export function usePointerResize({
  noteId,
  noteRef,
  handleRef,
  disabled = false,
}: UsePointerResizeOptions) {
  const sessionRef = useRef<ResizeSession | null>(null);
  const updateNote = useNotesStore((s) => s.updateNote);
  const bringToFront = useNotesStore((s) => s.bringToFront);

  useEffect(() => {
    const noteEl = noteRef.current;
    const handleEl = handleRef.current;
    if (!noteEl || !handleEl || disabled) return;

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();

      sessionRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startWidth: noteEl.offsetWidth,
        startHeight: noteEl.offsetHeight,
      };

      handleEl.setPointerCapture(event.pointerId);
      noteEl.dataset.resizing = "true";
      bringToFront(noteId);
    };

    const onPointerMove = (event: PointerEvent) => {
      const session = sessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;

      const width = Math.max(
        MIN_NOTE_WIDTH,
        session.startWidth + (event.clientX - session.startX),
      );
      const height = Math.max(
        MIN_NOTE_HEIGHT,
        session.startHeight + (event.clientY - session.startY),
      );

      noteEl.style.width = `${width}px`;
      noteEl.style.height = `${height}px`;
    };

    const endResize = (event: PointerEvent) => {
      const session = sessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;

      updateNote(noteId, {
        width: noteEl.offsetWidth,
        height: noteEl.offsetHeight,
      });

      delete noteEl.dataset.resizing;
      if (handleEl.hasPointerCapture(event.pointerId)) {
        handleEl.releasePointerCapture(event.pointerId);
      }
      sessionRef.current = null;
    };

    handleEl.addEventListener("pointerdown", onPointerDown);
    handleEl.addEventListener("pointermove", onPointerMove);
    handleEl.addEventListener("pointerup", endResize);
    handleEl.addEventListener("pointercancel", endResize);

    return () => {
      handleEl.removeEventListener("pointerdown", onPointerDown);
      handleEl.removeEventListener("pointermove", onPointerMove);
      handleEl.removeEventListener("pointerup", endResize);
      handleEl.removeEventListener("pointercancel", endResize);
    };
  }, [noteId, noteRef, handleRef, disabled, updateNote, bringToFront]);
}
