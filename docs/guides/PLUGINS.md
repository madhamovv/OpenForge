# Plugin development

OpenForge discovers plugins from Python package entry points named `openforge.plugins`. Use a Python package with an importable class or factory:

```toml
[project]
name = "openforge-demo-plugin"
version = "0.1.0"

[project.entry-points."openforge.plugins"]
demo = "demo_plugin:DemoPlugin"
```

```python
class DemoPlugin:
    """Example plugin object discovered by OpenForge."""

    name = "demo"

    def describe(self) -> str:
        return "A minimal plugin object"
```

Install the package in the same Python environment as the API, then call `GET /api/v1/plugins`. The endpoint reports entry-point names and loaded object types. There is no required base class yet; integrations should define their own documented contract until the stable plugin API is published.

**Security:** Python entry-point loading executes arbitrary installed code in the API process. Only install trusted packages. The MVP does not isolate, sign, or permission-limit plugins.
