import { Search, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

const Topbar = () => {
    return (
        <header className="sticky top-0 z-50 glass border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2">
                        <div className="bg-rose-500 text-white p-2 rounded-xl">
                            <ShoppingBag size={24} />
                        </div>
                        <span className="font-bold text-xl tracking-tight text-slate-800">
                            GiftStore
                        </span>
                    </Link>

                    {/* Search Bar */}
                    <div className="flex-1 max-w-lg mx-8 relative hidden sm:block">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search for the perfect gift..."
                            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-full leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 sm:text-sm transition-all duration-300"
                        />
                    </div>

                    {/* Actions placeholder */}
                    <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
                        <button className="hover:text-rose-600 transition-colors">Sign In</button>
                        <div className="h-8 w-8 bg-slate-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-slate-300 transition-colors">
                            <ShoppingBag size={16} />
                            <span className="absolute top-2 right-4 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-rose-600 rounded-full">0</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Topbar;
