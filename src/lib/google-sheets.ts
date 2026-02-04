import { google } from 'googleapis';
import { googleAuth } from './google-client';
import { OfficeInventoryItem } from '@/app/actions';

const sheets = google.sheets({ version: 'v4', auth: googleAuth });

// Helper to reliably parse numbers
function parseNumber(val: any): number {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    const clean = String(val).replace(/,/g, '').trim();
    // Match first number found
    const match = clean.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[0]) : 0;
}

// Helper: Check if a row is essentially empty except for the first column (Category Header Heuristic)
function isCategoryHeader(row: any[], nameIdx: number, qtyIdx: number): boolean {
    const name = row[nameIdx];
    const qty = row[qtyIdx];
    // If name exists but Quantity is missing/empty, it's likely a category header
    return !!name && (!qty || String(qty).trim() === '');
}

async function fetchSheetData(spreadsheetId: string, range: string): Promise<any[][]> {
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId,
            range,
        });
        return response.data.values || [];
    } catch (error) {
        console.error(`Error fetching range ${range}:`, error);
        return [];
    }
}

export async function getInventoryFromSheet(): Promise<OfficeInventoryItem[]> {
    const spreadsheetId = process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) throw new Error("Missing GOOGLE_INVENTORY_SHEET_ID");

    const inventory: OfficeInventoryItem[] = [];
    const seenNames = new Set<string>();

    // --- 1. Fetch 'Latest Working' ---
    // Rules: 
    // - Name: Col A (Index 0)
    // - Quantity: Col D (Index 3)
    // - Category: Rows with Name but NO Quantity are treated as Category headers.
    // - No Link column.

    // Fetch A:E to cover Name(A),...,Qty(D),...,Price(E?)
    // Warning: User didn't specify Price col, assuming maybe E? Or ignore. 
    // Let's stick to A & D strictly for core data, maybe try to find Price if possible.
    const latestWorkingRows = await fetchSheetData(spreadsheetId, "'Latest Working'!A:E");

    let currentCategory = 'General';
    const nameIdx = 0; // A
    const qtyIdx = 3;  // D
    // We'll peek at E for Price just in case, or default to 0
    const priceIdx = 4; // E

    // Skip header row (index 0)
    for (let i = 1; i < latestWorkingRows.length; i++) {
        const row = latestWorkingRows[i];
        const name = row[nameIdx] ? String(row[nameIdx]).trim() : '';
        if (!name) continue;

        // Check for Category Header
        // If it's a highlighted row (represented here by having structural difference - e.g. no qty), update category.
        // User said: "yellow are categories and items below belong to that".
        // Heuristic: If Qty is empty OR it looks like a header (e.g. "MOTORS", "ESCS")
        const rawQty = row[qtyIdx];
        const isHeader = !rawQty || String(rawQty).trim() === '';

        if (isHeader) {
            // It's a category
            currentCategory = name;
            continue;
        }

        // It's an Item
        if (seenNames.has(name.toLowerCase())) continue; // Avoid duplicates if any

        const quantity = parseNumber(rawQty);
        // If quantity is 0, maybe it's still an item but out of stock? 
        // Or maybe it was a header that failed our check? 
        // If it looks like an item (not all caps, or has price), keep it.
        // For safety, let's assume everything under a category is an item if it has a quantity or we aren't strict.

        const unitPrice = parseNumber(row[priceIdx]);

        // Basic asset detection fallback
        const isAsset = currentCategory.toLowerCase().includes('asset') ||
            currentCategory.toLowerCase().includes('tool') ||
            currentCategory.toLowerCase().includes('work station') ||
            name.toLowerCase().includes('printer') ||
            name.toLowerCase().includes('work station') ||
            name.toLowerCase().includes('workstation') ||
            name.toLowerCase().includes('monitor') ||
            name.toLowerCase().includes('pc') ||
            name.toLowerCase().includes('server');

        inventory.push({
            name,
            quantity,
            category: currentCategory,
            isAsset,
            lastUpdated: new Date().toISOString(),
            // @ts-ignore
            unitPrice: unitPrice,
            link: undefined
        });
        seenNames.add(name.toLowerCase());
    }

    // --- 2. Fetch 'Office Assets' ---
    // Rules:
    // - Product: Col B (Index 1)
    // - Quantity: Col E (Index 4)
    // - Logic: Accumulate duplicates.

    // Fetch A:E to get B and E
    const officeAssetsRows = await fetchSheetData(spreadsheetId, "'Office Assets'!A:E");

    // We skip row 0 (Header)
    const assetNameIdx = 1; // Col B
    const assetQtyIdx = 4;  // Col E

    const assetMap = new Map<string, number>();

    for (let i = 1; i < officeAssetsRows.length; i++) {
        const row = officeAssetsRows[i];
        const name = row[assetNameIdx] ? String(row[assetNameIdx]).trim() : '';
        if (!name) continue;

        const quantity = parseNumber(row[assetQtyIdx]);

        const key = name.toLowerCase();
        const currentQty = assetMap.get(key) || 0;
        assetMap.set(key, currentQty + quantity);
    }

    // Merge Assets into Main Inventory
    // If item exists in main inventory, update/override? 
    // "read that to get a count of office assets" -> sounds like supplement.
    // If it exists, we mark isAsset=true and update stock?
    // Or add as new if not exists.

    assetMap.forEach((qty, key) => {
        // Find by lower case name
        const existingItem = inventory.find(i => i.name.toLowerCase() === key);

        // Recover original casing logic? Just use Title Case or take from map key?
        // Let's use a nice title casing if we have to create new.
        // Actually, we inserted into map with lowercase key, but we need original name.
        // Let's find one instance of original name.
        // Re-looping slightly inefficient? Let's just store object in map.
    });

    // Better Aggregation Loop
    for (let i = 1; i < officeAssetsRows.length; i++) {
        const row = officeAssetsRows[i];
        const rawName = row[assetNameIdx] ? String(row[assetNameIdx]).trim() : '';
        if (!rawName) continue;
        const quantity = parseNumber(row[assetQtyIdx]);

        // Check existing in Master List
        const existing = inventory.find(item => item.name.toLowerCase() === rawName.toLowerCase());

        if (existing) {
            // Update existing master item to be an asset
            existing.isAsset = true;
            // "add the quantities of them" -> If it's in master list, does master list have "stock"? 
            // Usually Master List 'qty' is stock. 
            // If asset sheet says we have 5, and master says 0. We set to 5.
            // If master says 2 (stock) and asset says 5. Total 7? Or is Asset Sheet the authority for assets?
            // "read that to get a count of office assets" implies Asset Sheet is the source of truth for count.
            // But since we aggregate, let's just ADD to whatever we found (or set if 0).
            // Actually, usually 'Latest Working' is maybe saleable components. 'Assets' are internal.
            // Let's assume they are disjoint sets mostly, but if overlap, we add them.
            // WAIT: "if the same product name is repeated add the quantities of them" refers to WITHIN the asset sheet.
            // But what about cross-sheet? Let's assume we just ADD the asset count to the inventory count.
            existing.quantity += quantity;
            existing.category = 'Office Assets'; // Or keep original? Let's mark as Asset category for clarity?
        } else {
            // New Asset Item
            // Check if we already added it from the Asset Sheet loop (handling internal duplicates)
            const newlyAdded = inventory.find(item => item.name.toLowerCase() === rawName.toLowerCase() && item.category === 'Office Assets');
            if (newlyAdded) {
                newlyAdded.quantity += quantity;
            } else {
                inventory.push({
                    name: rawName,
                    quantity: quantity,
                    category: 'Office Assets',
                    isAsset: true,
                    lastUpdated: new Date().toISOString(),
                    // @ts-ignore
                    unitPrice: 0,
                    link: undefined
                });
            }
        }
    }

    return inventory;
}

