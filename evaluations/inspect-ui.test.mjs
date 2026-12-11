// node --test evaluations/inspect-ui.test.mjs
// Set CHROME_BIN to a trusted Chromium binary to include the rendering test.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const inspector = fileURLToPath(new URL("../skills/design-engineering/scripts/inspect-ui.mjs", import.meta.url));

function run(t, args) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "inspect-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const result = spawnSync(process.execPath, [inspector, "--out", "output", ...args(dir)], {
    cwd: dir,
    env: { ...process.env, TMPDIR: dir, TEMP: dir, TMP: dir },
    encoding: "utf8",
    timeout: 45000,
  });
  assert.ifError(result.error);
  assert.deepEqual(fs.readdirSync(dir).filter(name => name.startsWith("inspect-ui-")), []);
  return { ...result, dir };
}

test("a remote starting URL is refused before browser launch", t => {
  const result = run(t, () => ["--url", "https://example.invalid/", "--browser", "missing"]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Refusing to inspect non-loopback/);
});

test("browser startup uses private pipes and fails without a weaker retry", {
  skip: process.platform === "win32",
}, t => {
  const result = run(t, dir => {
    const browser = path.join(dir, "browser");
    fs.writeFileSync(browser, '#!/bin/sh\nprintf "%s\\n" "$@" >> launches\nexit 1\n', { mode: 0o700 });
    return ["--url", "http://127.0.0.1/", "--browser", browser];
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Could not start Chromium inspection/);
  const args = fs.readFileSync(path.join(result.dir, "launches"), "utf8").trim().split("\n");
  assert.deepEqual(args.filter(arg => arg.startsWith("--remote-debugging")), ["--remote-debugging-pipe"]);
  assert.deepEqual(args.filter(arg => /^--(?:no|disable).*sandbox/.test(arg)), []);
  assert.equal(args.filter(arg => arg.startsWith("--user-data-dir=")).length, 1);
  assert.equal(fs.existsSync(path.join(result.dir, "output/report.json")), false);
});

test("sandboxed browser returns screenshots, page events and actions over the pipe", {
  skip: !process.env.CHROME_BIN,
}, t => {
  const result = run(t, dir => {
    fs.mkdirSync(path.join(dir, "public"));
    fs.writeFileSync(path.join(dir, "public/index.html"), `<!doctype html>
      <html lang="en"><meta charset="utf-8"><title>Preview</title>
      <main><button onclick="document.title='Saved ✓'">Save</button></main></html>`);
    return ["--file", "public/index.html", "--viewports", "640x480", "--wait-ms", "50",
      "--actions", JSON.stringify([{ name: "save", click: "button" }])];
  });
  assert.equal(result.status, 0, result.stderr);
  const out = path.join(result.dir, "output");
  const report = JSON.parse(fs.readFileSync(path.join(out, "report.json"), "utf8"));
  assert.equal(report.passes[0].httpStatus, 200);
  assert.equal(report.passes[0].audit.landmarks.title, "Preview");
  assert.equal(report.actionStates[0].audit.landmarks.title, "Saved ✓");
  for (const state of [...report.passes, ...report.actionStates]) {
    assert.equal(fs.readFileSync(path.join(out, state.screenshot)).toString("hex", 0, 8), "89504e470d0a1a0a");
  }
});
