const mongoose = require("mongoose");

// Schema for user reviews on a product
const reviewSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        rating: { type: Number, required: true },
        comment: { type: String, required: true },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User"
        },
    },
    { timestamps: true }
);

// Main schema for products available in the store
const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true
        },

        category: [{
            type: String,
            required: true,
            enum: [
                "Birthday",
                "Anniversary",
                "Wedding",
                "Valentine",
                "Christmas",
                "New Year",
                "Graduation",
                "For Boys",
                "For Girls",
                "Unisex",
                "Baby Shower",
                "Other"
            ]
        }],

        images: [
            {
                type: String   // image URL
            }
        ],

        stock: {
            type: Number,
            default: 0
        },

        isFeatured: {
            type: Boolean,
            default: false
        },

        numReviews: {
            type: Number,
            default: 0
        },

        reviews: [reviewSchema],

        rating: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
