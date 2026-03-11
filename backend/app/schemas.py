from datetime import date, datetime
from typing import Optional, List

from pydantic import BaseModel


class UserBase(BaseModel):
    username: str
    role: str


class UserCreate(BaseModel):
    username: str
    password: str
    role: str


class UserRead(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None


class ReaderBase(BaseModel):
    full_name: str
    class_name: str
    date_of_birth: date
    gender: str
    card_expiry_date: date


class ReaderCreate(ReaderBase):
    pass


class ReaderUpdate(ReaderBase):
    pass


class ReaderRead(ReaderBase):
    id: int

    class Config:
        from_attributes = True


class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(CategoryBase):
    pass


class CategoryRead(CategoryBase):
    id: int

    class Config:
        from_attributes = True


class BookTitleBase(BaseModel):
    name: str
    publisher: str
    page_count: int
    size: str
    author: str
    quantity: int
    category_id: Optional[int] = None


class BookTitleCreate(BookTitleBase):
    pass


class BookTitleUpdate(BookTitleBase):
    pass


class BookTitleRead(BookTitleBase):
    id: int

    class Config:
        from_attributes = True


class BookCopyBase(BaseModel):
    barcode: str
    book_title_id: int
    status: str
    availability_status: str = "Available"
    import_date: date


class BookCopyCreate(BookCopyBase):
    pass


class BookCopyUpdate(BaseModel):
    status: str
    availability_status: Optional[str] = None


class BookCopyRead(BookCopyBase):
    class Config:
        from_attributes = True


class BorrowRecordBase(BaseModel):
    reader_id: int
    book_copy_barcode: str
    due_date: date


class BorrowRecordCreate(BorrowRecordBase):
    pass


class BorrowRecordRead(BorrowRecordBase):
    id: int
    borrow_date: date
    return_date: Optional[date] = None
    fine_amount: float
    is_returned: bool

    class Config:
        from_attributes = True


class BorrowRequest(BaseModel):
    reader_id: int
    book_copy_barcode: str
    num_days: int = 7  # Số ngày mượn (mặc định 7 ngày)


class ReturnRequest(BaseModel):
    borrow_record_id: int
