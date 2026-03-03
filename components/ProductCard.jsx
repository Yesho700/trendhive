'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Star, Zap } from 'lucide-react';
// WhatsAppOrderModal on hold — using direct WhatsApp link instead
// import WhatsAppOrderModal from './WhatsAppOrderModal';

export default function ProductCard({ product }) {
    const [imgError, setImgError] = useState(false);

    const discount = product.comparePrice > product.price
        ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
        : 0;

    const isLowStock = product.stock > 0 && product.stock <= 5;
    const isOutOfStock = product.stock === 0;

    const openWhatsApp = () => {
        if (isOutOfStock) return;
        const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '917007503441';
        const savings = product.comparePrice > product.price
            ? `\n🏷️ *You Save:* ₹${(product.comparePrice - product.price).toLocaleString()}`
            : '';
        const productUrl = typeof window !== 'undefined'
            ? `${window.location.origin}/products/${product.slug}`
            : '';
        const message =
            `🛍️ *New Order - TrendHive*\n\n` +
            `📦 *Product:* ${product.name}\n` +
            `💰 *Price:* ₹${product.price.toLocaleString()}` +
            savings +
            `\n🔗 *Link:* ${productUrl}\n\n` +
            `📍 Please enter your delivery address below 👇`;
        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    };

    return (
        <>
            <div className="card group hover:border-brand-500/40 hover:-translate-y-1 transition-all duration-300 hover:glow-brand flex flex-col">
                {/* Image */}
                <Link href={`/products/${product.slug}`} className="relative block overflow-hidden aspect-square">
                    {!imgError ? (
                        <Image
                            src={product.images?.[0]?.url || 'https://placehold.co/400x400/1f2937/d946ef?text=Product'}
                            alt={product.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={() => setImgError(true)}
                        />
                    ) : (
                        <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                            <ShoppingBag className="w-16 h-16 text-gray-600" />
                        </div>
                    )}

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                        {product.featured && (
                            <span className="badge bg-brand-500/90 text-white backdrop-blur-sm gap-1">
                                <Zap className="w-3 h-3" /> Trending
                            </span>
                        )}
                        {discount > 0 && (
                            <span className="badge bg-accent-500/90 text-white backdrop-blur-sm">
                                -{discount}%
                            </span>
                        )}
                    </div>

                    {/* Stock overlay */}
                    {isOutOfStock && (
                        <div className="absolute inset-0 bg-gray-950/60 flex items-center justify-center">
                            <span className="text-white font-semibold text-sm bg-gray-900/80 px-3 py-1 rounded-lg">
                                Out of Stock
                            </span>
                        </div>
                    )}

                    {isLowStock && (
                        <div className="absolute top-3 right-3">
                            <span className="badge bg-red-500/90 text-white backdrop-blur-sm">
                                Only {product.stock} left!
                            </span>
                        </div>
                    )}
                </Link>

                {/* Content */}
                <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="text-xs text-brand-400 font-medium bg-brand-500/10 px-2 py-0.5 rounded-full">
                            {product.category}
                        </span>
                    </div>

                    <Link href={`/products/${product.slug}`}>
                        <h3 className="text-sm font-semibold text-gray-100 line-clamp-2 hover:text-brand-400 transition-colors leading-snug mb-1.5">
                            {product.name}
                        </h3>
                    </Link>

                    {/* Rating */}
                    <div className="flex items-center gap-1.5 mb-3 text-xs text-gray-400">
                        <div className="flex items-center gap-0.5">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`}
                                />
                            ))}
                        </div>
                        <span>{product.rating}</span>
                        <span>({product.reviewCount?.toLocaleString()})</span>
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-2 mt-auto mb-3">
                        <span className="text-lg font-bold text-white">
                            ₹{product.price.toLocaleString()}
                        </span>
                        {product.comparePrice > product.price && (
                            <span className="text-sm text-gray-500 line-through">
                                ₹{product.comparePrice.toLocaleString()}
                            </span>
                        )}
                    </div>

                    {/* Buy Now button */}
                    <button
                        onClick={openWhatsApp}
                        disabled={isOutOfStock}
                        className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${isOutOfStock
                            ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                            : 'btn-whatsapp'
                            }`}
                    >
                        <ShoppingBag className="w-4 h-4" />
                        {isOutOfStock ? 'Out of Stock' : 'Buy Now'}
                    </button>
                </div>
            </div>
        </>
    );
}

