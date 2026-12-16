import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { basename, join } from "node:path";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { preview } from "vite";
import { createApp } from "../../server/src/app.js";
import { connectDatabase } from "../../server/src/config/db.js";
import { Journey } from "../../server/src/models/Journey.js";
import { City } from "../../server/src/models/City.js";
import { Attraction } from "../../server/src/models/Attraction.js";
import { prepareCatalog } from "../../server/scripts/catalog.js";

// Le serveur et le profil Chrome ne touchent ni aux voyages ni au catalogue de développement.
const database = "rihla_browser_" + randomUUID();
const backend = createServer();
let db, site, origin, browser;

// Le test relie un navigateur, un vrai serveur Express et une base MongoDB temporaire.
before(async () => {
  db = await connectDatabase("mongodb://127.0.0.1:27017/" + database);
  await Journey.init();
  // Les deux collections reprennent le catalogue validé par le même code que le script de peuplement.
  for (const { Model, rows } of await prepareCatalog()) {
    await Model.init();
    await Model.insertMany(rows);
  }
  backend.listen(0, "127.0.0.1");
  await once(backend, "listening");
  // Vite sert la version compilée et relaie les requêtes /api au port attribué au serveur de test.
  site = await preview({
    configFile: false, logLevel: "error",
    preview: { host: "127.0.0.1", port: 0, proxy: { "/api": "http://127.0.0.1:" + backend.address().port } },
  });
  origin = "http://127.0.0.1:" + site.httpServer.address().port;
  backend.on("request", createApp({ clientUrl: origin }));
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    args: ["--disable-gpu", "--force-color-profile=srgb"],
  });
});

after(async () => {
  try {
    await browser?.close();
    site?.httpServer.close();
    backend.close();
    // La comparaison du nom protège les autres bases lors du nettoyage, y compris si le démarrage échoue.
    if (db?.connection.db?.databaseName === database) await db.connection.db.dropDatabase();
  } finally {
    await db?.disconnect();
  }
});

/** Ouvre un profil isolé à la largeur demandée et vérifie les erreurs JavaScript à la fermeture. */
async function openPage(t, width = 1280) {
  const context = await browser.newContext({ viewport: { width, height: 850 }, baseURL: origin });
  const errors = [];
  context.setDefaultTimeout(8000);
  context.on("page", page => page.on("pageerror", error => errors.push(error.message)));
  // Les requêtes externes sont bloquées pour que les scénarios dépendent uniquement du site local.
  await context.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  return context.newPage();
}

const circuit = "/circuit?depart=tanger&jours=6";
const current = "/api/journeys/current";
// Prépare l’attente avant le clic pour ne pas manquer une réponse HTTP rapide.
const write = (page, method) => page.waitForResponse(response =>
  response.url().endsWith(current) && response.request().method() === method && response.ok());

test("Planifier, sauvegarder, retrouver le voyage depuis MongoDB, le remplacer et le retirer", async t => {
  const page = await openPage(t);
  const calls = [];
  page.on("request", request => {
    if (request.url().includes("/api/")) calls.push(new URL(request.url()).pathname);
  });
  await page.goto("/");
  await page.locator("#planifier select").first().selectOption("tanger");
  await page.locator("#planifier select").last().selectOption("6");
  const calculation = page.waitForResponse("**/api/journeys/optimize");
  await page.getByText("Voir les itinéraires").click();
  assert.equal((await calculation).status(), 200);
  await page.locator(".plan-tabs button").nth(1).click();
  await page.getByText(/Environ 347 km/).waitFor();
  // Plusieurs composants lisent les mêmes données. Le cache partagé doit éviter les appels en double.
  for (const path of ["/api/cities", "/api/attractions", "/api/journeys/optimize"]) {
    assert.equal(calls.filter(item => item === path).length, 1);
  }
  assert.equal(await Journey.countDocuments(), 0);
  const saved = write(page, "PUT");
  await page.getByText("Garder ce voyage").click();
  assert.equal((await saved).status(), 201);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("rihla.trip.sync"))?.revision);
  assert.equal((await Journey.findOne()).distance, 347);
  await page.locator(".selected-trip h3 a").first().click();
  await page.locator(".city-itinerary-links a[href='/chefchaouen']").waitFor();
  // Efface la copie locale en conservant le cookie pour prouver que la restauration passe par le serveur.
  await page.evaluate(() => localStorage.clear());
  await page.goto("/circuit");
  await page.waitForURL(origin + circuit + "&option=1");
  await page.getByText("Itinéraire enregistré").waitFor();
  const updated = write(page, "PUT");
  await page.locator(".plan-tabs button").last().click();
  await page.getByText("Garder ce voyage").click();
  assert.equal((await updated).status(), 200);
  assert.equal((await Journey.findOne()).distance, 363);
  const deleted = write(page, "DELETE");
  await page.getByText("Retirer ce voyage").click();
  assert.equal((await deleted).status(), 204);
  assert.equal(await Journey.countDocuments(), 0);
  assert.equal(await page.locator(".plan-tabs button").count(), 3);
  await page.reload();
  await page.getByText("Garder ce voyage").waitFor();
});

