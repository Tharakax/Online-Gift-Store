import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";
import Topbar from "../components/Topbar";
import ProductCard from "../components/ProductCard";
import { Sparkles, ArrowRight } from "lucide-react";
import heroImg1 from "../assets/images.jpg";
import heroImg2 from "../assets/pexels-pixabay-326612.jpg";
import heroImg3 from "../assets/Sweet-Surprise-Gift-Quotes_480x480.webp";
import promoImg1 from "../assets/images (1).jpg";
import promoImg2 from "../assets/pexels-jasminecarter-888899.jpg";


const heroSlides = [
    {
        headline: "Give the Gift of",
        highlight: "Pure Joy",
        sub: "Curated treasures for every soul you love",
        accent: "#ff6b6b",
        bg: "from-[#fff1f2] to-[#fff7ed]",
        image: heroImg3,
    },
    {
        headline: "Make Every",
        highlight: "Moment Last",
        sub: "Gifts that whisper 'I thought of you'",
        accent: "#f59e0b",
        bg: "from-[#fffbeb] to-[#fef3c7]",
        image: heroImg2,
    },
    {
        headline: "Crafted with",
        highlight: "Love & Care",
        sub: "Because some feelings deserve to be wrapped",
        accent: "#ec4899",
        bg: "from-[#fdf2f8] to-[#fce7f3]",
        image: heroImg1,
    },
];

/**
 * Home Component (HappyMoments)
 * The main landing page of the application featuring a dynamic hero slider, 
 * featured product showcase, promotional banners, and newsletter signup.
 */
