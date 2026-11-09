
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function Checkout({
  cart,
  customerToken,
  loggedInCustomer,
  onOrderPlaced,
  onBackToCart,
}) {
  const navigate = useNavigate()

  const isLoggedIn = Boolean(customerToken && loggedInCustomer)

  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  })

  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [orderSuccess, setOrderSuccess] = useState(false)

  useEffect(() => {
    if (isLoggedIn) {
      setCustomer(current => ({
        ...current,
        name: loggedInCustomer.name || '',
        email: loggedInCustomer.email || '',
        phone: loggedInCustomer.phone || '',
      }))
    }
  }, [isLoggedIn, loggedInCustomer])

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  )

  function updateCustomer(event) {
    setCustomer(current => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  async function placeOrder(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')

    try {
      const token =
        customerToken || localStorage.getItem('viraCustomerToken') || ''

      const headers = {
        'Content-Type': 'application/json',
      }

      if (token) {
        headers.Authorization = `Bearer ${token}`
      }

      const response = await fetch('https://vira-38j4.onrender.com/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customer,
          items: cart.map(item => ({
            productId: item._id || item.id,
            quantity: item.quantity,
            size: item.size || '',
            color: item.color || '',
          })),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Order failed')
      }

      setMessage(
        `Order placed successfully! Order ID: ${data.orderId}. Total: ₹${data.total}`
      )

      setOrderSuccess(true)
      onOrderPlaced?.()
    } catch (error) {
      setMessage(error.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (cart.length === 0 && !orderSuccess) {
    if (!onBackToCart) return null

    return (
      <section className="checkout-section">
        <div className="checkout-container">
          <button
            type="button"
            className="checkout-back-button"
            onClick={onBackToCart}
          >
            ‹ Back to Cart
          </button>
          <h2>Your cart is empty</h2>
        </div>
      </section>
    )
  }

  return (
    <section className="checkout-section" id="guest-checkout">
      {onBackToCart && (
        <button
          type="button"
          className="checkout-back-button"
          onClick={onBackToCart}
        >
          ‹ Back to Cart
        </button>
      )}

      <div className="checkout-container">
        <div className="guest-checkout-heading">
          <p>VIRA CHECKOUT</p>

          <h2>
            {isLoggedIn ? 'Checkout' : 'Guest Checkout'}
          </h2>

          <span>
            {isLoggedIn
              ? `Welcome back, ${loggedInCustomer.name}! Complete your delivery details.`
              : 'Complete your order without creating an account.'}
          </span>

          {!isLoggedIn && (
            <div className="guest-checkout-login">
              Already have an account?
              <button type="button" onClick={() => navigate('/login')}>
                Login / Register
              </button>
            </div>
          )}
        </div>

        {orderSuccess ? (
          <div className="checkout-success">
            <h3>Thank you for shopping with VIRA!</h3>
            <p role="status">{message}</p>
            <button type="button" onClick={() => navigate('/')}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="checkout-layout">
            <div className="checkout-order-summary">
              <h3>Your Products</h3>

              <div className="checkout-products">
                {cart.map(item => (
                  <div
                    className="checkout-product"
                    key={item.cartKey || item._id || item.id}
                  >
                    <img
                      src={item.image || item.imageUrl || item.images?.[0]}
                      alt={item.name}
                      className="checkout-product-image"
                    />

                    <div className="checkout-product-info">
                      <h4>{item.name}</h4>
                      {item.size && <p>Size: {item.size}</p>}
                      {item.color && <p>Color: {item.color}</p>}
                      <p>
                        Price: ₹{Number(item.price).toLocaleString('en-IN')}
                      </p>
                      <p>Quantity: {item.quantity}</p>
                      <strong>
                        Subtotal: ₹
                        {(Number(item.price) * item.quantity).toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="checkout-total">
                Order Total: ₹{total.toLocaleString('en-IN')}
              </h3>
            </div>

            <div className="checkout-customer-details">
              <h3>Delivery Details</h3>

              <form onSubmit={placeOrder}>
                <label>
                  Full Name
                  <input
                    name="name"
                    value={customer.name}
                    onChange={updateCustomer}
                    required
                    placeholder="Enter your full name"
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    name="email"
                    value={customer.email}
                    onChange={updateCustomer}
                    required
                    placeholder="Enter your email"
                  />
                </label>

                <label>
                  Phone Number
                  <input
                    type="tel"
                    name="phone"
                    value={customer.phone}
                    onChange={updateCustomer}
                    required
                    pattern="[0-9]{10}"
                    title="Enter a 10-digit phone number"
                    placeholder="10-digit mobile number"
                  />
                </label>

                <label>
                  Delivery Address
                  <textarea
                    name="address"
                    value={customer.address}
                    onChange={updateCustomer}
                    required
                    placeholder="Enter your complete delivery address"
                  />
                </label>

                <button type="submit" disabled={submitting}>
                  {submitting ? 'Placing Order...' : 'Place Order'}
                </button>
              </form>

              {message && !orderSuccess && (
                <p role="alert">{message}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default Checkout
