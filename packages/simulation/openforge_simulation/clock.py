"""Deterministic simulation clock independent of wall time."""

from __future__ import annotations


class SimulationClock:
    """A manually advanced clock useful for repeatable simulation loops."""

    def __init__(self, *, start: float = 0.0) -> None:
        if start < 0:
            raise ValueError("Simulation time cannot start below zero")
        self._time = float(start)

    @property
    def time(self) -> float:
        """Current simulated time in seconds."""
        return self._time

    def advance(self, seconds: float) -> float:
        """Advance the clock by a positive finite amount and return new time."""
        if seconds <= 0:
            raise ValueError("Advance duration must be positive")
        self._time += seconds
        return self._time
