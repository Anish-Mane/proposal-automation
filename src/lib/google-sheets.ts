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

    // Fetch A:H to include Category(A), Name(B), ..., Qty(E), Date(F), Price(G), Value(H)
    const latestWorkingRows = await fetchSheetData(spreadsheetId, "'Latest Working'!A:H");

    let currentCategory = 'General';
    const nameIdx = 1; // B
    const qtyIdx = 4;  // E
    const dateIdx = 5;  // F
    const priceIdx = 6; // G
    const valueIdx = 7; // H
    const catIdx = 0;   // A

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
        const purchaseDate = row[dateIdx] ? String(row[dateIdx]).trim() : undefined;
        const purchaseValue = parseNumber(row[valueIdx]);
        const rowCategory = row[catIdx] ? String(row[catIdx]).trim() : '';

        // Check for Category Header (in new sheet, category is often in Col A)
        // Heuristic: If name is missing or qty is empty, it might be a header.
        // But user said: "dont change the different format for categories in latest working"
        // Let's use the provided Category column if it exists per row.
        if (rowCategory && !quantity && !unitPrice) {
            currentCategory = rowCategory;
            continue;
        }

        const categoryToUse = rowCategory || currentCategory;

        // Basic asset detection: if category contains "asset" or "tool", mark as asset.
        // We will refine this in the final pass.
        const isAsset = categoryToUse.toLowerCase().includes('asset') ||
            categoryToUse.toLowerCase().includes('tool');

        inventory.push({
            name,
            quantity,
            category: categoryToUse,
            isAsset,
            lastUpdated: new Date().toISOString(),
            unitPrice: unitPrice,
            purchaseDate,
            purchaseValue,
            link: undefined
        });
        seenNames.add(name.toLowerCase());
    }

    // Fetch A:I to cover Sub-Account(A), Product(B), Qty(E), Date(G), Price(H), Value(I)
    // Row 1 is Title, Row 2 is Header.
    const officeAssetsRows = await fetchSheetData(spreadsheetId, "'Office Assets'!A:I");

    const assetSubAccountIdx = 5; // Col F - Sub Account Category
    const assetNameIdx = 1; // Col B
    const assetQtyIdx = 4;  // Col E
    const assetDateIdx = 6;  // Col G
    const assetPriceIdx = 7; // Col H
    const assetValueIdx = 8; // Col I

    const assetMap = new Map<string, OfficeInventoryItem>();

    // Skip Row 0 (Title) and Row 1 (Header)
    for (let i = 2; i < officeAssetsRows.length; i++) {
        const row = officeAssetsRows[i];
        const name = row[assetNameIdx] ? String(row[assetNameIdx]).trim() : '';
        if (!name) continue;

        const quantity = parseNumber(row[assetQtyIdx]);
        const price = parseNumber(row[assetPriceIdx]);
        const date = row[assetDateIdx] ? String(row[assetDateIdx]).trim() : '';
        const value = parseNumber(row[assetValueIdx]);
        const subAccount = row[assetSubAccountIdx] ? String(row[assetSubAccountIdx]).trim() : 'Assets';

        const key = name.toLowerCase();

        // Final categorization rule: If name or sub-account contains "tool", it's "Tools" only.
        // Otherwise use the Sub Account Category from Column F.
        const isTool = name.toLowerCase().includes('tool') || subAccount.toLowerCase().includes('tool');
        const finalCategory = isTool ? 'Tools' : subAccount;

        const existing = assetMap.get(key);
        if (existing) {
            existing.quantity += quantity;
            existing.purchaseValue = (existing.purchaseValue || 0) + value;
            if (isTool) existing.category = 'Tools';
        } else {
            assetMap.set(key, {
                name,
                quantity,
                category: finalCategory,
                isAsset: true,
                lastUpdated: new Date().toISOString(),
                unitPrice: price,
                purchaseDate: date,
                purchaseValue: value
            });
        }
    }

    // Merge Assets into Main Inventory
    assetMap.forEach((asset, key) => {
        const existingItem = inventory.find(i => i.name.toLowerCase() === key);

        if (existingItem) {
            // Supplement quantity and mark as asset
            existingItem.quantity += asset.quantity;
            existingItem.isAsset = true;
            // Update to "Tools" if either source says so
            if (asset.category === 'Tools' || existingItem.category.toLowerCase().includes('tool')) {
                existingItem.category = 'Tools';
            } else if (asset.category !== 'Assets') {
                existingItem.category = asset.category; // Use sub-account category
            }
            if (asset.unitPrice) existingItem.unitPrice = asset.unitPrice;
            if (asset.purchaseDate) existingItem.purchaseDate = asset.purchaseDate;
            if (asset.purchaseValue) existingItem.purchaseValue = (existingItem.purchaseValue || 0) + asset.purchaseValue;
        } else {
            inventory.push(asset);
        }
    });

    // Final pass for categorizing items as assets if they are in the "Tools" category in "Latest Working"
    inventory.forEach(item => {
        if (item.category.toLowerCase().includes('tool')) {
            item.isAsset = true;
            item.category = 'Tools';
        }
    });

    return inventory;
}

