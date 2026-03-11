import { FormEvent, useEffect, useState } from 'react';
import api from '../api/client';

interface Reader {
  id: number;
  full_name: string;
  class_name: string;
  card_expiry_date: string;
}

interface BookCopy {
  barcode: string;
  book_title_id: number;
  status: string;
  availability_status: string;
}

interface BookTitle {
  id: number;
  name: string;
  author: string;
  publisher: string;
}

function BorrowPage() {
  const [readers, setReaders] = useState<Reader[]>([]);
  const [bookCopies, setBookCopies] = useState<BookCopy[]>([]);
  const [bookTitles, setBookTitles] = useState<BookTitle[]>([]);

  const [selectedReader, setSelectedReader] = useState<Reader | null>(null);
  const [selectedBookCopy, setSelectedBookCopy] = useState<BookCopy | null>(null);

  const [readerSearch, setReaderSearch] = useState('');
  const [bookSearch, setBookSearch] = useState('');
  const [numDays, setNumDays] = useState(7);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch dữ liệu
  useEffect(() => {
    const fetchData = async () => {
      try {
        const readersRes = await api.get<Reader[]>('/readers/');
        const copiesRes = await api.get<BookCopy[]>('/book-copies/');
        const titlesRes = await api.get<BookTitle[]>('/book-titles/');
        
        setReaders(readersRes.data);
        setBookCopies(copiesRes.data);
        setBookTitles(titlesRes.data);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };

    fetchData();
  }, []);

  // Lọc độc giả theo tìm kiếm
  const filteredReaders = readers.filter((r) =>
    r.id.toString().includes(readerSearch) ||
    r.full_name.toLowerCase().includes(readerSearch.toLowerCase())
  );

  // Lọc sách theo tìm kiếm
  const filteredBooks = bookCopies.filter((b) => {
    const title = bookTitles.find((t) => t.id === b.book_title_id);
    return (
      (b.barcode.includes(bookSearch) ||
        title?.name.toLowerCase().includes(bookSearch.toLowerCase())) &&
      b.availability_status === 'Available'
    );
  });

  const handleBorrow = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!selectedReader) {
      setError('Vui lòng chọn độc giả');
      return;
    }

    if (!selectedBookCopy) {
      setError('Vui lòng chọn cuốn sách');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        reader_id: selectedReader.id,
        book_copy_barcode: selectedBookCopy.barcode,
        num_days: numDays,
      };

      const res = await api.post('/borrows', payload);
      
      if (res.status === 201) {
        setMessage(
          `✅ Mượn sách thành công! Hạn trả: ${res.data.due_date}`
        );
        setSelectedReader(null);
        setSelectedBookCopy(null);
        setReaderSearch('');
        setBookSearch('');
        setNumDays(7);

        // Refresh danh sách sách
        const copiesRes = await api.get<BookCopy[]>('/book-copies/');
        setBookCopies(copiesRes.data);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Lỗi khi mượn sách';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">📚 Lập Phiếu Mượn Sách</h1>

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

        <form onSubmit={handleBorrow} className="bg-white rounded-lg shadow-md p-6 space-y-6">
          {/* Phần tìm kiếm độc giả */}
          <div>
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Chọn Độc Giả</h2>
            <input
              type="text"
              placeholder="Tìm kiếm theo ID hoặc tên độc giả..."
              value={readerSearch}
              onChange={(e) => setReaderSearch(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {readerSearch && (
              <div className="mt-4 max-h-64 overflow-y-auto border border-slate-200 rounded-lg">
                {filteredReaders.length > 0 ? (
                  filteredReaders.map((reader) => (
                    <div
                      key={reader.id}
                      onClick={() => {
                        setSelectedReader(reader);
                        setReaderSearch('');
                      }}
                      className={`p-3 cursor-pointer border-b hover:bg-blue-50 ${
                        selectedReader?.id === reader.id ? 'bg-blue-100' : ''
                      }`}
                    >
                      <div className="font-semibold text-slate-900">{reader.full_name}</div>
                      <div className="text-sm text-slate-600">
                        ID: {reader.id} | Lớp: {reader.class_name} | Thẻ hạn: {reader.card_expiry_date}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-slate-500 text-center">Không tìm thấy độc giả</div>
                )}
              </div>
            )}

            {selectedReader && (
              <div className="mt-4 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                <div className="font-semibold text-blue-900">✓ Đã chọn: {selectedReader.full_name}</div>
                <div className="text-sm text-blue-800">ID: {selectedReader.id} | Lớp: {selectedReader.class_name}</div>
              </div>
            )}
          </div>

          {/* Phần tìm kiếm sách */}
          <div>
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Chọn Cuốn Sách</h2>
            <input
              type="text"
              placeholder="Tìm kiếm theo Barcode hoặc tên sách..."
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {bookSearch && (
              <div className="mt-4 max-h-64 overflow-y-auto border border-slate-200 rounded-lg">
                {filteredBooks.length > 0 ? (
                  filteredBooks.map((book) => {
                    const title = bookTitles.find((t) => t.id === book.book_title_id);
                    return (
                      <div
                        key={book.barcode}
                        onClick={() => {
                          setSelectedBookCopy(book);
                          setBookSearch('');
                        }}
                        className={`p-3 cursor-pointer border-b hover:bg-green-50 ${
                          selectedBookCopy?.barcode === book.barcode ? 'bg-green-100' : ''
                        }`}
                      >
                        <div className="font-semibold text-slate-900">{title?.name}</div>
                        <div className="text-sm text-slate-600">
                          Barcode: {book.barcode} | Tác giả: {title?.author}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-3 text-slate-500 text-center">
                    {bookSearch ? 'Không tìm thấy sách có sẵn' : ''}
                  </div>
                )}
              </div>
            )}

            {selectedBookCopy && (
              <div className="mt-4 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                <div className="font-semibold text-green-900">
                  ✓ Đã chọn: {bookTitles.find((t) => t.id === selectedBookCopy.book_title_id)?.name}
                </div>
                <div className="text-sm text-green-800">Barcode: {selectedBookCopy.barcode}</div>
              </div>
            )}
          </div>

          {/* Phần nhập số ngày mượn */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Số ngày mượn (mặc định 7 ngày):
            </label>
            <input
              type="number"
              min="1"
              max="30"
              value={numDays}
              onChange={(e) => setNumDays(parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Nút gửi */}
          <button
            type="submit"
            disabled={loading || !selectedReader || !selectedBookCopy}
            className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Đang xử lý...' : '📖 Mượn Sách'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BorrowPage;
