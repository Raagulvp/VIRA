const mongoose = require('mongoose')

const customerLoginSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            required: true,
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        loginAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
)

module.exports = mongoose.model('CustomerLogin', customerLoginSchema)