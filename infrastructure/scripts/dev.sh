#!/usr/bin/env sh
set -eu
python -m pip install -e '.[dev]'
exec uvicorn openforge_api.main:app --app-dir apps/api --reload --host 127.0.0.1 --port 8000
