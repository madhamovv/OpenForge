"""Model-independent text generation interfaces and adapters."""

from __future__ import annotations

from typing import Protocol
from urllib.parse import urlparse

import httpx


class AIProvider(Protocol):
    """Provider contract consumed by agents."""

    async def generate(self, prompt: str) -> str:
        """Generate one text response from a prompt."""


class MockProvider:
    """Deterministic provider for local development and tests."""

    async def generate(self, prompt: str) -> str:
        if not prompt.strip():
            raise ValueError("Prompt cannot be empty")
        return f"Mock response: {prompt.strip()}"


class OpenAICompatibleProvider:
    """Adapter for chat-completions compatible APIs, including local servers.

    The caller supplies credentials explicitly; the secret is never included in errors.
    """

    def __init__(
        self,
        *,
        base_url: str,
        api_key: str,
        model: str,
        timeout: float = 30.0,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        parsed_url = urlparse(base_url)
        local_hosts = {"localhost", "127.0.0.1", "::1"}
        secure_transport = parsed_url.scheme == "https"
        local_http = parsed_url.scheme == "http" and parsed_url.hostname in local_hosts
        if not parsed_url.hostname or not (secure_transport or local_http):
            raise ValueError("Provider URL must use HTTPS (HTTP is allowed for localhost)")
        if timeout <= 0:
            raise ValueError("Timeout must be positive")
        if not api_key.strip() or not model.strip():
            raise ValueError("API key and model are required")
        self._url = base_url.rstrip("/") + "/chat/completions"
        self._api_key = api_key
        self._model = model
        self._timeout = timeout
        self._transport = transport

    async def generate(self, prompt: str) -> str:
        if not prompt.strip():
            raise ValueError("Prompt cannot be empty")
        try:
            async with httpx.AsyncClient(
                timeout=self._timeout, transport=self._transport
            ) as client:
                response = await client.post(
                    self._url,
                    headers={"Authorization": f"Bearer {self._api_key}"},
                    json={"model": self._model, "messages": [{"role": "user", "content": prompt}]},
                )
                response.raise_for_status()
                payload = response.json()
            content = payload["choices"][0]["message"]["content"]
        except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
            raise RuntimeError(
                "AI provider request failed or returned an invalid response"
            ) from exc
        if not isinstance(content, str) or not content.strip():
            raise RuntimeError("AI provider returned an empty response")
        return content.strip()
