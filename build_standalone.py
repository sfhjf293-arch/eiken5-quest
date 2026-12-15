#!/usr/bin/env python3
"""Bundle eiken5-quest DX into a single self-contained HTML file with embedded icons, artwork, CSS, and JS."""
import base64
import io
import json
import os
import sys
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))


def img_to_data_uri(rel_path, size, quality=80):
    im = Image.open(os.path.join(ROOT, rel_path)).convert("RGB")
    if isinstance(size, tuple):
        im = im.resize(size, Image.Resampling.LANCZOS)
    else:
        im = im.resize((size, size), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=quality, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def read_text(rel_path):
    with open(os.path.join(ROOT, rel_path), "r", encoding="utf-8") as f:
        return f.read()


def build(out_paths):
    css = read_text("css/style.css")
    js_files = [
        "js/data-meta.js",
        "js/data-vocab.js",
        "js/data-grammar.js",
        "js/data-reorder.js",
        "js/data-listening.js",
        "js/sound.js",
        "js/action-bubble.js",
        "js/action-chameleon.js",
        "js/app.js",
    ]
    scripts_html = "\n".join(f"<script>\n{read_text(p)}\n</script>" for p in js_files)

    assets = {
        "appIcon": img_to_data_uri("icons/icon-512.png", 160, 82),
        "mascotCheer": img_to_data_uri("icons/mascot-cheer.png", 180, 82),
        "worldMap": img_to_data_uri("assets/world-map.jpg", (640, 360), 78),
        "bossSlime": img_to_data_uri("assets/boss-slime.jpg", 180, 80),
        "bossDragon": img_to_data_uri("assets/boss-dragon.jpg", 180, 80),
        "bossGolem": img_to_data_uri("assets/boss-golem.jpg", 180, 80),
        "bossPhoenix": img_to_data_uri("assets/boss-phoenix.jpg", 180, 80),
        "gachaChest": img_to_data_uri("assets/gacha-chest.jpg", 180, 80),
        "chameleonHero": img_to_data_uri("assets/chameleon-hero.jpg", 180, 80),
    }

    html = f"""<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <title>えいけん5きゅう クエスト DX</title>
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="えいけん5級" />
  <meta name="theme-color" content="#FF8A2B" />
  <link rel="apple-touch-icon" sizes="180x180" href="{assets['appIcon']}" />
  <style>
{css}
  </style>
</head>
<body>
  <canvas id="confetti-canvas" aria-hidden="true"></canvas>
  <div id="app" class="app-shell"></div>
  <script>
    window.EIKEN5_ASSETS = {json.dumps(assets)};
  </script>
  {scripts_html}
</body>
</html>
"""
    for p in out_paths:
        with open(p, "w", encoding="utf-8") as f:
            f.write(html)
        print(f"Wrote {p} ({len(html):,} bytes)")


if __name__ == "__main__":
    targets = sys.argv[1:] or [os.path.join(ROOT, "eiken5-quest-standalone.html")]
    build(targets)
