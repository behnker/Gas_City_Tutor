const fileInput = document.getElementById("fileInput");
const chooseBtn = document.getElementById("chooseBtn");
const dz = document.getElementById("dz");
const statusEl = document.getElementById("status");
const progressWrap = document.getElementById("progressWrap");
const progressBar = document.getElementById("progressBar");
const sessionSelect = document.getElementById("sessionSelect");
const destSelect = document.getElementById("destSelect");
const noteInput = document.getElementById("noteInput");
const autoSendCheck = document.getElementById("autoSendCheck");
const resultBox = document.getElementById("resultBox");
const resultTitle = document.getElementById("resultTitle");
const resultPaths = document.getElementById("resultPaths");
const resultPreview = document.getElementById("resultPreview");
const copyPromptBtn = document.getElementById("copyPromptBtn");
const copyPathBtn = document.getElementById("copyPathBtn");
const historyList = document.getElementById("historyList");
const refreshBtn = document.getElementById("refreshBtn");
const modalBackdrop = document.getElementById("modalBackdrop");

let lastPrompt = "";
let lastPath = "";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function copyText(txt, btn, label) {
  try {
    await navigator.clipboard.writeText(txt);
    const prev = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = label || prev; }, 1400);
  } catch {
    window.prompt("Copy text:", txt);
  }
}

copyPromptBtn.addEventListener("click", () => copyText(lastPrompt, copyPromptBtn, "Copy Chat Prompt"));
copyPathBtn.addEventListener("click", () => copyText(lastPath, copyPathBtn, "Copy Linux Path"));

async function loadTargets() {
  try {
    const resp = await fetch("/api/dropzone/targets");
    const data = await resp.json();
    if (!data.ok) return;

    const prevSess = sessionSelect.value;
    sessionSelect.innerHTML = data.sessions.map((s) =>
      `<option value="${esc(s.id)}">${esc(s.label)}</option>`
    ).join("") + `<option value="none">Save to disk only (do not nudge tmux)</option>`;
    if ([...sessionSelect.options].some((o) => o.value === prevSess)) {
      sessionSelect.value = prevSess;
    }

    const prevDest = destSelect.value;
    destSelect.innerHTML = data.destinations.map((d) =>
      `<option value="${esc(d.id)}">${esc(d.label)}</option>`
    ).join("");
    if ([...destSelect.options].some((o) => o.value === prevDest)) {
      destSelect.value = prevDest;
    }
  } catch {}
}

async function loadHistory() {
  try {
    const resp = await fetch("/api/dropzone/history");
    const data = await resp.json();
    if (!data.ok || !Array.isArray(data.items) || data.items.length === 0) {
      historyList.innerHTML = `<div class="empty-note">No files uploaded yet.</div>`;
      return;
    }
    historyList.innerHTML = data.items.map((it) => {
      const slideTag = it.slides ? ` · ${it.slides} slides/sections extracted` : "";
      const timeStr = new Date(it.uploadedAt).toLocaleString();
      return `
        <div class="history-item">
          <div class="history-main">
            <div>
              <strong>${esc(it.originalName)}</strong>
              <span class="gc-badge gc-badge--success">${esc(it.kind)}</span>
            </div>
            <div class="history-meta">${esc(it.humanSize)}${esc(slideTag)} · ${esc(timeStr)}</div>
            <div class="history-path">${esc(it.savedTo)}</div>
          </div>
          <div class="history-actions">
            <button class="gc-btn gc-btn--sm" type="button" data-send="${esc(it.id)}">Send to tmux</button>
            ${it.extractedMdPath ? `<button class="gc-btn gc-btn--sm" type="button" data-preview="${esc(it.id)}">Preview Extracted Text</button>` : ""}
            <button class="gc-btn gc-btn--sm" type="button" data-copypath="${esc(it.savedTo)}">Copy Path</button>
            <button class="gc-btn gc-btn--sm gc-btn--danger" type="button" data-del="${esc(it.id)}">Delete</button>
          </div>
        </div>
      `;
    }).join("");

    historyList.querySelectorAll("[data-copypath]").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.getAttribute("data-copypath"), btn, "Copy Path"));
    });
    historyList.querySelectorAll("[data-send]").forEach((btn) => {
      btn.addEventListener("click", () => resendItem(btn.getAttribute("data-send"), btn));
    });
    historyList.querySelectorAll("[data-preview]").forEach((btn) => {
      btn.addEventListener("click", () => openPreviewModal(btn.getAttribute("data-preview")));
    });
    historyList.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => deleteItem(btn.getAttribute("data-del")));
    });
  } catch {}
}

async function resendItem(id, btn) {
  const target = sessionSelect.value === "none" ? "gastown.mayor" : sessionSelect.value;
  btn.textContent = "Sending...";
  const resp = await fetch("/api/dropzone/send", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ids: [id], session: target, note: noteInput.value }),
  });
  const json = await resp.json();
  btn.textContent = json.ok && json.delivery && json.delivery.delivered ? "Sent to tmux!" : "Send Failed";
  setTimeout(() => { btn.textContent = "Send to tmux"; }, 1800);
}

async function openPreviewModal(id) {
  const resp = await fetch("/api/dropzone/preview?id=" + encodeURIComponent(id));
  const json = await resp.json();
  if (!json.ok) return;
  document.getElementById("modalBody").textContent = json.markdown;
  modalBackdrop.hidden = false;
}

async function deleteItem(id) {
  await fetch("/api/dropzone/item?id=" + encodeURIComponent(id), { method: "DELETE" });
  loadHistory();
}

