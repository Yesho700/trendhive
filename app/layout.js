import './globals.css';
import { Toaster } from 'react-hot-toast';
import SessionProvider from '@/components/SessionProvider';
import ConditionalLayout from '@/components/ConditionalLayout';

export const metadata = {
    title: 'TrendHive — Viral Products at Best Prices',
    description:
        'Discover the hottest trending products from Instagram — gadgets, kitchen tools, home decor, beauty, fitness, toys & more. Free delivery on orders above ₹999.',
    keywords: 'viral products, instagram products, trending gadgets, home decor, kitchen tools',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" className="dark">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            </head>
            <body>
                <SessionProvider>
                    {/* ConditionalLayout suppresses Navbar+Footer on /admin/* routes */}
                    <ConditionalLayout>
                        {children}
                    </ConditionalLayout>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            style: {
                                background: '#1f2937',
                                color: '#fff',
                                border: '1px solid #374151',
                                borderRadius: '12px',
                            },
                        }}
                    />
                </SessionProvider>
            </body>
        </html>
    );
}
