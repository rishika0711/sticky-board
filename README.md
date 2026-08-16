# Sticky Board

A single-page freeform sticky-note wall. Drop notes anywhere, write in them, drag them around. Position is the meaning — no columns, statuses, or workflow configuration.

## Run

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (typically `http://localhost:5173`).

To reset the board and reload the 120 seed notes, clear site data for localhost in Chrome DevTools → Application → Local Storage (key `sticky-board-v2`), then refresh.

## Decisions

### Delete guard

Accidental deletion is guarded in two ways:

1. **Hover-only delete button** — the ✕ control appears only when a note is hovered or selected, not during normal browsing of the wall.
2. **Keyboard delete when selected, not editing** — `Delete` / `Backspace` removes the selected note only when you are not typing in it.

There is no double-click delete, drag-to-trash, or always-visible delete icon. Drag and edit are high-frequency actions; hiding delete behind hover + intentional keyboard use reduces mis-clicks without modal friction.

### Edit commit model

Text edits use a local draft in the textarea. Changes commit **on blur**; **Esc** restores the text from when editing started and discards changes. Each completed edit session produces one undo history entry, not one per keystroke.

### Click vs drag

A small movement threshold (4px) distinguishes click-to-edit from drag-to-move. Below the threshold, pointer-up enters edit mode; above it, the note follows the pointer with no grab jump (offset computed from `getBoundingClientRect()` at pointer-down).

### Default note size and colours

New notes default to 200×140px, yellow, centered roughly on the double-click point. Four colours: yellow, pink, green, blue — changeable per note via header swatches (visible on hover/selection).

### Persistence: localStorage over IndexedDB

120 notes is a few hundred KB of JSON — well within localStorage limits with simpler hydration than IndexedDB. The board persists text, position, size, colour, z-index, and a `hasSeeded` flag under the key `sticky-board-v2`.

### First-run seed

On first visit (no persisted data), the app fetches `public/seed-notes.json` — the **Circuithouse-provided file** (`{ version, notes }` with hex colours and `z` stacking). A parser maps hex colours to the four sticky colours, applies default note size, preserves seed `id`s, and loads once. Subsequent reloads restore exactly what you left on the board.

### Resize (bonus)

Notes resize from a **south-east corner handle** only — predictable, easy to hit, and mirrors common window resize affordances. Minimum size is 120×80px.

### Undo / redo (bonus)

Powered by [zundo](https://github.com/charkour/zundo) on top of zustand. Undoable: create, delete, move, resize, text commit, colour change. **Not** undoable: selection changes or in-progress typing. Shortcuts: `Ctrl/Cmd+Z` undo, `Ctrl/Cmd+Shift+Z` or `Ctrl/Cmd+Y` redo. History capped at 100 steps.

## Performance approach

With 120 notes on screen, dragging one note must not re-render the other 119 on every pointer move.

**Approach:**

1. During drag (and resize), position/size updates write directly to the DOM via element refs (`style.left`, `style.top`, `style.width`, `style.height`). Zustand is **not** updated until `pointerup`.
2. Each `Note` is wrapped in `React.memo` with a custom comparator on note fields, so sibling notes skip reconciliation when their props are unchanged.
3. Drag uses pointer capture and a 4px movement threshold so click-to-edit and drag-to-move coexist without spurious store writes.
4. Pointer coordinates are computed relative to the canvas element (the positioned parent of notes), not the scroll viewport — so drag and create stay accurate after scrolling.

**How I verified:**

1. Load the seeded board (120 notes).
2. React DevTools → “Highlight updates when components render” — drag one note; only that note (and occasionally the toolbar) flashes, not all 120.
3. Chrome Performance panel — record a ~3s drag; main-thread time during `pointermove` is dominated by style writes, not React reconciliation.
4. Subjective check on mouse and trackpad: pointer tracks 1:1 with no jump at grab time.

## Three more days

- **Pan and zoom** — space/middle-drag to pan, scroll-wheel zoom with coordinate transform for note placement.
- **Keyboard path** — `N` to create at viewport center, arrow keys to nudge selected notes, full tab focus order.
- **Marquee multi-select** — rubber-band selection and group drag.
- **Search** — filter/dim notes by text.
- **Export / import** — JSON download/upload for backup and sharing.
- **Touch** — larger hit targets and touch-action CSS for tablets.

## Known bugs

- Selection is not cleared on undo/redo if the selected note was removed by history navigation.
- Undo history is in-memory (zundo) and capped at 100; very long sessions lose early history.
- Notes can be placed or dragged far off the visible viewport with no “fit to view” recovery except scrolling manually.
- No collision detection — notes overlap freely.
- Colour/delete controls use hover visibility; keyboard-only users rely on the delete key rather than discovering the ✕ button.

## Stack

React 18, TypeScript, Vite, Tailwind CSS, zustand, immer, zundo, uuid, clsx.
