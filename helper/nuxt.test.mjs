// The module for Nuxt, with something in its place that has what's used of it.
import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const work = realpathSync(mkdtempSync(join(tmpdir(), "tonette-nuxt-")));
after(() => rmSync(work, { recursive: true, force: true }));

// As it's packed: the rest is only read once the panel asks for something.
await build({
  absWorkingDir: repo,
  entryPoints: { nuxt: "helper/nuxt.ts", helper: "helper/answer.ts" },
  outdir: work,
  bundle: true,
  format: "esm",
  platform: "node",
  logLevel: "error",
});
writeFileSync(join(work, "package.json"), '{ "type": "module" }');
const { default: tonette } = await import(join(work, "nuxt.js"));

let count = 0;
/** An app, and a Nuxt that has started with it. */
function start({ dev = true, test = false, folder, root } = {}) {
  root ??= join(work, `app-${++count}`);
  mkdirSync(join(root, "node_modules/tonette"), { recursive: true });
  writeFileSync(join(root, "package.json"), "{}");
  writeFileSync(
    join(root, "node_modules/tonette/package.json"),
    '{ "version": "0.1.7" }',
  );
  if (folder) mkdirSync(join(root, folder), { recursive: true });
  const hooks = {};
  const restarts = [];
  const nuxt = {
    options: {
      dev,
      test,
      rootDir: root,
      alias: { "~": join(root, "app"), "#app": "nuxt" },
      vite: { define: { MINE: "1" }, plugins: ["mine"] },
    },
    hook: (name, does) => (hooks[name] = does),
    callHook: async (name, how) =>
      name === "restart" ? restarts.push(how) : undefined,
  };
  tonette({}, nuxt);
  const { define, plugins } = nuxt.options.vite;
  const address = JSON.parse(define.__TONETTE_HELPER__ ?? "null");
  return { root, hooks, restarts, define, plugins, address };
}
const LOCAL = { origin: "http://localhost:3000" };
const ask = (address, headers = LOCAL) =>
  fetch(address, { headers }).then(
    ({ status }) => status,
    () => "nobody",
  );
/** Asks until it's this, as a port takes a moment. */
async function becomes(address, wanted) {
  for (let i = 0; i < 40; i++) {
    if ((await ask(address)) === wanted) return true;
    await new Promise((done) => setTimeout(done, 100));
  }
  return false;
}

test("does nothing in production, or in tests", () => {
  for (const how of [{ dev: false }, { test: true }]) {
    const { hooks, define, plugins } = start(how);
    assert.deepEqual(hooks, {});
    assert.deepEqual(define, { MINE: "1" });
    assert.deepEqual(plugins, ["mine"]);
  }
});

test("answers pages on this computer, and lets go of the port", async () => {
  const { hooks, define, plugins, address } = start();
  assert.equal(define.MINE, "1");
  assert.equal(plugins[0], "mine");
  assert.equal(plugins[1].apply, "serve");
  assert.match(address, /^http:\/\/127\.0\.0\.1:\d+\/\?key=\w+/);
  assert.ok(await becomes(address, 200));
  assert.equal(await ask(address, { origin: "https://example.com" }), 403);
  await hooks.close();
  assert.equal(await ask(address), "nobody");
});

test("the next one takes over as Nuxt starts again", async () => {
  const one = start();
  assert.ok(await becomes(one.address, 200));
  const two = start({ root: one.root });
  assert.equal(two.address, one.address);
  await one.hooks.close();
  assert.ok(await becomes(two.address, 200));
  await two.hooks.close();
  assert.equal(await ask(two.address), "nobody");
});

test("starts Nuxt again once a preset made the folder it serves", async () => {
  const post = (address) =>
    fetch(address, {
      method: "POST",
      headers: { ...LOCAL, "content-type": "application/json" },
      body: "{}",
    }).then(() => new Promise((done) => setTimeout(done, 200)));
  const without = start();
  assert.ok(await becomes(without.address, 200));
  await post(without.address);
  assert.deepEqual(without.restarts, []);
  mkdirSync(join(without.root, "public"));
  // Only for who saves, and once.
  await ask(without.address);
  assert.deepEqual(without.restarts, []);
  await post(without.address);
  await post(without.address);
  assert.deepEqual(without.restarts, [{ hard: true }]);
  await without.hooks.close();

  const has = start({ folder: "public" });
  assert.ok(await becomes(has.address, 200));
  await post(has.address);
  assert.deepEqual(has.restarts, []);
  await has.hooks.close();
});
