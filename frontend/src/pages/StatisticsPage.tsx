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
  author: string;
}

function StatisticsPage() {
  const [allBorrows, setAllBorrows] = useState<BorrowRecord[]>([]);
  const [readers, setReaders] = useState<Reader[]>([]);
  const [bookCopies, setBookCopies] = useState<BookCopy[]>([]);
  const [bookTitles, setBookTitles] = useState<BookTitle[]>([]);

  const [loading, setLoading] = useState(false);

  // Fetch dữ liệu
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const borrowsRes = await api.get<BorrowRecord[]>('/borrows/borrowed-books/');
      const readersRes = await api.get<Reader[]>('/readers/');
const copiesRes = await api.get<BookCopy[]>('/book-copies/');
        const titlesRes = await api.get<BookTitle[]>('/book-titles/');

      setAllBorrows(borrowsRes.data);
      setReaders(readersRes.data);
      setBookCopies(copiesRes.data);
      setBookTitles(titlesRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Lọc sách đang bị nợ (chưa trả)
  const borrowedBooks = allBorrows.filter((b) => !b.is_returned);

  // Lọc phiếu quá hạn (chưa trả & due_date < hôm nay)
  const overdueRecords = borrowedBooks.filter((b) => {
    return new Date(b.due_date) < new Date();
  });

  // Nhóm phiếu quá hạn theo độc giả
  const overdueByReader: { [key: number]: BorrowRecord[] } = {};
  overdueRecords.forEach((record) => {
    if (!overdueByReader[record.reader_id]) {
      overdueByReader[record.reader_id] = [];
    }
    overdueByReader[record.reader_id].push(record);
  });

  const getReaderName = (readerId: number) => {
    return readers.find((r) => r.id === readerId)?.full_name || `Độc giả #${readerId}`;
  };

  const getReaderClass = (readerId: number) => {
    return readers.find((r) => r.id === readerId)?.class_name || '-';
  };

  const getBookTitle = (barcode: string) => {
    const copy = bookCopies.find((c) => c.barcode === barcode);
    const title = bookTitles.find((t) => t.id === copy?.book_title_id);
    return title?.name || `Sách #${barcode}`;
  };

  const getDaysOverdue = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    return Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">📊 Thống Kê Mượn Sách</h1>

        {loading ? (
          <div className="text-center text-slate-500 py-8">Đang tải dữ liệu...</div>
        ) : (
          <div className="space-y-8">
            {/* Tổng quan */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-4xl font-bold text-blue-600 mb-2">{borrowedBooks.length}</div>
                <div className="text-slate-600 font-semibold">📚 Sách Đang Mượn</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-4xl font-bold text-red-600 mb-2">{overdueRecords.length}</div>
                <div className="text-slate-600 font-semibold">⚠️ Phiếu Quá Hạn</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-4xl font-bold text-green-600 mb-2">
                  {overdueRecords
                    .reduce((sum, b) => sum + b.fine_amount, 0)
                    .toLocaleString()}
                </div>
                <div className="text-slate-600 font-semibold">💰 Tổng Tiền Phạt (VND)</div>
              </div>
            </div>

            {/* Danh sách sách đang bị nợ */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="bg-blue-600 text-white px-6 py-4 font-bold">
                📚 Danh Sách Sách Đang Bị Nợ ({borrowedBooks.length})
              </div>
              {borrowedBooks.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-200 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left font-semibold text-slate-900">ID</th>
                        <th className="px-6 py-3 text-left font-semibold text-slate-900">Tên Sách</th>
                        <th className="px-6 py-3 text-left font-semibold text-slate-900">Độc Giả</th>
                        <th className="px-6 py-3 text-left font-semibold text-slate-900">Ngày Mượn</th>
                        <th className="px-6 py-3 text-left font-semibold text-slate-900">Hạn Trả</th>
                        <th className="px-6 py-3 text-left font-semibold text-slate-900">Trạng Thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {borrowedBooks.map((record) => (
                        <tr key={record.id} className="border-b hover:bg-slate-50">
                          <td className="px-6 py-4 text-slate-900 font-semibold">#{record.id}</td>
                          <td className="px-6 py-4 text-slate-900">{getBookTitle(record.book_copy_barcode)}</td>
                          <td className="px-6 py-4 text-slate-900">{getReaderName(record.reader_id)}</td>
                          <td className="px-6 py-4 text-slate-600">{record.borrow_date}</td>
                          <td className="px-6 py-4 text-slate-600">{record.due_date}</td>
                          <td className={`px-6 py-4 font-semibold ${new Date(record.due_date) < new Date() ? 'text-red-600' : 'text-green-600'}`}>
                            {new Date(record.due_date) < new Date() ? (
                              <span>🔴 Quá hạn {getDaysOverdue(record.due_date)} ngày</span>
                            ) : (
                              <span>✅ Còn hạn</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500">Không có sách nào đang bị nợ!</div>
              )}
            </div>

            {/* Danh sách sinh viên nợ quá hạn */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="bg-red-600 text-white px-6 py-4 font-bold">
                ⚠️ Danh Sách Độc Giả Nợ Quá Hạn ({Object.keys(overdueByReader).length})
              </div>
              {Object.keys(overdueByReader).length > 0 ? (
                <div className="divide-y">
                  {Object.entries(overdueByReader).map(([readerId, records]) => {
                    const totalFine = records.reduce((sum, r) => sum + r.fine_amount, 0);
                    return (
                      <div key={readerId} className="p-6 hover:bg-slate-50">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <div className="text-sm text-slate-600">Độc Giả</div>
                            <div className="text-lg font-bold text-slate-900">
                              {getReaderName(parseInt(readerId))}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-slate-600">Lớp</div>
                            <div className="text-lg font-bold text-slate-900">
                              {getReaderClass(parseInt(readerId))}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-slate-600">Số Sách Quá Hạn</div>
                            <div className="text-lg font-bold text-red-600">{records.length}</div>
                          </div>
                          <div>
                            <div className="text-sm text-slate-600">Tổng Tiền Phạt</div>
                            <div className="text-lg font-bold text-red-600">{totalFine.toLocaleString()} VND</div>
                          </div>
                        </div>

                        <div className="bg-slate-50 rounded p-4">
                          <div className="font-semibold text-slate-900 mb-2">Chi tiết sách quá hạn:</div>
                          <div className="space-y-2">
                            {records.map((record) => (
                              <div key={record.id} className="text-sm text-slate-600">
                                📖 <span className="font-semibold">{getBookTitle(record.book_copy_barcode)}</span>
                                {' '} - Quá hạn {getDaysOverdue(record.due_date)} ngày
                                {record.fine_amount > 0 && (
                                  <span className="text-red-600 font-semibold ml-2">
                                    ({record.fine_amount.toLocaleString()} VND)
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500">✅ Không có độc giả nào nợ quá hạn!</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default StatisticsPage;
