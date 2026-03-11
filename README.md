# Ứng dụng Web Quản lý Thư viện (Full-stack)

### Thông tin cá nhân
* **Họ và tên:** ............................................................
* **MSSV:** ....................................................................
* **Lớp:** ......................................................................
* **Môn:** Phát triển ứng dụng

---

### Tổng quan hệ thống
Ứng dụng hỗ trợ quản lý toàn diện quy trình vận hành thư viện, từ quản lý dữ liệu gốc đến nghiệp vụ mượn trả thực tế.
* **Phần 1:** Quản lý danh mục Độc giả và Đầu sách (CRUD).
* **Phần 2:** Nghiệp vụ Lập phiếu mượn, Trả sách, Tính tiền phạt và Thống kê.

**Công nghệ sử dụng:**
* **Backend:** FastAPI (Python) + SQLAlchemy + SQLite.
* **Frontend:** React (Vite) + Tailwind CSS v4.
* **Thư viện quan trọng:** `passlib[bcrypt]` (v4.0.1), `pydantic`, `axios`.

---

### Dữ liệu hệ thống
1. **Độc giả (Readers):** `id`, `full_name`, `class_name`, `date_of_birth`, `gender`, `card_expiry_date` (Ngày hết hạn thẻ).
2. **Đầu sách (Books):** `id`, `title`, `author`, `category`, `total_copies`.
3. **Bản sao sách (BookCopies):** `id`, `book_id`, `barcode`, `status` (Available / Borrowed).
4. **Phiếu mượn (BorrowRecords):** `id`, `reader_id`, `book_copy_id`, `borrow_date`, `due_date`, `return_date`, `penalty_amount`.

---

### Hướng dẫn chạy ứng dụng

#### 1. Backend

# Di chuyển vào thư mục backend
cd backend

# Kích hoạt môi trường ảo (Nếu dùng venv tại thư mục gốc)
.\.venv\Scripts\Activate.ps1

# Cài đặt thư viện
pip install -r requirements.txt

# Nạp dữ liệu mẫu (Xóa file library.db cũ trước khi chạy để cập nhật cấu trúc Phần 2)
python seed_data.py

# Khởi chạy Server
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

#### 2. Frontend

# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt thư viện
npm install

# Khởi chạy ứng dụng
npm run dev

Địa chỉ truy cập: http://localhost:5173

Các tính năng chính

Phần 1: Quản lý danh mục

Độc giả: Xem danh sách, thêm mới, sửa thông tin và xóa độc giả.

Sách: Quản lý kho sách và các bản sao (copy) đi kèm.

Phần 2: Nghiệp vụ mượn trả (Nâng cao)

Lập phiếu mượn: Tìm kiếm thông minh độc giả và sách.

Ràng buộc 1: Không cho mượn nếu thẻ độc giả đã hết hạn.

Ràng buộc 2: Mỗi độc giả không được mượn quá 5 cuốn (Nút bấm tự động vô hiệu hóa).

Quản lý trả sách:

Tự động tính toán số ngày quá hạn.

Tính tiền phạt dựa trên công thức: $P = d \times 1000$ (với $d$ là số ngày trễ).

Thống kê: Xem danh sách sách chưa trả và các trường hợp nợ sách quá hạn.