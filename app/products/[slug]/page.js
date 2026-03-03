'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import {
    Star, ShoppingBag, ArrowLeft, Package, Tag, Zap,
    Share2, ChevronLeft, ChevronRight, MessageCircle, Film, ImageIcon, Edit
} from 'lucide-react';
// import WhatsAppOrderModal from '@/components/WhatsAppOrderModal'; // on hold — using direct WhatsApp link instead
import ProductCard from '@/components/ProductCard';

// Transform a Cloudinary video URL to use f_auto,q_auto for browser-optimal format
// Cloudinary serves WebM to Chrome/Edge, MP4 to Safari — fixes codec errors
function cloudinaryVideoUrl(url) {
    if (!url || !url.includes('res.cloudinary.com')) return url;
    // Insert transformation after /upload/
    return url.replace(
        /\/upload\/(?:v\d+\/)?/,
        (match) => match.replace('/upload/', '/upload/f_auto,q_auto/')
    );
}

export default function ProductDetailPage() {
    const { slug } = useParams();
    const { data: session } = useSession();
    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(0);
    const [mediaTab, setMediaTab] = useState('photos'); // 'photos' | 'videos'
    // const [showModal, setShowModal] = useState(false); // on hold

    const openWhatsApp = () => {
        if (!product || product.stock === 0) return;
        const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '917007503441';
        const savings = product.comparePrice > product.price
            ? `\n🏷️ *You Save:* ₹${(product.comparePrice - product.price).toLocaleString()}`
            : '';
        const message =
            `🛍️ *New Order - TrendHive*\n\n` +
            `📦 *Product:* ${product.name}\n` +
            `💰 *Price:* ₹${product.price.toLocaleString()}` +
            savings +
            `\n🔗 *Link:* ${typeof window !== 'undefined' ? window.location.href : ''}\n\n` +
            `📍 Please enter your delivery address below 👇`;
        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    };
    const [imgError, setImgError] = useState(false);


    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await fetch(`/api/products/${slug}`);
                const data = await res.json();
                if (data.success) {
                    setProduct(data.product);
                    fetchRelated(data.product.category, data.product._id);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        const fetchRelated = async (category, excludeId) => {
            try {
                const res = await fetch(`/api/products?category=${encodeURIComponent(category)}&limit=4`);
                const data = await res.json();
                if (data.success) {
                    setRelatedProducts(data.products.filter(p => p._id !== excludeId).slice(0, 4));
                }
            } catch { /* ignore */ }
        };

        fetchProduct();
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen pt-24 pb-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        <div className="aspect-square shimmer-bg rounded-2xl" />
                        <div className="space-y-4 pt-4">
                            {[80, 50, 30, 70, 40].map((w, i) => (
                                <div key={i} className={`h-5 shimmer-bg rounded-full w-${w === 80 ? 'full' : w === 50 ? '1/2' : w === 30 ? '1/3' : w === 70 ? '3/4' : '2/5'}`} />
                            ))}
                            <div className="h-12 shimmer-bg rounded-xl mt-8" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen pt-24 flex flex-col items-center justify-center text-center px-4">
                <div className="text-6xl mb-4">😕</div>
                <h1 className="text-2xl font-bold text-white mb-3">Product Not Found</h1>
                <p className="text-gray-400 mb-6">This product may have been removed or the link is incorrect.</p>
                <Link href="/products" className="btn-primary">
                    <ArrowLeft className="w-4 h-4" /> Browse Products
                </Link>
            </div>
        );
    }

    const discount = product.comparePrice > product.price
        ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
        : 0;
    const isOutOfStock = product.stock === 0;
    const isLowStock = product.stock > 0 && product.stock <= 5;

    return (
        <>
            <div className="min-h-screen pt-20 pb-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Breadcrumb */}
                    <nav className="flex items-center gap-2 text-sm text-gray-500 py-6">
                        <Link href="/" className="hover:text-white transition-colors">Home</Link>
                        <span>/</span>
                        <Link href="/products" className="hover:text-white transition-colors">Products</Link>
                        <span>/</span>
                        <Link href={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-brand-400 transition-colors">
                            {product.category}
                        </Link>
                        <span>/</span>
                        <span className="text-gray-300 truncate max-w-[150px]">{product.name}</span>
                    </nav>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
                        {/* Media Gallery with Photo/Video tabs */}
                        <div className="space-y-4">

                            {/* Tab switcher — only show if product has both or if we want to always show */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setMediaTab('photos')}
                                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${mediaTab === 'photos'
                                        ? 'bg-brand-500 text-white shadow-md shadow-brand-500/30'
                                        : 'bg-gray-800 text-gray-400 hover:text-white'
                                        }`}
                                >
                                    <ImageIcon className="w-4 h-4" />
                                    Photos
                                    <span className="text-xs opacity-70">({product.images?.length || 0})</span>
                                </button>
                                <button
                                    onClick={() => setMediaTab('videos')}
                                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${mediaTab === 'videos'
                                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                                        : 'bg-gray-800 text-gray-400 hover:text-white'
                                        }`}
                                >
                                    <Film className="w-4 h-4" />
                                    Videos
                                    {product.videos?.length > 0
                                        ? <span className="bg-white/20 text-white text-xs px-1.5 py-0.5 rounded-full">{product.videos.length}</span>
                                        : <span className="text-xs opacity-50">(0)</span>
                                    }
                                </button>

                                {/* Admin quick-edit link */}
                                {session?.user && (
                                    <Link
                                        href={`/admin/products/${product._id}/edit`}
                                        className="ml-auto flex items-center gap-1.5 px-3 py-2 text-xs text-gray-400 hover:text-brand-400 bg-gray-800/50 hover:bg-gray-800 border border-gray-700 rounded-xl transition-all"
                                    >
                                        <Edit className="w-3.5 h-3.5" />
                                        Edit
                                    </Link>
                                )}
                            </div>

                            {/* PHOTOS TAB */}
                            {mediaTab === 'photos' && (
                                <>
                                    {/* Main Image */}
                                    <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-900 border border-gray-800 group">
                                        {!imgError && product.images?.[activeImage]?.url ? (
                                            <Image
                                                src={product.images[activeImage].url}
                                                alt={product.name}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                onError={() => setImgError(true)}
                                                priority
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gray-800">
                                                <ShoppingBag className="w-24 h-24 text-gray-600" />
                                            </div>
                                        )}

                                        {product.featured && (
                                            <div className="absolute top-4 left-4">
                                                <span className="badge bg-brand-500/90 text-white backdrop-blur-sm gap-1 text-sm px-3 py-1">
                                                    <Zap className="w-3.5 h-3.5" /> Trending
                                                </span>
                                            </div>
                                        )}

                                        {discount > 0 && (
                                            <div className="absolute top-4 right-4">
                                                <span className="badge bg-accent-500 text-white text-sm px-3 py-1">-{discount}% OFF</span>
                                            </div>
                                        )}

                                        {product.images?.length > 1 && (
                                            <>
                                                <button
                                                    onClick={() => setActiveImage(i => (i - 1 + product.images.length) % product.images.length)}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 hover:bg-black/80 rounded-full flex items-center justify-center backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
                                                >
                                                    <ChevronLeft className="w-5 h-5 text-white" />
                                                </button>
                                                <button
                                                    onClick={() => setActiveImage(i => (i + 1) % product.images.length)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 hover:bg-black/80 rounded-full flex items-center justify-center backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
                                                >
                                                    <ChevronRight className="w-5 h-5 text-white" />
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    {/* Thumbnails */}
                                    {product.images?.length > 1 && (
                                        <div className="flex gap-3 overflow-x-auto no-scrollbar">
                                            {product.images.map((img, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => setActiveImage(idx)}
                                                    className={`relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-brand-500 scale-105' : 'border-gray-700 hover:border-gray-500'
                                                        }`}
                                                >
                                                    <Image src={img.url} alt={`View ${idx + 1}`} fill className="object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}

                            {/* VIDEOS TAB */}
                            {mediaTab === 'videos' && (
                                <div className="space-y-4">
                                    {product.videos?.length > 0 ? (
                                        product.videos.map((vid, idx) => (
                                            <div key={idx} className="rounded-2xl overflow-hidden border border-gray-800 bg-gray-900">
                                                <video
                                                    controls
                                                    preload="auto"
                                                    playsInline
                                                    crossOrigin="anonymous"
                                                    className="w-full max-h-80 bg-black"
                                                    poster={vid.thumbnail || undefined}
                                                >
                                                    {/* f_auto lets Cloudinary serve WebM to Chrome, MP4 to Safari */}
                                                    <source src={cloudinaryVideoUrl(vid.url)} type="video/webm" />
                                                    <source src={cloudinaryVideoUrl(vid.url).replace('f_auto', 'f_mp4')} type="video/mp4" />
                                                    <source src={vid.url} type="video/mp4" />
                                                    Your browser does not support video playback.
                                                </video>
                                                {vid.name && (
                                                    <p className="px-4 py-2.5 text-xs text-gray-400 border-t border-gray-800 flex items-center gap-1.5">
                                                        <Film className="w-3.5 h-3.5 text-purple-400" />
                                                        {vid.name}
                                                    </p>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        /* Empty state */
                                        <div className="aspect-square rounded-2xl border-2 border-dashed border-gray-800 bg-gray-900/50 flex flex-col items-center justify-center text-center p-8">
                                            <Film className="w-14 h-14 text-gray-700 mb-4" />
                                            <p className="text-gray-400 font-medium mb-1">No product videos yet</p>
                                            <p className="text-gray-600 text-sm mb-5">Videos help customers make better purchase decisions</p>
                                            {session?.user && (
                                                <Link
                                                    href={`/admin/products/${product._id}/edit`}
                                                    className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium rounded-xl transition-all"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                    Add Video in Admin
                                                </Link>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Product Info */}
                        <div className="space-y-5 lg:pt-2">
                            {/* Category */}
                            <div>
                                <Link
                                    href={`/products?category=${encodeURIComponent(product.category)}`}
                                    className="text-xs font-semibold text-brand-400 bg-brand-500/10 px-3 py-1 rounded-full hover:bg-brand-500/20 transition-colors"
                                >
                                    {product.category}
                                </Link>
                            </div>

                            {/* Name */}
                            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white leading-snug">{product.name}</h1>

                            {/* Rating */}
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`} />
                                    ))}
                                </div>
                                <span className="text-yellow-400 font-semibold text-sm">{product.rating}</span>
                                <span className="text-gray-500 text-sm">({product.reviewCount?.toLocaleString()} reviews)</span>
                            </div>

                            {/* Price */}
                            <div className="flex items-end gap-3 pb-2 border-b border-gray-800">
                                <span className="text-4xl font-display font-bold text-white">₹{product.price.toLocaleString()}</span>
                                {product.comparePrice > product.price && (
                                    <>
                                        <span className="text-xl text-gray-500 line-through">₹{product.comparePrice.toLocaleString()}</span>
                                        <span className="text-accent-400 font-bold text-lg">
                                            Save ₹{(product.comparePrice - product.price).toLocaleString()}
                                        </span>
                                    </>
                                )}
                            </div>

                            {/* Stock status */}
                            <div className="flex items-center gap-2">
                                <Package className="w-4 h-4 text-gray-400" />
                                {isOutOfStock ? (
                                    <span className="text-red-400 font-medium text-sm">Out of Stock</span>
                                ) : isLowStock ? (
                                    <span className="text-orange-400 font-medium text-sm">⚡ Only {product.stock} left — Order fast!</span>
                                ) : (
                                    <span className="text-green-400 font-medium text-sm">✓ In Stock ({product.stock} available)</span>
                                )}
                            </div>

                            {/* Description */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-300 mb-2">Product Description</h3>
                                <p className="text-gray-400 leading-relaxed text-sm">{product.description}</p>
                            </div>

                            {/* Tags */}
                            {product.tags?.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {product.tags.map((tag) => (
                                        <span key={tag} className="flex items-center gap-1 text-xs text-gray-400 bg-gray-800 px-2.5 py-1 rounded-full">
                                            <Tag className="w-3 h-3" />
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {/* CTA Buttons */}
                            <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                <button
                                    onClick={openWhatsApp}
                                    disabled={isOutOfStock}
                                    className={`flex-1 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 text-base transition-all ${isOutOfStock
                                        ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                                        : 'btn-whatsapp'
                                        }`}
                                >
                                    <MessageCircle className="w-5 h-5" />
                                    {isOutOfStock ? 'Out of Stock' : 'Buy Now via WhatsApp'}
                                </button>
                                <button
                                    onClick={() => {
                                        navigator.share?.({ title: product.name, url: window.location.href });
                                    }}
                                    className="p-4 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white border border-gray-700 transition-all"
                                >
                                    <Share2 className="w-5 h-5" />
                                </button>
                            </div>


                        </div>
                    </div>

                    {/* Related Products */}
                    {relatedProducts.length > 0 && (
                        <section className="mt-20">
                            <h2 className="section-heading mb-8">Related Products</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-6">
                                {relatedProducts.map((p) => (
                                    <ProductCard key={p._id} product={p} />
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>

            {/* WhatsAppOrderModal on hold — direct link used instead */
            /* showModal && (
                <WhatsAppOrderModal product={product} onClose={() => setShowModal(false)} />
            ) */}
        </>
    );
}
