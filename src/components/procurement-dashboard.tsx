'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, Package, DollarSign, Database, FileText, ExternalLink, Filter, Rocket } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ProcurementSummary, ProcurementItem } from '@/app/procurement/actions';
import { EstimateSheet } from '@/types';
import { Button } from '@/components/ui/button';
import { createProject } from '@/app/projects/actions';
import { useRouter } from 'next/navigation';

interface ProcurementDashboardProps {
    initialData: ProcurementSummary;
    allEstimates?: EstimateSheet[];
}

export default function ProcurementDashboard({ initialData, allEstimates = [] }: ProcurementDashboardProps) {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [data, setData] = useState<ProcurementSummary>(initialData);
    const [source, setSource] = useState<'database' | 'proposal' | 'specific_estimate'>('database');
    const [selectedEstimateId, setSelectedEstimateId] = useState<string>('all');
    const [projectName, setProjectName] = useState<string>('');
    const [isConverting, setIsConverting] = useState(false);

    // Formatter for currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    useEffect(() => {
        const sourceParam = searchParams.get('source');
        if (sourceParam === 'proposal') {
            try {
                const storedData = localStorage.getItem('proposal_procurement_items');
                const storedTitle = localStorage.getItem('proposal_procurement_title');
                if (storedTitle) setProjectName(storedTitle);

                if (storedData) {
                    const parsedItems: ProcurementItem[] = JSON.parse(storedData);

                    // Recalculate summary based on these items
                    const totalItemsToOrder = parsedItems.reduce((sum, item) => sum + item.toOrder, 0);
                    const totalEstimatedCost = parsedItems.reduce((sum, item) => sum + (item.toOrder * (item.unitPrice || 0)), 0);

                    setData({
                        items: parsedItems,
                        totalItemsToOrder,
                        totalEstimatedCost,
                        uniqueitemCount: parsedItems.length
                    });
                    setSource('proposal');
                }
            } catch (error) {
                console.error("Failed to load proposal items from storage", error);
            }
        } else {
            setData(initialData);
            setSource('database');
        }
    }, [searchParams, initialData]);

    const handleConvertToProject = async () => {
        if (!projectName) {
            alert("Please enter a project name");
            return;
        }

        setIsConverting(true);
        try {
            const success = await createProject(projectName, data.items);
            if (success) {
                router.push(`/projects/${encodeURIComponent(projectName)}`);
            } else {
                alert("Failed to create project. Check server logs.");
                setIsConverting(false);
            }
        } catch (error) {
            console.error("Conversion failed:", error);
            setIsConverting(false);
        }
    };

    const handleEstimateChange = (estimateId: string) => {
        setSelectedEstimateId(estimateId);

        if (estimateId === 'all') {
            setData(initialData);
            setSource('database');
            return;
        }

        const estimate = allEstimates.find(e => e.id === estimateId);
        if (estimate) {
            // Transform estimate items to ProcurementItem format
            // We don't have stock info here easily in the same way getProcurementData does, 
            // but we can at least show the requirements for THIS estimate.
            // For a fully accurate view, we'd need another server action, 
            // but let's re-use the structure for now.

            const estimateItems: ProcurementItem[] = estimate.items.map(item => ({
                name: item.name,
                category: item.category || 'General',
                totalRequired: item.quantity,
                inStock: 0,
                toOrder: item.quantity,
                unitPrice: item.unitPrice,
                estimatedCost: item.quantity * item.unitPrice,
                link: item.link || undefined,
                specs: item.specs || undefined
            }));

            setData({
                items: estimateItems,
                totalItemsToOrder: estimateItems.reduce((sum, i) => sum + i.toOrder, 0),
                totalEstimatedCost: estimate.totalCost, // Or recalculated
                uniqueitemCount: estimateItems.length
            });
            setSource('specific_estimate');
        }
    };

    return (
        <div className="p-8 md:p-12 space-y-12 min-h-screen">
            <div className="flex flex-col gap-6">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-display font-bold tracking-tight text-white flex items-center gap-3">
                            Procurement
                            {source === 'proposal' ? (
                                <Badge variant="secondary" className="bg-indigo-500/20 text-indigo-300 border-indigo-500/50 px-3 py-1 font-display font-bold uppercase tracking-wider text-[10px]">
                                    <FileText className="w-3 h-3 mr-1" /> From Proposal
                                </Badge>
                            ) : source === 'specific_estimate' ? (
                                <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/50 px-3 py-1 font-display font-bold uppercase tracking-wider text-[10px]">
                                    <Filter className="w-3 h-3 mr-1" /> Filtered
                                </Badge>
                            ) : (
                                <Badge variant="secondary" className="bg-zinc-800 text-zinc-400 px-3 py-1 font-display font-bold uppercase tracking-wider text-[10px]">
                                    <Database className="w-3 h-3 mr-1" /> Full Database
                                </Badge>
                            )}
                        </h1>
                        <p className="text-muted-foreground text-lg">
                            {source === 'proposal'
                                ? "Analyzing requirements for the current proposal."
                                : "Compare estimated requirements against office inventory."}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                        <div className="flex items-center gap-2 bg-indigo-500/5 p-1.5 rounded-xl border border-indigo-500/20 w-full lg:w-auto">
                            <input
                                type="text"
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                placeholder="Enter Project Name..."
                                className="bg-zinc-950/50 border border-white/5 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-w-0 flex-1 lg:min-w-[240px]"
                            />
                            <Button
                                onClick={handleConvertToProject}
                                disabled={isConverting}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 gap-2 whitespace-nowrap"
                            >
                                <Rocket className="w-4 h-4" />
                                {isConverting ? "Creating..." : "Create Project"}
                            </Button>
                        </div>

                        <div className="flex items-center gap-2 bg-zinc-900/50 p-1.5 rounded-xl border border-white/5 w-full lg:w-auto">
                            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest pl-3 pr-1">Source</span>
                            <select
                                className="bg-zinc-950/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 appearance-none min-w-[180px]"
                                value={selectedEstimateId}
                                onChange={(e) => handleEstimateChange(e.target.value)}
                            >
                                <option value="all">Main Cumulative View</option>
                                {allEstimates.map(est => (
                                    <option key={est.id} value={est.id}>{est.fileName}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="glass-card overflow-hidden hover:bg-zinc-800/60 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">To Order</CardTitle>
                        <div className="h-8 w-8 bg-indigo-500/10 rounded-full flex items-center justify-center">
                            <AlertCircle className="h-4 w-4 text-indigo-400" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="text-4xl font-display font-bold text-white mb-1">{data.totalItemsToOrder}</div>
                        <p className="text-xs text-muted-foreground">Total quantity required for procurement</p>
                    </CardContent>
                    <div className="h-1 bg-indigo-500 w-full" />
                </Card>

                <Card className="glass-card overflow-hidden hover:bg-zinc-800/60 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Estimated Cost</CardTitle>
                        <div className="h-8 w-8 bg-emerald-500/10 rounded-full flex items-center justify-center">
                            <DollarSign className="h-4 w-4 text-emerald-400" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="text-4xl font-display font-bold text-emerald-400 mb-1">{formatCurrency(data.totalEstimatedCost)}</div>
                        <p className="text-xs text-muted-foreground">Total value of items to be ordered</p>
                    </CardContent>
                    <div className="h-1 bg-emerald-500 w-full" />
                </Card>

                <Card className="glass-card overflow-hidden hover:bg-zinc-800/60 transition-colors md:col-span-2 lg:col-span-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Unique Items</CardTitle>
                        <div className="h-8 w-8 bg-zinc-800 rounded-full flex items-center justify-center">
                            <Package className="h-4 w-4 text-zinc-400" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="text-4xl font-display font-bold text-white mb-1">{data.uniqueitemCount}</div>
                        <p className="text-xs text-muted-foreground">
                            Different components categorized below
                        </p>
                    </CardContent>
                    <div className="h-1 bg-zinc-700 w-full" />
                </Card>
            </div>

            {/* Procurement Table */}
            <Card className="glass-card overflow-hidden">
                <CardHeader className="border-b border-zinc-800/50 bg-zinc-900/20 py-6">
                    <CardTitle className="text-xl font-display font-semibold text-white">Itemized Requirements</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-zinc-900/40">
                            <TableRow className="hover:bg-transparent border-zinc-800">
                                <TableHead className="w-[350px] font-display font-bold uppercase text-[10px] tracking-widest pl-8">Item Description</TableHead>
                                <TableHead className="font-display font-bold uppercase text-[10px] tracking-widest">Category</TableHead>
                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">Required</TableHead>
                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">In Stock</TableHead>
                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">Order Qty</TableHead>
                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">Est. Cost</TableHead>
                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest pr-8">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.items.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-48 text-center text-muted-foreground italic">
                                        No requirements found in the current selection.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data.items.map((item, index) => (
                                    <TableRow key={index} className="border-zinc-800/50 hover:bg-white/5 transition-colors group">
                                        <TableCell className="pl-8 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-zinc-100 group-hover:text-white transition-colors">{item.name}</span>
                                                {item.specs && (
                                                    <p className="text-[10px] text-muted-foreground truncate max-w-[280px] mt-1 font-mono">{item.specs}</p>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="bg-zinc-900/50 border-zinc-800 text-zinc-400 text-[10px] uppercase font-bold tracking-wider">
                                                {item.category}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-zinc-400">{item.totalRequired}</TableCell>
                                        <TableCell className="text-right font-mono text-zinc-500">{item.inStock}</TableCell>
                                        <TableCell className="text-right">
                                            {item.toOrder > 0 ? (
                                                <Badge className="bg-indigo-500/20 text-indigo-400 border-indigo-500/30 font-mono px-3">
                                                    +{item.toOrder}
                                                </Badge>
                                            ) : (
                                                <div className="flex items-center justify-end">
                                                    <CheckCircle className="w-5 h-5 text-emerald-500/30" />
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {item.toOrder > 0 ? (
                                                <div className="flex flex-col items-end">
                                                    <span className="text-emerald-400 font-bold">{formatCurrency(item.estimatedCost)}</span>
                                                    <span className="text-[10px] text-muted-foreground">{formatCurrency(item.unitPrice)} ea</span>
                                                </div>
                                            ) : (
                                                <span className="text-zinc-600">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right pr-8">
                                            {item.link ? (
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    className="h-8 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 text-[10px] font-bold uppercase tracking-wider border border-indigo-500/20"
                                                    onClick={() => window.open(item.link, '_blank')}
                                                >
                                                    <ExternalLink className="w-3 h-3 mr-1.5" /> Buy Now
                                                </Button>
                                            ) : (
                                                <span className="text-[10px] text-zinc-700 font-bold uppercase tracking-widest">No Link</span>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
