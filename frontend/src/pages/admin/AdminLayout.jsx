import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Package, ShoppingBag, CreditCard, MessageSquare, Users, LogOut, LayoutDashboard, PartyPopper } from 'lucide-react';

// Shared layout component for the admin panel, including the sidebar navigation
const AdminLayout = () => {
    const navigate = useNavigate();

    const navigation = [
        { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
        { name: 'Products', href: '/admin/products', icon: Package },
        { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
        { name: 'Payments', href: '/admin/payments', icon: CreditCard },
        { name: 'Feedbacks', href: '/admin/feedbacks', icon: MessageSquare },
        { name: 'Users', href: '/admin/users', icon: Users },
        { name: 'Occasions', href: '/admin/occasions', icon: PartyPopper },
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
                    <h2 className="text-lg font-semibold text-slate-800">Admin Dashboard</h2>
                    <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-700 font-bold">
                            A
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
