# OpenForge

**An open-source, self-hosted foundation for AI agents and robotics.** OpenForge brings provider-independent AI, agent execution, hardware adapters, plugins, and a developer dashboard together in a modular monorepo.

> **MVP status:** the local mock-first path is implemented. The OpenAI-compatible provider can call a configured chat-completions API. The API and dashboard work with a mock AI provider and mock robotics device out of the box. ROS 2 drivers, persistence, authentication, queue-backed jobs, and production monitoring are not implemented yet; see [ROADMAP.md](ROADMAP.md).

## What works today

- Async agent execution using an injected provider.
- Deterministic mock AI provider and an OpenAI-compatible HTTP provider for hosted or local endpoints.
- Plugin discovery through Python's `openforge.plugins` entry-point group.
- Hardware protocol and stateful `MockHardware` implementation.
- FastAPI REST API under `/api/v1` with generated OpenAPI docs.
- Python SDK for service status and agent runs.
- React + TypeScript dashboard for overview, agent runs, plugins, robotics devices, monitoring, and settings.
- Docker Compose for the API, dashboard, PostgreSQL, and Redis. The API is currently stateless and does not connect to the database or Redis.

## Quick start

Requirements: Python 3.12+, Node.js 20+, npm, and Docker Compose (for container deployment).

```bash
git clone https://github.com/madhamovv/OpenForge.git
cd OpenForge
cp .env.example .env
docker compose up --build
```

Open the dashboard at [http://localhost:3000](http://localhost:3000) and API documentation at [http://localhost:18000/docs](http://localhost:18000/docs). Compose binds published ports to localhost. The API uses host port 18000 by default (`OPENFORGE_API_PORT` can change it). PostgreSQL and Redis start as infrastructure services but are not consumed by the MVP API.

## GitHub Pages preview

The dashboard has a static preview at [https://madhamovv.github.io/OpenForge/](https://madhamovv.github.io/OpenForge/) after the Pages workflow is enabled from the repository Pages settings. That preview uses clearly labeled deterministic mock data; GitHub Pages does not run the FastAPI backend. Use Docker Compose for live API, provider, plugin, and hardware integration.

### Run without Docker

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -e '.[dev]'
uvicorn openforge_api.main:app --app-dir apps/api --reload
```

In a second terminal:

```bash
cd apps/dashboard
npm ci
npm run dev
```

Vite serves the dashboard at [http://localhost:5173](http://localhost:5173) and calls the API on `http://localhost:8000` by default. See [INSTALLATION.md](docs/guides/INSTALLATION.md) for details.

## Try the API

```bash
curl http://localhost:18000/api/v1/status
curl -X POST http://localhost:18000/api/v1/agents/run \
  -H 'Content-Type: application/json' \
  -d '{"agent_id":"demo","prompt":"Explain a safe robot startup checklist."}'
```

The default mock provider responds with `Mock response: ...`. To use an OpenAI-compatible provider, set these in `.env` and restart the API:

```dotenv
OPENFORGE_AI_PROVIDER=openai
OPENFORGE_AI_API_KEY=your-secret-key
OPENFORGE_AI_MODEL=gpt-4o-mini
OPENFORGE_AI_BASE_URL=https://api.openai.com/v1
```

Secrets stay in environment configuration and are never committed. For a local OpenAI-compatible server, use an `http://localhost` or `http://127.0.0.1` base URL. Do not expose the unauthenticated MVP API to an untrusted network.

## Repository map

```text
apps/api/                 FastAPI composition root
apps/dashboard/           React + TypeScript + Vite dashboard
packages/core/            Shared plugin registry contracts
packages/ai/              Provider protocol, mock, OpenAI-compatible adapter
packages/agents/          Async single-turn agent engine
packages/robotics/        Hardware protocol and mock device
packages/simulation/      Deterministic simulation clock
packages/vision/          Framework-neutral image analysis contract
packages/automation/      Sequential async workflow runner
packages/plugins/         Installed Python entry-point discovery
sdk/python/               OpenForgeClient
infrastructure/           Docker configuration and scripts
docs/                     Architecture, guides, and API reference
tests/                    Python unit and API tests
```

Read [ARCHITECTURE.md](ARCHITECTURE.md), [API reference](docs/api/README.md), [Python SDK tutorial](docs/guides/PYTHON_SDK.md), and [plugin guide](docs/guides/PLUGINS.md). Contributions are welcome; start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Development checks

```bash
python -m pip install -e '.[dev]'
pytest -q
ruff check .
mypy apps/api/openforge_api packages/core/openforge_core packages/ai/openforge_ai packages/agents/openforge_agents packages/robotics/openforge_robotics sdk/python/openforge_sdk
cd apps/dashboard && npm ci && npm test && npm run build
```

## License

OpenForge is released under the [MIT License](LICENSE).
