import { Star, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

// Component that renders an individual product card
const ProductCard = ({ product }) => {
    // Access the cart context to enable adding products to the cart
    const { addToCart } = useContext(CartContext);

    return (
        <div className="glass-card group overflow-hidden flex flex-col h-full">
            <Link to={`/product/${product._id}`} className="relative block h-64 overflow-hidden bg-slate-100">
                <img
                    src={product.images && product.images.length > 0 ? product.images[0] : 'https://placehold.co/400x400/f8fafc/94a3b8?text=No+Image'}
                    alt={product.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
                />
                <div className="absolute top-3 right-3 flex flex-col gap-1 items-end">
                    {(Array.isArray(product.category) ? product.category : [product.category]).map((cat, idx) => (
                        <div key={idx} className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold text-slate-700 uppercase tracking-wider shadow-sm">
                            {cat}
                        </div>
                    ))}
                </div>
            </Link>

            {/* Product info section */}
            <div className="p-5 flex flex-col flex-grow">
                <Link to={`/product/${product._id}`}>
                    <h3 className="text-lg font-semibold text-slate-900 mb-1 hover:text-rose-600 transition-colors line-clamp-1">
                        {product.name}
                    </h3>
                </Link>
                <div className="flex items-center gap-1 mb-3">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-medium text-slate-700">{product.rating}</span>
                    <span className="text-xs text-slate-400 ml-1">(12 reviews)</span>
                </div>

                {/* Product price and Add-to-Cart button */}
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
                    <p className="text-xl font-bold text-slate-900">
                        Rs. {product.price ? product.price.toFixed(2) : '0.00'}
                    </p>
                    <button
                        onClick={() => addToCart(product)}
                        className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-rose-600 text-white rounded-full p-2 transition-colors duration-300 shadow-md hover:shadow-lg"
                        title="Add to Cart"
                    >
                        <ShoppingCart size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
