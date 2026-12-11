#!/usr/bin/env python3
"""Bundle eiken5-quest into a single self-contained HTML file with embedded icons, CSS, and JS."""
import base64
import io
import os
import sys
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))


def img_to_data_uri(path, size, fmt="JPEG", quality=82):
    im = Image.open(path).convert("RGB").resize((size, size), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    if fmt == "PNG":
        im.save(buf, format="PNG", optimize=True)
        mime = "image/png"
    else:
        im.save(buf, format="JPEG", quality=quality, optimize=True)
        mime = "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def read_text(rel_path):
    with open(os.path.join(ROOT, rel_path), "r", encoding="utf-8") as f:
        return f.read()


def build(out_paths):
    css = read_text("css/style.css")
    data_js = read_text("js/data.js")
    sound_js = read_text("js/sound.js")
    app_js = read_text("js/app.js")

    icon_data = img_to_data_uri(os.path.join(ROOT, "icons/icon-512.png"), 180, fmt="JPEG", quality=84)
    mascot_data = img_to_data_uri(os.path.join(ROOT, "icons/mascot-cheer.png"), 220, fmt="JPEG", quality=84)

    html = f"""<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <title>えいけん5きゅう クエスト | ゲームでたのしく英検5級れんしゅう</title>
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="えいけん5級" />
  <meta name="theme-color" content="#FF8A2B" />
  <link rel="apple-touch-icon" sizes="180x180" href="{icon_data}" />
  <link rel="icon" type="image/jpeg" href="{icon_data}" />
  <style>
{css}
  </style>
</head>
<body>
  <canvas id="confetti-canvas" aria-hidden="true"></canvas>
  <div id="app" class="app-shell"></div>
  <script>
    window.EIKEN5_ASSETS = {{
      appIcon: "{icon_data}",
      mascotCheer: "{mascot_data}"
    }};
  </script>
  <script>
{data_js}
  </script>
  <script>
{sound_js}
  </script>
  <script>
{app_js}
  </script>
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
