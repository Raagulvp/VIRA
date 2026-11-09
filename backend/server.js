require('dotenv').config()

const verifyAdmin = require('./middleware/auth')

const express = require('express')
const cors = require('cors')

const mongoose = require('mongoose')
const Product = require('./models/Product')

const Order = require('./models/Order')

const Customer = require('./models/Customer')

const Review = require('./models/Review')

const ContactMessage = require('./models/ContactMessage')

const CustomerLogin = require('./models/CustomerLogin')
const verifyCustomer = require('./middleware/verifyCustomer')


const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')



const path = require('path')
const fs = require('fs')
const multer = require('multer')

const app = express()
const PORT = process.env.PORT || 5000

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/VIRA').then (() => {
    console.log('MongoDB connected successfully!')
})
.catch((error) => {
    console.error('MongoDB connection error:', error.message)
})

app.use(cors())
app.use(express.json())


app.get('/', (req,res) => {
    res.send('VIRA backend is running!')
})

app.get('/api/products', async (req,res) => {
    try {
        const products = await Product.find()
        res.json(products)
    } catch (error) {
        console.error('Error fetching products:', error.message)
        res.status(500).json({
            message: 'Failed to fetch products',
        })
    }
})



app.get('/api/admin/reviews', verifyAdmin, async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('product', 'name image')
      .sort({ createdAt: -1 })

    res.json(reviews)
  } catch (error) {
    console.error('Error fetching reviews:', error.message)
    res.status(500).json({
      message: 'Failed to fetch reviews',
    })
  }
})


app.delete('/api/admin/reviews/:id', verifyAdmin, async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id)

    if (!review) {
      return res.status(404).json({
        message: 'Review not found',
      })
    }

    res.json({
      message: 'Review deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting review:', error.message)
    res.status(500).json({
      message: 'Failed to delete review',
    })
  }
})



app.post('/api/products',verifyAdmin, async (req, res) => {
    try{
        const { name, category, price, description, shortDescription, image, images, sizes, colors } = req.body

        if(!name?.trim() || !category?.trim() || price === undefined || price === '') {
            return res.status(400).json({
                message: 'Name, category and price are required',
            })
        }

        const numericPrice = Number(price)

        if(!Number.isFinite(numericPrice) || numericPrice < 0) {
            return res.status(400).json({
                message: 'Price must be a valid non-negative number',
            })
        }

        const product = await Product.create({
            name: name.trim(),
            category: category.trim(),
            price: numericPrice,
            description,
            shortDescription: shortDescription ||'',
            image,
            images: Array.isArray(images) ? images : [],
            sizes: Array.isArray(sizes) ? sizes : [],
            colors: Array.isArray(colors) ? colors : [],
        })

        res.status(201).json(product)
    } catch (error) {
        res.status(500).json({ message:error.message })
    }
})


