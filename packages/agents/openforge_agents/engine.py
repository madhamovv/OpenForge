"""Single-turn agent engine with injected AI provider."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime
from uuid import uuid4

from openforge_ai import AIProvider


@dataclass(frozen=True, slots=True)
class AgentResult:
    """A completed agent execution."""

    run_id: str
    agent_id: str
    prompt: str
    output: str
    created_at: datetime


class AgentEngine:
    """Execute a prompt using a configured AI provider."""

    def __init__(self, provider: AIProvider) -> None:
        self._provider = provider

    async def run(self, prompt: str, *, agent_id: str = "default") -> AgentResult:
        """Validate and execute one agent turn."""
        normalized = prompt.strip()
        if not normalized:
            raise ValueError("Prompt cannot be empty")
        if not agent_id.strip():
            raise ValueError("Agent ID cannot be empty")
        output = await self._provider.generate(normalized)
        return AgentResult(str(uuid4()), agent_id, normalized, output, datetime.now(UTC))
