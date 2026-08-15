import { useEffect, useRef, useState } from "react";

interface NoteEditorProps {
  initialValue: string;
  onCommit: (text: string) => void;
  onCancel: () => void;
  autoFocus?: boolean;
}

export function NoteEditor({
  initialValue,
  onCommit,
  onCancel,
  autoFocus = false,
}: NoteEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(initialValue);
  const snapshotRef = useRef(initialValue);
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  return (
    <textarea
      ref={textareaRef}
      data-no-drag
      className="h-full w-full resize-none border-0 bg-transparent p-0 text-sm leading-relaxed text-stone-800 outline-none"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => {
        if (cancelledRef.current) {
          cancelledRef.current = false;
          return;
        }
        onCommit(value);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          cancelledRef.current = true;
          setValue(snapshotRef.current);
          onCancel();
          textareaRef.current?.blur();
        }
        e.stopPropagation();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    />
  );
}
