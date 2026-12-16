# OpenForge Architecture

## Goals
OpenForge is a self-hosted developer platform with replaceable adapters for AI, agents, hardware, and plugins. The MVP prioritizes an executable local path and explicit interfaces; external services are optional.

## Components
- `packages/core`: shared errors, configuration, and plugin registry contracts.
- `packages/ai`: provider protocol, deterministic mock provider, and OpenAI-compatible HTTP provider.
- `packages/agents`: a small async agent runner that delegates response generation to an injected AI provider.
- `packages/robotics`: hardware protocol plus a safe in-memory mock device.
- `packages/plugins`: discovery and loading of installed `openforge.plugins` Python entry points.
- `sdk/python`: ergonomic client for the versioned REST API.
- `apps/api`: FastAPI composition root; owns HTTP validation and wires adapters.
- `apps/dashboard`: Vite/React client for API health and core resources.
- PostgreSQL and Redis are provided as self-hosted infrastructure services for future persistence and queues. The first MVP keeps runtime state in memory and does not require either service to run.

## Dependency direction
Adapters implement small protocols owned by their consumer-facing packages. The API composes modules. Domain packages do not import FastAPI, React, database drivers, or vendor SDKs. The OpenAI-compatible adapter uses `httpx` and is optional at runtime; credentials are read only from environment variables.

## API
All routes are under `/api/v1`. `/health` is a liveness endpoint. `/api/v1/status`, `/agents/run`, `/plugins`, and `/robotics/devices` expose the MVP operations. Inputs and outputs are Pydantic models; errors use standard HTTP status codes and concise detail messages.

## Security and operations
Bind services to localhost by default in Compose. Never log provider secrets. The external provider requires an explicit base URL and API key. The mock provider and mock hardware are the default so a fresh checkout runs without credentials or physical devices. CORS origins are configurable. Container images run as non-root where practical, and API request bodies are bounded by framework defaults.

## Known MVP limits
The API has no user authentication, persistent database integration, job queue, ROS 2 runtime, firmware transports, or real-time telemetry. Do not expose it to an untrusted network until authentication and authorization are added. PostgreSQL and Redis are infrastructure options, not yet wired into the API.
