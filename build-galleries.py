#!/usr/bin/env python3
"""
Optimizador de imágenes para las galerías de Zonda Media.

Qué hace:
  - Toma las fotos originales de las carpetas de cada categoría (NO las toca).
  - Genera versiones optimizadas para web en  web/<categoria>/
    (máx. 2000px, comprimidas). Solo re-procesa las que cambiaron.

Importante:
  - Este script NO define el orden ni las filas de la galería. Eso vive en
    data/<categoria>.json (curado a mano), para poder elegir el orden y qué
    fotos van juntas en la misma fila horizontal.

Cómo usarlo:
  1) Poné/actualizá las fotos en las carpetas de la categoría.
  2) Corré:  python3 build-galleries.py
  3) Avisá el orden deseado y se actualiza data/<categoria>.json.
"""

import os
import re
import subprocess

# ── Categorías → carpetas de ORIGINALES (pueden ser varias) ───
CATEGORIES = {
    "performers": {"folders": ["Debris", "sacred temple"]},
    "concerts":  {"folders": ["concerts/Silky Roads", "concerts/Karaka Coolum"]},
    # "people":    {"folders": ["People"]},
    # "landscapes":{"folders": ["Landscapes"]},
}

IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".heic")
MAX_DIM = 2000       # lado más largo (px) de las versiones web
QUALITY = 72         # calidad JPEG (0-100)

BASE = os.path.dirname(os.path.abspath(__file__))
WEB_DIR = os.path.join(BASE, "web")


def optimize(src_path, out_path):
    subprocess.run(
        [
            "sips",
            "-Z", str(MAX_DIM),
            "--setProperty", "format", "jpeg",
            "--setProperty", "formatOptions", str(QUALITY),
            src_path,
            "--out", out_path,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def build():
    for slug, cfg in CATEGORIES.items():
        web_folder = os.path.join(WEB_DIR, slug)
        os.makedirs(web_folder, exist_ok=True)

        optimized, skipped, total = 0, 0, 0
        for folder in cfg["folders"]:
            src_folder = os.path.join(BASE, folder)
            if not os.path.isdir(src_folder):
                print(f"⚠  '{folder}' no existe — salteando esa carpeta.")
                continue

            for name in sorted(os.listdir(src_folder)):
                if not name.lower().endswith(IMAGE_EXTS) or name.startswith("."):
                    continue
                total += 1
                src_path = os.path.join(src_folder, name)
                out_name = os.path.splitext(name)[0] + ".jpg"
                out_path = os.path.join(web_folder, out_name)

                if (not os.path.exists(out_path)
                        or os.path.getmtime(src_path) > os.path.getmtime(out_path)):
                    try:
                        optimize(src_path, out_path)
                        optimized += 1
                    except subprocess.CalledProcessError:
                        print(f"   ✗ no se pudo optimizar {name}")
                else:
                    skipped += 1

        print(f"✔  {slug}: {total} imágenes en web/{slug}/ "
              f"(optimizadas {optimized}, sin cambios {skipped})")

    print("\nEl orden y las filas de cada galería se editan en data/<categoria>.json")


if __name__ == "__main__":
    build()