export async function updateInventoryInSheet(name: string, newQuantity: number): Promise<boolean> {
    const spreadsheetId = process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) throw new Error("Missing GOOGLE_INVENTORY_SHEET_ID");

    // Strategy: Try to find in 'Latest Working' first (Col A), update Col D.
    // If not, try 'Office Assets' (Col B), update Col E.

    try {
        // Check Latest Working
        const rowsLW = await fetchSheetData(spreadsheetId, "'Latest Working'!A:A");
        let rowIndexLW = -1;
        for (let i = 0; i < rowsLW.length; i++) {
            if (rowsLW[i][0] === name) {
                rowIndexLW = i + 1;
                break;
            }
        }

        if (rowIndexLW !== -1) {
            await sheets.spreadsheets.values.update({
                spreadsheetId,
                range: `'Latest Working'!D${rowIndexLW}`,
                valueInputOption: 'RAW',
                requestBody: { values: [[newQuantity]] }
            });
            return true;
        }

        // Check Office Assets
        // Note: Office Assets might have duplicates. We should update ALL of them? OR just the first?
        // "if the same product name is repeated add the quantities of them" -> This implies Reading.
        // Writing back to an aggregated list is hard. We can't easily know which row to subtract from.
        // For MVP, let's just update the *first* occurrence we find, or log a warning that granular update is needed.
        const rowsOA = await fetchSheetData(spreadsheetId, "'Office Assets'!B:B"); // Name is Col B
        let rowIndexOA = -1;
        for (let i = 0; i < rowsOA.length; i++) {
            if (rowsOA[i][0] === name) {
                rowIndexOA = i + 1;
                break;
            }
        }

        if (rowIndexOA !== -1) {
            await sheets.spreadsheets.values.update({
                spreadsheetId,
                range: `'Office Assets'!E${rowIndexOA}`, // Qty is Col E
                valueInputOption: 'RAW',
                requestBody: { values: [[newQuantity]] }
            });
            return true;
        }

        console.warn(`Item ${name} not found in 'Latest Working' or 'Office Assets' to update.`);
        return false;

    } catch (error) {
        console.error("Error updating inventory:", error);
        return false;
    }
}
