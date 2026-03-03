'use client';
import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import Image from 'next/image';
import Link from 'next/link';
import {
    ArrowLeft, Upload, X, Save, Loader2, ImageIcon, Star, Film, Play
} from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
    'Gadgets', 'Kitchen', 'Home Decor', 'Toys & Games',
    'Gifts', 'Accessories', 'Beauty', 'Fitness', 'Stationery', 'Pets'
];

const DEFAULT_FORM = {
    name: '', description: '', price: '', comparePrice: '',
    category: 'Gadgets', stock: '', featured: false,
    tags: '', rating: '4.5', reviewCount: '0',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isVideoFile(file) {
    return file.type.startsWith('video/');
}

function getResourceType(file) {
    return isVideoFile(file) ? 'video' : 'image';
}

async function uploadToCloudinary(file) {
    const resourceType = getResourceType(file);

    // 1. Get signed upload params
    const sigRes = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: 'trendhive/products', resourceType }),
    });
    const sigData = await sigRes.json();
    if (!sigData.success) throw new Error('Failed to get upload signature');

    // 2. Upload directly to Cloudinary
    const fd = new FormData();
    fd.append('file', file);
    fd.append('api_key', sigData.apiKey);
    fd.append('timestamp', sigData.timestamp);
    fd.append('signature', sigData.signature);
    fd.append('folder', sigData.folder);

    // Use the correct endpoint: /image/upload or /video/upload
    const endpoint = `https://api.cloudinary.com/v1_1/${sigData.cloudName}/${resourceType}/upload`;
    const uploadRes = await fetch(endpoint, { method: 'POST', body: fd });
    const uploadData = await uploadRes.json();

    if (uploadData.error) throw new Error(uploadData.error.message);

    return {
        url: uploadData.secure_url,
        publicId: uploadData.public_id,
        resourceType,
        name: file.name,
        // For videos Cloudinary auto-generates a thumbnail
        thumbnail: resourceType === 'video'
            ? uploadData.secure_url.replace('/upload/', '/upload/so_0,w_400/').replace(/\.[^.]+$/, '.jpg')
            : '',
        alt: file.name,
    };
}

async function deleteFromCloudinary(publicId, resourceType = 'image') {
    try {
        await fetch('/api/upload', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ publicId, resourceType }),
        });
    } catch { /* silent — don't block UI */ }
}

// ─── Media Preview ─────────────────────────────────────────────────────────────

function MediaPreview({ media, idx, onRemove, isVideo }) {
    const [playing, setPlaying] = useState(false);

    return (
        <div className="relative group rounded-xl overflow-hidden border border-gray-700 bg-gray-800 w-28 h-28 flex-shrink-0">
            {isVideo ? (
                <>
                    {!playing ? (
                        <>
                            {media.thumbnail ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={media.thumbnail}
                                    alt="Video thumbnail"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-500">
                                    <Film className="w-10 h-10" />
                                </div>
                            )}
                            {/* Play button overlay */}
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/60 transition-all">
                                <button
                                    type="button"
                                    onClick={() => setPlaying(true)}
                                    className="w-9 h-9 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center backdrop-blur-sm transition-all"
                                >
                                    <Play className="w-4 h-4 text-white fill-white" />
                                </button>
                            </div>
                        </>
                    ) : (
                        <video
                            src={media.url}
                            controls
                            autoPlay
                            className="w-full h-full object-cover"
                            onEnded={() => setPlaying(false)}
                        />
                    )}
                    {/* Video badge */}
                    <div className="absolute top-1.5 right-1.5 bg-purple-600/90 text-white text-[10px] font-bold px-1.5 py-0.5 rounded backdrop-blur-sm">
                        VIDEO
                    </div>
                </>
            ) : (
                <Image
                    src={media.url}
                    alt={media.alt || `Image ${idx + 1}`}
                    fill
                    className="object-cover"
                    sizes="112px"
                />
            )}

            {/* Main badge for first image */}
            {!isVideo && idx === 0 && (
                <div className="absolute top-1.5 left-1.5 bg-brand-500/90 text-white text-[10px] font-bold px-1.5 py-0.5 rounded backdrop-blur-sm">
                    MAIN
                </div>
            )}

            {/* Remove button */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-2">
                <button
                    type="button"
                    onClick={onRemove}
                    className="p-1.5 bg-red-500 hover:bg-red-600 rounded-lg text-white transition-colors flex items-center gap-1 text-xs font-medium"
                >
                    <X className="w-3 h-3" />
                    Remove
                </button>
            </div>
        </div>
    );
}

