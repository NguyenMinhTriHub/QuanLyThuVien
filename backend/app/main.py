from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routers import auth, users, readers, categories, book_titles, book_copies, borrows

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Library Management System - Backend")

origins = [
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(readers.router)
app.include_router(categories.router)
app.include_router(book_titles.router)
app.include_router(book_copies.router)
app.include_router(borrows.router)


@app.get("/")
def read_root():
    return {"message": "Library Management API is running"}
