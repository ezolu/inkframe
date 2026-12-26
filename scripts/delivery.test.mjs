import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPublisher } from "./npm-readiness.mjs";
import { eventually } from "./verify-delivery.mjs";

await test("both publishers must accept the GitHub identity before a package is built", async () => {
  const packages = [];
  const fake = async (url, opts) => {
    if (url instanceof URL) {
      assert.equal(url.searchParams.get("audience"), "npm:registry.npmjs.org");
      return Response.json({ value: "identity" });
    }
    assert.equal(opts.headers.Authorization, "Bearer identity");
    packages.push(url.split("/").pop());
    return packages.length === 1
      ? Response.json({ token: "temporary" })
      : new Response(null, { status: 403 });
  };
  await assert.rejects(
    checkPublisher(
      {
        ACTIONS_ID_TOKEN_REQUEST_URL: "https://example.invalid/",
        ACTIONS_ID_TOKEN_REQUEST_TOKEN: "test",
      },
      fake,
    ),
    /inkframe-react.*403/,
  );
  assert.deepEqual(packages, ["@ezolu%2finkframe", "@ezolu%2finkframe-react"]);
});

await test("verification retries temporary failures but eventually fails closed", async () => {
  let tries = 0;
  const pause = () => Promise.resolve();
  await eventually(() => {
    if (++tries < 3) throw Error("still propagating");
  }, pause);
  assert.equal(tries, 3);
  await assert.rejects(
    eventually(() => {
      throw Error("mismatch");
    }, pause),
    /mismatch/,
  );
});
