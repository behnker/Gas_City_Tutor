#!/usr/bin/env python3
"""
Gas City Universal Dropzone — Zero-Dependency Multi-Format Inspector & Extractor.
Extracts AI-readable Markdown (.extracted.md) + embedded slide media from:
  - .pptx / .ppsx / .potx (OOXML slides, titles, tables, speaker notes & ppt/media/* images)
  - .ppt / .pps           (Legacy OLE2 Compound Document 'PowerPoint Document' TextCharsAtom/TextBytesAtom parser + magic-byte auto-detect)
  - .docx                 (OOXML Word paragraphs & tables)
  - .xlsx                 (OOXML Excel sharedStrings + worksheet Markdown tables)
  - .odp / .odt / .ods    (OpenDocument content.xml text)
  - .zip / .tar*          (Safe archive manifest)
  - .pdf / images / audio / video / CSV / JSON / code (metadata + preview)
"""

import csv
import json
import os
import re
import struct
import subprocess
import sys
import tarfile
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

OLE2_MAGIC = b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"
ZIP_MAGIC = b"PK\x03\x04"


def human_bytes(n: int) -> str:
    val = float(n)
    for unit in ("B", "KB", "MB", "GB"):
        if val < 1024.0 or unit == "GB":
            return f"{val:.2f} {unit}" if unit != "B" else f"{int(val)} B"
        val /= 1024.0
    return f"{n} B"


