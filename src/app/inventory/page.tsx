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
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Master Inventory</h1>
                    <p className="text-muted-foreground mt-1">Combined view of estimation sheets and office stock.</p>
                </div>
                <div className="flex items-center gap-4">
                    <form action={handleSync}>
                        <Button variant="outline" className="gap-2">
                            <RefreshCw className="w-4 h-4" />
                            Sync
                        </Button>
                    </form>
                    <Badge variant="outline" className="text-lg py-1 px-4">{inventory.length} Unique Items</Badge>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Items</CardTitle>
                </CardHeader>
                <CardContent>
                    <InventoryTable items={inventory} />
                </CardContent>
            </Card>
        </div>
    );
}
