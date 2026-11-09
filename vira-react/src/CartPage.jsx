
function CartPage({ cart, changeQuantity, removeFromCart, onContinueShopping, onCheckout }) {
  const cartTotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  )

  const totalProducts = cart.length

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  )

  return (
    <section className="cart-page">

        <button
            className="cart-back-button"
            onClick={onContinueShopping}
            aria-label="Back to Home"
        >
            &#8249;
        </button>

      <div className="cart-page-header">
        <p>YOUR SELECTION</p>
        <h1>My Shopping Cart</h1>
        <span>{totalProducts} Products · {totalItems} Items</span>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h2>Your Cart is Empty</h2>
          <p>Discover something special from our collections.</p>
          <button onClick={onContinueShopping}>
            Explore Collections
          </button>
        </div>
      ) : (
        <>
          <div className="cart-page-items">
            {cart.map((item) => (
              <div className="cart-item" key={item.cartKey || item.id}>
                <div className="cart-item-info">
                  <h3>{item.name}</h3>

                  {item.size && <p>Size: {item.size}</p>}
                  {item.color && <p>Color: {item.color}</p>}

                  <p className="cart-item-price">
                    ₹{Number(item.price).toLocaleString('en-IN')} each
                  </p>

                  <p className="cart-item-subtotal">
                    Subtotal: ₹{(
                      Number(item.price) * item.quantity
                    ).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="quantity-controls">
                  <button
                    onClick={() => changeQuantity(item.cartKey || item.id, -1)}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() => changeQuantity(item.cartKey || item.id, 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  className="remove-button"
                  onClick={() => removeFromCart(item.cartKey || item.id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="cart-page-summary">
            <h2>Order Summary</h2>

            <div className="cart-summary-row">
              <span>Products</span>
              <span>{totalProducts}</span>
            </div>

            <div className="cart-summary-row">
              <span>Total Items</span>
              <span>{totalItems}</span>
            </div>

            <div className="cart-summary-total">
              <span>Total Amount</span>
              <strong>₹{cartTotal.toLocaleString('en-IN')}</strong>
            </div>

            <div className="cart-summary-actions">
              <button
                className="continue-shopping-btn"
                onClick={onContinueShopping}
              >
                Continue Shopping
              </button>

              <button
                className="checkout-btn"
                onClick={onCheckout}
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default CartPage
