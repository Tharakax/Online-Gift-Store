import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { ShoppingCart, PartyPopper, Check, Gift, CheckCircle2, Sparkles } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import Topbar from '../components/Topbar';
import ProductCard from '../components/ProductCard';

const OCCASION_TO_CATEGORY = {
    "Birthday": "Birthday",
    "Anniversary": "Anniversary",
    "Wedding": "Wedding",
    "ValentinesDay": "Valentine",
    "MothersDay": "For Girls",
    "FathersDay": "For Boys",
    "OfficeGifts": "Unisex"
};

const getItemsKey = (occasionString) => {
    switch (occasionString) {
        case "Birthday": return "birthdayItems";
        case "Anniversary": return "anniversaryItems";
        case "Wedding": return "weddingItems";
        case "ValentinesDay": return "valentinesDayItems";
        case "MothersDay": return "mothersDayItems";
        case "FathersDay": return "fathersDayItems";
        case "OfficeGifts": return "officeGiftItems";
        default: return "birthdayItems";
    }
};

/**
 * OccasionBuilder Component
 * Allows users to select an occasion, customize a gift bundle with optional add-ons,
 * specify delivery details, and add the curated package to their cart.
 */
const OccasionBuilder = () => {
    const { addToCart } = useContext(CartContext);

    const [occasions, setOccasions] = useState([]);
    const [allProducts, setAllProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // The currently active occasion panel the user is viewing
    const [selectedOccasion, setSelectedOccasion] = useState(null);

    // Track which add-on items the user has 'ticked' for the current occasion
    // Structure: map of item._id (or name) to boolean
    const [selectedAddons, setSelectedAddons] = useState({});

    const [deliveryDate, setDeliveryDate] = useState("");
    const [description, setDescription] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [occasionsRes, productsRes] = await Promise.all([
                    axios.get('/api/occasions'),
                    axios.get('/api/products')
                ]);
                setOccasions(occasionsRes.data.data);
                setAllProducts(productsRes.data.data || []);
            } catch (error) {
                toast.error("Failed to load data. Please try again later.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    // Reset ticks when changing occasions
    useEffect(() => {
        setSelectedAddons({});
        setDeliveryDate("");
        setDescription("");
    }, [selectedOccasion]);

    const handleToggleAddon = (itemName) => {
        setSelectedAddons(prev => ({
            ...prev,
            [itemName]: !prev[itemName]
        }));
    };

    const handleBuyBundle = () => {
        if (!selectedOccasion) return;

        if (!deliveryDate) {
            toast.error("Please provide a delivery date for this occasion.");
            return;
        }

        const itemsKey = getItemsKey(selectedOccasion.occasion);
        const availableItems = selectedOccasion[itemsKey] || [];

        // Filter for exactly what they checked
        const chosenItems = availableItems.filter(item => selectedAddons[item.name]);

        // Calculate the total bundle price
        const addonsTotal = chosenItems.reduce((sum, item) => sum + item.price, 0);
        const totalPrice = (selectedOccasion.basePrice || 0) + addonsTotal;

        // Create a descriptive string for what this is
        let bundleCategoryStr = `Base Occasion Bundle`;
        if (chosenItems.length > 0) {
            bundleCategoryStr += ` + ${chosenItems.map(i => i.name).join(', ')}`;
        }

        const bundleProduct = {
            _id: `occ-bundle-${selectedOccasion._id}-${Date.now()}`,
            name: `${selectedOccasion.occasion} Gift Bundle`,
            price: totalPrice,
            image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=500&auto=format&fit=crop",
            category: bundleCategoryStr,
            deliveryDate: deliveryDate,
            message: description
        };

        addToCart(bundleProduct);

        // Option to reset or go back
        setSelectedOccasion(null);
        setSelectedAddons({});

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Calculate current running total for the active configuration
    const calculateCurrentTotal = () => {
        if (!selectedOccasion) return 0;
        const itemsKey = getItemsKey(selectedOccasion.occasion);
        const items = selectedOccasion[itemsKey] || [];
        let total = selectedOccasion.basePrice || 0;

        items.forEach(item => {
            if (selectedAddons[item.name]) {
                total += item.price;
            }
        });

        return total;
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Topbar />

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-rose-100 text-rose-500 rounded-full mb-4 shadow-sm">
                        <PartyPopper size={32} />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-4">
                        Curate Your Custom Gift
                    </h1>
                    <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                        Pick an occasion and select the perfect complimentary items to build a personalized bundle.
                    </p>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent flex rounded-full animate-spin"></div>
                    </div>
                ) : occasions.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100">
                        <Gift size={48} className="mx-auto text-slate-300 mb-4" />
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">No Occasions Configured</h2>
                        <p className="text-slate-500">We're updating our seasonal offerings. Check back soon!</p>
                    </div>
                ) : !selectedOccasion ? (
                    /* The "Big Cards" Grid View */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in zoom-in-95 duration-500">
                        {occasions.map((occ) => (
                            <button
                                key={occ._id}
                                onClick={() => setSelectedOccasion(occ)}
                                className="group bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:border-rose-100 transition-all text-left relative overflow-hidden flex flex-col items-center justify-center aspect-square"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-rose-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

                                <div className="w-20 h-20 bg-slate-50 group-hover:bg-rose-100 rounded-full flex items-center justify-center mb-6 transition-colors shadow-inner">
                                    <Gift size={32} className="text-slate-400 group-hover:text-rose-500 transition-colors" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-800 mb-2 group-hover:text-slate-900 z-10">{occ.occasion}</h3>

                                <div className="mt-auto pt-4 flex flex-col items-center gap-1 z-10 w-full border-t border-slate-50">
                                    <span className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Starting At</span>
                                    <span className="text-xl font-bold text-emerald-500">
                                        Rs. {occ.basePrice ? occ.basePrice.toFixed(2) : "0.00"}
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                ) : (
                    /* The Configuration Builder View */
                    <div className="animate-in fade-in slide-in-from-bottom-8 duration-500 max-w-4xl mx-auto">
                        <button
                            onClick={() => setSelectedOccasion(null)}
                            className="mb-8 text-sm font-bold text-slate-500 hover:text-rose-500 flex items-center gap-2 transition-colors uppercase tracking-widest"
                        >
                            ← Back to Occasions
                        </button>

                        <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-slate-900/5 border border-slate-100 overflow-hidden relative">
                            {/* Decorative background flare */}
                            <div className="absolute -top-40 -right-40 w-96 h-96 bg-rose-400/10 blur-3xl rounded-full pointer-events-none"></div>

                            <div className="relative z-10">
                                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-8 border-b border-slate-100">
                                    <div>
                                        <h2 className="text-4xl font-extrabold text-slate-900 mb-3">{selectedOccasion.occasion}</h2>
                                        <p className="text-slate-500 text-lg">Customize your standard package with special add-ons.</p>
                                    </div>
                                    <div className="bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100 flex flex-col items-end">
                                        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Base Price</span>
                                        <span className="text-3xl font-bold text-emerald-500">Rs. {(selectedOccasion.basePrice || 0).toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className="mb-10">
                                    <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                        <CheckCircle2 className="text-rose-500" />
                                        Select Optional Add-ons
                                    </h3>

                                    {(() => {
                                        const itemsKey = getItemsKey(selectedOccasion.occasion);
                                        const items = selectedOccasion[itemsKey] || [];

                                        if (items.length === 0) {
                                            return (
                                                <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100 text-center">
                                                    <p className="text-slate-500 font-medium">No special add-ons are available for this occasion yet.</p>
                                                </div>
                                            );
                                        }

                                        return (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {items.map((item, index) => {
                                                    const isSelected = selectedAddons[item.name];
                                                    return (
                                                        <button
                                                            key={index}
                                                            onClick={() => handleToggleAddon(item.name)}
                                                            className={`flex items-center justify-between p-5 rounded-2xl border-2 text-left transition-all ${isSelected
                                                                ? 'border-rose-500 bg-rose-50/50 shadow-md shadow-rose-500/10'
                                                                : 'border-slate-100 bg-white hover:border-slate-200'
                                                                }`}
                                                        >
                                                            <div className="flex items-center gap-4">
                                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors ${isSelected ? 'bg-rose-500 border-rose-500 text-white' : 'border-slate-300 transparent'
                                                                    }`}>
                                                                    {isSelected && <Check size={14} strokeWidth={3} />}
                                                                </div>
                                                                <span className={`font-semibold text-lg ${isSelected ? 'text-slate-900' : 'text-slate-600'}`}>
                                                                    {item.name}
                                                                </span>
                                                            </div>
                                                            <span className="font-bold text-slate-500">
                                                                + Rs. {item.price.toFixed(2)}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        );
                                    })()}
                                </div>

                                {/* Delivery Details Form */}
                                <div className="mb-10 bg-slate-50 p-8 rounded-3xl border border-slate-100">
                                    <h3 className="text-xl font-bold text-slate-800 mb-6">Delivery Details</h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-2">Delivery Date *</label>
                                            <input
                                                type="date"
                                                value={deliveryDate}
                                                onChange={(e) => setDeliveryDate(e.target.value)}
                                                min={new Date().toISOString().split('T')[0]}
                                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-2">Special Message / Notes</label>
                                            <textarea
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                                placeholder="Add a custom greeting or delivery instructions..."
                                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white resize-none h-32"
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-900 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
                                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>

                                    <div className="relative z-10 text-center md:text-left">
                                        <p className="text-slate-400 font-semibold uppercase tracking-widest text-sm mb-1">Total Bundle Price</p>
                                        <p className="text-4xl font-black text-rose-400">Rs. {calculateCurrentTotal().toFixed(2)}</p>
                                    </div>

                                    <button
                                        onClick={handleBuyBundle}
                                        className="relative z-10 w-full md:w-auto px-10 py-5 bg-rose-500 hover:bg-rose-400 text-white text-lg font-bold rounded-2xl flex items-center justify-center gap-3 transition-colors shadow-xl shadow-rose-500/20 active:scale-95"
                                    >
                                        <ShoppingCart size={22} />
                                        Add to Cart
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Suggested Products Section */}
                        {(() => {
                            const mappedCategory = OCCASION_TO_CATEGORY[selectedOccasion.occasion];
                            const suggestedProducts = allProducts.filter(product => {
                                if (!mappedCategory) return false;
                                return Array.isArray(product.category)
                                    ? product.category.includes(mappedCategory)
                                    : product.category === mappedCategory;
                            }).slice(0, 4); // Show up to 4 suggestions

                            if (suggestedProducts.length === 0) return null;

                            return (
                                <div className="mt-20 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
                                    <div className="flex items-center gap-3 mb-8">
                                        <div className="w-12 h-12 bg-rose-100 text-rose-500 rounded-2xl flex items-center justify-center shadow-sm">
                                            <Sparkles size={24} />
                                        </div>
                                        <div>
                                            <h2 className="text-3xl font-bold text-slate-900">Recommended Gifts</h2>
                                            <p className="text-slate-500">Handpicked items perfect for a {selectedOccasion.occasion}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                        {suggestedProducts.map((product) => (
                                            <ProductCard key={product._id} product={product} />
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                )}
            </main>
        </div>
    );
};

export default OccasionBuilder;
