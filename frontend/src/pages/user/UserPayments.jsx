import { CreditCard, Plus } from 'lucide-react';

const UserPayments = () => {
    return (
        <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-full">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <CreditCard className="text-rose-500" size={24} />
                    Payment Methods
                </h3>
                <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors">
                    <Plus size={16} /> Add New
                </button>
            </div>

            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-400">
                    <CreditCard size={32} />
                </div>
                <h4 className="text-lg font-bold text-slate-900 mb-2">No payment methods saved</h4>
                <p className="text-slate-500 max-w-sm">Add a payment method for faster checkout on your future orders.</p>
            </div>
        </div>
    );
};

export default UserPayments;
