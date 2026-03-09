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
    import_date: date


class BookCopyCreate(BookCopyBase):
    pass


class BookCopyUpdate(BaseModel):
    status: str


class BookCopyRead(BookCopyBase):
    class Config:
        from_attributes = True
