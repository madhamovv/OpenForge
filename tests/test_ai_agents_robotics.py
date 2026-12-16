from __future__ import annotations

import pytest
from openforge_agents import AgentEngine
from openforge_ai import MockProvider, OpenAICompatibleProvider
from openforge_robotics import MockHardware


@pytest.mark.asyncio
async def test_mock_provider_and_agent_execution() -> None:
    result = await AgentEngine(MockProvider()).run("  move arm  ", agent_id="planner")
    assert result.agent_id == "planner"
    assert result.prompt == "move arm"
    assert result.output == "Mock response: move arm"
    assert result.run_id
    assert result.created_at.tzinfo is not None


@pytest.mark.asyncio
async def test_agent_rejects_empty_prompt() -> None:
    with pytest.raises(ValueError, match="Prompt"):
        await AgentEngine(MockProvider()).run(" ")


def test_openai_provider_requires_secure_url_and_credentials() -> None:
    with pytest.raises(ValueError, match="HTTPS"):
        OpenAICompatibleProvider(base_url="http://example.com/v1", api_key="secret", model="m")
    with pytest.raises(ValueError, match="required"):
        OpenAICompatibleProvider(base_url="https://example.com/v1", api_key="", model="m")


@pytest.mark.asyncio
async def test_mock_hardware_requires_connection_and_stores_values() -> None:
    hardware = MockHardware()
    with pytest.raises(RuntimeError, match="not connected"):
        await hardware.read("temperature")
    await hardware.connect()
    assert await hardware.read("temperature") == 0.0
    await hardware.write("motor", 0.75)
    assert await hardware.read("motor") == 0.75
    await hardware.disconnect()
    with pytest.raises(RuntimeError, match="not connected"):
        await hardware.read("motor")


def test_openai_provider_rejects_lookalike_insecure_hosts() -> None:
    with pytest.raises(ValueError, match="HTTPS"):
        OpenAICompatibleProvider(
            base_url="http://localhost.attacker.invalid/v1", api_key="secret", model="m"
        )


def test_openai_provider_accepts_local_http_endpoint() -> None:
    provider = OpenAICompatibleProvider(
        base_url="http://localhost:1234/v1", api_key="local", model="test"
    )
    assert provider._url == "http://localhost:1234/v1/chat/completions"