app.put('/api/products/:id', verifyAdmin, async (req, res) => {
    try {
        if(!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product ID' })
        }

        const { name, category, price, description, shortDescription, image, images, sizes, colors } = req.body

        if(
            !name?.trim() ||
            !category?.trim() ||
            price === undefined ||
            price === ''
        ) {
            return res.status(400).json({ message: 'Name, category and price are required',})
        }

        const numericPrice = Number(price)

        if (!Number.isFinite(numericPrice) || numericPrice < 0) {
            return res.status(400).json({
                message: 'Price must be a valid non-negative number',
            })
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            {
                name: name.trim(),
                category: category.trim(),
                price: numericPrice,
                description,
                shortDescription: shortDescription || '',
                image,
                images: Array.isArray(images) ? images : [],
                sizes: Array.isArray(sizes) ? sizes : [],
                colors: Array.isArray(colors) ? colors : [],
            },
            { new: true, runValidators: true }
        )

        if(!product){
            return res.status(404).json({ message: 'Product not found' })
        }

        res.json(product)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})


app.delete('/api/products/:id', verifyAdmin,  async (req, res) => {
    try {
        if(!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product ID' })
        }

        const product = await Product.findByIdAndDelete(req.params.id)

        if (!product) {
            return res.status(404).json({ message: 'Product not found' })
        }

        res.json({ message: 'Product deleted successfully', product })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})



app.post('/api/orders', async (req, res) => {
  try {
    const { customer, items } = req.body

    let customerId = null


    const authHeader = req.headers.authorization

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1]

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        if (decoded.role === 'customer' && decoded.id) {
          customerId = decoded.id
        } else {
          return res.status(403).json({
            message: 'Invalid customer account',
          })
        }
      } catch (error) {
        return res.status(401).json({
          message: 'Invalid or expired login. Please login again.',
        })
      }
    }

    if (
      !customer?.name?.trim() ||
      !customer?.email?.trim() ||
      !customer?.phone?.trim() ||
      !customer?.address?.trim()
    ) {
      return res.status(400).json({
        message: 'Please provide all customer details',
      })
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: 'Your cart is empty',
      })
    }

    const orderItems = []
    let total = 0

    for (const item of items) {
      if (
        !item.productId ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message: 'Invalid cart item',
        })
      }

      if (!/^[a-fA-F0-9]{24}$/.test(item.productId)) {
        return res.status(400).json({
          message: 'Invalid product ID',
        })
      }

      const product = await Product.findById(item.productId)

      if (!product) {
        return res.status(400).json({
          message: 'A product in your cart no longer exists',
        })
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      })

      total += product.price * item.quantity
    }

    const order = await Order.create({
      customerId,
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
      },
      items: orderItems,
      total,
    })

    res.status(201).json({
      message: 'Order placed successfully',
      orderId: order._id,
      total: order.total,
      status: order.status,
    })
  } catch (error) {
    console.error('Create order error:', error)

    res.status(500).json({
      message: 'Could not place order',
    })
  }
})



app.post('/api/contact-messages', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body

    if (!name?.trim()) {
      return res.status(400).json({
        message: 'Please enter your name',
      })
    }

    if (!message?.trim()) {
      return res.status(400).json({
        message: 'Please enter your message',
      })
    }

    const cleanEmail = email?.trim() || ''
    const cleanPhone = phone?.trim() || ''

    if (!cleanEmail && !cleanPhone) {
      return res.status(400).json({
        message: 'Please provide either your email or phone number',
      })
    }

    if (cleanPhone && !/^[0-9]{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        message: 'Please enter a valid 10-digit phone number',
      })
    }

    const contactMessage = await ContactMessage.create({
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      message: message.trim(),
    })

    res.status(201).json({
      message: 'Your message has been sent successfully!',
      messageId: contactMessage._id,
    })
  } catch (error) {
    console.error('Contact message error:', error)

    res.status(500).json({
      message: 'Could not send your message. Please try again.',
    })
  }
})



app.get('/api/customer/orders', verifyCustomer, async (req, res) => {
    try {
        const orders = await Order.find({
            customerId: req.customer.id,
        }).sort({ createdAt: -1 })

        res.json(orders)
    } catch (error) {
        console.error('Customer orders error:', error)

        res.status(500).json({
            message: 'Could not load your orders',
        })
    }
})



app.get('/api/admin/contact-messages', verifyAdmin, async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 })
    res.json(messages)
  } catch (error) {
    console.error('Fetch messages error:', error)
    res.status(500).json({ message: 'Could not fetch messages' })
  }
})


app.patch('/api/admin/contact-messages/:id/status', verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body

    if (!['New', 'Read', 'Replied'].includes(status)) {
      return res.status(400).json({ message: 'Invalid message status' })
    }

    const updatedMessage = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )

    if (!updatedMessage) {
      return res.status(404).json({ message: 'Message not found' })
    }

    res.json(updatedMessage)
  } catch (error) {
    console.error('Update message error:', error)
    res.status(500).json({ message: 'Could not update message status' })
  }
})


