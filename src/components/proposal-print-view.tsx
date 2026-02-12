import React from 'react';
import { EstimateItem } from '@/types';

interface ProposalPrintViewProps {
    clientName?: string;
    proposalTitle?: string;
    proposalDescription?: string;
    totalPrice?: number;
    specsTable?: string[][];
    showSpecsTable?: boolean;
    overview?: string;
    kitIncludes?: string;
    exclusions?: string;
    deliveryTimeline?: string;
    paymentTerms?: string;
    bankDetails?: string;
    activity?: string;
    objective?: string;
    scopeOfWork?: string;
    kitItems?: EstimateItem[];

    // Pricing
    productName?: string;
    productCost?: number;
    taxRate?: number;
    shippingCost?: number;
    costWithMargin?: number;
    taxAmount?: number;
}

export const ProposalPrintView = React.forwardRef<HTMLDivElement, ProposalPrintViewProps>((props, ref) => {
    const {
        clientName, proposalTitle, totalPrice,
        activity, objective, scopeOfWork,
        deliveryTimeline, paymentTerms,
        specsTable, showSpecsTable = true, kitItems = [],
        productName, productCost, taxRate, shippingCost, costWithMargin, taxAmount
    } = props;

    const date = new Date().toLocaleDateString('en-GB', {
        day: 'numeric', month: 'long', year: 'numeric'
    });

    return (
        <>
            <style dangerouslySetInnerHTML={{
                __html: `
                /* Screen preview - show A4 pages */
                @media screen {
                    .proposal-container {
                        max-width: 210mm;
                        margin: 0 auto;
                        background: white;
                        box-shadow: 0 0 10px rgba(0,0,0,0.1);
                    }
                    
                    .print-content {
                        min-height: auto;
                    }
                    
                    /* Visual page break indicator for preview */
                    .page-break-preview {
                        height: 2px;
                        background: linear-gradient(to right, transparent, #e5e7eb 20%, #e5e7eb 80%, transparent);
                        margin: 20px 0;
                        position: relative;
                    }
                    
                    .page-break-preview::after {
                        content: "Page Break";
                        position: absolute;
                        top: -10px;
                        left: 50%;
                        transform: translateX(-50%);
                        background: white;
                        padding: 0 10px;
                        font-size: 10px;
                        color: #9ca3af;
                    }
                }
                
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 0;
                    }
                    
                    /* Remove browser print headers/footers */
                    html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    
                    /* Page counter */
                    body {
                        counter-reset: page;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    
                    .proposal-container {
                        box-shadow: none !important;
                        width: 210mm !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    
                    /* Header on every page */
                    .print-header {
                        position: fixed;
                        top: 0;
                        left: 0;
                        right: 0;
                        width: 210mm;
                        height: 30mm;
                        display: block !important;
                        z-index: 1000;
                        background: white;
                        border: none;
                        padding: 0;
                        margin: 0;
                    }
                    
                    .print-header img {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        object-position: top;
                    }
                    
                    /* Footer with page numbers */
                    .print-footer {
                        position: fixed;
                        bottom: 0;
                        left: 0;
                        right: 0;
                        width: 210mm;
                        height: 15mm;
                        display: flex !important;
                        align-items: center;
                        justify-content: space-between;
                        padding: 0 20mm;
                        font-size: 8pt;
                        color: #666;
                        background: white;
                        z-index: 9999;
                        border: none;
                    }
                    
                    .page-number-display::before {
                        counter-increment: page;
                        content: "Page " counter(page);
                    }
                    
                    .print-content {
                        margin-top: 40mm !important;
                        margin-bottom: 20mm !important;
                        padding: 0 20mm !important;
                    }
                    
                    /* Page break controls */
                    .page-break {
                        page-break-before: always;
                        break-before: always;
                    }
                    
                    .page-break-preview {
                        display: none !important;
                    }
                    
                    .avoid-break {
                        page-break-inside: avoid;
                        break-inside: avoid;
                    }
                    
                    .section-block {
                        page-break-inside: avoid;
                        orphans: 3;
                        widows: 3;
                    }
                    
                    h1, h2, h3, h4, h5, h6 {
                        page-break-after: avoid;
                    }
                    
                    .commercials-box {
                        margin-top: 10mm;
                    }
                    
                    /* Hide screen-only elements */
                    .no-print {
                        display: none;
                    }

                    table {
                        border-collapse: collapse;
                        width: 100%;
                        margin: 1rem 0;
                        font-family: var(--font-noto);
                    }
                    th, td {
                        border: 1px solid #ddd;
                        padding: 10px;
                        text-align: left;
                        color: #000 !important;
                    }
                    th {
                        background-color: #f5f5f5;
                        font-weight: bold;
                    }
                }
                `
            }} />

            <div ref={ref} className="proposal-container bg-white font-noto">
                {/* Print Header - Fixed at top of every page during print */}
                <div className="print-header hidden print:block">
                    <img src="/Header.png" alt="Header" />
                </div>

                {/* Main Content */}
                <div className="print-content">
                    {/* Title Section */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-black mb-2">{proposalTitle || 'Proposal'}</h1>
                        <div className="text-lg text-black">
                            <strong>Client:</strong> {clientName || 'Valued Client'}
                        </div>
                        <div className="text-sm text-gray-600">
                            <strong>Date:</strong> {date}
                        </div>
                    </div>

                    {/* Activity */}
                    {activity && (
                        <div className="mb-6 section-block">
                            <div className="font-bold text-black mb-2">Activity:</div>
                            <div className="text-black whitespace-pre-wrap">{activity}</div>
                        </div>
                    )}

                    {/* Objective */}
                    {objective && (
                        <div className="mb-6 section-block">
                            <div className="font-bold text-black mb-2">Objective:</div>
                            <div className="text-black whitespace-pre-wrap">{objective}</div>
                        </div>
                    )}

                    {/* Scope of Work */}
                    {scopeOfWork && (
                        <div className="mb-6 section-block">
                            <div className="font-bold text-black mb-2">Scope of Work:</div>
                            <div className="text-black whitespace-pre-wrap">{scopeOfWork}</div>
                        </div>
                    )}

                    {/* Specifications Table */}
                    {showSpecsTable && specsTable && specsTable.length > 0 && (
                        <div className="mb-6 section-block">
                            <div className="font-bold text-black mb-2">Specifications:</div>
                            <table>
                                <thead>
                                    <tr>
                                        {specsTable[0].map((header, idx) => (
                                            <th key={idx}>{header}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {specsTable.slice(1).map((row, rIdx) => (
                                        <tr key={rIdx}>
                                            {row.map((cell, cIdx) => (
                                                <td key={cIdx}>{cell}</td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Page break indicator for preview only */}
                    <div className="page-break-preview print:hidden"></div>

                    {/* Kit Includes */}
                    {kitItems && kitItems.length > 0 && (
                        <div className="mb-6 section-block">
                            <div className="font-bold text-black mb-2">Kit Includes:</div>
                            <ul className="list-none space-y-1">
                                {kitItems.map((item, idx) => (
                                    <li key={idx} className="flex justify-between items-center py-1 border-b border-gray-200">
                                        <span className="text-gray-700">{item.name}</span>
                                        <span className="text-gray-600">Qty: {item.quantity}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Commercials */}
                    <div className="mb-6 section-block commercials-box">
                        <div className="font-bold text-black mb-4 text-xl">Commercial Proposal:</div>
                        <div className="border-2 border-black p-6 rounded">
                            <div className="flex justify-between items-center mb-4">
                                <span className="font-bold text-black">Product:</span>
                                <span className="text-black">{productName || proposalTitle}</span>
                            </div>
                            {costWithMargin !== undefined && (
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-black">Cost with Margin:</span>
                                    <span className="text-black">₹{costWithMargin.toLocaleString()}</span>
                                </div>
                            )}
                            {shippingCost !== undefined && shippingCost > 0 && (
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-black">Shipping:</span>
                                    <span className="text-black">₹{shippingCost.toLocaleString()}</span>
                                </div>
                            )}
                            {taxRate !== undefined && taxAmount !== undefined && (
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-black">Tax ({taxRate}%):</span>
                                    <span className="text-black">₹{taxAmount.toLocaleString()}</span>
                                </div>
                            )}
                            <div className="border-t-2 border-black mt-4 pt-4">
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-black text-xl">Grand Total:</span>
                                    <span className="font-bold text-black text-2xl">₹{totalPrice?.toLocaleString() || '0'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Delivery Timeline */}
                    {deliveryTimeline && (
                        <div className="mb-6 section-block">
                            <div className="font-bold text-black mb-2">Delivery Timeline:</div>
                            <div className="text-black whitespace-pre-wrap">{deliveryTimeline}</div>
                        </div>
                    )}

                    {/* Payment Terms */}
                    {paymentTerms && (
                        <div className="mb-6 section-block">
                            <div className="font-bold text-black mb-2">Payment Terms:</div>
                            <div className="text-black whitespace-pre-wrap">{paymentTerms}</div>
                        </div>
                    )}

                    {/* Bank Details */}
                    <div className="mb-6 section-block">
                        <div className="font-bold text-black mb-2">Bank Details:</div>
                        <div className="flex justify-center">
                            <img src="/bank-details.png" alt="Bank Details" className="w-[600px] max-w-full" />
                        </div>
                    </div>
                </div>

                {/* Print Footer - Fixed at bottom of every page during print */}
                <div className="print-footer hidden print:flex">
                    <div className="text-gray-400 page-number-display"></div>
                    <div className="text-gray-400">indronovationlabs.com</div>
                </div>
            </div>

        </>
    );
});

ProposalPrintView.displayName = 'ProposalPrintView';
