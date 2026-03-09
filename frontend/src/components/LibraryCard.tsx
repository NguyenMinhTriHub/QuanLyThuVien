import { Reader } from '../types';

type Props = {
  reader: Reader;
};

function LibraryCard({ reader }: Props) {
  return (
    <div className="w-[340px] border rounded-xl bg-white shadow print:w-full print:shadow-none print:border-black">
      <div className="bg-slate-900 text-white px-4 py-2 rounded-t-xl flex items-center justify-between">
        <span className="font-semibold text-sm uppercase">
          Thẻ Thư viện
        </span>
        <span className="text-xs">Library Card</span>
      </div>
      <div className="p-4 grid grid-cols-[90px,1fr] gap-4 items-center">
        <div className="aspect-[3/4] border border-dashed border-slate-300 rounded-md flex items-center justify-center text-[10px] text-slate-400">
          Ảnh 3x4
        </div>
        <div className="space-y-1 text-xs">
          <div>
            <span className="font-semibold">Họ tên: </span>
            <span>{reader.full_name}</span>
          </div>
          <div>
            <span className="font-semibold">Lớp: </span>
            <span>{reader.class_name}</span>
          </div>
          <div>
            <span className="font-semibold">Ngày sinh: </span>
            <span>{new Date(reader.date_of_birth).toLocaleDateString('vi-VN')}</span>
          </div>
          <div>
            <span className="font-semibold">Giới tính: </span>
            <span>{reader.gender}</span>
          </div>
          <div className="pt-1 text-[10px] text-slate-500">
            Khi mượn sách, vui lòng xuất trình thẻ này cho thủ thư.
          </div>
        </div>
      </div>
    </div>
  );
}

export default LibraryCard;
