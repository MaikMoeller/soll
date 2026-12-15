import type { DatevAnsicht } from "./typen.ts";

/** What the form is built from: the kinds of items and the people of the answer */
export type Zuordnung = Pick<DatevAnsicht, "personen"> & {
  postenarten: readonly DatevAnsicht["postenarten"][number][];
};

/** The body of the PUT: empty fields are "nicht hinterlegt" */
export const zuordnungAus = (daten: FormData, ansicht: Zuordnung) => {
  const text = (name: string) => String(daten.get(name) ?? "").trim();
  return {
    beraterNr: text("beraterNr") || null,
    mandantenNr: text("mandantenNr") || null,
    lohnarten: Object.fromEntries(
      ansicht.postenarten
        .map((art) => [art, text(`lohnart-${art}`)] as const)
        .filter(([, nummer]) => nummer !== ""),
    ),
    personalnummern: Object.fromEntries(
      ansicht.personen.map((p) => [p.nutzerId, text(`pnr-${p.nutzerId}`) || null]),
    ),
  };
};
