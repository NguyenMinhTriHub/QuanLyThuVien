import { FormEvent, useEffect, useState } from 'react';
import api from '../api/client';
import { Reader } from '../types';
import LibraryCard from '../components/LibraryCard';

function ReadersPage() {
  const [readers, setReaders] = useState<Reader[]>([]);
  const [selected, setSelected] = useState<Reader | null>(null);
  const [form, setForm] = useState({
    id: 0,
    full_name: '',
    class_name: '',
    date_of_birth: '',
    gender: 'Nam',
    card_expiry_date: ''
  });

  const fetchReaders = async () => {
    const res = await api.get<Reader[]>('/readers/');
    setReaders(res.data);
  };

  useEffect(() => {
    fetchReaders().catch(console.error);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    // Tính toán card_expiry_date = ngày hôm nay + 365 ngày
    const today = new Date();
    const expiryDate = new Date(today);
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
    const expiryDateStr = expiryDate.toISOString().split('T')[0]; // Format: YYYY-MM-DD
    
    const payload = {
      full_name: form.full_name,
      class_name: form.class_name,
      date_of_birth: form.date_of_birth,
      gender: form.gender,
      card_expiry_date: expiryDateStr
    };
    
    try {
      if (form.id) {
        await api.put(`/readers/${form.id}/`, payload);
      } else {
        await api.post('/readers/', payload);
      }
      setForm({
        id: 0,
        full_name: '',
        class_name: '',
        date_of_birth: '',
        gender: 'Nam',
        card_expiry_date: ''
      });
      await fetchReaders();
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Lỗi khi lưu dữ liệu';
      alert(`❌ ${errorMsg}`);
    }
  };

  const handleEdit = (r: Reader) => {
    setForm({
      id: r.id,
      full_name: r.full_name,
      class_name: r.class_name,
      date_of_birth: r.date_of_birth.substring(0, 10),
      gender: r.gender,
      card_expiry_date: r.card_expiry_date?.substring(0, 10) || ''
    });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Xóa độc giả này?')) return;
    await api.delete(`/readers/${id}/`);
    if (selected?.id === id) setSelected(null);
    await fetchReaders();
  };

  const handlePrintCard = (r: Reader) => {
    setSelected(r);
    setTimeout(() => {
      window.print();
    }, 200);
  };

  return (
    <div className="grid lg:grid-cols-[2fr,1.2fr] gap-8">
      <div>
        <h2 className="text-xl font-semibold mb-4">Quản lý thẻ độc giả</h2>
        <form onSubmit={handleSubmit} className="mb-6 grid grid-cols-2 gap-4 bg-white p-4 rounded-lg shadow">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Họ tên</label>
            <input
              className="w-full border rounded-md px-3 py-2 text-sm"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Lớp</label>
            <input
              className="w-full border rounded-md px-3 py-2 text-sm"
              value={form.class_name}
              onChange={(e) => setForm({ ...form, class_name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Ngày sinh</label>
            <input
              type="date"
              className="w-full border rounded-md px-3 py-2 text-sm"
              value={form.date_of_birth}
              onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Giới tính</label>
            <select
              className="w-full border rounded-md px-3 py-2 text-sm"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option>Nam</option>
              <option>Nữ</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Hạn thẻ (tự động +1 năm)</label>
            <input
              type="date"
              className="w-full border rounded-md px-3 py-2 text-sm bg-slate-50 cursor-not-allowed"
              value={form.card_expiry_date}
              disabled
            />
          </div>
          <div className="flex items-end justify-end col-span-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-sm font-medium text-slate-900"
            >
              {form.id ? 'Cập nhật' : 'Thêm mới'}
            </button>
          </div>
        </form>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left">Mã</th>
                <th className="px-3 py-2 text-left">Họ tên</th>
                <th className="px-3 py-2 text-left">Lớp</th>
                <th className="px-3 py-2 text-left">Giới tính</th>
                <th className="px-3 py-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {readers.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="px-3 py-2">{r.id}</td>
                  <td className="px-3 py-2">{r.full_name}</td>
                  <td className="px-3 py-2">{r.class_name}</td>
                  <td className="px-3 py-2">{r.gender}</td>
                  <td className="px-3 py-2 text-right space-x-2">
                    <button
                      className="text-emerald-600 hover:underline"
                      onClick={() => handleEdit(r)}
                    >
                      Sửa
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => handleDelete(r.id)}
                    >
                      Xóa
                    </button>
                    <button
                      className="text-slate-700 hover:underline"
                      onClick={() => handlePrintCard(r)}
                    >
                      In thẻ
                    </button>
                  </td>
                </tr>
              ))}
              {!readers.length && (
                <tr>
                  <td colSpan={5} className="px-3 py-4 text-center text-slate-500">
                    Chưa có độc giả nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="print:block">
        <h2 className="text-xl font-semibold mb-4 print:hidden">Xem trước thẻ thư viện</h2>
        {selected ? (
          <LibraryCard reader={selected} />
        ) : (
          <p className="text-sm text-slate-500">
            Chọn độc giả và nhấn &quot;In thẻ&quot; để xem trước và in thẻ thư viện.
          </p>
        )}
      </div>
    </div>
  );
}

export default ReadersPage;
