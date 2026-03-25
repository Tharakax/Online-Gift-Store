// Import essential backend modules
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables from the .env file
dotenv.config();

// Initialize the Express application
const app = express();

// Global Middleware setup
app.use(cors());
app.use(express.json());

// Routes
const productRoutes = require('./routes/productRoutes');
const userRoutes = require('./routes/userRoutes');
const paymentMethodRoutes = require('./routes/paymentMethodRoutes');
const occasionRoutes = require('./routes/occasionRoutes');
const orderRoutes = require('./routes/orderRoutes');

app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/payment-methods', paymentMethodRoutes);
app.use('/api/occasions', occasionRoutes);
app.use('/api/orders', orderRoutes);

// Default API route for health checking
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Start server after DB connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error(`Error starting server: ${error.message}`);
        process.exit(1);
    }
};

startServer();
