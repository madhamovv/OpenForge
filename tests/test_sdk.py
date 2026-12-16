from __future__ import annotations

import httpx
import pytest
from openforge_sdk import OpenForgeClient


def test_sdk_status_request() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.path == "/api/v1/status"
        return httpx.Response(200, json={"status": "operational"})

    with OpenForgeClient(transport=httpx.MockTransport(handler)) as client:
        assert client.status() == {"status": "operational"}


def test_sdk_agent_request_and_http_errors() -> None:
    seen: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(502, json={"detail": "provider failed"})

    with OpenForgeClient(transport=httpx.MockTransport(handler)) as client:
        with pytest.raises(httpx.HTTPStatusError):
            client.run_agent("hello", agent_id="demo")
    assert seen[0].read().decode() == '{"agent_id":"demo","prompt":"hello"}'


def test_sdk_rejects_non_object_json() -> None:
    def handler(_: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json=["unexpected"])

    with OpenForgeClient(transport=httpx.MockTransport(handler)) as client:
        with pytest.raises(ValueError, match="non-object"):
            client.status()
