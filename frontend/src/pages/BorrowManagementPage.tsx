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
}

interface BookCopy {
  barcode: string;
  book_title_id: number;
}

interface BookTitle {
  id: number;
  name: string;
}

function BorrowManagementPage() {
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [readers, setReaders] = useState<Reader[]>([]);
  const [bookCopies, setBookCopies] = useState<BookCopy[]>([]);
  const [bookTitles, setBookTitles] = useState<BookTitle[]>([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'borrowed' | 'returned'>('borrowed');

  // Fetch dữ liệu
  useEffect(() => {
    fetchBorrows();
    fetchMetadata();
  }, [filter]);

  const fetchBorrows = async () => {
    try {
      setLoading(true);
      let res;
      if (filter === 'borrowed') {
        res = await api.get<BorrowRecord[]>('/borrows/borrowed-books/');
      } else {
        res = await api.get<BorrowRecord[]>('/borrows/borrowed-books');
        // Nếu cần filter theo trạng thái, sẽ xử lý sau
      }
      setBorrows(res.data);
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Lỗi khi tải danh sách mượn sách';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const readersRes = await api.get<Reader[]>('/readers/');
const copiesRes = await api.get<BookCopy[]>('/book-copies/');
        const titlesRes = await api.get<BookTitle[]>('/book-titles/');

      setReaders(readersRes.data);
      setBookCopies(copiesRes.data);
      setBookTitles(titlesRes.data);
    } catch (err) {
      console.error('Error fetching metadata:', err);
    }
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
        setMessage(
          `✅ Trả sách thành công! ${fine > 0 ? `Tiền phạt: ${fine.toLocaleString()} VND` : 'Không có tiền phạt'}`
        );
        await fetchBorrows();
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Lỗi khi trả sách';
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

  const displayBorrows = filter === 'borrowed' ? borrows.filter((b) => !b.is_returned) : borrows;

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">📋 Quản Lý Mượn/Trả Sách</h1>

        {message && (
          <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            ❌ {error}
          </div>
        )}

        {/* Filter */}
        <div className="mb-6 flex gap-4">
          <button
            onClick={() => setFilter('borrowed')}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              filter === 'borrowed'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-900 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            📚 Đang Mượn ({borrows.filter((b) => !b.is_returned).length})
          </button>
          <button
            onClick={() => setFilter('returned')}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              filter === 'returned'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-900 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            ✅ Đã Trả ({borrows.filter((b) => b.is_returned).length})
          </button>
        </div>

        {/* Danh sách */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Đang tải dữ liệu...</div>
          ) : displayBorrows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-200 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-slate-900">ID</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-900">Độc Giả</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-900">Sách</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-900">Ngày Mượn</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-900">Hạn Trả</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-900">Ngày Trả</th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-900">Tiền Phạt</th>
                    {filter === 'borrowed' && <th className="px-6 py-3 text-center font-semibold text-slate-900">Hành Động</th>}
                  </tr>
                </thead>
                <tbody>
                  {displayBorrows.map((borrow) => (
                    <tr key={borrow.id} className="border-b hover:bg-slate-50">
                      <td className="px-6 py-4 text-slate-900 font-semibold">#{borrow.id}</td>
                      <td className="px-6 py-4 text-slate-900">{getReaderName(borrow.reader_id)}</td>
                      <td className="px-6 py-4 text-slate-900">{getBookTitle(borrow.book_copy_barcode)}</td>
                      <td className="px-6 py-4 text-slate-600">{borrow.borrow_date}</td>
                      <td className={`px-6 py-4 font-semibold ${isOverdue(borrow.due_date) && !borrow.is_returned ? 'text-red-600' : 'text-slate-600'}`}>
                        {borrow.due_date}
                        {isOverdue(borrow.due_date) && !borrow.is_returned && <span className="ml-2 text-red-600">⚠️ QUÁ HẠN</span>}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{borrow.return_date || '-'}</td>
                      <td className={`px-6 py-4 font-semibold ${borrow.fine_amount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {borrow.fine_amount > 0 ? `${borrow.fine_amount.toLocaleString()} VND` : 'Miễn'}
                      </td>
                      {filter === 'borrowed' && (
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => handleReturn(borrow.id)}
                            disabled={loading}
                            className="px-4 py-2 bg-green-600 text-white font-semibold rounded hover:bg-green-700 disabled:bg-slate-400 transition"
                          >
                            Trả Sách
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-500">
              {filter === 'borrowed' ? 'Không có phiếu mượn nào đang mở.' : 'Không có phiếu trả nào.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BorrowManagementPage;
