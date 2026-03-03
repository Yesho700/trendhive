import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';

export const dynamic = 'force-dynamic';


export async function GET(request) {
    try {
        await dbConnect();

        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category');
        const search = searchParams.get('search');
        const featured = searchParams.get('featured');
        const minPrice = searchParams.get('minPrice');
        const maxPrice = searchParams.get('maxPrice');
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '12');
        const skip = (page - 1) * limit;

        let query = {};

        if (category && category !== 'all') {
            query.category = category;
        }

        if (featured === 'true') {
            query.featured = true;
        }

        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = parseFloat(minPrice);
            if (maxPrice) query.price.$lte = parseFloat(maxPrice);
        }

        if (search) {
            query.$text = { $search: search };
        }

        const [products, total] = await Promise.all([
            Product.find(query)
                .sort({ featured: -1, createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Product.countDocuments(query),
        ]);

        return NextResponse.json({
            success: true,
            products,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        await dbConnect();

        const body = await request.json();

        // Generate slug here so it exists before Mongoose validation runs
        // (the pre-save hook runs AFTER validation, causing "slug required" errors)
        const baseSlug = (body.name || '')
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');
        const slug = `${baseSlug}-${Date.now()}`;

        // Sanitise: ensure correct types and strip unknown sub-fields from images/videos
        const sanitizedImages = (body.images || []).map(img => ({
            url: img.url,
            publicId: img.publicId,
            alt: img.alt || '',
        }));

        const sanitizedVideos = (body.videos || []).map(vid => ({
            url: vid.url,
            publicId: vid.publicId,
            thumbnail: vid.thumbnail || '',
            name: vid.name || '',
        }));

        const productData = {
            ...body,
            slug,
            images: sanitizedImages,
            videos: sanitizedVideos,
            price: parseFloat(body.price) || 0,
            comparePrice: parseFloat(body.comparePrice) || 0,
            stock: parseInt(body.stock) || 0,
            rating: parseFloat(body.rating) || 4.5,
            reviewCount: parseInt(body.reviewCount) || 0,
            featured: Boolean(body.featured),
            tags: Array.isArray(body.tags)
                ? body.tags.map(t => String(t).trim().toLowerCase()).filter(Boolean)
                : [],
        };

        const product = await Product.create(productData);

        return NextResponse.json({ success: true, product }, { status: 201 });
    } catch (error) {
        // Return the full Mongoose validation error details for easier debugging
        const errors = error.errors
            ? Object.values(error.errors).map(e => e.message)
            : [error.message];
        return NextResponse.json(
            { success: false, error: errors.join('; '), detail: error.message },
            { status: 400 }
        );
    }
}

