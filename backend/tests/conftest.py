import os
os.environ['DATABASE_URL']='sqlite:///' + os.path.abspath('tmp/test-symbionet.db')
import pytest
from fastapi.testclient import TestClient
from backend.app.db import Base, engine, Session, get_db
from backend.app.main import app
from backend.app.seed import seed
@pytest.fixture()
def client():
    Base.metadata.drop_all(engine); Base.metadata.create_all(engine)
    with Session() as db: seed(db)
    with TestClient(app) as c: yield c
@pytest.fixture()
def admin(client):
    r=client.post('/api/v1/auth/login',json={'email':'admin@symbionet.demo','password':'Demo-Resolute-2026!'})
    assert r.status_code==200
    return client
