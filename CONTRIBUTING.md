# Contributing to OpenForge

Thanks for helping improve OpenForge. Contributions should be focused, tested, documented when user-facing behavior changes, and compatible with the modular package boundaries in [ARCHITECTURE.md](ARCHITECTURE.md).

## Development setup

Use Python 3.12+, Node.js 20+, and npm. Install Python dependencies with `python -m pip install -e '.[dev]'`; install frontend dependencies with `cd apps/dashboard && npm ci`.

## Before opening a pull request

Run the checks relevant to your change:

```bash
pytest -q
ruff check .
mypy apps/api/openforge_api packages/core/openforge_core packages/ai/openforge_ai packages/agents/openforge_agents packages/robotics/openforge_robotics sdk/python/openforge_sdk
cd apps/dashboard && npm test && npm run build
```

Add tests for behavior and failure cases. Avoid tests that require real provider keys, devices, or network services. Keep secrets out of source, logs, fixtures, and screenshots. Describe manual checks when automation cannot cover the change.

## Pull requests

Use the pull request template. Explain the user-visible behavior, design choice, test evidence, and any limitations. Small, reviewable changes are easier to maintain. All contributors are expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
