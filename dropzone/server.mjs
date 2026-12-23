#!/usr/bin/env node
/**
 * Gas City Universal File-to-tmux Dropzone Daemon (`gc tutor dropzone`)
 * Listens strictly on 127.0.0.1 (default :4011) to bridge browser drag-and-drop
 * uploads (.ppt, .pptx, .pdf, .docx, .xlsx, images, audio, video, .zip, code)
 * straight onto native Linux ext4, auto-extracts AI-readable Markdown (.extracted.md),
 * and injects the file path + prompt directly into any Gas City / tmux session.
 */

import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const opts = {
    host: process.env.GC_DROPZONE_HOST || "127.0.0.1",
    port: Number(process.env.GC_DROPZONE_PORT || 4011),
    cityDir: process.env.GC_CITY || path.join(os.homedir(), "gas-city"),
    // Optional, all off by default: a gallery to serve at "/", an extra upload
    // folder for audio, and one page under <city>/private-renders/ to shortcut.
    galleryDir: process.env.GC_GALLERY_FALLBACK_DIR || "",
    audioDir: process.env.GC_DROPZONE_AUDIO_DIR || "",
    screeningRoom: process.env.GC_DROPZONE_SCREENING_ROOM || "",
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--port" && argv[i + 1]) opts.port = Number(argv[++i]);
    else if (a.startsWith("--port=")) opts.port = Number(a.slice(7));
    else if (a === "--host" && argv[i + 1]) opts.host = argv[++i];
    else if (a.startsWith("--host=")) opts.host = a.slice(7);
    else if (a === "--city" && argv[i + 1]) opts.cityDir = argv[++i];
    else if (a.startsWith("--city=")) opts.cityDir = a.slice(7);
    else if (a === "--gallery-dir" && argv[i + 1]) opts.galleryDir = argv[++i];
  }
  return opts;
}

const OPTS = parseArgs(process.argv.slice(2));

// Security guardrail: never bind Dropzone outside loopback unless explicitly forced
if (OPTS.host !== "127.0.0.1" && OPTS.host !== "localhost" && OPTS.host !== "::1") {
  console.error(`[gc-dropzone] Refusing non-loopback bind '${OPTS.host}'; forcing 127.0.0.1 for local security.`);
  OPTS.host = "127.0.0.1";
}

const CITY_UPLOADS_DIR = path.join(OPTS.cityDir, "uploads");
const HISTORY_FILE = path.join(CITY_UPLOADS_DIR, "index.json");
const EXTRACTOR_PY = path.join(__dirname, "extract.py");
const DROPZONE_HTML = path.join(__dirname, "dropzone.html");
const GCDS_DIR = path.join(__dirname, "..", "gcds");
// The page loads only its own files: the same policy City Hall sends.
const PAGE_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'";

// Fixed files behind /dropzone-assets/: the page's own two, and the synced design system.
function dropzoneAsset(pathname) {
  if (pathname === "/dropzone-assets/dropzone.css") return path.join(__dirname, "dropzone.css");
  if (pathname === "/dropzone-assets/dropzone.js") return path.join(__dirname, "dropzone.js");
  if (!pathname.startsWith("/dropzone-assets/gcds/")) return null;
  const file = path.resolve(GCDS_DIR, pathname.slice("/dropzone-assets/gcds/".length));
  return file.startsWith(path.resolve(GCDS_DIR) + path.sep) ? file : null;
}
const MAX_UPLOAD_BYTES = 200 * 1024 * 1024; // 200 MiB

fs.mkdirSync(CITY_UPLOADS_DIR, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

function streamStaticFile(req, res, filePath) {
  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || "application/octet-stream";
  const range = req.headers.range;

  if (range && (ext === ".mp4" || ext === ".mp3" || ext === ".wav")) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m) {
      const start = m[1] ? parseInt(m[1], 10) : 0;
      const end = m[2] ? parseInt(m[2], 10) : stat.size - 1;
      if (start >= 0 && end < stat.size && start <= end) {
        res.writeHead(206, {
          "content-type": contentType,
          "content-range": `bytes ${start}-${end}/${stat.size}`,
          "accept-ranges": "bytes",
          "content-length": end - start + 1,
          "cache-control": "no-store",
        });
        if (req.method === "HEAD") return res.end();
        return fs.createReadStream(filePath, { start, end }).pipe(res);
      }
    }
  }

  res.writeHead(200, {
    "content-type": contentType,
    "content-length": stat.size,
    "accept-ranges": "bytes",
    "cache-control": "no-store",
  });
  if (req.method === "HEAD") return res.end();
  return fs.createReadStream(filePath).pipe(res);
}