export async function incrementInventoryQuantity(name: string, delta: number, unitPrice?: number, date?: string): Promise<boolean> {
    const spreadsheetId = process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) throw new Error("Missing GOOGLE_INVENTORY_SHEET_ID");

    try {
        console.log(`[SYNC] Request to increment "${name}" by ${delta} (Price: ${unitPrice}, Date: ${date})`);
        // Find current quantity first
        const inventory = await getInventoryFromSheet();
        const item = inventory.find(i => i.name.toLowerCase().trim() === name.toLowerCase().trim());

        if (item) {
            const newQty = (item.quantity || 0) + delta;
            console.log(`[SYNC] Found matching item: "${item.name}" (Current: ${item.quantity}, New: ${newQty})`);
            return await updateInventoryInSheet(item.name, newQty, unitPrice, date);
        }

        console.warn(`[SYNC] Item "${name}" not found in inventory. Sync skipped.`);
        return false;
    } catch (error) {
        console.error("[SYNC] Error in incrementInventoryQuantity:", error);
        return false;
    }
}

export async function updateInventoryInSheet(name: string, newQuantity: number, unitPrice?: number, date?: string): Promise<boolean> {
    const spreadsheetId = process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) throw new Error("Missing GOOGLE_INVENTORY_SHEET_ID");

    try {
        const nameToMatch = name.toLowerCase().trim();

        // 1. Check 'Latest Working'
        const rowsLW = await fetchSheetData(spreadsheetId, "'Latest Working'!B:B"); // Name is now Col B
        let rowIndexLW = -1;
        for (let i = 1; i < rowsLW.length; i++) {
            const rowName = rowsLW[i][0] ? String(rowsLW[i][0]).toLowerCase().trim() : '';
            if (rowName === nameToMatch) {
                rowIndexLW = i + 1;
                break;
            }
        }

        if (rowIndexLW !== -1) {
            console.log(`[SYNC] Updating 'Latest Working' row ${rowIndexLW}`);
            const updates: { range: string; values: any[][] }[] = [
                { range: `'Latest Working'!E${rowIndexLW}`, values: [[newQuantity]] } // Qty is now E
            ];
            if (unitPrice !== undefined) {
                updates.push({ range: `'Latest Working'!G${rowIndexLW}`, values: [[unitPrice]] }); // Price is G
                updates.push({ range: `'Latest Working'!H${rowIndexLW}`, values: [[newQuantity * unitPrice]] }); // Value is H
            }
            if (date) {
                updates.push({ range: `'Latest Working'!F${rowIndexLW}`, values: [[date]] }); // Date is F
            }

            for (const upd of updates) {
                await sheets.spreadsheets.values.update({
                    spreadsheetId,
                    range: upd.range,
                    valueInputOption: 'USER_ENTERED',
                    requestBody: { values: upd.values }
                });
            }
            return true;
        }

        // 2. Check 'Office Assets'
        const rowsOA = await fetchSheetData(spreadsheetId, "'Office Assets'!B:B");
        let rowIndexOA = -1;
        // Skip Row 0 (Title) and Row 1 (Header)
        for (let i = 2; i < rowsOA.length; i++) {
            const rowName = rowsOA[i][0] ? String(rowsOA[i][0]).toLowerCase().trim() : '';
            if (rowName === nameToMatch) {
                rowIndexOA = i + 1;
                break;
            }
        }

        if (rowIndexOA !== -1) {
            console.log(`[SYNC] Updating 'Office Assets' row ${rowIndexOA}`);
            const updates: { range: string; values: any[][] }[] = [
                { range: `'Office Assets'!E${rowIndexOA}`, values: [[newQuantity]] } // Qty is E
            ];
            if (unitPrice !== undefined) {
                updates.push({ range: `'Office Assets'!H${rowIndexOA}`, values: [[unitPrice]] }); // Price is H
                updates.push({ range: `'Office Assets'!I${rowIndexOA}`, values: [[newQuantity * unitPrice]] }); // Value is I
            }
            if (date) {
                updates.push({ range: `'Office Assets'!G${rowIndexOA}`, values: [[date]] }); // Date is G
            }

            for (const upd of updates) {
                await sheets.spreadsheets.values.update({
                    spreadsheetId,
                    range: upd.range,
                    valueInputOption: 'USER_ENTERED',
                    requestBody: { values: upd.values }
                });
            }
            return true;
        }

        console.warn(`[SYNC] Could not find row for "${name}" to update in sheet.`);
        return false;

    } catch (error) {
        console.error("[SYNC] Error in updateInventoryInSheet:", error);
        return false;
    }
}

