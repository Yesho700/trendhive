import SessionProvider from '@/components/SessionProvider';
import { Toaster } from 'react-hot-toast';

// Admin layout completely overrides the root layout's Navbar + Footer
// so they don't appear on any /admin/* route.
export default function AdminLayout({ children }) {
    return (
        <SessionProvider>
            <div className="min-h-screen bg-gray-950">
                {children}
            </div>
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
    );
}
