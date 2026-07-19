from sqlmodel import create_engine, SQLModel, Session
from sqlalchemy.pool import StaticPool
from .config import settings
from . import models

engine = None


def init_db():
    print("database_url", settings.database_url)
    global engine
    if engine is None:
        engine = create_engine(
            settings.database_url,
            echo=False,
            connect_args={"check_same_thread": False} if "sqlite" in settings.database_url else {},
            poolclass=StaticPool if "sqlite" in settings.database_url else None,
        )


def create_db_and_tables():
    init_db()
    SQLModel.metadata.create_all(engine)


def get_session():
    init_db()
    with Session(engine) as session:
        yield session
