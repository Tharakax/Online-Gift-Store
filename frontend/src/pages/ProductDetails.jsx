import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Heart, Star, Share2 } from 'lucide-react';
import Topbar from '../components/Topbar';

const ProductDetails = () => {
    const { id } = useParams();

    // Dummy product to visualize the layout for now
    const product = {
        _id: id,
        name: 'Placeholder Product Name for ID: ' + id,
        description: 'This is an incredibly detailed description of the product. It boasts premium quality materials, exquisite craftsmanship, and makes for the perfect gift to give anyone on a special occasion. Hand-picked by our curators just for you.',
        price: 99.99,
        category: 'Birthday',
        rating: 4.8,
        stock: 25,
        images: ['https://placehold.co/1000x1000/fecdd3/881337?text=Product+Image']
    };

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
                            <span className="absolute top-6 left-6 bg-white/80 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-slate-800 uppercase tracking-widest shadow-sm">
                                {product.category}
                            </span>
                            <img
                                src={product.images[0]}
                                alt={product.name}
                                className="max-w-full max-h-full object-contain mix-blend-multiply drop-shadow-2xl hover:scale-105 transition-transform duration-700"
                            />
                        </div>

                        {/* Product Info Section */}
                        <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-5 h-5 ${i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`} />
                                    ))}
                                </div>
                                <span className="text-sm font-medium text-slate-500 ml-2">{product.rating} Rating</span>
                            </div>

                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
                                {product.name}
                            </h1>

                            <div className="text-4xl font-black text-rose-600 mb-8">
                                ${product.price.toFixed(2)}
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
                                <button className="flex-1 bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-full font-bold text-lg flex items-center justify-center gap-3 transition-transform active:scale-95 shadow-lg shadow-slate-900/20">
                                    <ShoppingCart size={22} />
                                    Add to Cart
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

            </main>
        </div>
    );
};

export default ProductDetails;
