from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    ollama_base_url: str = "http://localhost:11434/v1"
    model: str = "llama3.2"
    max_tokens: int = 8096
    max_products: int = 15
    serp_api_key: str | None = None


settings = Settings()
