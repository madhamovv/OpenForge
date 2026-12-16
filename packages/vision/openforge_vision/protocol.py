"""Framework-neutral contracts for pluggable vision implementations."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, slots=True)
class VisionResult:
    """A normalized label and confidence returned by an image analyzer."""

    label: str
    confidence: float

    def __post_init__(self) -> None:
        if not self.label.strip():
            raise ValueError("Vision result label cannot be empty")
        if not 0.0 <= self.confidence <= 1.0:
            raise ValueError("Confidence must be between 0 and 1")


class ImageAnalyzer(Protocol):
    """Interface implemented by optional ONNX or PyTorch analyzers."""

    async def analyze(self, image: bytes) -> list[VisionResult]:
        """Analyze encoded image bytes and return normalized detections."""
