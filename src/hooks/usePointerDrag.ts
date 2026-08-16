import { useEffect, useRef, type RefObject } from "react";
import { useNotesStore } from "../store/notesStore";

const DRAG_THRESHOLD_PX = 4;

interface UsePointerDragOptions {
  noteId: string;
  noteRef: RefObject<HTMLElement | null>;
  canvasRef: RefObject<HTMLElement | null>;
  disabled?: boolean;
  onClickWithoutDrag?: () => void;
}

interface DragSession {
  pointerId: number;
  grabOffsetX: number;
  grabOffsetY: number;
  startClientX: number;
  startClientY: number;
  isDragging: boolean;
}

export function usePointerDrag({
  noteId,
  noteRef,
  canvasRef,
  disabled = false,
  onClickWithoutDrag,
}: UsePointerDragOptions) {
  const sessionRef = useRef<DragSession | null>(null);
  const updateNote = useNotesStore((s) => s.updateNote);
  const bringToFront = useNotesStore((s) => s.bringToFront);

  useEffect(() => {
    const noteEl = noteRef.current;
    const canvasEl = canvasRef.current;
    if (!noteEl || !canvasEl || disabled) return;

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const target = event.target as HTMLElement;
      if (
        target.closest("[data-no-drag]") ||
        target.closest("textarea") ||
        target.closest("[data-resize-handle]")
      ) {
        return;
      }

      event.stopPropagation();

      const noteRect = noteEl.getBoundingClientRect();

      sessionRef.current = {
        pointerId: event.pointerId,
        grabOffsetX: event.clientX - noteRect.left,
        grabOffsetY: event.clientY - noteRect.top,
        startClientX: event.clientX,
        startClientY: event.clientY,
        isDragging: false,
      };

      noteEl.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      const session = sessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;

      if (!session.isDragging) {
        const dx = event.clientX - session.startClientX;
        const dy = event.clientY - session.startClientY;
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;

        session.isDragging = true;
        noteEl.dataset.dragging = "true";
        bringToFront(noteId);
      }

      const canvasRect = canvasEl.getBoundingClientRect();
      const x = event.clientX - canvasRect.left - session.grabOffsetX;
      const y = event.clientY - canvasRect.top - session.grabOffsetY;

      noteEl.style.left = `${x}px`;
      noteEl.style.top = `${y}px`;
    };

    const endDrag = (event: PointerEvent) => {
      const session = sessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;

      if (session.isDragging) {
        const canvasRect = canvasEl.getBoundingClientRect();
        const noteRect = noteEl.getBoundingClientRect();
        const x = noteRect.left - canvasRect.left;
        const y = noteRect.top - canvasRect.top;
        updateNote(noteId, { x, y });
        delete noteEl.dataset.dragging;
      } else {
        onClickWithoutDrag?.();
      }

      if (noteEl.hasPointerCapture(event.pointerId)) {
        noteEl.releasePointerCapture(event.pointerId);
      }
      sessionRef.current = null;
    };

    noteEl.addEventListener("pointerdown", onPointerDown);
    noteEl.addEventListener("pointermove", onPointerMove);
    noteEl.addEventListener("pointerup", endDrag);
    noteEl.addEventListener("pointercancel", endDrag);

    return () => {
      noteEl.removeEventListener("pointerdown", onPointerDown);
      noteEl.removeEventListener("pointermove", onPointerMove);
      noteEl.removeEventListener("pointerup", endDrag);
      noteEl.removeEventListener("pointercancel", endDrag);
    };
  }, [
    noteId,
    noteRef,
    canvasRef,
    disabled,
    updateNote,
    bringToFront,
    onClickWithoutDrag,
  ]);
}
