"""Build one self-contained HTML file from index.html + assets/ (for uploading to Mashov).

    python3 build_single.py

Writes dist/שני-צדדים-מטבע-אחד.html. It opens with a double-click, offline, with no assets/ folder.
"""
import base64, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "dist", "שני-צדדים-מטבע-אחד.html")
MIME = {".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png"}


def read(rel, mode="r"):
    with open(os.path.join(HERE, rel), mode, **({} if "b" in mode else {"encoding": "utf-8"})) as f:
        return f.read()


def data_uri(rel):
    return f"data:{MIME[os.path.splitext(rel)[1]]};base64," + base64.b64encode(read(rel, "rb")).decode()


html = read("index.html")

# stylesheets and scripts -> inline blocks
html = re.sub(r'<link rel="stylesheet" href="(assets/[^"]+)">',
              lambda m: "<style>\n" + read(m.group(1)) + "\n</style>", html)
html = re.sub(r'<script src="(assets/[^"]+)"></script>',
              lambda m: "<script>\n" + read(m.group(1)) + "\n</script>", html)

# the PNG stills behind the animated WebPs are only a fallback; drop them to save ~1.6 MB
html = re.sub(r' data-fallback="assets/3d/[^"]+"', "", html)

# fonts and images -> data URIs (each file is encoded once and reused)
cache = {}
html = re.sub(r'assets/(?:fonts|3d)/[A-Za-z0-9_.-]+\.(?:woff2|webp|png)',
              lambda m: cache.setdefault(m.group(0), data_uri(m.group(0))), html)

left = re.findall(r'["(]assets/[^")]+', html)
assert not left, f"still references external assets: {left}"

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    f.write(html)
print(f"wrote {OUT} ({os.path.getsize(OUT) / 1e6:.1f} MB)")
