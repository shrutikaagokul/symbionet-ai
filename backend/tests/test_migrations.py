import io
from pathlib import Path
from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine,inspect,select
from sqlalchemy.orm import Session
from backend.app.db import Material
from backend.app.seed import seed

def test_fresh_upgrade_downgrade_and_idempotence(tmp_path,monkeypatch):
    url='sqlite:///'+str(tmp_path/'migration-test.db')
    monkeypatch.setenv('DATABASE_URL',url)
    cfg=Config('backend/alembic.ini')
    command.upgrade(cfg,'head')
    engine=create_engine(url)
    tables=inspect(engine).get_table_names()
    assert {'materials','demands','exchanges','exchange_evidence','notifications','user_preferences'}.issubset(tables)
    with Session(engine) as db: seed(db)
    command.upgrade(cfg,'head')
    with Session(engine) as db: assert len(list(db.scalars(select(Material))))==20
    command.downgrade(cfg,'001')
    assert 'notifications' not in inspect(engine).get_table_names()
    with Session(engine) as db: assert len(list(db.scalars(select(Material))))==20
    command.upgrade(cfg,'head')
    assert 'notifications' in inspect(engine).get_table_names()
    command.downgrade(cfg,'base')
    assert inspect(engine).get_table_names()==['alembic_version']

def test_postgresql_offline_migration_compilation(monkeypatch):
    monkeypatch.setenv('DATABASE_URL','postgresql+psycopg://unused:unused@localhost/unused')
    output=io.StringIO();cfg=Config('backend/alembic.ini',output_buffer=output)
    command.upgrade(cfg,'head',sql=True)
    sql=output.getvalue()
    assert 'CREATE TABLE materials' in sql and 'CREATE TABLE notifications' in sql
    assert 'FOREIGN KEY' in sql and 'yield_ratio > 0' in sql
