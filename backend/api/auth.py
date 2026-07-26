from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.orm import Session
import os
import requests

from ..database import get_db
from .. import models

security = HTTPBearer()

SUPABASE_JWT_SECRET = os.environ.get("SUPABASE_JWT_SECRET")

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    token = credentials.credentials
    try:
        if SUPABASE_JWT_SECRET:
            # We assume it's a Supabase HS256 token if secret is provided
            payload = jwt.decode(token, SUPABASE_JWT_SECRET, algorithms=["HS256"], options={"verify_aud": False})
        else:
            # Fallback or generic verify (e.g. Google direct, would need jwks in a real app, keeping simple for Recall)
            # Without secret, we can decode without verification for local dev if explicitly allowed, 
            # but ideally we should reject. We'll decode unverified just to get claims if no secret.
            # WARNING: In production, SUPABASE_JWT_SECRET MUST be set.
            payload = jwt.decode(token, options={"verify_signature": False})
            
        user_id = payload.get("sub")
        email = payload.get("email", "")
        
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication credentials")
            
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    # Check if user exists in DB, if not create them
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        user = models.User(id=user_id, email=email)
        db.add(user)
        db.commit()
        db.refresh(user)
        
    return user
