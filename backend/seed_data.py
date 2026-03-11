from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.database import Base, engine, SessionLocal
from app.models import User, Reader, Category, BookTitle, BookCopy
from app.security import get_password_hash


def seed():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # Users
        if not db.query(User).first():
            admin = User(
                username="admin",
                password_hash=get_password_hash("MinhTriLibrary@2026"),
                role="admin",
            )
            librarian = User(
                username="librarian",
                password_hash=get_password_hash("librarian123"),
                role="librarian",
            )
            db.add_all([admin, librarian])

        # Readers
        if not db.query(Reader).first():
            reader1 = Reader(
                full_name="Nguyễn Văn A",
                class_name="CTK45",
                date_of_birth=date(2003, 1, 15),
                gender="Nam",
                card_expiry_date=date.today() + timedelta(days=365),
            )
            reader2 = Reader(
                full_name="Trần Thị B",
                class_name="CTK46",
                date_of_birth=date(2004, 5, 20),
                gender="Nữ",
                card_expiry_date=date.today() + timedelta(days=365),
            )
            db.add_all([reader1, reader2])

        # Categories
        if not db.query(Category).first():
            cat_it = Category(name="Công nghệ thông tin", description="Sách về CNTT")
            cat_econ = Category(name="Kinh tế", description="Sách về kinh tế")
            db.add_all([cat_it, cat_econ])
            db.flush()
        else:
            cat_it = db.query(Category).filter(Category.name == "Công nghệ thông tin").first()
            cat_econ = db.query(Category).filter(Category.name == "Kinh tế").first()

        # Book titles
        if not db.query(BookTitle).first():
            book1 = BookTitle(
                name="Lập trình Python cơ bản",
                publisher="NXB Giáo dục",
                page_count=350,
                size="16x24",
                author="Nguyễn Văn C",
                quantity=3,
                category_id=cat_it.id if cat_it else None,
            )
            book2 = BookTitle(
                name="Nguyên lý kinh tế học",
                publisher="NXB Lao động",
                page_count=500,
                size="16x24",
                author="Trần Văn D",
                quantity=2,
                category_id=cat_econ.id if cat_econ else None,
            )
            db.add_all([book1, book2])
            db.flush()
        else:
            book1 = db.query(BookTitle).filter(BookTitle.name == "Lập trình Python cơ bản").first()
            book2 = db.query(BookTitle).filter(BookTitle.name == "Nguyên lý kinh tế học").first()

        # Book copies
        if not db.query(BookCopy).first():
            copies = []
            if book1:
                copies.extend(
                    [
                        BookCopy(
                            barcode="PY001",
                            book_title_id=book1.id,
                            status="Sẵn sàng",
                            import_date=date.today(),
                        ),
                        BookCopy(
                            barcode="PY002",
                            book_title_id=book1.id,
                            status="Sẵn sàng",
                            import_date=date.today(),
                        ),
                        BookCopy(
                            barcode="PY003",
                            book_title_id=book1.id,
                            status="Hỏng",
                            import_date=date.today(),
                        ),
                    ]
                )
            if book2:
                copies.extend(
                    [
                        BookCopy(
                            barcode="EC001",
                            book_title_id=book2.id,
                            status="Sẵn sàng",
                            import_date=date.today(),
                        ),
                        BookCopy(
                            barcode="EC002",
                            book_title_id=book2.id,
                            status="Sẵn sàng",
                            import_date=date.today(),
                        ),
                    ]
                )
            db.add_all(copies)

        db.commit()
        print("Seed dữ liệu hoàn tất.")
    except Exception as e:
        db.rollback()
        print(f"Lỗi khi seed dữ liệu: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
