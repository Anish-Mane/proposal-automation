'use client';

import { useState, useEffect } from 'react';
import { EstimateItem } from '@/types';
import { verifyLinks, updateOfficeInventoryItem, fetchAndCacheSpecs, updateItemSpecs } from '@/app/actions';
import { LinkStatus } from '@/lib/link-checker';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Loader2, CheckCircle, XCircle, AlertTriangle, ExternalLink, Wand2, Pencil, Save, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ExtendedItem extends EstimateItem {
    officeStock?: number;
    isAsset?: boolean;
}

interface InventoryTableProps {
    items: ExtendedItem[];
    showStockUpdate?: boolean;
}

export default function InventoryTable({ items, showStockUpdate = true }: InventoryTableProps) {
    const router = useRouter();
    const [filter, setFilter] = useState('');
    const [stockUpdates, setStockUpdates] = useState<Record<string, number>>({});
    const [loadingSpecs, setLoadingSpecs] = useState<Record<string, boolean>>({});
    const [editingSpecs, setEditingSpecs] = useState<Record<string, string | null>>({});

    // Auto-sync every 1 minute
    useEffect(() => {
        const interval = setInterval(() => {
            router.refresh();
        }, 60000); // 1 minute

        return () => clearInterval(interval);
    }, [router]);

    const handleStockUpdate = async (name: string, newVal: string, category: string) => {
        const val = parseInt(newVal);
        if (isNaN(val)) return;

        // Optimistic update
        setStockUpdates(prev => ({ ...prev, [name]: val }));
        await updateOfficeInventoryItem(name, val, category);
    };

    const handleFetchSpecs = async (url: string, category: string, itemName: string) => {
        if (!url) return;
        setLoadingSpecs(prev => ({ ...prev, [itemName]: true }));
        try {
            const result = await fetchAndCacheSpecs(url, category);
            if (!result) {
                alert("Could not extract specs automatically. You can add them manually.");
                setEditingSpecs(prev => ({ ...prev, [itemName]: '' }));
            } else {
                router.refresh(); // Reload to get updated data from server
            }
        } catch (error) {
            console.error("Failed to fetch specs", error);
            alert("Failed to fetch specs. Please try manual entry.");
        } finally {
            setLoadingSpecs(prev => ({ ...prev, [itemName]: false }));
        }
    };

    const startEditingSpecs = (name: string, currentSpecs: string) => {
        setEditingSpecs(prev => ({ ...prev, [name]: currentSpecs }));
    };

    const saveSpecs = async (name: string, url: string, specs: string) => {
        setLoadingSpecs(prev => ({ ...prev, [name]: true }));
        await updateItemSpecs(url, specs);
        setEditingSpecs(prev => ({ ...prev, [name]: null }));
        setLoadingSpecs(prev => ({ ...prev, [name]: false }));
        router.refresh();
    };

    const cancelEditingSpecs = (name: string) => {
        setEditingSpecs(prev => ({ ...prev, [name]: null }));
    };

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(filter.toLowerCase()) ||
        item.category?.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center gap-4">
                <div className="relative max-w-sm w-full group">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                        <span className="text-zinc-500 group-focus-within:text-indigo-400 transition-colors">🔍</span>
                    </div>
                    <Input
                        placeholder="Search components or categories..."
                        className="pl-10 bg-zinc-900/50 border-zinc-800 focus:border-indigo-500/50 focus:ring-indigo-500/20 rounded-xl"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />
                </div>
            </div>

            <div className="rounded-xl border border-zinc-800 overflow-hidden bg-zinc-950/20">
                <Table>
                    <TableHeader className="bg-zinc-900/40">
                        <TableRow className="hover:bg-transparent border-zinc-800">
                            <TableHead className="w-[400px] text-muted-foreground font-display font-bold uppercase text-[10px] tracking-widest pl-6">Item Name</TableHead>
                            <TableHead className="text-muted-foreground font-display font-bold uppercase text-[10px] tracking-widest">Category</TableHead>
                            <TableHead className="text-muted-foreground font-display font-bold uppercase text-[10px] tracking-widest text-right pr-6">Office Stock</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredItems.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="h-32 text-center text-muted-foreground italic">
                                    No items match your search.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredItems.map((item, idx) => {
                                const stock = stockUpdates[item.name] ?? item.officeStock ?? 0;

                                return (
                                    <TableRow key={idx} className="border-zinc-800/50 hover:bg-white/5 transition-colors group">
                                        <TableCell className="font-medium max-w-[400px] truncate pl-6 text-zinc-100 group-hover:text-white" title={item.name}>
                                            <div className="flex flex-col">
                                                <span>{item.name}</span>
                                                {item.isAsset && <span className="text-[10px] text-indigo-400/70 font-bold uppercase tracking-tighter mt-0.5">Corporate Asset</span>}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="bg-zinc-900/50 border-zinc-800 text-zinc-400 text-[10px] uppercase font-bold tracking-wider">
                                                {item.category || 'General'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right pr-6">
                                            <div className="flex items-center justify-end gap-3">
                                                {showStockUpdate ? (
                                                    <Input
                                                        type="number"
                                                        className="w-24 h-9 bg-zinc-900/30 border-zinc-800 focus:border-indigo-500/50 text-right font-mono text-indigo-400 rounded-lg"
                                                        value={stock}
                                                        onChange={(e) => handleStockUpdate(item.name, e.target.value, item.category || 'General')}
                                                    />
                                                ) : (
                                                    <span className="font-mono text-xl font-bold text-indigo-400 px-2">{stock}</span>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}

