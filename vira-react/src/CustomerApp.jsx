import { useState, useEffect, useLayoutEffect } from 'react'
import './App.css'

import { useNavigate, useLocation } from 'react-router-dom'
import CartPage from './CartPage'

import Checkout from './Checkout'

import ProductDetails from './ProductDetails'

import CustomerAuth from './CustomerAuth'

import ContactMessage from './ContactMessage'

import {
  House,
  Info,
  Grid3X3,
  Mail,
  ShoppingBag,
  Package,
  UserRound,
  LogOut,
  ChevronDown
} from 'lucide-react'

function App(){
  const [cart, setCart] = useState(() => {
    try{
      return JSON.parse(localStorage.getItem('viraCart')) || []
    } catch {
      return []
    }
  })
  const [selectedCategory, setSelectedCategory] = useState('All Collections')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)

  const [buyNowItems, setBuyNowItems] = useState(null)

  const navigate = useNavigate()
  const location = useLocation()

  const [customerToken, setCustomerToken] = useState('')
  const [customer, setCustomer] = useState(null)
  const [showAccountPanel, setShowAccountPanel] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [accountMessage, setAccountMessage] = useState('')
  const [deletingAccount, setDeletingAccount] = useState(false)

  const [myOrders, setMyOrders] = useState([])
  const [showMyOrders, setShowMyOrders] = useState(false)
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState('')

  const [sortOption, setSortOption] = useState('default')
  const [showSortMenu, setShowSortMenu] = useState(false)
  const [showFilterMenu, setShowFilterMenu] = useState(false)
  const [filterCategory, setFilterCategory] = useState('All')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const productsPerPage = 25

  useEffect(() => {
    setCustomerToken(localStorage.getItem('viraCustomerToken') || '')

    try {
      const savedCustomer = localStorage.getItem('viraCustomer')
      setCustomer(savedCustomer ? JSON.parse(savedCustomer) : null)
    } catch {
      setCustomer(null)
    }
  }, [location.pathname])

  const [products, setProducts] = useState([])

  useEffect(() => {
    fetch('https://vira-38j4.onrender.com/api/products')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch products')
        }
        return response.json()
      })
      .then(data => {
        console.log('Full API response:', data)

        const productList = Array.isArray(data)
          ? data
          : data.products || []

        console.log('First product object:', productList[0])

        setProducts(
          productList.map(product => ({
            ...product,
            id: product._id || product.id,
          }))
        )
        console.log(
          'Mapped product ID:',
          productList.map(product => product._id || product.id)
        )
      })
      .catch(error => {
        console.error('Error fetching products:', error)
      })
  }, [])

  useEffect(() => {
    localStorage.setItem('viraCart', JSON.stringify(cart))
  }, [cart])

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [])


  useEffect(() => {
    const revealElements = document.querySelectorAll(
      `
        section,
        .product-card,
        .pagination,
        .checkout-section,
        #guest-checkout,
        #contact,
        .contact-section,
        .contact-message-section,
        .cart-page,
        .product-details-page,
        .customer-account-panel,
        .my-orders-list
      `
    )

    if (!('IntersectionObserver' in window)) {
      revealElements.forEach(element => {
        element.classList.add('is-visible')
      })
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -30px 0px',
      }
    )

    revealElements.forEach(element => {
      element.classList.add('vira-reveal')

      if (!element.classList.contains('is-visible')) {
        observer.observe(element)
      }
    })

    return () => observer.disconnect()
  }, [
    location.pathname,
    showAccountPanel,
    showMyOrders,
    products,
    currentPage,
    selectedCategory,
    searchTerm,
    filterCategory,
    minPrice,
    maxPrice,
    sortOption,
  ])

  
  function addToCart(product, options = {}) {
    const size = options.size || ''
    const color = options.color || ''
    const productId = product.id || product._id
    const cartKey = `${productId}__${size}__${color}`

    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => {
        const itemId = item.id || item._id
        return (
          itemId === productId &&
          (item.size || '') === size &&
          (item.color || '') === color
        )
      })

      if (existingItem) {
        return currentCart.map((item) =>
          item === existingItem
            ? { ...item, cartKey, quantity: item.quantity + 1 }
            : item
        )
      }

      return [
        ...currentCart,
        {
          ...product,
          id: productId,
          size,
          color,
          cartKey,
          quantity: 1,
        },
      ]
    })
  }


  function handleBuyNow(product, options = {}) {
    const size = options.size || ''
    const color = options.color || ''
    const productId = product.id || product._id
    const cartKey = `${productId}__${size}__${color}`

    setBuyNowItems([
      {
        ...product,
        id: productId,
        size,
        color,
        cartKey,
        quantity: 1,
      },
    ])

    setSelectedProduct(null)
    navigate('/checkout')
  }


  function handleLogout() {
    localStorage.removeItem('viraCustomerToken')
    localStorage.removeItem('viraCustomer')

    setCustomerToken('')
    setCustomer(null)
    setShowAccountPanel(false)
    setShowMyOrders(false)
    setMyOrders([])
    setOrdersError('')
    setDeletePassword('')
    setAccountMessage('')

    navigate('/')
  }


  async function handleDeleteAccount() {
    if (!deletePassword.trim()) {
      setAccountMessage('Please enter your password')
      return
    }

    const confirmed = window.confirm(
      'Are you sure you want to permanently delete your account?'
    )

    if (!confirmed) return

    setDeletingAccount(true)
    setAccountMessage('')

    try {
      const response = await fetch(
        'https://vira-38j4.onrender.com/api/customer/account',
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${customerToken}`,
          },
          body: JSON.stringify({
            password: deletePassword,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Account deletion failed')
      }

      localStorage.removeItem('viraCustomerToken')
      localStorage.removeItem('viraCustomer')

      setCustomerToken('')
      setCustomer(null)
      setDeletePassword('')
      setShowAccountPanel(false)

      setAccountMessage(data.message)
      navigate('/')
    } catch (error) {
      setAccountMessage(error.message)
    } finally {
      setDeletingAccount(false)
    }
  }

    
  function changeQuantity(cartKey, amount) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          (item.cartKey || item.id) === cartKey
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  function removeFromCart(cartKey) {
    setCart((currentCart) =>
      currentCart.filter((item) => (item.cartKey || item.id) !== cartKey)
    )
  }


  const categories =[
    'All Collections',
    'Fashion',
    'Mobiles',
    'Electronics',
    'Accessories',
    'Beauty',
    'Gifts',
    'Bikes',
    'Food',
    'Sports',
  ]

  const filteredProducts = products
    .filter((product) => {
      const matchesCategory =
        selectedCategory === 'All Collections' ||
        product.category === selectedCategory

      const matchesFilterCategory =
        filterCategory === 'All' ||
        product.category === filterCategory

      const productName = (product.name || '').toLowerCase()
      const productCategory = (product.category || '').toLowerCase()
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        productName.includes(search) ||
        productCategory.includes(search)

      const price = Number(product.price) || 0

      const matchesMinPrice =
        minPrice === '' || price >= Number(minPrice)

      const matchesMaxPrice =
        maxPrice === '' || price <= Number(maxPrice)

      return (
        matchesCategory &&
        matchesFilterCategory &&
        matchesSearch &&
        matchesMinPrice &&
        matchesMaxPrice
      )
    })
    .sort((a, b) => {
    switch (sortOption) {
      case 'price-low':
        return Number(a.price) - Number(b.price)

      case 'price-high':
        return Number(b.price) - Number(a.price)

      case 'name-asc':
        return (a.name || '').localeCompare(b.name || '')

      case 'name-desc':
        return (b.name || '').localeCompare(a.name || '')

      case 'newest':
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)

      default: {
        const categoryOrder = categories.filter(
          category => category !== 'All Collections'
        )

        const categoryA = categoryOrder.indexOf(a.category)
        const categoryB = categoryOrder.indexOf(b.category)

        const orderA = categoryA === -1 ? 999 : categoryA
        const orderB = categoryB === -1 ? 999 : categoryB

        if (orderA !== orderB) {
          return orderA - orderB
        }

        return (a.name || '').localeCompare(b.name || '')
      }
    }
  })


  const totalPages = Math.ceil(filteredProducts.length / productsPerPage)

  const startIndex = (currentPage - 1) * productsPerPage

  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedCategory, filterCategory, minPrice, maxPrice, sortOption])

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)

  const heroSlides = [
    {
      image: "/images/Bike%20ride.png",
      label: "RIDE INTO ADVENTURE",
      title: "Make Every Ride Memorable.",
      description: "Gear up for your next journey.",
    },
    {
      image: "/images/Fashion.png",
      label: "FASHION & STYLE",
      title: "Wear Your Confidence.",
      description: "Find the style that feels like you.",
    },
    {
      image: "/images/Tech%20Gadgets.png",
      label: "SMARTER EVERYDAY",
      title: "Discover What's Next.",
      description: "Explore tech made for everyday life.",
    },
    {
      image: "/images/Accessories.png",
      label: "THE PERFECT FINISH",
      title: "Details Make the Difference.",
      description: "Discover accessories for every moment.",
    },
    {
      image: "/images/Food.png",
      label: "TASTY LITTLE MOMENTS",
      title: "Make Every Moment Special.",
      description: "Explore delightful everyday favourites.",
    },
    {
      image: "/images/Sports.png",
      label: "PLAY WITH PASSION",
      title: "Bring Out Your Best.",
      description: "Get ready to move, play and win.",
    },
    {
      image: "/images/Gifts%20Memories.png",
      label: "GIFTS & MEMORIES",
      title: "Give Something Meaningful.",
      description: "Celebrate moments worth remembering.",
    },
  ];



  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((current) => (current + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);
  

  async function handleMyOrders() {
    if (showMyOrders) {
      setShowMyOrders(false)
      return
    }

    setShowMyOrders(true)
    setOrdersLoading(true)
    setOrdersError('')

    try {
      const response = await fetch(
        'https://vira-38j4.onrender.com/api/customer/orders',
        {
          headers: {
            Authorization: `Bearer ${customerToken}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load your orders')
      }

      setMyOrders(data)
    } catch (error) {
      setOrdersError(error.message)
    } finally {
      setOrdersLoading(false)
    }
  }


  if (selectedProduct) {
  return (
    <div>
      <nav className="navbar">
        <a href="/" className="brand-logo">
          <img src="/VIRA-Logo.png" alt="VIRA" />
        </a>
        
        <div className="nav-links">
          <button onClick={() => setSelectedProduct(null)}>
            <span className="mobile-nav-icon"><House size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Home</span>
          </button>
          <button onClick={() => setSelectedProduct(null)}>
            <span className="mobile-nav-icon"><Info size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">About</span>
          </button>
          <button onClick={() => setSelectedProduct(null)}>
            <span className="mobile-nav-icon"><Grid3X3 size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Collections</span>
          </button>
          <button onClick={() => {
            setSelectedProduct(null);
            document.getElementById("contact")?.scrollIntoView({
              behavior: "smooth"
            });
          }}>
            <span className="mobile-nav-icon"><Mail size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Contact Us</span>
          </button>
          <button
            onClick={() =>  {
              setSelectedProduct(null);
              navigate('/cart');
            }}
          >
            <span className="mobile-nav-icon"><ShoppingBag size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Cart ({cartCount})</span>
          </button>
          <button onClick={() => setSelectedProduct(null)}>
            <span className="mobile-nav-icon"><Package size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Checkout</span>
          </button>
          <button onClick={() => setSelectedProduct(null)}>
            <span className="mobile-nav-icon"><UserRound size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Login</span>
          </button>
        </div>
      </nav>

      <ProductDetails
        product={selectedProduct}
        onBack={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
        onBuyNow={handleBuyNow}
      />
    </div>
  )
}


if (location.pathname === '/login') {
    return <CustomerAuth />
}


if (location.pathname === '/checkout') {
  return (
    <div>
      <nav className="navbar">
        <a href="/" className="brand-logo">
          <img src="/VIRA-Logo.png" alt="VIRA" />
        </a>
      </nav>

      <Checkout
        cart={buyNowItems !== null ? buyNowItems : cart}
        customerToken={customerToken}
        loggedInCustomer={customer}
        onOrderPlaced={() => {
          if (buyNowItems !== null) {
            setBuyNowItems(null)
          } else {
            setCart([])
          }
        }}
        onBackToCart={() => {
          setBuyNowItems(null)
          navigate('/cart')
        }}
      />
    </div>
  )
}


if (location.pathname === '/cart') {
  return (
    <div>
      <nav className="navbar">
        <a href="/" className="brand-logo">
          <img src="/VIRA-Logo.png" alt="VIRA" />
        </a>
      </nav>

      <CartPage
        cart={cart}
        changeQuantity={changeQuantity}
        removeFromCart={removeFromCart}
        onContinueShopping={() => navigate('/')}
        onCheckout={() => navigate('/checkout')}
      />
    </div>
  )
}


  return (
    <div>
      <nav className="navbar">
        <a href="/" className="brand-logo">
          <img src="/VIRA-Logo.png" alt="VIRA" />
        </a>

        <div className="nav-links">
          
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <span className="mobile-nav-icon"><House size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Home</span>
          </button>

          <button onClick={() => document.getElementById("about")?.scrollIntoView({
            behavior: "smooth"
          })}>
            <span className="mobile-nav-icon"><Info size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">About</span>
          </button>

          <button onClick={() => document.getElementById("products")?.scrollIntoView({
            behavior: "smooth"
          })}>
            <span className="mobile-nav-icon"><Grid3X3 size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Collections</span>
          </button>

          <button onClick={() => document.getElementById("contact")?.scrollIntoView({
            behavior: "smooth"
          })}>
            <span className="mobile-nav-icon"><Mail size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Contact Us</span>
          </button>

          <button onClick={() => navigate('/cart')}>
            <span className="mobile-nav-icon"><ShoppingBag size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Cart ({cartCount})</span>
          </button>

          <button onClick={() => {
            setBuyNowItems(null)
            navigate('/checkout')}}
          >
            <span className="mobile-nav-icon"><Package size={20} strokeWidth={1.8} /></span>
            <span className="nav-label">Checkout</span>
          </button>

          {customerToken ? (
            <>
            <button onClick={() => setShowAccountPanel(!showAccountPanel)}>
              <span className="mobile-nav-icon"><UserRound size={20} strokeWidth={1.8} /></span>
              <span className="nav-label">My Account</span>
            </button>

            <button onClick={handleLogout}>
              <span className="mobile-nav-icon"><LogOut size={20} strokeWidth={1.8} /></span>
              <span className="nav-label">Logout</span>
            </button>
            </>
          ) : (
            <button onClick={() => navigate('/login')}>
              <span className="mobile-nav-icon"><UserRound size={20} strokeWidth={1.8} /></span>
              <span className="nav-label">Login</span>
            </button>
          )}
        </div>
      </nav>


      {customerToken && showAccountPanel && (
        <section className="customer-account-panel">
          <h2>My Account</h2>

          <p>{customer?.name}</p>
          <p>{customer?.email}</p>

          <div className="my-orders-section">
            <button
              type="button"
              className="my-orders-button"
              onClick={handleMyOrders}
            >
              {showMyOrders ? 'Hide My Orders' : 'My Orders'}
            </button>

            {showMyOrders && (
              <div className="my-orders-list">
                <h3>Order History</h3>

                {ordersLoading && <p>Loading your orders...</p>}

                {ordersError && <p role="alert">{ordersError}</p>}

                {!ordersLoading && !ordersError && myOrders.length === 0 && (
                  <p>You haven't placed any orders yet.</p>
                )}

                {!ordersLoading && myOrders.map(order => (
                  <div className="my-order-card" key={order._id}>
                    <p><strong>Order ID:</strong> {order._id}</p>

                    <p>
                      <strong>Date:</strong>{' '}
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </p>

                    <div className="my-order-items">
                      {order.items.map((item, index) => (
                        <p key={index}>
                          {item.name} × {item.quantity}
                        </p>
                      ))}
                    </div>

                    <p>
                      <strong>Total:</strong>{' '}
                      ₹{Number(order.total).toLocaleString('en-IN')}
                    </p>

                    <p>
                      <strong>Status:</strong> {order.status}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <h3>Delete Account</h3>

          <p>
            Enter your password to permanently delete your account.
          </p>

          <input
            type="password"
            placeholder="Enter your password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
          />

          <button
            onClick={handleDeleteAccount}
            disabled={deletingAccount}
          >
            {deletingAccount ? 'Deleting...' : 'Delete My Account'}
          </button>

          {accountMessage && <p>{accountMessage}</p>}
        </section>
      )}


      <section className="hero-slider">
        {heroSlides.map((slide, index) => (
          <div            
            key={slide.image}
            className={`hero-slide hero-slide-${index} ${
              index === heroIndex ? "active" : ""
            }`}
            style={{
              backgroundImage: `linear-gradient(
                90deg,
                rgba(0,0,0,0.25),
                rgba(0,0,0,0.05)
              ), url("${slide.image}")`,
            }}
            aria-hidden={index !== heroIndex}
          >
            <div className="hero-content">
              <p>{slide.label}</p>
              <h2>{slide.title}</h2>
              <p>{slide.description}</p>

              <button
                onClick={() =>
                  document.getElementById("products")?.scrollIntoView({
                    behavior: "smooth",
                  })
                }
                tabIndex={index === heroIndex ? 0 : -1}
              >
                Shop Now
              </button>
            </div>
          </div>
        ))}

        <button
          className="hero-arrow hero-prev"
          onClick={() =>
            setHeroIndex((heroIndex - 1 + heroSlides.length) % heroSlides.length)
          }
          aria-label="Previous banner"
        >
          &#10094;
        </button>

        <button
          className="hero-arrow hero-next"
          onClick={() =>
            setHeroIndex((heroIndex + 1) % heroSlides.length)
          }
          aria-label="Next banner"
        >
          &#10095;
        </button>

        <div className="hero-dots">
          {heroSlides.map((slide, index) => (
            <button
              key={slide.image}
              className={`hero-dot ${index === heroIndex ? "active" : ""}`}
              onClick={() => setHeroIndex(index)}
              aria-label={`Go to banner ${index + 1}`}
              aria-current={index === heroIndex ? "true" : undefined}
            />
          ))}
        </div>
      </section>

      <section className="about-vira-section" id="about">

        <div className="about-vira-content">

          <h1 className="about-label">WELCOME TO VIRA</h1>

          <div className="about-story-block">
            <h2>The Story of VIRA</h2>

            <p className="about-description story-text">
              Some names are more than just words. They hold emotions,
              memories, and people who remain unforgettable.
              <strong className="vira-highlight"> VIRA  </strong>
              is one such beautiful story. The letters
              <strong className="vira-highlight"> VI </strong>
              hold the place of someone truly special — the most important
              and unforgettable person behind this name. And
              <strong className="vira-highlight"> RA </strong>
              stands for
              <strong className="vira-highlight"> RAAGUL</strong>,
              a person whose loyalty shines through every hardship,
              standing strong through life’s toughest moments, and never
              giving up on the people they love.❤️ Two meaningful initials,
              two special people, and one name that holds a story close to
              the heart. That's the story behind
              <strong className="vira-highlight"> VIRA </strong>
              — a feeling that will always remain.
            </p>
          </div>

          <div className="about-shop-block">
            <h2 className="about-subheading">
              Discover a world of style, quality and everyday favourites.
            </h2>

            <p className="about-description about-shop-text">
              At <strong className="vira-highlight"> VIRA </strong>, we bring together carefully selected collections
              to make your shopping experience simple and enjoyable.
              Explore our collections and find something special for
              every moment.
            </p>
          </div>

          <button
            className="about-collection-btn"
            onClick={() =>
              document.getElementById('products')?.scrollIntoView({
                behavior: 'smooth'
              })
            }
          >
            Explore Collections
          </button>

        </div>
      </section>


      <section className="products-section" id="products">
        <p className="section-label">OUR COLLECTIONS</p>
        <h2>Explore Collections</h2>

        <div className="product-tools">
          <div className="search-sort-filter-row">
            <input 
              type="text" 
              placeholder="Search Collections..." 
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            
            <div className="sort-filter-controls">

              <div className="sort-control">
                <button
                  type="button"
                  onClick={() => {
                    setShowSortMenu(!showSortMenu)
                    setShowFilterMenu(false)
                  }}
                >
                  <span>Sort</span>
                  <ChevronDown size={20} strokeWidth={2.5} />
                </button>

                {showSortMenu && (
                  <div className="sort-dropdown">
                    <button onClick={() => {
                      setSortOption('default')
                      setShowSortMenu(false)
                    }}>Default</button>

                    <button onClick={() => {
                      setSortOption('price-low')
                      setShowSortMenu(false)
                    }}>Price: Low to High</button>

                    <button onClick={() => {
                      setSortOption('price-high')
                      setShowSortMenu(false)
                    }}>Price: High to Low</button>

                    <button onClick={() => {
                      setSortOption('name-asc')
                      setShowSortMenu(false)
                    }}>Name: A to Z</button>

                    <button onClick={() => {
                      setSortOption('name-desc')
                      setShowSortMenu(false)
                    }}>Name: Z to A</button>

                    <button onClick={() => {
                      setSortOption('newest')
                      setShowSortMenu(false)
                    }}>Newest First</button>
                  </div>
                )}
              </div>
            </div>

            <div className="filter-control">
              <button
                type="button"
                onClick={() => {
                  setShowFilterMenu(!showFilterMenu)
                  setShowSortMenu(false)
                }}
              >
                <span>Filter</span>
                <span>☰</span>
              </button>

              {showFilterMenu && (
                <div className="filter-dropdown">
                  <h3>Filter Products</h3>

                  <label>Category</label>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    {categories.filter(category => category !== 'All Collections').map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>

                  <label>Minimum Price</label>
                  <input
                    type="number"
                    placeholder="Min price"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />

                  <label>Maximum Price</label>
                  <input
                    type="number"
                    placeholder="Max price"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />

                  <div className="filter-actions">
                    <button
                      type="button"
                      className="apply-filter-btn"
                      onClick={() => setShowFilterMenu(false)}
                    >
                      Apply Filters
                    </button>

                    <button
                      type="button"
                      className="clear-filter-btn"
                      onClick={() => {
                        setFilterCategory('All')
                        setMinPrice('')
                        setMaxPrice('')
                        setShowFilterMenu(false)
                      }}
                    >
                      Remove Filters
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

          
          <div className="category-list">
            {categories.map((category) => (
              <button
                key={category}
                className={selectedCategory === category ? 'active-category' : ''}
                onClick={() => setSelectedCategory(category)}>
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="product-grid">
          {currentProducts.map((product)=>(
            <div 
              className="product-card"
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              style={{cursor: 'pointer'}}
            >
              <div className="product-visual">
                {product.image ? (
                  <img
                    src={
                      product.image.startsWith('http') ||
                      product.image.startsWith('/')
                        ? product.image
                        : `https://vira-38j4.onrender.com/${product.image}`
                    }
                    alt={product.name}
                    onError={(event) => {
                      event.currentTarget.style.display = 'none'
                    }}
                  />
                  ) : (
                    <span>{product.category}</span>
                )}
              </div>

              <p className="category">{product.category}</p>
              <h3>{product.name}</h3>
              <p className="price">
                ₹{product.price.toLocaleString('en-IN')}
              </p>

              <button onClick={() => addToCart(product)}>
                Add to Cart
              </button>
            </div>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="pagination">

            <button
              className="pagination-nav"
              disabled={currentPage === 1}
              onClick={() => {
                setCurrentPage(prev => prev - 1)
                document.getElementById('products')?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                })
              }}
            >
              ❮ Previous
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(page => (
              <button
                key={page}
                className={`pagination-number ${currentPage === page ? 'active' : ''}`}
                onClick={() => {
                  setCurrentPage(page)
                  document.getElementById('products')?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                  })
                }}
              >
                {page}
              </button>
            ))}

            <button
              className="pagination-nav"
              disabled={currentPage === totalPages}
              onClick={() => {
                setCurrentPage(prev => prev + 1)
                document.getElementById('products')?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                })
              }}
            >
              Next ❯
            </button>

          </div>
        )}

        {filteredProducts.length === 0 && (
          <p>No collections found. Try another search.</p>
        )}

      </section>

      
      <Checkout
        cart={cart}
        customerToken={customerToken}
        loggedInCustomer={customer}
        onOrderPlaced={() => setCart([])}
      />

      <ContactMessage />

    </div>
  )
}

export default App