test("Le catalogue et les propositions réagissent aux corrections dans MongoDB", async t => {
  const page = await openPage(t, 820);
  const original = await City.findOne({ slug: "tanger" });
  const first = await Attraction.findOne({ displayOrder: 1 });
  // Rétablit les données originales même si une assertion échoue après la correction simulée.
  t.after(async () => {
    await City.updateOne({ slug: "tanger" }, { heading: original.heading, "places.0.name": original.places[0].name });
    await Attraction.updateOne({ displayOrder: 1 }, { name: first.name });
  });
  await City.updateOne({ slug: "tanger" }, { heading: "Guide en ligne", "places.0.name": "Promenade en ligne" });
  await Attraction.updateOne({ displayOrder: 1 }, { name: "Médersa de démonstration" });
  await page.goto("/tanger");
  await page.getByText("Guide en ligne", { exact: true }).filter({ visible: true }).first().waitFor();
  await page.goto(circuit);
  await page.locator(".selected-trip li strong").filter({ hasText: "Promenade en ligne" }).waitFor();
  await page.goto("/collection");
  await page.getByText("Médersa de démonstration").waitFor();
  await page.locator("#filter-city").selectOption("fes");
  await page.locator("#filter-category").selectOption("Monument");
  await page.getByRole("searchbox").fill("medersa");
  assert.equal(await page.locator(".catalog-grid li").count(), 2);
  await page.getByText("Réinitialiser").click();
  assert.equal(await page.locator(".catalog-grid li").count(), 26);
});

test("Sur mobile, un retrait hors ligne reste prioritaire après rechargement", async t => {
  const page = await openPage(t, 390);
  // Interrompt seulement le trafic de l’API. Les pages restent accessibles avec leurs données intégrées.
  await page.route("**/api/**", route => route.abort());
  await page.goto(circuit);
  await page.locator(".plan-tabs button").last().click();
  await page.waitForURL("**/circuit?depart=tanger&jours=6&option=2#programme");
  await page.getByText("Garder ce voyage").click();
  await page.getByText(/Synchronisation en attente/).waitFor();
  assert.equal(await Journey.countDocuments(), 0);
  await page.unroute("**/api/**");
  const saved = write(page, "PUT");
  await page.reload();
  await saved;
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("rihla.trip.sync"))?.revision);
  await page.route("**/api/**", route => route.abort());
  await page.getByText("Retirer ce voyage").click();
  await page.getByText(/Suppression sur le serveur en attente/).waitFor();
  await page.reload();
  await page.getByText("Garder ce voyage").waitFor();
  assert.equal(await Journey.countDocuments(), 1);
  await page.unroute("**/api/**");
  const deleted = write(page, "DELETE");
  await page.reload();
  await deleted;
  await page.getByText("Garder ce voyage").waitFor();
  assert.equal(await Journey.countDocuments(), 0);
});

test("Chaque guide conserve son jeu et son tutoriel sans charger YouTube à l’ouverture", async t => {
  const page = await openPage(t, 390);
  const external = [];
  page.on("request", request => {
    if (request.url().includes("youtube")) external.push(request.url());
  });
  // Ouvre chaque guide à l’ancre de l’atelier pour vérifier son jeu sans démarrer la vidéo distante.
  for (const { slug } of await City.find().lean()) {
    await page.goto("/" + slug + "#atelier");
    await page.locator("#atelier .workshop-panel").waitFor();
    assert.equal(await page.locator("#atelier video").getAttribute("src"), "/tutoriels/" + slug + ".mp4");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, slug);
  }
  assert.deepEqual(external, []);
});

test("Un ancien lien reste local et un second onglet suit la sauvegarde explicite", async t => {
  const page = await openPage(t);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => localStorage.setItem("rihla.trip", "?depart=fes&jours=3&surplace=1&option=2"));
  await page.goto(circuit);
  await page.getByText(/Environ 265 km/).waitFor();
  await page.locator(".site-nav a.site-action").click();
  await page.getByText("Synchroniser ce voyage").waitFor();
  assert.equal(await Journey.countDocuments(), 0);
  // Le second onglet partage les cookies et localStorage avec le premier dans le même contexte de navigation.
  const tab = await page.context().newPage();
  await tab.goto(origin + "/fes");
  await tab.locator(".site-nav a.site-action").filter({ hasText: "Mon voyage" }).waitFor({ timeout: 5000 });
  const saved = write(page, "PUT");
  await page.getByText("Synchroniser ce voyage").click();
  await saved;
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("rihla.trip.sync"))?.revision);
  assert.equal((await Journey.findOne()).legs[0].place.name, "Tannerie Chouara");
  const deleted = write(page, "DELETE");
  await page.getByText("Retirer ce voyage").click();
  await deleted;
  await tab.locator(".site-nav a.site-action").filter({ hasText: "Planifier mon voyage" }).waitFor({ timeout: 5000 });
});

