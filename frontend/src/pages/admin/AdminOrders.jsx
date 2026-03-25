import { ShoppingBag } from 'lucide-react';

// Admin component for managing and viewing all customer orders
const AdminOrders = () => {
    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Orders Management</h1>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-16 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
                    <ShoppingBag size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">No orders to display</h3>
                <p className="text-slate-500 mb-6 max-w-sm">When customers place orders, they will appear here. Connect to your backend database to manage fulfillments.</p>
            </div>
        </div>
    );
};

export default AdminOrders;
