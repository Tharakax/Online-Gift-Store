import { useState, useEffect } from 'react';
import ProductCard from './ProductCard';

/**
 * RandomItemsSlider Component
 * Displays a horizontally scrollable slider of up to 6 randomly selected products.
 * Used as a "Surprise Gifts" or "Recommended" section.
 */
const RandomItemsSlider = ({ products = [] }) => {
    const [randomItems, setRandomItems] = useState([]);

    useEffect(() => {
        if (products.length > 0) {
            // Get 6 random items
            const shuffled = [...products].sort(() => 0.5 - Math.random());
            setRandomItems(shuffled.slice(0, 6));
        }
    }, [products]);

    if (randomItems.length === 0) return null;

    return (
        <div className="mt-20 mb-12">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900 drop-shadow-sm">
                        Surprise Gifts
                    </h2>
                    <p className="mt-2 text-slate-500 font-medium">
                        Handpicked selections just for you
                    </p>
                </div>
            </div>

            {/* Horizontal Scroll Area */}
            <div className="flex overflow-x-auto gap-6 pb-8 snap-x snap-mandatory hide-scrollbar">
                {randomItems.map(item => (
                    <div key={item._id} className="min-w-[280px] sm:min-w-[320px] snap-start hover:scale-[1.02] transition-transform duration-300">
                        <ProductCard product={item} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RandomItemsSlider;
