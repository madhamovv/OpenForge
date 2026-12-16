from __future__ import annotations

import pytest
from openforge_core import PluginMetadata, PluginRegistry


def test_registry_registers_and_lists_plugins() -> None:
    registry = PluginRegistry()
    instance = object()
    registry.register(PluginMetadata("demo", "1.0"), instance)
    assert registry.get("demo") is instance
    assert [item.name for item in registry.list()] == ["demo"]


def test_registry_rejects_duplicates() -> None:
    registry = PluginRegistry()
    metadata = PluginMetadata("demo", "1")
    registry.register(metadata, object())
    with pytest.raises(ValueError, match="already registered"):
        registry.register(metadata, object())


def test_metadata_rejects_blank_name() -> None:
    with pytest.raises(ValueError, match="name"):
        PluginMetadata(" ", "1")