app.delete('/api/admin/contact-messages/:id', verifyAdmin, async (req, res) => {
  try {
    const deletedMessage = await ContactMessage.findByIdAndDelete(req.params.id)

    if (!deletedMessage) {
      return res.status(404).json({ message: 'Message not found' })
    }

    res.json({ message: 'Message deleted successfully' })
  } catch (error) {
    console.error('Delete message error:', error)
    res.status(500).json({ message: 'Could not delete message' })
  }
})


app.get('/api/orders', verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    res.json(orders)
  } catch (error) {
    console.error('Fetch orders error:', error)
    res.status(500).json({ message: 'Failed to fetch orders' })
  }
})

app.patch('/api/orders/:id/status', verifyAdmin, async (req, res) => {
  try {
    const allowedStatuses = [
      'Placed',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled',
    ]

    const { status } = req.body

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' })
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )

    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    res.json(order)
  } catch (error) {
    console.error('Update order status error:', error)
    res.status(500).json({ message: 'Failed to update order status' })
  }
})




app.delete('/api/orders/:id', verifyAdmin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)

    if (!order) {
      return res.status(404).json({
        message: 'Order not found',
      })
    }

    if (!['Delivered', 'Cancelled'].includes(order.status)) {
      return res.status(400).json({
        message: 'Only Delivered or Cancelled orders can be deleted',
      })
    }

    await Order.findByIdAndDelete(req.params.id)

    res.json({
      message: 'Order deleted successfully',
    })
  } catch (error) {
    console.error('Delete order error:', error)
    res.status(500).json({
      message: 'Failed to delete order',
    })
  }
})



app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body

    if (
      !username ||
      !password ||
      username !== process.env.ADMIN_USERNAME ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return res.status(401).json({
        message: 'Invalid username or password',
      })
    }

    const token = jwt.sign(
      { role: 'admin', username },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    )

    res.json({
      message: 'Login successful',
      token,
      username,
    })
  } catch (error) {
    console.error('Admin login error:', error)
    res.status(500).json({ message: 'Login failed' })
  }
})







app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, phone, password } = req.body

        if (!name?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                message: 'Please fill all required fields',
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must be at least 6 characters',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const existingCustomer = await Customer.findOne({
            email: normalizedEmail,
        })

        if (existingCustomer) {
            return res.status(409).json({
                message: 'Email already registered',
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const customer = await Customer.create({
            name: name.trim(),
            email: normalizedEmail,
            phone: phone?.trim() || '',
            password: hashedPassword,
        })

        const token = jwt.sign(
            { id: customer._id, role: 'customer' },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        )

        res.status(201).json({
            message: 'Registration successful',
            token,
            customer: {
                id: customer._id,
                name: customer.name,
                email: customer.email,
                phone: customer.phone,
            },
        })
    } catch (error) {
        console.error('Customer register error:', error)

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already registered',
            })
        }

        res.status(500).json({
            message: 'Registration failed',
        })
    }
})



app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email?.trim() || !password) {
            return res.status(400).json({
                message: 'Please enter email and password',
            })
        }

        const customer = await Customer.findOne({
            email: email.trim().toLowerCase(),
        }).select('+password')

        if (!customer) {
            return res.status(401).json({
                message: 'Invalid email or password',
            })
        }

        const isMatch = await bcrypt.compare(
            password,
            customer.password
        )

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password',
            })
        }


        await CustomerLogin.create({
            customer: customer._id,
            email: customer.email,
            loginAt: new Date(),
        })

        const token = jwt.sign(
            { id: customer._id, role: 'customer' },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        )

        res.json({
            message: 'Login successful',
            token,
            customer: {
                id: customer._id,
                name: customer.name,
                email: customer.email,
                phone: customer.phone,
            },
        })
    } catch (error) {
        console.error('Customer login error:', error)

        res.status(500).json({
            message: 'Login failed',
        })
    }
})



