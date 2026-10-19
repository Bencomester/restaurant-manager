import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/customer/HomePage';
import { AdminPage } from './pages/admin/AdminPage';
import { AdminNavbar } from './components/admin/AdminNavbar';

function App() {
  return (
      <BrowserRouter>
        {/* A fejléc, ami az oldal tetején lesz */}
        <AdminNavbar />

        {/* Az útvonalak, amik a címsor szerint váltják a tartalmat */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </BrowserRouter>
  );
}

export default App;