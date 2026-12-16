"""Small synchronous client for the versioned OpenForge API."""

from __future__ import annotations

from typing import Any
from urllib.parse import urljoin

import httpx


def _json_object(response: httpx.Response) -> dict[str, Any]:
    """Decode an object response and reject unexpected JSON shapes."""
    payload = response.json()
    if not isinstance(payload, dict):
        raise ValueError("OpenForge API returned a non-object JSON response")
    return payload


class OpenForgeClient:
    """HTTP client. Use as a context manager to close its connection pool."""

    def __init__(
        self,
        base_url: str = "http://127.0.0.1:8000",
        *,
        timeout: float = 10.0,
        transport: httpx.BaseTransport | None = None,
    ) -> None:
        self._base = base_url.rstrip("/") + "/"
        self._client = httpx.Client(timeout=timeout, transport=transport)

    def close(self) -> None:
        """Close the underlying HTTP client."""
        self._client.close()

    def __enter__(self) -> OpenForgeClient:
        return self

    def __exit__(self, *_: object) -> None:
        self.close()

    def status(self) -> dict[str, Any]:
        """Fetch service status."""
        response = self._client.get(urljoin(self._base, "api/v1/status"))
        response.raise_for_status()
        return _json_object(response)

    def run_agent(self, prompt: str, *, agent_id: str = "default") -> dict[str, Any]:
        """Run an agent with one prompt and return its result."""
        response = self._client.post(
            urljoin(self._base, "api/v1/agents/run"), json={"agent_id": agent_id, "prompt": prompt}
        )
        response.raise_for_status()
        return _json_object(response)
