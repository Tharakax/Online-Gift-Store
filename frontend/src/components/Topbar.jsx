import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../assets/HappyMomentsicon.png';

const Topbar = () => {
    const [scrollY, setScrollY] = useState(0);
    const location = useLocation();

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
                    <a className="nav-link" style={{ cursor: 'pointer', textDecoration: 'none', color: '#44403c', fontWeight: 500, fontSize: 14 }}>About</a>
                    <a className="nav-link" style={{ cursor: 'pointer', textDecoration: 'none', color: '#44403c', fontWeight: 500, fontSize: 14 }}>Journal</a>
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
                    <button style={{
                        background: "none", border: "none", cursor: "pointer",
                        width: 40, height: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center",
                        position: "relative",
                        transition: "background 0.2s",
                    }} onMouseOver={e => e.currentTarget.style.background = "#f5f5f4"}
                        onMouseOut={e => e.currentTarget.style.background = "none"}>
                        <svg width="20" height="20" fill="none" stroke="#44403c" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M6 2 3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
                        </svg>
                        <span style={{
                            position: "absolute", top: 6, right: 6,
                            width: 16, height: 16, borderRadius: "50%",
                            background: "#e11d48", color: "white",
                            fontSize: 10, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
                            display: "flex", alignItems: "center", justifyContent: "center",
                        }}>3</span>
                    </button>
                    <a style={{ padding: "10px 22px", fontSize: 13, background: "#1c1917", color: "white", borderRadius: 100, fontWeight: 600, cursor: 'pointer' }}>Sign in</a>
                </div>
            </div>
        </nav>
    );
};

export default Topbar;
