import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import ProductCard from '../components/ProductCard';

// Dummy data for testing layout
const DUMMY_PRODUCTS = [
    { _id: '1', name: 'Premium Espresso Machine', price: 299.99, category: 'Wedding', rating: 4.8, images: ['https://placehold.co/600x600/fecdd3/881337?text=Espresso'] },
    { _id: '2', name: 'Luxury Scented Candle Set', price: 45.00, category: 'Valentine', rating: 4.5, images: ['https://placehold.co/600x600/fce7f3/9d174d?text=Candles'] },
    { _id: '3', name: 'Personalized Leather Wallet', price: 65.50, category: 'Birthday', rating: 4.9, images: ['https://placehold.co/600x600/fbcfe8/be185d?text=Wallet'] },
    { _id: '4', name: 'Handcrafted Chocolate Box', price: 35.00, category: 'Anniversary', rating: 4.7, images: ['https://placehold.co/600x600/f9a8d4/db2777?text=Chocolate'] },
    { _id: '5', name: 'Crystal Wine Glasses Set', price: 120.00, category: 'Wedding', rating: 4.9, images: ['https://placehold.co/600x600/f472b6/e11d48?text=Glasses'] },
    { _id: '6', name: 'Baby Keepsake Memory Box', price: 40.00, category: 'Baby Shower', rating: 4.6, images: ['https://placehold.co/600x600/fb7185/be123c?text=Keepsake'] },
    { _id: '7', name: 'Graduation Pen & Journal', price: 55.00, category: 'Graduation', rating: 4.4, images: ['https://placehold.co/600x600/e11d48/ffffff?text=Pen+Set'] },
    { _id: '8', name: 'Gourmet Gift Basket', price: 85.00, category: 'New Year', rating: 4.8, images: ['https://placehold.co/600x600/be123c/ffffff?text=Basket'] },
];

const Store = () => {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Topbar />

            <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8 relative">
                <Sidebar />

                <main className="flex-1">
                    <div className="mb-8 flex justify-between items-end">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                                Discover Gifts
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">
                                Showing {DUMMY_PRODUCTS.length} curated products
                            </p>
                        </div>
                    </div>

                    {/* Product Grid - 4 items per row on large screens */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                        {DUMMY_PRODUCTS.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Store;
