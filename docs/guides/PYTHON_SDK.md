# Python SDK tutorial

Install the monorepo in editable mode:

```bash
python -m pip install -e .
```

Check API status and run an agent:

```python
from openforge_sdk import OpenForgeClient

with OpenForgeClient("http://127.0.0.1:8000") as client:
    print(client.status())
    result = client.run_agent("Suggest a safe robot startup checklist.", agent_id="helper")
    print(result["output"])
```

The client raises `httpx.HTTPStatusError` for unsuccessful HTTP responses and `httpx` transport exceptions for connection failures. `close()` is available when you do not use the context manager. The SDK currently covers status and single-turn agent runs; see the REST API docs for other operations.
