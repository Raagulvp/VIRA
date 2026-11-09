
import { useEffect, useState } from 'react'
import './Admin.css'

const API = 'https://vira-38j4.onrender.com/api/orders'

function adminHeaders() {
  return {
    Authorization: `Bearer ${sessionStorage.getItem('viraAdminToken')}`,
    'Content-Type': 'application/json',
  }
}

function AdminOrders({ onLogout }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchOrders() {
    try {
      setError('')
      const response = await fetch(API, {
        headers: adminHeaders(),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.message || `Request failed: ${response.status}`)
      }

      const data = await response.json()
      setOrders(data)
    } catch (err) {
      setError(err.message || 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  async function updateStatus(id, status) {
    try {
      const response = await fetch(`${API}/${id}/status`, {
        method: 'PATCH',
        headers: adminHeaders(),
        body: JSON.stringify({ status }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Status update failed')
      }

      setOrders(current =>
        current.map(order => order._id === id ? data : order)
      )
    } catch (err) {
      alert(err.message || 'Could not update status')
    }
  }

  async function deleteOrder(order) {
    const confirmed = window.confirm(
      `Are you sure you want to delete Order #${order._id}?`
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API}/${order._id}`, {
        method: 'DELETE',
        headers: adminHeaders(),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete order')
      }

      setOrders(current =>
        current.filter(item => item._id !== order._id)
      )
    } catch (err) {
      alert(err.message || 'Order deletion failed')
    }
  }

  if (loading) return <p>Loading orders...</p>

  return (
    <main className="admin-container">
      <div className="admin-header">
        <h1>Orders Management</h1>
        <div>
          <button onClick={fetchOrders}>Refresh Orders</button>
          <button onClick={onLogout}>Logout</button>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}

      {!error && orders.length === 0 && (
        <p>No orders found yet.</p>
      )}

      <div className="orders-list">
        {orders.map(order => (
          <article className="order-card" key={order._id}>
            <h3>Order #{order._id}</h3>

            <p>
              <strong>Date:</strong>{' '}
              {order.createdAt
                ? new Date(order.createdAt).toLocaleString()
                : 'N/A'}
            </p>

            <h4>Customer Details</h4>
            <p>Name: {order.customer?.name}</p>
            <p>Email: {order.customer?.email}</p>
            <p>Phone: {order.customer?.phone}</p>
            <p>Address: {order.customer?.address}</p>

            <h4>Products</h4>
            <ul>
              {order.items?.map((item, index) => (
                <li key={item._id || index}>
                  {item.name} — ₹{item.price} × {item.quantity}
                </li>
              ))}
            </ul>

            <p className="order-total">
              Total: ₹{Number(order.total || 0).toLocaleString('en-IN')}
            </p>

            <label className="status-field">
              Order Status
              <select
                value={order.status || 'Placed'}
                onChange={event =>
                  updateStatus(order._id, event.target.value)
                }
              >
                <option value="Placed">Placed</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </label>

            {['Delivered', 'Cancelled'].includes(order.status) && (
              <button
                type="button"
                className="delete-order-btn"
                onClick={() => deleteOrder(order)}
              >
                Delete Order
              </button>
            )}
          </article>
        ))}
      </div>
    </main>
  )
}

export default AdminOrders
