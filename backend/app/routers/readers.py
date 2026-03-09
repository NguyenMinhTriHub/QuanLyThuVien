from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_current_user
from ..models import Reader, User
from ..schemas import ReaderCreate, ReaderUpdate, ReaderRead

router = APIRouter(prefix="/readers", tags=["Readers"])


@router.get("/", response_model=list[ReaderRead])
def list_readers(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return db.query(Reader).all()


@router.post("/", response_model=ReaderRead, status_code=status.HTTP_201_CREATED)
def create_reader(
    payload: ReaderCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    reader = Reader(**payload.dict())
    db.add(reader)
    db.commit()
    db.refresh(reader)
    return reader


@router.get("/{reader_id}", response_model=ReaderRead)
def get_reader(
    reader_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    reader = db.query(Reader).filter(Reader.id == reader_id).first()
    if not reader:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy độc giả.")
    return reader


@router.put("/{reader_id}", response_model=ReaderRead)
def update_reader(
    reader_id: int,
    payload: ReaderUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    reader = db.query(Reader).filter(Reader.id == reader_id).first()
    if not reader:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy độc giả.")
    for field, value in payload.dict().items():
        setattr(reader, field, value)
    db.commit()
    db.refresh(reader)
    return reader


@router.delete("/{reader_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reader(
    reader_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    reader = db.query(Reader).filter(Reader.id == reader_id).first()
    if not reader:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy độc giả.")
    db.delete(reader)
    db.commit()
