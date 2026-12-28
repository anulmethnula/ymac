"""Replace the catalogue from an authorized WooCommerce CSV and uploads ZIP."""

import csv
import html
import json
import re
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from sys import argv
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "public/media/catalogue"
TARGET = ROOT / "src/catalogue.ts"
KINDS = {"shoes", "sandals", "slippers"}


def specifications(row):
    fields = {"color": set(), "size": set(), "material": set()}
    for column in ("Short description", "Description"):
        raw = row[column].replace(r"\n", "\n").replace(r"\r", "\n")
        text = html.unescape(re.sub(r"<[^>]+>", "\n", raw))
        for match in re.finditer(
            r"^\s*(colou?r|sizes?|material\s+type)[ \t]*[:-][ \t]*([^\r\n]+)",
            text,
            flags=re.I | re.M,
        ):
            label, value = match.groups()
            value = " ".join(value.split()).strip()
            if value.lower() in {"", "nan", "none", "n/a", "-"}:
                continue
            field = "color" if label.lower().startswith("col") else "size" if label.lower().startswith("size") else "material"
            # Some legacy records have a material specification mislabeled as a color.
            if field == "color" and (re.search(r"\d|synthetic|insocks|lining|webbing|pvc|mould", value, re.I) or len(value) > 48):
                continue
            if field == "size" and not re.fullmatch(r"[\d\s,./–—-]+(?:\s*CM)?", value, re.I):
                continue
            if len(value) <= 200:
                fields[field].add(value)
    result = {}
    for key, values in fields.items():
        if len({value.casefold() for value in values}) == 1:
            result[key] = sorted(values)[0]
    return result


def record(row, archive, members):
    ident = row["ID"].strip()
    if not ident.isdecimal():
        raise ValueError(f"Invalid WooCommerce ID: {ident!r}")
    categories = [part.strip() for part in re.split(r"[,>]", row["Categories"])]
    category = next((part for part in categories if part in {"Men", "Women", "Kids"}), None)
    kind = next((part for part in categories if part.lower() in KINDS), None)
    if kind is None:
        match = re.search(r"(?:variety|varient)\s*[:-]\s*(?:\w+\s+)?(slippers?|sandals?|shoes?)\b", row["Short description"], re.I)
        if match:
            kind = match[1].lower().rstrip("s").capitalize() + "s"
    if not category or not kind:
        raise ValueError(f"Missing verified category or type for WooCommerce ID {ident}")
    name = row["Name"].strip()
    if not name:
        raise ValueError(f"Missing name for WooCommerce ID {ident}")
    item = {
        "id": f"wc-{ident}", "code": row["SKU"].strip() or name, "name": name,
        "category": category, "kind": kind, "image": "", "useCustomImage": True,
        **specifications(row),
    }
    urls = list(dict.fromkeys(url.strip() for url in row["Images"].split(",") if url.strip()))
    if urls:
        path = unquote(urlsplit(urls[0]).path).removeprefix("/wp-content/")
        if path not in members:
            raise ValueError(f"Primary photo for WooCommerce ID {ident} is missing from the ZIP: {path}")
        with Image.open(BytesIO(archive.read(path))) as original:
            image = ImageOps.exif_transpose(original)
            image = image.convert("RGBA" if "A" in image.getbands() or "transparency" in image.info else "RGB")
            for key, suffix, size in (("imageSmall", "-small", 480), ("image", "", 960)):
                copy = image.copy()
                copy.thumbnail((size, size), Image.Resampling.LANCZOS)
                filename = f"wc-{ident}{suffix}.webp"
                copy.save(MEDIA / filename, quality=85, method=5)
                item[key] = f"/media/catalogue/{filename}"
        gallery = []
        for index, url in enumerate(urls[1:], start=1):
            extra = unquote(urlsplit(url).path).removeprefix("/wp-content/")
            if extra not in members:
                print(f"Skipped unmatched gallery photo for {ident}: {extra}")
                continue
            with Image.open(BytesIO(archive.read(extra))) as original:
                angle = ImageOps.exif_transpose(original).convert("RGBA")
                angle.thumbnail((960, 960), Image.Resampling.LANCZOS)
                filename = f"wc-{ident}-angle-{index}.webp"
                angle.save(MEDIA / filename, quality=85, method=5)
                gallery.append(f"/media/catalogue/{filename}")
        if gallery:
            item["gallery"] = gallery
    return item


def main(csv_path, zip_path):
    with open(csv_path, encoding="utf-8-sig", newline="") as stream:
        rows = [
            row for row in csv.DictReader(stream)
            if row["Published"] == "1" and row["Visibility in catalog"] == "visible" and row["Type"] != "variation"
        ]
    if not rows or len({row["ID"] for row in rows}) != len(rows):
        raise ValueError("The published export is empty or has duplicate product IDs.")
    MEDIA.mkdir(parents=True, exist_ok=True)
    with ZipFile(zip_path) as archive, ThreadPoolExecutor(max_workers=6) as pool:
        members = set(archive.namelist())
        products = list(pool.map(lambda row: record(row, archive, members), rows))
    temporary = TARGET.with_suffix(".tmp")
    temporary.write_text(
        "/* Imported from the supplied WooCommerce export and uploads archive. */\nexport const catalogue = "
        + json.dumps(products, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    temporary.replace(TARGET)
    print(f"Imported {len(products)} products; {sum(bool(item['image']) for item in products)} with verified photos.")


if __name__ == "__main__":
    main(*argv[1:])
