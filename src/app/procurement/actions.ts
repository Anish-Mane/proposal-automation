'use server';

import { getAllEstimates, getOfficeInventory, OfficeInventoryItem } from '@/app/actions';
import { EstimateItem } from '@/types';

export interface ProcurementItem {
    name: string;
    category: string;
    totalRequired: number;
    inStock: number;
    toOrder: number;
    unitPrice: number;
    estimatedCost: number;
    link?: string;
    specs?: string;
}

export interface ProcurementSummary {
    items: ProcurementItem[];
    totalItemsToOrder: number;
    totalEstimatedCost: number;
    uniqueitemCount: number;
}

export async function getProcurementData(): Promise<ProcurementSummary> {
    try {
        const [estimates, inventory] = await Promise.all([
            getAllEstimates(),
            getOfficeInventory()
        ]);

        // 1. Aggregate requirements from all estimates
        const requirementsMap = new Map<string, {
            totalRequired: number;
            category: string;
            unitPrice: number;
            link?: string;
            specs?: string;
        }>();

        // Normalize helper
        const normalize = (s: string) => s.trim().toLowerCase();

        estimates.forEach(est => {
            est.items.forEach(item => {
                const key = normalize(item.name);
                const existing = requirementsMap.get(key);

                if (existing) {
                    existing.totalRequired += item.quantity;
                    // Update price/link if missing or cheaper/better? Just take latest for now
                    if (!existing.unitPrice && item.unitPrice) existing.unitPrice = item.unitPrice;
                    if (!existing.link && item.link) existing.link = item.link;
                } else {
                    requirementsMap.set(key, {
                        totalRequired: item.quantity,
                        category: item.category || 'General',
                        unitPrice: item.unitPrice,
                        link: item.link,
                        specs: item.specs
                    });
                }
            });
        });

        // 2. Map inventory for quick lookup
        const inventoryMap = new Map<string, OfficeInventoryItem>();
        inventory.forEach(item => {
            inventoryMap.set(normalize(item.name), item);
        });

        // 3. Build Procurement Items List
        const procurementItems: ProcurementItem[] = [];
        const processedInventoryKeys = new Set<string>();

        // Process requirements
        requirementsMap.forEach((req, key) => {
            const inventoryItem = inventoryMap.get(key);
            const inStock = inventoryItem ? inventoryItem.quantity : 0;
            const toOrder = Math.max(0, req.totalRequired - inStock);
            const estimatedCost = toOrder * req.unitPrice;

            procurementItems.push({
                name: key, // Use normalized key or try to find display name? 
                category: req.category,
                totalRequired: req.totalRequired,
                inStock,
                toOrder,
                unitPrice: req.unitPrice,
                estimatedCost,
                link: req.link,
                specs: req.specs
            });
            processedInventoryKeys.add(key);
        });

        // Optional: Include items in inventory that are NOT in requirements?
        // For a procurement dashboard, maybe we only care about what we NEED.
        // But knowing we have extra stock of other things is useful elsewhere (Inventory Page).
        // Let's strictly show "What is required by estimates" vs "What we have".

        // But wait, we should format the name nicely using Title Case or original name if possible.
        // For now, I'll capitalize the normalized name for display.
        const titleCase = (str: string) => str.replace(/\b\w/g, c => c.toUpperCase());

        const formattedItems = procurementItems.map(item => ({
            ...item,
            name: titleCase(item.name)
        }));

        // Sort by To Order (descending) then Name
        formattedItems.sort((a, b) => {
            if (b.toOrder !== a.toOrder) return b.toOrder - a.toOrder;
            return a.name.localeCompare(b.name);
        });

        const totalItemsToOrder = formattedItems.reduce((sum, item) => sum + item.toOrder, 0);
        const totalEstimatedCost = formattedItems.reduce((sum, item) => sum + (item.toOrder * item.unitPrice), 0);

        return {
            items: formattedItems,
            totalItemsToOrder,
            totalEstimatedCost,
            uniqueitemCount: formattedItems.length
        };

    } catch (error) {
        console.error("Failed to get procurement data:", error);
        return {
            items: [],
            totalItemsToOrder: 0,
            totalEstimatedCost: 0,
            uniqueitemCount: 0
        };
    }
}
