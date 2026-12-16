"""Small in-memory registry for explicitly registered plugins."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class PluginMetadata:
    """Public metadata describing a plugin without exposing its implementation."""

    name: str
    version: str
    description: str = ""

    def __post_init__(self) -> None:
        if not self.name.strip():
            raise ValueError("Plugin name cannot be empty")
        if not self.version.strip():
            raise ValueError("Plugin version cannot be empty")


class PluginRegistry:
    """Process-local registry with duplicate protection."""

    def __init__(self) -> None:
        self._plugins: dict[str, tuple[PluginMetadata, Any]] = {}

    def register(self, metadata: PluginMetadata, plugin: Any) -> None:
        """Register one plugin instance; refuse to silently replace another."""
        if metadata.name in self._plugins:
            raise ValueError(f"Plugin '{metadata.name}' is already registered")
        self._plugins[metadata.name] = (metadata, plugin)

    def get(self, name: str) -> Any:
        """Return a registered plugin instance or raise KeyError."""
        return self._plugins[name][1]

    def list(self) -> list[PluginMetadata]:
        """Return plugin metadata in registration order."""
        return [entry[0] for entry in self._plugins.values()]
