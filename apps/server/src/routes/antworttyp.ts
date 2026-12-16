import type { HonoBase } from "hono/hono-base";
import type { SuccessStatusCode } from "hono/utils/http-status";

/*
 * The answers of the routes as types, for the web app (docs/entwicklung.md, "Daten laden"). It reads
 * them by `import type` only, so a route that answers differently turns `tsc -b` red there. Nothing
 * here exists at run time.
 */

/** The schema a group of routes declares by its Hono chain (`zeitRouten`, `terminalRouten`, …) */
type Schema<Routen> = Routen extends (
  ...argumente: never[]
) => HonoBase<infer _E, infer S, infer _B, infer _P>
  ? S
  : never;

/** A group joined by `.route()` declares a union of schemas, one per part; each is read alone */
type Pfade<S> = S extends unknown ? keyof S & string : never;
type Endpunkt<S, Pfad extends string, Methode extends string> = S extends {
  [P in Pfad]: { [M in Methode]: infer E };
}
  ? E
  : never;
type Methoden<S, Pfad extends string> = S extends { [P in Pfad]: infer M }
  ? keyof M & string
  : never;

/**
 * What an endpoint answers on success; a refusal (`{ fehler }` with 4xx) is no answer here, nor is a
 * plain `Response` (a refusal made before, as in routes/importe.ts): its format is any `string` and
 * Hono knows nothing of its body
 */
type Erfolg<E> = E extends { output: infer Daten; outputFormat: infer Format; status: infer Status }
  ? string extends Format
    ? never
    : [Extract<Status, SuccessStatusCode>] extends [never]
      ? never
      : Daten
  : never;

/** The paths within a group of routes, as `RoutenAntwort` takes them */
export type RoutenPfad<Routen> = Pfade<Schema<Routen>>;
/** The methods of one path within a group, as Hono names them (`$get`, `$post`, …) */
export type RoutenMethode<Routen, Pfad extends string> = Methoden<Schema<Routen>, Pfad>;

/**
 * The JSON a route answers with on success: the group of routes (`typeof zeitRouten`), the path
 * within it (`"/personen"`, `"/schichten/:schichtId"`) and the method (`"$get"` unless given)
 */
export type RoutenAntwort<
  Routen,
  Pfad extends RoutenPfad<Routen>,
  Methode extends RoutenMethode<Routen, Pfad> = "$get" & RoutenMethode<Routen, Pfad>,
> = Erfolg<Endpunkt<Schema<Routen>, Pfad, Methode>>;
