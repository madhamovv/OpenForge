"""Minimal sequential workflow executor with fail-fast behavior."""

from __future__ import annotations

from collections.abc import Awaitable, Callable, Sequence
from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class WorkflowStep:
    """One named asynchronous operation in a workflow."""

    name: str
    action: Callable[[Any], Awaitable[Any]]

    def __post_init__(self) -> None:
        if not self.name.strip():
            raise ValueError("Workflow step name cannot be empty")


class WorkflowRunner:
    """Run steps sequentially, passing each output into the next step."""

    async def run(self, steps: Sequence[WorkflowStep], initial: Any = None) -> Any:
        """Execute a workflow; exceptions stop execution and propagate to caller."""
        if not steps:
            raise ValueError("Workflow must contain at least one step")
        value = initial
        for step in steps:
            value = await step.action(value)
        return value
