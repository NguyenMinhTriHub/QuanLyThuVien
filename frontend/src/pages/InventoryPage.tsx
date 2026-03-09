import { FormEvent, useEffect, useState } from 'react';
import api from '../api/client';
import { BookCopy, BookTitle, Category } from '../types';

function InventoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [bookTitles, setBookTitles] = useState<BookTitle[]>([]);
  const [copies, setCopies] = useState<BookCopy[]>([]);

  const [categoryForm, setCategoryForm] = useState<{ id: number; name: string; description: string }>({
    id: 0,
    name: '',
    description: ''
  });

  const [bookTitleForm, setBookTitleForm] = useState<{
    id: number;
    name: string;
    publisher: string;
    page_count: number | '';
    size: string;
    author: string;
    quantity: number | '';
    category_id: number | '';
  }>({
    id: 0,
    name: '',
    publisher: '',
    page_count: '',
    size: '',
    author: '',
    quantity: '',
    category_id: ''
  });

  const [copyForm, setCopyForm] = useState<{
    barcode: string;
    book_title_id: number | '';
    status: string;
    import_date: string;
  }>({
    barcode: '',
    book_title_id: '',
    status: 'Sẵn sàng',
    import_date: new Date().toISOString().substring(0, 10)
  });

  const loadAll = async () => {
    const [catRes, titleRes, copyRes] = await Promise.all([
      api.get<Category[]>('/categories'),
      api.get<BookTitle[]>('/book-titles'),
      api.get<BookCopy[]>('/book-copies')
    ]);
    setCategories(catRes.data);
    setBookTitles(titleRes.data);
    setCopies(copyRes.data);
  };

  useEffect(() => {
    loadAll().catch(console.error);
  }, []);

  const handleSubmitCategory = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      name: categoryForm.name,
      description: categoryForm.description
    };
    if (categoryForm.id) {
      await api.put(`/categories/${categoryForm.id}`, payload);
    } else {
      await api.post('/categories', payload);
    }
    setCategoryForm({ id: 0, name: '', description: '' });
    await loadAll();
  };

  const handleDeleteCategory = async (id: number) => {
    if (!window.confirm('Xóa chuyên ngành này?')) return;
    await api.delete(`/categories/${id}`);
    await loadAll();
  };

  const handleSubmitBookTitle = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      name: bookTitleForm.name,
      publisher: bookTitleForm.publisher,
      page_count: Number(bookTitleForm.page_count),
      size: bookTitleForm.size,
      author: bookTitleForm.author,
      quantity: Number(bookTitleForm.quantity),
      category_id: bookTitleForm.category_id || null
    };
    if (bookTitleForm.id) {
      await api.put(`/book-titles/${bookTitleForm.id}`, payload);
    } else {
      await api.post('/book-titles', payload);
    }
    setBookTitleForm({
      id: 0,
      name: '',
      publisher: '',
      page_count: '',
      size: '',
      author: '',
      quantity: '',
      category_id: ''
    });
    await loadAll();
  };

  const handleDeleteBookTitle = async (id: number) => {
    if (!window.confirm('Xóa đầu sách này?')) return;
    await api.delete(`/book-titles/${id}`);
    await loadAll();
  };

  const handleSubmitCopy = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      barcode: copyForm.barcode,
      book_title_id: Number(copyForm.book_title_id),
      status: copyForm.status,
      import_date: copyForm.import_date
    };
    await api.post('/book-copies', payload);
    setCopyForm({
      barcode: '',
      book_title_id: '',
      status: 'Sẵn sàng',
      import_date: new Date().toISOString().substring(0, 10)
    });
    await loadAll();
  };

  const handleDeleteCopy = async (barcode: string) => {
    if (!window.confirm('Xóa bản sao sách này?')) return;
    await api.delete(`/book-copies/${barcode}`);
    await loadAll();
  };

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-semibold">Quản lý kho sách</h2>

      <section className="bg-white rounded-lg shadow p-4">
        <h3 className="font-semibold mb-3">Chuyên ngành</h3>
        <form onSubmit={handleSubmitCategory} className="flex flex-wrap gap-3 mb-4">
          <input
            className="border rounded-md px-3 py-2 text-sm flex-1 min-w-[160px]"
            placeholder="Tên chuyên ngành"
            value={categoryForm.name}
            onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
            required
          />
          <input
            className="border rounded-md px-3 py-2 text-sm flex-[2] min-w-[200px]"
            placeholder="Mô tả"
            value={categoryForm.description}
            onChange={(e) =>
              setCategoryForm({ ...categoryForm, description: e.target.value })
            }
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-sm font-medium text-slate-900"
          >
            {categoryForm.id ? 'Cập nhật' : 'Thêm'}
          </button>
        </form>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left">Mã</th>
                <th className="px-3 py-2 text-left">Tên chuyên ngành</th>
                <th className="px-3 py-2 text-left">Mô tả</th>
                <th className="px-3 py-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="px-3 py-2">{c.id}</td>
                  <td className="px-3 py-2">{c.name}</td>
                  <td className="px-3 py-2">{c.description}</td>
                  <td className="px-3 py-2 text-right space-x-2">
                    <button
                      className="text-emerald-600 hover:underline"
                      onClick={() =>
                        setCategoryForm({
                          id: c.id,
                          name: c.name,
                          description: c.description ?? ''
                        })
                      }
                    >
                      Sửa
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => handleDeleteCategory(c.id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              {!categories.length && (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                    Chưa có chuyên ngành.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white rounded-lg shadow p-4">
        <h3 className="font-semibold mb-3">Đầu sách</h3>
        <form onSubmit={handleSubmitBookTitle} className="grid md:grid-cols-3 gap-3 mb-4">
          <input
            className="border rounded-md px-3 py-2 text-sm"
            placeholder="Tên sách"
            value={bookTitleForm.name}
            onChange={(e) => setBookTitleForm({ ...bookTitleForm, name: e.target.value })}
            required
          />
          <input
            className="border rounded-md px-3 py-2 text-sm"
            placeholder="Nhà xuất bản"
            value={bookTitleForm.publisher}
            onChange={(e) =>
              setBookTitleForm({ ...bookTitleForm, publisher: e.target.value })
            }
            required
          />
          <input
            type="number"
            className="border rounded-md px-3 py-2 text-sm"
            placeholder="Số trang"
            value={bookTitleForm.page_count}
            onChange={(e) =>
              setBookTitleForm({
                ...bookTitleForm,
                page_count: e.target.value ? Number(e.target.value) : ''
              })
            }
            required
          />
          <input
            className="border rounded-md px-3 py-2 text-sm"
            placeholder="Kích thước"
            value={bookTitleForm.size}
            onChange={(e) => setBookTitleForm({ ...bookTitleForm, size: e.target.value })}
            required
          />
          <input
            className="border rounded-md px-3 py-2 text-sm"
            placeholder="Tác giả"
            value={bookTitleForm.author}
            onChange={(e) =>
              setBookTitleForm({ ...bookTitleForm, author: e.target.value })
            }
            required
          />
          <input
            type="number"
            className="border rounded-md px-3 py-2 text-sm"
            placeholder="Số lượng"
            value={bookTitleForm.quantity}
            onChange={(e) =>
              setBookTitleForm({
                ...bookTitleForm,
                quantity: e.target.value ? Number(e.target.value) : ''
              })
            }
            required
          />
          <select
            className="border rounded-md px-3 py-2 text-sm md:col-span-2"
            value={bookTitleForm.category_id}
            onChange={(e) =>
              setBookTitleForm({
                ...bookTitleForm,
                category_id: e.target.value ? Number(e.target.value) : ''
              })
            }
          >
            <option value="">-- Chọn chuyên ngành (tuỳ chọn) --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-sm font-medium text-slate-900"
          >
            {bookTitleForm.id ? 'Cập nhật' : 'Thêm'}
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left">Mã</th>
                <th className="px-3 py-2 text-left">Tên sách</th>
                <th className="px-3 py-2 text-left">Tác giả</th>
                <th className="px-3 py-2 text-left">NXB</th>
                <th className="px-3 py-2 text-left">SL</th>
                <th className="px-3 py-2 text-left">Chuyên ngành</th>
                <th className="px-3 py-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {bookTitles.map((b) => (
                <tr key={b.id} className="border-t">
                  <td className="px-3 py-2">{b.id}</td>
                  <td className="px-3 py-2">{b.name}</td>
                  <td className="px-3 py-2">{b.author}</td>
                  <td className="px-3 py-2">{b.publisher}</td>
                  <td className="px-3 py-2">{b.quantity}</td>
                  <td className="px-3 py-2">
                    {categories.find((c) => c.id === b.category_id)?.name ?? '-'}
                  </td>
                  <td className="px-3 py-2 text-right space-x-2">
                    <button
                      className="text-emerald-600 hover:underline"
                      onClick={() =>
                        setBookTitleForm({
                          id: b.id,
                          name: b.name,
                          publisher: b.publisher,
                          page_count: b.page_count,
                          size: b.size,
                          author: b.author,
                          quantity: b.quantity,
                          category_id: b.category_id ?? ''
                        })
                      }
                    >
                      Sửa
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => handleDeleteBookTitle(b.id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              {!bookTitles.length && (
                <tr>
                  <td colSpan={7} className="px-3 py-4 text-center text-slate-500">
                    Chưa có đầu sách.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white rounded-lg shadow p-4">
        <h3 className="font-semibold mb-3">Bản sao sách (Barcode)</h3>
        <form onSubmit={handleSubmitCopy} className="grid md:grid-cols-4 gap-3 mb-4">
          <input
            className="border rounded-md px-3 py-2 text-sm"
            placeholder="Mã Barcode"
            value={copyForm.barcode}
            onChange={(e) => setCopyForm({ ...copyForm, barcode: e.target.value })}
            required
          />
          <select
            className="border rounded-md px-3 py-2 text-sm"
            value={copyForm.book_title_id}
            onChange={(e) =>
              setCopyForm({
                ...copyForm,
                book_title_id: e.target.value ? Number(e.target.value) : ''
              })
            }
            required
          >
            <option value="">-- Chọn đầu sách --</option>
            {bookTitles.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <select
            className="border rounded-md px-3 py-2 text-sm"
            value={copyForm.status}
            onChange={(e) => setCopyForm({ ...copyForm, status: e.target.value })}
          >
            <option>Sẵn sàng</option>
            <option>Đang mượn</option>
            <option>Hỏng</option>
          </select>
          <input
            type="date"
            className="border rounded-md px-3 py-2 text-sm"
            value={copyForm.import_date}
            onChange={(e) => setCopyForm({ ...copyForm, import_date: e.target.value })}
            required
          />
          <button
            type="submit"
            className="md:col-span-4 px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-sm font-medium text-slate-900"
          >
            Thêm bản sao
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left">Barcode</th>
                <th className="px-3 py-2 text-left">Đầu sách</th>
                <th className="px-3 py-2 text-left">Tình trạng</th>
                <th className="px-3 py-2 text-left">Ngày nhập</th>
                <th className="px-3 py-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {copies.map((c) => (
                <tr key={c.barcode} className="border-t">
                  <td className="px-3 py-2">{c.barcode}</td>
                  <td className="px-3 py-2">
                    {bookTitles.find((b) => b.id === c.book_title_id)?.name ?? '-'}
                  </td>
                  <td className="px-3 py-2">{c.status}</td>
                  <td className="px-3 py-2">
                    {new Date(c.import_date).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => handleDeleteCopy(c.barcode)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              {!copies.length && (
                <tr>
                  <td colSpan={5} className="px-3 py-4 text-center text-slate-500">
                    Chưa có bản sao sách.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default InventoryPage;
