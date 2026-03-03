import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Generate a signed upload URL — works for both images and videos
export async function POST(request) {
    try {
        const { folder = 'trendhive/products', resourceType = 'image' } = await request.json();

        const timestamp = Math.round(new Date().getTime() / 1000);

        // sign with resource_type for videos
        const paramsToSign = { timestamp, folder };

        const signature = cloudinary.utils.api_sign_request(
            paramsToSign,
            process.env.CLOUDINARY_API_SECRET
        );

        return NextResponse.json({
            success: true,
            signature,
            timestamp,
            cloudName: process.env.CLOUDINARY_CLOUD_NAME,
            apiKey: process.env.CLOUDINARY_API_KEY,
            folder,
            resourceType, // 'image' or 'video'
        });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// Delete asset from Cloudinary by publicId (works for both images and videos)
export async function DELETE(request) {
    try {
        const { publicId, resourceType = 'image' } = await request.json();

        if (!publicId) {
            return NextResponse.json({ success: false, error: 'Public ID required' }, { status: 400 });
        }

        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType,
        });

        return NextResponse.json({ success: true, result });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
