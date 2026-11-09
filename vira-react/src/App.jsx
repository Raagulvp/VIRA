import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import CustomerApp from './CustomerApp'
import AdminDashboard from './admin/AdminDashboard'
import AdminOrders from './admin/AdminOrders'
import AdminLogin from './admin/AdminLogin'
import CartPage from './CartPage'
import ContactMessage from './ContactMessage'

function App() {
  const [token, setToken] = useState(
    () => sessionStorage.getItem('viraAdminToken') || ''
  )

  function handleLogin(newToken) {
    sessionStorage.setItem('viraAdminToken', newToken)
    setToken(newToken)
  }

  function handleLogout() {
    sessionStorage.removeItem('viraAdminToken')
    setToken('')
  }

  return (
    <Routes>
      <Route path="/" element={<CustomerApp />} />
      <Route path="/cart" element={<CustomerApp />} />
      <Route path="/checkout" element={<CustomerApp />} />
      <Route path="/login" element={<CustomerApp />} />
      <Route
        path="/admin/login"
        element={token ? <Navigate to="/admin" replace /> : <AdminLogin onLogin={handleLogin} />}
      />
      <Route
        path="/admin"
        element={token ? <AdminDashboard onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />}
      />
      <Route
        path="/admin/orders"
        element={token ? <AdminOrders onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App