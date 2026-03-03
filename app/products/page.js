'use client';
import { Suspense } from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Filter, X, ChevronDown, SlidersHorizontal } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import ProductCardSkeleton from '@/components/ProductCardSkeleton';

const CATEGORIES = ['All', 'Gadgets', 'Kitchen', 'Home Decor', 'Toys & Games', 'Gifts', 'Accessories', 'Beauty', 'Fitness', 'Stationery', 'Pets'];
const PRICE_RANGES = [
    { label: 'All Prices', min: '', max: '' },
    { label: 'Under ₹500', min: '', max: '500' },
    { label: '₹500 – ₹1,000', min: '500', max: '1000' },
    { label: '₹1,000 – ₹2,000', min: '1000', max: '2000' },
    { label: 'Above ₹2,000', min: '2000', max: '' },
];

export default function ProductsPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen pt-20 pb-16 flex items-center justify-center">
                <div className="text-gray-400">Loading products…</div>
            </div>
        }>
            <ProductsContent />
        </Suspense>
    );
}

function ProductsContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [showFilters, setShowFilters] = useState(false);

    const [filters, setFilters] = useState({
        category: searchParams.get('category') || 'All',
        search: searchParams.get('search') || '',
        priceRange: { min: '', max: '' },
    });
    const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.category && filters.category !== 'All') params.set('category', filters.category);
            if (filters.search) params.set('search', filters.search);
            if (filters.priceRange.min) params.set('minPrice', filters.priceRange.min);
            if (filters.priceRange.max) params.set('maxPrice', filters.priceRange.max);
            params.set('page', page.toString());
            params.set('limit', '12');

            const res = await fetch(`/api/products?${params.toString()}`);
            const data = await res.json();
            if (data.success) {
                setProducts(data.products);
                setTotal(data.pagination?.total || 0);
            }
        } catch (err) {
            console.error('Failed to fetch products', err);
        } finally {
            setLoading(false);
        }
    }, [filters, page]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const handleSearch = (e) => {
        e.preventDefault();
        setFilters(f => ({ ...f, search: searchInput }));
        setPage(1);
    };

    const handleCategoryChange = (cat) => {
        setFilters(f => ({ ...f, category: cat }));
        setPage(1);
    };

    const handlePriceRange = (range) => {
        setFilters(f => ({ ...f, priceRange: range }));
        setPage(1);
    };

    const clearFilters = () => {
        setFilters({ category: 'All', search: '', priceRange: { min: '', max: '' } });
        setSearchInput('');
        setPage(1);
    };

    const hasActiveFilters = filters.category !== 'All' || filters.search || filters.priceRange.min || filters.priceRange.max;

    return (
        <div className="min-h-screen pt-20 pb-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Page Header */}
                <div className="py-8">
                    <h1 className="text-3xl font-display font-bold text-white">
                        {filters.category !== 'All' ? filters.category : 'All Products'}
                    </h1>
                    <p className="text-gray-400 mt-1 text-sm">
                        {loading ? 'Loading...' : `${total} products found`}
                    </p>
                </div>

                {/* Search + Filter Bar */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <form onSubmit={handleSearch} className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search viral products..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="input-field pl-10 pr-12"
                        />
                        {searchInput && (
                            <button type="button" onClick={() => { setSearchInput(''); setFilters(f => ({ ...f, search: '' })); }}
                                className="absolute right-10 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                                <X className="w-4 h-4" />
                            </button>
                        )}
                        <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 hover:text-brand-300">
                            <Search className="w-4 h-4" />
                        </button>
                    </form>

                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="sm:hidden flex items-center gap-2 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-300 hover:text-white transition-colors"
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                        Filters
                        {hasActiveFilters && <span className="w-2 h-2 bg-brand-500 rounded-full" />}
                    </button>

                    {hasActiveFilters && (
                        <button onClick={clearFilters} className="flex items-center gap-2 px-4 py-3 text-sm text-red-400 hover:text-red-300 border border-red-900/30 rounded-xl hover:bg-red-900/10 transition-all">
                            <X className="w-4 h-4" /> Clear Filters
                        </button>
                    )}
                </div>

                <div className="flex gap-6">
                    {/* Sidebar Filters — Desktop */}
                    <aside className={`${showFilters ? 'block' : 'hidden'} sm:block w-full sm:w-60 flex-shrink-0 space-y-6`}>
                        {/* Category */}
                        <div className="card p-4">
                            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                                <Filter className="w-4 h-4 text-brand-400" /> Categories
                            </h3>
                            <div className="space-y-1">
                                {CATEGORIES.map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => handleCategoryChange(cat)}
                                        className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-all ${filters.category === cat
                                            ? 'bg-brand-500/20 text-brand-300 font-medium'
                                            : 'text-gray-400 hover:text-white hover:bg-gray-800'
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Price Range */}
                        <div className="card p-4">
                            <h3 className="font-semibold text-white mb-3">Price Range</h3>
                            <div className="space-y-1">
                                {PRICE_RANGES.map((range) => (
                                    <button
                                        key={range.label}
                                        onClick={() => handlePriceRange({ min: range.min, max: range.max })}
                                        className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-all ${filters.priceRange.min === range.min && filters.priceRange.max === range.max
                                            ? 'bg-accent-500/20 text-accent-300 font-medium'
                                            : 'text-gray-400 hover:text-white hover:bg-gray-800'
                                            }`}
                                    >
                                        {range.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* Product Grid */}
                    <div className="flex-1">
                        {/* Category chips (mobile) */}
                        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-4 sm:hidden">
                            {CATEGORIES.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => handleCategoryChange(cat)}
                                    className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-full border transition-all ${filters.category === cat
                                        ? 'bg-brand-500 border-brand-500 text-white'
                                        : 'border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                                {[...Array(12)].map((_, i) => <ProductCardSkeleton key={i} />)}
                            </div>
                        ) : products.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="text-6xl mb-4">🔍</div>
                                <h3 className="text-xl font-bold text-gray-300 mb-2">No products found</h3>
                                <p className="text-gray-500 mb-6">Try adjusting your filters or search term</p>
                                <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                                    {products.map((product) => (
                                        <ProductCard key={product._id} product={product} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {total > 12 && (
                                    <div className="flex justify-center gap-2 mt-10">
                                        <button
                                            onClick={() => setPage(p => Math.max(1, p - 1))}
                                            disabled={page === 1}
                                            className="px-4 py-2 rounded-lg bg-gray-800 text-sm text-gray-300 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                        >
                                            Previous
                                        </button>
                                        <span className="px-4 py-2 text-sm text-gray-400">
                                            Page {page} of {Math.ceil(total / 12)}
                                        </span>
                                        <button
                                            onClick={() => setPage(p => p + 1)}
                                            disabled={page >= Math.ceil(total / 12)}
                                            className="px-4 py-2 rounded-lg bg-gray-800 text-sm text-gray-300 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                        >
                                            Next
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
