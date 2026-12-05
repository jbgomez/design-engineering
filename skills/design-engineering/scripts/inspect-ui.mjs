#!/usr/bin/env node
/**
 * inspect-ui.mjs — Optional local rendered UI & WCAG-floor inspector.
 *
 * Drives a locally installed Chromium / Chrome / Edge browser via Chrome DevTools
 * Protocol (CDP) using Node 22+ built-ins (no npm install, no network download).
 *
 * Usage:
 *   node inspect-ui.mjs --file path/to/index.html --out /tmp/ui-audit
 *   node inspect-ui.mjs --url http://localhost:3000 --themes light,dark --reduced-motion --out /tmp/ui-audit
 *
 * Exit codes:
 *   0 = completed cleanly (check report.json for findings)
 *   1 = usage or runtime error (e.g., no local Chromium binary found)
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

function requireValue(argv, index, flag) {
  const val = argv[index + 1];
  if (val === undefined || val.startsWith("--")) {
    throw new Error(`Option ${flag} requires a value.`);
  }
  return val;
}

function sanitizeName(raw, fallback) {
  const cleaned = String(raw || fallback).replace(/[^a-zA-Z0-9_-]/g, "-").replace(/^-+|-+$/g, "");
  return cleaned || fallback;
}

function isLoopbackHost(hostname) {
  const h = hostname.toLowerCase();
  return h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "[::1]" || h.endsWith(".localhost");
}

function parseArgs(argv) {
  const opts = {
    url: null,
    file: null,
    root: null,
    out: null,
    browser: process.env.CHROME_BIN || null,
    viewports: [
      { name: "desktop", width: 1440, height: 900 },
      { name: "tablet", width: 768, height: 1024 },
      { name: "mobile", width: 390, height: 844 },
      { name: "reflow320", width: 320, height: 568 },
    ],
    themes: ["light"],
    reducedMotion: false,
    zoom200: false,
    fullPage: true,
    waitMs: 350,
    maxTabs: 24,
    actions: null,
    allowRemote: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--url") {
      opts.url = requireValue(argv, i++, arg);
    } else if (arg === "--file") {
      opts.file = requireValue(argv, i++, arg);
    } else if (arg === "--root") {
      opts.root = requireValue(argv, i++, arg);
    } else if (arg === "--out") {
      opts.out = requireValue(argv, i++, arg);
    } else if (arg === "--browser") {
      opts.browser = requireValue(argv, i++, arg);
    } else if (arg === "--viewports") {
      const val = requireValue(argv, i++, arg);
      const seenNames = new Set();
      opts.viewports = val.split(",").map((spec, idx) => {
        const [dims, rawLabel] = spec.trim().split(":");
        const [w, h] = dims.split("x").map(Number);
        if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
          throw new Error(`Invalid viewport "${spec}". Expected WxH or WxH:name.`);
        }
        let name = sanitizeName(rawLabel, `vp-${w}x${h}-${idx + 1}`);
        if (seenNames.has(name)) name = `${name}-${idx + 1}`;
        seenNames.add(name);
        return { name, width: w, height: h };
      });
    } else if (arg === "--themes") {
      const val = requireValue(argv, i++, arg);
      const parsed = [];
      for (const raw of val.split(",")) {
        const t = raw.trim();
        if (!t) continue;
        if (t !== "light" && t !== "dark") {
          throw new Error(`Invalid theme "${t}". Allowed themes: light, dark.`);
        }
        if (!parsed.includes(t)) parsed.push(t);
      }
      if (parsed.length === 0) throw new Error("Themes must include light and/or dark.");
      opts.themes = parsed;
    } else if (arg === "--reduced-motion") {
      opts.reducedMotion = true;
    } else if (arg === "--zoom-200") {
      opts.zoom200 = true;
    } else if (arg === "--no-full-page") {
      opts.fullPage = false;
    } else if (arg === "--allow-remote") {
      opts.allowRemote = true;
    } else if (arg === "--wait-ms") {
      const val = Number(requireValue(argv, i++, arg));
      if (!Number.isFinite(val) || val < 0) throw new Error("--wait-ms must be a non-negative number.");
      opts.waitMs = val;
    } else if (arg === "--max-tabs") {
      const val = Number(requireValue(argv, i++, arg));
      if (!Number.isFinite(val) || val < 1) throw new Error("--max-tabs must be a positive integer.");
      opts.maxTabs = Math.floor(val);
    } else if (arg === "--actions") {
      const raw = requireValue(argv, i++, arg);
      const jsonText = fs.existsSync(raw) ? fs.readFileSync(raw, "utf-8") : raw;
      opts.actions = JSON.parse(jsonText);
      if (!Array.isArray(opts.actions)) throw new Error("--actions must be a JSON array of action steps.");
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function printHelp() {
  console.log(`inspect-ui.mjs — Local Chromium CDP UI & WCAG-floor inspector (Node 22+, no npm install)

Usage:
  node inspect-ui.mjs (--file <path.html> | --url <http://localhost:...>) --out <dir> [options]

Options:
  --file <path>          Local HTML file to serve on ephemeral 127.0.0.1 HTTP server
  --root <dir>           Static root directory for --file (default: directory of --file)
  --url <url>            Existing HTTP(S) URL to inspect (loopback by default; pass --allow-remote for remote hosts)
  --allow-remote         Explicitly permit inspecting non-loopback HTTP(S) URLs
  --out <dir>            Output directory for PNG screenshots and report.json (required)
  --viewports <list>     Comma-separated WxH[:name] (default: 1440x900:desktop,768x1024:tablet,390x844:mobile,320x568:reflow320)
  --themes <list>        light,dark via prefers-color-scheme (default: light; use --actions for toggle-only themes)
  --reduced-motion       Also audit animations under prefers-reduced-motion: reduce
  --zoom-200             Also capture & check 200% text-resize stress (WCAG 1.4.4 heuristic)
  --no-full-page         Capture viewport-only screenshots instead of full scrollable page
  --wait-ms <ms>         Settle wait after load/resize (default: 350)
  --max-tabs <n>         Max Tab stops during keyboard focus walk (default: 24)
  --actions <json|file>  JSON array of interactive steps on desktop (can combine click/fill/press in one step)
                         Step keys: { name, click?, fill?, value?, press?, waitMs?, viewport? }
  --browser <path>       Explicit Chromium/Chrome/Edge executable (or set CHROME_BIN)
`);
}

function findInPath(names) {
  const pathEnv = process.env.PATH || "";
  const dirs = pathEnv.split(path.delimiter).filter(Boolean);
  const exts = process.platform === "win32" ? [".exe", ".cmd", ""] : [""];
  for (const dir of dirs) {
    for (const name of names) {
      for (const ext of exts) {
        const candidate = path.join(dir, name + ext);
        try {
          const stat = fs.statSync(candidate);
          if (stat.isFile()) return candidate;
        } catch {}
      }
    }
  }
  return null;
}

function findBrowser(explicitPath) {
  if (explicitPath) {
    if (fs.existsSync(explicitPath)) return explicitPath;
    throw new Error(`Browser binary not found at: ${explicitPath}`);
  }
  const fromPath = findInPath([
    "chromium",
    "chromium-browser",
    "google-chrome",
    "google-chrome-stable",
    "microsoft-edge",
    "msedge",
    "chrome",
  ]);
  if (fromPath) return fromPath;

  const candidates = [
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/microsoft-edge",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error(
    "No local Chromium/Chrome/Edge binary found. Install Chromium or pass --browser / CHROME_BIN."
  );
}

function isInsideRoot(rootReal, targetReal) {
  const rel = path.relative(rootReal, targetReal);
  return rel !== "" && rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel);
}

function startStaticServer(filePath, explicitRoot) {
  const absFile = path.resolve(filePath);
  if (!fs.existsSync(absFile)) {
    throw new Error(`Target HTML file does not exist: ${absFile}`);
  }
  const rootDir = path.resolve(explicitRoot || path.dirname(absFile));
  const rootReal = fs.realpathSync(rootDir);
  const fileReal = fs.realpathSync(absFile);
  if (!isInsideRoot(rootReal, fileReal)) {
    throw new Error(`--file (${absFile}) must reside inside --root (${rootDir}).`);
  }
  const relSegments = path.relative(rootReal, fileReal).split(path.sep);
  const encodedRelPath = relSegments.map(encodeURIComponent).join("/");
  const rawRelPath = relSegments.join("/");

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let reqPath;
      try {
        const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
        reqPath = decodeURIComponent(reqUrl.pathname);
      } catch {
        res.writeHead(400);
        res.end("Bad request");
        return;
      }
      if (reqPath === "/") reqPath = "/" + rawRelPath;
      const safeRel = path.normalize(reqPath).replace(/^([/\\]*\.\.[/\\]?)+/, "").replace(/^[/\\]+/, "");
      const candidatePath = path.resolve(rootReal, safeRel);
      let targetReal;
      try {
        targetReal = fs.realpathSync(candidatePath);
      } catch {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      if (!isInsideRoot(rootReal, targetReal)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      let stat;
      try {
        stat = fs.statSync(targetReal);
      } catch {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      if (!stat.isFile()) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      fs.readFile(targetReal, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        const ext = path.extname(targetReal).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        res.end(data);
      });
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({
        server,
        url: `http://127.0.0.1:${port}/${encodedRelPath}`,
      });
    });
  });
}

class CDPClient {
  constructor(wsUrl, commandTimeoutMs = 30000) {
    this.wsUrl = wsUrl;
    this.commandTimeoutMs = commandTimeoutMs;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.closed = false;
  }

  rejectAll(err) {
    for (const [, entry] of this.pending) {
      clearTimeout(entry.timer);
      entry.reject(err);
    }
    this.pending.clear();
  }

  async connect() {
    if (typeof WebSocket === "undefined") {
      throw new Error("Node 22+ built-in WebSocket is required to run inspect-ui.mjs.");
    }
    await new Promise((resolve, reject) => {
      let opened = false;
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener("open", () => {
        opened = true;
        resolve();
      });
      this.ws.addEventListener("error", (err) => {
        const e = new Error(`CDP WebSocket error: ${err?.message || "connection failed"}`);
        if (!opened) reject(e);
        this.rejectAll(e);
      });
      this.ws.addEventListener("close", () => {
        this.closed = true;
        this.rejectAll(new Error("CDP WebSocket closed unexpectedly."));
      });
      this.ws.addEventListener("message", (event) => {
        const msg = JSON.parse(String(event.data));
        if (msg.id && this.pending.has(msg.id)) {
          const entry = this.pending.get(msg.id);
          clearTimeout(entry.timer);
          this.pending.delete(msg.id);
          if (msg.error) entry.reject(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
          else entry.resolve(msg.result);
        } else if (msg.method && this.listeners.has(msg.method)) {
          for (const fn of [...this.listeners.get(msg.method)]) fn(msg.params);
        }
      });
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
    return () => {
      const list = this.listeners.get(method);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx !== -1) list.splice(idx, 1);
    };
  }

  send(method, params = {}) {
    if (this.closed) {
      return Promise.reject(new Error(`Cannot send ${method}: CDP connection is closed.`));
    }
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP command timed out after ${this.commandTimeoutMs}ms: ${method}`));
      }, this.commandTimeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    this.closed = true;
    try {
      this.ws?.close();
    } catch {}
  }
}

async function launchChromium(browserPath, tmpDir) {
  const cfgDir = path.join(tmpDir, "xdg-config");
  const cacheDir = path.join(tmpDir, "xdg-cache");
  const xdgDataDir = path.join(tmpDir, "xdg-data");
  const dataDir = path.join(tmpDir, "user-data");
  fs.mkdirSync(cfgDir, { recursive: true });
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.mkdirSync(xdgDataDir, { recursive: true });
  fs.mkdirSync(dataDir, { recursive: true });

  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-crash-reporter",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-address=127.0.0.1",
    "--remote-debugging-port=0",
    `--user-data-dir=${dataDir}`,
    "about:blank",
  ];

  // Ignore stdout to prevent pipe-buffer deadlock; read stderr only until DevTools wsUrl is printed
  const proc = spawn(browserPath, args, {
    env: {
      ...process.env,
      XDG_CONFIG_HOME: cfgDir,
      XDG_CACHE_HOME: cacheDir,
      XDG_DATA_HOME: xdgDataDir,
    },
    stdio: ["ignore", "ignore", "pipe"],
  });

  const wsUrl = await new Promise((resolve, reject) => {
    let stderrBuf = "";
    let settled = false;

    const onStderr = (chunk) => {
      if (settled) return;
      stderrBuf += chunk.toString();
      if (stderrBuf.length > 65536) stderrBuf = stderrBuf.slice(-32768);
      const match = stderrBuf.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/[^\s]+)/);
      if (match) {
        settled = true;
        clearTimeout(timer);
        proc.stderr.off("data", onStderr);
        proc.stderr.resume();
        resolve(match[1]);
      }
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      proc.stderr.off("data", onStderr);
      try { proc.kill("SIGKILL"); } catch {}
      reject(new Error(`Timed out waiting for Chromium DevTools endpoint.\n${stderrBuf}`));
    }, 15000);

    proc.stderr.on("data", onStderr);
    proc.on("exit", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(new Error(`Chromium exited early with code ${code}.\n${stderrBuf}`));
    });
  });

  const port = Number(new URL(wsUrl).port);
  return { proc, port };
}

async function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function navigateAndSettle(cdp, targetUrl, waitMs) {
  // Bounce through about:blank first so repeated navigations (especially hash routes like /#/app)
  // always trigger a full fresh document load, HTTP status capture, and Page.loadEventFired.
  await cdp.send("Page.navigate", { url: "about:blank" });

  let mainFrameId = null;
  let mainDocStatus = null;
  let loadResolved = false;

  let resolveLoad;
  let loadTimer = null;
  const loadPromise = new Promise((res) => {
    resolveLoad = () => {
      if (!loadResolved) {
        loadResolved = true;
        if (loadTimer) clearTimeout(loadTimer);
        res();
      }
    };
  });

  const offLoad = cdp.on("Page.loadEventFired", () => resolveLoad());
  const offResp = cdp.on("Network.responseReceived", (p) => {
    if (p.type === "Document" && (!mainFrameId || p.frameId === mainFrameId)) {
      mainDocStatus = p.response?.status ?? mainDocStatus;
    }
  });

  try {
    const navRes = await cdp.send("Page.navigate", { url: targetUrl });
    mainFrameId = navRes?.frameId || null;
    if (navRes?.errorText) {
      throw new Error(`Navigation failed (${navRes.errorText}) for ${targetUrl}`);
    }
    loadTimer = setTimeout(() => resolveLoad(), 15000);
    await loadPromise;
    try {
      await cdp.send("Runtime.evaluate", {
        awaitPromise: true,
        expression: `Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1500))])`,
      });
    } catch {}
    await wait(waitMs);
    const urlRes = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: "window.location.href",
    });
    const finalUrl = urlRes.result?.value || targetUrl;
    let redirectedTo = null;
    try {
      const orig = new URL(targetUrl);
      const fin = new URL(finalUrl);
      if (orig.origin !== fin.origin || orig.pathname !== fin.pathname) {
        redirectedTo = finalUrl;
      }
    } catch {}
    return { httpStatus: mainDocStatus, finalUrl, redirectedTo };
  } finally {
    if (loadTimer) clearTimeout(loadTimer);
    offLoad();
    offResp();
  }
}

const AUDIT_SCRIPT = `(() => {
  function isVisuallyHiddenSR(el, style, rect) {
    if (style.clip === 'rect(0px, 0px, 0px, 0px)' || style.clip === 'rect(0, 0, 0, 0)') return true;
    if (style.clipPath && style.clipPath.includes('inset(50%)')) return true;
    if (rect.width <= 1.5 && rect.height <= 1.5 && style.overflow === 'hidden') return true;
    return false;
  }
  function isVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0.5 || rect.height <= 0.5) return false;
    if (isVisuallyHiddenSR(el, style, rect)) return false;
    let cur = el.parentElement;
    while (cur && cur.nodeType === 1) {
      const pst = getComputedStyle(cur);
      if (pst.display === 'none' || pst.visibility === 'hidden' || parseFloat(pst.opacity) === 0) return false;
      cur = cur.parentElement;
    }
    return true;
  }
  function visibleAccessibleText(root) {
    let out = '';
    const walk = (node) => {
      if (node.nodeType === 3) {
        out += node.textContent;
        return;
      }
      if (node.nodeType !== 1) return;
      const tag = node.tagName.toUpperCase();
      if (tag === 'STYLE' || tag === 'SCRIPT' || tag === 'TEMPLATE') return;
      if (node.getAttribute('aria-hidden') === 'true') return;
      const st = getComputedStyle(node);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      if (tag === 'IMG') {
        const alt = node.getAttribute('alt');
        if (alt) out += ' ' + alt + ' ';
        return;
      }
      if (tag === 'SVG') {
        const aria = node.getAttribute('aria-label');
        const titleEl = node.querySelector('title');
        if (aria) out += ' ' + aria + ' ';
        else if (titleEl && titleEl.textContent) out += ' ' + titleEl.textContent + ' ';
        return;
      }
      for (const child of node.childNodes) walk(child);
    };
    walk(root);
    return out.trim().replace(/\\s+/g, ' ');
  }
  function shortSelector(el) {
    if (!el || !el.tagName) return 'unknown';
    let s = el.tagName.toLowerCase();
    if (el.id) return s + '#' + el.id;
    const cls = typeof el.className === 'string'
      ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2).join('.')
      : '';
    if (cls) s += '.' + cls;
    const txt = (visibleAccessibleText(el) || el.getAttribute('aria-label') || '').slice(0, 32);
    return txt ? s + '("' + txt + '")' : s;
  }

  // Single reused 1x1 canvas for CSS Color 4 (oklch, oklab, color-mix, display-p3, light-dark) resolution
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 1;
  colorCanvas.height = 1;
  const colorCtx = colorCanvas.getContext('2d', { willReadFrequently: true });
  const colorCache = new Map();

  function parseColor(str) {
    if (!str || str === 'transparent' || str === 'rgba(0, 0, 0, 0)') return { r: 0, g: 0, b: 0, a: 0 };
    if (colorCache.has(str)) return colorCache.get(str);
    let parsed = null;
    const m = str.match(/^rgba?\\(\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)(?:\\s*,\\s*(\\d+(?:\\.\\d+)?))?\\s*\\)$/);
    if (m) {
      parsed = { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
    } else if (/^#[0-9a-f]{6}$/i.test(str)) {
      parsed = {
        r: parseInt(str.slice(1, 3), 16),
        g: parseInt(str.slice(3, 5), 16),
        b: parseInt(str.slice(5, 7), 16),
        a: 1,
      };
    } else if (colorCtx) {
      colorCtx.clearRect(0, 0, 1, 1);
      colorCtx.fillStyle = 'rgba(0, 0, 0, 0)';
      colorCtx.fillStyle = str;
      colorCtx.fillRect(0, 0, 1, 1);
      const data = colorCtx.getImageData(0, 0, 1, 1).data;
      parsed = { r: data[0], g: data[1], b: data[2], a: data[3] / 255 };
    }
    colorCache.set(str, parsed);
    return parsed;
  }

  let rootCanvasColor = { r: 255, g: 255, b: 255, a: 1 };
  try {
    const probe = document.createElement('span');
    probe.style.cssText = 'position:fixed;width:0;height:0;visibility:hidden;background-color:Canvas;';
    document.documentElement.appendChild(probe);
    const probeColor = parseColor(getComputedStyle(probe).backgroundColor);
    probe.remove();
    if (probeColor && probeColor.a >= 0.99) rootCanvasColor = probeColor;
  } catch {}

  function composite(fg, bg) {
    const a = fg.a + bg.a * (1 - fg.a);
    if (a === 0) return { r: 255, g: 255, b: 255, a: 0 };
    return {
      r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
      g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
      b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
      a,
    };
  }
  function relLum({ r, g, b }) {
    const toLin = (c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  }
  function contrastRatio(c1, c2) {
    const l1 = relLum(c1);
    const l2 = relLum(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function resolveBgAndOpacity(el) {
    // Walk full chain up to root: collect layers and check if an ancestor with its own background uses opacity < 1
    const chain = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const st = getComputedStyle(cur);
      const op = parseFloat(st.opacity);
      const effOp = Number.isFinite(op) ? op : 1;
      if (st.backgroundImage && st.backgroundImage !== 'none') {
        return { manual: true, reason: 'background-image/gradient' };
      }
      const c = parseColor(st.backgroundColor);
      chain.push({ el: cur, bg: c, op: effOp });
      cur = cur.parentElement;
    }
    // Check if an opaque inner background sits inside a translucent ancestor stacking context (requires group compositing)
    let bg = rootCanvasColor;
    let effectiveOpacity = 1;
    let hasOpaqueChildBelowTranslucent = false;
    for (let i = chain.length - 1; i >= 0; i--) {
      const item = chain[i];
      if (item.op < 0.999) {
        effectiveOpacity *= item.op;
        for (let j = i - 1; j >= 0; j--) {
          if (chain[j].bg && chain[j].bg.a > 0) {
            hasOpaqueChildBelowTranslucent = true;
            break;
          }
        }
      }
      if (item.bg && item.bg.a > 0) {
        bg = composite({ r: item.bg.r, g: item.bg.g, b: item.bg.b, a: item.bg.a * effectiveOpacity }, bg);
      }
    }
    if (hasOpaqueChildBelowTranslucent) {
      return { manual: true, reason: 'nested-translucent-stacking-context' };
    }
    return { manual: false, color: bg, effectiveOpacity };
  }
  function accessibleName(el) {
    const ariaLabel = el.getAttribute('aria-label');
    if (ariaLabel && ariaLabel.trim()) return ariaLabel.trim();
    const labelledBy = el.getAttribute('aria-labelledby');
    if (labelledBy) {
      const parts = labelledBy.split(/\\s+/).map(id => {
        const ref = document.getElementById(id);
        return ref ? visibleAccessibleText(ref) : '';
      }).filter(Boolean);
      if (parts.length) return parts.join(' ');
    }
    if (el.id) {
      const lbl = document.querySelector('label[for="' + CSS.escape(el.id) + '"]');
      if (lbl && visibleAccessibleText(lbl)) return visibleAccessibleText(lbl);
    }
    const parentLabel = el.closest('label');
    if (parentLabel && visibleAccessibleText(parentLabel)) return visibleAccessibleText(parentLabel);
    if (el.tagName === 'INPUT' && ['submit', 'button', 'reset'].includes(el.type) && el.value) return el.value.trim();
    const txt = visibleAccessibleText(el);
    if (txt) return txt;
    const title = el.getAttribute('title');
    if (title && title.trim()) return title.trim();
    return '';
  }

  const findings = {
    horizontalOverflow: null,
    viewportZoomLock: null,
    landmarks: {
      lang: document.documentElement.getAttribute('lang') || null,
      title: document.title || null,
      mainCount: Array.from(document.querySelectorAll('main, [role="main"]')).filter(isVisible).length,
      h1Count: Array.from(document.querySelectorAll('h1')).filter(isVisible).length,
      headingSkips: [],
    },
    missingAccessibleNames: [],
    unlabeledInputs: [],
    nonSemanticClickables: [],
    positiveTabindex: [],
    imageIssues: [],
    smallTargets: [],
    clippedInnerContainers: [],
    scrollableInnerContainers: [],
    nestedBoxedContainers: [],
    wrappedButtons: [],
    aboveTheFold: null,
    visualNoiseSignals: null,
    contrastFailures: [],
    contrastManualReviewCount: 0,
  };

  // 1b. Clipped inner containers (overflowX hidden/clip) separated from intentional 2D scroll wrappers (auto/scroll)
  for (const el of document.querySelectorAll('table, [role="table"], section, main > div, dialog, form')) {
    if (!isVisible(el)) continue;
    const st = getComputedStyle(el);
    if (el.scrollWidth > el.clientWidth + 4) {
      const entry = {
        selector: shortSelector(el),
        overflowX: st.overflowX,
        scrollWidth: Math.round(el.scrollWidth),
        clientWidth: Math.round(el.clientWidth),
      };
      if (['hidden', 'clip'].includes(st.overflowX) && findings.clippedInnerContainers.length < 6) {
        findings.clippedInnerContainers.push(entry);
      } else if (['auto', 'scroll'].includes(st.overflowX) && findings.scrollableInnerContainers.length < 6) {
        findings.scrollableInnerContainers.push(entry);
      }
    }
  }

  // 1c. Advisory nesting-doll detector
  function isBoxedCardContainer(el) {
    if (!el || !isVisible(el)) return false;
    const tag = el.tagName;
    if (!['DIV', 'SECTION', 'ARTICLE', 'ASIDE', 'FIELDSET', 'LI'].includes(tag)) return false;
    if (el.matches('[role="button"], [role="tab"], [role="dialog"], [role="alert"], [role="status"]')) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 64) return false;
    const st = getComputedStyle(el);
    const padX = (parseFloat(st.paddingLeft) || 0) + (parseFloat(st.paddingRight) || 0);
    const padY = (parseFloat(st.paddingTop) || 0) + (parseFloat(st.paddingBottom) || 0);
    if (padX < 12 || padY < 12) return false;
    const hasFullBorder =
      parseFloat(st.borderTopWidth) >= 1 &&
      parseFloat(st.borderRightWidth) >= 1 &&
      parseFloat(st.borderBottomWidth) >= 1 &&
      parseFloat(st.borderLeftWidth) >= 1 &&
      st.borderTopStyle !== 'none' &&
      st.borderTopColor !== 'rgba(0, 0, 0, 0)' &&
      st.borderTopColor !== 'transparent';
    const hasShadow = st.boxShadow && st.boxShadow !== 'none';
    return hasFullBorder || hasShadow;
  }
  const mainScope = document.querySelector('main') || document.body;
  for (const el of mainScope.querySelectorAll('div, section, article, aside, fieldset, li')) {
    if (!isBoxedCardContainer(el)) continue;
    let boxedAncestors = [];
    let cur = el.parentElement;
    while (cur && cur !== mainScope && cur !== document.body) {
      if (isBoxedCardContainer(cur)) boxedAncestors.push(cur);
      cur = cur.parentElement;
    }
    if (boxedAncestors.length >= 1) {
      const totalPadX = [el, ...boxedAncestors].reduce((acc, node) => {
        const s = getComputedStyle(node);
        return acc + (parseFloat(s.paddingLeft) || 0) + (parseFloat(s.paddingRight) || 0);
      }, 0);
      findings.nestedBoxedContainers.push({
        depth: boxedAncestors.length + 1,
        inner: shortSelector(el),
        outer: shortSelector(boxedAncestors[0]),
        compoundedHorizontalPaddingPx: Math.round(totalPadX),
      });
      if (findings.nestedBoxedContainers.length >= 6) break;
    }
  }

  // 1d. Wrapped single-label buttons (handles nested <span> labels alongside icons)
  for (const btn of document.querySelectorAll('button, a[role="button"]')) {
    if (!isVisible(btn)) continue;
    if (btn.querySelector('div, p, h1, h2, h3, h4, ul, table')) continue;
    const text = visibleAccessibleText(btn);
    if (!text || text.length > 40) continue;
    const range = document.createRange();
    const walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
    let wrapped = false;
    let node;
    while ((node = walker.nextNode())) {
      if (!node.textContent.trim()) continue;
      if (node.parentElement?.closest('[aria-hidden="true"], svg, style, script')) continue;
      range.selectNodeContents(node);
      if (range.getClientRects().length > 1) {
        wrapped = true;
        break;
      }
    }
    if (wrapped && findings.wrappedButtons.length < 8) {
      const r = btn.getBoundingClientRect();
      findings.wrappedButtons.push({
        selector: shortSelector(btn),
        width: Math.round(r.width),
        height: Math.round(r.height),
      });
    }
  }

  // 1e. Above-the-fold chrome ratio & visual-noise telemetry
  const headerEl = document.querySelector('header, [role="banner"]');
  const headerHeight = headerEl && isVisible(headerEl) ? Math.round(headerEl.getBoundingClientRect().height) : 0;
  const h1El = document.querySelector('h1');
  const h1VisibleAboveFold = Boolean(h1El && isVisible(h1El) && h1El.getBoundingClientRect().top < window.innerHeight);
  let primaryControlAboveFold = false;
  for (const c of mainScope.querySelectorAll('button, a[href], input:not([type="hidden"])')) {
    if (!isVisible(c)) continue;
    if (c.getBoundingClientRect().top < window.innerHeight - 24) {
      primaryControlAboveFold = true;
      break;
    }
  }
  findings.aboveTheFold = {
    headerHeightPx: headerHeight,
    headerViewportPct: Math.round((headerHeight / Math.max(window.innerHeight, 1)) * 100),
    h1VisibleAboveFold,
    primaryControlAboveFold,
  };
  let boxedCount = 0;
  let pillCount = 0;
  for (const el of mainScope.querySelectorAll('*')) {
    if (!isVisible(el)) continue;
    if (isBoxedCardContainer(el)) boxedCount++;
    const r = el.getBoundingClientRect();
    if (r.height >= 14 && r.height <= 34 && r.width >= 24 && r.width <= 260 && !['BUTTON', 'INPUT', 'SELECT', 'A'].includes(el.tagName)) {
      const st = getComputedStyle(el);
      const rad = parseFloat(st.borderTopLeftRadius) || 0;
      const hasBg = st.backgroundColor && st.backgroundColor !== 'rgba(0, 0, 0, 0)' && st.backgroundColor !== 'transparent';
      if (rad >= r.height * 0.45 && (hasBg || parseFloat(st.borderTopWidth) >= 1)) pillCount++;
    }
  }
  findings.visualNoiseSignals = {
    boxedContainersInMain: boxedCount,
    pillBadgesInMain: pillCount,
  };

  // 1. Horizontal overflow
  const docScrollW = document.documentElement.scrollWidth;
  if (docScrollW > window.innerWidth + 1) {
    const culprits = [];
    for (const el of document.querySelectorAll('body *')) {
      if (!isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 2 || r.left < -2) {
        culprits.push({ selector: shortSelector(el), left: Math.round(r.left), right: Math.round(r.right) });
        if (culprits.length >= 6) break;
      }
    }
    findings.horizontalOverflow = { scrollWidth: docScrollW, innerWidth: window.innerWidth, culprits };
  }

  // 2. Viewport meta zoom lock
  const vpMeta = document.querySelector('meta[name="viewport"]')?.getAttribute('content') || '';
  if (/user-scalable\\s*=\\s*(no|0)/i.test(vpMeta) || /maximum-scale\\s*=\\s*1(\\.0+)?(\\b|,)/i.test(vpMeta)) {
    findings.viewportZoomLock = vpMeta;
  }

  // 3. Heading outline
  let prevLevel = 0;
  for (const h of document.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    if (!isVisible(h)) continue;
    const lvl = Number(h.tagName[1]);
    if (prevLevel > 0 && lvl > prevLevel + 1) {
      findings.landmarks.headingSkips.push({ from: 'h' + prevLevel, to: 'h' + lvl, selector: shortSelector(h) });
    }
    prevLevel = lvl;
  }

  // 4. Interactive controls: accessible names & target size (includes ARIA widget roles)
  const interactiveSel = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="switch"], [role="checkbox"], [role="combobox"], [role="slider"]';
  for (const el of document.querySelectorAll(interactiveSel)) {
    if (!isVisible(el)) continue;
    if (el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true' || el.getAttribute('aria-hidden') === 'true') continue;
    const name = accessibleName(el);
    if (!name) {
      findings.missingAccessibleNames.push(shortSelector(el));
    }
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName) && !['submit', 'button', 'reset'].includes(el.type)) {
      const hasLabel = (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) ||
        el.closest('label') || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
      if (!hasLabel) findings.unlabeledInputs.push(shortSelector(el));
    }
    const isInlineLink = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li, td, dd, blockquote');
    if (!isInlineLink) {
      const r = el.getBoundingClientRect();
      let effW = r.width;
      let effH = r.height;
      if (el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio')) {
        const assocLabel = el.closest('label') || (el.id ? document.querySelector('label[for="' + CSS.escape(el.id) + '"]') : null);
        if (assocLabel && isVisible(assocLabel)) {
          const lr = assocLabel.getBoundingClientRect();
          effW = Math.max(effW, lr.width);
          effH = Math.max(effH, lr.height);
        }
      }
      if (effW < 23.5 || effH < 23.5) {
        findings.smallTargets.push({
          selector: shortSelector(el),
          width: Math.round(effW),
          height: Math.round(effH),
        });
      }
    }
  }

  // 5. Non-semantic clickables (avoid flagging descendants inheriting cursor:pointer from an already-flagged container) & positive tabindex
  const flaggedClickables = new Set();
  for (const el of document.querySelectorAll('div, span, li, p, img')) {
    if (!isVisible(el)) continue;
    const hasOnClick = el.hasAttribute('onclick');
    const st = getComputedStyle(el);
    const hasRole = el.hasAttribute('role');
    const insideNative = el.closest('a, button, label, summary, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="switch"]');
    if (insideNative || el.closest('svg')) continue;
    if (hasOnClick || (st.cursor === 'pointer' && !hasRole)) {
      // Skip if an ancestor already carries cursor:pointer or onclick (prevents child spam)
      let inherited = false;
      let p = el.parentElement;
      while (p && p !== document.body) {
        if (flaggedClickables.has(p) || p.hasAttribute('onclick') || getComputedStyle(p).cursor === 'pointer') {
          inherited = true;
          break;
        }
        p = p.parentElement;
      }
      if (inherited && !hasOnClick) continue;
      flaggedClickables.add(el);
      if (findings.nonSemanticClickables.length < 10) {
        findings.nonSemanticClickables.push({ selector: shortSelector(el), reason: hasOnClick ? 'inline onclick' : 'cursor:pointer without native/ARIA semantics' });
      }
    }
  }
  for (const el of document.querySelectorAll('[tabindex]')) {
    const ti = Number(el.getAttribute('tabindex'));
    if (ti > 0) findings.positiveTabindex.push({ selector: shortSelector(el), tabindex: ti });
  }

  // 6. Images
  for (const img of document.querySelectorAll('img')) {
    if (!img.hasAttribute('alt')) {
      findings.imageIssues.push({ selector: shortSelector(img), issue: 'missing alt attribute' });
    }
    if (isVisible(img) && img.complete && img.naturalWidth === 0) {
      findings.imageIssues.push({ selector: shortSelector(img), issue: 'broken image (naturalWidth=0)' });
    }
  }

  // 7. Rendered contrast checks on leaf text elements (includes div/code/strong/etc., excludes non-text inputs)
  const textSel = 'h1,h2,h3,h4,h5,h6,p,div,a,button,label,span,strong,em,code,pre,legend,summary,figcaption,caption,blockquote,li,td,th,dt,dd,small,input,select,textarea';
  const nonTextInputTypes = new Set(['checkbox', 'radio', 'range', 'color', 'file', 'image', 'hidden']);
  const textChecked = new Set();
  for (const el of document.querySelectorAll(textSel)) {
    if (!isVisible(el) || textChecked.has(el)) continue;
    if (el.tagName === 'INPUT' && nonTextInputTypes.has((el.type || '').toLowerCase())) continue;
    const directText = Array.from(el.childNodes)
      .filter(n => n.nodeType === 3 && n.textContent.trim().length > 0)
      .map(n => n.textContent.trim())
      .join(' ');
    if (!directText && !['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) continue;
    if (el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true') continue;
    textChecked.add(el);
    const st = getComputedStyle(el);
    const fgRaw = parseColor(st.color);
    const bgRes = resolveBgAndOpacity(el);
    if (!fgRaw || bgRes.manual) {
      findings.contrastManualReviewCount++;
      continue;
    }
    const fgEffective = { r: fgRaw.r, g: fgRaw.g, b: fgRaw.b, a: fgRaw.a * bgRes.effectiveOpacity };
    const fg = fgEffective.a < 1 ? composite(fgEffective, bgRes.color) : fgEffective;
    const ratio = contrastRatio(fg, bgRes.color);
    const fontSize = parseFloat(st.fontSize) || 16;
    const fontWeight = parseInt(st.fontWeight, 10) || 400;
    const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
    const threshold = isLarge ? 3.0 : 4.5;
    if (ratio < threshold - 0.01) {
      findings.contrastFailures.push({
        selector: shortSelector(el),
        ratio: Number(ratio.toFixed(2)),
        required: threshold,
        fontSize: Math.round(fontSize),
        color: st.color,
        background: 'rgb(' + Math.round(bgRes.color.r) + ',' + Math.round(bgRes.color.g) + ',' + Math.round(bgRes.color.b) + ')',
      });
    }
  }

  return findings;
})()`;

async function runKeyboardWalk(cdp, maxTabs) {
  // Snapshot resting focus-indicator styles before tabbing so elevated elements with
  // static box-shadow + outline:none are caught, and custom focus rings are recognized accurately.
  await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      window.scrollTo(0, 0);
      const restMap = new WeakMap();
      for (const el of document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex], [role="button"], [role="link"], [role="tab"]')) {
        const st = getComputedStyle(el);
        restMap.set(el, {
          boxShadow: st.boxShadow,
          borderColor: st.borderTopColor + '|' + st.borderRightColor + '|' + st.borderBottomColor + '|' + st.borderLeftColor,
          backgroundColor: st.backgroundColor,
        });
      }
      window.__inspectRestStyles = restMap;
      window.__inspectTabSeen = new WeakSet();
    })()`,
  });

  const stops = [];
  const obscured = [];
  const missingFocusStyle = [];

  for (let i = 0; i < maxTabs; i++) {
    await cdp.send("Input.dispatchKeyEvent", {
      type: "rawKeyDown",
      key: "Tab",
      code: "Tab",
      windowsVirtualKeyCode: 9,
      nativeVirtualKeyCode: 9,
    });
    await cdp.send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Tab",
      code: "Tab",
      windowsVirtualKeyCode: 9,
      nativeVirtualKeyCode: 9,
    });
    await wait(35);

    const evalRes = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `(() => {
        const el = document.activeElement;
        if (!el || el === document.body || el === document.documentElement) return null;
        if (window.__inspectTabSeen && window.__inspectTabSeen.has(el)) return { repeated: true };
        window.__inspectTabSeen?.add(el);
        const st = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        const rest = window.__inspectRestStyles?.get(el);
        const hasVisibleOutline = st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) > 0 && st.outlineColor !== 'rgba(0, 0, 0, 0)';
        const borderSig = st.borderTopColor + '|' + st.borderRightColor + '|' + st.borderBottomColor + '|' + st.borderLeftColor;
        const shadowChanged = rest ? st.boxShadow !== rest.boxShadow : (st.boxShadow && st.boxShadow !== 'none');
        const borderChanged = rest ? borderSig !== rest.borderColor : false;
        const bgChanged = rest ? st.backgroundColor !== rest.backgroundColor : false;
        let coveredBy = null;
        // Only check sticky-chrome occlusion when element center is actually inside viewport
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        if (rect.width > 0 && rect.height > 0 && cx > 0 && cx < window.innerWidth && cy > 0 && cy < window.innerHeight) {
          const topEl = document.elementFromPoint(cx, cy);
          if (topEl && !el.contains(topEl) && !topEl.contains(el)) {
            let cur = topEl;
            while (cur && cur.nodeType === 1) {
              const pos = getComputedStyle(cur).position;
              if (pos === 'fixed' || pos === 'sticky') {
                coveredBy = cur.tagName.toLowerCase() + (cur.id ? '#' + cur.id : '');
                break;
              }
              cur = cur.parentElement;
            }
          }
        }
        const assocLabel = (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')?.textContent) || el.closest('label')?.textContent || '';
        const label = (el.getAttribute('aria-label') || assocLabel || el.innerText || el.name || '').trim().replace(/\\s+/g, ' ').slice(0, 40);
        return {
          repeated: false,
          tag: el.tagName.toLowerCase(),
          label,
          focusVisibleMatches: el.matches(':focus-visible'),
          hasIndicator: hasVisibleOutline || shadowChanged || borderChanged || bgChanged,
          outline: st.outlineStyle + ' ' + st.outlineWidth,
          coveredBy,
        };
      })()`,
    });

    const info = evalRes.result?.value;
    if (!info || info.repeated) break;
    stops.push(info);
    if (info.focusVisibleMatches && !info.hasIndicator) {
      missingFocusStyle.push(`${info.tag}("${info.label}") [${info.outline}]`);
    }
    if (info.coveredBy) {
      obscured.push({ element: `${info.tag}("${info.label}")`, coveredBy: info.coveredBy });
    }
  }

  return {
    tabStopsSampled: stops.length,
    missingFocusIndicator: missingFocusStyle,
    obscuredByStickyChrome: obscured,
  };
}

async function runReducedMotionCheck(cdp, targetUrl, theme, waitMs) {
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-color-scheme", value: theme || "light" },
      { name: "prefers-reduced-motion", value: "reduce" },
    ],
  });
  await navigateAndSettle(cdp, targetUrl, waitMs);
  const res = await cdp.send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => {
      const running = [];
      for (const anim of document.getAnimations()) {
        if (anim.playState !== 'running') continue;
        const timing = anim.effect?.getTiming?.() || {};
        const dur = typeof timing.duration === 'number' ? timing.duration : 0;
        if (dur > 50 || timing.iterations === Infinity) {
          running.push({
            animationName: anim.animationName || anim.transitionProperty || 'web-animation',
            durationMs: dur,
            iterations: timing.iterations === Infinity ? 'infinite' : timing.iterations,
          });
        }
      }
      return { runningAnimationsUnderReducedMotion: running };
    })()`,
  });
  await cdp.send("Emulation.setEmulatedMedia", { features: [] });
  return res.result?.value || { runningAnimationsUnderReducedMotion: [] };
}

function sanitizeTargetLabel(opts, targetUrl) {
  if (!opts.file) return targetUrl;
  const abs = path.resolve(opts.file);
  const rel = path.relative(process.cwd(), abs);
  if (rel && rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel)) {
    return rel.split(path.sep).join("/");
  }
  return path.basename(abs);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  if (opts.url && opts.file) {
    throw new Error("Specify either --file or --url, not both.");
  }
  if ((!opts.url && !opts.file) || !opts.out) {
    printHelp();
    process.exit(1);
  }
  if (opts.url) {
    let parsedUrl;
    try {
      parsedUrl = new URL(opts.url);
    } catch {
      throw new Error(`Invalid --url: ${opts.url}`);
    }
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      throw new Error(`--url must use http:// or https:// (got ${parsedUrl.protocol}). Use --file for local HTML files.`);
    }
    if (!opts.allowRemote && !isLoopbackHost(parsedUrl.hostname)) {
      throw new Error(
        `Refusing to inspect non-loopback host "${parsedUrl.hostname}" with --no-sandbox unless --allow-remote is explicitly passed.`
      );
    }
  }

  const outDir = path.resolve(opts.out);
  fs.mkdirSync(outDir, { recursive: true });
  const browserPath = findBrowser(opts.browser);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "inspect-ui-"));

  let staticSrv = null;
  let chromeProc = null;
  let cdp = null;
  let cleanedUp = false;

  const cleanup = async () => {
    if (cleanedUp) return;
    cleanedUp = true;
    try { cdp?.close(); } catch {}
    try { staticSrv?.server?.closeAllConnections?.(); } catch {}
    try { staticSrv?.server?.close(); } catch {}
    if (chromeProc && chromeProc.exitCode === null) {
      const exited = new Promise((res) => chromeProc.once("exit", res));
      try { chromeProc.kill("SIGTERM"); } catch {}
      await Promise.race([exited, wait(1000)]);
      if (chromeProc.exitCode === null) {
        try { chromeProc.kill("SIGKILL"); } catch {}
        await Promise.race([exited, wait(300)]);
      }
    }
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
  };
  process.on("SIGINT", () => { cleanup().finally(() => process.exit(130)); });
  process.on("SIGTERM", () => { cleanup().finally(() => process.exit(143)); });

  try {
    let targetUrl = opts.url;
    if (opts.file) {
      staticSrv = await startStaticServer(opts.file, opts.root);
      targetUrl = staticSrv.url;
    }

    const launched = await launchChromium(browserPath, tmpDir);
    chromeProc = launched.proc;

    const targetsResp = await fetch(`http://127.0.0.1:${launched.port}/json/list`);
    const targets = await targetsResp.json();
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error("Could not find page WebSocket debugger URL.");
    }

    cdp = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Network.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Log.enable");

    const consoleErrors = [];
    const pageExceptions = [];
    cdp.on("Runtime.exceptionThrown", (p) => {
      pageExceptions.push(p.exceptionDetails?.text || "Uncaught exception");
    });
    cdp.on("Runtime.consoleAPICalled", (p) => {
      if (p.type === "error") {
        consoleErrors.push(p.args.map((a) => a.value ?? a.description ?? "").join(" "));
      }
    });
    cdp.on("Log.entryAdded", (p) => {
      if (p.entry?.level === "error") {
        const txt = p.entry.text || "Browser log error";
        const src = p.entry.url ? ` (${p.entry.url})` : "";
        consoleErrors.push(`${txt}${src}`);
      }
    });

    const report = {
      tool: "design-engineering/inspect-ui.mjs",
      timestamp: new Date().toISOString(),
      browser: path.basename(browserPath),
      target: sanitizeTargetLabel(opts, targetUrl),
      themesTested: opts.themes,
      themeEmulationNote: "Themes are emulated via prefers-color-scheme; toggle-only .dark/data-theme apps require --actions.",
      passes: [],
      actionStates: [],
      keyboardWalk: null,
      reducedMotion: null,
      consoleErrors,
      pageExceptions,
      manualChecksRequired: [
        "Screen reader verification (VoiceOver / TalkBack / NVDA / JAWS / Orca): live regions, dialog focus trapping/restoration, semantic clarity",
        "Meaningful quality of alt text, labels, headings, and inline error recovery copy",
        "Color-only meaning check (WCAG 1.4.1): confirm status/errors/links use a second non-color cue",
        "Contrast over any gradients, photographs, or translucent overlays flagged for manual review",
        "Single-pointer alternatives for any drag/swipe interactions (WCAG 2.5.7) and real-device touch feel",
        "Visual hierarchy, aesthetic cohesion, task usability, and domain appropriateness (direct visual review of screenshots)",
      ],
    };

    const fullScreenshotPaths = new Map();
    const hasDesktopViewport = opts.viewports.some((v) => v.width >= 1024);

    for (const theme of opts.themes) {
      await cdp.send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-color-scheme", value: theme }],
      });

      for (let vpIdx = 0; vpIdx < opts.viewports.length; vpIdx++) {
        const vp = opts.viewports[vpIdx];
        await cdp.send("Emulation.setDeviceMetricsOverride", {
          width: vp.width,
          height: vp.height,
          deviceScaleFactor: 1,
          mobile: vp.width <= 480,
        });

        const navInfo = await navigateAndSettle(cdp, targetUrl, opts.waitMs);

        const evalRes = await cdp.send("Runtime.evaluate", {
          expression: AUDIT_SCRIPT,
          returnByValue: true,
        });
        if (evalRes.exceptionDetails) {
          throw new Error(`Audit script error: ${evalRes.exceptionDetails.text || JSON.stringify(evalRes.exceptionDetails)}`);
        }
        const audit = evalRes.result?.value || {};

        const shotName = `${vp.name}-${theme}.png`;
        const shotPath = path.join(outDir, shotName);
        const shotData = await cdp.send("Page.captureScreenshot", {
          format: "png",
          captureBeyondViewport: opts.fullPage,
        });
        fs.writeFileSync(shotPath, Buffer.from(shotData.data, "base64"));
        fullScreenshotPaths.set(shotName, shotPath);

        report.passes.push({
          viewport: `${vp.width}x${vp.height}`,
          name: vp.name,
          theme,
          httpStatus: navInfo.httpStatus,
          redirectedTo: navInfo.redirectedTo,
          screenshot: shotName,
          audit,
        });

        if (!report.keyboardWalk && (vp.width >= 1024 || (!hasDesktopViewport && vpIdx === 0))) {
          report.keyboardWalk = await runKeyboardWalk(cdp, opts.maxTabs);
        }
      }

      if (opts.zoom200) {
        await cdp.send("Emulation.setDeviceMetricsOverride", {
          width: 1280,
          height: 800,
          deviceScaleFactor: 1,
          mobile: false,
        });
        const navInfo = await navigateAndSettle(cdp, targetUrl, opts.waitMs);
        const scaleRes = await cdp.send("Runtime.evaluate", {
          returnByValue: true,
          expression: `(() => {
            const rootBefore = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
            const bodyBefore = parseFloat(getComputedStyle(document.body).fontSize) || rootBefore;
            document.documentElement.style.fontSize = (rootBefore * 2) + 'px';
            const bodyAfter = parseFloat(getComputedStyle(document.body).fontSize) || rootBefore;
            return {
              rootBeforePx: Number(rootBefore.toFixed(2)),
              rootAfterPx: Number((rootBefore * 2).toFixed(2)),
              bodyScaled: bodyAfter >= bodyBefore * 1.4,
            };
          })()`,
        });
        await wait(200);
        const evalZoom = await cdp.send("Runtime.evaluate", {
          expression: AUDIT_SCRIPT,
          returnByValue: true,
        });
        if (evalZoom.exceptionDetails) {
          throw new Error(`Zoom audit script error: ${evalZoom.exceptionDetails.text || JSON.stringify(evalZoom.exceptionDetails)}`);
        }
        const shotName = `zoom200-${theme}.png`;
        const shotPath = path.join(outDir, shotName);
        const shotData = await cdp.send("Page.captureScreenshot", {
          format: "png",
          captureBeyondViewport: opts.fullPage,
        });
        fs.writeFileSync(shotPath, Buffer.from(shotData.data, "base64"));
        fullScreenshotPaths.set(shotName, shotPath);
        report.passes.push({
          viewport: "1280x800@200%text",
          name: "zoom200",
          theme,
          httpStatus: navInfo.httpStatus,
          redirectedTo: navInfo.redirectedTo,
          textScaling: scaleRes.result?.value || null,
          screenshot: shotName,
          audit: evalZoom.result?.value || {},
        });
      }
    }

    if (opts.reducedMotion) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      report.reducedMotion = await runReducedMotionCheck(cdp, targetUrl, opts.themes[0], opts.waitMs);
    }

    if (opts.actions && opts.actions.length > 0) {
      await cdp.send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-color-scheme", value: opts.themes[0] || "light" }],
      });
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await navigateAndSettle(cdp, targetUrl, opts.waitMs);

      const seenActionNames = new Set();
      for (let idx = 0; idx < opts.actions.length; idx++) {
        const step = opts.actions[idx];
        let safeName = sanitizeName(step.name, `step-${idx + 1}`);
        if (seenActionNames.has(safeName)) safeName = `${safeName}-${idx + 1}`;
        seenActionNames.add(safeName);

        if (step.viewport) {
          const [vw, vh] = String(step.viewport).split("x").map(Number);
          if (Number.isFinite(vw) && Number.isFinite(vh)) {
            await cdp.send("Emulation.setDeviceMetricsOverride", {
              width: vw,
              height: vh,
              deviceScaleFactor: 1,
              mobile: vw <= 480,
            });
            await wait(120);
          }
        }
        let actionResult = { ok: true };
        // Execute click, fill, and press sequentially so combined steps (e.g. fill + Enter) work cleanly
        if (step.click) {
          const r = await cdp.send("Runtime.evaluate", {
            returnByValue: true,
            expression: `(() => { const el = document.querySelector(${JSON.stringify(step.click)}); if (!el) return { ok: false, error: 'Selector not found: ' + ${JSON.stringify(step.click)} }; el.scrollIntoView({ block: 'center' }); el.click(); return { ok: true }; })()`,
          });
          actionResult = r.result?.value || { ok: false, error: "click evaluation failed" };
        }
        if (actionResult.ok && step.fill) {
          const r = await cdp.send("Runtime.evaluate", {
            returnByValue: true,
            expression: `(() => {
              const el = document.querySelector(${JSON.stringify(step.fill)});
              if (!el) return { ok: false, error: 'Selector not found: ' + ${JSON.stringify(step.fill)} };
              el.focus();
              const val = ${JSON.stringify(step.value ?? "")};
              const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
                : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype
                : HTMLInputElement.prototype;
              const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
              if (setter) setter.call(el, val); else el.value = val;
              el.dispatchEvent(new Event('input', { bubbles: true }));
              el.dispatchEvent(new Event('change', { bubbles: true }));
              return { ok: true };
            })()`,
          });
          actionResult = r.result?.value || { ok: false, error: "fill evaluation failed" };
        }
        if (actionResult.ok && step.press) {
          const keyMap = {
            Escape: { code: "Escape", windowsVirtualKeyCode: 27, type: "rawKeyDown" },
            Enter: { code: "Enter", windowsVirtualKeyCode: 13, type: "keyDown", text: "\r" },
            Tab: { code: "Tab", windowsVirtualKeyCode: 9, type: "rawKeyDown" },
            " ": { code: "Space", windowsVirtualKeyCode: 32, type: "keyDown", text: " " },
            Space: { key: " ", code: "Space", windowsVirtualKeyCode: 32, type: "keyDown", text: " " },
            ArrowDown: { code: "ArrowDown", windowsVirtualKeyCode: 40, type: "rawKeyDown" },
            ArrowUp: { code: "ArrowUp", windowsVirtualKeyCode: 38, type: "rawKeyDown" },
            ArrowLeft: { code: "ArrowLeft", windowsVirtualKeyCode: 37, type: "rawKeyDown" },
            ArrowRight: { code: "ArrowRight", windowsVirtualKeyCode: 39, type: "rawKeyDown" },
            Backspace: { code: "Backspace", windowsVirtualKeyCode: 8, type: "rawKeyDown" },
          };
          const mapped = keyMap[step.press] || {};
          const keyVal = mapped.key || step.press;
          const downType = mapped.type || (keyVal.length === 1 ? "keyDown" : "rawKeyDown");
          const payload = {
            key: keyVal,
            code: mapped.code || step.press,
            ...(mapped.windowsVirtualKeyCode ? { windowsVirtualKeyCode: mapped.windowsVirtualKeyCode } : {}),
            ...(mapped.text ? { text: mapped.text } : (keyVal.length === 1 ? { text: keyVal } : {})),
          };
          await cdp.send("Input.dispatchKeyEvent", { type: downType, ...payload });
          await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: payload.key, code: payload.code, ...(payload.windowsVirtualKeyCode ? { windowsVirtualKeyCode: payload.windowsVirtualKeyCode } : {}) });
        }
        await wait(step.waitMs || 220);

        const evalState = await cdp.send("Runtime.evaluate", {
          expression: AUDIT_SCRIPT,
          returnByValue: true,
        });
        if (evalState.exceptionDetails) {
          throw new Error(`Action audit error: ${evalState.exceptionDetails.text || JSON.stringify(evalState.exceptionDetails)}`);
        }
        const shotName = `action-${safeName}.png`;
        const shotPath = path.join(outDir, shotName);
        const shotData = await cdp.send("Page.captureScreenshot", {
          format: "png",
          captureBeyondViewport: false,
        });
        fs.writeFileSync(shotPath, Buffer.from(shotData.data, "base64"));
        fullScreenshotPaths.set(shotName, shotPath);
        report.actionStates.push({
          name: safeName,
          action: step,
          actionResult,
          screenshot: shotName,
          audit: evalState.result?.value || {},
        });
      }
    }

    const reportPath = path.join(outDir, "report.json");
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    const summary = {
      reportPath,
      screenshots: report.passes.map((p) => ({
        name: `${p.name}-${p.theme}`,
        path: fullScreenshotPaths.get(p.screenshot),
      })),
      issueCountsByPass: report.passes.map((p) => ({
        pass: `${p.name}-${p.theme}`,
        ...(p.httpStatus && p.httpStatus >= 400 ? { httpStatus: p.httpStatus } : {}),
        ...(p.redirectedTo ? { redirectedTo: p.redirectedTo } : {}),
        ...(p.textScaling ? { bodyScaledAt200: p.textScaling.bodyScaled } : {}),
        overflow: Boolean(p.audit.horizontalOverflow),
        zoomLock: Boolean(p.audit.viewportZoomLock),
        missingLang: !p.audit.landmarks?.lang,
        missingMain: (p.audit.landmarks?.mainCount || 0) === 0,
        headingSkips: p.audit.landmarks?.headingSkips?.length || 0,
        missingNames: p.audit.missingAccessibleNames?.length || 0,
        unlabeledInputs: p.audit.unlabeledInputs?.length || 0,
        nonSemanticClickables: p.audit.nonSemanticClickables?.length || 0,
        positiveTabindex: p.audit.positiveTabindex?.length || 0,
        imageIssues: p.audit.imageIssues?.length || 0,
        smallTargets: p.audit.smallTargets?.length || 0,
        clippedInnerContainers: p.audit.clippedInnerContainers?.length || 0,
        scrollableInnerContainers: p.audit.scrollableInnerContainers?.length || 0,
        nestedBoxedContainers: p.audit.nestedBoxedContainers?.length || 0,
        wrappedButtons: p.audit.wrappedButtons?.length || 0,
        aboveTheFold: p.audit.aboveTheFold || null,
        visualNoiseSignals: p.audit.visualNoiseSignals || null,
        contrastFailures: p.audit.contrastFailures?.length || 0,
        contrastManualReview: p.audit.contrastManualReviewCount || 0,
      })),
      actionStates: report.actionStates.map((a) => ({
        name: a.name,
        ok: a.actionResult?.ok ?? true,
        error: a.actionResult?.error || null,
        screenshot: fullScreenshotPaths.get(a.screenshot),
        overflow: Boolean(a.audit.horizontalOverflow),
        missingNames: a.audit.missingAccessibleNames?.length || 0,
        unlabeledInputs: a.audit.unlabeledInputs?.length || 0,
        smallTargets: a.audit.smallTargets?.length || 0,
        clippedInnerContainers: a.audit.clippedInnerContainers?.length || 0,
        contrastFailures: a.audit.contrastFailures?.length || 0,
        nestedBoxedContainers: a.audit.nestedBoxedContainers?.length || 0,
        wrappedButtons: a.audit.wrappedButtons?.length || 0,
      })),
      keyboardWalk: report.keyboardWalk,
      reducedMotion: report.reducedMotion,
      consoleErrors: report.consoleErrors.length,
      pageExceptions: report.pageExceptions.length,
    };
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await cleanup();
  }
}

main().catch((err) => {
  console.error(`inspect-ui error: ${err.message}`);
  process.exit(1);
});
