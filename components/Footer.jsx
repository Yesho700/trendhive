import Link from 'next/link';
import { Zap, Instagram, MessageCircle, Mail, Phone } from 'lucide-react';

const categories = [
    'Gadgets', 'Kitchen', 'Home Decor', 'Toys & Games',
    'Gifts', 'Accessories', 'Beauty', 'Fitness',
];

export default function Footer() {
    const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919876543210';

    return (
        <footer className="bg-gray-950 border-t border-gray-800/50 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <Link href="/" className="flex items-center gap-2 mb-4">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
                                <Zap className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-xl font-display font-bold text-gradient">TrendHive</span>
                        </Link>
                        <p className="text-gray-400 text-sm leading-relaxed mb-6">
                            India&apos;s go-to destination for viral Instagram products. Gadgets, decor,
                            kitchen tools, and more — delivered to your door.
                        </p>
                        <div className="flex items-center gap-3">
                            <a
                                href={`https://instagram.com`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-9 h-9 flex items-center justify-center rounded-lg bg-gray-800 hover:bg-brand-500/20 hover:text-brand-400 text-gray-400 transition-all"
                            >
                                <Instagram className="w-4 h-4" />
                            </a>
                            <a
                                href={`https://wa.me/${whatsappNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-9 h-9 flex items-center justify-center rounded-lg bg-gray-800 hover:bg-green-500/20 hover:text-green-400 text-gray-400 transition-all"
                            >
                                <MessageCircle className="w-4 h-4" />
                            </a>
                        </div>
                    </div>

                    {/* Categories */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Categories</h3>
                        <ul className="space-y-2">
                            {categories.map((cat) => (
                                <li key={cat}>
                                    <Link
                                        href={`/products?category=${encodeURIComponent(cat)}`}
                                        className="text-gray-400 hover:text-brand-400 text-sm transition-colors"
                                    >
                                        {cat}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Quick Links</h3>
                        <ul className="space-y-2">
                            {[
                                { href: '/', label: 'Home' },
                                { href: '/products', label: 'All Products' },
                                { href: '/admin/login', label: 'Admin Panel' },
                            ].map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className="text-gray-400 hover:text-brand-400 text-sm transition-colors">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Contact Us</h3>
                        <div className="space-y-3">
                            <a
                                href={`https://wa.me/${whatsappNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 text-gray-400 hover:text-green-400 text-sm transition-colors"
                            >
                                <MessageCircle className="w-4 h-4 flex-shrink-0" />
                                <span>WhatsApp Order</span>
                            </a>
                            <a
                                href="mailto:trendhive@gmail.com"
                                className="flex items-center gap-3 text-gray-400 hover:text-brand-400 text-sm transition-colors"
                            >
                                <Mail className="w-4 h-4 flex-shrink-0" />
                                <span>trendhive@gmail.com</span>
                            </a>
                            <div className="flex items-center gap-3 text-gray-400 text-sm">
                                <Phone className="w-4 h-4 flex-shrink-0" />
                                <span>+91 63932 68950</span>
                            </div>
                        </div>
                        {/* WhatsApp CTA */}
                        <a
                            href={`https://wa.me/${whatsappNumber}?text=Hi! I want to order from TrendHive`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-whatsapp w-full justify-center mt-5 text-sm py-2.5"
                        >
                            <MessageCircle className="w-4 h-4" />
                            Order on WhatsApp
                        </a>
                    </div>
                </div>

                <div className="border-t border-gray-800/50 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-gray-500 text-sm">
                        © 2026 TrendHive. All rights reserved.
                    </p>
                    <p className="text-gray-500 text-sm">
                        Made with ❤️ in India
                    </p>
                </div>
            </div>
        </footer>
    );
}
