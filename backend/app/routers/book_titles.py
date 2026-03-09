from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_current_user
from ..models import BookTitle, User
from ..schemas import BookTitleCreate, BookTitleUpdate, BookTitleRead

router = APIRouter(prefix="/book-titles", tags=["Book Titles"])


@router.get("/", response_model=list[BookTitleRead])
def list_book_titles(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return db.query(BookTitle).all()


@router.post("/", response_model=BookTitleRead, status_code=status.HTTP_201_CREATED)
def create_book_title(
    payload: BookTitleCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    book_title = BookTitle(**payload.dict())
    db.add(book_title)
    db.commit()
    db.refresh(book_title)
    return book_title


@router.put("/{book_title_id}", response_model=BookTitleRead)
def update_book_title(
    book_title_id: int,
    payload: BookTitleUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    book_title = db.query(BookTitle).filter(BookTitle.id == book_title_id).first()
    if not book_title:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy đầu sách.")
    for field, value in payload.dict().items():
        setattr(book_title, field, value)
    db.commit()
    db.refresh(book_title)
    return book_title


@router.delete("/{book_title_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_book_title(
    book_title_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    book_title = db.query(BookTitle).filter(BookTitle.id == book_title_id).first()
    if not book_title:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy đầu sách.")
    db.delete(book_title)
    db.commit()
