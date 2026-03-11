from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_current_user
from ..models import BorrowRecord, BookCopy, Reader, User, BookAvailabilityEnum
from ..schemas import (
    BorrowRecordRead,
    BorrowRequest,
    ReturnRequest,
)

router = APIRouter(prefix="/borrows", tags=["Borrows"])

# Mức phạt: 1000 VND/ngày quá hạn
FINE_PER_DAY = 1000


@router.post("/", response_model=BorrowRecordRead, status_code=status.HTTP_201_CREATED)
def create_borrow_record(
    payload: BorrowRequest,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """
    API Mượn sách
    - Kiểm tra thẻ độc giả còn hạn không
    - Kiểm tra độc giả đang mượn quá 5 cuốn không
    - Kiểm tra sách có sẵn không
    - Nếu thỏa mãn: tạo phiếu mượn, đổi trạng thái sách thành Borrowed
    """
    
    # 1. Kiểm tra xem độc giả có tồn tại không
    reader = db.query(Reader).filter(Reader.id == payload.reader_id).first()
    if not reader:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy độc giả với ID {payload.reader_id}"
        )
    
    # 2. Kiểm tra thẻ độc giả còn hạn không
    today = date.today()
    if reader.card_expiry_date < today:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Thẻ của độc giả đã hết hạn vào ngày {reader.card_expiry_date}"
        )
    
    # 3. Kiểm tra độc giả đang mượn quá 5 cuốn không (chỉ tính những sách chưa trả)
    active_borrows = db.query(BorrowRecord).filter(
        BorrowRecord.reader_id == payload.reader_id,
        BorrowRecord.is_returned == False
    ).count()
    
    if active_borrows >= 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Độc giả đang mượn {active_borrows} cuốn, không được mượn quá 5 cuốn"
        )
    
    # 4. Kiểm tra sách có tồn tại và sẵn sàng không
    book_copy = db.query(BookCopy).filter(BookCopy.barcode == payload.book_copy_barcode).first()
    if not book_copy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy bản sao sách với Barcode {payload.book_copy_barcode}"
        )
    
    if book_copy.availability_status != BookAvailabilityEnum.AVAILABLE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Sách này hiện không có sẵn (Trạng thái: {book_copy.availability_status})"
        )
    
    # 5. Tính ngày hẹn trả
    due_date = today + timedelta(days=payload.num_days)
    
    # 6. Tạo phiếu mượn
    try:
        borrow_record = BorrowRecord(
            reader_id=payload.reader_id,
            book_copy_barcode=payload.book_copy_barcode,
            borrow_date=today,
            due_date=due_date,
            is_returned=False,
            fine_amount=0.0,
        )
        db.add(borrow_record)
        
        # 7. Cập nhật trạng thái sách thành Borrowed
        book_copy.availability_status = BookAvailabilityEnum.BORROWED
        
        db.commit()
        db.refresh(borrow_record)
        return borrow_record
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Lỗi khi tạo phiếu mượn: {str(e)}"
        )


@router.post("/return", response_model=BorrowRecordRead)
def return_book(
    payload: ReturnRequest,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """
    API Trả sách
    - Tìm phiếu mượn
    - Cập nhật ngày trả
    - Tính tiền phạt nếu quá hạn (1000đ/ngày)
    - Đổi trạng thái sách thành Available
    """
    
    # 1. Kiểm tra phiếu mượn có tồn tại không
    borrow_record = db.query(BorrowRecord).filter(
        BorrowRecord.id == payload.borrow_record_id
    ).first()
    
    if not borrow_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy phiếu mượn với ID {payload.borrow_record_id}"
        )
    
    # 2. Kiểm tra phiếu mượn đã trả chưa
    if borrow_record.is_returned:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phiếu mượn này đã được trả rồi"
        )
    
    try:
        # 3. Cập nhật ngày trả
        today = date.today()
        borrow_record.return_date = today
        borrow_record.is_returned = True
        
        # 4. Tính tiền phạt nếu quá hạn
        if today > borrow_record.due_date:
            days_late = (today - borrow_record.due_date).days
            borrow_record.fine_amount = days_late * FINE_PER_DAY
        
        # 5. Cập nhật trạng thái sách thành Available
        book_copy = db.query(BookCopy).filter(
            BookCopy.barcode == borrow_record.book_copy_barcode
        ).first()
        
        if book_copy:
            book_copy.availability_status = BookAvailabilityEnum.AVAILABLE
        
        db.commit()
        db.refresh(borrow_record)
        return borrow_record
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Lỗi khi trả sách: {str(e)}"
        )


@router.get("/borrowed-books", response_model=list[BorrowRecordRead])
def get_borrowed_books(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """
    Lấy danh sách phiếu đang mượn (chưa trả)
    """
    borrowed = db.query(BorrowRecord).filter(BorrowRecord.is_returned == False).all()
    return borrowed


@router.get("/overdue-books", response_model=list[BorrowRecordRead])
def get_overdue_books(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """
    Lấy danh sách phiếu quá hạn (chưa trả & ngày hẹn trả < hôm nay)
    """
    today = date.today()
    overdue = db.query(BorrowRecord).filter(
        BorrowRecord.is_returned == False,
        BorrowRecord.due_date < today
    ).all()
    return overdue


@router.get("/{borrow_id}", response_model=BorrowRecordRead)
def get_borrow_record(
    borrow_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """
    Lấy thông tin chi tiết một phiếu mượn
    """
    borrow_record = db.query(BorrowRecord).filter(BorrowRecord.id == borrow_id).first()
    if not borrow_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Không tìm thấy phiếu mượn"
        )
    return borrow_record


@router.get("/reader/{reader_id}", response_model=list[BorrowRecordRead])
def get_reader_borrow_history(
    reader_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """
    Lấy lịch sử mượn sách của một độc giả
    """
    reader = db.query(Reader).filter(Reader.id == reader_id).first()
    if not reader:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Không tìm thấy độc giả"
        )
    
    borrow_records = db.query(BorrowRecord).filter(
        BorrowRecord.reader_id == reader_id
    ).all()
    return borrow_records
