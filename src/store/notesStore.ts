import { v4 as uuidv4 } from "uuid";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { useStore } from "zustand";
import { temporal } from "zundo";
import {
  DEFAULT_NOTE_HEIGHT,
  DEFAULT_NOTE_WIDTH,
  type Note,
  type NoteColor,
  type SeedNote,
} from "../types/note";

interface NotesState {
  notes: Record<string, Note>;
  maxZIndex: number;
  selectedNoteId: string | null;
  hasSeeded: boolean;
  createNote: (x: number, y: number) => string;
  updateNote: (id: string, partial: Partial<Omit<Note, "id">>) => void;
  deleteNote: (id: string) => void;
  bringToFront: (id: string) => void;
  setSelectedNoteId: (id: string | null) => void;
  loadSeedNotes: (seedNotes: SeedNote[]) => void;
}

const temporalPartialize = (state: NotesState) => ({
  notes: state.notes,
  maxZIndex: state.maxZIndex,
  hasSeeded: state.hasSeeded,
});

export const useNotesStore = create<NotesState>()(
  persist(
    temporal(
      immer((set) => ({
        notes: {},
        maxZIndex: 0,
        selectedNoteId: null,
        hasSeeded: false,

        createNote: (x, y) => {
          const id = uuidv4();
          set((state) => {
            state.maxZIndex += 1;
            state.notes[id] = {
              id,
              x,
              y,
              width: DEFAULT_NOTE_WIDTH,
              height: DEFAULT_NOTE_HEIGHT,
              text: "",
              color: "yellow",
              zIndex: state.maxZIndex,
            };
            state.selectedNoteId = id;
          });
          return id;
        },

        updateNote: (id, partial) => {
          set((state) => {
            const note = state.notes[id];
            if (!note) return;
            Object.assign(note, partial);
          });
        },

        deleteNote: (id) => {
          set((state) => {
            delete state.notes[id];
            if (state.selectedNoteId === id) {
              state.selectedNoteId = null;
            }
          });
        },

        bringToFront: (id) => {
          set((state) => {
            const note = state.notes[id];
            if (!note) return;
            state.maxZIndex += 1;
            note.zIndex = state.maxZIndex;
          });
        },

        setSelectedNoteId: (id) => {
          set((state) => {
            state.selectedNoteId = id;
          });
        },

        loadSeedNotes: (seedNotes) => {
          set((state) => {
            state.notes = {};
            let maxZ = 0;
            for (const seed of seedNotes) {
              const id = uuidv4();
              maxZ = Math.max(maxZ, seed.zIndex);
              state.notes[id] = {
                id,
                x: seed.x,
                y: seed.y,
                width: seed.width,
                height: seed.height,
                text: seed.text,
                color: seed.color,
                zIndex: seed.zIndex,
              };
            }
            state.maxZIndex = maxZ;
            state.hasSeeded = true;
            state.selectedNoteId = null;
          });
        },
      })),
      {
        partialize: temporalPartialize,
        limit: 100,
      },
    ),
    {
      name: "sticky-board-v1",
      partialize: temporalPartialize,
    },
  ),
);

export const useTemporalStore = () => useNotesStore.temporal;

export const useNoteCount = () =>
  useNotesStore((state) => Object.keys(state.notes).length);

export const useNoteIds = () =>
  useNotesStore((state) => Object.keys(state.notes));

export const useNoteById = (id: string) =>
  useNotesStore((state) => state.notes[id]);

export const useIsSelected = (id: string) =>
  useNotesStore((state) => state.selectedNoteId === id);

export const useCanUndo = () =>
  useStore(useNotesStore.temporal, (s) => s.pastStates.length > 0);

export const useCanRedo = () =>
  useStore(useNotesStore.temporal, (s) => s.futureStates.length > 0);

export const undo = () => useNotesStore.temporal.getState().undo();

export const redo = () => useNotesStore.temporal.getState().redo();

export const updateNoteColor = (id: string, color: NoteColor) => {
  useNotesStore.getState().updateNote(id, { color });
  useNotesStore.getState().bringToFront(id);
};