def clean_line(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\r", "\n").replace("\x0b", "\n")
    text = re.sub(r"[\x00-\x08\x0c\x0e-\x1f]", "", text)
    return text.strip()


def slide_sort_key(name: str) -> int:
    m = re.search(r"(\d+)\.xml$", name)
    return int(m.group(1)) if m else 999999


# ---------------------------------------------------------------------------
# 1. Modern PowerPoint (.pptx / .ppsx / .potx)
# ---------------------------------------------------------------------------
def extract_pptx(src: Path, media_out_dir: Path) -> dict:
    lines = []
    media_files = []
    slide_count = 0

    with zipfile.ZipFile(src, "r") as zf:
        names = zf.namelist()
        slide_names = sorted(
            [n for n in names if re.match(r"^ppt/slides/slide\d+\.xml$", n)],
            key=slide_sort_key,
        )
        notes_map = {}
        for n in names:
            m = re.match(r"^ppt/notesSlides/notesSlide(\d+)\.xml$", n)
            if m:
                notes_map[int(m.group(1))] = n

        slide_count = len(slide_names)
        lines.append(f"- **Format:** Modern PowerPoint OOXML (`{src.suffix.lower()}`)")
        lines.append(f"- **Total Slides:** `{slide_count}`")

        # Extract embedded slide media (up to 30 assets, < 25 MB total)
        raw_media = [n for n in names if n.startswith("ppt/media/") and not n.endswith("/")]
        if raw_media:
            media_out_dir.mkdir(parents=True, exist_ok=True)
            extracted_bytes = 0
            for idx, mname in enumerate(raw_media[:30]):
                safe_base = re.sub(r"[^A-Za-z0-9._-]", "_", os.path.basename(mname))
                if not safe_base:
                    continue
                info = zf.getinfo(mname)
                if extracted_bytes + info.file_size > 25 * 1024 * 1024:
                    break
                dest = media_out_dir / f"{idx+1:02d}-{safe_base}"
                with zf.open(mname) as rfp, open(dest, "wb") as wfp:
                    wfp.write(rfp.read())
                extracted_bytes += info.file_size
                media_files.append(str(dest))
            lines.append(f"- **Extracted Slide Media:** `{len(media_files)}` asset(s) in `{media_out_dir}`")

        lines.append("")

        for idx, sname in enumerate(slide_names, start=1):
            xml_bytes = zf.read(sname)
            root = ET.fromstring(xml_bytes)
            paragraphs = []
            tables_md = []

            # Collect table rows separately so tables stay structured
            table_elem_ids = set()
            for tbl in root.iter():
                if tbl.tag.endswith("}tbl"):
                    rows = []
                    for tr in tbl:
                        if tr.tag.endswith("}tr"):
                            cells = []
                            for tc in tr:
                                if tc.tag.endswith("}tc"):
                                    table_elem_ids.update(id(el) for el in tc.iter())
                                    cell_runs = [
                                        t.text for t in tc.iter()
                                        if t.tag.endswith("}t") and t.text
                                    ]
                                    cells.append(clean_line(" ".join(cell_runs)).replace("\n", " "))
                            if any(cells):
                                rows.append(cells)
                    if rows:
                        col_n = max(len(r) for r in rows)
                        norm = [r + [""] * (col_n - len(r)) for r in rows]
                        md_t = [
                            "| " + " | ".join(norm[0]) + " |",
                            "| " + " | ".join(["---"] * col_n) + " |",
                        ]
                        for r in norm[1:]:
                            md_t.append("| " + " | ".join(r) + " |")
                        tables_md.append("\n".join(md_t))

            for elem in root.iter():
                if elem.tag.endswith("}p") and id(elem) not in table_elem_ids:
                    runs = [
                        child.text
                        for child in elem.iter()
                        if child.tag.endswith("}t") and child.text
                    ]
                    p_txt = clean_line("".join(runs))
                    if p_txt:
                        paragraphs.append(p_txt)

            title = paragraphs[0].splitlines()[0][:120] if paragraphs else f"Slide {idx}"
            lines.append(f"## Slide {idx}: {title}")
            if paragraphs:
                for p in paragraphs:
                    for sub in p.splitlines():
                        s = sub.strip()
                        if s:
                            lines.append(f"- {s}")
            else:
                lines.append("*(Visual/diagram slide — no text boxes)*")

            for t_md in tables_md:
                lines.append("")
                lines.append(t_md)

            # Speaker notes
            if idx in notes_map:
                nroot = ET.fromstring(zf.read(notes_map[idx]))
                note_paras = []
                for elem in nroot.iter():
                    if elem.tag.endswith("}p"):
                        runs = [c.text for c in elem.iter() if c.tag.endswith("}t") and c.text]
                        nt = clean_line("".join(runs))
                        if nt and nt != str(idx):
                            note_paras.append(nt)
                if note_paras:
                    lines.append("")
                    lines.append("**Speaker Notes:**")
                    for np in note_paras:
                        lines.append(f"> {np}")
            lines.append("")

        if media_files:
            lines.append("## Extracted Embedded Slide Media")
            for mf in media_files:
                lines.append(f"- `{mf}`")

    return {
        "kind": "pptx",
        "slides": slide_count,
        "mediaFiles": media_files,
        "markdown": "\n".join(lines),
    }


# ---------------------------------------------------------------------------
# 2. Legacy Binary PowerPoint 97-2003 (.ppt OLE2 Compound Document)
# ---------------------------------------------------------------------------
def read_ole2_stream(data: bytes, target_name: str) -> bytes:
    """Minimal pure-Python OLE2 Compound Document stream reader."""
    if len(data) < 512 or data[:8] != OLE2_MAGIC:
        return b""
    sector_shift = struct.unpack_from("<H", data, 30)[0]
    mini_shift = struct.unpack_from("<H", data, 32)[0]
    sector_size = 1 << sector_shift
    mini_sector_size = 1 << mini_shift

    num_fat_sectors = struct.unpack_from("<I", data, 44)[0]
    first_dir_sector = struct.unpack_from("<I", data, 48)[0]
    mini_cutoff = struct.unpack_from("<I", data, 56)[0]
    first_minifat_sector = struct.unpack_from("<I", data, 60)[0]
    num_minifat_sectors = struct.unpack_from("<I", data, 64)[0]
    first_difat_sector = struct.unpack_from("<I", data, 68)[0]
    num_difat_sectors = struct.unpack_from("<I", data, 72)[0]

    END_OF_CHAIN = 0xFFFFFFFE
    FREE_SECT = 0xFFFFFFFF

    def sector_bytes(sec_id: int) -> bytes:
        off = (sec_id + 1) * sector_size
        if off < 0 or off + sector_size > len(data):
            return b""
        return data[off : off + sector_size]

    difat = list(struct.unpack_from("<109I", data, 76))
    curr_difat = first_difat_sector
    for _ in range(min(num_difat_sectors, 1024)):
        if curr_difat in (END_OF_CHAIN, FREE_SECT):
            break
        sb = sector_bytes(curr_difat)
        if len(sb) < sector_size:
            break
        entries_per = (sector_size // 4) - 1
        vals = struct.unpack_from(f"<{entries_per + 1}I", sb, 0)
        difat.extend(vals[:-1])
        curr_difat = vals[-1]

    fat = []
    for sec_id in difat[:num_fat_sectors]:
        if sec_id in (END_OF_CHAIN, FREE_SECT):
            continue
        sb = sector_bytes(sec_id)
        if sb:
            fat.extend(struct.unpack(f"<{len(sb)//4}I", sb))

    def read_chain(start_sec: int, max_bytes: int = 128 * 1024 * 1024) -> bytes:
        out = bytearray()
        sec = start_sec
        seen = set()
        while sec not in (END_OF_CHAIN, FREE_SECT) and sec < len(fat) and sec not in seen:
            seen.add(sec)
            sb = sector_bytes(sec)
            if not sb:
                break
            out.extend(sb)
            if len(out) >= max_bytes:
                break
            sec = fat[sec]
        return bytes(out)

    dir_bytes = read_chain(first_dir_sector)
    entries = []
    for off in range(0, len(dir_bytes), 128):
        chunk = dir_bytes[off : off + 128]
        if len(chunk) < 128:
            break
        name_len = struct.unpack_from("<H", chunk, 64)[0]
        if name_len < 2 or name_len > 64:
            name = ""
        else:
            name = chunk[: name_len - 2].decode("utf-16-le", errors="ignore")
        obj_type = chunk[66]
        start_sec = struct.unpack_from("<I", chunk, 116)[0]
        stream_size = struct.unpack_from("<Q", chunk, 120)[0]
        if sector_shift == 9:
            stream_size &= 0xFFFFFFFF
        entries.append((name, obj_type, start_sec, stream_size))

    root_entry = next((e for e in entries if e[1] == 5), None)
    target = next((e for e in entries if e[0] == target_name), None)
    if not target:
        return b""

    _, _, t_sec, t_size = target
    if t_size >= mini_cutoff or not root_entry:
        raw = read_chain(t_sec, t_size + sector_size)
        return raw[:t_size]

    # MiniFAT stream
    mini_stream = read_chain(root_entry[2])
    minifat = []
    if num_minifat_sectors > 0 and first_minifat_sector not in (END_OF_CHAIN, FREE_SECT):
        mf_bytes = read_chain(first_minifat_sector)
        minifat.extend(struct.unpack(f"<{len(mf_bytes)//4}I", mf_bytes))

    out = bytearray()
    msec = t_sec
    seen = set()
    while msec not in (END_OF_CHAIN, FREE_SECT) and msec < len(minifat) and msec not in seen:
        seen.add(msec)
        moff = msec * mini_sector_size
        out.extend(mini_stream[moff : moff + mini_sector_size])
        if len(out) >= t_size:
            break
        msec = minifat[msec]
    return bytes(out[:t_size])


def parse_ppt_records(stream: bytes) -> list:
    """Walk PowerPoint 97-2003 binary records to extract slide-grouped text."""
    slides = []
    current_group = []
    pos = 0
    end = len(stream)

    CONTAINER_TYPES = {
        0x03E8,  # Document
        0x03EE,  # Slide
        0x03F0,  # Notes
        0x03F8,  # MainMaster
        0x0FF0,  # SlideListWithText
        0x0F02,  # PPDrawingGroup
        0x040C,  # PPDrawing
        0xF002,  # EscherDgContainer
        0xF003,  # EscherSpgrContainer
        0xF004,  # EscherSpContainer
        0xF00D,  # EscherClientTextbox
    }

    while pos + 8 <= end:
        ver_inst, rec_type, rec_len = struct.unpack_from("<HHI", stream, pos)
        rec_ver = ver_inst & 0x0F
        if rec_len > end - (pos + 8):
            pos += 8
            continue

        # SlidePersistAtom (0x03F3) or Slide container (0x03EE) marks a new slide group
        if rec_type in (0x03F3, 0x03EE):
            if current_group:
                slides.append(current_group)
                current_group = []

        if rec_ver == 0x0F or rec_type in CONTAINER_TYPES:
            pos += 8
            continue

        payload = stream[pos + 8 : pos + 8 + rec_len]
        if rec_type == 0x0FA0:  # TextCharsAtom (UTF-16LE)
            txt = clean_line(payload.decode("utf-16-le", errors="replace"))
            if txt:
                current_group.append(txt)
        elif rec_type == 0x0FA8:  # TextBytesAtom (CP1252 / Latin-1)
            txt = clean_line(payload.decode("cp1252", errors="replace"))
            if txt:
                current_group.append(txt)
        elif rec_type == 0x0FBA:  # CString (UTF-16LE)
            txt = clean_line(payload.decode("utf-16-le", errors="replace"))
            if txt and len(txt) > 2:
                current_group.append(txt)

        pos += 8 + rec_len

    if current_group:
        slides.append(current_group)

    # Deduplicate exact repeated master-slide boilerplate blocks
    deduped = []
    seen_blocks = set()
    for grp in slides:
        sig = "\n".join(grp)
        if sig and sig not in seen_blocks:
            seen_blocks.add(sig)
            deduped.append(grp)
    return deduped


def extract_legacy_ppt(src: Path, media_out_dir: Path) -> dict:
    data = src.read_bytes()
    # Auto-detect if a .pptx ZIP was saved with .ppt extension
    if data[:4] == ZIP_MAGIC:
        return extract_pptx(src, media_out_dir)

    lines = [f"- **Format:** Legacy PowerPoint 97–2003 Binary (`{src.suffix.lower()}`)"]
    ppt_stream = read_ole2_stream(data, "PowerPoint Document")
    slide_groups = parse_ppt_records(ppt_stream) if ppt_stream else []

    if slide_groups:
        lines.append(f"- **Extracted Text Sections / Slides:** `{len(slide_groups)}`")
        lines.append("")
        for idx, grp in enumerate(slide_groups, start=1):
            title = grp[0].splitlines()[0][:120] if grp else f"Section {idx}"
            lines.append(f"## Slide / Section {idx}: {title}")
            for block in grp:
                for sub in block.splitlines():
                    s = sub.strip()
                    if s:
                        lines.append(f"- {s}")
            lines.append("")
        return {"kind": "ppt", "slides": len(slide_groups), "mediaFiles": [], "markdown": "\n".join(lines)}

    # Fallback: UTF-16LE + ASCII printable string sweep
    utf16_hits = [
        m.decode("utf-16-le", errors="ignore").strip()
        for m in re.findall(rb"(?:[\x20-\x7e\r\n\t]\x00){5,}", data)
    ]
    ascii_hits = [
        m.decode("latin-1", errors="ignore").strip()
        for m in re.findall(rb"[\x20-\x7e]{8,}", data)
    ]
    merged = []
    seen = set()
    for item in utf16_hits + ascii_hits:
        c = clean_line(item)
        if len(c) >= 4 and c not in seen:
            seen.add(c)
            merged.append(c)

    lines.append(f"- **Recovered Text Strings:** `{len(merged)}`")
    lines.append("")
    lines.append("## Recovered Presentation Strings")
    for item in merged[:400]:
        lines.append(f"- {item}")

    return {"kind": "ppt-fallback", "slides": len(merged), "mediaFiles": [], "markdown": "\n".join(lines)}


# ---------------------------------------------------------------------------
# 3. Word (.docx), Excel (.xlsx), OpenDocument (.odp/.odt/.ods), Archives & Media
# ---------------------------------------------------------------------------
def extract_docx(src: Path) -> dict:
    lines = ["- **Format:** Microsoft Word OOXML (`.docx`)", ""]
    with zipfile.ZipFile(src, "r") as zf:
        root = ET.fromstring(zf.read("word/document.xml"))
        for elem in root.iter():
            if elem.tag.endswith("}p"):
                runs = [c.text for c in elem.iter() if c.tag.endswith("}t") and c.text]
                txt = clean_line("".join(runs))
                if txt:
                    lines.append(txt)
                    lines.append("")
    return {"kind": "docx", "markdown": "\n".join(lines)}


def extract_xlsx(src: Path) -> dict:
    lines = ["- **Format:** Microsoft Excel OOXML (`.xlsx`)", ""]
    with zipfile.ZipFile(src, "r") as zf:
        shared = []
        if "xl/sharedStrings.xml" in zf.namelist():
            sroot = ET.fromstring(zf.read("xl/sharedStrings.xml"))
            for si in sroot:
                if si.tag.endswith("}si"):
                    runs = [t.text for t in si.iter() if t.tag.endswith("}t") and t.text]
                    shared.append(clean_line("".join(runs)).replace("\n", " "))

        sheets = sorted([n for n in zf.namelist() if re.match(r"^xl/worksheets/sheet\d+\.xml$", n)], key=slide_sort_key)
        for sidx, sname in enumerate(sheets, start=1):
            lines.append(f"## Worksheet {sidx} (`{os.path.basename(sname)}`)")
            wroot = ET.fromstring(zf.read(sname))
            rows = []
            for row_el in wroot.iter():
                if row_el.tag.endswith("}row"):
                    vals = []
                    for c_el in row_el:
                        if c_el.tag.endswith("}c"):
                            ctype = c_el.attrib.get("t", "")
                            v_txt = ""
                            for sub in c_el.iter():
                                if sub.tag.endswith("}v") and sub.text is not None:
                                    v_txt = sub.text
                                    break
                                if sub.tag.endswith("}t") and sub.text is not None:
                                    v_txt = sub.text
                                    break
                            if ctype == "s" and v_txt.isdigit() and int(v_txt) < len(shared):
                                v_txt = shared[int(v_txt)]
                            vals.append(clean_line(v_txt))
                    if any(vals):
                        rows.append(vals)
                    if len(rows) >= 150:
                        break
            if rows:
                cols = max(len(r) for r in rows)
                norm = [r + [""] * (cols - len(r)) for r in rows]
                lines.append("| " + " | ".join(norm[0]) + " |")
                lines.append("| " + " | ".join(["---"] * cols) + " |")
                for r in norm[1:]:
                    lines.append("| " + " | ".join(r) + " |")
            else:
                lines.append("*(Empty sheet)*")
            lines.append("")
    return {"kind": "xlsx", "markdown": "\n".join(lines)}


def extract_odf(src: Path) -> dict:
    lines = [f"- **Format:** OpenDocument (`{src.suffix.lower()}`)", ""]
    with zipfile.ZipFile(src, "r") as zf:
        root = ET.fromstring(zf.read("content.xml"))
        for elem in root.iter():
            if elem.tag.endswith("}p") or elem.tag.endswith("}h"):
                txt = clean_line("".join(elem.itertext()))
                if txt:
                    prefix = "## " if elem.tag.endswith("}h") else ""
                    lines.append(f"{prefix}{txt}")
                    lines.append("")
    return {"kind": "odf", "markdown": "\n".join(lines)}


def extract_archive(src: Path) -> dict:
    lines = [f"- **Format:** Archive (`{src.name}`)", ""]
    entries = []
    if zipfile.is_zipfile(src):
        with zipfile.ZipFile(src, "r") as zf:
            for info in zf.infolist()[:300]:
                entries.append(f"- `{info.filename}` ({human_bytes(info.file_size)})")
    elif tarfile.is_tarfile(src):
        with tarfile.open(src, "r:*") as tf:
            for member in tf.getmembers()[:300]:
                entries.append(f"- `{member.name}` ({human_bytes(member.size)})")
    lines.append(f"## Archive Manifest (`{len(entries)}` entries shown)")
    lines.extend(entries or ["*(Empty archive)*"])
    return {"kind": "archive", "markdown": "\n".join(lines)}


def extract_media_or_generic(src: Path) -> dict:
    ext = src.suffix.lower()
    lines = [f"- **Format:** `{ext or 'binary/unknown'}`"]
    try:
        file_out = subprocess.check_output(["file", "-b", str(src)], text=True, timeout=4).strip()
        lines.append(f"- **Detected Type:** `{file_out}`")
    except Exception:
        pass

    if ext in {".mp3", ".wav", ".m4a", ".flac", ".ogg", ".mp4", ".mov", ".webm", ".mkv"}:
        try:
            probe = subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(src)],
                text=True,
                timeout=6,
            )
            pdata = json.loads(probe)
            fmt = pdata.get("format", {})
            dur = fmt.get("duration")
            if dur:
                lines.append(f"- **Duration:** `{float(dur):.2f}s`")
            for st in pdata.get("streams", []):
                stype = st.get("codec_type", "stream")
                cname = st.get("codec_name", "?")
                dims = f" {st.get('width')}x{st.get('height')}" if st.get("width") else ""
                sr = f" {st.get('sample_rate')}Hz" if st.get("sample_rate") else ""
                lines.append(f"- **Stream (`{stype}`):** `{cname}{dims}{sr}`")
        except Exception:
            pass
        lines.append("")
        lines.append("*(Multimodal agents can inspect this media file directly at the original path above.)*")
        return {"kind": "media", "markdown": "\n".join(lines)}

    if ext in {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".pdf"}:
        lines.append("")
        lines.append("*(Multimodal agents can read/view this PDF or image directly via `read_file` on the original saved path.)*")
        return {"kind": "multimodal", "markdown": "\n".join(lines)}

    if ext in {".csv", ".tsv"}:
        delim = "\t" if ext == ".tsv" else ","
        raw = src.read_text(encoding="utf-8", errors="replace").splitlines()
        reader = list(csv.reader(raw[:60], delimiter=delim))
        lines.append(f"- **Total Lines:** `{len(raw)}`")
        lines.append("")
        if reader:
            cols = max(len(r) for r in reader)
            norm = [r + [""] * (cols - len(r)) for r in reader[:25]]
            lines.append("## Preview (First 25 Rows)")
            lines.append("| " + " | ".join(norm[0]) + " |")
            lines.append("| " + " | ".join(["---"] * cols) + " |")
            for r in norm[1:]:
                lines.append("| " + " | ".join(r) + " |")
        return {"kind": "tabular", "markdown": "\n".join(lines)}

    # Check if UTF-8 text/code
    sample = src.read_bytes()[:8192]
    if b"\x00" not in sample:
        txt = src.read_text(encoding="utf-8", errors="replace")
        line_count = txt.count("\n") + 1
        lines.append(f"- **Line Count:** `{line_count}`")
        lines.append("")
        lines.append("## Preview (First 80 Lines)")
        lines.append("```")
        lines.extend(txt.splitlines()[:80])
        lines.append("```")
        return {"kind": "text", "markdown": "\n".join(lines)}

    return {"kind": "binary", "markdown": "\n".join(lines)}


