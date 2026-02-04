export interface EstimateItem {
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    link?: string;
    category?: string; // Derived from section headers if any (like "Props")
    status?: 'in-stock' | 'out-of-stock' | 'unknown'; // For link checker
    specs?: string; // Extracted specifications
}

export interface EstimateSheet {
    id: string; // generated ID
    fileName: string;
    title: string;
    items: EstimateItem[];
    totalCost: number;
    scannedAt: string; // ISO Date
}

export interface Proposal {
    id: string;
    title: string;
    clientName: string;
    estimateId: string;
    items: EstimateItem[]; // Can be modified items
    marginPercent: number;
    taxPercent: number;
    miscCost?: number;
    shippingCost?: number;
    finalCost: number;
    createdAt: string;
    status: 'draft' | 'final';
}