// --- Project Tracking Functions ---

export async function createProjectTab(projectName: string, requirements: any[] = []): Promise<boolean> {
    const spreadsheetId = process.env.PROJECTS_MASTER_SHEET_ID || process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) throw new Error("Missing Spreadsheet ID");

    try {
        // 1. Create the sheet (tab)
        await sheets.spreadsheets.batchUpdate({
            spreadsheetId,
            requestBody: {
                requests: [{
                    addSheet: {
                        properties: { title: projectName }
                    }
                }]
            }
        });

        // 2. Add Headers
        // A:I - Purchases (9 cols), K:N - Consumption (4 cols), P:Q - Requirements/BOM (2 cols)
        const headers = [
            ['PURCHASE LOGS', '', '', '', '', '', '', '', '', '', 'CONSUMPTION LOGS', '', '', '', '', 'PROJECT REQUIREMENTS (BOM)'],
            ['Date', 'Component', 'Qty', 'Received By', 'Invoice #', 'Unit Price', 'Shipping Cost', 'GST Amt', 'Invoice File', '', 'Date', 'Component', 'Qty', 'Engineer', '', 'Component', 'Expected Qty']
        ];

        await sheets.spreadsheets.values.update({
            spreadsheetId,
            range: `'${projectName}'!A1`,
            valueInputOption: 'RAW',
            requestBody: { values: headers }
        });

        // 3. Add initial requirements if provided
        if (requirements && requirements.length > 0) {
            const bomValues = requirements.map(r => [r.name, r.totalRequired || r.quantity]);
            await sheets.spreadsheets.values.update({
                spreadsheetId,
                range: `'${projectName}'!P3`,
                valueInputOption: 'RAW',
                requestBody: { values: bomValues }
            });
        }

        return true;
    } catch (error: any) {
        // If sheet already exists, we might get an error. Handle gracefully.
        if (error.errors?.[0]?.message?.includes('already exists')) {
            return true;
        }
        console.error("Error creating project tab:", error);
        return false;
    }
}

