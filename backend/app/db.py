"""Persistence; JSON is used for extensible profiles, not resource accounting."""
import os
from datetime import datetime, timezone
from sqlalchemy import create_engine, event, String, Float, Integer, Boolean, ForeignKey, JSON, DateTime, CheckConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker

def now(): return datetime.now(timezone.utc)
DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///./symbionet.db')
engine = create_engine(DATABASE_URL, connect_args={'check_same_thread': False, 'timeout': 30} if DATABASE_URL.startswith('sqlite') else {})
if DATABASE_URL.startswith('sqlite'):
    @event.listens_for(engine, 'connect')
    def sqlite_settings(conn, _):
        conn.execute('PRAGMA foreign_keys=ON')
        conn.execute('PRAGMA journal_mode=WAL')
Session = sessionmaker(engine, expire_on_commit=False)
class Base(DeclarativeBase): pass
class Record:
    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)
class Organisation(Record, Base):
    __tablename__ = 'organisations'
    name: Mapped[str] = mapped_column(String(160), unique=True)
    sector: Mapped[str] = mapped_column(String(80), index=True)
    roles: Mapped[list] = mapped_column(JSON, default=list)
    details: Mapped[dict] = mapped_column(JSON, default=dict)
    archived: Mapped[bool] = mapped_column(default=False)
class User(Record, Base):
    __tablename__ = 'users'
    email: Mapped[str] = mapped_column(String(254), unique=True)
    password_hash: Mapped[str] = mapped_column(String(256))
    role: Mapped[str] = mapped_column(String(30))
    organisation_id: Mapped[int] = mapped_column(ForeignKey('organisations.id'))
    active: Mapped[bool] = mapped_column(default=True)
class AuthSession(Record, Base):
    __tablename__ = 'sessions'
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
class Facility(Record, Base):
    __tablename__ = 'facilities'
    organisation_id: Mapped[int] = mapped_column(ForeignKey('organisations.id'), index=True)
    name: Mapped[str] = mapped_column(String(160))
    latitude: Mapped[float] = mapped_column(Float)
    longitude: Mapped[float] = mapped_column(Float)
    details: Mapped[dict] = mapped_column(JSON, default=dict)
    archived: Mapped[bool] = mapped_column(default=False)
class QuantityRecord:
    facility_id: Mapped[int] = mapped_column(ForeignKey('facilities.id'), index=True)
    name: Mapped[str] = mapped_column(String(160))
    category: Mapped[str] = mapped_column(String(80), index=True)
    quantity: Mapped[float] = mapped_column(Float)
    reserved: Mapped[float] = mapped_column(Float, default=0)
    completed: Mapped[float] = mapped_column(Float, default=0)
    start_date: Mapped[str] = mapped_column(String(10))
    end_date: Mapped[str] = mapped_column(String(10))
    details: Mapped[dict] = mapped_column(JSON, default=dict)
    archived: Mapped[bool] = mapped_column(default=False)
class Material(QuantityRecord, Record, Base):
    __tablename__ = 'materials'
    __table_args__ = (CheckConstraint('quantity >= 0 AND reserved >= 0 AND completed >= 0 AND reserved + completed <= quantity + 0.000001'),)
class Demand(QuantityRecord, Record, Base):
    __tablename__ = 'demands'
    __table_args__ = (CheckConstraint('quantity >= 0 AND reserved >= 0 AND completed >= 0 AND reserved + completed <= quantity + 0.000001'),)
class Hub(Record, Base):
    __tablename__ = 'hubs'
    facility_id: Mapped[int] = mapped_column(ForeignKey('facilities.id'), index=True)
    name: Mapped[str] = mapped_column(String(160))
    input_category: Mapped[str] = mapped_column(String(80))
    output_category: Mapped[str] = mapped_column(String(80))
    capacity: Mapped[float] = mapped_column(Float)
    reserved: Mapped[float] = mapped_column(Float, default=0)
    completed: Mapped[float] = mapped_column(Float, default=0)
    yield_ratio: Mapped[float] = mapped_column(Float)
    cost: Mapped[float] = mapped_column(Float)
    emissions: Mapped[float] = mapped_column(Float)
    details: Mapped[dict] = mapped_column(JSON, default=dict)
    archived: Mapped[bool] = mapped_column(default=False)
    __table_args__ = (CheckConstraint('capacity >= 0 AND reserved >= 0 AND completed >= 0 AND reserved + completed <= capacity + 0.000001'), CheckConstraint('yield_ratio > 0 AND yield_ratio <= 1'))
