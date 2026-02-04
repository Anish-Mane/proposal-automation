
import React from 'react';
import { EstimateItem } from '@/types';

export interface ProposalPrintViewProps {
    clientName: string;
    proposalTitle: string;
    proposalDescription: string;
    items?: EstimateItem[];
    totalPrice: number;
    // New Fields
    overview: string;
    kitIncludes: string;
    exclusions: string;
    deliveryTimeline: string;
    paymentTerms: string;
    bankDetails: string;
    specsTable?: string[][];
    taxRate?: number;
    shippingCost?: number;
    costWithMargin?: number;
    taxAmount?: number;
}

export const ProposalPrintView = React.forwardRef<HTMLDivElement, ProposalPrintViewProps>((props, ref) => {
    const {
        clientName, proposalTitle, proposalDescription, totalPrice,
        overview, kitIncludes, exclusions, deliveryTimeline, paymentTerms, bankDetails,
        specsTable, taxRate, shippingCost, costWithMargin, taxAmount
    } = props;

    const date = new Date().toLocaleDateString('en-GB', {
        day: 'numeric', month: 'long', year: 'numeric'
    });

    // Simplified style objects for plain black text
    const textBase = { color: '#000000' };
    const textMuted = { color: '#000000', opacity: 0.7 }; // Using opacity for hierarchy while keeping color black
    const textHeader = { color: '#000000', fontWeight: 900, letterSpacing: '0.1em' };
    return (
        <>
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page {
                        margin: 0;
                        size: A4;
                    }
                    body {
                        margin: 0;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .print-footer {
                        position: fixed;
                        bottom: 0;
                        left: 0;
                        width: 210mm;
                        height: 40mm;
                        z-index: 50;
                        background: white;
                    }
                    .print-content {
                        margin-bottom: 40mm;
                    }
                    .page-break {
                        page-break-before: always;
                    }
                }
                table {
                    border-collapse: collapse;
                    width: 100%;
                }
                th, td {
                    border: 1px solid #000;
                    padding: 8px;
                    text-align: left;
                    color: #000 !important;
                }
            `}} />

            <div ref={ref} className="proposal-container font-noto text-[11pt] flex flex-col shadow-2xl print:shadow-none bg-white relative w-[210mm] min-h-[297mm]">

                {/* First Page branding - Only visible on first 297mm */}
                <div className="absolute top-0 left-0 w-[210mm] h-[297mm] pointer-events-none z-0" style={{
                    backgroundImage: 'url("/Letterhead.png")',
                    backgroundSize: '100% 100%',
                    backgroundRepeat: 'no-repeat'
                }} />

                {/* Repeating Footer for subsequent pages (or all pages if preferred, carefully aligned) */}
                <div className="print-footer hidden print:block pointer-events-none pr-footer-bg" style={{
                    backgroundImage: 'url("/Letterhead.png")',
                    backgroundPosition: 'bottom',
                    backgroundSize: '210mm 297mm',
                    backgroundRepeat: 'no-repeat'
                }} />

                {/* Main Content Area */}
                <div className="print-content relative z-10 px-[28mm] pt-[72mm] pb-[40mm] flex flex-col flex-grow">

                    {/* Header Meta */}
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <div style={{ ...textBase, fontSize: '32pt', fontWeight: 900, lineHeight: 1 }}>{clientName || 'Valued Client'}</div>
                            <div style={{ ...textMuted, fontSize: '10pt', fontWeight: 700, marginTop: '10px', textTransform: 'uppercase' }}>Proposal For</div>
                        </div>
                        <div className="text-right pb-1">
                            <div style={{ ...textBase, fontSize: '14pt', fontWeight: 800 }}>{date}</div>
                            <div style={{ ...textMuted, fontSize: '9pt', fontWeight: 700, textTransform: 'uppercase' }}>Date of Issue</div>
                        </div>
                    </div>

                    <div className="space-y-10">
                        {/* Project Title */}
                        <section className="break-inside-avoid">
                            <div style={{ ...textHeader, fontSize: '10pt', textTransform: 'uppercase', borderBottom: '2px solid #000000', paddingBottom: '6px', marginBottom: '14px' }}>Project Selection</div>
                            <div style={{ ...textBase, fontSize: '20pt', fontWeight: 800 }}>{proposalTitle || 'Custom Solution Development'}</div>
                        </section>

                        {/* Overview */}
                        <section className="break-inside-avoid">
                            <div style={{ ...textHeader, fontSize: '9pt', textTransform: 'uppercase', marginBottom: '8px' }}>Project Overview</div>
                            <div style={{ ...textBase, whiteSpace: 'pre-wrap', lineHeight: 1.5, fontSize: '10pt' }}>
                                {overview || 'N/A'}
                            </div>
                        </section>

                        {/* Technical Scope */}
                        <section>
                            <div style={{ ...textHeader, fontSize: '9pt', textTransform: 'uppercase', marginBottom: '8px' }}>Technical Scope</div>
                            <div style={{ ...textBase, whiteSpace: 'pre-wrap', lineHeight: 1.5, fontSize: '10pt', marginBottom: '1rem' }}>
                                {proposalDescription || 'N/A'}
                            </div>

                            {/* Specifications Table */}
                            {specsTable && specsTable.length > 0 && (
                                <div className="mt-4">
                                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000' }}>
                                        <tbody>
                                            {specsTable.map((row, rIdx) => (
                                                <tr key={rIdx}>
                                                    {row.map((cell, cIdx) => (
                                                        <td key={cIdx} style={{
                                                            border: '1px solid #000',
                                                            padding: '8px',
                                                            fontWeight: rIdx === 0 ? 'bold' : 'normal',
                                                            backgroundColor: rIdx === 0 ? '#f0f0f0' : 'transparent'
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
                        </section>

                        {/* Kit Includes */}
                        {kitIncludes && (
                            <section>
                                <div style={{ ...textHeader, fontSize: '10pt', textTransform: 'uppercase', borderBottom: '1px solid #000000', paddingBottom: '4px', marginBottom: '10px' }}>Kit Includes</div>
                                <div style={{ ...textBase, whiteSpace: 'pre-wrap', lineHeight: 1.5, fontSize: '10pt', paddingLeft: '1rem', borderLeft: '4px solid #000000' }}>
                                    {kitIncludes}
                                </div>
                            </section>
                        )}

                        {/* Commercials */}
                        <section className="break-inside-avoid">
                            <div style={{ ...textHeader, fontSize: '10pt', textTransform: 'uppercase', marginBottom: '10px' }}>Total Commercials</div>
                            <div className="border border-black rounded-xl p-6 text-black">
                                <div className="flex justify-between items-center mb-4 pb-4 border-b border-black/10">
                                    <div>
                                        <div className="font-bold text-[9pt] uppercase tracking-widest mb-1 opacity-70">Configuration</div>
                                        <div className="text-xl font-bold uppercase tracking-tight">{proposalTitle || 'Project Total'}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[9pt] opacity-70 font-bold uppercase">Cost</div>
                                        <div className="text-xl font-bold">₹{costWithMargin?.toLocaleString()}</div>
                                    </div>
                                </div>
                                <div className="space-y-1 text-[10pt]">
                                    {shippingCost ? (
                                        <div className="flex justify-between">
                                            <span className="opacity-70">Shipping Cost:</span>
                                            <span className="font-bold">₹{shippingCost.toLocaleString()}</span>
                                        </div>
                                    ) : null}
                                    {taxAmount ? (
                                        <div className="flex justify-between">
                                            <span className="opacity-70">Tax ({taxRate}%):</span>
                                            <span className="font-bold">₹{taxAmount.toLocaleString()}</span>
                                        </div>
                                    ) : null}
                                    <div className="h-px bg-black my-2" />
                                    <div className="flex justify-between items-center text-2xl font-black italic tracking-tighter">
                                        <span>Grand Total:</span>
                                        <span>₹{totalPrice.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ ...textMuted, fontSize: '8pt', marginTop: '10px', fontStyle: 'italic' }}>* All prices mentioned in INR.</div>
                        </section>

                        {/* Footer Details - Stacked layout */}
                        <div className="pt-10 border-t border-black break-inside-avoid space-y-8">
                            <div>
                                <div style={{ ...textHeader, fontSize: '9pt', textTransform: 'uppercase', marginBottom: '8px' }}>Timeline & Payment</div>
                                <div style={{ ...textBase, fontSize: '9pt' }} className="space-y-3">
                                    <div><span className="font-bold opacity-60 uppercase text-[8pt] mr-3 px-2 py-0.5 bg-gray-100 rounded">Delivery</span> {deliveryTimeline}</div>
                                    <div className="whitespace-pre-wrap leading-relaxed">{paymentTerms}</div>
                                </div>
                            </div>
                            <div>
                                <div style={{ ...textHeader, fontSize: '9pt', textTransform: 'uppercase', marginBottom: '8px' }}>Bank Remittance</div>
                                <img src="/bank-details.png" alt="Bank Details" className="w-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
});

ProposalPrintView.displayName = 'ProposalPrintView';


