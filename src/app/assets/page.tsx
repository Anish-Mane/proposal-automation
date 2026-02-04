import { getOfficeAssets } from '../actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Wrench, Shield } from 'lucide-react';

export default async function AssetsPage() {
    const assets = await getOfficeAssets();

    return (
        <div className="p-8 space-y-8 min-h-screen bg-gray-50/50">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Office Assets & Tools</h1>
                    <p className="text-muted-foreground mt-1">Detailed inventory of non-saleable property and workshop tools.</p>
                </div>
                <Badge variant="outline" className="text-lg py-1 px-4 gap-2">
                    <Wrench className="w-4 h-4" />
                    {assets.length} Total Items
                </Badge>
            </div>

            <Card className="shadow-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-indigo-600" />
                        Asset Register
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[400px]">Item Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Quantity</TableHead>
                                <TableHead className="text-right">Last Synced</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {assets.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground italic">
                                        No assets found. Ensure items are labeled "Tools" or "Office Property" in your inventory Excel.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                assets.map((asset, i) => (
                                    <TableRow key={i} className="hover:bg-gray-50/50 transition-colors">
                                        <TableCell className="font-semibold">
                                            {asset.name}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="uppercase text-[10px] font-bold">
                                                {asset.category}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-green-500" />
                                                <span className="text-sm">In Office</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-mono font-medium">
                                            {asset.quantity}
                                        </TableCell>
                                        <TableCell className="text-right text-xs text-muted-foreground">
                                            {new Date(asset.lastUpdated).toLocaleDateString()}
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
