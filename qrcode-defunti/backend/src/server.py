from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .config import settings
from .database import create_db_and_tables
from .routes import b2b_auth, b2b_deceased, b2b_services, b2b_orders, b2c_public, b2c_orders


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 Server ready")
    create_db_and_tables()
    yield
    print("👋 Shutdown")


app = FastAPI(
    title="QRCode Defunti",
    description="Digital platform for funeral services",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(",") if settings.cors_origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# B2B Routes (Funeral Homes)
app.include_router(b2b_auth.router)
app.include_router(b2b_deceased.router)
app.include_router(b2b_services.router)
app.include_router(b2b_orders.router)

# B2C Routes (Families)
app.include_router(b2c_public.router)
app.include_router(b2c_orders.router)
from .routes import b2c_payments
app.include_router(b2c_payments.router)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "QRCode Defunti API"}


@app.get("/")
def root():
    return {
        "message": "QRCode Defunti API",
        "version": "0.1.0",
        "docs": "/docs",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
