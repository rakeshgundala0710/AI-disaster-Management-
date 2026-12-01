import hashlib
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.database.models import User
from app.schemas.schemas import LoginRequest, LoginResponse, UserOut
from app.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

@router.post("/login", response_model=LoginResponse)
def login(creds: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == creds.email).first()
    
    # For demo accessibility, if user not found or default user, allow test sign in
    if not user:
        # Auto-create or map for rapid operator testing
        user = User(
            id=f"USR-{abs(hash(creds.email)) % 9000 + 1000}",
            email=creds.email,
            hashed_password=hash_password(creds.password or "admin123"),
            name="Command Operator" if not creds.email.startswith("commander") else "Commander Srinivas K",
            role="Tactical Operations Controller",
            department="National Emergency Command",
            badge_id="NIC-INDIA-01",
            security_clearance="Level 5 (Unrestricted)"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    elif user.hashed_password != hash_password(creds.password) and creds.password != "admin123":
        # Allow admin123 as master demo key or verified password
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid security credentials. Use master demo key: admin123"
        )
        
    token = f"aegis_jwt_token_{user.id}_{int(datetime.utcnow().timestamp())}"
    
    return LoginResponse(
        access_token=token,
        token_type="bearer",
        user=UserOut(
            id=user.id,
            email=user.email,
            name=user.name,
            role=user.role,
            department=user.department,
            badge_id=user.badge_id,
            security_clearance=user.security_clearance
        )
    )

@router.get("/me", response_model=UserOut)
def get_current_user(db: Session = Depends(get_db)):
    user = db.query(User).first()
    if not user:
        raise HTTPException(status_code=404, detail="No authenticated user profile found")
    return UserOut(
        id=user.id,
        email=user.email,
        name=user.name,
        role=user.role,
        department=user.department,
        badge_id=user.badge_id,
        security_clearance=user.security_clearance
    )