test("Un catalogue invalide et une comparaison incomplète laissent le site utilisable", async t => {
  const page = await openPage(t);
  // Simule des réponses HTTP reçues avec succès mais rejetées par les contrôles de contenu du client.
  await page.route("**/api/cities", route => route.fulfill({ json: [], headers: { "X-Catalog-Version": "1" } }));
  await page.route("**/api/journeys/optimize", route => route.fulfill({ json: [{ legs: [] }] }));
  await page.goto(circuit);
  await page.waitForLoadState("networkidle");
  assert.equal(await page.locator(".plan-tabs button").count(), 3);
  await page.getByText(/Environ 265 km/).waitFor();
  await page.locator(".selected-trip h3 a").first().click();
  await page.locator(".guide h1").filter({ hasText: "Tanger" }).waitFor();
});

test("Un changement entre comparaison et sauvegarde demande de revoir le parcours", async t => {
  const page = await openPage(t);
  await page.goto(circuit);
  await page.waitForLoadState("networkidle");
  const city = await City.findOne({ slug: "tanger" });
  // Modifie le guide entre la consultation et l’écriture pour forcer une nouvelle comparaison des propositions.
  const rename = name => City.updateOne({ slug: "tanger" }, { "places.0.name": name });
  t.after(async () => { await rename(city.places[0].name); });
  await rename("Nouveau départ");
  await page.getByText("Garder ce voyage").click();
  await page.getByText("Revoir les propositions", { exact: true }).click();
  await page.locator(".selected-trip li strong").filter({ hasText: "Nouveau départ" }).waitFor();
  assert.equal(await Journey.countDocuments(), 0);
  const saved = write(page, "PUT");
  await page.getByText("Garder ce voyage").click();
  await saved;
  assert.equal((await Journey.findOne()).legs[0].place.name, "Nouveau départ");
  const deleted = write(page, "DELETE");
  await page.getByText("Retirer ce voyage").click();
  await deleted;
});

// Comparaison facultative avec un build de référence, dans le même Chrome et avec les mêmes médias.
const baseline = process.env.RIHLA_BASELINE;
if (baseline) {
  for (const width of [1440, 820, 390]) {
    test("Comparaison visuelle à " + width + " px", async t => {
      const currentPage = await openPage(t, width);
      const previous = await openPage(t, width);
      // La deuxième page utilise le HTML et les fichiers compilés de référence, mais les mêmes données que la première.
      await previous.route(origin + "/**", route => {
        const path = new URL(route.request().url()).pathname;
        if (route.request().isNavigationRequest()) return route.fulfill({ path: join(baseline, "index.html") });
        if (path.startsWith("/assets/")) return route.fulfill({ path: join(baseline, "assets", basename(path)) });
        return route.fallback();
      });
      async function capture(page, path) {
        await page.goto(path);
        await page.locator("main").waitFor();
        await page.evaluate(async () => {
          await document.fonts.ready;
          // Attend le décodage des images, même hors écran, pour éviter de comparer deux chargements inachevés.
          await Promise.all(Array.from(document.images, image => {
            image.loading = "eager";
            return image.decode();
          }));
        });
        await page.waitForLoadState("networkidle");
        // Capture aussi les positions et dimensions pour repérer une différence de mise en page indépendamment des pixels.
        const layout = await page.evaluate(() => ({
          text: document.body.innerText,
          elements: [...document.querySelectorAll("#root *")].map(element => {
            const { x, y, width, height } = element.getBoundingClientRect();
            return [element.tagName, x, y, width, height, element.currentSrc, element.getAttribute("href")];
          }),
        }));
        return { layout, image: await page.screenshot({ fullPage: true, animations: "disabled" }) };
      }
      const differences = [];
      for (const path of ["/", "/collection", circuit + "&option=1", "/tanger", "/arts"]) {
        const [before, after] = await Promise.all([capture(previous, path), capture(currentPage, path)]);
        assert.deepEqual(after.layout, before.layout, "Mise en page différente sur " + path);
        // En cas de différence visuelle, conserve les deux captures afin de localiser l’écart.
        if (!before.image.equals(after.image)) {
          differences.push(path);
          const folder = join("node_modules", ".cache", "rihla-comparison", width + "-" + (path.split("?")[0].slice(1) || "home"));
          await mkdir(folder, { recursive: true });
          await writeFile(join(folder, "before.png"), before.image);
          await writeFile(join(folder, "after.png"), after.image);
        }
      }
      assert.deepEqual(differences, []);
    });
  }
}
