import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { get } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, onTestFinished, test } from "vite-plus/test";
import { siteServer } from "./serve.ts";

/** A site with one page, served for one test. Says where it is. */
async function served(): Promise<string> {
  const site = mkdtempSync(join(tmpdir(), "site-"));
  mkdirSync(join(site, "html"));
  writeFileSync(join(site, "html/index.html"), "<h1>Examples</h1>");
  const server = siteServer(site);
  onTestFinished(() => {
    server.close();
    rmSync(site, { recursive: true });
  });
  await new Promise<void>((listening) => server.listen(0, "127.0.0.1", listening));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

test("an address that cannot be read is refused, and the next one is still answered", async () => {
  const at = await served();

  expect((await fetch(`${at}/%`)).status).toBe(400);

  const page = await fetch(`${at}/html/`);
  expect(page.status).toBe(200);
  expect(await page.text()).toBe("<h1>Examples</h1>");
  expect((await fetch(`${at}/html/none.html`)).status).toBe(404);
});

test("a folder asked for without its slash is sent on to the one with it", async () => {
  const at = await served();

  const answer = await fetch(`${at}/html?language=ar`, { redirect: "manual" });

  expect(answer.status).toBe(308);
  expect(answer.headers.get("location")).toBe("/html/?language=ar");
});

test("a folder is never sent on to another site", async () => {
  const at = await served();

  // As it is written, which fetch would tidy up first.
  const location = await new Promise((answered) =>
    get({ port: new URL(at).port, path: "/.//html" }, ({ headers }) => answered(headers.location)),
  );

  expect(location).toBe("/html/");
});

test("another folder is served under its own name, beside the site", async () => {
  const site = mkdtempSync(join(tmpdir(), "site-"));
  const catalogue = mkdtempSync(join(tmpdir(), "catalogue-"));
  writeFileSync(join(catalogue, "index.html"), "<h1>Catalogue</h1>");
  const server = siteServer(site, { catalogue });
  onTestFinished(() => {
    server.close();
    rmSync(site, { recursive: true });
    rmSync(catalogue, { recursive: true });
  });
  await new Promise<void>((listening) => server.listen(0, "127.0.0.1", listening));
  const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  expect(await (await fetch(`${at}/catalogue/?component=button`)).text()).toBe(
    "<h1>Catalogue</h1>",
  );
  expect((await fetch(`${at}/catalogue/../catalogue/index.html`)).status).toBe(200);
  expect((await fetch(`${at}/catalogue/none.html`)).status).toBe(404);
});

test("the sample releases that make examples serves are taken away when it stops", async () => {
  // Its own folder for what it puts aside, which is empty again once it has gone.
  const aside = mkdtempSync(join(tmpdir(), "serve-"));
  onTestFinished(() => rmSync(aside, { recursive: true, force: true }));
  const serving = spawn(process.execPath, [fileURLToPath(new URL("serve.ts", import.meta.url))], {
    env: { ...process.env, PORT: "0", TMPDIR: aside },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await new Promise<void>((listening) => serving.stdout.once("data", () => listening()));
  const stopped = new Promise((done) => serving.once("exit", done));
  serving.kill("SIGTERM");
  await stopped;
  expect(readdirSync(aside)).toEqual([]);
});