export default function HappyMoments() {
    const [products, setProducts] = useState([]);
    const [personalizedProducts, setPersonalizedProducts] = useState([]);
    const [userCategory, setUserCategory] = useState(null);
    const [slide, setSlide] = useState(0);
    const { user } = useContext(AuthContext);
    const [animating, setAnimating] = useState(false);
    const [scrollY, setScrollY] = useState(0);
    const [visibleSections, setVisibleSections] = useState({});
    const sectionRefs = useRef({});

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data } = await axios.get('/api/products');
                const allFetched = data?.data || [];
                
                // Featured products for the main grid
                const featured = allFetched.slice(0, 6).map((item, index) => {
                    const colors = ["#fda4af", "#fcd34d", "#c4b5fd", "#6ee7b7", "#86efac"];
                    const emojis = ["🌹", "✨", "🎀", "☕", "🕯️", "🌿"];
                    const tags = ["Bestseller", "New", "Limited", "Popular", "Luxury", "Trending"];
                    return {
                        id: item._id,
                        name: item.name,
                        price: "$" + (item.price ? item.price.toFixed(2) : "0.00"),
                        image: item.images && item.images.length > 0 ? item.images[0] : null,
                        tag: tags[index % tags.length],
                        emoji: emojis[index % emojis.length],
                        color: colors[index % colors.length]
                    };
                });
                setProducts(featured);

                // Personalized recommendations if user is logged in
                if (user) {
                    try {
                        const config = {
                            headers: { Authorization: `Bearer ${user.token}` }
                        };
                        const { data: ordersData } = await axios.get('/api/orders/myorders', config);
                        const orders = ordersData?.data || [];

                        if (orders.length > 0) {
                            // Extract all categories from previous orders
                            const categories = orders.flatMap(order => 
                                (order.orderItems || []).flatMap(item => {
                                    if (typeof item.category === 'string') {
                                        return item.category.split(',').map(c => c.trim());
                                    }
                                    return Array.isArray(item.category) ? item.category : [item.category];
                                })
                            ).filter(Boolean);

                            if (categories.length > 0) {
                                // Find the most frequent category
                                const catCount = categories.reduce((acc, cat) => {
                                    acc[cat] = (acc[cat] || 0) + 1;
                                    return acc;
                                }, {});
                                
                                const favoriteCat = Object.keys(catCount).reduce((a, b) => 
                                    catCount[a] > catCount[b] ? a : b
                                );
                                
                                setUserCategory(favoriteCat);

                                // Filter products by this favorite category
                                const recommended = allFetched.filter(p => {
                                    const cats = Array.isArray(p.category) ? p.category : [p.category];
                                    return cats.includes(favoriteCat);
                                }).slice(0, 4);

                                setPersonalizedProducts(recommended);
                            }
                        }
                    } catch (orderErr) {
                        // Silently handle or use a dedicated logging service
                    }
                }
            } catch (err) {
                // Silently handle or use a dedicated logging service
            }
        };

        fetchProducts();
    }, [user]);

    useEffect(() => {
        const timer = setInterval(() => {
            setAnimating(true);
            setTimeout(() => {
                setSlide((s) => (s + 1) % heroSlides.length);
                setAnimating(false);
            }, 400);
        }, 4000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const handleScroll = () => setScrollY(window.scrollY);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setVisibleSections((prev) => ({ ...prev, [entry.target.id]: true }));
                    }
                });
            },
            { threshold: 0.15 }
        );
        Object.values(sectionRefs.current).forEach((el) => el && observer.observe(el));
        return () => observer.disconnect();
    }, [personalizedProducts]);

    const registerRef = (id) => (el) => {
        sectionRefs.current[id] = el;
    };

    const current = heroSlides[slide];

    return (
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", background: "#fafaf9", overflowX: "hidden" }}>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        .dm { font-family: 'DM Sans', sans-serif; }
        
        .nav-link {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 500;
          color: #44403c;
          text-decoration: none;
          letter-spacing: 0.03em;
          transition: color 0.2s;
          cursor: pointer;
        }
        .nav-link:hover { color: #e11d48; }

        .hero-slide {
          transition: opacity 0.4s ease, transform 0.4s ease;
        }
        .hero-slide.exit {
          opacity: 0;
          transform: translateY(-12px);
        }

        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #1c1917;
          color: #fff;
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 600;
          letter-spacing: 0.04em;
          padding: 16px 36px;
          border-radius: 100px;
          border: none;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          text-decoration: none;
        }
        .btn-primary:hover {
          transform: translateY(-3px) scale(1.02);
          box-shadow: 0 12px 32px rgba(0,0,0,0.2);
          background: #e11d48;
        }

        .btn-ghost {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: transparent;
          color: #1c1917;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 0.04em;
          padding: 14px 28px;
          border-radius: 100px;
          border: 1.5px solid #d6d3d1;
          cursor: pointer;
          transition: all 0.25s;
          text-decoration: none;
        }
        .btn-ghost:hover {
          border-color: #1c1917;
          background: #1c1917;
          color: white;
          transform: translateY(-2px);
        }

        .product-card {
          background: white;
          border-radius: 20px;
          overflow: hidden;
          transition: all 0.4s cubic-bezier(0.34, 1.2, 0.64, 1);
          cursor: pointer;
          border: 1px solid #f5f5f4;
        }
        .product-card:hover {
          transform: translateY(-10px) rotate(0.5deg);
          box-shadow: 0 24px 64px rgba(0,0,0,0.12);
        }
        .product-card:hover .card-cta {
          opacity: 1;
          transform: translateY(0);
        }

        .card-cta {
          opacity: 0;
          transform: translateY(8px);
          transition: all 0.3s ease;
        }

        .marquee-track {
          display: flex;
          gap: 0;
          animation: marquee 20s linear infinite;
          width: max-content;
        }
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        .reveal {
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 0.7s ease, transform 0.7s ease;
        }
        .reveal.visible {
          opacity: 1;
          transform: translateY(0);
        }
        .reveal-delay-1 { transition-delay: 0.1s; }
        .reveal-delay-2 { transition-delay: 0.2s; }
        .reveal-delay-3 { transition-delay: 0.3s; }
        .reveal-delay-4 { transition-delay: 0.4s; }
        .reveal-delay-5 { transition-delay: 0.5s; }

        .badge {
          display: inline-block;
          font-family: 'DM Sans', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          padding: 4px 10px;
          border-radius: 100px;
          background: #fff1f2;
          color: #e11d48;
        }

        .floating {
          animation: float 6s ease-in-out infinite;
        }
        .floating-slow {
          animation: float 8s ease-in-out infinite;
          animation-delay: -2s;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-16px); }
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #d6d3d1;
          cursor: pointer;
          transition: all 0.3s;
        }
        .dot.active {
          background: #1c1917;
          width: 24px;
          border-radius: 4px;
        }

        .input-field {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          padding: 14px 20px;
          border: 1.5px solid #e7e5e4;
          border-radius: 100px;
          background: white;
          outline: none;
          transition: border-color 0.2s;
          width: 280px;
        }
        .input-field:focus { border-color: #e11d48; }

        @media (max-width: 768px) {
          .hero-grid { flex-direction: column !important; }
          .products-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .benefits-grid { grid-template-columns: 1fr !important; }
          .input-field { width: 200px; }
        }
      `}</style>

            {/* ── NAVBAR ── */}
            <Topbar />

            {/* ── HERO ── */}
            <section style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                padding: "100px max(24px, calc(50% - 640px)) 60px",
                background: "linear-gradient(160deg, #fff1f2 0%, #fffbeb 50%, #f0fdf4 100%)",
                position: "relative",
                overflow: "hidden",
            }}>
                {/* Background orbs */}
                <div style={{
                    position: "absolute", top: "10%", right: "5%",
                    width: 600, height: 600, borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(253,164,175,0.3) 0%, transparent 70%)",
                    pointerEvents: "none",
                }} />
                <div style={{
                    position: "absolute", bottom: "5%", left: "0%",
                    width: 400, height: 400, borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(252,211,77,0.25) 0%, transparent 70%)",
                    pointerEvents: "none",
                }} />

                <div className="hero-grid" style={{ display: "flex", alignItems: "center", gap: 80, width: "100%", maxWidth: 1280 }}>
                    {/* Left: Text */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ marginBottom: 20 }}>
                            <span className="badge">✦ New Collection 2025</span>
                        </div>

                        <div className={`hero-slide ${animating ? "exit" : ""}`} key={slide}>
                            <h1 style={{
                                fontSize: "clamp(52px, 7vw, 96px)",
                                lineHeight: 1.0,
                                fontWeight: 900,
                                letterSpacing: "-0.03em",
                                color: "#1c1917",
                                marginBottom: 24,
                            }}>
                                {current.headline}<br />
                                <span style={{
                                    background: `linear-gradient(135deg, ${current.accent}, #f59e0b)`,
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent",
                                    fontStyle: "italic",
                                }}>
                                    {current.highlight}
                                </span>
                            </h1>
                            <p className="dm" style={{
                                fontSize: 18,
                                color: "#78716c",
                                lineHeight: 1.7,
                                maxWidth: 440,
                                marginBottom: 40,
                            }}>
                                {current.sub}
                            </p>
                        </div>

                        <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", marginBottom: 56 }}>
                            <Link to="/store" className="btn-primary">
                                Explore Gifts
                                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </Link>

                        </div>

                        {/* Slide dots */}
                        <div style={{ display: "flex", gap: 8, marginBottom: 48 }}>
                            {heroSlides.map((_, i) => (
                                <div key={i} className={`dot ${i === slide ? "active" : ""}`}
                                    onClick={() => { setAnimating(true); setTimeout(() => { setSlide(i); setAnimating(false); }, 400); }} />
                            ))}
                        </div>

                        {/* Social proof */}
                        <div className="dm" style={{ display: "flex", gap: 32, alignItems: "center" }}>
                            <div>
                                <div style={{ fontSize: 28, fontWeight: 700, color: "#1c1917", letterSpacing: "-0.02em" }}>24k+</div>
                                <div style={{ fontSize: 13, color: "#a8a29e" }}>Happy Customers</div>
                            </div>
                            <div style={{ width: 1, height: 40, background: "#e7e5e4" }} />
                            <div>
                                <div style={{ fontSize: 28, fontWeight: 700, color: "#1c1917", letterSpacing: "-0.02em" }}>500+</div>
                                <div style={{ fontSize: 13, color: "#a8a29e" }}>Curated Products</div>
                            </div>
                            <div style={{ width: 1, height: 40, background: "#e7e5e4" }} />
                            <div>
                                <div style={{ fontSize: 28, fontWeight: 700, color: "#1c1917", letterSpacing: "-0.02em" }}>4.9★</div>
                                <div style={{ fontSize: 13, color: "#a8a29e" }}>Average Rating</div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Visual */}
                    <div style={{ flex: "0 0 480px", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {/* Main card */}
                        <div className="floating" style={{
                            width: 340, height: 420,
                            background: "white",
                            borderRadius: 32,
                            boxShadow: "0 32px 80px rgba(0,0,0,0.12)",
                            display: "flex", flexDirection: "column",
                            alignItems: "center", justifyContent: "center",
                            position: "relative", zIndex: 2,
                        }}>
                            <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: 32 }}>
                                <img src={current.image} alt={current.highlight} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            </div>
                            <div style={{ textAlign: "center", padding: "16px 32px 32px" }}>
                                <div style={{ fontSize: 22, fontWeight: 700, color: "#1c1917", marginBottom: 6 }}>
                                    Velvet Rose Box
                                </div>
                                <div className="dm" style={{ fontSize: 14, color: "#a8a29e", marginBottom: 16 }}>
                                    Premium Gift Collection
                                </div>
                                <div style={{
                                    display: "inline-flex", alignItems: "center", gap: 6,
                                    background: "#fff1f2", padding: "8px 20px", borderRadius: 100,
                                    color: "#e11d48", fontWeight: 700, fontSize: 18,
                                    fontFamily: "'DM Sans', sans-serif",
                                }}>
                                    $48
                                </div>
                            </div>
                        </div>

                        {/* Floating mini cards */}
                        <div className="floating-slow" style={{
                            position: "absolute", top: 30, right: -20,
                            background: "white", borderRadius: 20, padding: "16px 20px",
                            boxShadow: "0 16px 40px rgba(0,0,0,0.1)",
                            display: "flex", alignItems: "center", gap: 12, zIndex: 3,
                            minWidth: 160,
                        }}>
                            <div style={{
                                width: 40, height: 40, borderRadius: 12, background: "#fff1f2",
                                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20
                            }}>🎀</div>
                            <div>
                                <div className="dm" style={{ fontSize: 12, fontWeight: 600, color: "#1c1917" }}>Free Wrapping</div>
                                <div className="dm" style={{ fontSize: 11, color: "#a8a29e" }}>On every order</div>
                            </div>
                        </div>

                        <div className="floating" style={{
                            position: "absolute", bottom: 60, left: -30,
                            background: "#1c1917", borderRadius: 20, padding: "16px 20px",
                            boxShadow: "0 16px 40px rgba(0,0,0,0.2)",
                            display: "flex", alignItems: "center", gap: 12, zIndex: 3,
                            minWidth: 170, animationDelay: "-3s",
                        }}>
                            <div style={{
                                width: 40, height: 40, borderRadius: 12, background: "#292524",
                                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20
                            }}>🚚</div>
                            <div>
                                <div className="dm" style={{ fontSize: 12, fontWeight: 600, color: "white" }}>Free Shipping</div>
                                <div className="dm" style={{ fontSize: 11, color: "#78716c" }}>Orders over Rs. 2500</div>
                            </div>
                        </div>

                        {/* Decorative circles */}
                        <div style={{
                            position: "absolute", top: -40, left: 20,
                            width: 120, height: 120, borderRadius: "50%",
                            border: "2px dashed #fda4af", opacity: 0.5, zIndex: 1,
                        }} />
                        <div style={{
                            position: "absolute", bottom: 20, right: -10,
                            width: 80, height: 80, borderRadius: "50%",
                            background: "linear-gradient(135deg, #fcd34d, #fda4af)", opacity: 0.4, zIndex: 1,
                        }} />
                    </div>
                </div>
            </section>

            {/* ── MARQUEE BANNER ── */}
            <div style={{
                background: "#1c1917", color: "white", padding: "16px 0",
                overflow: "hidden", whiteSpace: "nowrap",
            }}>
                <div className="marquee-track">
                    {[...Array(2)].map((_, rep) =>
                        ["🎁 Free Gift Wrapping", "✨ 500+ Curated Items", "🚚 Free Shipping Over Rs. 2500",
                            "💝 Personalized Messages", "⭐ 4.9 Star Rating", "🌹 New Arrivals Weekly",
                            "🎀 Birthday · Wedding · Anniversary", "🕯️ Handpicked With Love"].map((item, i) => (
                                <span key={`${rep}-${i}`} className="dm" style={{
                                    fontSize: 13, fontWeight: 500, letterSpacing: "0.06em",
                                    padding: "0 40px", color: i % 2 === 0 ? "white" : "#fda4af",
                                }}>
                                    {item}
                                </span>
                            ))
                    )}
                </div>
            </div>

            {/* ── FEATURED PRODUCTS ── */}
            <section
                id="products"
                ref={registerRef("products")}
                style={{ padding: "100px max(24px, calc(50% - 640px))" }}
            >
                <div className={`reveal ${visibleSections.products ? "visible" : ""}`} style={{ marginBottom: 56, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 20 }}>
                    <div>
                        <span className="badge" style={{ marginBottom: 16, display: "inline-block" }}>✦ Featured</span>
                        <h2 style={{ fontSize: "clamp(36px, 5vw, 56px)", fontWeight: 900, letterSpacing: "-0.03em", color: "#1c1917", lineHeight: 1.1 }}>
                            Gifts They'll<br />
                            <span style={{ fontStyle: "italic", color: "#e11d48" }}>Never Forget</span>
                        </h2>
                    </div>
                    <Link to="/store" className="btn-ghost" style={{ flexShrink: 0 }}>
                        View All Products
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>

                <div className="products-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
                    {products.map((p, i) => (
                        <div
                            key={p.id}
                            className={`product-card reveal reveal-delay-${Math.min(i + 1, 5)} ${visibleSections.products ? "visible" : ""}`}
                        >
                            {/* Image area */}
                            <div style={{
                                height: 220, background: `linear-gradient(135deg, ${p.color}33, ${p.color}66)`,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 72, position: "relative",
                                overflow: "hidden",
                            }}>
                                {p.image ? (
                                    <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    p.emoji
                                )}
                                <span className="dm" style={{
                                    position: "absolute", top: 16, left: 16,
                                    background: "white", borderRadius: 100,
                                    fontSize: 11, fontWeight: 700, letterSpacing: "0.06em",
                                    padding: "4px 12px", color: "#1c1917",
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                                }}>
                                    {p.tag}
                                </span>
                                <button style={{
                                    position: "absolute", top: 14, right: 14,
                                    width: 36, height: 36, borderRadius: "50%",
                                    background: "white", border: "none", cursor: "pointer",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                                    transition: "transform 0.2s",
                                }} onMouseOver={e => e.currentTarget.style.transform = "scale(1.15)"}
                                    onMouseOut={e => e.currentTarget.style.transform = "scale(1)"}>
                                    <svg width="16" height="16" fill="none" stroke="#e11d48" strokeWidth="2" viewBox="0 0 24 24">
                                        <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                                    </svg>
                                </button>
                            </div>

                            {/* Content */}
                            <div style={{ padding: "20px 20px 24px" }}>
                                <div className="dm" style={{ fontSize: 13, color: "#a8a29e", marginBottom: 4, fontWeight: 500 }}>
                                    HappyMoments Collection
                                </div>
                                <div style={{ fontSize: 17, fontWeight: 700, color: "#1c1917", marginBottom: 12, letterSpacing: "-0.01em" }}>
                                    {p.name}
                                </div>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                    <span style={{ fontSize: 22, fontWeight: 900, color: "#1c1917", fontFamily: "'DM Sans', sans-serif" }}>
                                        {p.price}
                                    </span>
                                    <button className="card-cta dm" style={{
                                        background: "#1c1917", color: "white",
                                        border: "none", borderRadius: 100,
                                        padding: "10px 20px", fontSize: 13, fontWeight: 600,
                                        cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                                        transition: "all 0.25s",
                                    }} onMouseOver={e => { e.currentTarget.style.background = "#e11d48"; }}
                                        onMouseOut={e => { e.currentTarget.style.background = "#1c1917"; }}>
                                        Add to Cart
                                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path d="M12 5v14M5 12h14" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── PERSONALIZED RECOMMENDATIONS (AD) ── */}
            {user && personalizedProducts.length > 0 && (
                <section
                    id="personalized"
                    ref={registerRef("personalized")}
                    style={{
                        padding: "80px max(24px, calc(50% - 640px))",
                        background: "linear-gradient(135deg, #fff1f2 0%, #fff7ed 100%)",
                        borderRadius: "40px",
                        margin: "0 max(24px, calc(50% - 640px)) 100px",
                        position: "relative",
                        overflow: "hidden",
                        color: "#1c1917",
                        border: "1px solid #fecdd3"
                    }}
                >
                    {/* Decorative Flare */}
                    <div style={{
                        position: "absolute", top: "-100px", right: "-100px",
                        width: 400, height: 400, borderRadius: "50%",
                        background: "radial-gradient(circle, rgba(225,29,72,0.08) 0%, transparent 70%)",
                        pointerEvents: "none", zIndex: 1
                    }} />

                    <div className={`reveal ${visibleSections.personalized ? "visible" : ""}`} style={{ position: "relative", zIndex: 2 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 48, flexWrap: "wrap", gap: 20 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                <div style={{
                                    width: 56, height: 56, background: "white",
                                    borderRadius: "20px", display: "flex", alignItems: "center",
                                    justifyContent: "center", color: "#e11d48", border: "1px solid #fecdd3",
                                    boxShadow: "0 4px 12px rgba(225,29,72,0.08)"
                                }}>
                                    <Sparkles size={28} />
                                </div>
                                <div>
                                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                        <span className="dm" style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#e11d48" }}>
                                            Based on your interest in {userCategory}
                                        </span>
                                    </div>
                                    <h2 style={{ fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800, letterSpacing: "-0.02em", color: "#1c1917" }}>
                                        Personalized <span style={{ color: "#e11d48", fontStyle: "italic" }}>For You</span>
                                    </h2>
                                </div>
                            </div>
                            <Link to={`/store?category=${userCategory}`} className="dm" style={{
                                color: "white", textDecoration: "none", fontWeight: 600,
                                display: "flex", alignItems: "center", gap: 8, fontSize: 15,
                                padding: "12px 24px", borderRadius: "100px", background: "#1c1917",
                                border: "1px solid #1c1917", transition: "all 0.2s",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                            }} onMouseOver={e => e.currentTarget.style.background = "#e11d48"}
                               onMouseOut={e => e.currentTarget.style.background = "#1c1917"}>
                                Explore More
                                <ArrowRight size={18} />
                            </Link>
                        </div>

                        <div className="products-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
                            {personalizedProducts.map((product) => (
                                <div key={product._id}>
                                    <ProductCard product={product} />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ── SPLIT PROMO ── */}
            <section
                id="promo"
                ref={registerRef("promo")}
                style={{
                    margin: "0 max(24px, calc(50% - 640px)) 100px",
                    borderRadius: 32, overflow: "hidden",
                    display: "grid", gridTemplateColumns: "1fr 1fr",
                    minHeight: 480,
                    boxShadow: "0 24px 80px rgba(0,0,0,0.1)",
                }}
            >
                <div style={{
                    backgroundImage: `url("${promoImg2}")`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    padding: 64, display: "flex", flexDirection: "column", justifyContent: "space-between",
                }}>
                    <div style={{
                        background: "rgba(28, 25, 23, 0.4)",
                        backdropFilter: "blur(12px)",
                        padding: "32px",
                        borderRadius: "24px",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        width: "fit-content"
                    }}>
                        <h3 style={{
                            fontSize: 40, fontWeight: 900, color: "white",
                            lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 16,
                        }}>
                            For That<br />
                            <span style={{ fontStyle: "italic", color: "#fda4af" }}>Special Someone</span>
                        </h3>
                        <p className="dm" style={{ color: "#a8a29e", fontSize: 16, lineHeight: 1.7, maxWidth: 280 }}>
                            Our premium collections are crafted for life's most meaningful moments.
                        </p>
                    </div>
                    <Link to="/store?category=Valentine" className="btn-primary" style={{ background: "white", color: "#1c1917", marginTop: 40, alignSelf: "flex-start" }}>
                        Shop Romance
                    </Link>
                </div>
                <div style={{
                    backgroundImage: `url("${promoImg1}")`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    padding: 64, display: "flex", flexDirection: "column", justifyContent: "space-between",
                }}>
                    <div style={{
                        background: "rgba(255, 255, 255, 0.4)",
                        backdropFilter: "blur(12px)",
                        padding: "32px",
                        borderRadius: "24px",
                        border: "1px solid rgba(255, 255, 255, 0.2)",
                        width: "fit-content"
                    }}>
                        <h3 style={{
                            fontSize: 40, fontWeight: 900, color: "#1c1917",
                            lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 16,
                        }}>
                            Birthdays<br />
                            <span style={{ fontStyle: "italic", color: "#e11d48" }}>Made Magic</span>
                        </h3>
                        <p className="dm" style={{ color: "#78716c", fontSize: 16, lineHeight: 1.7, maxWidth: 280 }}>
                            Surprise them with something they'll treasure forever. Personalized, wrapped with love.
                        </p>
                    </div>
                    <Link to="/store?category=Birthday" className="btn-primary" style={{ marginTop: 40, alignSelf: "flex-start" }}>
                        Shop Birthdays
                    </Link>
                </div>
            </section>

            {/* ── BENEFITS ── */}
            <section
                id="benefits"
                ref={registerRef("benefits")}
                style={{ padding: "80px max(24px, calc(50% - 640px)) 100px", background: "#fafaf9" }}
            >
                <div className="benefits-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
                    {[
                        { icon: "🎁", title: "Free Gift Wrapping", desc: "Every order comes beautifully wrapped at no extra cost" },
                        { icon: "🚚", title: "Fast Delivery", desc: "Same-day dispatch on orders placed before 2 PM" },
                        { icon: "💝", title: "Personal Touch", desc: "Add a handwritten note with any order, always free" },
                        { icon: "↩️", title: "Easy Returns", desc: "30-day hassle-free returns, no questions asked" },
                    ].map((b, i) => (
                        <div
                            key={i}
                            className={`reveal reveal-delay-${i + 1} ${visibleSections.benefits ? "visible" : ""}`}
                            style={{
                                background: "white", borderRadius: 20, padding: 28,
                                border: "1px solid #f5f5f4",
                                transition: "all 0.3s ease",
                                cursor: "default",
                            }}
                            onMouseOver={e => { e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.08)"; e.currentTarget.style.transform = "translateY(-4px)"; }}
                            onMouseOut={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "translateY(0)"; }}
                        >
                            <div style={{ fontSize: 36, marginBottom: 16 }}>{b.icon}</div>
                            <div style={{ fontSize: 17, fontWeight: 700, color: "#1c1917", marginBottom: 8, letterSpacing: "-0.01em" }}>{b.title}</div>
                            <div className="dm" style={{ fontSize: 14, color: "#a8a29e", lineHeight: 1.6 }}>{b.desc}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── NEWSLETTER ── */}
            <section
                id="newsletter"
                ref={registerRef("newsletter")}
                style={{
                    margin: "0 max(24px, calc(50% - 640px)) 100px",
                    background: "linear-gradient(135deg, #fff1f2, #fffbeb, #f0fdf4)",
                    borderRadius: 32, padding: "80px 64px",
                    textAlign: "center",
                    border: "1px solid #fde8ea",
                }}
            >
                <div className={`reveal ${visibleSections.newsletter ? "visible" : ""}`}>
                    <div style={{ fontSize: 48, marginBottom: 20 }}>💌</div>
                    <h3 style={{
                        fontSize: "clamp(32px, 4vw, 48px)", fontWeight: 900,
                        letterSpacing: "-0.03em", color: "#1c1917", marginBottom: 12,
                    }}>
                        Stay in the{" "}
                        <span style={{ fontStyle: "italic", color: "#e11d48" }}>Loop</span>
                    </h3>
                    <p className="dm" style={{ color: "#78716c", fontSize: 16, maxWidth: 400, margin: "0 auto 36px", lineHeight: 1.7 }}>
                        Be the first to know about new arrivals, exclusive deals, and gift inspiration.
                    </p>
                    <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                        <input className="input-field" placeholder="your@email.com" type="email" />
                        <a className="btn-primary">
                            Subscribe
                            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </a>
                    </div>
                    <p className="dm" style={{ color: "#d6d3d1", fontSize: 12, marginTop: 16 }}>
                        No spam, ever. Unsubscribe anytime.
                    </p>
                </div>
            </section>

            {/* ── FOOTER ── */}
            <footer style={{
                background: "#1c1917", color: "white",
                padding: "64px max(24px, calc(50% - 640px)) 40px",
            }}>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 48, marginBottom: 56, flexWrap: "wrap" }}>
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                            <div style={{
                                width: 36, height: 36, borderRadius: 10,
                                background: "linear-gradient(135deg, #e11d48, #f59e0b)",
                                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
                            }}>🎁</div>
                            <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em" }}>HappyMoments</span>
                        </div>
                        <p className="dm" style={{ color: "#78716c", fontSize: 14, lineHeight: 1.7, maxWidth: 240 }}>
                            Curated gifts for life's most beautiful moments. Made with love, delivered with care.
                        </p>
                        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                            {["📘", "📸", "🐦", "📌"].map((icon, i) => (
                                <button key={i} style={{
                                    width: 40, height: 40, borderRadius: 12,
                                    background: "#292524", border: "none", cursor: "pointer",
                                    fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center",
                                    transition: "background 0.2s",
                                }} onMouseOver={e => e.currentTarget.style.background = "#3f3f3d"}
                                    onMouseOut={e => e.currentTarget.style.background = "#292524"}>
                                    {icon}
                                </button>
                            ))}
                        </div>
                    </div>
                    {[
                        { title: "Shop", links: ["All Gifts", "New Arrivals", "Bestsellers", "Sale"] },
                        { title: "Occasions", links: ["Birthday", "Anniversary", "Wedding", "Baby Shower"] },
                        { title: "Help", links: ["Shipping Info", "Returns", "Track Order", "Contact Us"] },
                    ].map((col) => (
                        <div key={col.title}>
                            <div className="dm" style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#78716c", marginBottom: 20 }}>
                                {col.title}
                            </div>
                            {col.links.map((l) => (
                                <div key={l} style={{ marginBottom: 12 }}>
                                    <a className="dm" style={{ color: "#a8a29e", fontSize: 14, textDecoration: "none", cursor: "pointer", transition: "color 0.2s" }}
                                        onMouseOver={e => e.currentTarget.style.color = "white"}
                                        onMouseOut={e => e.currentTarget.style.color = "#a8a29e"}>
                                        {l}
                                    </a>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
                <div style={{ borderTop: "1px solid #292524", paddingTop: 32, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
                    <p className="dm" style={{ color: "#57534e", fontSize: 13 }}>
                        © 2025 HappyMoments. All rights reserved.
                    </p>
                    <div style={{ display: "flex", gap: 24 }}>
                        {["Privacy Policy", "Terms of Service", "Cookie Settings"].map((l) => (
                            <a key={l} className="dm" style={{ color: "#57534e", fontSize: 13, textDecoration: "none", cursor: "pointer", transition: "color 0.2s" }}
                                onMouseOver={e => e.currentTarget.style.color = "#a8a29e"}
                                onMouseOut={e => e.currentTarget.style.color = "#57534e"}>
                                {l}
                            </a>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
}