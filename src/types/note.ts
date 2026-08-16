export type NoteColor = "yellow" | "pink" | "green" | "blue";

export interface Note {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  color: NoteColor;
  zIndex: number;
}

export interface SeedNote {
  id?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  text: string;
  color: NoteColor;
  zIndex: number;
}

export const DEFAULT_NOTE_WIDTH = 200;
export const DEFAULT_NOTE_HEIGHT = 140;
export const MIN_NOTE_WIDTH = 120;
export const MIN_NOTE_HEIGHT = 80;
