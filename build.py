"""Builds the card for the integration from src/ (card source + translations + tile icons)."""
import json
from pathlib import Path

root = Path(__file__).parent
card = (root / "src" / "card.src.js").read_text(encoding="utf-8")
i18n = (root / "src" / "i18n.js").read_text(encoding="utf-8")
i18n += "\n" + (root / "src" / "tile_icons.js").read_text(encoding="utf-8")
assert card.count("/*__I18N__*/") == 1, "translation marker missing in card source"
out = root / "custom_components" / "tropical_weather" / "frontend" / "tropical-weather-card.js"
out.write_text(card.replace("/*__I18N__*/", i18n.rstrip() + "\n"), encoding="utf-8")
version = card.split('const TWC_VERSION = "', 1)[1].split('"', 1)[0]
manifest = json.loads((out.parents[1] / "manifest.json").read_text(encoding="utf-8"))
assert manifest["version"] == version, f"manifest version {manifest['version']} != card version {version}"
print(f"{out.relative_to(root)} built ({version})")
