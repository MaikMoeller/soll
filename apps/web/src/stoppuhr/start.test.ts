import { describe, expect, it } from "vitest";
import { notizAn, notizAus } from "./start.ts";
import type { Buchung } from "./typen.ts";

const laufend = {
  buchungId: "b1",
  projektId: "elbhof",
  taetigkeitId: "montage",
} as Buchung;

describe("notizAn", () => {
  it("takes a note for the running booking when the choice is the running one", () => {
    expect(notizAn(laufend, { projektId: "elbhof", taetigkeitId: "montage" }, "Vorwand")).toBe(
      "b1",
    );
  });

  it("starts a booking when the order or the activity differs", () => {
    expect(notizAn(laufend, { projektId: "elbhof", taetigkeitId: "fahrt" }, "Vorwand")).toBeNull();
    expect(notizAn(laufend, { projektId: null, taetigkeitId: "montage" }, "Vorwand")).toBeNull();
  });

  it("leaves the same choice without a note a tap that changes nothing", () => {
    expect(notizAn(laufend, { projektId: "elbhof", taetigkeitId: "montage" }, "")).toBeNull();
  });

  it("starts a booking when none runs", () => {
    expect(notizAn(null, { projektId: "elbhof", taetigkeitId: "montage" }, "Vorwand")).toBeNull();
  });

  it("knows internal time without an order as a choice of its own", () => {
    const intern = { ...laufend, projektId: null };
    expect(notizAn(intern, { projektId: null, taetigkeitId: "montage" }, "x")).toBe("b1");
    expect(notizAn(intern, { projektId: "elbhof", taetigkeitId: "montage" }, "x")).toBeNull();
  });
});

describe("notizAus", () => {
  it("takes the note of a form without the blanks around it", () => {
    const daten = new FormData();
    daten.set("notiz", "  Vorwand montieren \n");
    expect(notizAus(daten)).toBe("Vorwand montieren");
  });

  it("takes a form without a note as an empty one", () => {
    expect(notizAus(new FormData())).toBe("");
  });
});
