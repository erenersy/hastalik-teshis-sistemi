from pathlib import Path

from fastapi import HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.main import app

FRONTEND_DIR = Path(__file__).resolve().parents[1] / "frontend-dist"

app.mount("/assets", StaticFiles(directory=FRONTEND_DIR / "assets"), name="assets")


@app.get("/{path:path}", include_in_schema=False)
def frontend_page(path: str):
    if path == "api" or path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API yolu bulunamadı.")
    return FileResponse(FRONTEND_DIR / "index.html")
