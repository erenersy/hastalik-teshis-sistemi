from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from starlette.exceptions import HTTPException
from app.api import auth, diagnoses, evaluations, examinations, medications, patients, symptoms, treatments
from app.core.database import engine


app = FastAPI(title="Hastalık Teşhis Sistemi", version="0.1.0")
app.include_router(auth.router, prefix="/api")
app.include_router(patients.router, prefix="/api")
app.include_router(examinations.router, prefix="/api")
app.include_router(symptoms.router, prefix="/api")
app.include_router(evaluations.router, prefix="/api")
app.include_router(diagnoses.router, prefix="/api")
treatments.router.include_router(medications.router)
app.include_router(treatments.router, prefix="/api")

@app.middleware("http")
async def private_responses(request: Request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@app.exception_handler(HTTPException)
async def http_error(request, exc):
    return JSONResponse({"message": str(exc.detail)}, status_code=exc.status_code)


@app.exception_handler(RequestValidationError)
async def validation_error(request, exc):
    fields = {}
    for error in exc.errors():
        field = str(error["loc"][-1])
        if error["type"] == "missing":
            message = "Bu alan zorunludur."
        elif error["type"] == "value_error":
            message = error["msg"].removeprefix("Value error, ")
        else:
            message = "Bu alanı geçerli biçimde doldurun."
        fields[field] = message
    # Hatalı gönderilen hasta bilgileri yanıt/log içine geri yansıtılmaz.
    return JSONResponse(
        {"message": "Lütfen işaretlenen alanları kontrol edin.", "fields": fields}, status_code=422
    )


@app.exception_handler(SQLAlchemyError)
async def database_error(request, exc):
    return JSONResponse(
        {"message": "Kayıt servisine ulaşılamadı. Yeniden deneyin."}, status_code=503
    )


@app.get("/api/health", tags=["Durum"])
def health():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"status": "ok", "database": "postgresql"}
