import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail } from 'lucide-react';
import logo from '../assets/HappyMomentsicon.png';

/**
 * Footer Component
 * Renders the main footer for the application, including quick links, 
 * social media icons, customer service links, and copyright information.
 */
const Footer = () => {
    return (
        <footer className="bg-slate-900 text-slate-300 py-12 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    <div className="col-span-1 md:col-span-1">
                        <Link to="/" className="flex items-center gap-2 mb-4">
                            <img src={logo} alt="HappyMoments" className="w-10 h-10 rounded-xl object-contain bg-white/10" />
                            <span className="font-bold text-xl text-white">HappyMoments</span>
                        </Link>
                        <p className="text-sm">
                            Find the perfect gift for your loved ones. We deliver happiness worldwide.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-white font-semibold mb-4">Quick Links</h3>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/" className="hover:text-rose-400 transition-colors">Home</Link></li>
                            <li><Link to="/store" className="hover:text-rose-400 transition-colors">Shop</Link></li>
                            <li><Link to="/about" className="hover:text-rose-400 transition-colors">About Us</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-white font-semibold mb-4">Customer Service</h3>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/contact" className="hover:text-rose-400 transition-colors">Contact Us</Link></li>
                            <li><Link to="/about" className="hover:text-rose-400 transition-colors">About Us</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-white font-semibold mb-4">Connect With Us</h3>
                        <div className="flex gap-4">
                            <a href="#" className="hover:text-rose-400 transition-colors"><Facebook size={20} /></a>
                            <a href="#" className="hover:text-rose-400 transition-colors"><Twitter size={20} /></a>
                            <a href="#" className="hover:text-rose-400 transition-colors"><Instagram size={20} /></a>
                            <a href="#" className="hover:text-rose-400 transition-colors"><Mail size={20} /></a>
                        </div>
                    </div>
                </div>

                <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm">
                    <p>&copy; {new Date().getFullYear()} HappyMoments. All rights reserved.</p>
                    <div className="flex gap-4 mt-4 md:mt-0">
                        <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
