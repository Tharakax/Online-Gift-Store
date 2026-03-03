import { useState, useEffect } from 'react';
import axios from 'axios';
import Topbar from '../components/Topbar';
import HeroSlider from '../components/HeroSlider';
import RandomItemsSlider from '../components/RandomItemsSlider';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data } = await axios.get('/api/products');
                setProducts(data?.data || []);
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch products:", err);
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-rose-50 flex flex-col font-sans">
            <Topbar />

            <main className="flex-1 w-full flex flex-col items-center">
                {/* Hero Section with Decorative Elements */}
                <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 relative">
                    {/* Decorative floating elements */}
                    <div className="absolute top-20 left-0 w-20 h-20 bg-rose-200 rounded-full opacity-20 blur-3xl"></div>
                    <div className="absolute top-40 right-0 w-32 h-32 bg-amber-200 rounded-full opacity-20 blur-3xl"></div>

                    {loading ? (
                        <div className="w-full h-[60vh] bg-gradient-to-r from-rose-100 to-amber-100 animate-pulse rounded-3xl mb-12 flex items-center justify-center shadow-xl">
                            <div className="animate-spin rounded-full h-16 w-16 border-4 border-rose-200 border-t-rose-600"></div>
                        </div>
                    ) : products.length > 0 ? (
                        <div className="relative">
                            <div className="absolute -top-6 -left-6 w-24 h-24 bg-rose-100 rounded-full opacity-60 z-0"></div>
                            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-amber-100 rounded-full opacity-60 z-0"></div>
                            <div className="relative z-10">
                                <HeroSlider items={products.slice(0, 5)} />
                            </div>
                        </div>
                    ) : null}
                </div>

                {/* Enhanced Promotional Banner Section */}
                <section className="w-full bg-gradient-to-r from-rose-100 via-amber-50 to-rose-100 py-20 my-16 shadow-lg border-y border-rose-200 relative overflow-hidden">
                    {/* Decorative pattern */}
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-0 left-0 w-64 h-64 bg-rose-300 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                        <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-300 rounded-full translate-x-1/3 translate-y-1/3"></div>
                    </div>

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                        <span className="inline-block px-4 py-1 bg-rose-200 text-rose-800 rounded-full text-sm font-semibold mb-6 shadow-sm">
                            ✨ New Collection Available
                        </span>
                        <h2 className="text-4xl md:text-6xl font-bold mb-4">
                            <span className="text-rose-900">Welcome to </span>
                            <span className="bg-gradient-to-r from-rose-600 to-amber-600 bg-clip-text text-transparent">
                                HappyMoments
                            </span>
                        </h2>
                        <p className="text-lg md:text-xl text-gray-700 max-w-2xl mx-auto mb-8 leading-relaxed">
                            Discover the perfect gift for your loved ones. We curate the finest selections
                            to make every moment unforgettable. From timeless classics to unique treasures.
                        </p>

                        {/* Feature badges */}
                        <div className="flex flex-wrap justify-center gap-4 mb-8">
                            <span className="px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full text-sm text-rose-700 shadow-sm">
                                🎁 Free Gift Wrapping
                            </span>
                            <span className="px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full text-sm text-rose-700 shadow-sm">
                                🚚 Free Shipping Over $50
                            </span>
                            <span className="px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full text-sm text-rose-700 shadow-sm">
                                💝 Personalized Messages
                            </span>
                        </div>

                        <Link
                            to="/store"
                            className="group inline-flex items-center gap-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white font-semibold px-10 py-4 rounded-full transition-all transform hover:-translate-y-1 shadow-lg hover:shadow-xl"
                        >
                            Shop All Collections
                            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </Link>
                    </div>
                </section>

                {/* Random Items Slideshow with Enhanced Styling */}
                <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
                    {!loading && products.length > 0 && (
                        <div className="relative">
                            {/* Section header */}
                            <div className="text-center mb-8">
                                <h3 className="text-2xl md:text-3xl font-bold text-rose-900 mb-2">
                                    You Might Also Like
                                </h3>
                                <p className="text-gray-600">
                                    Hand-picked selections just for you
                                </p>
                            </div>

                            <div className="relative">
                                {/* Decorative side elements */}
                                <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-rose-100 rounded-full opacity-50"></div>
                                <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-amber-100 rounded-full opacity-50"></div>

                                <RandomItemsSlider products={products} />
                            </div>
                        </div>
                    )}
                </div>

                {/* New: Benefits Section */}
                {!loading && products.length > 0 && (
                    <section className="w-full bg-white py-12 mb-12">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                                        </svg>
                                    </div>
                                    <h4 className="font-semibold text-rose-900 mb-2">Curated Selection</h4>
                                    <p className="text-sm text-gray-600">Every item hand-picked for quality and uniqueness</p>
                                </div>
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                    </div>
                                    <h4 className="font-semibold text-rose-900 mb-2">Fast Delivery</h4>
                                    <p className="text-sm text-gray-600">Quick and reliable shipping to your doorstep</p>
                                </div>
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                                        </svg>
                                    </div>
                                    <h4 className="font-semibold text-rose-900 mb-2">Satisfaction Guaranteed</h4>
                                    <p className="text-sm text-gray-600">30-day returns and gift receipts included</p>
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default Home;