import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function GET(request, { params }) {
    try {
        await dbConnect();

        const id = params.id;
        // MongoDB ObjectIds are exactly 24 hex characters
        const isObjectId = /^[a-f\d]{24}$/i.test(id);

        let product;
        if (isObjectId) {
            product = await Product.findById(id).lean();
        }
        // If not found by _id (or not an ObjectId), try by slug
        if (!product) {
            product = await Product.findOne({ slug: id }).lean();
        }

        if (!product) {
            return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, product });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    try {
        await dbConnect();
        const body = await request.json();

        // Sanitize images and videos to strip extra upload-helper fields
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

        const updateData = {
            ...body,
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

        const product = await Product.findByIdAndUpdate(
            params.id,
            { $set: updateData },
            { new: true, runValidators: false }  // runValidators:false avoids slug uniqueness re-check on update  
        );

        if (!product) {
            return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, product });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
}

export async function DELETE(request, { params }) {
    try {
        await dbConnect();
        const product = await Product.findById(params.id);

        if (!product) {
            return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
        }

        // Delete images from Cloudinary
        if (product.images && product.images.length > 0) {
            await Promise.all(
                product.images.map(img =>
                    cloudinary.uploader.destroy(img.publicId, { resource_type: 'image' }).catch(console.error)
                )
            );
        }

        // Delete videos from Cloudinary
        if (product.videos && product.videos.length > 0) {
            await Promise.all(
                product.videos.map(vid =>
                    cloudinary.uploader.destroy(vid.publicId, { resource_type: 'video' }).catch(console.error)
                )
            );
        }

        await Product.findByIdAndDelete(params.id);

        return NextResponse.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
