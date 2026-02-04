'use client';

import { useState } from 'react';
import { EstimateSheet, EstimateItem } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, PackageCheck, AlertCircle, ExternalLink, RefreshCw, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { checkItemStatus } from '@/app/actions';
import { LinkStatus } from '@/lib/link-checker';
import Link from 'next/link';

interface ShoppingListProps {
    estimates: EstimateSheet[];
    officeInventory: Record<string, number>;
}

export default function ShoppingList({ estimates, officeInventory }: ShoppingListProps) {
    const [selectedEstimateId, setSelectedEstimateId] = useState<string>('');
    const [linkStatuses, setLinkStatuses] = useState<Record<string, LinkStatus>>({});
    const [loadingLinks, setLoadingLinks] = useState<Record<string, boolean>>({});

    const checkStatus = async (url: string, itemId: string) => {
        if (!url) return;
        setLoadingLinks(prev => ({ ...prev, [itemId]: true }));
        try {
            const status = await checkItemStatus(url);
            setLinkStatuses(prev => ({ ...prev, [itemId]: status }));
        } catch (error) {
            console.error("Failed to check link:", error);
        } finally {
            setLoadingLinks(prev => ({ ...prev, [itemId]: false }));
        }
    };

    // Calculate needs
    const selectedEstimate = estimates.find(e => e.id === selectedEstimateId);

    const requirements = (selectedEstimate?.items || []).map(item => {
        const stock = officeInventory[item.name.toLowerCase().trim()] || 0;
        const required = item.quantity;
        const toOrder = Math.max(0, required - stock);

        return {
            ...item,
            stock,
            toOrder,
            status: stock >= required ? 'in_stock' : 'order_needed'
        };
    });

    const totalToOrder = requirements.reduce((sum, item) => sum + item.toOrder, 0);
    const estimatedProcurementCost = requirements.reduce((sum, item) => {
        if (item.toOrder <= 0) return sum;
        // Use live price if available, else unitPrice from sheet
        const livePrice = linkStatuses[item.name]?.currentPrice;
        const price = livePrice !== undefined ? livePrice : item.unitPrice;
        return sum + (price * item.toOrder);
    }, 0);

    return (
        <div className="space-y-6">
            <Card className="glass-card">
                <CardHeader>
                    <CardTitle className="text-xl">Procurement Dashboard</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2 max-w-md">
                        <label className="text-sm font-medium text-muted-foreground">Select Project / Estimate</label>
                        <select
                            className="flex h-10 w-full rounded-md border border-white/5 bg-zinc-950/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            value={selectedEstimateId}
                            onChange={(e) => setSelectedEstimateId(e.target.value)}
                        >
                            <option value="">Select a project...</option>
                            {estimates.map(est => (
                                <option key={est.id} value={est.id}>{est.fileName}</option>
                            ))}
                        </select>
                    </div>
                </CardContent>
            </Card>

            {selectedEstimateId && (
                <div className="grid gap-6 md:grid-cols-3">
                    <Card className="glass-card md:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <PackageCheck className="w-5 h-5 text-indigo-400" /> Material Requirements
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">Item Name</TableHead>
                                        <TableHead>Required</TableHead>
                                        <TableHead>In Office</TableHead>
                                        <TableHead>To Order</TableHead>
                                        <TableHead>Buy Link</TableHead>
                                        <TableHead>Live Status</TableHead>
                                        <TableHead>Unit Price</TableHead>
                                        <TableHead>Total Cost</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {requirements.map((item, idx) => (
                                        <TableRow key={idx} className={item.toOrder > 0 ? 'bg-amber-500/5 hover:bg-amber-500/10' : ''}>
                                            <TableCell className="font-medium pl-6">{item.name}</TableCell>
                                            <TableCell>{item.quantity}</TableCell>
                                            <TableCell>{item.stock}</TableCell>
                                            <TableCell className={`font-bold ${item.toOrder > 0 ? 'text-amber-500' : 'text-green-500'}`}>
                                                {item.toOrder}
                                            </TableCell>
                                            <TableCell>
                                                {item.link ? (
                                                    <Link href={item.link} target="_blank" className="flex items-center gap-1 text-blue-400 hover:underline">
                                                        Visit <ExternalLink className="w-3 h-3" />
                                                    </Link>
                                                ) : (
                                                    <div className="flex items-center gap-1 text-amber-500/80" title="Link missing - please update inventory">
                                                        <AlertTriangle className="w-4 h-4" />
                                                        <span className="text-xs">Missing Link</span>
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {item.link ? (
                                                    <div className="flex items-center gap-2">
                                                        {loadingLinks[item.name] ? (
                                                            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                                                        ) : (
                                                            <>
                                                                {linkStatuses[item.name] ? (
                                                                    linkStatuses[item.name].isOutOfStock ? (
                                                                        <Badge variant="destructive" className="text-[10px]">Out of Stock</Badge>
                                                                    ) : (
                                                                        <Badge variant="secondary" className="bg-green-500/20 text-green-400 text-[10px] hover:bg-green-500/30">Available</Badge>
                                                                    )
                                                                ) : (
                                                                    <Button variant="ghost" size="sm" onClick={() => checkStatus(item.link!, item.name)} className="h-6 text-xs text-muted-foreground">
                                                                        Check
                                                                    </Button>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                ) : null}
                                            </TableCell>
                                            <TableCell>
                                                {linkStatuses[item.name]?.currentPrice ? (
                                                    <span className="text-green-400 font-bold">₹{linkStatuses[item.name].currentPrice?.toLocaleString()}</span>
                                                ) : (
                                                    <span className="text-muted-foreground">₹{item.unitPrice.toLocaleString()}</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="font-mono">
                                                {(() => {
                                                    const livePrice = linkStatuses[item.name]?.currentPrice;
                                                    const price = livePrice !== undefined ? livePrice : item.unitPrice;
                                                    const cost = price * (item.toOrder > 0 ? item.toOrder : 0); // Cost only for what we order? Or total? "Total Cost" usually implies line total. Assuming order cost.
                                                    // User asked "give the price of required quantity".
                                                    // If toOrder is 0, cost is 0.
                                                    return item.toOrder > 0 ? `₹${cost.toLocaleString()}` : '-';
                                                })()}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Card className="h-fit border-amber-500/20 bg-amber-500/5">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-amber-400">
                                <ShoppingCart className="w-5 h-5" /> Shopping List
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="text-sm text-amber-200/80">
                                You need to purchase <strong>{totalToOrder}</strong> items.
                                <div className="mt-2 text-lg font-bold text-amber-400">
                                    Est. Cost: ₹{estimatedProcurementCost.toLocaleString()}
                                </div>
                            </div>

                            <ul className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                                {requirements.filter(i => i.toOrder > 0).map((item, idx) => (
                                    <li key={idx} className="flex justify-between items-center text-sm p-2 bg-black/20 rounded">
                                        <span className="truncate max-w-[150px]">{item.name}</span>
                                        <div className="flex items-center gap-2">
                                            {linkStatuses[item.name]?.currentPrice && (
                                                <span className="text-xs text-green-400">₹{linkStatuses[item.name].currentPrice}</span>
                                            )}
                                            <span className="font-bold">x{item.toOrder}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            <Button className="w-full bg-amber-600 hover:bg-amber-500 text-white mt-4">
                                Place Order / Export
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
