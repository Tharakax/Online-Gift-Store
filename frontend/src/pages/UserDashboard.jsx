import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Topbar from '../components/Topbar';
import { User, CreditCard, Package, LogOut, ShoppingBag, Receipt } from 'lucide-react';
import { Outlet, NavLink, Link } from 'react-router-dom';

/**
 * UserDashboard Component
 * The layout wrapper for all user-specific pages (Profile, Orders, Payments).
 * Renders a side navigation menu and handles user sign out.
 */
const UserDashboard = () => {
    const { user, logout } = useContext(AuthContext);

    const navItems = [
        { path: '/dashboard', label: 'Profile', icon: User, exact: true },
        { path: '/dashboard/orders', label: 'My Orders', icon: Package },
        { path: '/dashboard/payments', label: 'Payment Methods', icon: CreditCard },
        { path: '/dashboard/transactions', label: 'Transactions', icon: Receipt },
        { path: '/store', label: 'Store', icon: ShoppingBag, isExternal: true },
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Topbar />
            <div className="flex-1 max-w-6xl w-full mx-auto p-6 py-12 flex flex-col md:flex-row gap-8">
                {/* Sidebar */}
                <div className="md:w-72 flex-shrink-0">
                    <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col items-center mb-6">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 text-white flex items-center justify-center text-3xl font-bold mb-4 shadow-lg shadow-rose-500/20">
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <h2 className="text-lg font-bold text-slate-900">{user?.name}</h2>
                        <p className="text-sm text-slate-500 mb-6">{user?.role === 'admin' ? 'Administrator' : 'Customer'}</p>
                    </div>

                    <div className="bg-white rounded-3xl p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col gap-1">
                        {navItems.map((item, index) => {
                            if (item.isExternal) {
                                return (
                                    <Link
                                        key={index}
                                        to={item.path}
                                        className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors font-medium"
                                    >
                                        <item.icon size={20} />
                                        {item.label}
                                    </Link>
                                );
                            }
                            return (
                                <NavLink
                                    key={index}
                                    to={item.path}
                                    end={item.exact}
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-medium ${isActive
                                            ? 'bg-rose-50 text-rose-600 shadow-sm shadow-rose-100/50'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }`
                                    }
                                >
                                    <item.icon size={20} />
                                    {item.label}
                                </NavLink>
                            );
                        })}

                        <div className="pt-4 mt-2 border-t border-slate-100">
                            <button
                                onClick={logout}
                                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-red-600 hover:bg-red-50 transition-colors font-medium"
                            >
                                <LogOut size={20} />
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
