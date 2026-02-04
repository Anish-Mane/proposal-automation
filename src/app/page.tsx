import { getAllEstimates, getOfficeAssets } from './actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, FileSpreadsheet, Package, Wrench } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
    const estimates = await getAllEstimates();
    const assets = await getOfficeAssets();

    const totalEstimates = estimates.length;
    const totalValue = estimates.reduce((sum, est) => sum + est.totalCost, 0);

    return (
        <div className="min-h-screen bg-gray-50/50 p-8 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-gray-900">Dashboard</h1>
                    <p className="text-gray-500 mt-2">Welcome to the Proposal Automation System.</p>
                </div>
                <div className="flex gap-4">
                    <Link href="/proposal/create">
                        <Button className="gap-2">
                            Create New Proposal <ArrowRight className="w-4 h-4" />
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Estimates Scanned</CardTitle>
                        <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalEstimates}</div>
                        <p className="text-xs text-muted-foreground">Across all estimate sheets</p>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Inventory Value</CardTitle>
                        <span className="h-4 w-4 text-muted-foreground font-bold">₹</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₹{totalValue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">Raw cost from estimates</p>
                    </CardContent>
                </Card>

                <Link href="/inventory">
                    <Card className="cursor-pointer hover:shadow-lg transition-shadow bg-blue-50 border-blue-100">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-blue-900">Master Inventory</CardTitle>
                            <Package className="h-4 w-4 text-blue-700" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-700">View All Items</div>
                            <p className="text-xs text-blue-600">Click to browse inventory</p>
                        </CardContent>
                    </Card>
                </Link>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold tracking-tight">Recent Estimates</h2>
                    <div className="grid gap-4">
                        {estimates.slice(0, 4).map((est) => (
                            <Card key={est.id} className="flex flex-row items-center p-4">
                                <div className="flex-1">
                                    <p className="text-sm font-medium leading-none mb-1">{est.fileName}</p>
                                    <p className="text-xs text-muted-foreground">{est.items.length} items</p>
                                </div>
                                <div className="text-right mr-4">
                                    <p className="text-sm font-bold">₹{est.totalCost.toLocaleString()}</p>
                                </div>
                                <Button variant="ghost" size="sm">View</Button>
                            </Card>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold tracking-tight">Office Assets & Tools</h2>
                        <div className="flex items-center gap-4">
                            <Badge variant="secondary" className="gap-1">
                                <Wrench className="w-3 h-3" /> {assets.length} Items
                            </Badge>
                            <Link href="/assets">
                                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                                    View All
                                </Button>
                            </Link>
                        </div>
                    </div>
                    <Card>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-6">Name</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead className="text-right pr-6">Qty</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {assets.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="h-24 text-center text-muted-foreground italic">
                                                No assets found. Sync inventory to update.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        assets.slice(0, 10).map((asset, i) => (
                                            <TableRow key={i}>
                                                <TableCell className="pl-6 font-medium">{asset.name}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wider">
                                                        {asset.category}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right pr-6 font-mono">{asset.quantity}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                    {assets.length > 10 && (
                        <p className="text-xs text-center text-muted-foreground">Showing latest 10 items. Sync to refresh.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