def main() -> int:
    if len(sys.argv) < 3:
        print(json.dumps({"ok": False, "error": "Usage: extract.py <input_file> <output_md_path>"}))
        return 2

    src = Path(sys.argv[1]).resolve()
    out_md = Path(sys.argv[2]).resolve()
    media_dir = out_md.parent / f"{src.name}.media"

    if not src.is_file():
        print(json.dumps({"ok": False, "error": f"File not found: {src}"}))
        return 1

    ext = src.suffix.lower()
    size = src.stat().st_size

    try:
        if ext in {".pptx", ".ppsx", ".potx"}:
            res = extract_pptx(src, media_dir)
        elif ext in {".ppt", ".pps"}:
            res = extract_legacy_ppt(src, media_dir)
        elif ext == ".docx":
            res = extract_docx(src)
        elif ext == ".xlsx":
            res = extract_xlsx(src)
        elif ext in {".odp", ".odt", ".ods"}:
            res = extract_odf(src)
        elif ext in {".zip", ".tar", ".gz", ".tgz"} and (zipfile.is_zipfile(src) or tarfile.is_tarfile(src)):
            res = extract_archive(src)
        else:
            res = extract_media_or_generic(src)

        header = [
            f"# Gas City Dropzone Extract: `{src.name}`",
            "",
            f"- **Original Saved File:** `{src}`",
            f"- **File Size:** `{human_bytes(size)}` (`{size}` bytes)",
        ]
        full_md = "\n".join(header) + "\n" + res.get("markdown", "") + "\n"
        out_md.write_text(full_md, encoding="utf-8")

        preview_snippet = "\n".join(full_md.splitlines()[:35])
        print(
            json.dumps(
                {
                    "ok": True,
                    "kind": res.get("kind", "unknown"),
                    "slides": res.get("slides"),
                    "mediaFiles": res.get("mediaFiles", []),
                    "extractedMdPath": str(out_md),
                    "preview": preview_snippet,
                }
            )
        )
        return 0
    except Exception as exc:
        fallback = (
            f"# Gas City Dropzone Metadata: `{src.name}`\n\n"
            f"- **Original Saved File:** `{src}`\n"
            f"- **File Size:** `{human_bytes(size)}`\n"
            f"- **Extractor Note:** `{exc}`\n"
        )
        out_md.write_text(fallback, encoding="utf-8")
        print(
            json.dumps(
                {
                    "ok": True,
                    "kind": "raw",
                    "extractedMdPath": str(out_md),
                    "warning": str(exc),
                    "preview": fallback,
                }
            )
        )
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
