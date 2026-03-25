import React, { useContext, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { Package, ShoppingBag, CreditCard, MessageSquare, Users, LogOut, LayoutDashboard, PartyPopper, Layers } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

/**
 * AdminLayout Component
 * Provides the persistent layout wrapper for the admin dashboard, including 
 * a side navigation menu and top header. It enforces admin-only access control.
 */
const AdminLayout = () => {
    const { user, loading } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading) {
            if (!user || user.role !== 'admin') {
                toast.error('Access Denied: You must be logged in as an admin');
                navigate('/');
            }
        }
    }, [user, loading, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-rose-500 border-t-transparent"></div>
            </div>
        );
    }

    if (!user || user.role !== 'admin') {
        return null;
    }

    const navigation = [
        { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
        { name: 'Products', href: '/admin/products', icon: Package },
        { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
        { name: 'Payments', href: '/admin/payments', icon: CreditCard },
        { name: 'Feedbacks', href: '/admin/feedbacks', icon: MessageSquare },
        { name: 'Users', href: '/admin/users', icon: Users },
        { name: 'Occasions', href: '/admin/occasions', icon: PartyPopper },
        { name: 'Stock', href: '/admin/stock', icon: Layers },
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Persistent Left Sidebar */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-2xl z-20">
                <div className="h-16 flex items-center px-6 border-b border-slate-800">
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-400 to-orange-300">
                        GiftStore Admin
                    </span>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.name}
                                to={item.href}
                                end={item.href === '/admin'} // Exact match for the dashboard root
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                        ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/50'
                                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                    }`
                                }
                            >
                                <Icon size={20} />
                                <span className="font-medium">{item.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all duration-200"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Exit Admin</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area (Dynamic based on route) */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Simple top header for the admin area */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-10">
                    <div className="flex items-center gap-4">
                        <h2 className="text-lg font-semibold text-slate-800">Admin Dashboard</h2>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link
                            to="/"
                            className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-rose-500 transition-colors py-2 px-4 rounded-lg hover:bg-rose-50"
                        >
                            <LayoutDashboard size={18} />
                            Visit Store
                        </Link>
                        <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-700 font-bold">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>

                {/* This Outlet renders the matched child route component (e.g. AdminProducts) */}
                <div className="flex-1 overflow-auto p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
