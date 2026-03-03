import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import dbConnect from '@/lib/db';
import mongoose from 'mongoose';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// GET /api/cloudinary-videos — lists all videos in the trendhive/products folder
export async function GET() {
    try {
        const result = await cloudinary.api.resources({
            type: 'upload',
            resource_type: 'video',
            prefix: 'trendhive/products',
            max_results: 50,
        });

        return NextResponse.json({
            success: true,
            count: result.resources.length,
            videos: result.resources.map(v => ({
                publicId: v.public_id,
                url: v.secure_url,
                created: v.created_at,
                format: v.format,
                bytes: v.bytes,
            })),
        });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// POST /api/cloudinary-videos — attach a Cloudinary video directly to a product
// Uses raw MongoDB driver to bypass any Mongoose model caching / schema restrictions
export async function POST(request) {
    try {
        const { productId, publicId, url, name } = await request.json();
        await dbConnect();

        // Use the raw native MongoDB collection to bypass Mongoose schema cache
        const db = mongoose.connection.db;
        const collection = db.collection('products');

        const videoDoc = {
            url,
            publicId,
            thumbnail: url
                .replace('/upload/', '/upload/so_0,w_400/')
                .replace(/\.[^.]+$/, '.jpg'),
            name: name || publicId.split('/').pop(),
        };

        const result = await collection.updateOne(
            { _id: new mongoose.Types.ObjectId(productId) },
            { $push: { videos: videoDoc }, $set: { updatedAt: new Date() } }
        );

        if (result.modifiedCount === 0) {
            return NextResponse.json({ success: false, error: 'Product not found or not modified' }, { status: 404 });
        }

        // Fetch updated doc to confirm
        const updated = await collection.findOne({ _id: new mongoose.Types.ObjectId(productId) });

        return NextResponse.json({
            success: true,
            modifiedCount: result.modifiedCount,
            videos: updated?.videos || [],
        });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
