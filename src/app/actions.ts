'use server'

import fs from 'fs';
import path from 'path';
import { parseExcelEstimate } from '@/lib/excel-parser';
import { EstimateSheet, EstimateItem } from '@/types';
import { listEstimateFiles, fetchFileContent } from '@/lib/google-drive';
import { getInventoryFromSheet, updateInventoryInSheet } from '@/lib/google-sheets';

const SPECS_CACHE_FILE = path.resolve('specs-cache.json');

// Types for Office Inventory (Updated to include optional fields from Sheets)
export interface OfficeInventoryItem {
    name: string;
    quantity: number;
    category: string;
    isAsset?: boolean;
    lastUpdated: string;
    unitPrice?: number;
    purchaseDate?: string;
    purchaseValue?: number;
    link?: string;
}

import { unstable_cache } from 'next/cache';

export async function getAllEstimates(): Promise<EstimateSheet[]> {
    return await getCachedEstimates();
}

const getCachedEstimates = unstable_cache(
    async () => {
        try {
            // Fetch from Google Drive instead of local fs
            const driveFiles = await listEstimateFiles();
            const estimates: EstimateSheet[] = [];

            for (const file of driveFiles) {
                try {
                    const buffer = await fetchFileContent(file.id, file.mimeType);
                    if (buffer) {
                        const estimate = await parseExcelEstimate(buffer, file.name);
                        // Allow ID to be stable if possible (using file ID)
                        estimate.id = file.id;
                        estimates.push(estimate);
                    }
                } catch (err) {
                    console.error(`Failed to parse Drive file ${file.name}:`, err);
                }
            }

            const specsCache = await getSpecsCache();
            estimates.forEach(est => {
                est.items.forEach(item => {
                    if (item.link && specsCache[item.link]) {
                        item.specs = specsCache[item.link];
                    }
                });
            });

            return estimates;
        } catch (error) {
            console.error("Error reading estimates from Drive:", error);
            return [];
        }
    },
    ['all-estimates'],
    { revalidate: 300, tags: ['estimates'] } // Cache for 5 minutes
);

export async function getSpecsCache(): Promise<Record<string, string>> {
    try {
        if (!fs.existsSync(SPECS_CACHE_FILE)) return {};
        const data = await fs.promises.readFile(SPECS_CACHE_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        return {};
    }
}

async function saveSpecsCache(cache: Record<string, string>) {
    await fs.promises.writeFile(SPECS_CACHE_FILE, JSON.stringify(cache, null, 2));
}

export async function getMasterInventory(): Promise<EstimateItem[]> {
    // Now fetched from the Master Inventory Sheet directly
    const sheetItems = await getInventoryFromSheet();
    const specsCache = await getSpecsCache();

    return sheetItems.map(item => {
        const estItem: EstimateItem = {
            name: item.name,
            quantity: 0, // Master list shouldn't imply quantity needed for a project
            unitPrice: item.unitPrice || 0,
            totalPrice: 0,
            category: item.category,
            link: item.link,
            status: 'unknown'
        };

        if (item.link && specsCache[item.link]) {
            estItem.specs = specsCache[item.link];
        }
        return estItem;
    });
}

export async function getOfficeInventory(): Promise<OfficeInventoryItem[]> {
    return await getInventoryFromSheet();
}

export async function updateOfficeInventoryItem(name: string, quantity: number, category: string = 'General') {
    // We update the sheet directly
    await updateInventoryInSheet(name, quantity);
    // Return updated list to update UI
    return await getOfficeInventory();
}

export async function syncOfficeInventory() {
    // No-op or deprecated, as we are live on Sheets now
    console.log("Sync not needed, using live Google Sheets.");
    return await getOfficeInventory();
}

export async function getEnrichedInventory(): Promise<(EstimateItem & { officeStock: number, isAsset?: boolean })[]> {
    // Assuming the Sheet is the source of truth for BOTH "What exists" and "What we have".
    const items = await getInventoryFromSheet();
    const specsCache = await getSpecsCache();

    return items.map(item => {
        const enriched: EstimateItem & { officeStock: number, isAsset?: boolean } = {
            name: item.name,
            quantity: 0,
            unitPrice: item.unitPrice || 0,
            totalPrice: 0,
            category: item.category,
            link: item.link,
            status: 'unknown',
            specs: undefined,
            officeStock: item.quantity,
            isAsset: item.isAsset
        };

        if (item.link && specsCache[item.link]) {
            enriched.specs = specsCache[item.link];
        }
        return enriched;
    });
}

import { extractSpecs } from '@/lib/spec-extractor';

export async function fetchAndCacheSpecs(url: string, category: string): Promise<string | null> {
    if (!url) return null;

    // Check cache first
    const cache = await getSpecsCache();
    if (cache[url]) return cache[url];

    // Extract
    const specs = await extractSpecs(url, category);

    if (specs) {
        cache[url] = specs;
        await saveSpecsCache(cache);
    }

    return specs;
}

export async function getOfficeAssets(): Promise<OfficeInventoryItem[]> {
    const all = await getOfficeInventory();
    return all.filter(item => item.isAsset);
}

import { checkLink, LinkStatus } from '@/lib/link-checker';

export async function verifyLinks(urls: string[]): Promise<LinkStatus[]> {
    // Process in batches to avoid overwhelming
    const results: LinkStatus[] = [];
    for (const url of urls) {
        if (!url) continue;
        results.push(await checkLink(url));
    }
    return results;
}

export async function updateItemSpecs(url: string, specs: string) {
    if (!url) return;
    const cache = await getSpecsCache();
    cache[url] = specs;
    await saveSpecsCache(cache);
    return specs;
}

export async function checkItemStatus(url: string): Promise<LinkStatus> {
    return await checkLink(url);
}