function humanBytes(n) {
  let v = Number(n || 0);
  for (const u of ["B", "KB", "MB", "GB"]) {
    if (v < 1024 || u === "GB") return u === "B" ? `${v} B` : `${v.toFixed(2)} ${u}`;
    v /= 1024;
  }
  return `${n} B`;
}

function loadHistory() {
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function saveHistory(items) {
  fs.mkdirSync(CITY_UPLOADS_DIR, { recursive: true });
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(items.slice(0, 100), null, 2));
}

function ensureGitExcludeUploads(repoPath) {
  try {
    const gitDir = path.join(repoPath, ".git");
    if (!fs.existsSync(gitDir) || !fs.statSync(gitDir).isDirectory()) return;
    const excludeFile = path.join(gitDir, "info", "exclude");
    fs.mkdirSync(path.dirname(excludeFile), { recursive: true });
    const existing = fs.existsSync(excludeFile) ? fs.readFileSync(excludeFile, "utf8") : "";
    if (!existing.split(/\r?\n/).includes("/uploads/")) {
      fs.appendFileSync(excludeFile, "\n# Gas City Dropzone local uploads\n/uploads/\n");
    }
  } catch {}
}

async function discoverDestinations() {
  const dests = [
    {
      id: "mayor-inbox",
      label: "Mayor & City Inbox (~/gas-city/uploads) — Recommended",
      dir: CITY_UPLOADS_DIR,
      kind: "city",
    },
  ];

  // Discover registered Gas City rigs via `gc rig list` or ~/projects/*
  try {
    const { stdout } = await execFileAsync("gc", ["--city", OPTS.cityDir, "rig", "list"], {
      timeout: 4000,
    });
    const lines = stdout.split(/\r?\n/);
    let currentRig = null;
    for (const line of lines) {
      const rigMatch = line.match(/^\s{2}([A-Za-z0-9_.-]+)(?:\s+\([^)]+\))?:\s*$/);
      if (rigMatch) {
        currentRig = rigMatch[1];
        continue;
      }
      const pathMatch = line.match(/^\s{4}Path:\s+(.+?)\s*$/);
      if (currentRig && pathMatch && currentRig !== "gas-city") {
        const rigPath = pathMatch[1].trim();
        if (fs.existsSync(rigPath)) {
          dests.push({
            id: `rig:${currentRig}`,
            label: `Rig: ${currentRig} (${rigPath}/uploads)`,
            dir: path.join(rigPath, "uploads"),
            rigPath,
            kind: "rig",
          });
        }
        currentRig = null;
      }
    }
  } catch {}

  if (OPTS.audioDir) {
    dests.push({
      id: "audio-assets",
      label: `Audio Assets (${OPTS.audioDir})`,
      dir: path.resolve(OPTS.audioDir),
      kind: "asset",
    });
  }
  return dests;
}

