// Exercise the same package-scoped exchange used by npm publish. Keep the
// short-lived credentials in memory only. Publishing obtains fresh ones.
export async function checkPublisher(env, request = fetch) {
  const url = new URL(env.ACTIONS_ID_TOKEN_REQUEST_URL);
  url.searchParams.set("audience", "npm:registry.npmjs.org");
  for (const name of ["inkframe", "inkframe-react"]) {
    const identity = await request(url, {
      redirect: "error",
      headers: { Authorization: "Bearer " + env.ACTIONS_ID_TOKEN_REQUEST_TOKEN },
    });
    if (!identity.ok) throw new Error("GitHub OIDC failed. Check id-token permission.");
    const { value } = await identity.json();
    if (!value) throw new Error("GitHub OIDC returned no identity");
    const reply = await request(
      "https://registry.npmjs.org/-/npm/v1/oidc/token/exchange/package/@ezolu%2f" + name,
      { method: "POST", redirect: "error", headers: { Authorization: "Bearer " + value } },
    );
    if (!reply.ok || !(await reply.json()).token)
      throw new Error(
        "Check @ezolu/" +
          name +
          " trusted publishing for ezolu/inkframe, release.yml, environment npm and direct publish (HTTP " +
          reply.status +
          ")",
      );
  }
}
if (import.meta.main) await checkPublisher(process.env);
