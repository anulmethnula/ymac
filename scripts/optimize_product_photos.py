"""Download and optimize the product images referenced by the catalogue."""

import json
import re
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
CATALOGUE = ROOT / "src" / "catalogue.ts"
OUTPUT = ROOT / "public" / "media" / "products"


def optimize(product):
    url = re.sub(r"-\d+x\d+(?=\.[a-z]+$)", "", product["image"])
    with urlopen(url, timeout=20) as response:
        data = response.read()
    with Image.open(BytesIO(data)) as original:
        for suffix, width in (("-small", 480), ("", 960)):
            image = original.convert("RGBA" if "A" in original.getbands() or "transparency" in original.info else "RGB")
            image.thumbnail((width, width), Image.Resampling.LANCZOS)
            image.save(OUTPUT / f"{product['id']}{suffix}.webp", quality=85, method=6)
    print(product["id"], len(data))


if __name__ == "__main__":
    source = CATALOGUE.read_text(encoding="utf-8")
    products, _ = json.JSONDecoder().raw_decode(source.split("export const catalogue = ", 1)[1])
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(optimize, products))