function uploadSingleFile(file, autoSendFlag, noteText) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const params = new URLSearchParams({
      name: file.name,
      dest: destSelect.value,
      session: sessionSelect.value,
      autoSend: autoSendFlag ? "1" : "0",
      note: noteText || "",
    });
    xhr.open("POST", "/api/dropzone/upload?" + params.toString(), true);
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        const pct = Math.round((ev.loaded / ev.total) * 100);
        progressBar.value = pct;
        statusEl.textContent = `Uploading ${file.name} (${pct}% · ${(ev.loaded / 1048576).toFixed(2)} / ${(ev.total / 1048576).toFixed(2)} MB)...`;
      }
    };
    xhr.onload = () => {
      try {
        resolve(JSON.parse(xhr.responseText));
      } catch (e) {
        reject(e);
      }
    };
    xhr.onerror = () => reject(new Error("Network error during localhost upload"));
    xhr.send(file);
  });
}

async function handleFiles(fileList) {
  const files = Array.from(fileList || []).filter(Boolean);
  if (files.length === 0) return;

  resultBox.hidden = true;
  progressBar.hidden = false;
  progressBar.value = 0;
  statusEl.dataset.state = "busy";

  const shouldAutoSend = autoSendCheck.checked && sessionSelect.value !== "none";
  const uploadedRecords = [];
  let lastRes = null;

  try {
    // For multi-file drops, upload all first without nudging per-file, then send 1 combined batch nudge!
    const singleDirect = files.length === 1 && shouldAutoSend;
    for (let i = 0; i < files.length; i++) {
      const res = await uploadSingleFile(files[i], singleDirect, noteInput.value);
      if (!res.ok) {
        statusEl.dataset.state = "error";
        statusEl.textContent = "Upload error: " + (res.error || "Unknown failure");
        progressBar.hidden = true;
        return;
      }
      uploadedRecords.push(res.item);
      lastRes = res;
    }

    let batchDelivery = lastRes ? lastRes.delivery : { delivered: false };
    let finalPrompt = lastRes ? lastRes.suggestedPrompt : "";
    if (files.length > 1 && shouldAutoSend) {
      statusEl.textContent = `Delivering batch of ${files.length} files into ${sessionSelect.value}...`;
      const bResp = await fetch("/api/dropzone/send", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ids: uploadedRecords.map((r) => r.id),
          session: sessionSelect.value,
          note: noteInput.value,
        }),
      });
      const bJson = await bResp.json();
      if (bJson.ok) {
        batchDelivery = bJson.delivery;
        finalPrompt = bJson.prompt;
      }
    }

    progressBar.value = 100;
    setTimeout(() => { progressBar.hidden = true; }, 500);

    const first = uploadedRecords[0];
    lastPath = uploadedRecords.map((r) => r.savedTo).join("\n");
    lastPrompt = finalPrompt;

    statusEl.dataset.state = "ok";
    statusEl.textContent =
      batchDelivery && batchDelivery.delivered
        ? `SUCCESS! Uploaded & injected straight into tmux (${batchDelivery.target}) — check your terminal chat!`
        : `SUCCESS! Saved ${uploadedRecords.length} file(s) to Linux ext4.`;

    resultTitle.textContent =
      batchDelivery && batchDelivery.delivered
        ? `Delivered to ${batchDelivery.target} via ${batchDelivery.transport}`
        : `Saved to ${first.destinationLabel}`;

    resultPaths.innerHTML = uploadedRecords.map((r) =>
      `<div><strong>Saved:</strong> ${esc(r.savedTo)}</div>` +
      (r.extractedMdPath ? `<div><strong>Extracted Text:</strong> ${esc(r.extractedMdPath)}</div>` : "")
    ).join("<hr />");

    if (first && first.preview) {
      resultPreview.hidden = false;
      resultPreview.textContent = first.preview;
    } else {
      resultPreview.hidden = true;
    }
    resultBox.hidden = false;
    loadHistory();
  } catch (err) {
    progressBar.hidden = true;
    statusEl.dataset.state = "error";
    statusEl.textContent = "Upload error: " + (err.message || err);
  }
}

chooseBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  handleFiles(fileInput.files);
  fileInput.value = "";
});

dz.addEventListener("dragover", (e) => {
  e.preventDefault();
  dz.classList.add("dragover");
});
dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
dz.addEventListener("drop", (e) => {
  e.preventDefault();
  dz.classList.remove("dragover");
  if (e.dataTransfer && e.dataTransfer.files.length > 0) {
    handleFiles(e.dataTransfer.files);
  }
});

// Clipboard Ctrl+V screenshot / file paste support
window.addEventListener("paste", (e) => {
  if (document.activeElement === noteInput) return;
  const items = (e.clipboardData && e.clipboardData.items) || [];
  const pastedFiles = [];
  for (const item of items) {
    if (item.kind === "file") {
      const f = item.getAsFile();
      if (f) {
        const ext = (f.type.split("/")[1] || "png").replace(/[^a-z0-9]/gi, "");
        const named = f.name && f.name !== "image.png"
          ? f
          : new File([f], `clipboard-${Date.now()}.${ext}`, { type: f.type });
        pastedFiles.push(named);
      }
    }
  }
  if (pastedFiles.length > 0) {
    e.preventDefault();
    handleFiles(pastedFiles);
  }
});

document.getElementById("modalClose").addEventListener("click", () => {
  modalBackdrop.hidden = true;
});

refreshBtn.addEventListener("click", () => {
  loadTargets();
  loadHistory();
});

loadTargets();
loadHistory();