class Historical(Record, Base):
    __tablename__ = 'historical'
    category: Mapped[str] = mapped_column(String(80), index=True)
    month: Mapped[str] = mapped_column(String(7), index=True)
    supply: Mapped[float] = mapped_column(Float)
    demand: Mapped[float] = mapped_column(Float)
class OptimizationRun(Record, Base):
    __tablename__ = 'optimization_runs'
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    name: Mapped[str] = mapped_column(String(160))
    inputs: Mapped[dict] = mapped_column(JSON)
    result: Mapped[dict] = mapped_column(JSON)
class Exchange(Record, Base):
    __tablename__ = 'exchanges'
    material_id: Mapped[int] = mapped_column(ForeignKey('materials.id'), index=True)
    demand_id: Mapped[int] = mapped_column(ForeignKey('demands.id'), index=True)
    hub_id: Mapped[int | None] = mapped_column(ForeignKey('hubs.id'), nullable=True)
    requested_by: Mapped[int] = mapped_column(ForeignKey('users.id'))
    input_quantity: Mapped[float] = mapped_column(Float)
    output_quantity: Mapped[float] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String(40), default='requested', index=True)
    snapshot: Mapped[dict] = mapped_column(JSON)
    version: Mapped[int] = mapped_column(Integer, default=1)
    __mapper_args__ = {'version_id_col': version}
class Review(Record, Base):
    __tablename__ = 'reviews'
    exchange_id: Mapped[int] = mapped_column(ForeignKey('exchanges.id'))
    reviewer_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    decision: Mapped[str] = mapped_column(String(40))
    comment: Mapped[str] = mapped_column(String(4000))
class History(Record, Base):
    __tablename__ = 'exchange_history'
    exchange_id: Mapped[int] = mapped_column(ForeignKey('exchanges.id'), index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    status: Mapped[str] = mapped_column(String(40))
    comment: Mapped[str] = mapped_column(String(4000), default='')
class Document(Record, Base):
    __tablename__ = 'documents'
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    name: Mapped[str] = mapped_column(String(200))
    text: Mapped[str] = mapped_column(String)
    profile: Mapped[dict] = mapped_column(JSON)
class Audit(Record, Base):
    __tablename__ = 'audit_logs'
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    action: Mapped[str] = mapped_column(String(100))
    entity: Mapped[str] = mapped_column(String(100))
    entity_id: Mapped[int] = mapped_column(Integer)

def serialize(obj):
    return {c.name: (getattr(obj,c.name).isoformat() if isinstance(getattr(obj,c.name), datetime) else getattr(obj,c.name)) for c in obj.__table__.columns if c.name != 'password_hash'}
def available(obj): return max(0, obj.quantity-obj.reserved-obj.completed)
def get_db():
    with Session() as db:
        try: yield db
        except Exception:
            db.rollback()
            raise

class Preference(Record, Base):
    __tablename__ = 'user_preferences'
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'), unique=True)
    language: Mapped[str] = mapped_column(String(5), default='en')
class Notification(Record, Base):
    __tablename__ = 'notifications'
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'), index=True)
    exchange_id: Mapped[int] = mapped_column(ForeignKey('exchanges.id'))
    message: Mapped[str] = mapped_column(String(300))
    read: Mapped[bool] = mapped_column(default=False)
class EvidenceLink(Record, Base):
    __tablename__ = 'exchange_evidence'
    exchange_id: Mapped[int] = mapped_column(ForeignKey('exchanges.id'), index=True)
    document_id: Mapped[int] = mapped_column(ForeignKey('documents.id'), unique=True)
