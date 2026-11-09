import { useState, useEffect } from 'react'
import './App.css'

import {
  Truck,
  ShieldCheck,
  ShoppingCart,
  ShoppingBag,
  BadgeCheck,
  Headphones,
  RefreshCw,
} from 'lucide-react'

function ReviewsList({ productId }) {
  const [reviews, setReviews] = useState([])
  const [selectedImage, setSelectedImage] = useState(null)

  useEffect(() => {
    if (!productId) return

    fetch(`https://vira-38j4.onrender.com/api/products/${productId}/reviews`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load reviews')
        return res.json()
      })
      .then(setReviews)
      .catch((error) => console.error('Reviews error:', error))
  }, [productId])

  const averageRating = reviews.length
    ? reviews.reduce((total, review) => total + review.rating, 0) /
      reviews.length
    : 0

  return (
    <div className="reviews-list">
      <div className="reviews-summary">
        <h3>Customer Reviews</h3>
        <div className="reviews-average">
          <span className="reviews-average-number">
            {averageRating.toFixed(1)}
          </span>
          <span className="review-stars">
            {'★'.repeat(Math.round(averageRating))}
            {'☆'.repeat(5 - Math.round(averageRating))}
          </span>
          <span>{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <p>No reviews yet. Be the first to review!</p>
      ) : (
        reviews.map((review) => (
          <article className="review-card" key={review._id}>
            <div className="review-card-heading">
              <strong>{review.customerName}</strong>
              <small>
                {review.createdAt
                  ? new Date(review.createdAt).toLocaleDateString()
                  : ''}
              </small>
            </div>

            <div className="review-stars">
              {'★'.repeat(review.rating)}
              {'☆'.repeat(5 - review.rating)}
            </div>

            <p className="review-comment">{review.comment}</p>

            {review.image && (
              <button
                type="button"
                className="review-image-button"
                onClick={() =>
                  setSelectedImage(
                    `https://vira-38j4.onrender.com${review.image}`
                  )
                }
                aria-label="View review image"
              >
                <img
                  className="review-image"
                  src={`https://vira-38j4.onrender.com${review.image}`}
                  alt={`Review by ${review.customerName}`}
                />
              </button>
            )}
          </article>
        ))
      )}

      {selectedImage && (
        <div
          className="review-image-modal"
          onClick={() => setSelectedImage(null)}
          role="presentation"
        >
          <button
            type="button"
            className="review-image-close"
            onClick={() => setSelectedImage(null)}
            aria-label="Close image preview"
          >
            ×
          </button>

          <img
            src={selectedImage}
            alt="Enlarged customer review"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  )
}



