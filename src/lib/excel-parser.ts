import * as XLSX from 'xlsx';
import { EstimateItem, EstimateSheet } from '@/types';

// Helper to detect category from name
export function detectCategory(name: string): string {
    const lower = name.toLowerCase();
    if (lower.includes('motor')) return 'Motors';
    if (lower.includes('esc') || lower.includes('speed controller')) return 'ESC';
    if (lower.includes('fc') || lower.includes('flight controller') || lower.includes('autopilot')) return 'FC';
    if (lower.includes('transmitter') || lower.includes('receiver') || lower.includes('radio') || lower.includes('remote') || lower.includes('tx') || lower.includes('rx')) return 'Transmitter/Receiver';
    if (lower.includes('frame') || lower.includes('carbon') || lower.includes('arm')) return 'Drone Frames';
    if (lower.includes('camera') || lower.includes('gimbal') || lower.includes('lens')) return 'Cameras';
    if (lower.includes('gps') || lower.includes('gnss') || lower.includes('compass')) return 'GPS Modules';
    if (lower.includes('battery') || lower.includes('lipo') || lower.includes('li-ion') || lower.includes('cell')) return 'Batteries';
    if (lower.includes('propeller') || lower.includes('prop')) return 'Propellers';
    if (lower.includes('screw') || lower.includes('nut') || lower.includes('bolt') || lower.includes('washer') || lower.includes('standoff') || lower.includes('cable') || lower.includes('connector') || lower.includes('wire') || lower.includes('tape') || lower.includes('glue')) return 'Consumables';
    return 'General';
}

