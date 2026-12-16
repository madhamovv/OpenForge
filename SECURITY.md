# Security Policy

## Supported versions

Security fixes are applied to the latest release and the default development branch. The project is in MVP development and does not yet publish a formal support window.

## Reporting a vulnerability

Please do not report suspected vulnerabilities in public issues. Use GitHub's **Report a vulnerability** feature on the repository to contact maintainers privately. Include affected version/commit, impact, reproduction steps, and any suggested mitigation. Avoid including real credentials or personal data in reports.

Maintainers will acknowledge reports as soon as practical, investigate, and coordinate a fix and disclosure with the reporter. No response time guarantee is made while the project is maintained by volunteers.

## Deployment guidance

The MVP API does not implement authentication, authorization, or rate limiting. Keep it on a trusted network. Do not expose it to the public internet. Use HTTPS provider endpoints, store keys in environment variables or a secret manager, and install only trusted Python plugins; entry-point loading executes code in the API process.
