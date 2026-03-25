import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Users, Edit2, Trash2, X, Shield, User as UserIcon, Calendar, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';

/**
 * AdminUsers Component
 * Allows administrators to monitor registered accounts, modify user access roles 
 * (promoting to admin or demoting to customer), and remove users from the system.
 */
const AdminUsers = () => {
    const { user: currentUser } = useContext(AuthContext);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal states
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Current record states
    const [selectedUser, setSelectedUser] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    // Form State (for role change)
    const [editRole, setEditRole] = useState('');

    const fetchUsers = async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            const { data } = await axios.get('/api/users', config);
            setUsers(data.data);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (currentUser) {
            fetchUsers();
        }
    }, [currentUser]);

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if (!selectedUser) return;

        setIsSaving(true);
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            await axios.put(`/api/users/${selectedUser._id}`, { role: editRole }, config);
            toast.success('User role updated successfully');
            setIsEditModalOpen(false);
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error updating user');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!selectedUser) return;

        setIsSaving(true);
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            await axios.delete(`/api/users/${selectedUser._id}`, config);
            toast.success('User removed from system');
            setIsDeleteModalOpen(false);
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete user');
        } finally {
            setIsSaving(false);
        }
    };

    const openEdit = (user) => {
        setSelectedUser(user);
        setEditRole(user.role);
        setIsEditModalOpen(true);
    };

    const openDelete = (user) => {
        setSelectedUser(user);
        setIsDeleteModalOpen(true);
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Users & Accounts</h1>
                    <p className="text-slate-500 mt-1">Manage system administrators and customer accounts.</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
                    <div className="w-10 h-10 bg-rose-50 rounded-lg flex items-center justify-center text-rose-600">
                        <Users size={20} />
                    </div>
                    <div>
                        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Users</div>
                        <div className="text-xl font-bold text-slate-900">{users.length}</div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {loading ? (
                    <div className="p-16 flex justify-center">
                        <div className="animate-spin h-8 w-8 border-b-2 border-rose-600 rounded-full"></div>
                    </div>
                ) : users.length === 0 ? (
                    <div className="p-16 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
                            <Users size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-700 mb-2">No users found</h3>
                        <p className="text-slate-500">Wait for users to register or check your connection.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">User Details</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Role</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Joined Date</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.map((u) => (
                                    <tr key={u._id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm ${u.role === 'admin' ? 'bg-gradient-to-br from-indigo-500 to-indigo-700' : 'bg-gradient-to-br from-rose-400 to-rose-600'}`}>
                                                    {u.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-slate-900 flex items-center gap-2">
                                                        {u.name}
                                                        {u._id === currentUser._id && (
                                                            <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200 uppercase tracking-tighter">You</span>
                                                        )}
                                                    </div>
                                                    <div className="text-sm text-slate-500 flex items-center gap-1">
                                                        <Mail size={12} />
                                                        {u.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${u.role === 'admin'
                                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                                                : 'bg-slate-50 text-slate-600 border border-slate-200'
                                                }`}>
                                                {u.role === 'admin' ? <Shield size={12} /> : <UserIcon size={12} />}
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-slate-600 flex items-center gap-1.5">
                                                <Calendar size={14} className="text-slate-400" />
                                                {new Date(u.createdAt).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                                                Active
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => openEdit(u)}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 bg-white hover:bg-indigo-50 border border-transparent hover:border-indigo-100 rounded-lg transition-all"
                                                    title="Change Role"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                {u._id !== currentUser._id && (
                                                    <button
                                                        onClick={() => openDelete(u)}
                                                        className="p-2 text-slate-400 hover:text-red-600 bg-white hover:bg-red-50 border border-transparent hover:border-red-100 rounded-lg transition-all"
                                                        title="Remove User"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Edit Role Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h2 className="text-2xl font-bold text-slate-900">Modify User Role</h2>
                            <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-700 p-2">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="p-8 space-y-6">
                            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="w-12 h-12 rounded-full bg-rose-500 flex items-center justify-center text-white font-bold text-xl">
                                    {selectedUser?.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1">
                                    <div className="font-bold text-slate-900">{selectedUser?.name}</div>
                                    <div className="text-sm text-slate-500">{selectedUser?.email}</div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider">Select Access Level</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <label className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all cursor-pointer group ${editRole === 'customer' ? 'border-rose-500 bg-rose-50' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
                                        <input
                                            type="radio" name="role" value="customer"
                                            checked={editRole === 'customer'}
                                            onChange={(e) => setEditRole(e.target.value)}
                                            className="hidden"
                                        />
                                        <UserIcon size={24} className={editRole === 'customer' ? 'text-rose-600' : 'text-slate-400 group-hover:text-slate-600'} />
                                        <span className={`mt-2 font-bold ${editRole === 'customer' ? 'text-rose-700' : 'text-slate-500'}`}>Customer</span>
                                    </label>
                                    <label className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all cursor-pointer group ${editRole === 'admin' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
                                        <input
                                            type="radio" name="role" value="admin"
                                            checked={editRole === 'admin'}
                                            onChange={(e) => setEditRole(e.target.value)}
                                            className="hidden"
                                        />
                                        <Shield size={24} className={editRole === 'admin' ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'} />
                                        <span className={`mt-2 font-bold ${editRole === 'admin' ? 'text-indigo-700' : 'text-slate-500'}`}>Admin</span>
                                    </label>
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button" onClick={() => setIsEditModalOpen(false)}
                                    className="flex-1 px-6 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit" disabled={isSaving}
                                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-slate-200 disabled:opacity-70"
                                >
                                    {isSaving ? 'Updating...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-center border border-slate-200">
                        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600">
                            <Trash2 size={40} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Remove User</h2>
                        <p className="text-slate-600 mb-8 leading-relaxed">
                            Are you sure you want to remove <span className="font-bold text-slate-900">{selectedUser?.name}</span>? This will permanently delete their account and history from the GiftStore system.
                        </p>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                disabled={isSaving}
                                className="flex-1 px-6 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteConfirm}
                                disabled={isSaving}
                                className="flex-1 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-red-200 transition-all disabled:opacity-70"
                            >
                                {isSaving ? 'Removing...' : 'Permanently Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUsers;
