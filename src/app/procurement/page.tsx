import { getAllEstimates, getOfficeInventory } from '@/app/actions';
import ShoppingList from '@/components/shopping-list';

export const dynamic = 'force-dynamic';

export default async function ProcurementPage() {
    const estimates = await getAllEstimates();
    const officeInv = await getOfficeInventory();

    // Convert array to map for faster lookups
    const inventoryMap: Record<string, number> = {};
    officeInv.forEach(item => {
        inventoryMap[item.name.toLowerCase().trim()] = item.quantity;
    });

    return (
        <div className="container mx-auto py-8">
            <h1 className="text-3xl font-bold tracking-tight mb-8">Procurement & Orders</h1>
            <ShoppingList estimates={estimates} officeInventory={inventoryMap} />
        </div>
    );
}
