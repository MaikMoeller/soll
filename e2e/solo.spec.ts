import { expect, type Page, test } from "@playwright/test";
import { betriebAnlegen, einladungAnnehmen, zweiterBrowser } from "./betrieb.ts";
import { messagesOf } from "./locales.ts";

// A business without employees (BAULISTE.md S-603): project time only, until the first employed
// person joins; then working time is on and the owner reads why
test.use({ locale: "de" });
const de = messagesOf("de");
const t = (key: string) => de[key] ?? key;

const FREELANCER = { beschaeftigte: false, schichten: false, kunden: true, stempelort: false };

/** The names of the links of the navigation: the sidebar at the desktop, the tab bar on a phone */
const navigation = (page: Page) =>
  page.getByRole("navigation", { name: t("nav_bereiche") }).getByRole("link");

test("a business without employees shows project time only, also at its addresses @phone", async ({
  page,
  isMobile,
}) => {
  await betriebAnlegen(page, FREELANCER);
  await page.goto("/");
  await expect(page.getByRole("main")).toContainText(t("heute_ohne_arbeitszeit"));
  await expect(navigation(page)).toHaveText(
    isMobile
      ? [t("nav_heute"), t("nav_projekte"), t("nav_mehr")]
      : [t("nav_heute"), t("nav_projekte"), t("nav_auswertungen"), t("nav_einstellungen")],
  );
  for (const pfad of ["/zeiten", "/monat", "/abwesenheiten", "/dienstplan"]) {
    await page.goto(pfad);
    await expect(page, pfad).toHaveURL(/localhost:5178\/$/);
  }
  await page.goto("/projekte");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(t("nav_projekte"));
});

test("the first employee switches working time on and the owner reads why @phone", async ({
  page,
  browser,
}, info) => {
  await betriebAnlegen(page, FREELANCER);
  await page.goto("/");
  const hinweis = page.getByRole("region", { name: t("pflicht_hinweis_titel") });
  await expect(page.getByRole("main")).toContainText(t("heute_ohne_arbeitszeit"));
  await expect(hinweis).toHaveCount(0);

  const ole = await zweiterBrowser(browser, info);
  await einladungAnnehmen(page, ole, "Ole Jensen");
  await ole.close();

  await page.reload();
  await expect(hinweis).toBeVisible();
  await expect(hinweis).toContainText("1 ABR 22/21");
  await expect(hinweis).toContainText("§ 3 Abs. 2 Nr. 1 ArbSchG");
  // working time is on: Heute offers the stamp button, its addresses open
  await expect(page.getByRole("main")).not.toContainText(t("heute_ohne_arbeitszeit"));
  await page.goto("/zeiten");
  await expect(page).toHaveURL(/\/zeiten$/);
  await expect(hinweis).toBeVisible();

  await hinweis.getByRole("button", { name: t("pflicht_hinweis_ok") }).click();
  await expect(hinweis).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(t("nav_zeiten"));
  await expect(hinweis).toHaveCount(0);

  // and it cannot be switched off while Ole works here
  await page.goto("/einstellungen");
  const arbeitszeit = page.getByRole("checkbox", { name: t("modul_arbeitszeit") });
  await expect(arbeitszeit).toBeChecked();
  // the server refuses and the box springs back as soon as its answer is in, which can be before
  // uncheck() looks at the box again; so click, then wait for the refusal and the box
  await arbeitszeit.click();
  await expect(page.getByRole("alert")).toHaveText(t("fehler_arbeitszeit_pflicht"));
  await expect(arbeitszeit).toBeChecked();
});

test("the settings of a business without employees name no working time law @phone", async ({
  page,
}) => {
  await betriebAnlegen(page, FREELANCER);
  await page.goto("/einstellungen");
  const dienstplan = page.getByRole("checkbox", { name: t("modul_dienstplan") });
  await expect(dienstplan).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText("§");
  await expect(page.getByRole("heading", { name: t("pruefung_titel") })).toHaveCount(0);
  await expect(page.getByText(t("modul_nur_mit_beschaeftigten"))).toHaveCount(2);
});

test("with working time the settings keep the checks and name no hint", async ({ page }) => {
  await betriebAnlegen(page);
  await page.goto("/einstellungen");
  await expect(page.getByRole("heading", { name: t("pruefung_titel") })).toBeVisible();
  await expect(page.getByText(t("modul_nur_mit_beschaeftigten"))).toHaveCount(0);
});

