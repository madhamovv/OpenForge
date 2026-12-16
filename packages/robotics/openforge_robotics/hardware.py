"""Minimal asynchronous hardware interface for interchangeable device adapters."""

from __future__ import annotations

from typing import Protocol, runtime_checkable


@runtime_checkable
class HardwareDevice(Protocol):
    """Operations shared by hardware adapters."""

    @property
    def device_id(self) -> str: ...

    async def connect(self) -> None: ...

    async def disconnect(self) -> None: ...

    async def read(self, channel: str) -> float: ...

    async def write(self, channel: str, value: float) -> None: ...


class MockHardware:
    """In-memory device with predictable readings and strict connection checks."""

    def __init__(self, device_id: str = "mock-1") -> None:
        if not device_id.strip():
            raise ValueError("Device ID cannot be empty")
        self._device_id = device_id
        self._connected = False
        self._channels: dict[str, float] = {}

    @property
    def device_id(self) -> str:
        return self._device_id

    @property
    def connected(self) -> bool:
        return self._connected

    async def connect(self) -> None:
        self._connected = True

    async def disconnect(self) -> None:
        self._connected = False

    async def read(self, channel: str) -> float:
        self._require_connected()
        self._validate_channel(channel)
        return self._channels.get(channel, 0.0)

    async def write(self, channel: str, value: float) -> None:
        self._require_connected()
        self._validate_channel(channel)
        self._channels[channel] = float(value)

    def _require_connected(self) -> None:
        if not self._connected:
            raise RuntimeError("Hardware device is not connected")

    @staticmethod
    def _validate_channel(channel: str) -> None:
        if not channel.strip():
            raise ValueError("Channel cannot be empty")
