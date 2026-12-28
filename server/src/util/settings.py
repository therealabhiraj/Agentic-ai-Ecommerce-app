from pydantic_settings import SettingsConfigDict,BaseSettings

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env',extra='ignore')

    MONGO_ATLAS_DB_CONNECTION : str
    SECRET_KEY : str
    ALGORITHM : str
    EXP_TIME  : int
    STRIPE_SECRET_KEY: str
    STRIPE_PUBLISHABLE_KEY: str
    STRIPE_WEBHOOK_SECRET:str
    FRONTEND_URL: str


settings = Settings()