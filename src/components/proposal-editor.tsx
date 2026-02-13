'use client';

import { useState, useEffect, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { EstimateSheet, EstimateItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Plus, Trash2, Calculator, Check, ChevronsUpDown, Printer, AlertTriangle, ShoppingCart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { ProposalPrintView } from './proposal-print-view';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useDeferredValue, useMemo } from 'react';

interface ProposalEditorProps {
    initialEstimates: EstimateSheet[];
    masterInventory?: (EstimateItem & { officeStock?: number })[];
}

export default function ProposalEditor({ initialEstimates, masterInventory = [] }: ProposalEditorProps) {
    const [selectedEstimateId, setSelectedEstimateId] = useState<string>('');
    const [items, setItems] = useState<EstimateItem[]>([]);
    const [margin, setMargin] = useState(20);
    const [clientName, setClientName] = useState('');
    const [miscCost, setMiscCost] = useState(0);
    const [shippingCost, setShippingCost] = useState(0);
    const [proposalTitle, setProposalTitle] = useState('');

    // New Fields
    const [activity, setActivity] = useState('');
    const [objective, setObjective] = useState('');
    const [scopeOfWork, setScopeOfWork] = useState('');

    const [kitIncludes, setKitIncludes] = useState('');
    const [deliveryTimeline, setDeliveryTimeline] = useState('2-3 Weeks from PO');
    const [paymentTerms, setPaymentTerms] = useState('50% Advance along with PO\n50% Before Dispatch');
    const [bankDetails, setBankDetails] = useState('Bank Name: HDFC Bank\nAccount Name: ANTIGRAVITY SYSTEMS\nAccount No: 502000...\nIFSC: HDFC000...');
    const [taxRate, setTaxRate] = useState(0);
    const [specsTable, setSpecsTable] = useState<string[][]>([
        ['Feature', 'Specification'],
        ['Material', 'Carbon Fiber'],
        ['Weight', '1.2 kg']
    ]);
    const [showSpecsTable, setShowSpecsTable] = useState(true);

    // Command Palette State
    const [openCombobox, setOpenCombobox] = useState(false);

    // Custom Item Modal State
    const [isCustomItemModalOpen, setIsCustomItemModalOpen] = useState(false);
    const [newItem, setNewItem] = useState<{
        name: string;
        category: string;
        quantity: number;
        unitPrice: number;
        link: string;
    }>({
        name: '',
        category: '',
        quantity: 1,
        unitPrice: 0,
        link: ''
    });

    const categories = useMemo(() => {
        const defaultCategories = ["Electronics", "Hardware", "Consumables", "Raw Materials", "Other"];
        const inventoryCategories = new Set(masterInventory.map(i => i.category));
        return Array.from(new Set([...defaultCategories, ...inventoryCategories]));
    }, [masterInventory]);

    const router = useRouter();

    const handleProcurementRedirect = () => {
        // Transform current items to ProcurementItem format
        const procurementItems = items.map(item => {
            const stockItem = masterInventory.find(inv => inv.name.toLowerCase() === item.name.toLowerCase());
            const inStock = stockItem?.officeStock ?? 0;
            const toOrder = Math.max(0, item.quantity - inStock);

            return {
                name: item.name,
                category: item.category,
                totalRequired: item.quantity,
                inStock: inStock,
                toOrder: toOrder,
                unitPrice: item.unitPrice,
                estimatedCost: toOrder * item.unitPrice,
                link: item.link,
                specs: item.specs
            };
        });

        // Save to localStorage
        localStorage.setItem('proposal_procurement_items', JSON.stringify(procurementItems));
        localStorage.setItem('proposal_procurement_title', proposalTitle || 'Unfinished Proposal');

        // Redirect
        router.push('/procurement?source=proposal');
    };

    // Print State
    const printRef = useRef<HTMLDivElement>(null);
    const handlePrint = useReactToPrint({
        contentRef: printRef,
        onAfterPrint: () => {
            handleProcurementRedirect();
        }
    });

    useEffect(() => {
        if (selectedEstimateId) {
            const estimate = initialEstimates.find(e => e.id === selectedEstimateId);
            if (estimate) {
                setItems(estimate.items.map(item => ({
                    ...item,
                    name: item.specs ? `${item.name} (${item.specs})` : item.name
                })));
                setProposalTitle(estimate.fileName.replace('.xlsx', ''));
            }
        } else {
            setItems([]);
            setProposalTitle('');
        }
    }, [selectedEstimateId, initialEstimates]);

    const updateQuantity = (index: number, q: number) => {
        const newItems = [...items];
        newItems[index].quantity = q;
        newItems[index].totalPrice = q * newItems[index].unitPrice;
        setItems(newItems);
    };

    const updateItemDetails = (index: number, field: keyof EstimateItem, value: any) => {
        const newItems = [...items];
        (newItems[index] as any)[field] = value;
        if (field === 'unitPrice') {
            newItems[index].totalPrice = newItems[index].quantity * Number(value);
        }
        setItems(newItems);
    };

    const addItemFromInventory = (inventoryItem: EstimateItem) => {
        setItems([...items, {
            ...inventoryItem,
            name: inventoryItem.specs ? `${inventoryItem.name} (${inventoryItem.specs})` : inventoryItem.name,
            quantity: 1,
            totalPrice: inventoryItem.unitPrice,
            status: 'unknown'
        }]);
        setOpenCombobox(false);
    };

    const addManualItem = () => {
        setNewItem({
            name: '',
            category: 'Custom',
            quantity: 1,
            unitPrice: 0,
            link: ''
        });
        setIsCustomItemModalOpen(true);
    };

    const handleSaveCustomItem = () => {
        if (!newItem.name) return;

        setItems([...items, {
            name: newItem.name,
            quantity: newItem.quantity,
            unitPrice: newItem.unitPrice,
            totalPrice: newItem.quantity * newItem.unitPrice,
            category: newItem.category,
            link: newItem.link,
            status: 'unknown'
        }]);
        setIsCustomItemModalOpen(false);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    // Specs Table Helpers
    const addSpecsRow = () => {
        const numCols = specsTable[0]?.length || 1;
        setSpecsTable([...specsTable, Array(numCols).fill('')]);
    };

    const removeSpecsRow = (rowIndex: number) => {
        if (specsTable.length > 1) {
            setSpecsTable(specsTable.filter((_, i) => i !== rowIndex));
        }
    };

    const addSpecsCol = () => {
        setSpecsTable(specsTable.map(row => [...row, '']));
    };

    const removeSpecsCol = (colIndex: number) => {
        if (specsTable[0].length > 1) {
            setSpecsTable(specsTable.map(row => row.filter((_, i) => i !== colIndex)));
        }
    };

    const updateSpecsCell = (rowIndex: number, colIndex: number, value: string) => {
        const newTable = [...specsTable];
        newTable[rowIndex] = [...newTable[rowIndex]];
        newTable[rowIndex][colIndex] = value;
        setSpecsTable(newTable);
    };

    const totalManufacturingCost = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const baseSubtotal = totalManufacturingCost + miscCost;
    const profit = (baseSubtotal * margin) / 100;
    const costWithMargin = baseSubtotal + profit;
    const taxAmount = (costWithMargin + shippingCost) * (taxRate / 100);
    const grandTotal = costWithMargin + shippingCost + taxAmount;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Hidden Print View */}
            <div className="hidden print:block">
                {/* ... */}
            </div>

            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Create Proposal</h1>
                <div className="flex gap-4">
                    <Button
                        onClick={handlePrint}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white min-w-[200px]"
                    >
                        <Printer className="w-4 h-4 mr-2" />
                        Generate PDF & Procure
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="edit" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-8">
                    <TabsTrigger value="edit">Edit Proposal</TabsTrigger>
                    <TabsTrigger value="preview">Live Preview</TabsTrigger>
                </TabsList>

                <TabsContent value="edit" className="space-y-8">
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="glass-card">
                            <CardHeader>
                                <CardTitle className="text-xl">Proposal Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Select Template</label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-white/5 bg-zinc-950/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        value={selectedEstimateId}
                                        onChange={(e) => setSelectedEstimateId(e.target.value)}
                                    >
                                        <option value="">Start from scratch...</option>
                                        {initialEstimates.map(est => (
                                            <option key={est.id} value={est.id}>{est.fileName} - ₹{est.totalCost.toLocaleString()}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Client Name</label>
                                    <Input
                                        placeholder="e.g. Acme Corp"
                                        value={clientName}
                                        onChange={e => setClientName(e.target.value)}
                                        className="bg-zinc-950/50 border-white/5 text-white"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Proposal Title</label>
                                    <Input
                                        placeholder="e.g. Custom Drone Solution"
                                        value={proposalTitle}
                                        onChange={e => setProposalTitle(e.target.value)}
                                        className="bg-zinc-950/50 border-white/5 text-white"
                                    />
                                </div>

                                {/* New Extended Fields */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Activity</label>
                                    <Input
                                        className="bg-zinc-950/50 border-white/5 text-white"
                                        placeholder="e.g. Drone Development"
                                        value={activity}
                                        onChange={e => setActivity(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Objective</label>
                                    <textarea
                                        className="flex min-h-[80px] w-full rounded-md border border-white/5 bg-zinc-950/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        placeholder="State the objective..."
                                        value={objective}
                                        onChange={e => setObjective(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Scope of Work</label>
                                    <textarea
                                        className="flex min-h-[80px] w-full rounded-md border border-white/5 bg-zinc-950/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        placeholder="Define size, payload, endurance etc..."
                                        value={scopeOfWork}
                                        onChange={e => setScopeOfWork(e.target.value)}
                                    />
                                </div>

                                <div className="space-y-4 pt-4 border-t border-white/5">
                                    <div className="flex justify-between items-center">
                                        <label className="text-sm font-medium text-muted-foreground">Technical Specifications Table</label>
                                        <div className="flex gap-2 items-center">
                                            <div className="flex items-center space-x-2 mr-2">
                                                <input
                                                    type="checkbox"
                                                    checked={showSpecsTable}
                                                    onChange={(e) => setShowSpecsTable(e.target.checked)}
                                                    className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <span className="text-xs text-muted-foreground">Show</span>
                                            </div>
                                            <Button variant="outline" size="sm" onClick={addSpecsRow}>+ Row</Button>
                                            <Button variant="outline" size="sm" onClick={addSpecsCol}>+ Col</Button>
                                        </div>
                                    </div>
                                    {showSpecsTable && (
                                        <div className="overflow-x-auto border border-white/5 rounded-md">
                                            <table className="w-full text-sm">
                                                <tbody>
                                                    {specsTable.map((row, rIdx) => (
                                                        <tr key={rIdx} className="border-b border-white/5">
                                                            {row.map((cell, cIdx) => (
                                                                <td key={cIdx} className="p-1 min-w-[120px]">
                                                                    <div className="relative group">
                                                                        <Input
                                                                            value={cell}
                                                                            onChange={(e) => updateSpecsCell(rIdx, cIdx, e.target.value)}
                                                                            className="h-8 bg-transparent border-transparent text-white focus:bg-zinc-900"
                                                                        />
                                                                        {rIdx === 0 && row.length > 1 && (
                                                                            <button
                                                                                onClick={() => removeSpecsCol(cIdx)}
                                                                                className="absolute -top-1 -right-1 hidden group-hover:flex bg-red-500 rounded-full w-4 h-4 items-center justify-center text-[8px]"
                                                                            >
                                                                                ×
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                            ))}
                                                            <td className="w-8">
                                                                {specsTable.length > 1 && (
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-6 w-6 text-muted-foreground hover:text-red-500"
                                                                        onClick={() => removeSpecsRow(rIdx)}
                                                                    >
                                                                        <Trash2 className="h-3 w-3" />
                                                                    </Button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Deliverables (Kit Includes)</label>
                                    <textarea
                                        className="flex min-h-[80px] w-full rounded-md border border-white/5 bg-zinc-950/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        placeholder="List deliverables..."
                                        value={kitIncludes}
                                        onChange={e => setKitIncludes(e.target.value)}
                                    />
                                    <p className="text-xs text-muted-foreground">Note: Items from the &quot;Line Items&quot; table will also be automatically added to the Kit Includes section.</p>
                                </div>

                                <div className="grid grid-cols-1 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-muted-foreground">Delivery Timeline</label>
                                        <Input
                                            value={deliveryTimeline}
                                            onChange={e => setDeliveryTimeline(e.target.value)}
                                            className="bg-zinc-950/50 border-white/5 text-white"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Payment Terms</label>
                                    <textarea
                                        className="flex min-h-[80px] w-full rounded-md border border-white/5 bg-zinc-950/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        value={paymentTerms}
                                        onChange={e => setPaymentTerms(e.target.value)}
                                        placeholder="e.g. 50% Advance..."
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-indigo-500/20 bg-indigo-500/5 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-indigo-400">
                                    <Calculator className="w-5 h-5" /> Cost Breakdown
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Parts Cost:</span>
                                    <span className="font-medium font-mono">₹{totalManufacturingCost.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground">Misc. Costs (Labor/Overhead):</span>
                                    <div className="relative w-32">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                                        <Input
                                            type="number"
                                            value={miscCost || ''}
                                            onChange={(e) => setMiscCost(Number(e.target.value))}
                                            className="h-9 pl-6 text-right bg-background/50 text-white"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground">Shipping & Handling:</span>
                                    <div className="relative w-32">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                                        <Input
                                            type="number"
                                            value={shippingCost || ''}
                                            onChange={(e) => setShippingCost(Number(e.target.value))}
                                            className="h-9 pl-6 text-right bg-background/50 text-white"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                                <div className="h-px bg-white/10 my-2" />
                                <div className="flex justify-between font-medium">
                                    <span>Subtotal:</span>
                                    <span className="font-mono">₹{baseSubtotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center bg-green-500/10 p-2 rounded-md border border-green-500/20">
                                    <span className="flex items-center gap-2 text-sm">Margin
                                        <Input
                                            type="number"
                                            value={margin}
                                            onChange={(e) => setMargin(Number(e.target.value))}
                                            className="w-16 h-7 text-center bg-background/50 p-0 text-white"
                                        />
                                        %
                                    </span>
                                    <span className="text-green-500 font-bold font-mono">+ ₹{profit.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm py-1">
                                    <span className="text-muted-foreground">Cost:</span>
                                    <span className="font-medium font-mono">₹{costWithMargin.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground text-xs">GST / Tax (%) :</span>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="number"
                                            value={taxRate || ''}
                                            onChange={(e) => setTaxRate(Number(e.target.value))}
                                            className="w-16 h-8 text-center bg-background/50 text-white"
                                            placeholder="0"
                                        />
                                        <span className="font-mono text-xs w-20 text-right">₹{taxAmount.toLocaleString()}</span>
                                    </div>
                                </div>
                                <div className="h-px bg-white/10 my-2" />
                                <div className="flex justify-between text-2xl font-bold pt-2 text-white">
                                    <span>Grand Total:</span>
                                    <span>₹{grandTotal.toLocaleString()}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="glass-card">
                        <CardHeader className="flex flex-row justify-between items-center border-b border-white/5 pb-4">
                            <CardTitle>Line Items</CardTitle>
                            <div className="flex gap-2">
                                <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" aria-expanded={openCombobox} className="w-[200px] justify-between">
                                            <Plus className="mr-2 h-4 w-4" /> Add Part...
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[300px] p-0">
                                        <Command>
                                            <CommandInput placeholder="Search parts..." />
                                            <CommandList>
                                                <CommandEmpty>No part found.</CommandEmpty>
                                                <CommandGroup>
                                                    {masterInventory.map((item) => (
                                                        <CommandItem
                                                            key={item.name}
                                                            value={item.name}
                                                            onSelect={() => addItemFromInventory(item)}
                                                        >
                                                            <Check
                                                                className={cn(
                                                                    "mr-2 h-4 w-4",
                                                                    items.some(i => i.name === item.name) ? "opacity-100" : "opacity-0"
                                                                )}
                                                            />
                                                            <div className="flex flex-col">
                                                                <span>{item.name}</span>
                                                                <span className="text-xs text-muted-foreground">₹{item.unitPrice}</span>
                                                            </div>
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>

                                <Button variant="secondary" size="sm" onClick={addManualItem}>
                                    Custom Item
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader className="bg-zinc-950/50">
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="w-[40%] pl-6">Item Details</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead className="w-[100px]">Qty</TableHead>
                                        <TableHead className="w-[15%]">Unit Cost</TableHead>
                                        <TableHead>Total</TableHead>
                                        <TableHead></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {items.map((item, idx) => (
                                        <TableRow key={idx} className="hover:bg-white/5">
                                            <TableCell className="pl-6">
                                                <div className="flex flex-col gap-1">
                                                    <Input
                                                        value={item.name}
                                                        onChange={(e) => updateItemDetails(idx, 'name', e.target.value)}
                                                        className="h-8 bg-transparent border-transparent hover:border-white/10 focus:bg-zinc-950/50 text-white"
                                                    />
                                                    {(() => {
                                                        const stockItem = masterInventory.find(inv => inv.name.toLowerCase() === item.name.toLowerCase());
                                                        const currentStock = stockItem?.officeStock ?? 0;
                                                        const isLow = currentStock < item.quantity;
                                                        if (stockItem) {
                                                            return (
                                                                <span className={cn("text-[10px] ml-3 flex items-center gap-1", isLow ? "text-red-400 font-bold" : "text-green-400")}>
                                                                    {isLow ? <AlertTriangle className="w-3 h-3" /> : <Check className="w-3 h-3" />}
                                                                    Office Stock: {currentStock}
                                                                </span>
                                                            )
                                                        }
                                                        return null;
                                                    })()}
                                                </div>
                                            </TableCell>
                                            <TableCell><Badge variant="outline" className="bg-zinc-900">{item.category}</Badge></TableCell>
                                            <TableCell>
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => updateQuantity(idx, Number(e.target.value))}
                                                    className="w-20 h-8 text-center text-white"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <div className="relative group">
                                                    <span className="absolute left-2 top-[3px] text-muted-foreground group-hover:text-white transition-colors">₹</span>
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        value={item.unitPrice}
                                                        onChange={(e) => updateItemDetails(idx, 'unitPrice', Number(e.target.value))}
                                                        className="w-full h-8 pl-6 bg-transparent border-transparent hover:border-white/10 focus:bg-zinc-950/50 text-white"
                                                    />
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-mono font-medium !text-white">₹{item.totalPrice.toLocaleString()}</TableCell>
                                            <TableCell>
                                                <Button variant="ghost" size="icon" onClick={() => removeItem(idx)} className="text-red-500 hover:bg-red-500/10 hover:text-red-600">
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {items.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                                                No items added. Select a template or add parts from inventory.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end gap-4 pb-12">
                        <Button variant="ghost">Save Draft</Button>
                    </div>
                </TabsContent>

                <TabsContent value="preview" className="mt-4">
                    <div className="border border-white/10 rounded-lg overflow-hidden bg-white shadow-2xl mx-auto w-fit">
                        {/* Render standard view for preview, not hidden */}
                        <DeferredPreview
                            clientName={clientName}
                            proposalTitle={proposalTitle}
                            activity={activity}
                            objective={objective}
                            scopeOfWork={scopeOfWork}
                            totalPrice={grandTotal}
                            costWithMargin={costWithMargin}
                            shippingCost={shippingCost}
                            taxRate={taxRate}
                            taxAmount={taxAmount}
                            specsTable={specsTable}
                            showSpecsTable={showSpecsTable}
                            kitIncludes={kitIncludes}
                            kitItems={items}
                            deliveryTimeline={deliveryTimeline}
                            paymentTerms={paymentTerms}
                            bankDetails={bankDetails}
                        />
                    </div>
                </TabsContent>
            </Tabs>

            {/* Custom Item Modal */}
            <Dialog open={isCustomItemModalOpen} onOpenChange={setIsCustomItemModalOpen}>
                <DialogContent className="sm:max-w-[425px] bg-zinc-950 border-zinc-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Add Custom Item</DialogTitle>
                        <DialogDescription>
                            Add a new item to the proposal that isn't in the inventory.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">
                                Name
                            </Label>
                            <Input
                                id="name"
                                value={newItem.name}
                                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                className="col-span-3 bg-zinc-900 border-zinc-800 focus:ring-indigo-500"
                                autoFocus
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="category" className="text-right">
                                Category
                            </Label>
                            <select
                                id="category"
                                value={newItem.category}
                                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                                className="col-span-3 flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="quantity" className="text-right">
                                Quantity
                            </Label>
                            <Input
                                id="quantity"
                                type="number"
                                min="1"
                                value={newItem.quantity}
                                onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })}
                                className="col-span-3 bg-zinc-900 border-zinc-800 focus:ring-indigo-500"
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="price" className="text-right">
                                Unit Price
                            </Label>
                            <Input
                                id="price"
                                type="number"
                                min="0"
                                value={newItem.unitPrice}
                                onChange={(e) => setNewItem({ ...newItem, unitPrice: Number(e.target.value) })}
                                className="col-span-3 bg-zinc-900 border-zinc-800 focus:ring-indigo-500"
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="link" className="text-right">
                                Link
                            </Label>
                            <Input
                                id="link"
                                placeholder="https://..."
                                value={newItem.link}
                                onChange={(e) => setNewItem({ ...newItem, link: e.target.value })}
                                className="col-span-3 bg-zinc-900 border-zinc-800 focus:ring-indigo-500"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCustomItemModalOpen(false)} className="border-zinc-800 hover:bg-zinc-800 hover:text-white">Cancel</Button>
                        <Button type="submit" onClick={handleSaveCustomItem} className="bg-indigo-600 hover:bg-indigo-500 text-white">Add Item</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Hidden Print View (Keep this for reliable actual printing) */}
            <div className="hidden print:block">
                <ProposalPrintView
                    ref={printRef}
                    clientName={clientName}
                    proposalTitle={proposalTitle}
                    activity={activity}
                    objective={objective}
                    scopeOfWork={scopeOfWork}
                    totalPrice={grandTotal}
                    costWithMargin={costWithMargin}
                    shippingCost={shippingCost}
                    taxRate={taxRate}
                    taxAmount={taxAmount}
                    specsTable={specsTable}
                    showSpecsTable={showSpecsTable}
                    kitIncludes={kitIncludes}
                    kitItems={items}
                    deliveryTimeline={deliveryTimeline}
                    paymentTerms={paymentTerms}
                    bankDetails={bankDetails}
                />
            </div>
        </div>
    );
}
// Wrapper for deferred preview updates
function DeferredPreview(props: any) {
    const deferredProps = useDeferredValue(props);
    return <ProposalPrintView {...deferredProps} />;
}
