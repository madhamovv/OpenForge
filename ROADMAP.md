# OpenForge Roadmap

## MVP (current)
- [x] Monorepo layout and modular Python package boundaries
- [x] Core plugin registry and installed entry-point discovery
- [x] Python SDK for the versioned API
- [x] Mock and OpenAI-compatible AI providers
- [x] Async agent execution and mock robotics hardware
- [x] FastAPI REST API and minimal developer dashboard
- [x] Docker Compose, CI, contribution and security guidance

## Next
- Add API authentication, role-based access control, and audit events.
- Persist agents, plugin metadata, and runs in PostgreSQL; add Redis-backed jobs.
- Add provider adapters with contract tests and rate-limit handling.
- Add ROS 2 bridge in an optional extra and hardware-in-the-loop test harness.
- Add workflow scheduling, richer observability, and plugin permissions/sandboxing.
- Add dashboard resource management and streaming run updates.

## Later
- ONNX Runtime/PyTorch vision pipelines and simulation adapters.
- Arduino, ESP32, and STM32 transports behind hardware drivers.
- Signed plugin packages, compatibility policy, and community catalog.
