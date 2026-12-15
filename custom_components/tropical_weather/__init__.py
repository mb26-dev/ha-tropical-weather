"""Tropical Weather Card - serves the card and the photorealistic pack and loads the card in every dashboard."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .const import CARD_FILE, CARD_URL, DOMAIN, PACK_URL

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Nothing to do before a config entry exists."""
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Serve the card once per Home Assistant run and add it to every dashboard."""
    if hass.data.get(DOMAIN):
        return True
    frontend = Path(__file__).parent / "frontend"
    card = frontend / CARD_FILE
    version = await hass.async_add_executor_job(lambda: card.stat().st_mtime_ns)
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(CARD_URL, str(card), True),
            StaticPathConfig(PACK_URL, str(frontend / "photoreal"), True),
        ]
    )
    add_extra_js_url(hass, f"{CARD_URL}?v={version}")
    hass.data[DOMAIN] = True
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Static paths stay registered until the next restart; the card stops loading after it."""
    return True