async function discoverSessions() {
  const sessions = [];
  const seenTargets = new Set();

  // 1. Gas City managed sessions
  try {
    const { stdout } = await execFileAsync("gc", ["--city", OPTS.cityDir, "session", "list"], {
      timeout: 4000,
    });
    for (const line of stdout.split(/\r?\n/)) {
      if (!line.trim() || line.startsWith("ID ") || line.startsWith("named_session ")) continue;
      const cols = line.trim().split(/\s{2,}/);
      if (cols.length >= 5) {
        const [id, template, state, reason, target] = cols;
        if (state === "active" || target === "gastown.mayor") {
          seenTargets.add(target);
          const isMayor = target === "gastown.mayor";
          sessions.push({
            id: target,
            sessionId: id,
            transport: "gc",
            state,
            attached: (reason || "").includes("attached"),
            label: isMayor
              ? `gastown.mayor — Mayor Coordination Chat (${state}${(reason || "").includes("attached") ? ", attached" : ""})`
              : `${target} (${state} · ${template})`,
          });
        }
      }
    }
  } catch {}

  if (!seenTargets.has("gastown.mayor")) {
    sessions.unshift({
      id: "gastown.mayor",
      transport: "gc",
      state: "ready",
      attached: true,
      label: "gastown.mayor — Mayor Coordination Chat",
    });
  } else {
    sessions.sort((a, b) => (a.id === "gastown.mayor" ? -1 : b.id === "gastown.mayor" ? 1 : 0));
  }

  // 2. Standalone raw tmux sessions (if user opened extra non-gc tmux panes)
  try {
    const { stdout } = await execFileAsync("tmux", ["list-sessions", "-F", "#{session_name}|#{session_attached}"], {
      timeout: 2500,
    });
    for (const line of stdout.split(/\r?\n/)) {
      const [name, attached] = line.trim().split("|");
      if (!name) continue;
      // Skip internal gc tmux names already covered cleanly by gc session nudge
      if (name === "gastown__mayor" || name === "gastown__deacon" || name === "gastown__boot") continue;
      sessions.push({
        id: `tmux:${name}`,
        transport: "tmux",
        state: "active",
        attached: attached === "1",
        label: `tmux session: ${name}${attached === "1" ? " (attached)" : ""}`,
      });
    }
  } catch {}

  return sessions;
}

function isSensitiveFilename(name) {
  const lower = name.toLowerCase();
  return (
    lower === ".env" ||
    lower.endsWith(".env") ||
    lower.endsWith(".pem") ||
    lower.endsWith(".key") ||
    lower === "id_rsa" ||
    lower === "id_ed25519" ||
    lower.includes("credentials.json") ||
    lower.includes("secret")
  );
}

async function runExtractor(savedPath) {
  const outMd = `${savedPath}.extracted.md`;
  try {
    const { stdout } = await execFileAsync("python3", [EXTRACTOR_PY, savedPath, outMd], {
      timeout: 20000,
      maxBuffer: 4 * 1024 * 1024,
    });
    return JSON.parse(stdout.trim());
  } catch (err) {
    return {
      ok: false,
      kind: "raw",
      extractedMdPath: fs.existsSync(outMd) ? outMd : null,
      warning: String(err.message || err),
    };
  }
}

function buildTmuxPrompt(items, customNote) {
  const note = (customNote || "").trim();
  if (items.length === 1) {
    const it = items[0];
    const parts = [
      `[Dropzone Upload] I uploaded "${it.originalName}" (${it.humanSize}) to: ${it.savedTo}`,
    ];
    if (it.extractedMdPath && ["pptx", "ppt", "ppt-fallback", "docx", "xlsx", "odf", "tabular", "archive"].includes(it.kind)) {
      parts.push(`Auto-extracted slide/document text (${it.kind}${it.slides ? `, ${it.slides} slides` : ""}): ${it.extractedMdPath}`);
    }
    if (Array.isArray(it.mediaFiles) && it.mediaFiles.length > 0) {
      parts.push(`Extracted slide media folder (${it.mediaFiles.length} assets): ${path.dirname(it.mediaFiles[0])}`);
    }
    parts.push(note || "Please read and summarize this uploaded file and let me know what you see.");
    return parts.join("\n");
  }

  const lines = [`[Dropzone Batch Upload] I uploaded ${items.length} files:`];
  for (const it of items) {
    const extInfo =
      it.extractedMdPath && ["pptx", "ppt", "ppt-fallback", "docx", "xlsx", "odf"].includes(it.kind)
        ? ` (extracted Markdown: ${it.extractedMdPath})`
        : "";
    lines.push(`- ${it.originalName} (${it.humanSize}): ${it.savedTo}${extInfo}`);
  }
  lines.push(note || "Please inspect these uploaded files.");
  return lines.join("\n");
}