export async function deleteProjectTab(projectName: string): Promise<boolean> {
    const spreadsheetId = process.env.PROJECTS_MASTER_SHEET_ID || process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) return false;

    try {
        // 1. Get the sheet ID
        const response = await sheets.spreadsheets.get({ spreadsheetId });
        const sheet = response.data.sheets?.find(s => s.properties?.title === projectName);

        if (!sheet || !sheet.properties?.sheetId) {
            console.error(`Sheet "${projectName}" not found.`);
            return false;
        }

        // 2. Delete the sheet
        await sheets.spreadsheets.batchUpdate({
            spreadsheetId,
            requestBody: {
                requests: [{
                    deleteSheet: {
                        sheetId: sheet.properties.sheetId
                    }
                }]
            }
        });

        return true;
    } catch (error) {
        console.error("Error deleting project tab:", error);
        return false;
    }
}

export async function markProjectCompleted(projectName: string): Promise<boolean> {
    const spreadsheetId = process.env.PROJECTS_MASTER_SHEET_ID || process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) return false;

    try {
        const response = await sheets.spreadsheets.get({ spreadsheetId });
        const sheet = response.data.sheets?.find(s => s.properties?.title === projectName);

        if (!sheet || !sheet.properties?.sheetId) {
            console.error(`Sheet "${projectName}" not found.`);
            return false;
        }

        await sheets.spreadsheets.batchUpdate({
            spreadsheetId,
            requestBody: {
                requests: [{
                    updateSheetProperties: {
                        properties: {
                            sheetId: sheet.properties.sheetId,
                            title: `[COMPLETED] ${projectName}`
                        },
                        fields: 'title'
                    }
                }]
            }
        });

        return true;
    } catch (error) {
        console.error("Error marking project as completed:", error);
        return false;
    }
}

export async function logPurchase(projectName: string, data: {
    date: string;
    component: string;
    qty: number;
    receivedBy: string;
    invoiceNo: string;
    unitPrice?: number;
    shippingCost?: number;
    gstAmt?: number;
    invoiceLink?: string;
}): Promise<boolean> {
    const spreadsheetId = process.env.PROJECTS_MASTER_SHEET_ID || process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) return false;

    try {
        // Find next empty row in B:B (Component col)
        const checkRows = await fetchSheetData(spreadsheetId, `'${projectName}'!B:B`);
        let nextRow = 3;
        for (let i = 2; i < checkRows.length; i++) {
            if (checkRows[i][0]) nextRow = i + 2;
        }
        if (checkRows.length > 0 && checkRows[nextRow - 2]?.[0]) nextRow++;

        // Write A–I: Date, Component, Qty, ReceivedBy, InvoiceNo, UnitPrice, ShippingCost, GSTAmt, InvoiceLink
        const invoiceCellValue = data.invoiceLink
            ? `=HYPERLINK("${data.invoiceLink}","View Invoice")`
            : '';

        await sheets.spreadsheets.values.update({
            spreadsheetId,
            range: `'${projectName}'!A${nextRow}:I${nextRow}`,
            valueInputOption: 'USER_ENTERED',
            requestBody: {
                values: [[
                    data.date,
                    data.component,
                    data.qty,
                    data.receivedBy,
                    data.invoiceNo,
                    data.unitPrice || 0,
                    data.shippingCost || 0,
                    data.gstAmt || 0,
                    invoiceCellValue
                ]]
            }
        });

        // SYNC: Increment master inventory
        await incrementInventoryQuantity(data.component, data.qty, data.unitPrice, data.date);

        return true;
    } catch (error) {
        console.error("Error logging purchase:", error);
        return false;
    }
}

