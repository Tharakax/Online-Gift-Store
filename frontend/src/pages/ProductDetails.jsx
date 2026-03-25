import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ShoppingCart, Heart, Star, Share2 } from 'lucide-react';
import Topbar from '../components/Topbar';
import { CartContext } from '../context/CartContext';

/**
 * ProductDetails Component
 * Fetches and displays the full details of a specific product, including image, 
 * pricing, stock status, description, and user reviews. Allows adding to cart.
 */
const ProductDetails = () => {
    const { id } = useParams();
    const { addToCart } = useContext(CartContext);
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const { data } = await axios.get(`/api/products/${id}`);
                setProduct(data.data);
                setLoading(false);
            } catch (err) {
                setError(err.response?.data?.message || err.message);
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col">
                <Topbar />
                <div className="flex-1 flex justify-center items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col">
                <Topbar />
                <div className="flex-1 flex flex-col justify-center items-center">
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Oops! Let's get you back.</h2>
                    <p className="text-slate-500 mb-6">{error || 'Product not found'}</p>
                    <Link to="/" className="bg-rose-600 text-white px-6 py-2 rounded-full hover:bg-rose-700 transition">Return to Store</Link>
                </div>
            </div>
        );
    }

    const productImage = product.images && product.images.length > 0
        ? product.images[0]
        : 'https://placehold.co/1000x1000/f8fafc/94a3b8?text=No+Image+Available';

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Topbar />

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Breadcrumb Navigation */}
                <nav className="mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-rose-600 transition-colors">
                        <ArrowLeft size={16} />
                        Back to Store
                    </Link>
                </nav>

                <div className="bg-white shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden border border-slate-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-0">

                        {/* Image Gallery Section */}
                        <div className="bg-slate-100 aspect-square md:aspect-auto flex items-center justify-center p-8 relative">
                            <div className="absolute top-6 left-6 flex flex-col gap-2 z-10">
                                {(Array.isArray(product.category) ? product.category : [product.category]).map((cat, idx) => (
                                    <span key={idx} className="bg-white/80 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-slate-800 uppercase tracking-widest shadow-sm">
                                        {cat}
                                    </span>
                                ))}
                            </div>
                            <img
                                src={productImage}
                                alt={product.name}
                                className="max-w-full max-h-full object-contain mix-blend-multiply drop-shadow-2xl hover:scale-105 transition-transform duration-700"
                            />
                        </div>

                        {/* Product Info Section */}
                        <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-5 h-5 ${i < Math.floor(product.rating || 0) ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`} />
                                    ))}
                                </div>
                                <span className="text-sm font-medium text-slate-500 ml-2">{product.rating ? product.rating.toFixed(1) : 0} ({product.numReviews || 0} Reviews)</span>
                            </div>

                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
                                {product.name}
                            </h1>

                            <div className="text-4xl font-black text-rose-600 mb-8">
                                Rs. {product.price.toFixed(2)}
                            </div>

                            <p className="text-lg text-slate-600 leading-relaxed mb-10">
                                {product.description}
                            </p>

                            {/* Status Indicator */}
                            <div className="mb-10 flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${product.stock > 0 ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                                <span className="text-sm font-semibold text-slate-700">
                                    {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
                                </span>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={() => addToCart(product)}
                                    disabled={product.stock === 0}
                                    className={`flex-1 text-white px-8 py-4 rounded-full font-bold text-lg flex items-center justify-center gap-3 transition-transform shadow-lg ${product.stock > 0 ? 'bg-slate-900 hover:bg-slate-800 active:scale-95 shadow-slate-900/20' : 'bg-slate-300 cursor-not-allowed'}`}
                                >
                                    <ShoppingCart size={22} />
                                    {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                                </button>
                                <div className="flex gap-4">
                                    <button className="w-14 h-14 bg-white border-2 border-slate-200 hover:border-rose-300 hover:text-rose-500 rounded-full flex items-center justify-center text-slate-600 transition-all active:scale-95">
                                        <Heart size={24} />
                                    </button>
                                    <button className="w-14 h-14 bg-white border-2 border-slate-200 hover:border-blue-300 hover:text-blue-500 rounded-full flex items-center justify-center text-slate-600 transition-all active:scale-95">
                                        <Share2 size={24} />
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Reviews Section */}
                <div className="mt-16">
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Customer Reviews</h2>
                        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm">
                            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                            <span className="font-bold text-slate-900 text-lg">{product.rating ? product.rating.toFixed(1) : '0.0'}</span>
                            <span className="text-slate-400">/ 5.0</span>
                        </div>
                    </div>

                    {product.reviews.length === 0 ? (
                        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                                <Star size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">No reviews yet</h3>
                            <p className="text-slate-500 max-w-sm mx-auto">Be the first to share your thoughts after your order arrives!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {product.reviews.map((review) => (
                                <div key={review._id} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-rose-50 rounded-full flex items-center justify-center text-rose-500 font-bold text-sm">
                                                {review.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-900">{review.name}</h4>
                                                <p className="text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-0.5">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={14} className={i < review.rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-100'} />
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-slate-600 leading-relaxed italic">
                                        "{review.comment}"
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </main>
        </div>
    );
};

export default ProductDetails;
