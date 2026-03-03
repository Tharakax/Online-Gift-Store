import { Package, Search } from 'lucide-react';

const UserOrders = () => {
    return (
        <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-full">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Package className="text-rose-500" size={24} />
                    My Orders
                </h3>
            </div>

            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-400">
                    <Package size={32} />
                </div>
                <h4 className="text-lg font-bold text-slate-900 mb-2">No orders yet</h4>
                <p className="text-slate-500 max-w-sm">When you place an order, it will show up here. Browse our store to discover curated gifts.</p>
            </div>
        </div>
    );
};

export default UserOrders;
