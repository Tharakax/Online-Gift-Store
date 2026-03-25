const categories = [
    "All Gifts",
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
];

/**
 * Sidebar Component
 * Displays a list of product categories and a price range filter slider.
 * Typically used on the main store page for filtering products.
 */
const Sidebar = ({ selectedCategory, onSelectCategory, maxPrice, setMaxPrice }) => {
    return (
        <aside className="w-64 flex-shrink-0 hidden lg:block">
            <div className="sticky top-24 glass-card p-6">
                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4">
                    Categories
                </h3>
                <ul className="space-y-3">
                    {categories.map((category) => (
                        <li key={category}>
                            <button
                                onClick={() => onSelectCategory(category)}
                                className={`flex justify-between items-center text-sm w-full text-left ${selectedCategory === category
                                    ? "font-semibold text-rose-600"
                                    : "text-slate-600 hover:text-rose-600 transition-colors"
                                    }`}
                            >
                                {category}
                            </button>
                        </li>
                    ))}
                </ul>

                {/* Price filter placeholder */}
                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4 mt-8">
                    Max Price: Rs. {maxPrice}
                </h3>
                <div className="space-y-4">
                    <input
                        type="range"
                        min="0"
                        max="100000"
                        step="500"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(Number(e.target.value))}
                        className="w-full accent-rose-500"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mb-8">
                        <span>Rs. 0</span>
                        <span>Rs. 100,000+</span>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
