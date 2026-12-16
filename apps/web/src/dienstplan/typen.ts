import type { Tag } from "@soll/arbeitszeit";
import type { Daten, ressourcen } from "../abfragen/schluessel.ts";

/* The plan as the routes of /api/v1/dienstplan answer (docs/entwicklung.md, "Daten laden") */

export type Woche = Daten<typeof ressourcen.woche>;

/** A shift as GET /api/v1/dienstplan/woche returns it */
export type Schicht = Woche["schichten"][number];

export type Planperson = Woche["personen"][number];

/** A finding of the plan: its rule, norm, severity, days, person and the shifts it concerns */
export type PlanBefund = NonNullable<Woche["befunde"]>[number];

export type Vorlage = Daten<typeof ressourcen.vorlagen>["vorlagen"][number];

export type BedarfZeile = Daten<typeof ressourcen.bedarf>["bedarfe"][number];

export type Standort = Daten<typeof ressourcen.standorte>["standorte"][number];

/** Where a shift goes: a person (null for open) on a day */
export type Ziel = { nutzerId: string | null; tag: Tag };
