import Link from 'next/link';
import { Sparkles, ShoppingBag, Zap, Star, TrendingUp, ArrowRight } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import ProductCardSkeleton from '@/components/ProductCardSkeleton';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';

// Always render at runtime so MongoDB can be reached
export const dynamic = 'force-dynamic';

const CATEGORIES = [
    { name: 'Gadgets', icon: '⚡', color: 'from-purple-500 to-blue-500', href: '/products?category=Gadgets' },
    { name: 'Kitchen', icon: '🍳', color: 'from-orange-500 to-red-500', href: '/products?category=Kitchen' },
    { name: 'Home Decor', icon: '🏠', color: 'from-pink-500 to-rose-500', href: '/products?category=Home+Decor' },
    { name: 'Toys & Games', icon: '🎮', color: 'from-green-500 to-teal-500', href: '/products?category=Toys+%26+Games' },
    { name: 'Gifts', icon: '🎁', color: 'from-yellow-500 to-orange-500', href: '/products?category=Gifts' },
    { name: 'Accessories', icon: '💎', color: 'from-indigo-500 to-purple-500', href: '/products?category=Accessories' },
    { name: 'Beauty', icon: '✨', color: 'from-rose-500 to-pink-500', href: '/products?category=Beauty' },
    { name: 'Fitness', icon: '💪', color: 'from-cyan-500 to-blue-500', href: '/products?category=Fitness' },
];

const TESTIMONIALS = [
    {
        name: 'Priya Sharma',
        location: 'Mumbai',
        rating: 5,
        review: 'Ordered the galaxy projector and it literally transformed my room! Got it in 2 days. Super fast and the quality is amazing.',
        product: 'Galaxy Projector',
    },
    {
        name: 'Rahul Verma',
        location: 'Delhi',
        rating: 5,
        review: 'The magnetic globe is a total showstopper! Everyone who visits asks about it. Worth every rupee!',
        product: 'Magnetic Globe',
    },
    {
        name: 'Sneha Patel',
        location: 'Bangalore',
        rating: 5,
        review: 'WhatsApp ordering is so convenient! Got exactly what I saw on Instagram. TrendHive is my go-to shop now.',
        product: 'Mushroom Night Lamp',
    },
    {
        name: 'Mohammed Iqbal',
        location: 'Hyderabad',
        rating: 5,
        review: 'Bought 3 items in one order. Great packaging, genuine products. Fast delivery. Will definitely order again!',
        product: 'LED Strip Lights',
    },
];

async function getFeaturedProducts() {
    try {
        await dbConnect();
        const products = await Product.find({ featured: true })
            .sort({ createdAt: -1 })
            .limit(8)
            .lean();
        // Convert Mongoose docs to plain objects (serialize ObjectIds etc.)
        return JSON.parse(JSON.stringify(products));
    } catch {
        return [];
    }
}

