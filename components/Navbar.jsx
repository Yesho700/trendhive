'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, Menu, X, Zap, Search } from 'lucide-react';

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { href: '/', label: 'Home' },
        { href: '/products', label: 'Shop' },
        { href: '/products?category=Gadgets', label: 'Gadgets' },
        { href: '/products?category=Home+Decor', label: 'Decor' },
        { href: '/products?category=Kitchen', label: 'Kitchen' },
    ];

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-gray-950/90 backdrop-blur-xl border-b border-gray-800/50 shadow-2xl' : 'bg-transparent'
            }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 md:h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-lg shadow-brand-500/30 group-hover:shadow-brand-500/50 transition-shadow">
                            <Zap className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-display font-bold text-gradient">TrendHive</span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="px-4 py-2 text-gray-400 hover:text-white font-medium rounded-lg hover:bg-white/5 transition-all duration-200 text-sm"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Desktop Actions */}
                    <div className="hidden md:flex items-center gap-3">
                        <Link href="/products" className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/5">
                            <Search className="w-5 h-5" />
                        </Link>
                        <Link
                            href="/products"
                            className="btn-primary text-sm px-5 py-2.5"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            Shop Now
                        </Link>
                    </div>

                    {/* Mobile toggle */}
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
                    >
                        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {isOpen && (
                <div className="md:hidden bg-gray-950/95 backdrop-blur-xl border-t border-gray-800/50 px-4 py-4 animate-fade-in">
                    <div className="flex flex-col gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="px-4 py-3 text-gray-300 hover:text-white font-medium rounded-xl hover:bg-white/5 transition-all"
                                onClick={() => setIsOpen(false)}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <Link
                            href="/products"
                            className="btn-primary mt-3 justify-center"
                            onClick={() => setIsOpen(false)}
                        >
                            <ShoppingBag className="w-4 h-4" />
                            Shop Now
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}
