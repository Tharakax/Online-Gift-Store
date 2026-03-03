import { Users } from 'lucide-react';

const AdminUsers = () => {
    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Users & Accounts</h1>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-16 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
                    <Users size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">Data not connected</h3>
                <p className="text-slate-500 mb-6 max-w-sm">Connect this view to `/api/users` to display all registered customers and administrators.</p>
            </div>
        </div>
    );
};

export default AdminUsers;
