export type NoteCountInput = {
  active: number;
  trashed?: number;
};

export type NoteCountHelperResponse = {
  ok: true;
  name: "edgeever-notes-helper";
  active: number;
  trashed: number;
  total: number;
};

const asNonNegativeInt = (value: number | undefined) => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.trunc(value));
};

/** Normalize raw memo counts into a compact Workers-edge helper payload. */
export const buildNoteCountHelper = (input: NoteCountInput): NoteCountHelperResponse => {
  const active = asNonNegativeInt(input.active);
  const trashed = asNonNegativeInt(input.trashed);
  return {
    ok: true,
    name: "edgeever-notes-helper",
    active,
    trashed,
    total: active + trashed,
  };
};
