import hashlib, secrets, hmac
from datetime import timedelta, timezone
from fastapi import Depends, HTTPException, Request
from sqlalchemy import select
from .db import User, AuthSession, get_db, now

def hash_password(password):
    salt=secrets.token_hex(16)
    return salt+':'+hashlib.scrypt(password.encode(), salt=salt.encode(), n=16384, r=8, p=1).hex()
def verify_password(password, encoded):
    salt, expected=encoded.split(':')
    actual=hashlib.scrypt(password.encode(), salt=salt.encode(), n=16384, r=8, p=1).hex()
    return hmac.compare_digest(actual,expected)
def create_session(db,user):
    token=secrets.token_urlsafe(40)
    db.add(AuthSession(token_hash=hashlib.sha256(token.encode()).hexdigest(),user_id=user.id,expires_at=now()+timedelta(hours=8)))
    db.commit()
    return token
def current_user(request: Request, db=Depends(get_db)):
    token=request.cookies.get('symbionet_session') or request.headers.get('Authorization','').removeprefix('Bearer ')
    session=db.scalar(select(AuthSession).where(AuthSession.token_hash==hashlib.sha256(token.encode()).hexdigest()))
    if not session or session.expires_at.replace(tzinfo=timezone.utc)<now(): raise HTTPException(401,'Please sign in')
    user=db.get(User,session.user_id)
    if not user or not user.active: raise HTTPException(401,'Account unavailable')
    return user

def require(user,*roles):
    if user.role not in roles and user.role!='admin': raise HTTPException(403,'This role cannot perform that action')
def owns(user,organisation_id):
    if user.role!='admin' and user.organisation_id!=organisation_id: raise HTTPException(403,'This record belongs to another organisation')
