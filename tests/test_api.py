from __future__ import annotations

from fastapi.testclient import TestClient
from openforge_api.config import Settings
from openforge_api.main import create_app


def client() -> TestClient:
    return TestClient(create_app(Settings()))


def test_health_and_status() -> None:
    api = client()
    assert api.get("/health").json() == {"status": "ok"}
    response = api.get("/api/v1/status")
    assert response.status_code == 200
    assert response.json()["ai_provider"] == "mock"


def test_agent_run_and_validation() -> None:
    api = client()
    response = api.post("/api/v1/agents/run", json={"prompt": "hello"})
    assert response.status_code == 200
    assert response.json()["output"] == "Mock response: hello"
    assert api.post("/api/v1/agents/run", json={"prompt": " "}).status_code == 422
    assert api.post("/api/v1/agents/run", json={"prompt": ""}).status_code == 422


def test_plugins_and_robotics_routes() -> None:
    api = client()
    assert api.get("/api/v1/plugins").json() == []
    devices = api.get("/api/v1/robotics/devices").json()
    assert devices == [{"device_id": "mock-1", "kind": "mock", "connected": "false"}]


def test_openai_provider_requires_key_at_app_startup() -> None:
    settings = Settings(ai_provider="openai", ai_api_key=None)
    try:
        create_app(settings)
    except RuntimeError as exc:
        assert "OPENFORGE_AI_API_KEY" in str(exc)
    else:
        raise AssertionError("Missing API key should fail closed")
