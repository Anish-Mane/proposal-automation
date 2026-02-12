import { getEnrichedInventory, syncOfficeInventory } from '../actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import InventoryTable from '@/components/inventory-table';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { revalidatePath } from 'next/cache';

export default async function InventoryPage() {
    const inventory = await getEnrichedInventory();

    async function handleSync() {
        'use server';
        await syncOfficeInventory();
        revalidatePath('/inventory');
    }

    return (
        <div className="p-8 md:p-12 space-y-12">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-4xl font-display font-bold tracking-tight text-white">Master Inventory</h1>
                    <p className="text-muted-foreground mt-1 text-lg">Combined view of estimation sheets and office stock.</p>
                </div>
                <div className="flex items-center gap-4">
                    <form action={handleSync}>
                        <Button variant="outline" className="gap-2 border-zinc-700 hover:bg-zinc-800 text-zinc-300">
                            <RefreshCw className="w-4 h-4" />
                            Sync
                        </Button>
                    </form>
                    <Badge variant="secondary" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/30 text-base py-1.5 px-6 font-display font-bold uppercase tracking-wider">
                        {inventory.length} Unique Items
                    </Badge>
                </div>
            </div>

            <Card className="glass-card">
                <CardHeader className="border-b border-zinc-800/50 bg-zinc-900/20">
                    <CardTitle className="text-xl font-display font-semibold text-white">All Items</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                    <InventoryTable
                        items={inventory.filter(item => !item.isAsset && item.category !== 'Tools')}
                        showStockUpdate={false}
                    />
                </CardContent>
            </Card>
        </div>
    );
}
