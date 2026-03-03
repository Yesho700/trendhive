'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { signOut } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import {
    Package, Plus, Edit, Trash2, LogOut, Zap, TrendingUp,
    Star, AlertTriangle, Search, RefreshCw, CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
    const { data: session } = useSession();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [deleting, setDeleting] = useState(null);
    const [seeding, setSeeding] = useState(false);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/products?limit=100');
            const data = await res.json();
            if (data.success) setProducts(data.products);
        } catch { toast.error('Failed to load products'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchProducts(); }, []);

    const handleDelete = async (id, name) => {
        if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
        setDeleting(id);
        try {
            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
                toast.success('Product deleted!');
                setProducts(p => p.filter(x => x._id !== id));
            } else {
                toast.error(data.error || 'Delete failed');
            }
        } catch { toast.error('Delete failed'); }
        finally { setDeleting(null); }
    };

    const handleSeed = async () => {
        if (!confirm('This will DELETE all existing products and seed fresh data. Continue?')) return;
        setSeeding(true);
        try {
            const res = await fetch('/api/seed');
            const data = await res.json();
            if (data.success) {
                toast.success(`${data.message}`);
                fetchProducts();
            } else {
                toast.error(data.error);
            }
        } catch { toast.error('Seeding failed'); }
        finally { setSeeding(false); }
    };

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase())
    );

    const stats = {
        total: products.length,
        featured: products.filter(p => p.featured).length,
        lowStock: products.filter(p => p.stock > 0 && p.stock <= 5).length,
        outOfStock: products.filter(p => p.stock === 0).length,
    };

    return (
        <div className="min-h-screen bg-gray-950">
            {/* Admin Navbar */}
            <header className="bg-gray-900/90 backdrop-blur-xl border-b border-gray-800 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
                                <Zap className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <div className="font-bold text-white text-sm font-display">TrendHive Admin</div>
                                <div className="text-xs text-gray-500">{session?.user?.email}</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleSeed}
                                disabled={seeding}
                                className="hidden sm:flex items-center gap-2 px-3 py-2 text-xs text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-all border border-gray-700"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} />
                                {seeding ? 'Seeding...' : 'Seed Data'}
                            </button>
                            <Link href="/admin/products/new" className="btn-primary text-sm px-4 py-2">
                                <Plus className="w-4 h-4" />
                                Add Product
                            </Link>
                            <button
                                onClick={() => signOut({ callbackUrl: '/' })}
                                className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    {[
                        { label: 'Total Products', value: stats.total, icon: Package, color: 'text-brand-400 bg-brand-500/10' },
                        { label: 'Featured', value: stats.featured, icon: Star, color: 'text-yellow-400 bg-yellow-500/10' },
                        { label: 'Low Stock', value: stats.lowStock, icon: AlertTriangle, color: 'text-orange-400 bg-orange-500/10' },
                        { label: 'Out of Stock', value: stats.outOfStock, icon: TrendingUp, color: 'text-red-400 bg-red-500/10' },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <div key={label} className="card p-5">
                            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <div className="text-2xl font-display font-bold text-white">{value}</div>
                            <div className="text-xs text-gray-400 mt-0.5">{label}</div>
                        </div>
                    ))}
                </div>

                {/* Search + Table */}
                <div className="card overflow-hidden">
                    <div className="flex items-center justify-between p-5 border-b border-gray-800">
                        <h2 className="font-bold text-white text-lg">Products</h2>
                        <div className="relative w-56">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="input-field pl-9 py-2 text-sm"
                            />
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-16 text-gray-500">
                            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                            <p className="text-sm">No products found</p>
                            <Link href="/admin/products/new" className="btn-primary mt-4 inline-flex text-sm">
                                <Plus className="w-4 h-4" /> Add First Product
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-800 text-left">
                                        <th className="px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Product</th>
                                        <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden sm:table-cell">Category</th>
                                        <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Price</th>
                                        <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden md:table-cell">Stock</th>
                                        <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden md:table-cell">Featured</th>
                                        <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800/50">
                                    {filtered.map((product) => (
                                        <tr key={product._id} className="hover:bg-gray-800/30 transition-colors group">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-11 h-11 rounded-xl overflow-hidden bg-gray-800 flex-shrink-0">
                                                        {product.images?.[0]?.url ? (
                                                            <Image
                                                                src={product.images[0].url}
                                                                alt={product.name}
                                                                width={44}
                                                                height={44}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-gray-600">
                                                                <Package className="w-5 h-5" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-medium text-gray-100 truncate max-w-[180px]">{product.name}</div>
                                                        <div className="text-gray-500 text-xs truncate max-w-[180px]">{product.slug}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 hidden sm:table-cell">
                                                <span className="badge bg-brand-500/10 text-brand-400">{product.category}</span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="font-semibold text-white">₹{product.price.toLocaleString()}</div>
                                                {product.comparePrice > product.price && (
                                                    <div className="text-xs text-gray-500 line-through">₹{product.comparePrice.toLocaleString()}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-4 hidden md:table-cell">
                                                <span className={`badge ${product.stock === 0 ? 'bg-red-900/30 text-red-400' :
                                                        product.stock <= 5 ? 'bg-orange-900/30 text-orange-400' :
                                                            'bg-green-900/30 text-green-400'
                                                    }`}>
                                                    {product.stock === 0 ? 'Out of Stock' : `${product.stock} left`}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 hidden md:table-cell">
                                                {product.featured ? (
                                                    <CheckCircle2 className="w-5 h-5 text-brand-400" />
                                                ) : (
                                                    <span className="text-gray-600">—</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        href={`/admin/products/${product._id}/edit`}
                                                        className="p-2 text-gray-400 hover:text-brand-400 hover:bg-brand-500/10 rounded-lg transition-all"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(product._id, product.name)}
                                                        disabled={deleting === product._id}
                                                        className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-900/10 rounded-lg transition-all disabled:opacity-50"
                                                    >
                                                        {deleting === product._id ? (
                                                            <div className="w-4 h-4 border border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                                                        ) : (
                                                            <Trash2 className="w-4 h-4" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <div className="px-5 py-3 border-t border-gray-800 text-xs text-gray-500">
                        Showing {filtered.length} of {products.length} products
                    </div>
                </div>
            </main>
        </div>
    );
}
