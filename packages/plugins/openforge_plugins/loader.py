"""Discover plugins installed in the current Python environment."""

from __future__ import annotations

from importlib.metadata import entry_points
from typing import Any


def discover_plugins(group: str = "openforge.plugins") -> dict[str, Any]:
    """Load all entry points in *group*, returning objects keyed by entry-point name.

    Loading executes trusted installed Python code. Only install plugins from sources
    the operator trusts; this mechanism is not a sandbox.
    """
    loaded: dict[str, Any] = {}
    for point in sorted(entry_points(group=group), key=lambda item: item.name):
        if point.name in loaded:
            raise ValueError(f"Duplicate plugin entry point: {point.name}")
        loaded[point.name] = point.load()
    return loaded
