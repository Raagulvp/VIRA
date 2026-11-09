import { useEffect, useState, useRef } from 'react'
import './Admin.css'

const emptyProduct = {
  name: '',
  category: 'Fashion',
  price: '',
  description: '',
  shortDescription: '',
  image: '',
  images: [],
  sizes: [],
  colors: [],
}

const API = 'https://vira-38j4.onrender.com/api/products'


function adminHeaders() {
  return {
    Authorization: `Bearer ${sessionStorage.getItem('viraAdminToken')}`,
    'Content-Type': 'application/json',
  }
}

function AdminDashboard({ onLogout }) {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyProduct)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [loginHistory, setLoginHistory] = useState([])
  const [loginHistoryLoading, setLoginHistoryLoading] = useState(true)
  const [contactMessages, setContactMessages] = useState([])
  const [messagesLoading, setMessagesLoading] = useState(true)
  const [expandedCategory, setExpandedCategory] = useState(null)
  const formRef = useRef(null)

  useEffect(() => {
    if (showForm && formRef.current) {
      formRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }, [showForm, editingId])


    const [reviews, setReviews] = useState([])

  async function loadReviews() {
    try {
      const response = await fetch('https://vira-38j4.onrender.com/api/admin/reviews', {
        headers: adminHeaders(),
      })

      if (!response.ok) throw new Error('Could not load reviews')

      const data = await response.json()
      setReviews(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Reviews error:', error.message)
    }
  }

  useEffect(() => {
    loadReviews()
  }, [])

  async function handleDeleteReview(review) {
    if (!window.confirm('Delete this customer review?')) return

    try {
      const response = await fetch(
        `https://vira-38j4.onrender.com/api/admin/reviews/${review._id}`,
        {
          method: 'DELETE',
          headers: adminHeaders(),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete review')
      }

      setReviews(current =>
        current.filter(item => item._id !== review._id)
      )
    } catch (error) {
      alert(error.message)
    }
  }


  async function loadProducts() {
    try {
      const response = await fetch(API)
      if (!response.ok) throw new Error('Could not load products')

      const data = await response.json()
      const list = Array.isArray(data) ? data : data.products || []

      setProducts(
        list.map(product => ({
          ...product,
          id: product._id || product.id,
        }))
      )
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  async function loadOrders() {
    try {
      const response = await fetch('https://vira-38j4.onrender.com/api/orders', {
        headers: adminHeaders(),
      })

      if (!response.ok) throw new Error('Could not load orders')

      const data = await response.json()
      setOrders(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error(error.message)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])



  async function loadCustomers() {
      try {
          const response = await fetch(
              'https://vira-38j4.onrender.com/api/admin/customers',
              {
                  headers: adminHeaders(),
              }
          )

          console.log('CUSTOMERS API STATUS:', response.status)

          const data = await response.json()

          console.log('CUSTOMERS API DATA:', data)

          if (!response.ok) {
              throw new Error(data.message || 'Could not load customers')
          }

          setCustomers(Array.isArray(data) ? data : [])
      } catch (error) {
          console.error('CUSTOMERS ERROR:', error)
          setMessage(error.message)
      }
  }


  useEffect(() => {
    loadCustomers()
  }, [])


  async function handleDeleteCustomer(customerId, customerName) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customerName}?`
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `https://vira-38j4.onrender.com/api/admin/customers/${customerId}`,
        {
          method: 'DELETE',
          headers: adminHeaders(),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete customer')
      }

      setMessage('Customer deleted successfully')

      await loadCustomers()
      await loadLoginHistory()
    } catch (error) {
      console.error('DELETE CUSTOMER ERROR:', error)
      setMessage(error.message)
    }
  }


  async function loadLoginHistory() {
    try {
      const response = await fetch(
        'https://vira-38j4.onrender.com/api/admin/customer-login-history',
        {
          headers: adminHeaders(),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load login history')
      }

      setLoginHistory(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('LOGIN HISTORY ERROR:', error)
      setMessage(error.message)
    } finally {
      setLoginHistoryLoading(false)
    }
  }

  useEffect(() => {
    loadLoginHistory()
  }, [])


  async function loadContactMessages() {
    try {
      const response = await fetch(
        'https://vira-38j4.onrender.com/api/admin/contact-messages',
        {
          headers: adminHeaders(),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load messages')
      }

      setContactMessages(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('MESSAGES ERROR:', error)
      setMessage(error.message)
    } finally {
      setMessagesLoading(false)
    }
  }

  useEffect(() => {
    loadContactMessages()
  }, [])


  function startAdd() {
    setEditingId(null)
    setForm(emptyProduct)
    setMessage('')
    setShowForm(true)
  }

  function startEdit(product) {
    setEditingId(product.id)
    setForm({
      name: product.name || '',
      category: product.category || 'Fashion',
      price: String(product.price ?? ''),
      description: product.description || '',
      shortDescription: product.shortDescription || '',
      image: product.image || '',
      images: Array.isArray(product.images)
        ? product.images
        : [],
      sizes: product.sizes || [],
      colors: product.colors || [],
    })
    setMessage('')
    setShowForm(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const isEditing = Boolean(editingId)

      const response = await fetch(
        isEditing ? `${API}/${editingId}` : API,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: adminHeaders(),
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
          }),
        }
      )

      console.log('SAVE RESPONSE STATUS:', response.status)
      console.log('SAVE RESPONSE URL:', response.url)

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not save product')
      }

      setMessage(isEditing ? 'Product updated!' : 'Product added!')
      setShowForm(false)
      setEditingId(null)
      setForm(emptyProduct)
      await loadProducts()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return

    try {
      const response = await fetch(`${API}/${product.id}`, {
        method: 'DELETE',
        headers: adminHeaders(),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete product')
      }

      setProducts(current =>
        current.filter(item => item.id !== product.id)
      )
      setMessage('Product deleted successfully!')
    } catch (error) {
      setMessage(error.message)
    }
  }

  
  async function updateMessageStatus(id, status) {
    try {
      const response = await fetch(
        `https://vira-38j4.onrender.com/api/admin/contact-messages/${id}/status`,
        {
          method: 'PATCH',
          headers: adminHeaders(),
          body: JSON.stringify({ status }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not update status')
      }

      setContactMessages(current =>
        current.map(item => item._id === id ? data : item)
      )

      setMessage('Message status updated!')
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function deleteContactMessage(id) {
    if (!window.confirm('Are you sure you want to delete this message?')) {
      return
    }

    try {
      const response = await fetch(
        `https://vira-38j4.onrender.com/api/admin/contact-messages/${id}`,
        {
          method: 'DELETE',
          headers: adminHeaders(),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete message')
      }

      setContactMessages(current =>
        current.filter(item => item._id !== id)
      )

      setMessage('Message deleted successfully!')
    } catch (error) {
      setMessage(error.message)
    }
  }


  function updateField(event) {  
      const { name, value } = event.target;

      setForm((prev) => ({
        ...prev,
        [name]: ["images", "sizes", "colors"].includes(name)
          ? value.split(/[,\n]/).map((item) => item.trim()).filter(Boolean)
          : value,
      }));

  }

  return (
    <main className="admin-dashboard">
      <header className="admin-header">
        <div>
          <p>VIRA STORE MANAGEMENT</p>
          <h1>Product Management</h1>
          <button onClick={onLogout}>Logout</button>
          <span>Manage your store inventory</span>
        </div>

        <button type="button" onClick={startAdd}>
          + Add Product
        </button>
      </header>

      <section className="admin-stat">
        <span>Total Products</span>
        <h2>{products.length}</h2>
      </section>

      
  <section className="admin-products">
    <h2>Registered Customers</h2>

    {customers.length === 0 ? (
        <p>No registered customers yet.</p>
    ) : (
        <div style={{ overflowX: 'auto' }}>
            <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                marginTop: '15px',
                background: '#fff',
            }}>
                <thead>
                    <tr style={{ background: '#f1f1f1' }}>
                        <th style={customerCell}>Name</th>
                        <th style={customerCell}>Email</th>
                        <th style={customerCell}>Phone</th>
                        <th style={customerCell}>Registered Date</th>
                    </tr>
                </thead>

                <tbody>
                    {customers.map(customer => (
                        <tr key={customer._id}>
                            <td style={customerCell}>
                                {customer.name}
                            </td>

                            <td style={customerCell}>
                                {customer.email}
                            </td>

                            <td style={customerCell}>
                                {customer.phone || 'Not provided'}
                            </td>

                            <td style={customerCell}>
                                {customer.createdAt
                                    ? new Date(customer.createdAt).toLocaleDateString('en-IN')
                                    : '-'}
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteCustomer(customer._id, customer.name)
                                }
                              >
                                Delete
                              </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )}
  </section>


  <section className="admin-products login-activity-section">
    <h2>Customer Login Activity</h2>

    <p>Total Login Sessions: {loginHistory.length}</p>

    {loginHistoryLoading ? (
      <p>Loading login activity...</p>
    ) : loginHistory.length === 0 ? (
      <p>No customer login activity recorded yet.</p>
    ) : (
      <>
        <h3>Customer Login Summary</h3>

        <div className="login-history-table-wrapper">
          <table className="login-history-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Total Logins</th>
                <th>Latest Login</th>
              </tr>
            </thead>

            <tbody>
              {Object.values(
                loginHistory.reduce((groups, item) => {
                  const customerId = item.customer?._id

                  if (!customerId) return groups

                  if (!groups[customerId]) {
                    groups[customerId] = {
                      name: item.customer.name,
                      email: item.customer.email,
                      count: 0,
                      latestLogin: item.loginAt,
                    }
                  }

                  groups[customerId].count += 1

                  if (
                    new Date(item.loginAt) >
                    new Date(groups[customerId].latestLogin)
                  ) {
                    groups[customerId].latestLogin = item.loginAt
                  }

                  return groups
                }, {})
              )
                .sort(
                  (a, b) =>
                    new Date(b.latestLogin) - new Date(a.latestLogin)
                )
                .map((customer, index) => (
                  <tr key={`${customer.email}-${index}`}>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.count}</td>
                    <td>
                      {new Date(customer.latestLogin).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <h3>Individual Login History</h3>

        <div className="login-history-table-wrapper">
          <table className="login-history-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Login Date & Time</th>
              </tr>
            </thead>

            <tbody>
              {loginHistory.map(item => (
                <tr key={item._id}>
                  <td>
                    {item.customer?.name || 'Customer unavailable'}
                  </td>
                  <td>{item.email}</td>
                  <td>
                    {new Date(item.loginAt).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    )}
  </section>


  <section className="admin-products">
    <h2>Customer Messages</h2>

    <p>
      Total Messages: {contactMessages.length}
      {' | '}
      New: {contactMessages.filter(m => m.status === 'New').length}
    </p>

    {messagesLoading ? (
      <p>Loading messages...</p>
    ) : contactMessages.length === 0 ? (
      <p>No customer messages yet.</p>
    ) : (
      <div style={{ display: 'grid', gap: '18px', marginTop: '20px' }}>
        {contactMessages.map(item => (
          <article
            key={item._id}
            style={{
              background: '#fff',
              border: '1px solid #ddd',
              borderRadius: '10px',
              padding: '20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
            }}>
              <h3 style={{ margin: 0 }}>{item.name}</h3>

              <span style={{
                padding: '6px 12px',
                borderRadius: '20px',
                background:
                  item.status === 'New' ? '#fff0d6' :
                  item.status === 'Read' ? '#e5efff' : '#dcfce7',
                color:
                  item.status === 'New' ? '#92400e' :
                  item.status === 'Read' ? '#1d4ed8' : '#166534',
                fontSize: '13px',
                fontWeight: 'bold',
              }}>
                {item.status}
              </span>
            </div>

            <p><strong>Email:</strong> {item.email || 'Not provided'}</p>

            <p><strong>Phone:</strong> {item.phone || 'Not provided'}</p>

            <p>
              <strong>Date:</strong>{' '}
              {item.createdAt
                ? new Date(item.createdAt).toLocaleString('en-IN')
                : '-'}
            </p>

            <div style={{
              background: '#f7f7f7',
              padding: '15px',
              borderRadius: '8px',
              marginTop: '12px',
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
            }}>
              <strong>Message:</strong>
              <p>{item.message}</p>
            </div>

            <div style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
              marginTop: '15px',
            }}>
              <select
                value={item.status}
                onChange={e =>
                  updateMessageStatus(item._id, e.target.value)
                }
                style={{
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: '1px solid #ccc',
                }}
              >
                <option value="New">New</option>
                <option value="Read">Read</option>
                <option value="Replied">Replied</option>
              </select>

              <button
                type="button"
                onClick={() => deleteContactMessage(item._id)}
                style={{
                  padding: '9px 16px',
                  background: '#991b1b',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                Delete Message
              </button>
            </div>
          </article>
        ))}
      </div>
    )}
  </section>


      {message && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 99999,
            background: '#166534',
            color: 'white',
            padding: '16px 24px',
            borderRadius: '8px',
            fontWeight: 'bold',
          }}
          role="status"
        >
          {message}
        </div>
      )}

      {showForm && (
        <form 
          ref={formRef}
          className="admin-form" 
          onSubmit={handleSubmit}
        >
          <h2>{editingId ? 'Edit Product' : 'Add Product'}</h2>

          <label>
            Product Name
            <input
              name="name"
              value={form.name}
              onChange={updateField}
              required
            />
          </label>

          <label>
            Category
            <select
              name="category"
              value={form.category}
              onChange={updateField}
              required
            >
              {[
                'Fashion',
                'Mobiles',
                'Electronics',
                'Accessories',
                'Beauty',
                'Gifts',
                'Bikes',
                'Food',
                'Sports',
              ].map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label>
            Price (₹)
            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={updateField}
              required
            />
          </label>

          <label>
            Short Description
            <textarea
              name="shortDescription"
              value={form.shortDescription}
              onChange={updateField}
              placeholder="write a short 1-2 line product summary"
              rows={2}
            />
          </label>

          <label>
            Product Description
            <textarea
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder={'Enter product details...\n\nMaterial: ...\nFeatures: ...\nCare Instructions: ...'}
              rows={8}
            />
          </label>

          <label>
            Image URL
            <input
              name="image"
              type="text"
              value={form.image}
              onChange={updateField}
              placeholder="/"
            />
          </label>

          <label>
            Additional Image URLs
            <textarea
              name="images"
              value={form.images.join('\n')}
              onChange={updateField}
              placeholder={'Paste one image URL per line:\nhttps://example.com/photo2.jpg\nhttps://example.com/photo3.jpg'}
              rows={5}
            />
          </label>

          <label>
            Available Sizes (one per line)
            <textarea
              name="sizes"
              value={(form.sizes || []).join('\n')}
              onChange={updateField}
              placeholder={'S\nM\nL\nXL'}
              rows={3}
            />
          </label>

          <label>
            Available Colours (one per line)
            <textarea
              name="colors"
              value={(form.colors || []).join('\n')}
              onChange={updateField}
              placeholder={'Black\nWhite\nBlue'}
              rows={3}
            />
          </label>

            
          <div className="admin-image-previews">
            {form.image && (
              <img
                src={form.image}
                alt="Main product preview"
                onError={event => {
                  event.currentTarget.style.display = 'none'
                }}
              />
            )}

            {form.images.map((url, index) => (
              <img
                key={`${url}-${index}`}
                src={url}
                alt={`Product preview ${index + 1}`}
                onError={event => {
                  event.currentTarget.style.display = 'none'
                }}
              />
            ))}
          </div>

          <button type="submit" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Product'
                : 'Save Product'}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowForm(false)
              setEditingId(null)
              setForm(emptyProduct)
            }}
          >
            Cancel
          </button>
        </form>
      )}

      
      
      <section className="admin-products">
        <div className="products-heading">
          <div>
            <h2>Available Products</h2>
            <p>Manage your store inventory by category</p>
          </div>
          <strong>{products.length} Total Products</strong>
        </div>

        {loading ? (
          <p>Loading products...</p>
        ) : (
          <>
            <div className="category-grid">
              {[
                'Fashion',
                'Mobiles',
                'Electronics',
                'Accessories',
                'Beauty',
                'Gifts',
                'Bikes',
                'Food',
                'Sports',
              ].map(category => {
                const count = products.filter(
                  product => product.category === category
                ).length

                const isExpanded = expandedCategory === category

                return (
                  <button
                    type="button"
                    key={category}
                    className={`category-button ${isExpanded ? 'active' : ''}`}
                    onClick={() =>
                      setExpandedCategory(isExpanded ? null : category)
                    }
                  >
                    <span>{category}</span>
                    <span>
                      {count} Products {isExpanded ? '▲' : '▼'}
                    </span>
                  </button>
                )
              })}
            </div>

            {expandedCategory && (
              <div className="category-products-panel">
                <div className="category-products-heading">
                  <div>
                    <h2>{expandedCategory}</h2>
                    <p>
                      {products.filter(
                        product => product.category === expandedCategory
                      ).length} Products available
                    </p>
                  </div>

                  <button
                    type="button"
                    className="close-category"
                    onClick={() => setExpandedCategory(null)}
                  >
                    Close ×
                  </button>
                </div>

                <div className="category-product-grid">
                  {products
                    .filter(product => product.category === expandedCategory)
                    .sort((a, b) =>
                      (a.name || '').localeCompare(b.name || '')
                    )
                    .map(product => (
                      <article
                        className="category-product-card"
                        key={product.id}
                      >
                        <div className="category-product-info">
                          {product.image ? (
                            <img src={product.image} alt={product.name} />
                          ) : (
                            <div className="admin-placeholder">
                              {product.category}
                            </div>
                          )}

                          <div className="category-product-details">
                            <strong>{product.name}</strong>
                            <p>{product.category}</p>
                            <span>
                              ₹{Number(product.price).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>

                        <div className="category-product-actions">
                          <button
                            type="button"
                            onClick={() => startEdit(product)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>


            <section className="admin-reviews">
        <h2>Customer Reviews</h2>

        {reviews.length === 0 ? (
          <p>No customer reviews yet.</p>
        ) : (
          <div className="admin-reviews-table-wrapper">
            <table className="admin-reviews-table">
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Product</th>
                  <th>Review Details</th>
                  <th>Rating</th>
                  <th>Delete</th>
                </tr>
              </thead>

              <tbody>
                {reviews.map(review => (
                  <tr key={review._id}>
                    <td>{review.customerName}</td>

                    <td>{review.product?.name || 'Product unavailable'}</td>

                    <td>{review.comment}</td>

                    <td>{'⭐'.repeat(review.rating || 0)}</td>

                    <td>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(review)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>



      <section className="admin-stats">
        <article className="admin-stat">
          <span>Total Products</span>
          <h2>{products.length}</h2>
        </article>
        <article className="admin-stat">
          <span>Total Customers</span>
          <h2>{customers.length}</h2>
        </article>

        <article className="admin-stat">
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
        </article>

        <article className="admin-stat">
          <span>Total Sales</span>
          <h2>
            ₹{orders
              .filter(order => order.status !== 'Cancelled')
              .reduce((sum, order) => sum + Number(order.total || 0), 0)
              .toLocaleString('en-IN')}
          </h2>
        </article>

        <article className="admin-stat">
          <span>Pending Orders</span>
          <h2>
            {orders.filter(order =>
              ['Placed', 'Processing'].includes(order.status)
            ).length}
          </h2>
        </article>
      </section>
    </main>
  )
}


const customerCell = {
    padding: '14px',
    borderBottom: '1px solid #ddd',
    textAlign: 'left',
    fontSize: '14px',
}


export default AdminDashboard