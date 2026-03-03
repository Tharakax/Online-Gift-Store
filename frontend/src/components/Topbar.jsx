import { Search, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

const Topbar = () => {
    return (
        <header className="sticky top-0 z-50 glass border-b border-slate-200 bg-white/80 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2">
                        <div className="bg-rose-500 text-white p-2 rounded-xl shadow-sm">
                            <ShoppingBag size={24} />
                        </div>
                        <span className="font-bold text-xl tracking-tight text-slate-800">
                            HappyMoments
                        </span>
                    </Link>

                    {/* Navigation */}
                    <nav className="hidden md:flex items-center gap-6 font-medium text-slate-600">
                        <Link to="/" className="hover:text-rose-600 transition-colors">Home</Link>
                        <Link to="/store" className="hover:text-rose-600 transition-colors">Shop</Link>
                    </nav>

                    {/* Search Bar */}
                    <div className="flex-1 max-w-sm mx-8 relative hidden lg:block">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search for gifts..."
                            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-full leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 sm:text-sm transition-all duration-300"
                        />
                    </div>

                    {/* Actions placeholder */}
                    <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
                        <button className="hidden sm:block hover:text-rose-600 transition-colors">Sign In</button>
                        <div className="h-8 w-8 bg-slate-100 rounded-full flex items-center justify-center cursor-pointer hover:bg-slate-200 transition-colors relative">
                            <ShoppingBag size={16} />
                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">0</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Topbar;