async function deliverToSession(sessionTarget, message) {
  if (!sessionTarget || sessionTarget === "none") {
    return { delivered: false, reason: "autoSend disabled" };
  }

  if (sessionTarget.startsWith("tmux:")) {
    const pane = sessionTarget.slice(5);
    await execFileAsync("tmux", ["send-keys", "-t", pane, "-l", message], { timeout: 4000 });
    await execFileAsync("tmux", ["send-keys", "-t", pane, "Enter"], { timeout: 4000 });
    return { delivered: true, transport: "tmux", target: pane };
  }

  // Primary Gas City transport: `gc session nudge` (never drops Enter key, respects wait-idle)
  const { stdout, stderr } = await execFileAsync(
    "gc",
    ["--city", OPTS.cityDir, "session", "nudge", sessionTarget, message],
    { timeout: 8000 }
  );
  return {
    delivered: true,
    transport: "gc session nudge",
    target: sessionTarget,
    output: (stdout || stderr || "").trim(),
  };
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(JSON.stringify(obj));
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const c of req) {
    total += c.length;
    if (total > 2 * 1024 * 1024) throw new Error("JSON payload too large");
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${OPTS.host}:${OPTS.port}`);
    const pathname = decodeURIComponent(url.pathname);

    // 1. Health & Discovery APIs
    if (req.method === "GET" && pathname === "/api/dropzone/targets") {
      const [destinations, sessions] = await Promise.all([
        discoverDestinations(),
        discoverSessions(),
      ]);
      return sendJson(res, 200, {
        ok: true,
        version: "1.0.0",
        maxUploadBytes: MAX_UPLOAD_BYTES,
        cityDir: OPTS.cityDir,
        destinations,
        sessions,
      });
    }

    if (req.method === "GET" && pathname === "/api/dropzone/history") {
      const items = loadHistory().filter((it) => fs.existsSync(it.savedTo));
      return sendJson(res, 200, { ok: true, items: items.slice(0, 40) });
    }

    if (req.method === "GET" && pathname === "/api/dropzone/preview") {
      const id = url.searchParams.get("id") || "";
      const item = loadHistory().find((it) => it.id === id);
      if (!item || !item.extractedMdPath || !fs.existsSync(item.extractedMdPath)) {
        return sendJson(res, 404, { ok: false, error: "Preview not found" });
      }
      const md = fs.readFileSync(item.extractedMdPath, "utf8");
      return sendJson(res, 200, { ok: true, id, markdown: md.slice(0, 120000) });
    }

    // 2. Universal Streaming File Upload Endpoint
    if (req.method === "POST" && pathname === "/api/dropzone/upload") {
      const rawName = url.searchParams.get("name") || "uploaded-file.bin";
      const destId = url.searchParams.get("dest") || "mayor-inbox";
      const sessionTarget = url.searchParams.get("session") || "gastown.mayor";
      const autoSend = url.searchParams.get("autoSend") === "1";
      const note = url.searchParams.get("note") || "";

      const destinations = await discoverDestinations();
      const chosenDest = destinations.find((d) => d.id === destId) || destinations[0];

      const dateFolder = new Date().toISOString().slice(0, 10);
      const targetFolder =
        chosenDest.kind === "asset" ? chosenDest.dir : path.join(chosenDest.dir, dateFolder);
      fs.mkdirSync(targetFolder, { recursive: true });
      if (chosenDest.rigPath) ensureGitExcludeUploads(chosenDest.rigPath);

      const safeBase = path
        .basename(rawName)
        .replace(/[^A-Za-z0-9._ ()+-]/g, "_")
        .replace(/\s+/g, "_");
      const stamp = new Date().toISOString().slice(11, 19).replace(/:/g, "");
      const shortId = crypto.randomBytes(3).toString("hex");
      const finalFilename =
        chosenDest.kind === "asset" ? safeBase : `${stamp}-${shortId}-${safeBase}`;
      const savedTo = path.join(targetFolder, finalFilename);

      let bytes = 0;
      const writeStream = fs.createWriteStream(savedTo, {
        mode: isSensitiveFilename(rawName) ? 0o600 : 0o644,
      });

      let aborted = false;
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > MAX_UPLOAD_BYTES) {
          aborted = true;
          writeStream.destroy();
          try {
            fs.unlinkSync(savedTo);
          } catch {}
          return sendJson(res, 413, {
            ok: false,
            error: `File exceeds ${humanBytes(MAX_UPLOAD_BYTES)} limit`,
          });
        }
        if (!writeStream.write(chunk)) {
          await new Promise((r) => writeStream.once("drain", r));
        }
      }
      if (aborted) return;
      await new Promise((resolve, reject) => {
        writeStream.end();
        writeStream.on("finish", resolve);
        writeStream.on("error", reject);
      });

      const sensitive = isSensitiveFilename(rawName);
      const extracted = sensitive
        ? {
            ok: true,
            kind: "sensitive-redacted",
            extractedMdPath: null,
            preview: "Sensitive filename detected — permissions locked to 0600 and auto-preview skipped.",
          }
        : await runExtractor(savedTo);

      const record = {
        id: `${Date.now()}-${shortId}`,
        uploadedAt: new Date().toISOString(),
        originalName: path.basename(rawName),
        savedTo,
        bytes,
        humanSize: humanBytes(bytes),
        destinationId: chosenDest.id,
        destinationLabel: chosenDest.label,
        sensitive,
        kind: extracted.kind || "raw",
        slides: extracted.slides || null,
        mediaFiles: extracted.mediaFiles || [],
        extractedMdPath: extracted.extractedMdPath || null,
        preview: extracted.preview || "",
      };

      const history = loadHistory();
      history.unshift(record);
      saveHistory(history);

      let delivery = { delivered: false };
      const suggestedPrompt = buildTmuxPrompt([record], note);
      if (autoSend && sessionTarget && sessionTarget !== "none") {
        try {
          delivery = await deliverToSession(sessionTarget, suggestedPrompt);
        } catch (err) {
          delivery = { delivered: false, error: String(err.message || err) };
        }
      }

      return sendJson(res, 200, {
        ok: true,
        item: record,
        delivery,
        suggestedPrompt,
      });
    }

    // 3. Re-send / Batch-send Selected Uploads into tmux
    if (req.method === "POST" && pathname === "/api/dropzone/send") {
      const body = await readJsonBody(req);
      const ids = Array.isArray(body.ids) ? body.ids : [];
      const sessionTarget = body.session || "gastown.mayor";
      const note = body.note || "";
      const history = loadHistory();
      const items = ids.map((id) => history.find((h) => h.id === id)).filter(Boolean);
      if (items.length === 0) {
        return sendJson(res, 400, { ok: false, error: "No matching uploaded files found" });
      }
      const prompt = buildTmuxPrompt(items, note);
      const delivery = await deliverToSession(sessionTarget, prompt);
      return sendJson(res, 200, { ok: true, delivery, prompt });
    }

    // 4. Delete Uploaded Item
    if (req.method === "DELETE" && pathname === "/api/dropzone/item") {
      const id = url.searchParams.get("id") || "";
      const history = loadHistory();
      const idx = history.findIndex((h) => h.id === id);
      if (idx === -1) return sendJson(res, 404, { ok: false, error: "Item not found" });
      const [removed] = history.splice(idx, 1);
      saveHistory(history);
      try {
        if (removed.savedTo && removed.savedTo.startsWith(OPTS.cityDir) && fs.existsSync(removed.savedTo)) {
          fs.unlinkSync(removed.savedTo);
        }
        if (removed.extractedMdPath && fs.existsSync(removed.extractedMdPath)) {
          fs.unlinkSync(removed.extractedMdPath);
        }
        const mediaDir = `${removed.savedTo}.media`;
        if (fs.existsSync(mediaDir)) {
          fs.rmSync(mediaDir, { recursive: true, force: true });
        }
      } catch {}
      return sendJson(res, 200, { ok: true, deletedId: id });
    }

    // 5. Legacy Suno `/upload-audio` compatibility
    if (req.method === "POST" && pathname === "/upload-audio") {
      const audioDest = path.resolve(OPTS.audioDir || path.join(CITY_UPLOADS_DIR, "audio"));
      fs.mkdirSync(audioDest, { recursive: true });
      const rawName = url.searchParams.get("name") || "suno-track.mp3";
      const safeName = path.basename(rawName).replace(/[^A-Za-z0-9._ -]/g, "_");
      const target = path.join(audioDest, safeName);
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > MAX_UPLOAD_BYTES) {
          return sendJson(res, 413, { ok: false, error: "File exceeds 200MB" });
        }
        chunks.push(chunk);
      }
      fs.writeFileSync(target, Buffer.concat(chunks));
      return sendJson(res, 200, { ok: true, savedTo: target, bytes: size });
    }

    const isReadReq = req.method === "GET" || req.method === "HEAD";

    // 6. Dropzone Web UI Routes (`/setup.html`, `/upload.html`, `/dropzone`, `/dropzone.html`)
    if (
      isReadReq &&
      ["/setup.html", "/upload.html", "/dropzone", "/dropzone/", "/dropzone.html"].includes(pathname)
    ) {
      res.setHeader("content-security-policy", PAGE_CSP);
      return streamStaticFile(req, res, DROPZONE_HTML);
    }

    const asset = isReadReq ? dropzoneAsset(pathname) : null;
    if (asset && fs.existsSync(asset) && fs.statSync(asset).isFile()) {
      return streamStaticFile(req, res, asset);
    }

    // 6b. Local-Only Private Executive Screening Rooms (`~/gas-city/private-renders/*`)
    const privateRoot = path.resolve(OPTS.cityDir, "private-renders");
    const room = /^[A-Za-z0-9_-]+$/.test(OPTS.screeningRoom) ? OPTS.screeningRoom : "";
    if (isReadReq && ["/screening-room", ...(room ? [`/${room}`, `/${room}.html`] : [])].includes(pathname)) {
      const pHtml = room && path.join(privateRoot, room, `${room}.html`);
      if (pHtml && fs.existsSync(pHtml)) return streamStaticFile(req, res, pHtml);
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      return res.end(
        "No screening room here. Set GC_DROPZONE_SCREENING_ROOM=<name> for <city>/private-renders/<name>/<name>.html"
      );
    }
    if (isReadReq && pathname.startsWith("/private-renders/")) {
      const subRel = pathname.slice("/private-renders/".length);
      const targetFile = path.resolve(privateRoot, subRel);
      if (
        targetFile.startsWith(privateRoot + path.sep) &&
        fs.existsSync(targetFile) &&
        !fs.statSync(targetFile).isDirectory()
      ) {
        return streamStaticFile(req, res, targetFile);
      }
    }

    // 7. Fallback to Design Review & Visualizers Gallery (`/`, `/visualizers.html`, `/viz/*`)
    let rel = pathname === "/" ? "/index.html" : pathname;
    if (OPTS.galleryDir && fs.existsSync(OPTS.galleryDir)) {
      const galleryPath = path.resolve(OPTS.galleryDir, "." + rel);
      if (
        galleryPath.startsWith(path.resolve(OPTS.galleryDir)) &&
        fs.existsSync(galleryPath) &&
        !fs.statSync(galleryPath).isDirectory()
      ) {
        return streamStaticFile(req, res, galleryPath);
      }
    }

    // If no gallery dir exists (e.g. fresh install on another user's city), serve Dropzone at `/`!
    if (req.method === "GET" && pathname === "/") {
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "content-security-policy": PAGE_CSP,
      });
      return fs.createReadStream(DROPZONE_HTML).pipe(res);
    }

    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  } catch (err) {
    sendJson(res, 500, { ok: false, error: String(err.message || err) });
  }
});

server.listen(OPTS.port, OPTS.host, () => {
  console.log(
    `[gc-dropzone] Universal File-to-tmux Dropzone online at http://${OPTS.host}:${OPTS.port}/setup.html (city=${OPTS.cityDir})`
  );
});
