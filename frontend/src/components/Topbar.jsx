import React, { useState, useEffect, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../assets/HappyMomentsicon.png';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { LogOut, Bell } from 'lucide-react';
import NotificationBell from './NotificationBell';

/**
 * Topbar Component
 * The main desktop navigation bar. Handles scrolling visual effects, 
 * routing links, shopping cart item count, and user authentication state (login/logout/dropdown).
 */
const Topbar = () => {
    const [scrollY, setScrollY] = useState(0);
    const [showDropdown, setShowDropdown] = useState(false);
    const location = useLocation();
    const { user, logout } = useContext(AuthContext);
    const { cart } = useContext(CartContext);

    useEffect(() => {
        const handleScroll = () => setScrollY(window.scrollY);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const isHome = location.pathname === '/';

    return (
        <nav style={{
            position: isHome ? "fixed" : "sticky", top: 0, left: 0, right: 0, zIndex: 100,
            background: scrollY > 40 ? "rgba(250,250,249,0.95)" : "transparent",
            backdropFilter: scrollY > 40 ? "blur(16px)" : "none",
            borderBottom: scrollY > 40 ? "1px solid #f5f5f4" : "none",
            transition: "all 0.4s ease",
            padding: "0 max(24px, calc(50% - 640px))",
        }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 72 }}>
                {/* Logo */}
                <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: 'none' }}>
                    <img src={logo} alt="HappyMoments" style={{
                        width: 44, height: 44, borderRadius: 12, objectFit: 'contain'
                    }} />
                    <span style={{ fontSize: 20, fontWeight: 700, color: "#1c1917", letterSpacing: "-0.02em" }}>
                        HappyMoments
                    </span>
                </Link>

                {/* Links */}
                <div style={{ display: "flex", gap: 36, alignItems: "center" }}>
                    <Link to="/store" className="nav-link" style={{ textDecoration: 'none', color: '#44403c', fontWeight: 500, fontSize: 14 }}>Store</Link>
                    <Link to="/occasions" className="nav-link" style={{ textDecoration: 'none', color: '#44403c', fontWeight: 500, fontSize: 14 }}>Occasions</Link>

                    <Link to="/about" className="nav-link" style={{ textDecoration: 'none', color: '#44403c', fontWeight: 500, fontSize: 14 }}>About</Link>
                    <Link to="/contact" className="nav-link" style={{ textDecoration: 'none', color: '#44403c', fontWeight: 500, fontSize: 14 }}>Contact us</Link>
                    {user?.role === 'admin' && (
                        <Link to="/admin" className="nav-link" style={{ textDecoration: 'none', color: '#e11d48', fontWeight: 700, fontSize: 14, background: '#fff1f2', padding: '6px 12px', borderRadius: '8px' }}>Admin Panel</Link>
                    )}
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <button style={{
                        background: "none", border: "none", cursor: "pointer",
                        width: 40, height: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center",
                        transition: "background 0.2s",
                    }} onMouseOver={e => e.currentTarget.style.background = "#f5f5f4"}
                        onMouseOut={e => e.currentTarget.style.background = "none"}>
                        <svg width="20" height="20" fill="none" stroke="#44403c" strokeWidth="2" viewBox="0 0 24 24">
                            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                        </svg>
                    </button>
                    <Link to="/cart" style={{
                        background: "none", border: "none", cursor: "pointer",
                        width: 40, height: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center",
                        position: "relative",
                        transition: "background 0.2s",
                    }} onMouseOver={e => e.currentTarget.style.background = "#f5f5f4"}
                        onMouseOut={e => e.currentTarget.style.background = "none"}>
                        <svg width="20" height="20" fill="none" stroke="#44403c" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M6 2 3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
                        </svg>
                        {cart.length > 0 && (
                            <span style={{
                                position: "absolute", top: 6, right: 6,
                                width: 16, height: 16, borderRadius: "50%",
                                background: "#e11d48", color: "white",
                                fontSize: 10, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}>{cart.length}</span>
                        )}
                    </Link>

                    {user && <NotificationBell />}

                    {user ? (
                        <div style={{ position: "relative" }}>
                            <button
                                onClick={() => setShowDropdown(!showDropdown)}
                                style={{
                                    width: 40, height: 40, borderRadius: "50%",
                                    background: "linear-gradient(135deg, #e11d48, #f59e0b)",
                                    color: "white", fontWeight: "bold", border: "none", cursor: "pointer",
                                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
                                }}
                            >
                                {user.name.charAt(0).toUpperCase()}
                            </button>
                            {showDropdown && (
                                <div style={{
                                    position: "absolute", top: 50, right: 0,
                                    background: "white", borderRadius: 16, padding: 8,
                                    boxShadow: "0 10px 40px rgba(0,0,0,0.1)", minWidth: 200,
                                    border: "1px solid #f5f5f4"
                                }}>
                                    <div style={{ padding: "8px 12px", borderBottom: "1px solid #f5f5f4", marginBottom: 8 }}>
                                        <Link to="/dashboard" onClick={() => setShowDropdown(false)} style={{ textDecoration: 'none' }}>
                                            <div style={{ fontWeight: 600, color: "#1c1917", cursor: "pointer" }}>{user.name}</div>
                                        </Link>
                                        <div style={{ fontSize: 12, color: "#78716c" }}>{user.email}</div>
                                    </div>
                                    <button
                                        onClick={() => { logout(); setShowDropdown(false); }}
                                        style={{
                                            width: "100%", padding: "10px 12px", background: "none", border: "none",
                                            display: "flex", alignItems: "center", gap: 8, color: "#e11d48",
                                            fontWeight: 500, cursor: "pointer", borderRadius: 8,
                                            transition: "background 0.2s"
                                        }}
                                        onMouseOver={e => e.currentTarget.style.background = "#fff1f2"}
                                        onMouseOut={e => e.currentTarget.style.background = "none"}
                                    >
                                        <LogOut size={16} /> Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link to="/login" style={{ padding: "10px 22px", fontSize: 13, color: "#1c1917", fontWeight: 600, textDecoration: 'none' }}>Log in</Link>
                            <Link to="/register" style={{ padding: "10px 22px", fontSize: 13, background: "#1c1917", color: "white", borderRadius: 100, fontWeight: 600, textDecoration: 'none' }}>Sign up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Topbar;
