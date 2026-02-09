import { getProcurementData } from './actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, Package, DollarSign } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// Force dynamic rendering to ensure fresh data
export const dynamic = 'force-dynamic';

export default async function ProcurementPage() {
    const data = await getProcurementData();

    // Formatter for currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="p-8 space-y-8 min-h-screen bg-background text-foreground">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-display font-bold tracking-tight text-white">Procurement Dashboard</h1>
                <p className="text-muted-foreground">Compare estimated requirements against office inventory to determine purchasing needs.</p>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="glass-card border-l-4 border-l-indigo-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">To Order</CardTitle>
                        <AlertCircle className="h-4 w-4 text-indigo-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">{data.totalItemsToOrder}</div>
                        <p className="text-xs text-muted-foreground">Total units needed</p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-l-4 border-l-emerald-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Estimated Cost</CardTitle>
                        <DollarSign className="h-4 w-4 text-emerald-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">{formatCurrency(data.totalEstimatedCost)}</div>
                        <p className="text-xs text-muted-foreground">For required items</p>
                    </CardContent>
                </Card>

                <Card className="glass-card">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Unique Items</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">{data.uniqueitemCount}</div>
                        <p className="text-xs text-muted-foreground">Across all estimates</p>
                    </CardContent>
                </Card>
            </div>

            {/* Procurement Table */}
            <Card className="glass-card">
                <CardHeader>
                    <CardTitle>Required Items</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent border-zinc-800">
                                <TableHead className="w-[300px]">Item Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead className="text-right">Required</TableHead>
                                <TableHead className="text-right">In Stock</TableHead>
                                <TableHead className="text-right">To Order</TableHead>
                                <TableHead className="text-right">Unit Price</TableHead>
                                <TableHead className="text-right">Est. Cost</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.items.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                                        No requirements found. Check if estimates are loaded.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data.items.map((item, index) => (
                                    <TableRow key={index} className="border-zinc-800 hover:bg-zinc-800/50">
                                        <TableCell className="font-medium">
                                            {item.name}
                                            {item.specs && (
                                                <p className="text-xs text-muted-foreground truncate max-w-[250px] mt-0.5">{item.specs}</p>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="bg-zinc-800 text-zinc-300 hover:bg-zinc-700">
                                                {item.category}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-mono">{item.totalRequired}</TableCell>
                                        <TableCell className="text-right font-mono text-muted-foreground">{item.inStock}</TableCell>
                                        <TableCell className="text-right">
                                            {item.toOrder > 0 ? (
                                                <Badge variant="destructive" className="bg-indigo-600 hover:bg-indigo-700 border-none text-white font-mono">
                                                    {item.toOrder}
                                                </Badge>
                                            ) : (
                                                <CheckCircle className="w-4 h-4 ml-auto text-emerald-500/50" />
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right text-muted-foreground">{formatCurrency(item.unitPrice)}</TableCell>
                                        <TableCell className="text-right font-medium">
                                            {item.toOrder > 0 ? (
                                                <span className="text-indigo-400">{formatCurrency(item.estimatedCost)}</span>
                                            ) : (
                                                <span className="text-muted-foreground">-</span>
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
