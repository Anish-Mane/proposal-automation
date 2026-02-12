import { getAllEstimates } from './actions';
import { getInventoryFromSheet } from '@/lib/google-sheets';
import { OfficeInventoryItem } from './actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, FileSpreadsheet, Package, Wrench } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
    const estimates = await getAllEstimates();
    const inventory = await getInventoryFromSheet();
    const assets = inventory.filter((item: OfficeInventoryItem) => item.isAsset);

    const totalEstimates = estimates.length;
    // Calculate total value from master inventory instead of estimates
    const totalInventoryValue = inventory.reduce((sum: number, item: OfficeInventoryItem) => sum + (item.quantity * (item.unitPrice || 0)), 0);

    return (
        <div className="min-h-screen p-8 md:p-12 space-y-12">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-4xl font-display font-bold tracking-tight text-white">Dashboard</h1>
                    <p className="text-muted-foreground">Welcome to the <span className="text-indigo-400 font-semibold">Indlabs</span> Proposal Automation System.</p>
                </div>
                <div className="flex gap-4">
                    <Link href="/proposal/create">
                        <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/20">
                            Create New Proposal <ArrowRight className="w-4 h-4" />
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
                <Card className="glass-card hover:bg-zinc-800/60 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Inventory Value</CardTitle>
                        <span className="h-5 w-5 bg-indigo-500/10 text-indigo-400 rounded-full flex items-center justify-center font-bold text-xs italic">₹</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-display font-bold text-white mb-1">₹{totalInventoryValue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                            Live value from Master Inventory
                        </p>
                    </CardContent>
                </Card>

                <Link href="/inventory">
                    <Card className="glass-card cursor-pointer hover:bg-indigo-500/5 hover:border-indigo-500/30 transition-all group">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Master Inventory</CardTitle>
                            <Package className="h-4 w-4 text-indigo-400 group-hover:scale-110 transition-transform" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-display font-bold text-indigo-400 mb-1">View All Items</div>
                            <p className="text-xs text-indigo-500/70">Click to browse components and stock levels</p>
                        </CardContent>
                    </Card>
                </Link>
            </div>

            <div className="grid gap-12 lg:grid-cols-2">
                <div className="space-y-6">
                    <h2 className="text-2xl font-display font-bold tracking-tight text-white flex items-center gap-2">
                        <FileSpreadsheet className="w-5 h-5 text-indigo-500" />
                        Recent Estimates
                    </h2>
                    <div className="grid gap-4">
                        {estimates.slice(0, 4).map((est) => (
                            <Card key={est.id} className="glass-card flex flex-row items-center p-5 hover:bg-zinc-800/60 transition-colors border-l-2 border-l-transparent hover:border-l-indigo-500">
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-white mb-1">{est.fileName}</p>
                                    <p className="text-xs text-muted-foreground uppercase tracking-widest">{est.items.length} items</p>
                                </div>
                                <div className="text-right mr-6">
                                    <p className="text-sm font-bold text-indigo-400">₹{est.totalCost.toLocaleString()}</p>
                                </div>
                                <Button variant="ghost" size="sm" className="hover:bg-indigo-500/10 hover:text-indigo-400">View</Button>
                            </Card>
                        ))}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-display font-bold tracking-tight text-white flex items-center gap-2">
                            <Package className="w-5 h-5 text-indigo-500" />
                            Quick Inventory
                        </h2>
                        <div className="flex items-center gap-3">
                            <Badge variant="secondary" className="bg-zinc-800/50 border-zinc-700 text-muted-foreground gap-1.5 px-3 py-1">
                                <Wrench className="w-3 h-3 text-indigo-400" /> {inventory.length} Total
                            </Badge>
                            <Link href="/assets">
                                <Button variant="ghost" size="sm" className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10">
                                    View Assets
                                </Button>
                            </Link>
                        </div>
                    </div>
                    <Card className="glass-card overflow-hidden">
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader className="bg-zinc-900/30">
                                    <TableRow className="hover:bg-transparent border-zinc-800">
                                        <TableHead className="pl-6 text-muted-foreground uppercase text-[10px] font-bold tracking-widest">Name</TableHead>
                                        <TableHead className="text-muted-foreground uppercase text-[10px] font-bold tracking-widest">Category</TableHead>
                                        <TableHead className="text-right pr-6 text-muted-foreground uppercase text-[10px] font-bold tracking-widest">Qty</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {inventory.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="h-32 text-center text-muted-foreground italic">
                                                No items found. Sync inventory to update.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        inventory.slice(0, 10).map((item: OfficeInventoryItem, i: number) => (
                                            <TableRow key={i} className="border-zinc-800/50 hover:bg-white/5 transition-colors">
                                                <TableCell className="pl-6 font-medium text-zinc-100">{item.name}</TableCell>
                                                <TableCell>
                                                    <Badge variant={item.isAsset ? "default" : "outline"} className={cn(
                                                        "text-[10px] uppercase font-bold tracking-wider px-2 py-0.5",
                                                        item.isAsset ? "bg-indigo-500/20 text-indigo-400 border-indigo-500/30" : "text-zinc-500 border-zinc-800"
                                                    )}>
                                                        {item.category}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right pr-6 font-mono text-indigo-400">{item.quantity}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                    <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest opacity-50">Showing top 10 items</p>
                </div>
            </div>
        </div>
    );
}
