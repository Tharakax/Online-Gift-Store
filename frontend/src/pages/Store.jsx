import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';

/**
 * Store Component
 * The main product listing page that fetches all items and allows filtering 
 * them by category and maximum price via the Sidebar component.
 */
const Store = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const initialCategory = queryParams.get('category') || "All Gifts";

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState(initialCategory);
    const [maxPrice, setMaxPrice] = useState(1000000);

    useEffect(() => {
        const category = new URLSearchParams(location.search).get('category') || "All Gifts";
        setSelectedCategory(category);
    }, [location.search]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data } = await axios.get('/api/products');
                // Shuffle the products array so they appear in a random order
                const shuffledProducts = (data?.data || []).sort(() => 0.5 - Math.random());
                setProducts(shuffledProducts);
                setLoading(false);
            } catch (err) {
                setError(err.response?.data?.message || err.message);
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const filteredProducts = products.filter(product => {
        // Price Filter
        const matchesPrice = product.price <= maxPrice;

        // Category Filter
        let matchesCategory = true;
        if (selectedCategory !== "All Gifts") {
            matchesCategory = Array.isArray(product.category)
                ? product.category.includes(selectedCategory)
                : product.category === selectedCategory;
        }

        return matchesPrice && matchesCategory;
    });

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Topbar />

            <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8 relative">
                <Sidebar
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                    maxPrice={maxPrice}
                    setMaxPrice={setMaxPrice}
                />

                <main className="flex-1 min-w-0">
                    <div className="mb-8 flex justify-between items-end">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                                {selectedCategory === "All Gifts" ? "Discover All Gifts" : selectedCategory}
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">
                                {loading ? 'Loading products...' : `Showing ${filteredProducts.length} curated products`}
                            </p>
                        </div>
                    </div>

                    {error && <div className="text-red-500 mb-4">{error}</div>}

                    {/* Product Grid */}
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100">
                            <h3 className="text-xl font-bold text-slate-700">No products found</h3>
                            <p className="text-slate-500 mt-2">Try selecting a different category from the filters.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredProducts.map((product) => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </div>
                    )}
                </main>
            </div>

            <Footer />
        </div>
    );
};

export default Store;
