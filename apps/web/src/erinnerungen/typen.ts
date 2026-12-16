import type { Daten, ressourcen } from "../abfragen/schluessel.ts";

/** What GET /api/v1/arbeitszeit/erinnerungen answers (S-307) */
export type ErinnerungAnsicht = Daten<typeof ressourcen.erinnerungen>;
export type Wuensche = ErinnerungAnsicht["wuensche"];
export type Regeln = ErinnerungAnsicht["regeln"];
