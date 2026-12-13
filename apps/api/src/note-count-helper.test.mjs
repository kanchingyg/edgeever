import { describe, expect, test } from "bun:test";
import { buildNoteCountHelper } from "./note-count-helper.ts";
import { fetchEdgeEverApp } from "./index";

const executionContext = {
  passThroughOnException() {},
  waitUntil() {},
};

describe("note-count helper", () => {
  test("normalizes active and trashed counts into a total", () => {
    expect(buildNoteCountHelper({ active: 3, trashed: 2 })).toEqual({
      ok: true,
      name: "edgeever-notes-helper",
      active: 3,
      trashed: 2,
      total: 5,
    });
  });

  test("clamps invalid values to zero", () => {
    expect(buildNoteCountHelper({ active: -4, trashed: Number.NaN })).toEqual({
      ok: true,
      name: "edgeever-notes-helper",
      active: 0,
      trashed: 0,
      total: 0,
    });
  });

  test("exposes the helper without authentication", async () => {
    const response = await fetchEdgeEverApp(
      new Request("https://notes.example.com/api/notes/helper"),
      {},
      executionContext,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      name: "edgeever-notes-helper",
      active: 0,
      trashed: 0,
      total: 0,
    });
  });
});
