const Product = require('../models/productModel');

// Create a new product in the database
const createProduct = async (productData) => {
    const product = new Product(productData);
    return await product.save();
};

// Retrieve all products from the database
const getAllProducts = async () => {
    return await Product.find({});
};

// Retrieve a specific product by its ID
const getProductById = async (id) => {
    return await Product.findById(id);
};

// Update an existing product by its ID
const updateProduct = async (id, updateData) => {
    return await Product.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
};

// Delete a product from the database by its ID
const deleteProduct = async (id) => {
    return await Product.findByIdAndDelete(id);
};

module.exports = {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
};
