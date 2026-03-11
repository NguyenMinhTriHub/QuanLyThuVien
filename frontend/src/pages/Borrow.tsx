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
  availability_status: string;
}

interface BookTitle {
  id: number;
  name: string;
  author: string;
  publisher: string;
}

function Borrow() {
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [readersRes, copiesRes, titlesRes] = await Promise.all([
          api.get<Reader[]>('/readers/'),
          api.get<BookCopy[]>('/book-copies/'),
          api.get<BookTitle[]>('/book-titles/'),
        ]);
        
        setReaders(readersRes.data);
        setBookCopies(copiesRes.data);
        setBookTitles(titlesRes.data);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Lỗi khi tải dữ liệu');
      }
    };

    fetchData();
  }, []);

  const filteredReaders = readers.filter((r) =>
    r.id.toString().includes(readerSearch) ||
    r.full_name.toLowerCase().includes(readerSearch.toLowerCase())
  );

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
      const res = await api.post('/borrows', {
        reader_id: selectedReader.id,
        book_copy_barcode: selectedBookCopy.barcode,
        num_days: numDays,
      });
      
      if (res.status === 201) {
        const bookTitle = bookTitles.find((t) => t.id === selectedBookCopy.book_title_id);
        setMessage(
          `✅ Mượn sách "${bookTitle?.name}" thành công!\nHạn trả: ${res.data.due_date}`
        );
        setSelectedReader(null);
        setSelectedBookCopy(null);
        setReaderSearch('');
        setBookSearch('');
        setNumDays(7);

        const copiesRes = await api.get<BookCopy[]>('/book-copies');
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">📚 Lập Phiếu Mượn Sách</h1>
          <p className="text-slate-600">Chọn độc giả và cuốn sách để mượn</p>
        </div>

        {message && (
          <div className="mb-6 p-4 bg-green-100 border-l-4 border-green-600 text-green-800 rounded-lg shadow">
            <div className="font-semibold">{message}</div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-600 text-red-800 rounded-lg shadow">
            <div className="font-semibold">❌ {error}</div>
          </div>
        )}

        <form onSubmit={handleBorrow} className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
          {/* Chọn Độc Giả */}
          <div className="space-y-3">
            <label className="block text-lg font-bold text-slate-900">👤 Chọn Độc Giả</label>
            <input
              type="text"
              placeholder="Tìm kiếm theo ID hoặc tên..."
              value={readerSearch}
              onChange={(e) => setReaderSearch(e.target.value)}
              className="w-full px-4 py-3 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
            />

            {readerSearch && (
              <div className="mt-2 max-h-48 overflow-y-auto border-2 border-slate-200 rounded-lg bg-slate-50">
                {filteredReaders.length > 0 ? (
                  filteredReaders.map((reader) => (
                    <button
                      key={reader.id}
                      type="button"
                      onClick={() => {
                        setSelectedReader(reader);
                        setReaderSearch('');
                      }}
                      className={`w-full text-left px-4 py-3 border-b hover:bg-blue-100 transition ${
                        selectedReader?.id === reader.id ? 'bg-blue-200 font-semibold' : ''
                      }`}
                    >
                      <div className="font-semibold text-slate-900">{reader.full_name}</div>
                      <div className="text-sm text-slate-600">
                        ID: {reader.id} | Lớp: {reader.class_name} | Thẻ hạn: {reader.card_expiry_date}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-slate-500 text-center">Không tìm thấy</div>
                )}
              </div>
            )}

            {selectedReader && (
              <div className="p-4 bg-blue-50 border-2 border-blue-300 rounded-lg">
                <div className="text-sm text-blue-600 font-semibold">✓ Đã chọn</div>
                <div className="text-lg font-bold text-blue-900">{selectedReader.full_name}</div>
                <div className="text-sm text-blue-700">ID: {selectedReader.id} | Lớp: {selectedReader.class_name}</div>
              </div>
            )}
          </div>

          {/* Chọn Sách */}
          <div className="space-y-3">
            <label className="block text-lg font-bold text-slate-900">📖 Chọn Cuốn Sách</label>
            <input
              type="text"
              placeholder="Tìm kiếm theo Barcode hoặc tên sách..."
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              className="w-full px-4 py-3 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition"
            />

            {bookSearch && (
              <div className="mt-2 max-h-48 overflow-y-auto border-2 border-slate-200 rounded-lg bg-slate-50">
                {filteredBooks.length > 0 ? (
                  filteredBooks.map((book) => {
                    const title = bookTitles.find((t) => t.id === book.book_title_id);
                    return (
                      <button
                        key={book.barcode}
                        type="button"
                        onClick={() => {
                          setSelectedBookCopy(book);
                          setBookSearch('');
                        }}
                        className={`w-full text-left px-4 py-3 border-b hover:bg-green-100 transition ${
                          selectedBookCopy?.barcode === book.barcode ? 'bg-green-200 font-semibold' : ''
                        }`}
                      >
                        <div className="font-semibold text-slate-900">{title?.name}</div>
                        <div className="text-sm text-slate-600">
                          Barcode: {book.barcode} | Tác giả: {title?.author}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-4 text-slate-500 text-center">
                    {bookSearch ? 'Không tìm thấy sách có sẵn' : ''}
                  </div>
                )}
              </div>
            )}

            {selectedBookCopy && (
              <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg">
                <div className="text-sm text-green-600 font-semibold">✓ Đã chọn</div>
                <div className="text-lg font-bold text-green-900">
                  {bookTitles.find((t) => t.id === selectedBookCopy.book_title_id)?.name}
                </div>
                <div className="text-sm text-green-700">Barcode: {selectedBookCopy.barcode}</div>
              </div>
            )}
          </div>

          {/* Số Ngày Mượn */}
          <div className="space-y-3">
            <label className="block text-lg font-bold text-slate-900">⏰ Số Ngày Mượn</label>
            <div className="flex items-center gap-4">
              <input
                type="number"
                min="1"
                max="30"
                value={numDays}
                onChange={(e) => setNumDays(Math.max(1, Math.min(30, parseInt(e.target.value) || 1)))}
                className="flex-1 px-4 py-3 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
              />
              <span className="text-slate-600 font-semibold">ngày (tối đa 30 ngày)</span>
            </div>
          </div>

          {/* Nút Gửi */}
          <button
            type="submit"
            disabled={loading || !selectedReader || !selectedBookCopy}
            className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold text-lg rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed transition transform hover:scale-105 active:scale-95 shadow-lg"
          >
            {loading ? '⏳ Đang xử lý...' : '✅ Lập Phiếu Mượn'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Borrow;