app.delete('/api/customer/account', verifyCustomer, async (req, res) => {
    try {
        const { password } = req.body

        if (!password) {
            return res.status(400).json({
                message: 'Please enter your password',
            })
        }

        const customer = await Customer.findById(req.customer.id)
            .select('+password')

        if (!customer) {
            return res.status(404).json({
                message: 'Customer not found',
            })
        }

        const isMatch = await bcrypt.compare(
            password,
            customer.password
        )

        if (!isMatch) {
            return res.status(400).json({
                message: 'Incorrect password',
            })
        }

        await CustomerLogin.deleteMany({
            customer: customer._id,
        })

        await Customer.findByIdAndDelete(customer._id)

        res.json({
            message: 'Your account has been deleted successfully',
        })
    } catch (error) {
        console.error('Customer account deletion error:', error)

        res.status(500).json({
            message: 'Could not delete your account',
        })
    }
})



app.get('/api/admin/customers', verifyAdmin, async (req, res) => {
    try {
        const customers = await Customer.find()
            .select('-password')
            .sort({ createdAt: -1 })

        res.json(customers)
    } catch (error) {
        console.error('Load customers error:', error)

        res.status(500).json({
            message: 'Could not load customers',
        })
    }
})



app.get('/api/admin/customer-login-history', verifyAdmin, async (req, res) => {
    try {
        const history = await CustomerLogin.find()
            .populate('customer', 'name email phone')
            .sort({ loginAt: -1 })
            .limit(500)

        res.json(history)
    } catch (error) {
        console.error('Customer login history error:', error)

        res.status(500).json({
            message: 'Could not load customer login history',
        })
    }
})



app.delete('/api/admin/customers/:id', verifyAdmin, async (req, res) => {
    try {
        const customer = await Customer.findByIdAndDelete(req.params.id)

        if (!customer) {
            return res.status(404).json({
                message: 'Customer not found',
            })
        }


        await CustomerLogin.deleteMany({
            customer: customer._id,
        })

        res.json({
            message: 'Customer account deleted successfully',
        })
    } catch (error) {
        console.error('Delete customer error:', error)

        res.status(500).json({
            message: 'Could not delete customer',
        })
    }
})


const reviewUploadDir = path.join(__dirname, 'uploads', 'reviews')

fs.mkdirSync(reviewUploadDir, { recursive: true })

const reviewStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, reviewUploadDir)
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`
    cb(null, filename)
  },
})

const uploadReviewImage = multer({
  storage: reviewStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Please upload an image file'))
    }
  },
})

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))



app.get('/api/products/:id/reviews', async (req, res) => {

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID' })
  }

  try {
    const reviews = await Review.find({
      product: req.params.id,
    }).sort({ createdAt: -1 })

    res.json(reviews)
  } catch (error) {
    console.error('Fetch reviews error:', error)
    res.status(400).json({ message: 'Unable to fetch reviews' })
  }
})


app.post(
  '/api/products/:id/reviews',
  uploadReviewImage.single('image'),
  async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID' })
    }
    try {
      const { customerName, rating, comment } = req.body
      const numericRating = Number(rating)

      if (!customerName?.trim() || !comment?.trim()) {
        return res.status(400).json({
          message: 'Name and review comment are required',
        })
      }

      if (
        !Number.isInteger(numericRating) ||
        numericRating < 1 ||
        numericRating > 5
      ) {
        return res.status(400).json({
          message: 'Rating must be between 1 and 5',
        })
      }

      const product = await Product.findById(req.params.id)

      if (!product) {
        return res.status(404).json({ message: 'Product not found' })
      }

      const review = await Review.create({
        product: product._id,
        customerName: customerName.trim(),
        rating: numericRating,
        comment: comment.trim(),
        image: req.file ? `/uploads/reviews/${req.file.filename}` : '',
      })

      res.status(201).json({
        message: 'Review submitted successfully',
        review,
      })
    } catch (error) {
      console.error('Create review error:', error)
      res.status(400).json({ message: 'Unable to submit review' })
    }
  }
)

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})