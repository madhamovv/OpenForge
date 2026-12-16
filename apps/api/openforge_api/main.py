"""FastAPI application factory and versioned MVP endpoints."""

from __future__ import annotations

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from openforge_agents import AgentEngine
from openforge_ai import AIProvider, MockProvider, OpenAICompatibleProvider
from openforge_plugins import discover_plugins
from openforge_robotics import MockHardware
from pydantic import BaseModel, Field

from openforge_api.config import Settings, get_settings


class AgentRunRequest(BaseModel):
    """One-turn agent request."""

    agent_id: str = Field(default="default", min_length=1, max_length=100)
    prompt: str = Field(min_length=1, max_length=16_000)


class AgentRunResponse(BaseModel):
    """One-turn agent response."""

    run_id: str
    agent_id: str
    prompt: str
    output: str
    created_at: str


def _provider(settings: Settings) -> AIProvider:
    if settings.ai_provider == "mock":
        return MockProvider()
    if settings.ai_provider == "openai":
        if not settings.ai_api_key:
            raise RuntimeError("OPENFORGE_AI_API_KEY is required for the OpenAI provider")
        return OpenAICompatibleProvider(
            base_url=settings.ai_base_url, api_key=settings.ai_api_key, model=settings.ai_model
        )
    raise RuntimeError(f"Unsupported AI provider: {settings.ai_provider}")


def create_app(settings: Settings | None = None) -> FastAPI:
    """Compose services and return the ASGI application."""
    config = settings or get_settings()
    application = FastAPI(
        title="OpenForge API",
        version="0.1.0",
        description="Versioned REST API for OpenForge AI and robotics tooling.",
        docs_url="/docs",
        openapi_url="/openapi.json",
    )
    application.add_middleware(
        CORSMiddleware,
        allow_origins=config.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type", "Authorization"],
    )
    application.state.agent_engine = AgentEngine(_provider(config))
    application.state.hardware = MockHardware()
    application.state.plugins = {}

    @application.get("/health", tags=["health"])
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    @application.get("/api/v1/status", tags=["system"])
    async def status() -> dict[str, str]:
        return {
            "name": "OpenForge",
            "version": application.version,
            "status": "operational",
            "ai_provider": config.ai_provider,
            "robotics": "mock",
        }

    @application.post("/api/v1/agents/run", response_model=AgentRunResponse, tags=["agents"])
    async def run_agent(
        body: AgentRunRequest, request: Request
    ) -> AgentRunResponse:
        try:
            result = await request.app.state.agent_engine.run(body.prompt, agent_id=body.agent_id)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        except RuntimeError as exc:
            raise HTTPException(status_code=502, detail="AI provider request failed") from exc
        return AgentRunResponse(
            run_id=result.run_id,
            agent_id=result.agent_id,
            prompt=result.prompt,
            output=result.output,
            created_at=result.created_at.isoformat(),
        )

    @application.get("/api/v1/plugins", tags=["plugins"])
    async def list_plugins(request: Request) -> list[dict[str, str]]:
        try:
            if not request.app.state.plugins:
                request.app.state.plugins = discover_plugins()
        except Exception as exc:
            raise HTTPException(status_code=500, detail="Plugin discovery failed") from exc
        return [
            {"name": name, "loaded": "true", "type": type(plugin).__name__}
            for name, plugin in request.app.state.plugins.items()
        ]

    @application.get("/api/v1/robotics/devices", tags=["robotics"])
    async def list_devices(request: Request) -> list[dict[str, str]]:
        device: MockHardware = request.app.state.hardware
        return [
            {
                "device_id": device.device_id,
                "kind": "mock",
                "connected": str(device.connected).lower(),
            }
        ]

    return application


app = create_app()
