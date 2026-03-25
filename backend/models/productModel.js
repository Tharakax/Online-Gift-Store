const mongoose = require("mongoose");

// Define the schema for a Product in the database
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

        // Array of product image URLs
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

        rating: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

// Export the Product model for use in controllers
module.exports = mongoose.model("Product", productSchema);
