import type { Buchung, Wahl } from "./typen.ts";

/**
 * The booking that takes the note of a start: when the choice is the one already running, a start
 * would change nothing (the server keeps the running booking) and the note would be lost, so the
 * note goes on the running booking. Null: start (or switch) as usual, a tap without a note too.
 */
export const notizAn = (laufend: Buchung | null, wahl: Wahl, notiz: string): string | null =>
  laufend &&
  notiz !== "" &&
  laufend.projektId === wahl.projektId &&
  laufend.taetigkeitId === wahl.taetigkeitId
    ? laufend.buchungId
    : null;

/** The note a form names, without the blanks around it */
export const notizAus = (daten: FormData): string => String(daten.get("notiz") ?? "").trim();
