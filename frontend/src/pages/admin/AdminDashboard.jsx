// Component for the main admin overview displaying general statistics
const AdminDashboard = () => {
    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-3xl font-bold text-slate-900 mb-8">Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Quick Stat Cards */}
                {['Total Sales', 'Active Orders', 'Total Products', 'Total Users'].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <h3 className="text-sm font-medium text-slate-500 mb-2">{stat}</h3>
                        <div className="text-3xl font-black text-slate-800">
                            {i === 0 ? '$12,450' : Math.floor(Math.random() * 500) + 50}
                        </div>
                        <div className="mt-4 text-xs font-medium text-emerald-500 bg-emerald-50 inline-block px-2 py-1 rounded-md">
                            +14% from last month
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminDashboard;
