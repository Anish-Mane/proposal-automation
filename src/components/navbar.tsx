'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Package, FileText, ShoppingCart, Wrench, LogOut } from 'lucide-react';

const navItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Inventory', href: '/inventory', icon: Package },
    { name: 'Create Proposal', href: '/proposal/create', icon: FileText },
    { name: 'Assets', href: '/assets', icon: Wrench },
    { name: 'Procurement', href: '/procurement', icon: ShoppingCart },
    { name: 'Projects', href: '/projects', icon: LayoutDashboard },
];

export function Navbar() {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
        router.refresh();
    };

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/50 backdrop-blur-xl supports-[backdrop-filter]:bg-black/20">
            <div className="container flex h-16 items-center px-4">
                <div className="mr-8 flex items-center gap-2 font-bold text-xl tracking-tighter text-white">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <span className="text-white text-xs font-display">IL</span>
                    </div>
                    <span className="font-display">Indlabs</span>
                </div>
                <div className="flex gap-6">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-2 text-sm font-medium transition-colors hover:text-white",
                                    isActive ? "text-white" : "text-white/60"
                                )}
                            >
                                <Icon className="h-4 w-4" />
                                {item.name}
                            </Link>
                        );
                    })}
                </div>
                <div className="ml-auto">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-sm font-medium text-white/60 hover:text-white transition-colors"
                    >
                        <LogOut className="h-4 w-4" />
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}
