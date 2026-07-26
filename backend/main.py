from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

from .api.routes import router
from .database import engine, Base

load_dotenv() # Load variables from .env if present

# Create database tables if they don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Recall API", description="Backend for DSA spaced-repetition app")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:1420", "tauri://localhost", "https://localhost", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to the Recall API"}
