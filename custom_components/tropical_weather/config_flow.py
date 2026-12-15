"""Config flow for the Tropical Weather Card: one entry, no settings."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

from .const import DOMAIN


class TropicalWeatherConfigFlow(ConfigFlow, domain=DOMAIN):
    """Add the card with one click; all card settings live in the card editor."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Confirm and create the single entry."""
        if user_input is not None:
            return self.async_create_entry(title="Tropical Weather Card", data={})
        return self.async_show_form(step_id="user")
