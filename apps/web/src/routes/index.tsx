import { createFileRoute } from "@tanstack/solid-router";
import { Loading, Show } from "solid-js";
import { m } from "../paraglide/messages.js";
import { ErsterSchritt } from "../projekte/ersterSchritt.tsx";
import { Leer, Seite } from "../rahmen/seite.tsx";
import { aktuelleModule, aktuellerBetrieb } from "../sitzung/sitzung.ts";
import { Stoppuhr } from "../stoppuhr/stoppuhr.tsx";
import { Stempeln } from "../zeiten/stempeln.tsx";

const rollen = () => (aktuellerBetrieb()?.rolle ?? "").split(",").map((rolle) => rolle.trim());

/** Whoever books project time: every role but a device (rollen.ts on the server, "projekte:lesen") */
const buchtProjektzeit = () => rollen().some((rolle) => rolle !== "" && rolle !== "geraet");

/** Owner and planner keep customers and orders (rollen.ts on the server) */
const verwaltet = () => rollen().some((rolle) => rolle === "inhaber" || rolle === "planer");

/**
 * Heute: the stamp button and the running day with working time, the stopwatch with project time
 * (S-602); without working time (a business without employees, S-603) the page says so
 */
const Heute = () => {
  const stoppuhr = () => aktuelleModule().projektzeit && buchtProjektzeit();
  return (
    <Seite titel={m.nav_heute()}>
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
        <Show
          when={aktuelleModule().arbeitszeit}
          fallback={
            <div class="flex flex-col items-start gap-3">
              <Leer text={m.heute_ohne_arbeitszeit()} />
              <Show when={stoppuhr() && verwaltet()}>
                <Loading>
                  <ErsterSchritt />
                </Loading>
              </Show>
            </div>
          }
        >
          <Stempeln />
        </Show>
        <Show when={stoppuhr()}>
          <Stoppuhr />
        </Show>
      </div>
    </Seite>
  );
};

export const Route = createFileRoute("/")({ component: Heute });