export async function logConsumption(projectName: string, data: {
    date: string;
    component: string;
    qty: number;
    engineer: string;
}): Promise<boolean> {
    const spreadsheetId = process.env.PROJECTS_MASTER_SHEET_ID || process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) return false;

    try {
        // Find next empty row in K:K (Consumption Component col — now shifted to K after purchase cols A-I)
        const checkRows = await fetchSheetData(spreadsheetId, `'${projectName}'!L:L`);
        let nextRow = 3;
        for (let i = 2; i < checkRows.length; i++) {
            if (checkRows[i][0]) nextRow = i + 2;
        }
        if (checkRows.length > 0 && checkRows[nextRow - 2]?.[0]) nextRow++;

        // Write K–N: Date, Component, Qty, Engineer
        await sheets.spreadsheets.values.update({
            spreadsheetId,
            range: `'${projectName}'!K${nextRow}:N${nextRow}`,
            valueInputOption: 'USER_ENTERED',
            requestBody: {
                values: [[data.date, data.component, data.qty, data.engineer]]
            }
        });

        // SYNC: Decrement master inventory
        await incrementInventoryQuantity(data.component, -data.qty);

        return true;
    } catch (error) {
        console.error("Error logging consumption:", error);
        return false;
    }
}

// Helper to escape sheet name for A1 notation
function escapeSheetName(name: string): string {
    return `'${name.replace(/'/g, "''")}'`;
}

export async function findProjectSheetName(searchName: string): Promise<{ foundName: string, isCompleted: boolean } | null> {
    const spreadsheetId = process.env.PROJECTS_MASTER_SHEET_ID || process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) return null;

    try {
        const response = await sheets.spreadsheets.get({ spreadsheetId });
        const allSheets = response.data.sheets?.map(s => s.properties?.title || '') || [];

        // 1. Exact match
        if (allSheets.includes(searchName)) {
            return { foundName: searchName, isCompleted: searchName.startsWith('[COMPLETED] ') };
        }

        // 2. Check for [COMPLETED] version
        const completedVersion = `[COMPLETED] ${searchName}`;
        if (allSheets.includes(completedVersion)) {
            return { foundName: completedVersion, isCompleted: true };
        }

        return null;
    } catch (error) {
        console.error("Error finding project sheet:", error);
        return null;
    }
}

export async function getProjectLogs(projectName: string) {
    const spreadsheetId = process.env.PROJECTS_MASTER_SHEET_ID || process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) return null;

    try {
        const escapedName = escapeSheetName(projectName);
        // Range A3:Q1000: Purchases (A-I), Consumption (K-N), Requirements (P-Q)
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId,
            range: `${escapedName}!A3:Q1000`,
            valueRenderOption: 'FORMULA', // Use FORMULA to get the HYPERLINK string instead of just "View Invoice"
        });

        const rows = response.data.values || [];

        const purchases = rows.map(r => {
            let link = r[8] || '';
            // If it's a HYPERLINK formula, extract the URL part
            if (typeof link === 'string' && link.toUpperCase().startsWith('=HYPERLINK("')) {
                const match = link.match(/^=HYPERLINK\("(.*?)",/i);
                if (match && match[1]) {
                    link = match[1];
                }
            }
            return {
                date: r[0] || '',
                component: r[1] || '',
                qty: parseNumber(r[2]),
                receivedBy: r[3] || '',
                invoiceNo: r[4] || '',
                unitPrice: parseNumber(r[5]),
                shippingCost: parseNumber(r[6]),
                gstAmt: parseNumber(r[7]),
                invoiceLink: link
            };
        }).filter(p => p.component);

        const consumptions = rows.map(r => ({
            date: r[10] || '',
            component: r[11] || '',
            qty: parseNumber(r[12]),
            engineer: r[13] || ''
        })).filter(c => c.component);

        const requirements = rows.map(r => ({
            name: r[15] || '',
            expectedQty: parseNumber(r[16])
        })).filter(req => req.name);

        return { purchases, consumptions, requirements };
    } catch (error) {
        console.error("Error fetching project logs:", error);
        return null;
    }
}
