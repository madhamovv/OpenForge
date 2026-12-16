"""Environment-driven API settings."""

from __future__ import annotations

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings loaded from environment variables and optional .env file."""

    model_config = SettingsConfigDict(env_prefix="OPENFORGE_", env_file=".env", extra="ignore")

    ai_provider: str = "mock"
    ai_base_url: str = "https://api.openai.com/v1"
    ai_api_key: str | None = Field(default=None, repr=False)
    ai_model: str = "gpt-4o-mini"
    cors_origins: list[str] = ["http://localhost:5173"]


@lru_cache

def get_settings() -> Settings:
    """Return cached process settings."""
    return Settings()
