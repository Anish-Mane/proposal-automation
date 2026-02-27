'use client';

import { useState, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ShoppingCart, Hammer, History, Plus, Calendar, User, Hash, Box, ArrowLeft, CheckCircle2, Paperclip, ExternalLink, Receipt } from 'lucide-react';
import { addPurchase, addConsumption } from '@/app/projects/actions';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/toast-simple';
import { SubmitButton } from '@/components/ui/submit-button';

interface ProjectDashboardProps {
    projectName: string;
    initialData: {
        purchases: any[];
        consumptions: any[];
        requirements: { name: string; expectedQty: number }[];
    };
    isCompleted?: boolean;
}

export default function ProjectDashboard({ projectName, initialData, isCompleted = false }: ProjectDashboardProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    // Refs for forms to reset them
    const purchaseFormRef = useRef<HTMLFormElement>(null);
    const consumptionFormRef = useRef<HTMLFormElement>(null);

    // Formatter for currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // Calculate totals for summary - Memoized for performance
    const { totalPurchased, totalConsumed, currentInventory, stockMatrix } = useMemo(() => {
        const totalPurchased = initialData.purchases.reduce((sum, p) => sum + p.qty, 0);
        const totalConsumed = initialData.consumptions.reduce((sum, c) => sum + c.qty, 0);
        const currentInventory = totalPurchased - totalConsumed;

        const components = new Set([
            ...initialData.purchases.map(p => p.component),
            ...initialData.consumptions.map(c => c.component),
            ...initialData.requirements.map(r => r.name)
        ]);

        const stockMatrix = Array.from(components).map(name => {
            const purchased = initialData.purchases.filter(p => p.component === name).reduce((sum, p) => sum + p.qty, 0);
            const consumed = initialData.consumptions.filter(c => c.component === name).reduce((sum, c) => sum + c.qty, 0);
            const required = initialData.requirements.find(r => r.name === name)?.expectedQty || 0;
            return { name, purchased, consumed, current: purchased - consumed, required };
        }).sort((a, b) => b.current - a.current);

        return { totalPurchased, totalConsumed, currentInventory, stockMatrix };
    }, [initialData]);

    const [selectedPurchaseItem, setSelectedPurchaseItem] = useState('');
    const [selectedConsumptionItem, setSelectedConsumptionItem] = useState('');

    // Auto-fill states
    const [purchaseQty, setPurchaseQty] = useState<number>(1);

    // Invoice file state
    const [invoiceFileName, setInvoiceFileName] = useState<string>('');

    // Cost preview
    const [unitPriceInput, setUnitPriceInput] = useState<number>(0);
    const [shippingInput, setShippingInput] = useState<number>(0);
    const [gstInput, setGstInput] = useState<number>(0);

    const subtotal = unitPriceInput * purchaseQty;
    const grandTotal = subtotal + shippingInput + gstInput;

    const handlePurchaseItemChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        setSelectedPurchaseItem(val);

        // Auto-fill quantity if matches a requirement
        const req = initialData.requirements.find(r => r.name === val);
        if (req) {
            // Check how many already purchased
            const purchased = initialData.purchases.filter(p => p.component === val).reduce((sum, p) => sum + p.qty, 0);
            const remaining = Math.max(1, req.expectedQty - purchased);
            setPurchaseQty(remaining);
        } else {
            setPurchaseQty(1);
        }
    };

    const handleFormAction = async (action: any, formData: FormData, formRef: React.RefObject<HTMLFormElement | null>) => {
        if (isSubmitting) return; // double-check
        setIsSubmitting(true);
        try {
            // Handle custom item override
            const customPurchase = formData.get('customComponent');
            const customConsumption = formData.get('customComponentConsumption');

            if (customPurchase && selectedPurchaseItem === 'other') {
                formData.set('component', customPurchase as string);
            }
            if (customConsumption && selectedConsumptionItem === 'other') {
                formData.set('component', customConsumption as string);
            }

            const result = await action(projectName, formData);

            // Handle both old boolean return (addConsumption) and new object return (addPurchase)
            const success = typeof result === 'object' ? result?.success : result;
            const invoiceLink: string = typeof result === 'object' ? result?.invoiceLink || '' : '';
            const invoiceError: string = typeof result === 'object' ? result?.invoiceError || '' : '';

            if (success) {
                const actionType = action === addPurchase ? 'Purchase' : 'Consumption';

                if (invoiceLink) {
                    toast(`${actionType} logged! Invoice saved to Drive.`, 'success');
                } else if (invoiceError) {
                    // Purchase saved, but invoice upload failed — show a warning
                    toast(`Purchase logged, but invoice upload failed: ${invoiceError}`, 'error');
                } else {
                    toast(`${actionType} logged successfully!`, 'success');
                }

                // Reset selects and form
                setSelectedPurchaseItem('');
                setSelectedConsumptionItem('');
                setPurchaseQty(1);
                setInvoiceFileName('');
                setUnitPriceInput(0);
                setShippingInput(0);
                setGstInput(0);
                formRef.current?.reset();
            } else {
                toast('Failed to log action. Please try again.', 'error');
            }
        } catch (error) {
            toast('Failed to log action. Please try again.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-8 md:p-12 space-y-12 min-h-screen">
            <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center">
                    <Link href="/projects" className="text-xs font-bold uppercase tracking-widest text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 w-fit group">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Back to Projects
                    </Link>
                    <img
                        src="/logo-v2.png"
                        alt="Indronovation"
                        className="h-8 w-auto object-contain opacity-80"
                    />
                </div>
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl font-display font-bold tracking-tight text-white flex items-center gap-3">
                                {projectName}
                            </h1>
                            {isCompleted && (
                                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/50 uppercase tracking-widest px-3 py-1">
                                    <CheckCircle2 className="w-4 h-4 mr-1.5" /> Completed
                                </Badge>
                            )}
                        </div>
                        <p className="text-muted-foreground text-lg">
                            Tracking logs and real-time project inventory for <span className="text-indigo-400 font-semibold">{projectName}</span>.
                        </p>
                    </div>
                </div>
            </div>

            {/* Summary Grid */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="glass-card hover:bg-zinc-800/60 transition-colors group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Total Received</CardTitle>
                        <div className="h-8 w-8 bg-emerald-500/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <ShoppingCart className="h-4 w-4 text-emerald-400" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="text-3xl font-display font-bold text-white mb-1 group-hover:text-emerald-400 transition-colors">{totalPurchased}</div>
                        <p className="text-xs text-muted-foreground">Units logged in purchase history</p>
                    </CardContent>
                </Card>
                <Card className="glass-card hover:bg-zinc-800/60 transition-colors group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Total Consumed</CardTitle>
                        <div className="h-8 w-8 bg-orange-500/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Hammer className="h-4 w-4 text-orange-400" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="text-3xl font-display font-bold text-white mb-1 group-hover:text-orange-400 transition-colors">{totalConsumed}</div>
                        <p className="text-xs text-muted-foreground">Units utilized by engineering team</p>
                    </CardContent>
                </Card>
                <Card className="glass-card hover:bg-zinc-800/60 transition-colors group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">On-Site Stock</CardTitle>
                        <div className="h-8 w-8 bg-indigo-500/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Box className="h-4 w-4 text-indigo-400" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <div className="text-4xl font-display font-bold text-indigo-400 mb-1">{currentInventory}</div>
                        <p className="text-xs text-muted-foreground">Current project balance</p>
                    </CardContent>
                </Card>
            </div>

            <div className={cn("grid gap-12", isCompleted ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-3")}>
                {/* Tables / History */}
                <div className={cn("space-y-8", isCompleted ? "w-full" : "lg:col-span-2")}>
                    <Tabs defaultValue="stock" className="w-full">
                        <TabsList className="bg-zinc-950/50 border border-zinc-800 p-1 h-auto rounded-xl">
                            <TabsTrigger value="stock" className="gap-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-widest">Inventory</TabsTrigger>
                            <TabsTrigger value="purchases" className="gap-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-widest">Purchases</TabsTrigger>
                            <TabsTrigger value="consumption" className="gap-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-widest">Consumption</TabsTrigger>
                        </TabsList>

                        <TabsContent value="stock" className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <Card className="glass-card overflow-hidden">
                                <CardHeader className="border-b border-zinc-800/50 bg-zinc-900/20 py-6">
                                    <CardTitle className="text-xl font-display font-semibold text-white">Project Stock Matrix</CardTitle>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <Table>
                                        <TableHeader className="bg-zinc-900/40">
                                            <TableRow className="hover:bg-transparent border-zinc-800">
                                                <TableHead className="font-display font-bold uppercase text-[10px] tracking-widest pl-8">Component</TableHead>
                                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">BOM</TableHead>
                                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">Bought</TableHead>
                                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">Used</TableHead>
                                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest pr-8">Balance</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {stockMatrix.map((item, i) => (
                                                <TableRow key={i} className="border-zinc-800/50 hover:bg-white/5 transition-colors">
                                                    <TableCell className="font-medium text-zinc-100 pl-8">{item.name}</TableCell>
                                                    <TableCell className="text-right font-mono text-zinc-500">{item.required}</TableCell>
                                                    <TableCell className="text-right font-mono text-emerald-400">{item.purchased}</TableCell>
                                                    <TableCell className="text-right font-mono text-orange-400">{item.consumed}</TableCell>
                                                    <TableCell className="text-right pr-8">
                                                        <Badge variant={item.current >= item.required ? "default" : "outline"} className={cn(
                                                            "font-mono text-sm px-3",
                                                            item.current >= item.required
                                                                ? "bg-indigo-500/20 text-indigo-400 border-indigo-500/30"
                                                                : "bg-zinc-900/50 text-zinc-500 border-zinc-800"
                                                        )}>
                                                            {item.current}
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="purchases" className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <Card className="glass-card overflow-hidden">
                                <CardHeader className="border-b border-zinc-800/50 bg-zinc-900/20 py-6">
                                    <CardTitle className="text-xl font-display font-semibold text-white">Purchase Analytics</CardTitle>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <Table>
                                        <TableHeader className="bg-zinc-900/40">
                                            <TableRow className="hover:bg-transparent border-zinc-800">
                                                <TableHead className="font-display font-bold uppercase text-[10px] tracking-widest pl-8">Date</TableHead>
                                                <TableHead className="font-display font-bold uppercase text-[10px] tracking-widest">Component</TableHead>
                                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">Qty</TableHead>
                                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">Unit Price</TableHead>
                                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">Shipping</TableHead>
                                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">GST</TableHead>
                                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">Total</TableHead>
                                                <TableHead className="font-display font-bold uppercase text-[10px] tracking-widest pr-8 text-right">Invoice</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {initialData.purchases.length === 0 ? (
                                                <TableRow><TableCell colSpan={8} className="text-center py-24 text-muted-foreground italic">No purchase records logged yet.</TableCell></TableRow>
                                            ) : (
                                                initialData.purchases.map((p, i) => (
                                                    <TableRow key={i} className="border-zinc-800/50 hover:bg-white/5 transition-colors">
                                                        <TableCell className="text-zinc-500 text-xs font-mono pl-8">{p.date}</TableCell>
                                                        <TableCell className="font-medium text-zinc-100">{p.component}</TableCell>
                                                        <TableCell className="text-right font-mono text-indigo-400">{p.qty}</TableCell>
                                                        <TableCell className="text-right text-zinc-400 font-mono text-sm">{formatCurrency(p.unitPrice)}</TableCell>
                                                        <TableCell className="text-right text-zinc-400 font-mono text-sm">{p.shippingCost ? formatCurrency(p.shippingCost) : <span className="text-zinc-700">—</span>}</TableCell>
                                                        <TableCell className="text-right text-zinc-400 font-mono text-sm">{p.gstAmt ? formatCurrency(p.gstAmt) : <span className="text-zinc-700">—</span>}</TableCell>
                                                        <TableCell className="text-right font-mono text-emerald-400 font-semibold text-sm">
                                                            {formatCurrency((p.unitPrice * p.qty) + (p.shippingCost || 0) + (p.gstAmt || 0))}
                                                        </TableCell>
                                                        <TableCell className="text-right pr-8">
                                                            <div className="flex flex-col items-end gap-1">
                                                                {p.invoiceLink ? (
                                                                    <a
                                                                        href={p.invoiceLink}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 transition-colors text-xs font-medium"
                                                                        title="View Invoice File"
                                                                    >
                                                                        <Paperclip className="w-3 h-3" />
                                                                        <span className="font-mono">{p.invoiceNo || 'View'}</span>
                                                                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                                                                    </a>
                                                                ) : (
                                                                    <span className="text-zinc-500 font-mono text-[10px]">{p.invoiceNo || '—'}</span>
                                                                )}
                                                                <span className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold">Ref By {p.receivedBy}</span>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="consumption" className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <Card className="glass-card overflow-hidden">
                                <CardHeader className="border-b border-zinc-800/50 bg-zinc-900/20 py-6">
                                    <CardTitle className="text-xl font-display font-semibold text-white">Consumption Logs</CardTitle>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <Table>
                                        <TableHeader className="bg-zinc-900/40">
                                            <TableRow className="hover:bg-transparent border-zinc-800">
                                                <TableHead className="font-display font-bold uppercase text-[10px] tracking-widest pl-8">Date</TableHead>
                                                <TableHead className="font-display font-bold uppercase text-[10px] tracking-widest">Component</TableHead>
                                                <TableHead className="text-right font-display font-bold uppercase text-[10px] tracking-widest">Qty</TableHead>
                                                <TableHead className="font-display font-bold uppercase text-[10px] tracking-widest pr-8 text-right">Engineer</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {initialData.consumptions.length === 0 ? (
                                                <TableRow><TableCell colSpan={4} className="text-center py-24 text-muted-foreground italic">No consumption records logged yet.</TableCell></TableRow>
                                            ) : (
                                                initialData.consumptions.map((c, i) => (
                                                    <TableRow key={i} className="border-zinc-800/50 hover:bg-white/5 transition-colors">
                                                        <TableCell className="text-zinc-500 text-xs font-mono pl-8">{c.date}</TableCell>
                                                        <TableCell className="font-medium text-zinc-100">{c.component}</TableCell>
                                                        <TableCell className="text-right font-mono text-orange-400">{c.qty}</TableCell>
                                                        <TableCell className="text-right pr-8 font-display text-zinc-400">{c.engineer}</TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Forms Side - Hidden if Completed */}
                {!isCompleted && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <Card className="glass-card border-emerald-500/20 shadow-emerald-500/5 overflow-hidden">
                            <CardHeader className="bg-emerald-500/5 py-4">
                                <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-widest font-bold text-emerald-400">
                                    <Plus className="w-4 h-4" />
                                    Log Purchase
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <form ref={purchaseFormRef} encType="multipart/form-data" action={(fd) => handleFormAction(addPurchase, fd, purchaseFormRef)} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Date</Label>
                                        <Input name="date" type="date" className="bg-zinc-950/50 border-zinc-800 focus:border-emerald-500/50" defaultValue={new Date().toISOString().split('T')[0]} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Component</Label>
                                        <select
                                            name="component"
                                            required
                                            value={selectedPurchaseItem}
                                            onChange={handlePurchaseItemChange}
                                            className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500/50 appearance-none flex-1"
                                        >
                                            <option value="">Select Component</option>
                                            {initialData.requirements.map((req, i) => (
                                                <option key={i} value={req.name}>{req.name} ({req.expectedQty} exp)</option>
                                            ))}
                                            <optgroup label="Custom / Other">
                                                <option value="other">--- Custom Item (Type below) ---</option>
                                            </optgroup>
                                        </select>
                                    </div>

                                    {selectedPurchaseItem === 'other' && (
                                        <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1">
                                            <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Custom Component Name</Label>
                                            <Input name="customComponent" placeholder="Type name exactly as in Inventory" required className="bg-zinc-950/50 border-indigo-500/30" />
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Quantity</Label>
                                            <Input
                                                name="qty"
                                                type="number"
                                                value={purchaseQty}
                                                onChange={(e) => setPurchaseQty(Number(e.target.value))}
                                                min="1"
                                                required
                                                className="bg-zinc-950/50 border-zinc-800"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Unit Price (₹)</Label>
                                            <Input
                                                name="unitPrice"
                                                type="number"
                                                placeholder="Cost per unit"
                                                value={unitPriceInput || ''}
                                                onChange={(e) => setUnitPriceInput(Number(e.target.value))}
                                                className="bg-zinc-950/50 border-zinc-800"
                                            />
                                        </div>
                                    </div>

                                    {/* Shipping & GST */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Shipping Cost (₹)</Label>
                                            <Input
                                                name="shippingCost"
                                                type="number"
                                                placeholder="0"
                                                value={shippingInput || ''}
                                                onChange={(e) => setShippingInput(Number(e.target.value))}
                                                className="bg-zinc-950/50 border-zinc-800"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">GST Amount (₹)</Label>
                                            <Input
                                                name="gstAmt"
                                                type="number"
                                                placeholder="0"
                                                value={gstInput || ''}
                                                onChange={(e) => setGstInput(Number(e.target.value))}
                                                className="bg-zinc-950/50 border-zinc-800"
                                            />
                                        </div>
                                    </div>

                                    {/* Cost Preview */}
                                    {(subtotal > 0 || shippingInput > 0 || gstInput > 0) && (
                                        <div className="rounded-lg bg-zinc-900/50 border border-zinc-800/60 p-3 space-y-1.5 animate-in fade-in">
                                            <p className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-2">Cost Breakdown</p>
                                            <div className="flex justify-between text-xs text-zinc-400">
                                                <span>Subtotal ({purchaseQty} × {formatCurrency(unitPriceInput)})</span>
                                                <span className="font-mono">{formatCurrency(subtotal)}</span>
                                            </div>
                                            {shippingInput > 0 && (
                                                <div className="flex justify-between text-xs text-zinc-400">
                                                    <span>Shipping</span>
                                                    <span className="font-mono">+ {formatCurrency(shippingInput)}</span>
                                                </div>
                                            )}
                                            {gstInput > 0 && (
                                                <div className="flex justify-between text-xs text-zinc-400">
                                                    <span>GST</span>
                                                    <span className="font-mono">+ {formatCurrency(gstInput)}</span>
                                                </div>
                                            )}
                                            <div className="border-t border-zinc-800 pt-1.5 flex justify-between text-sm font-bold">
                                                <span className="text-white">Total</span>
                                                <span className="font-mono text-emerald-400">{formatCurrency(grandTotal)}</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Invoice #</Label>
                                            <Input name="invoiceNo" placeholder="INV-001" className="bg-zinc-950/50 border-zinc-800" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Received By</Label>
                                            <Input name="receivedBy" placeholder="Name" required className="bg-zinc-950/50 border-zinc-800" />
                                        </div>
                                    </div>

                                    {/* Invoice / Bill File Upload */}
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Invoice / Bill (Upload)</Label>
                                        <label className="flex items-center gap-3 w-full cursor-pointer rounded-lg border border-dashed border-zinc-700 hover:border-emerald-500/50 bg-zinc-950/50 px-4 py-3 transition-colors">
                                            <Paperclip className="w-4 h-4 text-zinc-500 shrink-0" />
                                            <span className="text-sm text-zinc-500 truncate flex-1">
                                                {invoiceFileName || 'Click to attach PDF or image…'}
                                            </span>
                                            <input
                                                name="invoiceFile"
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png,.webp"
                                                className="sr-only"
                                                onChange={(e) => setInvoiceFileName(e.target.files?.[0]?.name || '')}
                                            />
                                        </label>
                                        <p className="text-[10px] text-zinc-600 pl-1">Supported: PDF, JPG, PNG (uploaded to Google Drive)</p>
                                    </div>

                                    <SubmitButton
                                        text="Log Purchase"
                                        className="w-full bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-500/10 font-display font-bold uppercase tracking-widest text-xs py-5"
                                    />
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="glass-card border-orange-500/20 shadow-orange-500/5 overflow-hidden">
                            <CardHeader className="bg-orange-500/5 py-4">
                                <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-widest font-bold text-orange-400">
                                    <Hammer className="w-4 h-4" />
                                    Log Consumption
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <form ref={consumptionFormRef} action={(fd) => handleFormAction(addConsumption, fd, consumptionFormRef)} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Date</Label>
                                        <Input name="date" type="date" className="bg-zinc-950/50 border-zinc-800 focus:border-orange-500/50" defaultValue={new Date().toISOString().split('T')[0]} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Component</Label>
                                        <select
                                            name="component"
                                            required
                                            value={selectedConsumptionItem}
                                            onChange={(e) => setSelectedConsumptionItem(e.target.value)}
                                            className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-orange-500/50 appearance-none flex-1"
                                        >
                                            <option value="">Select Component</option>
                                            {stockMatrix.filter(item => item.current > 0).map((item, i) => (
                                                <option key={i} value={item.name}>{item.name} (Available: {item.current})</option>
                                            ))}
                                            <optgroup label="Custom / Other">
                                                <option value="other">--- Custom Item (Type below) ---</option>
                                            </optgroup>
                                        </select>
                                    </div>

                                    {selectedConsumptionItem === 'other' && (
                                        <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1">
                                            <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Custom Component Name</Label>
                                            <Input name="customComponentConsumption" placeholder="Type name exactly as in Inventory" required className="bg-zinc-950/50 border-orange-500/30" />
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Qty Consumed</Label>
                                            <Input
                                                name="qty"
                                                type="number"
                                                defaultValue="1"
                                                min="1"
                                                max={(() => {
                                                    if (selectedConsumptionItem === 'other') return undefined;
                                                    const item = stockMatrix.find(i => i.name === selectedConsumptionItem);
                                                    return item ? item.current : undefined;
                                                })()}
                                                required
                                                className="bg-zinc-950/50 border-zinc-800"
                                            />
                                            {selectedConsumptionItem !== 'other' && selectedConsumptionItem && (
                                                <p className="text-[10px] text-zinc-500 text-right pr-1">
                                                    Max: {stockMatrix.find(i => i.name === selectedConsumptionItem)?.current || 0}
                                                </p>
                                            )}
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 pl-1">Engineer</Label>
                                            <Input name="engineer" placeholder="Name" required className="bg-zinc-950/50 border-zinc-800" />
                                        </div>
                                    </div>
                                    <SubmitButton
                                        text="Log Consumption"
                                        className="w-full bg-orange-600 hover:bg-orange-500 shadow-lg shadow-orange-500/10 font-display font-bold uppercase tracking-widest text-xs py-5"
                                    />
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </div>
    );
}