export async function parseExcelEstimate(fileBuffer: ArrayBuffer, fileName: string): Promise<EstimateSheet> {
    const workbook = XLSX.read(fileBuffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

    // Flexible header detection
    let headerRowIndex = -1;
    let colMap = {
        name: -1,
        quantity: -1,
        unitPrice: -1,
        totalPrice: -1,
        link: -1
    };

    const POSSIBLE_HEADERS = {
        name: ['component', 'tool name', 'item', 'description', 'particulars', 'name', 'product', 'sl. no.'], // Sl. No. might just be an index but row usually has name too
        quantity: ['quantity', 'qty', 'no.', 'units', 'count', 'nos'],
        unitPrice: ['price per unit', 'unit price', 'rate', 'cost', 'price'],
        totalPrice: ['total', 'total price', 'amount', 'total cost'],
        link: ['link', 'url', 'purchase link', 'buy']
    };

    // Scan first 30 rows
    for (let i = 0; i < Math.min(jsonData.length, 30); i++) {
        if (!jsonData[i]) continue;
        const row = (jsonData[i] || []).map(c => c ? String(c).toLowerCase().trim() : '');

        // Look for at least 'name' or 'component' or 'tool name'
        // Note: 'Sl. No.' is common but we need to find the actual Name column too.
        // If we find 'Price' or 'Link', we can infer the rest.

        const qtyIdx = row.findIndex(cell => cell && POSSIBLE_HEADERS.quantity.some(h => cell === h || cell.includes(h)));
        const priceIdx = row.findIndex(cell => cell && POSSIBLE_HEADERS.unitPrice.some(h => cell.includes(h)));
        const totalIdx = row.findIndex(cell => cell && POSSIBLE_HEADERS.totalPrice.some(h => cell === h || cell.includes(h)));
        const linkIdx = row.findIndex(cell => cell && POSSIBLE_HEADERS.link.some(h => cell.includes(h)));

        // For Name, it's tricky. Let's look for known headers, or default to checking other columns
        let nameIdx = row.findIndex(cell => cell && POSSIBLE_HEADERS.name.some(h => cell.includes(h)));

        // If we have Price or Link, and didn't find specific name header, maybe 'Description' isn't explicitly labeled
        // But usually it is. "Tool name" was one.

        if (nameIdx !== -1 || priceIdx !== -1 || linkIdx !== -1) {
            // If we found some structure
            if (priceIdx !== -1 || qtyIdx !== -1 || linkIdx !== -1) {
                // If we didn't find an explicit Name header, pick the first string column that isn't one of the others? 
                // Risky. Let's trust we found at least one known header.

                // If name header not found but we have others, try index 1 (standard) or index 0 if not 'Sl. No.'
                if (nameIdx === -1) {
                    // heuristic: usually column 1 if column 0 is sl no, or column 0
                    if (row[0] && row[0].includes('no')) nameIdx = 1;
                    else nameIdx = 0;
                }

                headerRowIndex = i;
                colMap = {
                    name: nameIdx,
                    quantity: qtyIdx,
                    unitPrice: priceIdx,
                    totalPrice: totalIdx,
                    link: linkIdx
                };
                break;
            }
        }
    }

    // Fallback: If no headers found but data exists, maybe standard format?
    if (headerRowIndex === -1) {
        console.warn(`Could not find headers in ${fileName}. Skipping or parsing loosely.`);
        return {
            id: Math.random().toString(36).substring(7),
            fileName,
            title: fileName,
            items: [],
            totalCost: 0,
            scannedAt: new Date().toISOString()
        };
    }

    const items: EstimateItem[] = [];


    let currentSection = 'General';

    for (let i = headerRowIndex + 1; i < jsonData.length; i++) {
        const row = jsonData[i];
        if (!row || row.length === 0) continue;

        const name = colMap.name !== -1 ? row[colMap.name] : undefined;

        // Category/Section detection from row structure
        if (name && (colMap.quantity === -1 || !row[colMap.quantity]) && (colMap.unitPrice === -1 || !row[colMap.unitPrice])) {
            if (typeof name === 'string' && name.length > 2 && !name.toLowerCase().includes('total')) {
                currentSection = name;
                continue;
            }
        }

        if (!name || (typeof name === 'string' && name.toLowerCase() === 'total')) continue;

        const quantity = colMap.quantity !== -1 ? (Number(row[colMap.quantity]) || 1) : 1;
        const unitPrice = colMap.unitPrice !== -1 ? (Number(row[colMap.unitPrice]) || 0) : 0;

        let totalPrice = colMap.totalPrice !== -1 ? Number(row[colMap.totalPrice]) : 0;
        if (!totalPrice && unitPrice) {
            totalPrice = quantity * unitPrice;
        }

        const link = colMap.link !== -1 ? String(row[colMap.link]) : undefined;

        if (name) {
            const nameStr = String(name);
            let category = detectCategory(nameStr);
            // If detected is General, fallback to section name if it looks like a category
            if (category === 'General' && currentSection !== 'General') {
                category = currentSection;
            }

            items.push({
                name: nameStr,
                quantity,
                unitPrice,
                totalPrice,
                link,
                category,
                status: 'unknown'
            });
        }
    }

    const totalCost = items.reduce((sum, item) => sum + item.totalPrice, 0);

    return {
        id: Math.random().toString(36).substring(7),
        fileName,
        title: jsonData[0] && Array.isArray(jsonData[0]) ? String(jsonData[0][0]) : fileName,
        items: items,
        totalCost,
        scannedAt: new Date().toISOString()
    };
}

export async function parseOfficeInventory(fileBuffer: ArrayBuffer): Promise<any[]> {
    const workbook = XLSX.read(fileBuffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

    const items: any[] = [];
    let headerRowIndex = -1;

    // Find header "Product Name"
    for (let i = 0; i < Math.min(jsonData.length, 20); i++) {
        const row = jsonData[i];
        if (row && row.some(c => String(c).toLowerCase().includes('product name'))) {
            headerRowIndex = i;
            break;
        }
    }

    if (headerRowIndex === -1) return [];

    const row = jsonData[headerRowIndex].map(c => String(c).toLowerCase().trim());
    const nameIdx = row.findIndex(c => c.includes('product name'));
    const qtyIdx = row.findIndex(c => c.includes('total inventory'));
    const catIdx = row.findIndex(c => c.includes('category'));

    for (let i = headerRowIndex + 1; i < jsonData.length; i++) {
        const row = jsonData[i];
        if (!row || !row[nameIdx]) continue;

        const name = String(row[nameIdx]).trim();
        if (name.toLowerCase() === 'product name') continue;

        const rawQty = row[qtyIdx];
        let quantity = 0;
        if (typeof rawQty === 'number') {
            quantity = rawQty;
        } else if (typeof rawQty === 'string') {
            // Extract number from strings like "1 set", "2 packets"
            const match = rawQty.match(/(\d+)/);
            quantity = match ? parseInt(match[1]) : 0;
        }

        let category = catIdx !== -1 && row[catIdx] ? String(row[catIdx]).trim() : 'General';

        // Mark as asset if labeled as 'office property' or 'tools'
        const isAsset = category.toLowerCase().includes('office property') ||
            name.toLowerCase().includes('office property') ||
            category.toLowerCase().includes('tools') ||
            name.toLowerCase().includes('tools');

        if (category === 'General' || !row[catIdx]) {
            category = detectCategory(name);
        }

        items.push({
            name,
            quantity,
            category,
            isAsset,
            lastUpdated: new Date().toISOString()
        });
    }

    return items;
}
