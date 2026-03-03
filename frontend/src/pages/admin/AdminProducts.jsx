import { PackagePlus } from 'lucide-react';

const AdminProducts = () => {
    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Products Catalog</h1>
                <button className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-colors shadow-lg shadow-rose-200">
                    <PackagePlus size={20} />
                    Add Product
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-16 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
                        <PackagePlus size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-700 mb-2">No products to display</h3>
                    <p className="text-slate-500 mb-6 max-w-sm">Products management table goes here. Connect to your backend API to list, edit, and delete products.</p>
                </div>
            </div>
        </div>
    );
};

export default AdminProducts;
