import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import Admin from '@/models/Admin';

const products = [
    {
        name: 'Galaxy Projector Star Light',
        description: 'Transform your room into a stunning galaxy! This LED star projector creates a mesmerizing night sky with colorful nebula effects. Perfect for bedrooms, parties, and romantic evenings. Multiple color modes with remote control.',
        price: 1299,
        comparePrice: 2499,
        category: 'Home Decor',
        stock: 50,
        featured: true,
        tags: ['viral', 'room decor', 'led', 'galaxy', 'night light'],
        rating: 4.8,
        reviewCount: 1247,
        images: [
            { url: 'https://images.unsplash.com/photo-1518051870910-a46e30d9db16?w=600', publicId: 'trendhive/galaxy-projector-1', alt: 'Galaxy Projector' },
        ],
    },
    {
        name: 'Mini Waffle Maker Machine',
        description: 'Make fluffy, golden waffles in just 3 minutes! Compact design perfect for small kitchens and quick breakfasts. Non-stick plates for easy cleaning. Great gift for foodies and home cooks.',
        price: 899,
        comparePrice: 1799,
        category: 'Kitchen',
        stock: 35,
        featured: true,
        tags: ['viral', 'breakfast', 'waffle', 'cooking', 'kitchen gadget'],
        rating: 4.7,
        reviewCount: 892,
        images: [
            { url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600', publicId: 'trendhive/waffle-maker-1', alt: 'Mini Waffle Maker' },
        ],
    },
    {
        name: 'Magnetic Floating Globe',
        description: 'Stunning anti-gravity globe that floats and spins in midair using magnetic levitation technology. LED light base illuminates the earth. Perfect office decoration and conversation starter.',
        price: 2499,
        comparePrice: 4999,
        category: 'Home Decor',
        stock: 20,
        featured: true,
        tags: ['viral', 'magnetic', 'levitation', 'globe', 'office'],
        rating: 4.9,
        reviewCount: 567,
        images: [
            { url: 'https://images.unsplash.com/photo-1614854262318-831574f15f1f?w=600', publicId: 'trendhive/magnetic-globe-1', alt: 'Magnetic Floating Globe' },
        ],
    },
    {
        name: 'Electric USB Hand Warmer Power Bank',
        description: '3-in-1 device — hand warmer, power bank (10000mAh), and flashlight! Rechargeable with quick heat-up. Perfect for winters, outdoor activities, and gifting. Fits in pocket.',
        price: 799,
        comparePrice: 1599,
        category: 'Gadgets',
        stock: 80,
        featured: true,
        tags: ['viral', 'hand warmer', 'power bank', 'winter', 'outdoor'],
        rating: 4.6,
        reviewCount: 2134,
        images: [
            { url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600', publicId: 'trendhive/hand-warmer-1', alt: 'Hand Warmer Power Bank' },
        ],
    },
    {
        name: 'Mushroom Night Light Lamp',
        description: 'Adorable rechargeable mushroom lamp with warm LED glow. Touch-control dimming, 3 brightness levels. Perfect for bedside table, kids room, or as aesthetic desk decor. USB-C charging.',
        price: 549,
        comparePrice: 999,
        category: 'Home Decor',
        stock: 60,
        featured: true,
        tags: ['viral', 'mushroom', 'lamp', 'aesthetic', 'led', 'bedside'],
        rating: 4.8,
        reviewCount: 3421,
        images: [
            { url: 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=600', publicId: 'trendhive/mushroom-lamp-1', alt: 'Mushroom Night Light' },
        ],
    },
    {
        name: 'Smart Egg Cooker Electric',
        description: 'Cook 6 eggs perfectly — hard boiled, soft boiled, poached, or scrambled. Auto-shutoff when done. No more guesswork! Compact, easy to clean, and BPA-free.',
        price: 699,
        comparePrice: 1299,
        category: 'Kitchen',
        stock: 45,
        featured: false,
        tags: ['viral', 'egg cooker', 'kitchen', 'breakfast', 'smart'],
        rating: 4.5,
        reviewCount: 788,
        images: [
            { url: 'https://images.unsplash.com/photo-1571748982800-fa51082c2224?w=600', publicId: 'trendhive/egg-cooker-1', alt: 'Electric Egg Cooker' },
        ],
    },
    {
        name: 'Wireless Charging Pad 3-in-1',
        description: 'Charge your phone, earbuds, and smartwatch simultaneously! 15W fast charging, compatible with all Qi devices. Sleek minimal design with LED indicator. Works with iPhone, Samsung, and more.',
        price: 1199,
        comparePrice: 2399,
        category: 'Gadgets',
        stock: 30,
        featured: true,
        tags: ['viral', 'wireless charger', 'fast charging', 'gadget', 'tech'],
        rating: 4.7,
        reviewCount: 1876,
        images: [
            { url: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=600', publicId: 'trendhive/wireless-charger-1', alt: 'Wireless Charging Pad' },
        ],
    },
    {
        name: 'Infinity Mirror LED Tunnel',
        description: 'Create a mesmerizing infinite tunnel effect with this LED mirror frame. RGB color modes, multiple lighting patterns. Perfect for gaming setups, beauty stations, and Instagram photos.',
        price: 1799,
        comparePrice: 3499,
        category: 'Home Decor',
        stock: 15,
        featured: true,
        tags: ['viral', 'infinity mirror', 'led', 'rgb', 'gaming', 'aesthetic'],
        rating: 4.9,
        reviewCount: 945,
        images: [
            { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', publicId: 'trendhive/infinity-mirror-1', alt: 'Infinity Mirror LED' },
        ],
    },
    {
        name: 'Mini Facial Steamer',
        description: 'Professional nano-ionic facial steamer for home use. Opens pores, deep cleanses, and hydrates skin. 5-minute heat up, continuous steam for 15 minutes. Portable and lightweight.',
        price: 899,
        comparePrice: 1999,
        category: 'Beauty',
        stock: 40,
        featured: true,
        tags: ['viral', 'facial steamer', 'skincare', 'beauty', 'nano-ionic'],
        rating: 4.6,
        reviewCount: 2267,
        images: [
            { url: 'https://images.unsplash.com/photo-1571646034647-52e6ea84b28c?w=600', publicId: 'trendhive/facial-steamer-1', alt: 'Mini Facial Steamer' },
        ],
    },
    {
        name: 'Portable Blender Smoothie Maker',
        description: 'Make fresh smoothies anywhere! 6-blade stainless steel cutter, USB rechargeable, 300ml capacity. Perfect for gym, office, and travel. BPA-free and easy to clean in seconds.',
        price: 749,
        comparePrice: 1499,
        category: 'Kitchen',
        stock: 55,
        featured: false,
        tags: ['viral', 'blender', 'smoothie', 'portable', 'gym', 'usb'],
        rating: 4.5,
        reviewCount: 1654,
        images: [
            { url: 'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?w=600', publicId: 'trendhive/portable-blender-1', alt: 'Portable Blender' },
        ],
    },
    {
        name: 'Neon Sign Custom LED Light',
        description: 'Vibrant LED neon light in popular designs — "Good Vibes", "Dream Big", and more. Energy-saving, flexible, wall-mounted. Perfect for bedrooms, cafes, photo studios, and party backdrops.',
        price: 1599,
        comparePrice: 2999,
        category: 'Home Decor',
        stock: 25,
        featured: false,
        tags: ['viral', 'neon sign', 'led', 'room decor', 'aesthetic'],
        rating: 4.8,
        reviewCount: 1123,
        images: [
            { url: 'https://images.unsplash.com/photo-1567095761054-7a02e69e5c43?w=600', publicId: 'trendhive/neon-sign-1', alt: 'Neon Sign LED' },
        ],
    },
    {
        name: 'Anti-Gravity Magnetic Pen',
        description: 'Mesmerizing pen that defies gravity! Spin, balance, and display on any metal surface. Smooth writing with premium refillable ink. Unique gift for executives, students, and pen lovers.',
        price: 399,
        comparePrice: 799,
        category: 'Stationery',
        stock: 100,
        featured: false,
        tags: ['viral', 'magnetic pen', 'gift', 'office', 'gadget'],
        rating: 4.4,
        reviewCount: 432,
        images: [
            { url: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600', publicId: 'trendhive/magnetic-pen-1', alt: 'Magnetic Pen' },
        ],
    },
    {
        name: 'Smart Water Bottle Temperature Display',
        description: 'Digital temperature display shows liquid temp instantly. 500ml double-wall stainless steel, keeps hot 12h / cold 24h. Leak-proof, BPA-free. Perfect for office, gym, and travel.',
        price: 899,
        comparePrice: 1699,
        category: 'Fitness',
        stock: 65,
        featured: false,
        tags: ['viral', 'water bottle', 'temperature', 'smart', 'gym', 'fitness'],
        rating: 4.7,
        reviewCount: 3456,
        images: [
            { url: 'https://images.unsplash.com/photo-1556742031-c6961e8560b0?w=600', publicId: 'trendhive/smart-bottle-1', alt: 'Smart Water Bottle' },
        ],
    },
    {
        name: 'Pop It Fidget Toy Set',
        description: 'Stress-relieving silicone pop fidget toys in fun shapes and colors. Pack of 5 different designs. Great for anxiety relief, focus, and sensory play. Perfect gift for kids and adults.',
        price: 299,
        comparePrice: 599,
        category: 'Toys & Games',
        stock: 200,
        featured: false,
        tags: ['viral', 'pop it', 'fidget', 'stress relief', 'kids', 'sensory'],
        rating: 4.6,
        reviewCount: 5678,
        images: [
            { url: 'https://images.unsplash.com/photo-1626544827763-d516dce335e2?w=600', publicId: 'trendhive/pop-it-1', alt: 'Pop It Fidget Toys' },
        ],
    },
    {
        name: 'LED Strip Lights RGB Smart',
        description: '5 metres of flexible RGB LED strip lights with app control and music sync. 16 million colors, 20+ lighting modes. Self-adhesive, cuttable, perfect for TV backlight and room ambiance.',
        price: 599,
        comparePrice: 1199,
        category: 'Home Decor',
        stock: 120,
        featured: false,
        tags: ['viral', 'led strip', 'rgb', 'room decor', 'smart light', 'music sync'],
        rating: 4.6,
        reviewCount: 8901,
        images: [
            { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', publicId: 'trendhive/led-strip-1', alt: 'RGB LED Strip Lights' },
        ],
    },
    {
        name: 'Cute Succulent Cake Candle Set',
        description: 'Handcrafted succulent-shaped soy candles that look exactly like real plants! Set of 3, aromatherapy scented. Burns for 30+ hours. Perfect gift for plant moms and home décor enthusiasts.',
        price: 649,
        comparePrice: 1299,
        category: 'Gifts',
        stock: 30,
        featured: false,
        tags: ['viral', 'candle', 'succulent', 'gift', 'aromatherapy', 'handmade'],
        rating: 4.9,
        reviewCount: 567,
        images: [
            { url: 'https://images.unsplash.com/photo-1602607144878-ddef53e7d2fd?w=600', publicId: 'trendhive/candle-set-1', alt: 'Succulent Candle Set' },
        ],
    },
    {
        name: 'Foldable Neck Fan Wearable',
        description: 'Hands-free personal neck fan with powerful airflow. 3 speeds, 360° airflow, ultra-quiet motor. USB rechargeable with 8-hour battery. Folds flat for easy storage. Perfect for summer.',
        price: 799,
        comparePrice: 1499,
        category: 'Gadgets',
        stock: 40,
        featured: false,
        tags: ['viral', 'neck fan', 'wearable', 'summer', 'usb', 'portable'],
        rating: 4.5,
        reviewCount: 1234,
        images: [
            { url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600', publicId: 'trendhive/neck-fan-1', alt: 'Wearable Neck Fan' },
        ],
    },
    {
        name: 'Dalgona Coffee Whisk Electric',
        description: 'Make whipped coffee, matcha foam, and protein shakes in seconds! Mini electric whisk with 3 speeds. USB rechargeable, portable, easy to clean. Perfect for coffee lovers and baristas.',
        price: 249,
        comparePrice: 499,
        category: 'Kitchen',
        stock: 150,
        featured: false,
        tags: ['viral', 'dalgona', 'coffee', 'whisk', 'electric', 'matcha'],
        rating: 4.7,
        reviewCount: 4321,
        images: [
            { url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600', publicId: 'trendhive/coffee-whisk-1', alt: 'Electric Coffee Whisk' },
        ],
    },
    {
        name: 'Pet Paw Cleaner Cup Silicone',
        description: 'Quick and gentle way to clean muddy paws! Soft silicone bristles loosen dirt without scratching. Works for all dog sizes. Just add water, dip, and twist. Great for rainy days.',
        price: 449,
        comparePrice: 899,
        category: 'Pets',
        stock: 70,
        featured: false,
        tags: ['viral', 'pet', 'dog', 'paw cleaner', 'silicone', 'grooming'],
        rating: 4.8,
        reviewCount: 2109,
        images: [
            { url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600', publicId: 'trendhive/paw-cleaner-1', alt: 'Pet Paw Cleaner' },
        ],
    },
    {
        name: 'Acrylic Photo Frame LED Cloud',
        description: 'Glowing cloud-shaped LED frame for custom photos. Plug-in, warm white glow, perfect for personalized gifts, anniversaries, and room décor. Includes printed insert.',
        price: 899,
        comparePrice: 1799,
        category: 'Gifts',
        stock: 45,
        featured: true,
        tags: ['viral', 'photo frame', 'led', 'cloud', 'gift', 'personalized'],
        rating: 4.9,
        reviewCount: 723,
        images: [
            { url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600', publicId: 'trendhive/led-photo-frame-1', alt: 'LED Cloud Photo Frame' },
        ],
    },
    {
        name: 'Resistance Bands Complete Set',
        description: '5-level resistance band set for full-body workout at home. Premium latex, anti-snap, includes carry bag and exercise guide. Perfect for glutes, arms, yoga, pilates, and recovery.',
        price: 499,
        comparePrice: 999,
        category: 'Fitness',
        stock: 90,
        featured: false,
        tags: ['viral', 'resistance bands', 'fitness', 'gym', 'yoga', 'workout'],
        rating: 4.6,
        reviewCount: 3211,
        images: [
            { url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600', publicId: 'trendhive/resistance-bands-1', alt: 'Resistance Bands Set' },
        ],
    },
];

export async function GET() {
    try {
        await dbConnect();

        // Create admin if not exists
        const existingAdmin = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
        if (!existingAdmin) {
            await Admin.create({
                email: process.env.ADMIN_EMAIL || 'admin@trendhive.com',
                password: process.env.ADMIN_PASSWORD || 'Admin@123',
                name: 'TrendHive Admin',
            });
        }

        // Clear existing products and insert new ones
        await Product.deleteMany({});

        const createdProducts = [];
        for (const product of products) {
            const slug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
            const doc = new Product({ ...product, slug: slug + '-' + Date.now() + Math.random().toString(36).slice(2, 5) });
            doc.slug = slug + '-' + Math.random().toString(36).slice(2, 8);
            await doc.save();
            createdProducts.push(doc);
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: `Seeded ${createdProducts.length} products and 1 admin successfully!`,
                adminEmail: process.env.ADMIN_EMAIL || 'admin@trendhive.com',
                adminPassword: process.env.ADMIN_PASSWORD || 'Admin@123',
            }),
            { headers: { 'Content-Type': 'application/json' } }
        );
    } catch (error) {
        return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
}