test("Heute leads a new business to its first customer and its first order @phone", async ({
  page,
}) => {
  await betriebAnlegen(page, FREELANCER);
  await page.goto("/");
  await page.getByRole("link", { name: t("kunde_erster") }).click();
  await page.getByRole("button", { name: t("kunde_anlegen") }).click();
  const kunde = page.getByRole("dialog", { name: t("kunde_anlegen") });
  await kunde.getByLabel(t("kunde_name")).fill("Bäckerei Harms");
  await kunde.getByRole("button", { name: t("kunde_anlegen") }).click();
  await expect(kunde).toHaveCount(0);

  await page.goto("/");
  await page.getByRole("link", { name: t("auftrag_erster") }).click();
  await page.getByRole("button", { name: t("auftrag_anlegen") }).click();
  const auftrag = page.getByRole("dialog", { name: t("auftrag_anlegen") });
  await auftrag.getByLabel(t("auftrag_name"), { exact: true }).fill("Webseite");
  await auftrag.getByRole("button", { name: t("auftrag_anlegen") }).click();
  await expect(auftrag).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: t("stoppuhr_titel") })).toBeVisible();
  await expect(page.getByRole("link", { name: t("auftrag_erster") })).toHaveCount(0);
  await expect(page.getByRole("link", { name: t("kunde_erster") })).toHaveCount(0);
});

test("the orders without a customer lead to the tab of the customers @phone", async ({ page }) => {
  await betriebAnlegen(page, FREELANCER);
  await page.goto("/projekte");
  await page.getByRole("link", { name: t("kunde_anlegen") }).click();
  await expect(page.getByRole("tab", { name: t("projekte_tab_kunden") })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("Heute counts an archived customer as none @phone", async ({ page }) => {
  await betriebAnlegen(page, FREELANCER);
  await page.goto("/projekte?reiter=kunden");
  await page.getByRole("button", { name: t("kunde_anlegen") }).click();
  const kunde = page.getByRole("dialog", { name: t("kunde_anlegen") });
  await kunde.getByLabel(t("kunde_name")).fill("Bäckerei Harms");
  await kunde.getByRole("button", { name: t("kunde_anlegen") }).click();
  await expect(kunde).toHaveCount(0);
  const archivieren = t("archivieren").replace("{name}", "Bäckerei Harms");
  await page.getByRole("button", { name: archivieren }).click();
  await expect(page.getByRole("row", { name: /Bäckerei Harms/ })).toContainText(t("archiviert"));

  await page.goto("/");
  await expect(page.getByRole("link", { name: t("kunde_erster") })).toBeVisible();
  await expect(page.getByRole("link", { name: t("auftrag_erster") })).toHaveCount(0);
});

test("the buttons of the empty screens are large enough to tap @phone", async ({
  page,
  isMobile,
}) => {
  // DESIGN.md asks for 44 px on the phone; at the desktop they keep the height of every button
  const height = isMobile ? 44 : 36;
  await betriebAnlegen(page, FREELANCER);
  for (const [path, name] of [
    ["/", t("kunde_erster")],
    ["/projekte", t("kunde_anlegen")],
  ] as const) {
    await page.goto(path);
    const link = page.getByRole("link", { name });
    await expect(link).toBeVisible();
    expect((await link.boundingBox())?.height, path).toBeGreaterThanOrEqual(height);
  }
});

test("an external in a business without employees gets no next step @phone", async ({
  page,
  browser,
}, info) => {
  await betriebAnlegen(page, FREELANCER);
  const erika = await zweiterBrowser(browser, info);
  await einladungAnnehmen(page, erika, "Erika Extern", "extern");
  await erika.goto("/");
  await expect(erika.getByRole("heading", { name: t("stoppuhr_titel") })).toBeVisible();
  await erika.waitForLoadState("networkidle");
  await expect(erika.getByRole("link", { name: t("kunde_erster") })).toHaveCount(0);
  await erika.close();
});

test("no next step while the customers could not be loaded", async ({ page }) => {
  await betriebAnlegen(page, FREELANCER);
  await page.route("**/api/v1/projektzeit/kunden", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByRole("heading", { name: t("stoppuhr_titel") })).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("link", { name: t("kunde_erster") })).toHaveCount(0);
  await expect(page.getByRole("link", { name: t("auftrag_erster") })).toHaveCount(0);
});
