import asyncio
import os
from typing import Any, Optional

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorCollection

load_dotenv()

_client: Optional[AsyncIOMotorClient[Any]] = None

officers_collection: Optional[AsyncIOMotorCollection[Any]] = None
incidents_collection: Optional[AsyncIOMotorCollection[Any]] = None
stations_collection: Optional[AsyncIOMotorCollection[Any]] = None


async def connect_db() -> None:
    """Initialize Motor client, wire collections, ping DB, and ensure unique indexes."""
    global _client, officers_collection, incidents_collection, stations_collection

    uri = os.environ.get("MONGODB_URI")
    db_name = os.environ.get("MONGODB_DB_NAME", "election_patrol")
    if not uri:
        raise RuntimeError("MONGODB_URI is not set")

    last_error: Optional[BaseException] = None

    for attempt in range(1, 4):
        if attempt > 1:
            print(f"WARNING: MongoDB connection attempt {attempt}/3...")
            await asyncio.sleep(2)

        try:
            if _client is not None:
                _client.close()
                _client = None

            _client = AsyncIOMotorClient(uri)
            db = _client[db_name]

            officers_collection = db["officers"]
            incidents_collection = db["incidents"]
            stations_collection = db["stations"]

            await _client.admin.command("ping")

            await officers_collection.create_index("username", unique=True)
            await officers_collection.create_index("email", unique=True)

            print("MongoDB connected successfully.")
            return
        except BaseException as e:
            last_error = e
            officers_collection = None
            incidents_collection = None
            stations_collection = None
            if _client is not None:
                _client.close()
                _client = None
            if attempt == 3:
                raise RuntimeError(
                    "MongoDB connection failed after 3 attempts"
                ) from last_error


async def close_db() -> None:
    """Close the MongoDB client."""
    global _client, officers_collection, incidents_collection, stations_collection

    if _client is not None:
        _client.close()
        _client = None

    officers_collection = None
    incidents_collection = None
    stations_collection = None
