const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },

  category: {
    type: String,
    required: true,
  },

  price: {
    type: Number,
    required: true,
  },

  description: {
    type: String,
    default: '',
  },

  shortDescription: {
    type: String,
    default: '',
  },

  image: {
    type: String,
    default: '',
  },

  images: {
    type: [String],
    default: [],
  },  sizes: {
    type: [String],
    default: [],
  },

  colors: {
    type: [String],
    default: [],
  },
})

module.exports = mongoose.model(
  'Product',
  productSchema,
  'Products'
)