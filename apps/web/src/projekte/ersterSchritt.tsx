import { Link } from "@tanstack/solid-router";
import { Show } from "solid-js";
import { abfrage, daten } from "../abfragen/abfrage.ts";
import { ressourcen } from "../abfragen/schluessel.ts";
import { knopfLink } from "../einrichtung/stil.ts";
import { m } from "../paraglide/messages.js";

/**
 * The next step on Heute while the business has no order: its first customer, then its first order
 * (#148). For owner and planner, who keep both; nothing while a list could not be loaded. Read
 * under `<Loading>`.
 */
export const ErsterSchritt = () => {
  const kunden = abfrage(ressourcen.kunden);
  const projekte = abfrage(ressourcen.projekte);
  const kundeFehlt = () => daten(kunden.data)?.kunden.length === 0;
  const auftragFehlt = () =>
    daten(kunden.data) !== undefined && daten(projekte.data)?.projekte.length === 0;
  return (
    <Show when={auftragFehlt()}>
      <Link
        to="/projekte"
        search={{ reiter: kundeFehlt() ? "kunden" : "auftraege" }}
        class={knopfLink}
      >
        {kundeFehlt() ? m.kunde_erster() : m.auftrag_erster()}
      </Link>
    </Show>
  );
};
