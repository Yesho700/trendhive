'use client';
import { useState } from 'react';
import { X, MessageCircle, User, Phone, MapPin, Minus, Plus, ShoppingBag } from 'lucide-react';

export default function WhatsAppOrderModal({ product, onClose }) {
    const [form, setForm] = useState({ name: '', phone: '', address: '', quantity: 1 });
    const [loading, setLoading] = useState(false);

    const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919876543210';

    const totalPrice = product.price * form.quantity;

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);

        const message = `🛍️ *New Order - TrendHive*

📦 *Product:* ${product.name}
💰 *Price:* ₹${product.price.toLocaleString()} x ${form.quantity} = ₹${totalPrice.toLocaleString()}
${product.comparePrice > product.price ? `🏷️ *You Save:* ₹${((product.comparePrice - product.price) * form.quantity).toLocaleString()}` : ''}

👤 *Customer Name:* ${form.name}
📱 *Phone:* ${form.phone}
🏠 *Delivery Address:* ${form.address}

Please confirm my order! 🙏`;

        const encodedMessage = encodeURIComponent(message);
        const waUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

        setTimeout(() => {
            window.open(waUrl, '_blank');
            setLoading(false);
            onClose();
        }, 500);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 modal-backdrop" onClick={onClose}>
            <div
                className="w-full max-w-md bg-gray-900 border border-gray-700 rounded-3xl overflow-hidden shadow-2xl animate-slide-up"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-green-600 to-green-500 p-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                <MessageCircle className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-white font-bold text-lg">Order on WhatsApp</h2>
                                <p className="text-green-100 text-xs">Fast delivery guaranteed</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                            <X className="w-5 h-5 text-white" />
                        </button>
                    </div>
                </div>

                {/* Product Summary */}
                <div className="px-5 py-4 bg-gray-800/50 border-b border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-xl bg-gray-700 overflow-hidden flex-shrink-0">
                            {product.images?.[0]?.url && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" />
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-100 font-medium line-clamp-2">{product.name}</p>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-lg font-bold text-white">₹{product.price.toLocaleString()}</span>
                                {product.comparePrice > product.price && (
                                    <span className="text-sm text-gray-400 line-through">₹{product.comparePrice.toLocaleString()}</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Quantity */}
                    <div className="flex items-center justify-between mt-4">
                        <span className="text-sm text-gray-300 font-medium">Quantity</span>
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setForm(f => ({ ...f, quantity: Math.max(1, f.quantity - 1) }))}
                                className="w-8 h-8 rounded-lg bg-gray-700 hover:bg-brand-500/30 flex items-center justify-center transition-colors"
                            >
                                <Minus className="w-3.5 h-3.5 text-white" />
                            </button>
                            <span className="text-white font-semibold w-8 text-center">{form.quantity}</span>
                            <button
                                type="button"
                                onClick={() => setForm(f => ({ ...f, quantity: Math.min(product.stock, f.quantity + 1) }))}
                                className="w-8 h-8 rounded-lg bg-gray-700 hover:bg-brand-500/30 flex items-center justify-center transition-colors"
                            >
                                <Plus className="w-3.5 h-3.5 text-white" />
                            </button>
                        </div>
                    </div>

                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-700">
                        <span className="text-gray-300 text-sm">Total Amount</span>
                        <span className="text-xl font-bold text-gradient">₹{totalPrice.toLocaleString()}</span>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1.5">Your Name *</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                required
                                placeholder="Enter your name"
                                value={form.name}
                                onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                                className="input-field pl-10"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1.5">Phone Number *</label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="tel"
                                required
                                placeholder="Your WhatsApp number"
                                value={form.phone}
                                onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                                className="input-field pl-10"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1.5">Delivery Address *</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-4 w-4 h-4 text-gray-500" />
                            <textarea
                                required
                                rows={3}
                                placeholder="Full delivery address with pincode"
                                value={form.address}
                                onChange={(e) => setForm(f => ({ ...f, address: e.target.value }))}
                                className="input-field pl-10 resize-none"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-whatsapp w-full justify-center py-3.5"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <MessageCircle className="w-5 h-5" />
                                Send Order on WhatsApp
                            </>
                        )}
                    </button>
                    <p className="text-xs text-center text-gray-500">
                        You&apos;ll be redirected to WhatsApp with pre-filled order details
                    </p>
                </form>
            </div>
        </div>
    );
}
