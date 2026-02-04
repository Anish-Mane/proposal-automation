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
}

export default function InventoryTable({ items }: InventoryTableProps) {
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
        <div className="space-y-4">
            <div className="flex justify-between items-center gap-4">
                <Input
                    placeholder="Filter by name or category..."
                    className="max-w-xs"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                />
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[300px]">Item Name</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Office Stock</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredItems.map((item, idx) => {
                            const stock = stockUpdates[item.name] ?? item.officeStock ?? 0;

                            return (
                                <TableRow key={idx}>
                                    <TableCell className="font-medium max-w-[300px] truncate" title={item.name}>
                                        {item.name}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{item.category || 'General'}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Input
                                                type="number"
                                                className="w-20 h-8"
                                                value={stock}
                                                onChange={(e) => handleStockUpdate(item.name, e.target.value, item.category || 'General')}
                                            />
                                            {item.isAsset && <span className="text-xs text-muted-foreground">(Asset)</span>}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}

