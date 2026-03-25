import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { MessageSquare, Mail, User, Clock, CheckCircle, Circle, Trash2, Filter, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';

/**
 * AdminFeedbacks Component
 * Allows administrators to read and manage contact inquiries embedded from the 
 * ContactUs page. Support tickets can be marked as read or replied.
 */
const AdminFeedbacks = () => {
    const { user } = useContext(AuthContext);
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    const fetchFeedbacks = async () => {
        if (!user?.token) return;

        try {
            const token = user.token;
            const config = {
                headers: { Authorization: `Bearer ${token}` }
            };
            const { data } = await axios.get('/api/feedbacks', config);
            if (data.success) {
                setFeedbacks(data.data);
            }
        } catch (error) {
            console.error('Fetch error:', error);
            if (error.response?.status !== 401) {
                toast.error('Failed to fetch feedbacks');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?.token) {
            fetchFeedbacks();
        } else if (!user && localStorage.getItem('userInfo')) {
            // Wait for AuthContext to load from localStorage
            return;
        } else {
            setLoading(false);
        }
    }, [user]);

    const handleUpdateStatus = async (id, status) => {
        try {
            const token = user?.token;
            const config = {
                headers: { Authorization: `Bearer ${token}` }
            };
            const { data } = await axios.put(`/api/feedbacks/${id}`, { status }, config);
            if (data.success) {
                toast.success(`Marked as ${status}`);
                fetchFeedbacks();
            }
        } catch (error) {
            toast.error('Update failed');
        }
    };

    const filteredFeedbacks = feedbacks.filter(f =>
        filter === 'all' ? true : f.status === filter
    );

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-rose-500 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Contact Inquiries</h1>
                    <p className="text-slate-500">Manage customer messages and support tickets.</p>
                </div>

                <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-100 shadow-sm">
                    {['all', 'unread', 'read', 'replied'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all capitalize ${filter === f ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {filteredFeedbacks.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-20 flex flex-col items-center text-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-6">
                        <MessageSquare size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">No messages found</h3>
                    <p className="text-slate-500 max-w-sm">When customers reach out via the contact form, their inquiries will appear here.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {filteredFeedbacks.map((feedback) => (
                        <div key={feedback._id} className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex flex-col lg:flex-row justify-between gap-8">
                                <div className="space-y-4 flex-grow">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${feedback.status === 'unread' ? 'bg-rose-100 text-rose-600' :
                                            feedback.status === 'read' ? 'bg-blue-100 text-blue-600' :
                                                'bg-emerald-100 text-emerald-600'
                                            }`}>
                                            {feedback.status}
                                        </span>
                                        <span className="text-slate-300">•</span>
                                        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-semibold">
                                            <Clock size={14} />
                                            {new Date(feedback.createdAt).toLocaleDateString()} at {new Date(feedback.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>

                                    <h3 className="text-xl font-black text-slate-900 tracking-tight">{feedback.subject}</h3>

                                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-slate-600 leading-relaxed italic">
                                        "{feedback.message}"
                                    </div>

                                    <div className="flex flex-wrap gap-6 pt-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                <User size={14} />
                                            </div>
                                            <span className="text-sm font-bold text-slate-700">{feedback.name}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                <Mail size={14} />
                                            </div>
                                            <a href={`mailto:${feedback.email}`} className="text-sm font-semibold text-rose-500 hover:underline">{feedback.email}</a>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-row lg:flex-col gap-3 justify-end items-start">
                                    {feedback.status === 'unread' && (
                                        <button
                                            onClick={() => handleUpdateStatus(feedback._id, 'read')}
                                            className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-all flex items-center gap-2"
                                        >
                                            <CheckCircle size={16} /> Mark Read
                                        </button>
                                    )}
                                    {feedback.status !== 'replied' && (
                                        <button
                                            onClick={() => handleUpdateStatus(feedback._id, 'replied')}
                                            className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-rose-500/20 transition-all flex items-center gap-2"
                                        >
                                            <Mail size={16} /> Mark Replied
                                        </button>
                                    )}
                                    <button
                                        className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all ml-auto lg:ml-0"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminFeedbacks;