export default async function HomePage() {
    const featuredProducts = await getFeaturedProducts();

    return (
        <div className="overflow-x-hidden">
            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
                {/* Animated background */}
                <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-brand-950/50 to-gray-950" />
                <div className="absolute inset-0">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl animate-pulse-slow" />
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-600/5 rounded-full blur-3xl" />
                </div>

                {/* Grid overlay */}
                <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-5" />

                <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-8">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-brand-500/30 text-sm font-medium text-brand-300 animate-fade-in">
                        <TrendingUp className="w-4 h-4" />
                        <span>#1 Viral Products Store in India</span>
                        <Sparkles className="w-4 h-4" />
                    </div>

                    {/* Main Heading */}
                    <div className="space-y-4 animate-slide-up">
                        <h1 className="text-5xl sm:text-6xl md:text-7xl font-display font-extrabold leading-tight tracking-tight">
                            <span className="text-white">Viral Products</span>
                            <br />
                            <span className="text-gradient">Your Feed Loves</span>
                        </h1>
                        <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                            Shop the hottest trending gadgets, home decor, kitchen tools, and more —
                            just like what you see on Instagram. Order instantly via WhatsApp! 🛍️
                        </p>
                    </div>

                    {/* Stats */}
                    <div className="flex justify-center gap-8 sm:gap-16 animate-fade-in">
                        {[
                            { value: '20K+', label: 'Happy Customers' },
                            { value: '500+', label: 'Viral Products' },
                            { value: '2 Days', label: 'Fast Delivery' },
                        ].map((stat) => (
                            <div key={stat.label} className="text-center">
                                <div className="text-2xl sm:text-3xl font-display font-bold text-gradient">{stat.value}</div>
                                <div className="text-xs sm:text-sm text-gray-500 mt-1">{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up">
                        <Link href="/products" className="btn-primary text-base px-8 py-4">
                            <ShoppingBag className="w-5 h-5" />
                            Shop Now
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link href="/products?featured=true" className="btn-secondary text-base px-8 py-4">
                            <Zap className="w-5 h-5" />
                            View Trending
                        </Link>
                    </div>

                    {/* Trust badges */}
                    <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500 animate-fade-in">
                        {['✅ 100% Genuine Products', '🚀 Fast Delivery', '💬 WhatsApp Support', '🔒 Secure Payment'].map((trust) => (
                            <span key={trust} className="bg-gray-900/50 border border-gray-800 px-3 py-1.5 rounded-full">
                                {trust}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Scroll indicator */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-600 animate-bounce">
                    <div className="w-5 h-8 border-2 border-gray-700 rounded-full flex justify-center pt-1.5">
                        <div className="w-1 h-2 bg-gray-600 rounded-full animate-pulse" />
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-20 px-4 sm:px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-end justify-between mb-10">
                        <div>
                            <div className="flex items-center gap-2 text-brand-400 text-sm font-medium mb-2">
                                <Zap className="w-4 h-4" />
                                <span>HOT RIGHT NOW</span>
                            </div>
                            <h2 className="section-heading">Trending Products</h2>
                        </div>
                        <Link href="/products?featured=true" className="hidden sm:flex items-center gap-2 text-brand-400 hover:text-brand-300 font-medium text-sm transition-colors">
                            View all <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {featuredProducts.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {featuredProducts.map((product) => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
                        </div>
                    )}

                    <div className="text-center mt-10">
                        <Link href="/products" className="btn-primary">
                            <ShoppingBag className="w-5 h-5" />
                            Browse All Products
                        </Link>
                    </div>
                </div>
            </section>

            {/* Category Showcase */}
            <section className="py-20 px-4 sm:px-6 bg-gray-900/30">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <div className="flex items-center justify-center gap-2 text-accent-400 text-sm font-medium mb-2">
                            <Sparkles className="w-4 h-4" />
                            <span>SHOP BY CATEGORY</span>
                        </div>
                        <h2 className="section-heading">Find What You Love</h2>
                        <p className="text-gray-400 mt-3 text-base max-w-xl mx-auto">
                            Explore our curated categories of viral trending products
                        </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4">
                        {CATEGORIES.map((cat) => (
                            <Link
                                key={cat.name}
                                href={cat.href}
                                className="group relative overflow-hidden rounded-2xl p-6 bg-gray-900 border border-gray-800 hover:border-gray-600 transition-all duration-300 hover:-translate-y-1 text-center"
                            >
                                <div className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{cat.icon}</div>
                                <div className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors">{cat.name}</div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why TrendHive */}
            <section className="py-20 px-4 sm:px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="section-heading">Why Shop at TrendHive?</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { icon: '⚡', title: 'Viral Products Daily', desc: 'We curate the latest trending products from Instagram & social media' },
                            { icon: '🚀', title: 'Lightning Fast Delivery', desc: 'Get your orders in 2-3 days across India' },
                            { icon: '💬', title: 'WhatsApp Ordering', desc: 'Super easy ordering — just chat with us on WhatsApp' },
                            { icon: '💯', title: '100% Genuine', desc: 'All products are quality-checked before dispatch' },
                        ].map((feature) => (
                            <div key={feature.title} className="card p-6 text-center hover:border-brand-500/30 transition-colors group">
                                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{feature.icon}</div>
                                <h3 className="font-bold text-white mb-2">{feature.title}</h3>
                                <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-20 px-4 sm:px-6 bg-gray-900/30">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <div className="flex items-center justify-center gap-2 text-yellow-400 text-sm font-medium mb-2">
                            <Star className="w-4 h-4 fill-yellow-400" />
                            <span>CUSTOMER LOVE</span>
                        </div>
                        <h2 className="section-heading">What Our Customers Say</h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {TESTIMONIALS.map((t) => (
                            <div key={t.name} className="card p-6 hover:border-yellow-500/20 transition-colors">
                                <div className="flex items-center gap-1 mb-3">
                                    {[...Array(t.rating)].map((_, i) => (
                                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    ))}
                                </div>
                                <p className="text-sm text-gray-300 leading-relaxed mb-4 italic">&quot;{t.review}&quot;</p>
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
                                        {t.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold text-white">{t.name}</div>
                                        <div className="text-xs text-gray-500">{t.location} · Bought {t.product}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Banner */}
            <section className="py-20 px-4 sm:px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="relative overflow-hidden rounded-3xl p-10 sm:p-16 bg-gradient-to-br from-brand-900/80 to-accent-900/50 border border-brand-500/20 glow-brand">
                        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 to-accent-500/10" />
                        <div className="relative z-10">
                            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
                                Ready to Try Viral Products? 🔥
                            </h2>
                            <p className="text-gray-300 text-lg mb-8 max-w-lg mx-auto">
                                Join 20,000+ happy customers who shop their favourite Instagram finds at TrendHive
                            </p>
                            <Link href="/products" className="btn-primary text-base px-10 py-4">
                                <ShoppingBag className="w-5 h-5" />
                                Start Shopping Now
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
