'use client';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { Button, Row, Col, Card, message, Modal, Badge, Tooltip } from 'antd';
import { 
    ShoppingOutlined, 
    ArrowRightOutlined, 
    LockOutlined, 
    LoginOutlined, 
    ShoppingCartOutlined 
} from '@ant-design/icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCart } from './context/CartContext';
import { useAuth } from './context/AuthContext'; 
import { useRouter } from 'next/navigation'; 

gsap.registerPlugin(ScrollTrigger);

// --- STYLING CONSTANTS & GRADIENT ---
const GOLD_ACCENT = '#d4af37';
const DARK_BG = '#0f0f0f';

const goldGradientText = {
    background: 'linear-gradient(45deg, #BF953F, #FCF6BA, #AA771C)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    fontWeight: '700',
    fontFamily: "'Cinzel', serif",
};


const ALL_PRODUCTS = [
    // Produk Lama
    { id: 24, name: 'Jaket Kulit Premium', price: 1200000, img: 'https://via.placeholder.com/400x450?text=Premium+Jacket', tag: 'Luxury', stock: 5 },
    { id: 20, name: 'High Heels Elegance', price: 1300000, img: 'https://via.placeholder.com/400x450?text=Elegance+Heels', tag: 'Limited', stock: 0 },
    { id: 31, name: 'Kaos Polo Classic', price: 500000, img: 'https://via.placeholder.com/400x450?text=Polo+Classic', tag: 'Best Seller', stock: 10 },
    { id: 55, name: 'Sneakers Canvas', price: 850000, img: 'https://via.placeholder.com/400x450?text=Canvas+Sneakers', tag: 'New', stock: 8 },
    // Produk Tambahan untuk Acak
    { id: 10, name: 'Gaun Malam Sutra', price: 3500000, img: 'https://via.placeholder.com/400x450?text=Silk+Gown', tag: 'Exclusive', stock: 3 },
    { id: 11, name: 'Jam Tangan Chrono', price: 5500000, img: 'https://via.placeholder.com/400x450?text=Chronograph', tag: 'Jewelry', stock: 1 },
    { id: 12, name: 'Tas Kulit Tote', price: 2100000, img: 'https://via.placeholder.com/400x450?text=Leather+Tote', tag: 'Bag', stock: 12 },
    { id: 13, name: 'Kemeja Linen Putih', price: 750000, img: 'https://via.placeholder.com/400x450?text=White+Linen', tag: 'Casual', stock: 20 },
];

// --- FUNGSI UTILITY UNTUK MENGACAK ARRAY ---
const shuffleArray = (array) => {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex], array[currentIndex]];
    }
    return array;
};

