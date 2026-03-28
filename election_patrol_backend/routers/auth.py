from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException

from database.connection import officers_collection
from schemas.officer import OfficerLogin, OfficerRegister, OfficerResponse
from utils.auth_utils import create_access_token, hash_password, verify_password
from utils.dependencies import get_current_officer

router = APIRouter()


def _doc_to_officer_response(doc: dict[str, Any]) -> OfficerResponse:
    return OfficerResponse(
        officer_id=doc["officer_id"],
        username=doc["username"],
        email=doc["email"],
        rank=doc["rank"],
        mobile_number=doc["mobile_number"],
        fcm_token=doc.get("fcm_token"),
        availability_status=doc.get("availability_status", "free"),
        last_latitude=doc.get("last_latitude"),
        last_longitude=doc.get("last_longitude"),
        last_updated=doc.get("last_updated"),
        created_at=doc["created_at"],
    )


@router.post("/register", response_model=OfficerResponse)
async def register(body: OfficerRegister) -> OfficerResponse:
    if officers_collection is None:
        raise HTTPException(status_code=503, detail="Database not available")

    existing_username = await officers_collection.find_one({"username": body.username})
    if existing_username is not None:
        raise HTTPException(status_code=400, detail="Username already taken")

    existing_email = await officers_collection.find_one({"email": str(body.email)})
    if existing_email is not None:
        raise HTTPException(status_code=400, detail="Email already registered")

    officer_id = str(uuid.uuid4())
    created_at = datetime.utcnow()

    doc: dict[str, Any] = {
        "officer_id": officer_id,
        "username": body.username,
        "email": str(body.email),
        "rank": body.rank,
        "mobile_number": body.mobile_number,
        "password_hash": hash_password(body.password),
        "fcm_token": None,
        "availability_status": "free",
        "last_latitude": None,
        "last_longitude": None,
        "last_updated": None,
        "created_at": created_at,
    }

    await officers_collection.insert_one(doc)
    return _doc_to_officer_response(doc)


@router.post("/login")
async def login(body: OfficerLogin) -> dict[str, Any]:
    if officers_collection is None:
        raise HTTPException(status_code=503, detail="Database not available")

    officer = await officers_collection.find_one({"username": body.username})
    if officer is None:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not verify_password(body.password, officer["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token(
        {
            "officer_id": officer["officer_id"],
            "username": officer["username"],
            "rank": officer["rank"],
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "officer": _doc_to_officer_response(dict(officer)),
    }


@router.get("/me", response_model=OfficerResponse)
async def me(current: dict = Depends(get_current_officer)) -> OfficerResponse:
    return _doc_to_officer_response(current)
