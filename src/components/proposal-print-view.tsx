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

export const ProposalPrintViewComponent = React.forwardRef<HTMLDivElement, ProposalPrintViewProps>((props, ref) => {
    const {
        clientName, proposalTitle, totalPrice,
        activity, objective, scopeOfWork,
        deliveryTimeline, paymentTerms,
        // ... (rest of props)
        // Removed kitItems from interface as it's no longer used
    }

    export const ProposalPrintViewComponent = React.forwardRef<HTMLDivElement, ProposalPrintViewProps>((props, ref) => {
        const {
            clientName, proposalTitle, totalPrice,
            activity, objective, scopeOfWork,
            deliveryTimeline, paymentTerms,
            specsTable, showSpecsTable = true,
            productName, productCost, taxRate, shippingCost, costWithMargin, taxAmount,
            kitIncludes // Keep this, it is the text area content
        } = props;

        const date = new Date().toLocaleDateString('en-GB', {
            day: 'numeric', month: 'long', year: 'numeric'
        });

        return (
            <>
                <style dangerouslySetInnerHTML={{
                    __html: `
                @import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&display=swap');
                
                /* Screen preview - show A4 pages */
                @media screen {
                    .proposal-container {
                        max-width: 210mm;
                        margin: 20px auto;
                        background: white;
                        box-shadow: 0 0 10px rgba(0,0,0,0.1);
                        font-family: 'Noto Sans', sans-serif;
                    }
                    
                    .print-content {
                        min-height: auto;
                    }
                    
                    /* Visual page break indicator for preview */
                    .page-break-preview {
                        height: 2px;
                        background: linear-gradient(to right, transparent, #3b82f6 20%, #3b82f6 80%, transparent);
                        margin: 30px 0;
                        position: relative;
                    }
                    
                    .page-break-preview::after {
                        content: "━━━━━ Page Break ━━━━━";
                        position: absolute;
                        top: -10px;
                        left: 50%;
                        transform: translateX(-50%);
                        background: white;
                        padding: 0 15px;
                        font-size: 11px;
                        color: #3b82f6;
                        font-weight: 600;
                    }
                }
                
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 0;
                    }
                    
                    html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                        font-family: 'Noto Sans', sans-serif;
                    }
                    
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
                        height: 40mm;
                        display: block !important;
                        z-index: 1000;
                        background: white;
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
                        justify-content: center;
                        font-size: 10pt;
                        color: #666;
                        background: white;
                        z-index: 9999;
                        font-family: 'Noto Sans', sans-serif;
                    }
                    
                    .page-number::before {
                        counter-increment: page;
                        content: "Page " counter(page) " of " counter(pages);
                    }
                    
                    .print-content {
                        margin-top: 45mm !important;
                        margin-bottom: 20mm !important;
                        padding: 0 20mm !important;
                    }
                    
                    .page-break-preview {
                        display: none !important;
                    }
                    
                    .section-block {
                        page-break-inside: avoid;
                    }
                    
                    table {
                        border-collapse: collapse;
                        width: 100%;
                        page-break-inside: auto;
                    }
                    
                    tr {
                        page-break-inside: avoid;
                        page-break-after: auto;
                    }
                    
                    thead {
                        display: table-header-group;
                    }
                }
                `
                }} />

                <div ref={ref} className="proposal-container bg-white">
                    {/* Print Header - Fixed at top of every page */}
                    <div className="print-header">
                        <img src="/Header.png" alt="Header" />
                    </div>

                    {/* Main Content */}
                    <div className="print-content" style={{ fontFamily: "'Noto Sans', sans-serif" }}>
                        {/* Proposal Title - Center aligned, bold, black, size 16 */}
                        <div className="text-center mb-6">
                            <h1 style={{
                                fontSize: '16pt',
                                fontWeight: 'bold',
                                color: '#000',
                                fontFamily: "'Noto Sans', sans-serif",
                                margin: 0
                            }}>
                                {proposalTitle || 'Proposal Title'}
                            </h1>
                        </div>

                        {/* Client and Date Row */}
                        <div className="flex justify-between mb-6">
                            <div>
                                <span style={{ fontWeight: 'bold', color: '#000' }}>Client: </span>
                                <span style={{ color: '#666', fontSize: '10pt' }}>{clientName || 'Client Name'}</span>
                            </div>
                            <div>
                                <span style={{ fontWeight: 'bold', color: '#000' }}>Date: </span>
                                <span style={{ color: '#666', fontSize: '10pt' }}>{date}</span>
                            </div>
                        </div>

                        {/* Activity */}
                        <div className="mb-6 section-block">
                            <div style={{ fontWeight: 'bold', color: '#000', marginBottom: '8px' }}>Activity:</div>
                            <div style={{ color: '#333', fontSize: '10pt' }}>{activity || 'N/A'}</div>
                        </div>

                        {/* Objective */}
                        <div className="mb-6 section-block">
                            <div style={{ fontWeight: 'bold', color: '#000', marginBottom: '8px' }}>Objective:</div>
                            <div style={{ color: '#333', fontSize: '10pt', whiteSpace: 'pre-wrap' }}>
                                {objective || 'N/A'}
                            </div>
                        </div>

                        {/* Scope of Work */}
                        <div className="mb-6 section-block">
                            <div style={{ fontWeight: 'bold', color: '#000', marginBottom: '8px' }}>Scope of Work:</div>
                            <div style={{ color: '#333', fontSize: '10pt', whiteSpace: 'pre-wrap' }}>
                                {scopeOfWork || 'N/A'}
                            </div>
                        </div>

                        {/* Specifications Table */}
                        {showSpecsTable && specsTable && specsTable.length > 0 && (
                            <div className="mb-6 section-block">
                                <div style={{ fontWeight: 'bold', color: '#000', marginBottom: '8px' }}>Specifications:</div>
                                <table style={{
                                    width: '100%',
                                    borderCollapse: 'collapse',
                                    border: '1px solid #000'
                                }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f0f0f0' }}>
                                            {specsTable[0].map((header, idx) => (
                                                <th key={idx} style={{
                                                    border: '1px solid #000',
                                                    padding: '10px',
                                                    fontWeight: 'bold',
                                                    color: '#000',
                                                    textAlign: 'left'
                                                }}>
                                                    {header}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {specsTable.slice(1).map((row, rIdx) => (
                                            <tr key={rIdx}>
                                                {row.map((cell, cIdx) => (
                                                    <td key={cIdx} style={{
                                                        border: '1px solid #000',
                                                        padding: '10px',
                                                        color: '#333'
                                                    }}>
                                                        {cell}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Page break indicator for preview */}
                        <div className="page-break-preview print:hidden"></div>

                        {/* Kit Includes */}
                        {kitIncludes && (
                            <div className="mb-6 section-block">
                                <div style={{ fontWeight: 'bold', color: '#000', marginBottom: '8px' }}>Kit Includes:</div>
                                <div style={{ color: '#333', fontSize: '10pt', whiteSpace: 'pre-wrap' }}>
                                    {kitIncludes}
                                </div>
                            </div>
                        )}

                        {/* Commercials Box */}
                        <div className="mb-6 section-block">
                            <div style={{ fontWeight: 'bold', color: '#000', marginBottom: '12px', fontSize: '12pt' }}>
                                Commercial Proposal:
                            </div>
                            <div style={{
                                border: '2px solid #000',
                                borderRadius: '8px',
                                padding: '20px'
                            }}>
                                {/* Product Name and Cost */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginBottom: '12px',
                                    paddingBottom: '12px',
                                    borderBottom: '1px solid #ddd'
                                }}>
                                    <span style={{ fontWeight: 'bold', color: '#000' }}>
                                        {productName || proposalTitle || 'Product'}
                                    </span>
                                    <span style={{ color: '#000' }}>
                                        ₹{(productCost || costWithMargin || 0).toLocaleString()}
                                    </span>
                                </div>

                                {/* Shipping Cost (Optional) */}
                                {shippingCost !== undefined && shippingCost > 0 && (
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        marginBottom: '8px',
                                        color: '#333'
                                    }}>
                                        <span>Shipping Cost:</span>
                                        <span>₹{shippingCost.toLocaleString()}</span>
                                    </div>
                                )}

                                {/* Tax (Optional) */}
                                {taxRate !== undefined && taxAmount !== undefined && taxAmount > 0 && (
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        marginBottom: '8px',
                                        color: '#333'
                                    }}>
                                        <span>Tax ({taxRate}%):</span>
                                        <span>₹{taxAmount.toLocaleString()}</span>
                                    </div>
                                )}

                                {/* Grand Total */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginTop: '16px',
                                    paddingTop: '16px',
                                    borderTop: '2px solid #000'
                                }}>
                                    <span style={{ fontWeight: 'bold', color: '#000', fontSize: '14pt' }}>
                                        Grand Total:
                                    </span>
                                    <span style={{ fontWeight: 'bold', color: '#000', fontSize: '14pt' }}>
                                        ₹{(totalPrice || 0).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Delivery Timeline */}
                        {deliveryTimeline && (
                            <div className="mb-6 section-block">
                                <div style={{ fontWeight: 'bold', color: '#000', marginBottom: '8px' }}>
                                    Delivery Timeline:
                                </div>
                                <div style={{ color: '#333', fontSize: '10pt', whiteSpace: 'pre-wrap' }}>
                                    {deliveryTimeline}
                                </div>
                            </div>
                        )}

                        {/* Payment Terms */}
                        {paymentTerms && (
                            <div className="mb-6 section-block">
                                <div style={{ fontWeight: 'bold', color: '#000', marginBottom: '8px' }}>
                                    Payment Terms:
                                </div>
                                <div style={{ color: '#333', fontSize: '10pt', whiteSpace: 'pre-wrap' }}>
                                    {paymentTerms}
                                </div>
                            </div>
                        )}

                        {/* Bank Details */}
                        <div className="mb-6 section-block">
                            <div style={{ fontWeight: 'bold', color: '#000', marginBottom: '8px' }}>
                                Bank Details:
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <img src="/bank-details.png" alt="Bank Details" style={{ maxWidth: '100%', height: 'auto' }} />
                            </div>
                        </div>
                    </div>

                    {/* Print Footer - Fixed at bottom of every page */}
                    <div className="print-footer hidden print:flex">
                        <span className="page-number"></span>
                    </div>
                </div>

                {/* JavaScript for page counting */}
                <script dangerouslySetInnerHTML={{
                    __html: `
                (function() {
                    window.addEventListener('beforeprint', function() {
                        const content = document.querySelector('.print-content');
                        if (!content) return;
                        
                        // Calculate approximate pages
                        const pageHeight = 247; // A4 height minus header/footer in mm
                        const contentHeight = content.scrollHeight / 3.7795275591; // px to mm
                        const totalPages = Math.ceil(contentHeight / pageHeight);
                        
                        // Update all page number displays
                        document.querySelectorAll('.page-number').forEach(el => {
                            el.textContent = 'Page 1 of ' + totalPages;
                        });
                    });
                })();
                `
                }} />
            </>
        );
    });

    export const ProposalPrintView = React.memo(ProposalPrintViewComponent);

    ProposalPrintViewComponent.displayName = 'ProposalPrintView';
