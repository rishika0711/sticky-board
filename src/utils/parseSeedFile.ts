import {
  DEFAULT_NOTE_HEIGHT,
  DEFAULT_NOTE_WIDTH,
  type NoteColor,
  type SeedNote,
} from "../types/note";

interface OfficialSeedNote {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  z: number;
  createdAt?: string;
}

interface OfficialSeedFile {
  version: number;
  notes: OfficialSeedNote[];
}

const HEX_TO_COLOR: Record<string, NoteColor> = {
  "#FFE066": "yellow",
  "#FFD8A8": "yellow",
  "#FFB3BA": "pink",
  "#B5EAD7": "green",
  "#C7CEEA": "blue",
};

function hexToNoteColor(hex: string): NoteColor {
  return HEX_TO_COLOR[hex.toUpperCase()] ?? "yellow";
}

function parseOfficialSeed(file: OfficialSeedFile): SeedNote[] {
  return file.notes.map((note) => ({
    id: note.id,
    x: note.x,
    y: note.y,
    width: DEFAULT_NOTE_WIDTH,
    height: DEFAULT_NOTE_HEIGHT,
    text: note.text,
    color: hexToNoteColor(note.color),
    zIndex: note.z + 1,
  }));
}

function isOfficialSeedFile(data: unknown): data is OfficialSeedFile {
  return (
    typeof data === "object" &&
    data !== null &&
    "notes" in data &&
    Array.isArray((data as OfficialSeedFile).notes)
  );
}

export function parseSeedFile(data: unknown): SeedNote[] {
  if (isOfficialSeedFile(data)) {
    return parseOfficialSeed(data);
  }

  if (Array.isArray(data)) {
    return data as SeedNote[];
  }

  throw new Error("Unrecognised seed-notes.json format");
}
