"""Run a prompt against a local OpenForge API using the Python SDK."""

from openforge_sdk import OpenForgeClient

with OpenForgeClient() as client:
    status = client.status()
    print(f"Connected to {status['name']} ({status['ai_provider']} provider)")
    result = client.run_agent("Give me a concise robot safety checklist.", agent_id="safety-helper")
    print(result["output"])
