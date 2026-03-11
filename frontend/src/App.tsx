import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ReadersPage from './pages/ReadersPage';
import InventoryPage from './pages/InventoryPage';
import Borrow from './pages/Borrow';
import Return from './pages/Return';
import StatisticsPage from './pages/StatisticsPage';
import Layout from './components/Layout';

function App() {
  const token = localStorage.getItem('access_token');

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={token ? <Layout /> : <Navigate to="/login" replace />}
      >
        <Route index element={<Navigate to="readers" replace />} />
        <Route path="readers" element={<ReadersPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="borrow" element={<Borrow />} />
        <Route path="return" element={<Return />} />
        <Route path="statistics" element={<StatisticsPage />} />
      </Route>
    </Routes>
  );
}

export default App;
