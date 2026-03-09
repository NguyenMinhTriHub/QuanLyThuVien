from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_current_user
from ..models import BookCopy, User
from ..schemas import BookCopyCreate, BookCopyUpdate, BookCopyRead

router = APIRouter(prefix="/book-copies", tags=["Book Copies"])


@router.get("/", response_model=list[BookCopyRead])
def list_book_copies(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return db.query(BookCopy).all()


@router.post("/", response_model=BookCopyRead, status_code=status.HTTP_201_CREATED)
def create_book_copy(
    payload: BookCopyCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    existing = db.query(BookCopy).filter(BookCopy.barcode == payload.barcode).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mã sách (barcode) đã tồn tại.",
        )
    copy = BookCopy(**payload.dict())
    db.add(copy)
    db.commit()
    db.refresh(copy)
    return copy


@router.put("/{barcode}", response_model=BookCopyRead)
def update_book_copy(
    barcode: str,
    payload: BookCopyUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    copy = db.query(BookCopy).filter(BookCopy.barcode == barcode).first()
    if not copy:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy bản sao sách.")
    copy.status = payload.status
    db.commit()
    db.refresh(copy)
    return copy


@router.delete("/{barcode}", status_code=status.HTTP_204_NO_CONTENT)
def delete_book_copy(
    barcode: str,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    copy = db.query(BookCopy).filter(BookCopy.barcode == barcode).first()
    if not copy:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy bản sao sách.")
    db.delete(copy)
    db.commit()