export default function HomePage() {
    const { items, addToCart } = useCart();
    const { user } = useAuth(); 
    const router = useRouter();
    
    const heroRef = useRef(null);
    const heroContentRef = useRef(null);
    const aboutRef = useRef(null);
    const featuredRef = useRef(null);

    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    
    // ✅ FITUR BARU: Ambil 4 produk acak saat komponen dimuat
    const [randomFeaturedProducts] = useState(() => {
        const shuffled = shuffleArray([...ALL_PRODUCTS]);
        return shuffled.slice(0, 4); // Ambil 4 produk pertama
    });

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            // 1. Hero Animation (Load)
            const tl = gsap.timeline();
            tl.fromTo(
                '.hero-layer',
                { y: 100, opacity: 0 },
                { y: 0, opacity: 1, duration: 1.2, stagger: 0.2, ease: 'power4.out' }
            );

            // 2. Hero Parallax Effect (Scroll)
            gsap.to('.hero-parallax-bg', {
                yPercent: 30,
                ease: 'none',
                scrollTrigger: {
                    trigger: heroRef.current,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true,
                },
            });
            
            gsap.to(heroContentRef.current, {
                yPercent: -20, 
                ease: 'none',
                scrollTrigger: {
                    trigger: heroRef.current,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true,
                },
            });

            // 3. About Section Reveal
            gsap.fromTo(
                aboutRef.current,
                { opacity: 0, y: 80 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: aboutRef.current,
                        start: 'top 80%',
                    },
                }
            );

            // 4. Featured Cards Stagger
            gsap.fromTo(
                '.product-col',
                { opacity: 0, y: 50 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    stagger: 0.1,
                    ease: 'back.out(1.7)',
                    scrollTrigger: {
                        trigger: featuredRef.current,
                        start: 'top 75%',
                    },
                }
            );
        });

        return () => ctx.revert();
    }, []);

    // LOGIC SATPAM: Cek Auth dan Trigger Modal
    const handleCheckAuth = () => {
        if (!user) {
            setIsLoginModalOpen(true); 
            return false;
        }
        return true;
    };

    // Fungsi handle add to cart dengan Satpam
    const handleAddToCart = (product) => {
        if (!handleCheckAuth()) {
            return; 
        }

        addToCart(product);
        message.success({
            content: `${product.name} berhasil ditambahkan!`,
            style: { marginTop: '10vh' },
            duration: 2,
        });
    };

    const cartItemCount = items.length;

    return (
        <div style={{ backgroundColor: DARK_BG, color: '#fff', overflowX: 'hidden' }}>
            {/* CSS Lokal untuk Hover Effect yang lebih smooth */}
            <style jsx global>{`
                .product-card {
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
                    border: 1px solid #2a2a2a !important;
                    background-color: #1a1a1a !important;
                    border-radius: 16px !important;
                }
                .product-card:hover {
                    transform: translateY(-10px) scale(1.02);
                    border-color: ${GOLD_ACCENT} !important;
                    box-shadow: 0 15px 40px rgba(212, 175, 55, 0.4) !important; 
                }
                .product-card .ant-card-cover {
                    overflow: hidden;
                    height: 380px; 
                }
                .product-card .ant-card-cover img {
                    transition: transform 0.6s cubic-bezier(0.23, 1, 0.32, 1);
                    filter: brightness(0.9);
                }
                .product-card:hover .ant-card-cover img {
                    transform: scale(1.1);
                    filter: brightness(1);
                }
                
                @keyframes cart-bounce {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.1); }
                }

                .floating-cart-btn {
                    animation: cart-bounce 2s infinite 3s;
                    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5), 0 0 10px ${GOLD_ACCENT};
                }
                .floating-cart-btn:hover {
                     animation: none; 
                }
            `}</style>

            {/* HERO SECTION */}
            <section
                ref={heroRef}
                style={{
                    position: 'relative',
                    height: '100vh', 
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    background: DARK_BG 
                }}
            >
                {/* Background Image Parallax Layer */}
                <div
                    className="hero-parallax-bg"
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage: 'url("https://via.placeholder.com/1920x1080?text=Luxury+Fashion+Background")', 
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        zIndex: 0,
                    }}
                >
                    <div style={{ width: '100%', height: '100%', background: 'linear-gradient(to top, #0f0f0f 0%, rgba(0,0,0,0.3) 50%, #0f0f0f 100%)' }} />
                </div>

                {/* Content Layer (Parallax Inverted) */}
                <div ref={heroContentRef} style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 20px' }}>
                    
                    <span className="hero-layer" style={{ color: GOLD_ACCENT, letterSpacing: '6px', textTransform: 'uppercase', fontSize: '1.2rem', display: 'block', marginBottom: '15px' }}>
                        The Art of Dressing
                    </span>

                    <h1
                        className="hero-layer"
                        style={{
                            fontSize: 'clamp(3.5rem, 6vw, 5.5rem)', 
                            ...goldGradientText,
                            letterSpacing: '8px',
                            textTransform: 'uppercase',
                            lineHeight: '1.1',
                            marginBottom: '25px',
                            textShadow: '0 4px 30px rgba(0,0,0,0.8)',
                        }}
                    >
                        Timeless Elegance
                    </h1>

                    <p
                        className="hero-layer"
                        style={{
                            fontSize: '1.3rem',
                            maxWidth: '700px',
                            margin: '0 auto 50px',
                            opacity: 0.9,
                            color: '#f0f0f0'
                        }}
                    >
                        SORA & CO. blends world-class craftsmanship with sustainable luxury. Find the signature piece that defines your legacy.
                    </p>

                    <Button
                        className="hero-layer"
                        type="primary"
                        size="large"
                        icon={<ArrowRightOutlined />}
                        style={{
                            backgroundColor: GOLD_ACCENT,
                            color: '#000',
                            border: 'none',
                            height: '60px',
                            padding: '0 50px',
                            fontSize: '18px',
                            fontWeight: '700',
                            borderRadius: '50px', 
                            boxShadow: `0 8px 20px rgba(212, 175, 55, 0.5)`
                        }}
                        onClick={() => {
                            const element = document.getElementById('collection');
                            element?.scrollIntoView({ behavior: 'smooth' });
                        }}
                    >
                        Discover Our Collection
                    </Button>
                </div>
            </section>

            {/* ABOUT SECTION */}
            <section
                ref={aboutRef}
                style={{
                    padding: '120px 20px',
                    textAlign: 'center',
                    backgroundColor: '#1a1a1a', 
                    position: 'relative',
                    zIndex: 5,
                }}
            >
                <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                    <span style={{ color: GOLD_ACCENT, letterSpacing: '3px', textTransform: 'uppercase', fontWeight: 600 }}>
                        The Essence
                    </span>
                    <h2
                        style={{
                            fontSize: '3rem',
                            ...goldGradientText,
                            margin: '15px 0 30px',
                            fontWeight: '800',
                        }}
                    >
                        Elevating The Soul
                    </h2>
                    <p style={{ fontSize: '1.2rem', opacity: 0.8, lineHeight: '1.8', fontFamily: 'Poppins, sans-serif', color: '#ccc' }}>
                        PT. SORA & CO. is not just a fashion house; it implies a movement. 
                        A luxury brand that blends modern vision with timeless artistry — 
                        every detail crafted to elevate your confidence and style. We believe 
                        true elegance is an experience, not just an appearance.
                    </p>
                    <Button 
                         type="link" 
                         style={{ color: GOLD_ACCENT, marginTop: '20px' }}
                         onClick={() => router.push('/about')}
                    >
                        Read Our Full Story <ArrowRightOutlined />
                    </Button>
                </div>
            </section>

            {/* FEATURED COLLECTION - Menggunakan randomFeaturedProducts */}
            <section id="collection" style={{ padding: '120px 5%', backgroundColor: DARK_BG }}>
                <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                    <h2
                        style={{
                            fontSize: '3rem',
                            ...goldGradientText,
                            fontWeight: '700',
                            marginBottom: '10px'
                        }}
                    >
                        Featured Collection
                    </h2>
                    <p style={{ opacity: 0.8, color: '#aaa' }}>Pilihan eksklusif hari ini, acak setiap kali refresh.</p>
                </div>

                <Row
                    gutter={[48, 48]} 
                    justify="center"
                    ref={featuredRef}
                >
                    {randomFeaturedProducts.map((p) => (
                        <Col xs={24} sm={12} lg={6} key={p.id} className="product-col">
                            <Badge.Ribbon 
                                text={p.stock === 0 ? "Out of Stock" : p.tag}
                                color={p.stock === 0 ? "#ff4d4f" : GOLD_ACCENT}
                                style={{ display: p.tag || p.stock === 0 ? 'block' : 'none', top: '-10px' }}
                            >
                                <Tooltip title={p.stock === 0 ? "Stock Habis" : `Tersisa: ${p.stock}`} placement="top">
                                    <Card
                                        hoverable
                                        className="product-card"
                                        cover={
                                            <img
                                                src={p.img} 
                                                alt={p.name}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        }
                                    >
                                        <div style={{ textAlign: 'center', padding: '10px 0' }}>
                                            <h3 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '5px', fontFamily: 'Cinzel, serif' }}>
                                                {p.name}
                                            </h3>
                                            <p style={{ color: GOLD_ACCENT, fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '20px' }}>
                                                Rp {p.price.toLocaleString('id-ID')}
                                            </p>

                                            <Button
                                                icon={<ShoppingOutlined />}
                                                block
                                                size="large"
                                                disabled={p.stock === 0}
                                                onClick={() => handleAddToCart(p)}
                                                style={{
                                                    backgroundColor: p.stock === 0 ? '#333' : 'transparent',
                                                    borderColor: p.stock === 0 ? '#333' : GOLD_ACCENT,
                                                    color: p.stock === 0 ? '#666' : GOLD_ACCENT,
                                                    fontWeight: '600',
                                                    borderRadius: '8px',
                                                }}
                                            >
                                                {p.stock === 0 ? "Sold Out" : "Add to Cart"}
                                            </Button>
                                        </div>
                                    </Card>
                                </Tooltip>
                            </Badge.Ribbon>
                        </Col>
                    ))}
                </Row>
                
                {/* ✅ Tombol "Lihat Semua Koleksi Eksklusif" DIHAPUS sesuai permintaan */}
            </section>
            
            {/* FLOATING CART ICON */}
            <Tooltip title={`Keranjang Anda: ${cartItemCount} item`} placement="left">
                <Button
                    className="floating-cart-btn"
                    type="primary"
                    shape="circle"
                    size="large"
                    icon={<ShoppingCartOutlined style={{ fontSize: '24px' }} />}
                    style={{
                        position: 'fixed',
                        bottom: 40,
                        right: 40,
                        zIndex: 100,
                        width: '60px',
                        height: '60px',
                        backgroundColor: GOLD_ACCENT,
                        color: DARK_BG,
                        border: 'none',
                        display: cartItemCount > 0 ? 'flex' : 'none', 
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'transform 0.3s ease'
                    }}
                    onClick={() => router.push('/cart')}
                >
                    <Badge count={cartItemCount} offset={[-10, 10]} showZero={false} style={{ backgroundColor: '#000', color: GOLD_ACCENT, boxShadow: '0 0 5px #000' }}>
                        <ShoppingCartOutlined style={{ fontSize: '24px', color: DARK_BG }} />
                    </Badge>
                </Button>
            </Tooltip>


            {/* MODAL PERINGATAN LOGIN */}
            <Modal
                title={<span style={{ color: GOLD_ACCENT, fontSize: '1.3rem' }}><LockOutlined /> Akses Terbatas</span>}
                open={isLoginModalOpen}
                onCancel={() => setIsLoginModalOpen(false)}
                footer={[
                    <Button key="back" onClick={() => setIsLoginModalOpen(false)} style={{ color: '#aaa', borderColor: '#333', background: 'transparent' }}>
                        Nanti Saja
                    </Button>,
                    <Button 
                        key="login" 
                        type="primary" 
                        icon={<LoginOutlined />}
                        onClick={() => router.push('/login')} 
                        style={{ backgroundColor: GOLD_ACCENT, color: '#000', fontWeight: 'bold', border: 'none' }}
                    >
                        Login Sekarang
                    </Button>
                ]}
                centered
                styles={{ 
                    content: { backgroundColor: '#141414', border: `1px solid ${GOLD_ACCENT}`, borderRadius: '16px' },
                    header: { backgroundColor: 'transparent', borderBottom: '1px solid #333' }
                }}
            >
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <p style={{ color: '#fff', fontSize: '1.1rem', marginBottom: '10px' }}>
                        Maaf, Anda harus login terlebih dahulu.
                    </p>
                    <p style={{ color: '#888' }}>
                        Silakan masuk ke akun Anda untuk mulai berbelanja dan menyimpan item ke keranjang.
                    </p>
                </div>
            </Modal>
        </div>
    );
}