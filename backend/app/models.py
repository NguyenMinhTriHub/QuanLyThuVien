from datetime import date, datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    DateTime,
    Enum,
    ForeignKey,
)
from sqlalchemy.orm import relationship

from .database import Base


class UserRoleEnum(str, Enum):
    ADMIN = "admin"
    LIBRARIAN = "librarian"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default=UserRoleEnum.LIBRARIAN.value)
    created_at = Column(DateTime, default=datetime.utcnow)


class Reader(Base):
    __tablename__ = "readers"

    id = Column(Integer, primary_key=True, index=True)  # Mã độc giả
    full_name = Column(String(100), nullable=False)
    class_name = Column(String(50), nullable=False)
    date_of_birth = Column(Date, nullable=False)
    gender = Column(String(10), nullable=False)


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)  # Mã chuyên ngành
    name = Column(String(100), nullable=False)
    description = Column(String(255), nullable=True)

    book_titles = relationship("BookTitle", back_populates="category")


class BookTitle(Base):
    __tablename__ = "book_titles"

    id = Column(Integer, primary_key=True, index=True)  # Mã đầu sách
    name = Column(String(200), nullable=False)
    publisher = Column(String(100), nullable=False)
    page_count = Column(Integer, nullable=False)
    size = Column(String(50), nullable=False)
    author = Column(String(100), nullable=False)
    quantity = Column(Integer, nullable=False)

    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    category = relationship("Category", back_populates="book_titles")

    copies = relationship("BookCopy", back_populates="book_title")


class BookCopy(Base):
    __tablename__ = "book_copies"

    barcode = Column(String(50), primary_key=True, index=True)  # Mã sách (Barcode)
    book_title_id = Column(Integer, ForeignKey("book_titles.id"), nullable=False)
    status = Column(String(50), nullable=False)  # Tình trạng
    import_date = Column(Date, default=date.today, nullable=False)

    book_title = relationship("BookTitle", back_populates="copies")
