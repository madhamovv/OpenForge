# Installation

## Requirements

- Python 3.12 or newer
- Node.js 20 or newer and npm
- Docker Engine with Docker Compose v2 for the container path

## Docker Compose

Clone the repository and start the stack:

```bash
git clone https://github.com/madhamovv/OpenForge.git
cd OpenForge
cp .env.example .env
docker compose up --build
```

The dashboard is at `http://localhost:3000`, API at `http://localhost:18000`, OpenAPI UI at `/docs`. Compose binds all host ports to loopback. PostgreSQL and Redis are included for local infrastructure experimentation; this MVP's API uses in-memory runtime state and does not connect to them.

Stop containers with `docker compose down`. Add `-v` only if you intentionally want to remove local database/cache data volumes.

## GitHub Pages preview

The dashboard can be served as a static GitHub Pages site. It uses demo data only: GitHub Pages does not host the FastAPI service. To use agents with a configured AI provider, plugin discovery, or robotics devices, run the API with Docker Compose or another self-hosted deployment.

## Local Python and dashboard

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -e '.[dev]'
uvicorn openforge_api.main:app --app-dir apps/api --reload
```

In another terminal:

```bash
cd apps/dashboard
npm ci
npm run dev
```

The Vite server defaults to API `http://localhost:8000`; Docker Compose builds the dashboard against `http://localhost:18000` by default. Set `OPENFORGE_API_PORT` before Compose if that port is occupied. Change `VITE_API_BASE_URL` when serving the frontend from another origin and configure `OPENFORGE_CORS_ORIGINS` for the API.

## AI provider setup

Mock mode needs no credentials and is the default. For a hosted or local chat-completions endpoint, set `OPENFORGE_AI_PROVIDER=openai`, `OPENFORGE_AI_API_KEY`, `OPENFORGE_AI_MODEL`, and optionally `OPENFORGE_AI_BASE_URL`. Use HTTPS except when the endpoint is loopback. Keep `.env` untracked and rotate keys if they are exposed.

## Troubleshooting

- API unavailable in the dashboard: check `docker compose ps`, then `docker compose logs api`.
- Browser CORS error: set `OPENFORGE_CORS_ORIGINS` to the exact dashboard origin and restart the API.
- Provider startup error: verify the provider value and key; the key is required only for `openai` mode.
