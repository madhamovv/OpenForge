# Example plugin entry point

Add this to a Python plugin package's `pyproject.toml`:

```toml
[project.entry-points."openforge.plugins"]
example = "example_plugin:ExamplePlugin"
```

`example_plugin.py`:

```python
class ExamplePlugin:
    """Small object discovered by OpenForge's entry-point loader."""

    def describe(self) -> str:
        return "Example plugin"
```

Install the distribution into the environment running the OpenForge API, then query `GET /api/v1/plugins`. Plugin code executes in the API process; install only packages you trust.