function ProductDetails({ product, onBack, onAddToCart, onBuyNow }) {
  const allImages = [
    product.image,
    ...(Array.isArray(product.images) ? product.images : []),
  ].filter(Boolean)

  const sizes = Array.isArray(product.sizes) ? product.sizes : []
  const colors = Array.isArray(product.colors) ? product.colors : []

  const [activeImage, setActiveImage] = useState(allImages[0] || '')
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)

    setActiveImage(allImages[0] || '')
    setSelectedSize('')
    setSelectedColor('')
    setMessage('')
  }, [product._id, product.id])

  const getImageUrl = (image) => {
    if (!image) return ''
    return image.startsWith('http') || image.startsWith('/')
    ? image
    : `https://vira-38j4.onrender.com/${image}`
  }
  
  function handleAddToCart() {
    if (sizes.length > 0 && !selectedSize) {
      setMessage('Please select a size.')
      return false
    }

    if (colors.length > 0 && !selectedColor) {
      setMessage('Please select a colour.')
      return false
    }

    onAddToCart(product, {
      size: selectedSize,
      color: selectedColor,
    })

    setMessage('')
    return true
  }


  function handleBuyNow() {
    if (sizes.length > 0 && !selectedSize) {
      setMessage('Please select a size.')
      return
    }

    if (colors.length > 0 && !selectedColor) {
      setMessage('Please select a colour.')
      return
    }

    setMessage('')

    onBuyNow(product, {
      size: selectedSize,
      color: selectedColor,
    })
  }

  return (
    <main className="product-details-page">
      <button 
        type="button" 
        className="back-icon-button" 
        onClick={onBack}
        aria-label="Back to products"
        title="Back to products"
      >
        ‹
      </button>

      <div className="product-details-layout">
        <div className="product-gallery">
          <div className="product-details-image">
            {getImageUrl(activeImage) ? (
              <img src={getImageUrl(activeImage)} alt={product.name} />
            ) : (
              <div className="product-image-placeholder">
                No image available
              </div>
            )}
          </div>

          {allImages.length > 1 && (
            <div className="product-thumbnail-list">
              {allImages.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={activeImage === image ? 'active-thumbnail' : ''}
                  onClick={() => setActiveImage(image)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img
                    src={getImageUrl(image)}
                    alt={`${product.name} ${index + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-details-info">
          <p className="category">{product.category}</p>
          <h1>{product.name}</h1>

          {product.shortDescription && (
            <p className="product-short-description">
              {product.shortDescription}
            </p>
          )}

          <h2 className="price">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </h2>

          {sizes.length > 0 && (
            <div className="product-option">
              <h3>Select Size</h3>
              <div className="size-options">
                {sizes.map((size) => (
                  <button
                    type="button"
                    key={size}
                    className={selectedSize === size ? 'selected-option' : ''}
                    onClick={() => {
                      setSelectedSize(size)
                      setMessage('')
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {colors.length > 0 && (
            <div className="product-option">
              <h3>Select Colour</h3>
              <div className="color-options">
                {colors.map((color) => (
                  <button
                    type="button"
                    key={color}
                    title={color}
                    aria-label={color}
                    className={`color-swatch ${
                      selectedColor === color ? 'selected-swatch' : ''
                    }`}
                    style={{ backgroundColor: color.toLowerCase() }}
                    onClick={() => {
                      setSelectedColor(color)
                      setMessage('')
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {message && (<p className="selection-message" role="alert">{message}</p>)}

          <div className="product-action-buttons">
            <button className="product-action-btn add-to-cart-btn" type="button"onClick={handleAddToCart}>
              <ShoppingCart size={21} />
              Add to Cart
            </button>

            <button
              type="button"
              className="product-action-btn buy-now-btn"
              onClick={handleBuyNow}
            >
              <ShoppingBag size={21} />
              Buy Now
            </button>
          </div>
        </div>
      </div>

       <section className="product-description-section">
        <h2>Product Description</h2>
        <div className="product-description-content">
          {product.description || 'Product details will be updated soon.'}
        </div>
      </section>

      
      <section className="trust-section">
        <h2>Why Shop With VIRA?</h2>
        <p className="trust-subtitle">
          Your satisfaction and shopping experience matter to us.
        </p>

        <div className="trust-grid">
          <div className="trust-item">
            <ShieldCheck className="trust-icon" />
            <h3>Secure Shopping</h3>
            <p>Your shopping experience is protected.</p>
          </div>

          <div className="trust-item">
            <Truck className="trust-icon" />
            <h3>Reliable Delivery</h3>
            <p>Clear order updates from checkout to delivery.</p>
          </div>

          <div className="trust-item">
            <BadgeCheck className="trust-icon" />
            <h3>Quality Focused</h3>
            <p>Product details you can review before buying.</p>
          </div>

          <div className="trust-item">
            <Headphones className="trust-icon" />
            <h3>Customer Care</h3>
            <p>Help when you need assistance.</p>
          </div>

          <div className="trust-item">
            <RefreshCw className="trust-icon" />
            <h3>Order Support</h3>
            <p>Support for order and delivery questions.</p>
          </div>
        </div>
      </section>


      
      <section className="customer-reviews-section">
        <h2>Customer Reviews</h2>

        <form
          onSubmit={async (e) => {
            e.preventDefault()

            const form = e.currentTarget
            const formData = new FormData(form)
            const productId = product._id || product.id

            try {
              const response = await fetch(
                `https://vira-38j4.onrender.com/api/products/${productId}/reviews`,
                {
                  method: 'POST',
                  body: formData,
                }
              )

              const data = await response.json()

              if (!response.ok) {
                throw new Error(data.message || 'Review submission failed')
              }

              alert('Review submitted successfully!')
              form.reset()
              window.location.reload()
            } catch (error) {
              alert(error.message || 'Could not submit review')
            }
          }}
        >          
          <div className="rating-picker">
            <label htmlFor="review-rating">Your rating</label>
            <div className="rating-options">
              {[1, 2, 3, 4, 5].map((rating) => (
                <label key={rating} className="rating-option">
                  <input
                    type="radio"
                    name="rating"
                    value={rating}
                    defaultChecked={rating === 5}
                    required
                  />
                  <span>{'★'.repeat(rating)}</span>
                </label>
              ))}
            </div>
          </div>
          <p>Your name</p>
          <input
            type="text"
            name="customerName"
            placeholder="Enter your name"
            maxLength={80}
            required
          />

          <p>Your review</p>
          <textarea
            name="comment"
            placeholder="Write your review"
            maxLength={1000}
            required
          />

          <p>Upload an image (optional)</p>
          <input
            type="file"
            name="image"
            accept="image/*"
          />

          <button type="submit">Submit Review</button>
        </form>

        <div className="reviews-list">
          <ReviewsList productId={product._id || product.id} />
        </div>
      </section>

    </main>
  )
}

export default ProductDetails
