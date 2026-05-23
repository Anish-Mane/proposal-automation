'use client';

import React, { useRef, useEffect, useState } from 'react';
import { EstimateItem } from '@/types';

export interface ProposalPrintViewProps {
    clientName?: string;
    proposalTitle?: string;
    totalPrice?: number;
    baseSubtotal?: number;
    profit?: number;
    margin?: number;
    totalManufacturingCost?: number;
    miscCost?: number;
    specsTable?: string[][];
    showSpecsTable?: boolean;
    kitIncludes?: string;
    deliveryTimeline?: string;
    paymentTerms?: string;
    bankDetails?: string;
    activity?: string;
    objective?: string;
    scopeOfWork?: string;
    kitItems?: EstimateItem[];
    productName?: string;
    productCost?: number;
    taxRate?: number;
    shippingCost?: number;
    costWithMargin?: number;
    taxAmount?: number;
    grandTotalDescriptor?: string;
    grandTotalMultiplier?: number;
}

/* ── Inline label (Activity, Delivery, Payment) ─────────────────────────── */
const LabelLine = ({ label, value, small }: { label: string; value?: string; small?: boolean }) => {
    if (!value?.trim()) return null;
    return (
        <p style={{ margin: '0 0 10px 0', fontSize: small ? '9pt' : '10pt', whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>
            <span style={{ fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {label}:{' '}
            </span>
            {value.trimStart()}
        </p>
    );
};

/* ── Block section (Objective, Scope, Kit Includes) ─────────────────────── */
const BlockSection = ({ label, value, small, avoidBreak }: { label: string; value?: string; small?: boolean; avoidBreak?: boolean }) => {
    if (!value?.trim()) return null;
    return (
        <div style={{ marginBottom: '12px', breakInside: avoidBreak ? 'avoid' : 'auto', pageBreakInside: avoidBreak ? 'avoid' : 'auto' }}>
            <div style={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '10pt', letterSpacing: '0.05em', marginBottom: '3px' }}>
                {label}:
            </div>
            <p style={{ margin: 0, fontSize: small ? '9pt' : '10pt', whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>
                {value.trimStart()}
            </p>
        </div>
    );
};

/* ── All proposal content sections ──────────────────────────────────────── */
function ProposalContent(props: ProposalPrintViewProps) {
    const {
        clientName, proposalTitle, totalPrice,
        activity, objective, scopeOfWork,
        deliveryTimeline, paymentTerms,
        specsTable, showSpecsTable = true,
        kitIncludes,
        costWithMargin = 0, shippingCost = 0, taxRate = 0, taxAmount = 0,
        grandTotalDescriptor, grandTotalMultiplier = 1,
    } = props;

    const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    const subHeading: React.CSSProperties = {
        fontSize: '10pt', fontWeight: 'bold', textTransform: 'uppercase',
        letterSpacing: '0.08em', borderBottom: '1px solid #bbb',
        paddingBottom: '2px', marginBottom: '6px', marginTop: 0,
        display: 'block', color: '#000',
    };

    return (
        <div style={{ fontFamily: "'Noto Sans', sans-serif", fontSize: '10pt', color: '#000', lineHeight: 1.55, boxSizing: 'border-box' }}>

            {/* Title */}
            <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                <h1 style={{ fontSize: '14pt', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 10px 0' }}>
                    {proposalTitle || 'PROPOSAL'}
                </h1>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #000', paddingBottom: '6px', fontSize: '12pt', fontWeight: 600 }}>
                    <span>Client: {clientName || '—'}</span>
                    <span>Date: {date}</span>
                </div>
            </div>

            <LabelLine label="Activity" value={activity} />
            <BlockSection label="Objective" value={objective} />
            <BlockSection label="Scope of Work" value={scopeOfWork} />

            {/* Specs table — keep together */}
            {showSpecsTable && specsTable && specsTable.length > 1 && (
                <div style={{ marginBottom: '14px', breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                    <span style={{ ...subHeading, borderBottom: 'none' }}>Technical Specifications</span>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt' }}>
                        <thead>
                            <tr style={{ background: '#f0f0f0' }}>
                                {specsTable[0].map((h, i) => (
                                    <th key={i} style={{ border: '1px solid #000', padding: '3px 6px', textAlign: 'left', fontWeight: 'bold' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {specsTable.slice(1).map((row, ri) => (
                                <tr key={ri}>
                                    {row.map((cell, ci) => (
                                        <td key={ci} style={{ border: '1px solid #000', padding: '3px 6px' }}>{cell}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <BlockSection label="Kit Includes / Deliverables" value={kitIncludes} avoidBreak={true} />

            {/* Commercials — keep together */}
            <div style={{ marginBottom: '12px', border: '1px solid #000', padding: '6px 10px', breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                <span style={subHeading}>Commercial Proposal</span>
                {[
                    { label: 'Cost', amount: costWithMargin, show: true },
                    { label: 'Shipping & Handling', amount: shippingCost, show: shippingCost > 0 },
                    { label: `GST / Tax (${taxRate}%)`, amount: taxAmount, show: taxRate > 0 },
                ].filter(r => r.show).map(r => (
                    <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10pt', padding: '1px 0' }}>
                        <span>{r.label}</span><span>₹{r.amount.toLocaleString('en-IN')}</span>
                    </div>
                ))}
                <div style={{ borderTop: '2px solid #000', marginTop: '4px', paddingTop: '4px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '11pt' }}>
                    <span>Grand Total {grandTotalMultiplier > 1 ? `(x${grandTotalMultiplier})` : ''} {grandTotalDescriptor ? `- ${grandTotalDescriptor}` : ''}</span>
                    <span>₹{((totalPrice || 0) * grandTotalMultiplier).toLocaleString('en-IN')}</span>
                </div>
            </div>

            {(deliveryTimeline || paymentTerms) && (
                <div style={{ margin: '0 0 10px 0', fontSize: '10pt', lineHeight: 1.55 }}>
                    {deliveryTimeline?.trim() && (
                        <span style={{ display: 'inline-block' }}>
                            <span style={{ fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Delivery Timeline:{' '}
                            </span>
                            {deliveryTimeline.replace(/\n/g, ' ').trimStart()}
                        </span>
                    )}
                    {deliveryTimeline?.trim() && paymentTerms?.trim() && (
                        <span style={{ display: 'inline-block', margin: '0 15px', fontWeight: 'bold' }}>|</span>
                    )}
                    {paymentTerms?.trim() && (
                        <span style={{ display: 'inline-block' }}>
                            <span style={{ fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Payment Terms:{' '}
                            </span>
                            {paymentTerms.replace(/\n/g, ' ').trimStart()}
                        </span>
                    )}
                </div>
            )}

            <div style={{ marginBottom: '12px', breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/bank-details.png" alt="Bank Details" style={{ width: '100%', display: 'block' }} />
            </div>
        </div>
    );
}

/* ── Constants ───────────────────────────────────────────────────────────── */
const MM_TO_PX = 96 / 25.4;
const PAGE_W_MM = 210;
const PAGE_H_MM = 297;
const HEADER_H_MM = 35;
const FOOTER_H_MM = 15;
const SIDE_MM = 20;
const CONTENT_H_MM = PAGE_H_MM - HEADER_H_MM - FOOTER_H_MM; // 247mm
const CONTENT_H_PX = CONTENT_H_MM * MM_TO_PX;               // ≈934px screen

/* ── CSS for print iframe — lives INSIDE ref so useReactToPrint copies it ─── */
// IMPORTANT: @page must be at the TOP LEVEL, NOT inside @media print.
// Chrome silently ignores @page margin-top when nested inside @media print,
// which causes the header to render at wrong position.
const printCss = () => `
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700&display=swap');

/* @page: zero margins — table thead handles the header area on every page.
   @bottom-* margin boxes give per-page numbers. */
@page {
    size: A4 portrait;
    margin: 0 0 ${FOOTER_H_MM}mm 0;
}

@media print {
    html, body {
        margin: 0 !important; padding: 0 !important;
        background: white !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        counter-reset: page;
    }
    * { color: #000 !important; }
    img { max-width: 100%; }

    .fixed-footer {
        position: fixed;
        bottom: 0;
        left: 0;
        width: 100%;
        height: ${FOOTER_H_MM}mm;
        padding: 0 ${SIDE_MM}mm 3mm;
        box-sizing: border-box;
        background: #fff;
    }

    /* thead repeats the header row on every printed page (browser-native) */
    .pf-table { width: 100%; border-collapse: collapse; }
    .pf-thead { display: table-header-group; }
    .pf-tbody { display: table-row-group; }
    .pf-header-cell {
        padding: 0;
        height: ${HEADER_H_MM}mm;
    }
    .pf-header-cell img {
        width: 100%; height: 100%; object-fit: contain; display: block;
    }
    .pf-content-cell {
        padding: 5mm ${SIDE_MM}mm 5mm;
        font-family: 'Noto Sans', sans-serif;
        font-size: 10pt; color: #000; line-height: 1.55;
        vertical-align: top;
    }

}
`;

/* ── Screen-only CSS (outside ref — not copied to iframe) ────────────────── */
const SCREEN_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700&display=swap');
@media screen {
    .pages-outer {
        display: flex; flex-direction: column; align-items: center;
        gap: 24px; padding: 24px; background: #d0d0d0;
    }
    .proposal-page { box-shadow: 0 6px 28px rgba(0,0,0,0.22); border-radius: 2px; }
    .print-flow { display: none; }
}
`;

/* ── Main component ───────────────────────────────────────────────────────── */
export const ProposalPrintViewComponent = React.forwardRef<HTMLDivElement, ProposalPrintViewProps>((props, ref) => {
    const measureRef = useRef<HTMLDivElement>(null);
    const [numPages, setNumPages] = useState(1);

    useEffect(() => {
        const el = measureRef.current;
        if (!el) return;
        const update = () => {
            const pages = Math.max(1, Math.ceil(el.scrollHeight / CONTENT_H_PX));
            setNumPages(prev => prev !== pages ? pages : prev);
        };
        update();
        const ro = new ResizeObserver(update);
        ro.observe(el);
        return () => ro.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const el = measureRef.current;
        if (!el) return;
        setNumPages(Math.max(1, Math.ceil(el.scrollHeight / CONTENT_H_PX)));
    }, [
        props.clientName, props.proposalTitle, props.activity, props.objective,
        props.scopeOfWork, props.specsTable, props.showSpecsTable,
        props.kitIncludes, props.deliveryTimeline, props.paymentTerms, props.totalPrice,
        props.costWithMargin, props.shippingCost, props.taxRate,
    ]);

    const footerBar: React.CSSProperties = {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: `${FOOTER_H_MM}mm`,
        padding: `3mm ${SIDE_MM}mm`,
        borderTop: '1px solid #000',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        fontSize: '8pt', color: '#444', background: '#fff',
        fontFamily: "'Noto Sans', sans-serif", boxSizing: 'border-box',
    };

    return (
        <>
            {/* Screen-only styles — NOT inside ref, won't be in print iframe */}
            <style dangerouslySetInnerHTML={{ __html: SCREEN_CSS }} />

            {/* Hidden measurement div (off-screen) */}
            <div ref={measureRef} aria-hidden="true" style={{
                position: 'fixed', top: 0, left: '-9999px',
                width: `${PAGE_W_MM - 2 * SIDE_MM}mm`,
                visibility: 'hidden', pointerEvents: 'none',
                fontFamily: "'Noto Sans', sans-serif", fontSize: '10pt', lineHeight: 1.55,
            }}>
                <ProposalContent {...props} />
            </div>

            {/* ── SCREEN PREVIEW: clipped A4 page cards ── */}
            <div className="pages-outer">
                {Array.from({ length: numPages }).map((_, i) => (
                    <div key={i} className="proposal-page" style={{
                        width: `${PAGE_W_MM}mm`, height: `${PAGE_H_MM}mm`,
                        background: '#fff', position: 'relative',
                        overflow: 'hidden', boxSizing: 'border-box', flexShrink: 0,
                    }}>
                        <div style={{ height: `${HEADER_H_MM}mm`, overflow: 'hidden' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/Header_2.png" alt="Header" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                        </div>
                        <div style={{ height: `${CONTENT_H_MM}mm`, overflow: 'hidden', padding: `4mm ${SIDE_MM}mm 0`, boxSizing: 'border-box' }}>
                            <div style={{ transform: `translateY(-${i * CONTENT_H_MM}mm)`, fontFamily: "'Noto Sans', sans-serif", fontSize: '10pt', color: '#000', lineHeight: 1.55 }}>
                                <ProposalContent {...props} />
                            </div>
                        </div>
                        <div style={footerBar}>
                            <span></span>
                            <span>indronovationlabs.com</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── PRINT FLOW (pointed to by ref) ──────────────────────────────
                Print CSS lives INSIDE this div → useReactToPrint copies it.
                Hidden on screen via SCREEN_CSS (.print-flow { display: none })
                @page margin:0 + position:fixed top:0 = reliable header/footer
            ─────────────────────────────────────────────────────────────────── */}
            <div ref={ref} className="print-flow">
                <style dangerouslySetInnerHTML={{ __html: printCss() }} />
                
                <div className="fixed-footer">
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #000', paddingTop: '4px', fontSize: '8pt', color: '#444' }}>
                        <span></span>
                        <span>indronovationlabs.com</span>
                    </div>
                </div>

                {/* table-based header: <thead> repeats on every printed page natively */}
                <table className="pf-table">
                    <thead className="pf-thead">
                        <tr>
                            <td className="pf-header-cell">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/Header_2.png" alt="Indronovation Header" />
                            </td>
                        </tr>
                    </thead>
                    <tbody className="pf-tbody">
                        <tr>
                            <td className="pf-content-cell">
                                <ProposalContent {...props} />
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </>
    );
});

ProposalPrintViewComponent.displayName = 'ProposalPrintView';
export const ProposalPrintView = React.memo(ProposalPrintViewComponent);
