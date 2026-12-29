from app.routers.auth import router as auth_router
from app.routers.categories import router as categories_router
from app.routers.tasks import router as tasks_router

__all__ = ["auth_router", "categories_router", "tasks_router"]