// ─── Upload Zone ───────────────────────────────────────────────────────────────

function UploadZone({ onDrop, uploading, isDragActive, disabled, getRootProps, getInputProps, accept }) {
    return (
        <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${isDragActive
                    ? 'border-brand-500 bg-brand-500/10 scale-[1.01]'
                    : disabled
                        ? 'border-gray-800 opacity-50 cursor-not-allowed'
                        : 'border-gray-700 hover:border-brand-500/50 hover:bg-brand-500/5 cursor-pointer'
                }`}
        >
            <input {...getInputProps()} />
            <Upload className="w-10 h-10 text-gray-500 mx-auto mb-3" />
            {uploading ? (
                <div className="flex items-center justify-center gap-2 text-brand-400">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm font-medium">Uploading to Cloudinary...</span>
                </div>
            ) : (
                <>
                    <p className="text-gray-300 text-sm font-medium">
                        {isDragActive ? 'Drop files here...' : 'Drag & drop or click to browse'}
                    </p>
                    <p className="text-gray-500 text-xs mt-1.5">
                        {accept === 'video' ? 'MP4, MOV, WebM — up to 100MB' : 'PNG, JPG, WEBP, GIF — up to 10MB'}
                    </p>
                </>
            )}
        </div>
    );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function ProductForm({ initialData = null, productId = null }) {
    const router = useRouter();
    const [form, setForm] = useState(initialData ? {
        ...initialData,
        tags: initialData.tags?.join(', ') || '',
        comparePrice: initialData.comparePrice || '',
    } : DEFAULT_FORM);

    const [images, setImages] = useState(initialData?.images || []);
    const [videos, setVideos] = useState(initialData?.videos || []);
    const [uploadingImages, setUploadingImages] = useState(false);
    const [uploadingVideos, setUploadingVideos] = useState(false);
    const [saving, setSaving] = useState(false);

    // ── Image dropzone ──
    const onDropImages = useCallback(async (acceptedFiles) => {
        const onlyImages = acceptedFiles.filter(f => !isVideoFile(f));
        if (images.length + onlyImages.length > 6) {
            toast.error('Maximum 6 images allowed');
            return;
        }
        if (onlyImages.length === 0) {
            toast.error('Please select image files (PNG, JPG, WEBP)');
            return;
        }
        setUploadingImages(true);
        try {
            const uploads = await Promise.all(onlyImages.map(uploadToCloudinary));
            setImages(prev => [...prev, ...uploads]);
            toast.success(`${uploads.length} image${uploads.length > 1 ? 's' : ''} uploaded! ✅`);
        } catch (err) {
            toast.error('Image upload failed: ' + err.message);
        } finally {
            setUploadingImages(false);
        }
    }, [images.length]);

    const { getRootProps: getImgRz, getInputProps: getImgIn, isDragActive: imgDrag } = useDropzone({
        onDrop: onDropImages,
        accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif'] },
        maxFiles: 6,
        disabled: uploadingImages || images.length >= 6,
    });

    // ── Video dropzone ──
    const onDropVideos = useCallback(async (acceptedFiles) => {
        const onlyVideos = acceptedFiles.filter(isVideoFile);
        if (videos.length + onlyVideos.length > 3) {
            toast.error('Maximum 3 videos allowed');
            return;
        }
        if (onlyVideos.length === 0) {
            toast.error('Please select video files (MP4, MOV, WebM)');
            return;
        }
        setUploadingVideos(true);
        try {
            const uploads = await Promise.all(onlyVideos.map(uploadToCloudinary));
            setVideos(prev => [...prev, ...uploads]);
            toast.success(`${uploads.length} video${uploads.length > 1 ? 's' : ''} uploaded! ✅`);
        } catch (err) {
            toast.error('Video upload failed: ' + err.message);
        } finally {
            setUploadingVideos(false);
        }
    }, [videos.length]);

    const { getRootProps: getVidRz, getInputProps: getVidIn, isDragActive: vidDrag } = useDropzone({
        onDrop: onDropVideos,
        accept: { 'video/*': ['.mp4', '.mov', '.webm', '.avi'] },
        maxFiles: 3,
        disabled: uploadingVideos || videos.length >= 3,
    });

    // ── Remove handlers ──
    const removeImage = async (idx) => {
        const img = images[idx];
        setImages(prev => prev.filter((_, i) => i !== idx));
        toast.success('Image removed');
        await deleteFromCloudinary(img.publicId, 'image');
    };

    const removeVideo = async (idx) => {
        const vid = videos[idx];
        setVideos(prev => prev.filter((_, i) => i !== idx));
        toast.success('Video removed');
        await deleteFromCloudinary(vid.publicId, 'video');
    };

    // ── Form submit ──
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (images.length === 0) {
            toast.error('At least one product image is required');
            return;
        }
        setSaving(true);
        try {
            const payload = {
                ...form,
                price: parseFloat(form.price),
                comparePrice: parseFloat(form.comparePrice) || 0,
                stock: parseInt(form.stock),
                rating: parseFloat(form.rating),
                reviewCount: parseInt(form.reviewCount),
                tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
                images: images.map(({ url, publicId, alt }) => ({ url, publicId, alt: alt || '' })),
                videos: videos.map(({ url, publicId, thumbnail, name }) => ({ url, publicId, thumbnail: thumbnail || '', name: name || '' })),
            };

            const url = productId ? `/api/products/${productId}` : '/api/products';
            const method = productId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();

            if (data.success) {
                toast.success(productId ? '✅ Product updated!' : '✅ Product created!');
                router.push('/admin');
            } else {
                toast.error(data.error || 'Save failed');
            }
        } catch {
            toast.error('Something went wrong. Check the console.');
        } finally {
            setSaving(false);
        }
    };

    const setField = (key, value) => setForm(f => ({ ...f, [key]: value }));
    const isUploading = uploadingImages || uploadingVideos;

    return (
        <div className="min-h-screen bg-gray-950 pb-16">
            {/* Header */}
            <header className="bg-gray-900/90 backdrop-blur-xl border-b border-gray-800 sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/admin" className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-all">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="font-bold text-white text-lg font-display">
                            {productId ? 'Edit Product' : 'Add New Product'}
                        </h1>
                    </div>
                    <button
                        form="product-form"
                        type="submit"
                        disabled={saving || isUploading}
                        className="btn-primary text-sm px-5 py-2.5"
                    >
                        {saving
                            ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                            : <><Save className="w-4 h-4" /> Save Product</>
                        }
                    </button>
                </div>
            </header>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                <form id="product-form" onSubmit={handleSubmit} className="space-y-6">

                    {/* ── Images Section ─────────────────────────────────── */}
                    <div className="card p-6">
                        <h2 className="font-semibold text-white mb-1 flex items-center gap-2">
                            <ImageIcon className="w-5 h-5 text-brand-400" />
                            Product Images
                            <span className="text-xs font-normal text-gray-500 ml-1">({images.length}/6) · First image = main display</span>
                        </h2>
                        <p className="text-xs text-gray-500 mb-4">PNG, JPG, WEBP. Max 6 images. Drag to reorder (first = main).</p>

                        <UploadZone
                            getRootProps={getImgRz}
                            getInputProps={getImgIn}
                            isDragActive={imgDrag}
                            uploading={uploadingImages}
                            disabled={uploadingImages || images.length >= 6}
                            accept="image"
                        />

                        {images.length > 0 && (
                            <div className="flex gap-3 flex-wrap mt-4">
                                {images.map((img, idx) => (
                                    <MediaPreview
                                        key={img.publicId || idx}
                                        media={img}
                                        idx={idx}
                                        isVideo={false}
                                        onRemove={() => removeImage(idx)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Videos Section ─────────────────────────────────── */}
                    <div className="card p-6">
                        <h2 className="font-semibold text-white mb-1 flex items-center gap-2">
                            <Film className="w-5 h-5 text-purple-400" />
                            Product Videos
                            <span className="text-xs font-normal text-gray-500 ml-1">({videos.length}/3) · Optional</span>
                        </h2>
                        <p className="text-xs text-gray-500 mb-4">MP4, MOV, WebM. Max 3 videos, up to 100MB each. Uploaded to Cloudinary.</p>

                        <UploadZone
                            getRootProps={getVidRz}
                            getInputProps={getVidIn}
                            isDragActive={vidDrag}
                            uploading={uploadingVideos}
                            disabled={uploadingVideos || videos.length >= 3}
                            accept="video"
                        />

                        {videos.length > 0 && (
                            <div className="flex gap-3 flex-wrap mt-4">
                                {videos.map((vid, idx) => (
                                    <MediaPreview
                                        key={vid.publicId || idx}
                                        media={vid}
                                        idx={idx}
                                        isVideo={true}
                                        onRemove={() => removeVideo(idx)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Basic Info ─────────────────────────────────────── */}
                    <div className="card p-6">
                        <h2 className="font-semibold text-white mb-5">Basic Information</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5">Product Name *</label>
                                <input
                                    type="text" required
                                    placeholder="e.g. Galaxy Projector Star Light"
                                    value={form.name} onChange={e => setField('name', e.target.value)}
                                    className="input-field"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5">Description *</label>
                                <textarea
                                    required rows={5}
                                    placeholder="Describe the product in detail — features, materials, dimensions..."
                                    value={form.description} onChange={e => setField('description', e.target.value)}
                                    className="input-field resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Category *</label>
                                    <select
                                        required value={form.category} onChange={e => setField('category', e.target.value)}
                                        className="input-field"
                                    >
                                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Tags (comma-separated)</label>
                                    <input
                                        type="text"
                                        placeholder="viral, kitchen, gadget, gift"
                                        value={form.tags} onChange={e => setField('tags', e.target.value)}
                                        className="input-field"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Pricing & Stock ────────────────────────────────── */}
                    <div className="card p-6">
                        <h2 className="font-semibold text-white mb-5">Pricing & Stock</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5">Sale Price (₹) *</label>
                                <input
                                    type="number" required min="0" placeholder="999"
                                    value={form.price} onChange={e => setField('price', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5">MRP / Compare Price (₹)</label>
                                <input
                                    type="number" min="0" placeholder="1999"
                                    value={form.comparePrice} onChange={e => setField('comparePrice', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5">Stock Qty *</label>
                                <input
                                    type="number" required min="0" placeholder="50"
                                    value={form.stock} onChange={e => setField('stock', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5">Rating (0–5)</label>
                                <input
                                    type="number" step="0.1" min="0" max="5"
                                    value={form.rating} onChange={e => setField('rating', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5">Review Count</label>
                                <input
                                    type="number" min="0" placeholder="0"
                                    value={form.reviewCount} onChange={e => setField('reviewCount', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div className="flex items-end pb-1">
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <div
                                        onClick={() => setField('featured', !form.featured)}
                                        className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${form.featured ? 'bg-brand-500' : 'bg-gray-700'}`}
                                    >
                                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${form.featured ? 'left-7' : 'left-1'}`} />
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-gray-200 flex items-center gap-1.5">
                                            <Star className="w-4 h-4 text-yellow-400" />
                                            Featured Product
                                        </div>
                                        <div className="text-xs text-gray-500">Show on homepage as trending</div>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </div>

                </form>
            </div>
        </div>
    );
}
