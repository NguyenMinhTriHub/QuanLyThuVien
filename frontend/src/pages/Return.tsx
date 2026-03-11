import { useEffect, useState } from 'react';
import api from '../api/client';

interface BorrowRecord {
  id: number;
  reader_id: number;
  book_copy_barcode: string;
  borrow_date: string;
  due_date: string;
  return_date: string | null;
  fine_amount: number;
  is_returned: boolean;
}

interface Reader {
  id: number;
  full_name: string;
  class_name: string;
}

interface BookCopy {
  barcode: string;
  book_title_id: number;
}

interface BookTitle {
  id: number;
  name: string;
}

function Return() {
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [readers, setReaders] = useState<Reader[]>([]);
  const [bookCopies, setBookCopies] = useState<BookCopy[]>([]);
  const [bookTitles, setBookTitles] = useState<BookTitle[]>([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [selectedBorrowId, setSelectedBorrowId] = useState<number | null>(null);

  const [filterReader, setFilterReader] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [borrowsRes, readersRes, copiesRes, titlesRes] = await Promise.all([
        api.get<BorrowRecord[]>('/borrows/borrowed-books/'),
        api.get<Reader[]>('/readers/'),
        api.get<BookCopy[]>('/book-copies/'),
        api.get<BookTitle[]>('/book-titles/'),
      ]);

      setBorrows(borrowsRes.data);
      setReaders(readersRes.data);
      setBookCopies(copiesRes.data);
      setBookTitles(titlesRes.data);
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Lỗi khi tải danh sách';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const getReaderName = (readerId: number) => {
    return readers.find((r) => r.id === readerId)?.full_name || `Độc giả #${readerId}`;
  };

  const getBookTitle = (barcode: string) => {
    const copy = bookCopies.find((c) => c.barcode === barcode);
    const title = bookTitles.find((t) => t.id === copy?.book_title_id);
    return title?.name || `Sách #${barcode}`;
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  const getDaysOverdue = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    return Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleReturn = async (borrowId: number) => {
    setError('');
    setMessage('');

    if (!window.confirm('Bạn chắc chắn muốn trả sách này không?')) {
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/borrows/return', {
        borrow_record_id: borrowId,
      });

      if (res.status === 200) {
        const fine = res.data.fine_amount;
        const bookTitle = getBookTitle(res.data.book_copy_barcode);
        
        setMessage(
          `✅ Trả sách "${bookTitle}" thành công!\n${
            fine > 0 ? `Tiền phạt: ${fine.toLocaleString()} VND` : 'Không có tiền phạt'
          }`
        );
        
        setSelectedBorrowId(null);
        await fetchData();
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Lỗi khi trả sách';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const filteredBorrows = borrows.filter(
    (b) =>
      !b.is_returned &&
      (filterReader === '' ||
        getReaderName(b.reader_id).toLowerCase().includes(filterReader.toLowerCase()) ||
        b.reader_id.toString().includes(filterReader))
  );

  const overdueBorrows = filteredBorrows.filter((b) => isOverdue(b.due_date));
  const activeBorrows = filteredBorrows.filter((b) => !isOverdue(b.due_date));

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">🔄 Quản Lý Trả Sách</h1>
          <p className="text-slate-600">Xử lý trả sách và tính tiền phạt nếu quá hạn</p>
        </div>

        {message && (
          <div className="mb-6 p-4 bg-green-100 border-l-4 border-green-600 text-green-800 rounded-lg shadow-lg whitespace-pre-line">
            <div className="font-semibold text-lg">{message}</div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-600 text-red-800 rounded-lg shadow-lg">
            <div className="font-semibold text-lg">❌ {error}</div>
          </div>
        )}

        {/* Search & Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="md:col-span-2">
            <input
              type="text"
              placeholder="🔍 Tìm kiếm theo tên hoặc ID độc giả..."
              value={filterReader}
              onChange={(e) => setFilterReader(e.target.value)}
              className="w-full px-4 py-3 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition"
            />
          </div>

          {/* Stats Cards */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-3xl font-bold text-blue-600">{activeBorrows.length}</div>
            <div className="text-sm text-slate-600 font-semibold">📚 Còn Hạn</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-3xl font-bold text-red-600">{overdueBorrows.length}</div>
            <div className="text-sm text-slate-600 font-semibold">⚠️ Quá Hạn</div>
          </div>
        </div>

        {/* Tables */}
        {loading ? (
          <div className="text-center text-slate-500 py-12 text-lg">⏳ Đang tải dữ liệu...</div>
        ) : filteredBorrows.length === 0 ? (
          <div className="text-center text-slate-500 py-12 text-lg">
            Không có phiếu mượn nào đang mở
          </div>
        ) : (
          <div className="space-y-8">
            {/* Quá Hạn */}
            {overdueBorrows.length > 0 && (
              <div className="bg-white rounded-xl shadow-xl overflow-hidden">
                <div className="bg-red-600 text-white px-6 py-4 font-bold text-lg">
                  ⚠️ Phiếu Quá Hạn ({overdueBorrows.length})
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-red-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left font-bold text-red-900">ID</th>
                        <th className="px-6 py-3 text-left font-bold text-red-900">Độc Giả</th>
                        <th className="px-6 py-3 text-left font-bold text-red-900">Sách</th>
                        <th className="px-6 py-3 text-left font-bold text-red-900">Hạn Trả</th>
                        <th className="px-6 py-3 text-center font-bold text-red-900">Quá Hạn</th>
                        <th className="px-6 py-3 text-center font-bold text-red-900">Tiền Phạt</th>
                        <th className="px-6 py-3 text-center font-bold text-red-900">Hành Động</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overdueBorrows.map((borrow) => (
                        <tr key={borrow.id} className="border-b hover:bg-red-50 transition">
                          <td className="px-6 py-4 font-bold text-slate-900">#{borrow.id}</td>
                          <td className="px-6 py-4 text-slate-900">{getReaderName(borrow.reader_id)}</td>
                          <td className="px-6 py-4 text-slate-900 font-semibold">
                            {getBookTitle(borrow.book_copy_barcode)}
                          </td>
                          <td className="px-6 py-4 text-red-700 font-semibold">{borrow.due_date}</td>
                          <td className="px-6 py-4 text-center text-red-600 font-bold">
                            {getDaysOverdue(borrow.due_date)} ngày
                          </td>
                          <td className="px-6 py-4 text-center text-red-700 font-bold">
                            {borrow.fine_amount > 0 ? `${borrow.fine_amount.toLocaleString()} VND` : 'Chưa tính'}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button
                              onClick={() => handleReturn(borrow.id)}
                              disabled={loading}
                              className="px-4 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 disabled:bg-slate-400 transition"
                            >
                              Trả Sách
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Còn Hạn */}
            {activeBorrows.length > 0 && (
              <div className="bg-white rounded-xl shadow-xl overflow-hidden">
                <div className="bg-green-600 text-white px-6 py-4 font-bold text-lg">
                  ✅ Phiếu Còn Hạn ({activeBorrows.length})
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-green-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left font-bold text-green-900">ID</th>
                        <th className="px-6 py-3 text-left font-bold text-green-900">Độc Giả</th>
                        <th className="px-6 py-3 text-left font-bold text-green-900">Sách</th>
                        <th className="px-6 py-3 text-left font-bold text-green-900">Hạn Trả</th>
                        <th className="px-6 py-3 text-center font-bold text-green-900">Còn Lại</th>
                        <th className="px-6 py-3 text-center font-bold text-green-900">Hành Động</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeBorrows.map((borrow) => {
                        const daysRemaining = Math.ceil((new Date(borrow.due_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                        return (
                          <tr key={borrow.id} className="border-b hover:bg-green-50 transition">
                            <td className="px-6 py-4 font-bold text-slate-900">#{borrow.id}</td>
                            <td className="px-6 py-4 text-slate-900">{getReaderName(borrow.reader_id)}</td>
                            <td className="px-6 py-4 text-slate-900 font-semibold">
                              {getBookTitle(borrow.book_copy_barcode)}
                            </td>
                            <td className="px-6 py-4 text-slate-600">{borrow.due_date}</td>
                            <td className="px-6 py-4 text-center text-green-700 font-bold">
                              {daysRemaining} ngày
                            </td>
                            <td className="px-6 py-4 text-center">
                              <button
                                onClick={() => handleReturn(borrow.id)}
                                disabled={loading}
                                className="px-4 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-slate-400 transition"
                              >
                                Trả Sách
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Return;
