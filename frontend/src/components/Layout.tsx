import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

function Layout() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      navigate('/login');
    }
  }, [location.pathname, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between shadow">
        <h1 className="font-semibold tracking-wide">Hệ thống Quản lý Thư viện</h1>
        <nav className="flex items-center gap-4 text-sm">
          <Link
            to="/readers"
            className={`hover:text-emerald-300 ${
              location.pathname.startsWith('/readers') ? 'text-emerald-300' : ''
            }`}
          >
            Quản lý thẻ
          </Link>
          <Link
            to="/inventory"
            className={`hover:text-emerald-300 ${
              location.pathname.startsWith('/inventory') ? 'text-emerald-300' : ''
            }`}
          >
            Quản lý kho
          </Link>
          <Link
            to="/borrow"
            className={`hover:text-emerald-300 ${
              location.pathname === '/borrow' ? 'text-emerald-300' : ''
            }`}
          >
            Mượn Sách
          </Link>
          <Link
            to="/return"
            className={`hover:text-emerald-300 ${
              location.pathname === '/return' ? 'text-emerald-300' : ''
            }`}
          >
            Trả Sách
          </Link>
          <Link
            to="/statistics"
            className={`hover:text-emerald-300 ${
              location.pathname.startsWith('/statistics') ? 'text-emerald-300' : ''
            }`}
          >
            Thống kê
          </Link>
          <button
            onClick={handleLogout}
            className="ml-4 px-3 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-medium"
          >
            Đăng xuất
          </button>
        </nav>
      </header>
      <main className="flex-1 max-w-full w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
