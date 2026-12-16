# REST API reference

Base path: `/api/v1`. Interactive schemas are served by FastAPI at `/docs` and `/openapi.json`.

## `GET /health`
Liveness endpoint returning `{"status":"ok"}`. This is not a dependency readiness check.

## `GET /api/v1/status`
Returns service name/version, current status, configured AI adapter name, and robotics adapter kind.

## `POST /api/v1/agents/run`

Request:

```json
{"agent_id":"default","prompt":"Describe the next safe step."}
```

`agent_id` defaults to `default` (1–100 characters). `prompt` is required and limited to 16,000 characters. Response includes `run_id`, `agent_id`, normalized `prompt`, provider `output`, and UTC `created_at`. Mock mode returns a deterministic response. Provider failures return HTTP 502 without exposing credentials or upstream response bodies.

## `GET /api/v1/plugins`
Lists Python plugins discovered in the current environment under the `openforge.plugins` entry-point group. Loading trusted entry points executes their Python code inside the API process; this is not a plugin sandbox.

## `GET /api/v1/robotics/devices`
Lists the API's mock hardware device and whether it is connected. Hardware read/write commands are not exposed over HTTP in this MVP.

## Errors and security

Malformed requests use FastAPI validation responses (422). Provider failures use 502. Plugin discovery errors use a generic 500 response. The API currently has no user authentication, authorization, persistence, or rate limiting. Keep it on a trusted local network.
