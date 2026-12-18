import { expect, test } from "vite-plus/test";
import { loadCatalogue, releasesWith } from "./load-catalogue.ts";

const metadata = (inkframe: string, components: string[]) => ({
  format: 1,
  inkframe,
  components: components.map((name) => ({ name })),
  tokens: [],
});

/** A server of these files alone, as fetch answers. Anything else is not found. */
function serving(files: Record<string, unknown>): typeof fetch {
  return async (address) => {
    const path = new URL(address instanceof Request ? address.url : address).pathname;
    if (!(path in files)) return new Response("Not found", { status: 404 });
    return Response.json(files[path]);
  };
}

const both = { format: 1, releases: ["1.1.0", "1.0.0"] };
const site = serving({
  "/1.1.0/releases.json": both,
  "/1.0.0/releases.json": both,
  "/1.1.0/catalogue.json": metadata("1.1.0", ["button", "tabs"]),
  "/1.0.0/catalogue.json": metadata("1.0.0", ["button"]),
});

test("a release among others reads its own metadata, and offers the others", async () => {
  const catalogue = await loadCatalogue(new URL("http://site/1.0.0/?component=tabs"), site);

  expect(catalogue.metadata.inkframe).toBe("1.0.0");
  expect(catalogue.releases).toEqual(["1.1.0", "1.0.0"]);
});

test("a catalogue on its own offers its own release alone", async () => {
  const alone = serving({
    "/catalogue.json": metadata("1.2.0", ["button"]),
    "/releases.json": { format: 1, releases: ["1.2.0"] },
  });

  const catalogue = await loadCatalogue(new URL("http://site/?component=button"), alone);

  expect(catalogue.metadata.inkframe).toBe("1.2.0");
  expect(catalogue.releases).toEqual(["1.2.0"]);
});

test("a list of releases that does not name this one is not its own", async () => {
  const catalogue = await loadCatalogue(
    new URL("http://site/elsewhere/"),
    serving({
      "/elsewhere/releases.json": { format: 1, releases: ["1.0.0"] },
      "/elsewhere/catalogue.json": metadata("1.2.0", []),
    }),
  );

  expect(catalogue.releases).toEqual(["1.2.0"]);
});

test("a catalogue without a list of releases offers its own alone", async () => {
  const catalogue = await loadCatalogue(
    new URL("http://site/"),
    serving({ "/catalogue.json": metadata("1.2.0", []) }),
  );

  expect(catalogue.releases).toEqual(["1.2.0"]);
});

test("the releases that have a component are found from their metadata", async () => {
  const here = new URL("http://site/1.0.0/");

  expect(await releasesWith("tabs", ["1.1.0", "1.0.0"], here, site)).toEqual(["1.1.0"]);
  expect(await releasesWith("dialog", ["1.1.0", "1.0.0"], here, site)).toEqual([]);
});

test("a release's folder is asked for by its version written into an address", async () => {
  const here = new URL("https://example.com/releases/1.1.0/?component=tabs");
  const site = serving({
    "/releases/1.0.0%2Bbuild%3F/catalogue.json": metadata("1.0.0+build?", ["tabs"]),
  });
  expect(await releasesWith("tabs", ["1.0.0+build?"], here, site)).toEqual(["1.0.0+build?"]);
});
