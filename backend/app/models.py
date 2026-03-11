from datetime import date, datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    Float,
    Boolean,
)
from sqlalchemy.orm import relationship

from .database import Base


class UserRoleEnum(str, Enum):
    ADMIN = "admin"
    LIBRARIAN = "librarian"


class BookAvailabilityEnum(str, Enum):
    AVAILABLE = "Available"
    BORROWED = "Borrowed"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default=UserRoleEnum.LIBRARIAN)
    created_at = Column(DateTime, default=datetime.utcnow)


class Reader(Base):
    __tablename__ = "readers"

    id = Column(Integer, primary_key=True, index=True)  # Mã độc giả
    full_name = Column(String(100), nullable=False)
    class_name = Column(String(50), nullable=False)
    date_of_birth = Column(Date, nullable=False)
    gender = Column(String(10), nullable=False)
    card_expiry_date = Column(Date, nullable=False)  # Ngày hết hạn thẻ

    borrow_records = relationship("BorrowRecord", back_populates="reader")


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
    status = Column(String(50), nullable=False)  # Tình trạng vật lý
    availability_status = Column(String(20), default=BookAvailabilityEnum.AVAILABLE, nullable=False)  # Available/Borrowed
    import_date = Column(Date, default=date.today, nullable=False)

    book_title = relationship("BookTitle", back_populates="copies")
    borrow_records = relationship("BorrowRecord", back_populates="book_copy")


class BorrowRecord(Base):
    __tablename__ = "borrow_records"

    id = Column(Integer, primary_key=True, index=True)  # Mã phiếu mượn
    reader_id = Column(Integer, ForeignKey("readers.id"), nullable=False)
    book_copy_barcode = Column(String(50), ForeignKey("book_copies.barcode"), nullable=False)
    borrow_date = Column(Date, default=date.today, nullable=False)  # Ngày mượn
    due_date = Column(Date, nullable=False)  # Ngày hẹn trả
    return_date = Column(Date, nullable=True)  # Ngày trả thực tế
    fine_amount = Column(Float, default=0.0, nullable=False)  # Tiền phạt (VND)
    is_returned = Column(Boolean, default=False, nullable=False)  # Đã trả hay chưa

    reader = relationship("Reader", back_populates="borrow_records")
    book_copy = relationship("BookCopy", back_populates="borrow_records")
