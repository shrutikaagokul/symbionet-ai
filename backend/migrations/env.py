import os
from alembic import context
from sqlalchemy import create_engine
from backend.app.db import Base

# Migration target selection is independent from the application's imported engine.
# Historical revisions contain explicit DDL; metadata is only for future autogeneration.
url = os.getenv('DATABASE_URL', context.config.get_main_option('sqlalchemy.url'))
if context.is_offline_mode():
    context.configure(url=url,target_metadata=Base.metadata,literal_binds=True)
    with context.begin_transaction(): context.run_migrations()
else:
    with create_engine(url).connect() as connection:
        context.configure(connection=connection,target_metadata=Base.metadata)
        with context.begin_transaction(): context.run_migrations()
