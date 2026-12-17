import json
import os
import re
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List

import jwt
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import bcrypt
from pydantic import BaseModel

from csv_writer import SUBMISSIONS_DIR, append_submission

load_dotenv()

FORMS_DIR = Path("data/forms")
UPLOADS_DIR = Path("data/uploads")
FORMS_DIR.mkdir(parents=True, exist_ok=True)
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD_HASH = os.getenv("ADMIN_PASSWORD_HASH", "")
JWT_SECRET = os.getenv("JWT_SECRET", "change-this-local-secret")
MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_MB", "5")) * 1024 * 1024
ALLOWED_ORIGINS = [
    origin.strip() for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
]
ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".docx", ".txt", ".csv"}

app = FastAPI(title="Local College Form API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()


def safe_id(raw: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]", "", raw)
    if not cleaned:
        raise HTTPException(status_code=400, detail="Invalid form identifier")
    return cleaned


def verify_admin(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=["HS256"])
        return payload["sub"]
    except jwt.PyJWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")


class LoginRequest(BaseModel):
    username: str
    password: str


class FormSchema(BaseModel):
    id: str
    title: str
    description: str = ""
    published: bool = False
    fields: List[Dict[str, Any]]


@app.get("/health")
def health_check():
    return {"status": "online"}


@app.post("/api/admin/login")
def admin_login(body: LoginRequest):
    if body.username != ADMIN_USERNAME or not ADMIN_PASSWORD_HASH:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    pw_bytes = body.password.encode("utf-8")
    hash_bytes = ADMIN_PASSWORD_HASH.encode("utf-8")
    if len(pw_bytes) > 72 or not bcrypt.checkpw(pw_bytes, hash_bytes):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    exp = datetime.now(timezone.utc) + timedelta(hours=4)
    token = jwt.encode({"sub": body.username, "exp": exp}, JWT_SECRET, algorithm="HS256")
    return {"access_token": token, "token_type": "bearer"}


@app.get("/api/admin/forms")
def list_all_forms(_: str = Depends(verify_admin)):
    forms = []
    for path in sorted(FORMS_DIR.glob("*.json")):
        forms.append(json.loads(path.read_text(encoding="utf-8")))
    return forms


@app.post("/api/admin/forms")
def save_form(schema: FormSchema, _: str = Depends(verify_admin)):
    form_id = safe_id(schema.id)
    data = schema.model_dump()
    data["id"] = form_id
    target = FORMS_DIR / f"{form_id}.json"
    target.write_text(json.dumps(data, indent=2), encoding="utf-8")
    return {"saved": True, "id": form_id}


@app.get("/api/admin/forms/{form_id}/csv")
def download_csv(form_id: str, _: str = Depends(verify_admin)):
    clean_id = safe_id(form_id)
    csv_path = SUBMISSIONS_DIR / f"{clean_id}.csv"
    if not csv_path.exists():
        raise HTTPException(status_code=404, detail="No submissions recorded yet")
    return FileResponse(csv_path, media_type="text/csv", filename=f"{clean_id}.csv")


@app.get("/api/forms/{form_id}")
def get_public_form(form_id: str):
    clean_id = safe_id(form_id)
    target = FORMS_DIR / f"{clean_id}.json"
    if not target.exists():
        raise HTTPException(status_code=404, detail="Form not found")
    data = json.loads(target.read_text(encoding="utf-8"))
    if not data.get("published"):
        raise HTTPException(status_code=403, detail="This form is not currently accepting responses")
    return data


@app.post("/api/forms/{form_id}/submit")
async def submit_form(
    form_id: str,
    payload: str = Form(...),
    files: List[UploadFile] = File(default=[]),
):
    clean_id = safe_id(form_id)
    target = FORMS_DIR / f"{clean_id}.json"
    if not target.exists():
        raise HTTPException(status_code=404, detail="Form not found")

    schema = json.loads(target.read_text(encoding="utf-8"))
    if not schema.get("published"):
        raise HTTPException(status_code=403, detail="This form is closed")

    answers: Dict[str, Any] = json.loads(payload)
    form_upload_dir = UPLOADS_DIR / clean_id
    form_upload_dir.mkdir(parents=True, exist_ok=True)

    saved_file_names: Dict[str, str] = {}
    for upload in files:
        if not upload.filename:
            continue
        ext = Path(upload.filename).suffix.lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(status_code=400, detail=f"File type {ext} is not allowed")

        content = await upload.read()
        if len(content) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="Uploaded file exceeds size limit")

        unique_name = f"{uuid.uuid4().hex[:10]}_{Path(upload.filename).name}"
        dest = form_upload_dir / unique_name
        dest.write_bytes(content)
        saved_file_names[upload.filename] = str(dest)

    for key, val in answers.items():
        if isinstance(val, str) and val in saved_file_names:
            answers[key] = saved_file_names[val]

    field_order = [field["id"] for field in schema["fields"]]
    csv_path = append_submission(clean_id, field_order, answers)
    return {"submitted": True, "csv_file": csv_path.name}