import { useState } from 'react'
import { TOKEN_KEY } from './constants'
import Login from './components/Auth/Login.jsx'
import SignUp from './components/Auth/SignUp.jsx'
import Dashboard from './pages/Dashboard.jsx'
import MainLayout from './components/Layout/MainLayout.jsx'
import Transactions from './pages/Transacciones.jsx'
import './App.css'
import { Navigate, Routes, Route } from 'react-router-dom'

const RutaProtegida = ({ token, children }) => {
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
function App() {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY)) || null;

  // Función para guardar token y pasarsela al login
  const handleLogin = (newToken) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
  }

  // Función para cerrar sesión y pasarsela al dashboard
  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }

  return (
    <Routes>
      <Route path="/login" element={!token ? <Login onLogin={handleLogin} /> : <Navigate to="/" replace />} />
      <Route path="/signup" element={!token ? <SignUp setToken={handleLogin} /> : <Navigate to="/" replace />} />

      <Route element={<RutaProtegida token={token}><MainLayout token={token} logout={handleLogout} /></RutaProtegida>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transacciones" element={<Transactions />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
