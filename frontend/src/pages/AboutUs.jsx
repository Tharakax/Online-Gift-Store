import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShieldCheck, Truck, Sparkles, ArrowRight, Github, Twitter, Instagram } from 'lucide-react';
import Topbar from '../components/Topbar';
import Footer from '../components/Footer';

/**
 * AboutUs Component
 * Displays the company's story, mission, core values, and the "HappyMoments Promise" features.
 */
const AboutUs = () => {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Topbar />

            <main className="flex-grow">
                {/* Hero Section */}
                <section className="relative py-24 overflow-hidden bg-slate-900 text-white">
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-rose-500/20 rounded-full blur-[120px] animate-pulse-slow"></div>
                        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-blue-500/20 rounded-full blur-[120px] animate-pulse-slow active"></div>
                    </div>

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                        <span className="inline-block px-4 py-1.5 mb-6 text-sm font-bold tracking-widest text-rose-400 uppercase bg-rose-400/10 rounded-full border border-rose-400/20">
                            Our Story
                        </span>
                        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8 leading-tight">
                            Crafting Moments of <br />
                            <span className="bg-gradient-to-r from-rose-400 via-amber-400 to-rose-400 bg-clip-text text-transparent italic">Pure Delight</span>
                        </h1>
                        <p className="max-w-2xl mx-auto text-xl text-slate-400 leading-relaxed mb-12">
                            Helping you express love, gratitude, and joy through thoughtfully curated gifts that tell a story.
                        </p>
                    </div>
                </section>

                {/* Mission Section */}
                <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div className="relative">
                            <div className="aspect-square bg-gradient-to-br from-rose-100 to-blue-50 rounded-[40px] overflow-hidden relative group">
                                <img
                                    src="https://images.unsplash.com/photo-1513201099705-a9746e1e201f?q=80&w=1000&auto=format&fit=crop"
                                    alt="Gift wrapping"
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-rose-500/10 mix-blend-multiply"></div>
                            </div>
                            {/* Stats Card Overlay */}
                            <div className="absolute -bottom-8 -right-8 glass p-8 rounded-3xl shadow-2xl max-w-[240px] hidden md:block border border-white/50">
                                <div className="text-4xl font-black text-slate-900 mb-1">24k+</div>
                                <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Happiness Delivered</div>
                            </div>
                        </div>

                        <div>
                            <h2 className="text-4xl font-black text-slate-900 mb-8 tracking-tight">Gifts are more than just items; they're <span className="text-rose-500 italic font-serif">gestures.</span></h2>
                            <div className="space-y-6 text-lg text-slate-600 leading-relaxed">
                                <p>
                                    Founded in 2023, HappyMoments started with a simple belief: the best gifts are those that evoke an emotion. Whether it's a personalized box for a birthday or a spontaneous "thinking of you" gesture, we believe in the power of giving.
                                </p>
                                <p>
                                    Our mission is to bridge the distance between loved ones by providing a platform where thoughtfulness meets premium quality. Every item in our store is handpicked, every package is wrapped with care, and every delivery is a promise of joy.
                                </p>
                            </div>
                            <div className="mt-10 grid grid-cols-2 gap-6">
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-rose-500 mb-4">
                                        <Heart size={24} />
                                    </div>
                                    <h4 className="font-bold text-slate-900 mb-1 uppercase text-xs tracking-widest">Values</h4>
                                    <p className="text-sm text-slate-500">Love & care in every detail.</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 mb-4">
                                        <Sparkles size={24} />
                                    </div>
                                    <h4 className="font-bold text-slate-900 mb-1 uppercase text-xs tracking-widest">Quality</h4>
                                    <p className="text-sm text-slate-500">Only the finest curated items.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-24 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">The HappyMoments Promise</h2>
                            <p className="text-slate-500 max-w-xl mx-auto text-lg">We obsess over the details so you don't have to. Experience the difference of a truly premium gifting service.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                {
                                    icon: <ShieldCheck size={32} />,
                                    title: "Safe & Secure",
                                    desc: "Your data and payment info are protected with industry-standard encryption.",
                                    color: "rose"
                                },
                                {
                                    icon: <Truck size={32} />,
                                    title: "Fast Delivery",
                                    desc: "We ensure your gifts arrive on time, every time, with real-time tracking.",
                                    color: "blue"
                                },
                                {
                                    icon: <Sparkles size={32} />,
                                    title: "Curation Excellence",
                                    desc: "Our team spends thousands of hours testing and selecting products for you.",
                                    color: "amber"
                                }
                            ].map((feature, i) => (
                                <div key={i} className="group p-8 bg-slate-50 rounded-[32px] border border-slate-100 transition-all duration-300 hover:bg-white hover:shadow-2xl hover:shadow-slate-200/50 hover:-translate-y-2">
                                    <div className={`w-16 h-16 mb-8 rounded-2xl flex items-center justify-center bg-white shadow-sm text-slate-900 group-hover:scale-110 transition-transform duration-300`}>
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">{feature.title}</h3>
                                    <p className="text-slate-500 leading-relaxed italic line-clamp-3 group-hover:line-clamp-none transition-all">
                                        "{feature.desc}"
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-rose-500 rounded-[48px] p-12 md:p-24 text-center relative overflow-hidden shadow-2xl shadow-rose-500/20">
                        {/* Decorative background elements */}
                        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
                        <div className="absolute bottom-0 right-0 w-96 h-96 bg-black/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>

                        <div className="relative z-10">
                            <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tight">Ready to make <br className="hidden md:block" /> someone's day?</h2>
                            <p className="text-rose-100 text-xl lg:px-64 mb-12 leading-relaxed">
                                Join thousands of people who trust HappyMoments for their most important occasions. Explore our curated collections today.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-6 justify-center">
                                <Link
                                    to="/store"
                                    className="px-10 py-5 bg-white text-rose-500 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                                >
                                    Explore the Store <ArrowRight size={20} />
                                </Link>
                                <div className="flex items-center justify-center gap-4 text-white/80">
                                    <a href="#" className="p-3 hover:text-white transition-colors"><Twitter size={24} /></a>
                                    <a href="#" className="p-3 hover:text-white transition-colors"><Instagram size={24} /></a>
                                    <a href="#" className="p-3 hover:text-white transition-colors"><Github size={24} /></a>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default AboutUs;
