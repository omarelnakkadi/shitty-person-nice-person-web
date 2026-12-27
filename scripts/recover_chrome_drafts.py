"""Recover all spnp_ localStorage drafts from Chrome's LevelDB files (handles Snappy-compressed .ldb & raw .log)."""

import json
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

LDB_DIR = Path(r"C:\Users\user\AppData\Local\Google\Chrome\User Data\Default\Local Storage\leveldb")
OUT_DIR = Path(r"E:\AntigravityProjects\shitty-person-nice-person-web\.content-backups\recovered")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def extract_from_bytes(name: str, data: bytes) -> int:
    found = 0
    for m in re.finditer(rb"spnp_[a-zA-Z0-9_]+", data):
        key = m.group(0).decode("ascii", errors="ignore")
        chunk = data[m.end() : m.end() + 131072]

        # Try UTF-8
        idx = chunk.find(b'{"')
        if idx != -1 and idx < 64:
            txt = chunk[idx:].decode("utf-8", errors="ignore")
            try:
                obj, _ = json.JSONDecoder().raw_decode(txt)
                if isinstance(obj, dict):
                    out_file = OUT_DIR / f"{name}_{m.start()}_{key}.json"
                    out_file.write_text(json.dumps(obj, indent=2, ensure_ascii=False), encoding="utf-8")
                    body_chars = sum(len(str(s.get("body", ""))) for s in obj.get("sections", []) if isinstance(s, dict))
                    print(f"  [UTF8]  {out_file.name} | title={obj.get('title')!r} | body_chars={body_chars} | len={len(json.dumps(obj))}")
                    found += 1
                    continue
            except Exception as e:
                print(f"  [UTF8-ERR] {name}@{m.start()} ({key}): {e}")

        # Try UTF-16LE
        idx16 = chunk.find(b'{\x00"\x00')
        if idx16 != -1 and idx16 < 64:
            txt = chunk[idx16:].decode("utf-16-le", errors="ignore")
            try:
                obj, _ = json.JSONDecoder().raw_decode(txt)
                if isinstance(obj, dict):
                    out_file = OUT_DIR / f"{name}_{m.start()}_{key}_u16.json"
                    out_file.write_text(json.dumps(obj, indent=2, ensure_ascii=False), encoding="utf-8")
                    body_chars = sum(len(str(s.get("body", ""))) for s in obj.get("sections", []) if isinstance(s, dict))
                    print(f"  [UTF16] {out_file.name} | title={obj.get('title')!r} | body_chars={body_chars} | len={len(json.dumps(obj))}")
                    found += 1
                    continue
            except Exception as e:
                print(f"  [UTF16-ERR] {name}@{m.start()} ({key}): {e}")

        # Raw snippet fallback (e.g. if Snappy-compressed block inside .ldb)
        raw_preview = chunk[:200].decode("utf-8", errors="replace").replace("\n", " ")
        print(f"  [RAW]   {name}@{m.start()} ({key}): {raw_preview!r}")
    return found


def main() -> None:
    total = 0
    for p in sorted(LDB_DIR.iterdir(), key=lambda x: x.stat().st_mtime, reverse=True):
        if p.suffix not in (".ldb", ".log"):
            continue
        try:
            data = p.read_bytes()
        except Exception:
            continue
        if b"spnp_" not in data:
            continue
        print(f"FILE: {p.name} ({len(data):,} bytes)")
        total += extract_from_bytes(p.stem, data)
    print(f"\nTotal JSON drafts recovered: {total}")


if __name__ == "__main__":
    main()
