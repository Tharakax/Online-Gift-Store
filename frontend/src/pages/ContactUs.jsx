import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageCircle, Clock, CheckCircle2 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Topbar from '../components/Topbar';
import Footer from '../components/Footer';

/**
 * ContactUs Component
 * Provides a form for users to send feedback or inquiries, and displays contact information.
 */
const ContactUs = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data } = await axios.post('/api/feedbacks', formData);
            if (data.success) {
                toast.success('Message sent successfully!');
                setSubmitted(true);
                setFormData({ name: '', email: '', subject: '', message: '' });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const contactInfo = [
        {
            icon: <Phone className="text-rose-500" size={24} />,
            title: "Give us a call",
            detail: "+1 (555) 123-4567",
            sub: "Mon-Fri from 9am to 6pm"
        },
        {
            icon: <Mail className="text-blue-500" size={24} />,
            title: "Send us an email",
            detail: "hello@happymoments.com",
            sub: "We'll respond within 24 hours"
        },
        {
            icon: <MapPin className="text-amber-500" size={24} />,
            title: "Visit our studio",
            detail: "123 Gifting Lane, Creative Suite 101",
            sub: "San Francisco, CA 94103"
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Topbar />

            <main className="flex-grow py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-16">
                        <span className="inline-block px-4 py-1.5 mb-6 text-sm font-bold tracking-widest text-rose-500 uppercase bg-rose-50 rounded-full border border-rose-100">
                            Get in Touch
                        </span>
                        <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 tracking-tight">
                            We'd Love to <span className="text-rose-500 italic">Hear from You</span>
                        </h1>
                        <p className="text-slate-500 text-lg max-w-2xl mx-auto">
                            Have a question about an order, want to partner with us, or just want to say hi? Our team is always here to help.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                        {/* Summary Info */}
                        <div className="lg:col-span-1 space-y-8">
                            {contactInfo.map((info, i) => (
                                <div key={i} className="flex gap-6 p-8 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                                        {info.icon}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 mb-1">{info.title}</h3>
                                        <p className="text-slate-700 font-medium mb-1">{info.detail}</p>
                                        <p className="text-slate-400 text-sm">{info.sub}</p>
                                    </div>
                                </div>
                            ))}

                            {/* Social Card */}
                            <div className="p-8 bg-slate-900 rounded-3xl text-white relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/20 rounded-full blur-3xl group-hover:bg-rose-500/30 transition-colors"></div>
                                <h3 className="font-bold text-xl mb-4 relative z-10">Follow Our Journey</h3>
                                <p className="text-slate-400 mb-6 relative z-10">Stay updated with our latest collections and gifting tips via social media.</p>
                                <div className="flex gap-4 relative z-10">
                                    <button className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-colors">
                                        <MessageCircle size={20} />
                                    </button>
                                    <button className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-colors">
                                        <Clock size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-[40px] p-8 md:p-12 shadow-2xl shadow-slate-200/50 border border-slate-100 h-full">
                                {submitted ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center py-20">
                                        <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-6 animate-bounce">
                                            <CheckCircle2 size={40} />
                                        </div>
                                        <h2 className="text-3xl font-black text-slate-900 mb-4">Message Received!</h2>
                                        <p className="text-slate-500 max-w-md mb-10">
                                            Thanks for reaching out, {formData.name || 'friend'}. We've received your inquiry and will get back to you as soon as possible.
                                        </p>
                                        <button
                                            onClick={() => setSubmitted(false)}
                                            className="px-8 py-3 bg-slate-900 text-white rounded-full font-bold hover:shadow-xl transition-all"
                                        >
                                            Send Another Message
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <h3 className="text-2xl font-black text-slate-900 mb-8">Send a Message</h3>
                                        <form onSubmit={handleSubmit} className="space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-slate-700 ml-1">Your Name</label>
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        value={formData.name}
                                                        onChange={handleChange}
                                                        placeholder="Jane Doe"
                                                        required
                                                        className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:bg-white focus:border-rose-500/30 transition-all"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        value={formData.email}
                                                        onChange={handleChange}
                                                        placeholder="jane@example.com"
                                                        required
                                                        className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:bg-white focus:border-rose-500/30 transition-all"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-slate-700 ml-1">Subject</label>
                                                <input
                                                    type="text"
                                                    name="subject"
                                                    value={formData.subject}
                                                    onChange={handleChange}
                                                    placeholder="How can we help?"
                                                    required
                                                    className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:bg-white focus:border-rose-500/30 transition-all"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-slate-700 ml-1">Message</label>
                                                <textarea
                                                    name="message"
                                                    value={formData.message}
                                                    onChange={handleChange}
                                                    placeholder="Tell us more about your inquiry..."
                                                    required
                                                    rows="5"
                                                    className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:bg-white focus:border-rose-500/30 transition-all resize-none"
                                                ></textarea>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={loading}
                                                className="w-full py-5 bg-rose-500 text-white rounded-2xl font-black text-lg shadow-xl shadow-rose-500/20 hover:bg-rose-600 hover:shadow-2xl hover:shadow-rose-600/30 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
                                            >
                                                {loading ? 'Sending...' : 'Send Message'}
                                                {!loading && <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
                                            </button>
                                        </form>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default ContactUs;
