import React from 'react';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface ReceiptItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    total: number;
    sellType: 'bottle' | 'portion';
    portionName?: string;
}

export interface ReceiptProps {
    businessName: string;
    address?: string;
    phone?: string;
    items: ReceiptItem[];
    subtotal: number;
    tax: number;
    total: number;
    paymentMethod: string;
    date: Date;
    receiptId: string;
}

export const Receipt = React.forwardRef<HTMLDivElement, ReceiptProps>(({
    businessName,
    address,
    phone,
    items,
    subtotal,
    tax,
    total,
    paymentMethod,
    date,
    receiptId
}, ref) => {
    return (
        <div ref={ref} className="w-[80mm] p-4 bg-white text-black font-mono text-[12px] leading-tight print:block hidden">
            <style type="text/css" media="print">
                {`
                    @page { size: auto;  margin: 0mm; }
                    body { margin: 0px; }
                 `}
            </style>

            {/* Header */}
            <div className="text-center mb-4">
                <h1 className="text-xl font-bold uppercase mb-1">{businessName}</h1>
                {address && <p className="text-[10px]">{address}</p>}
                {phone && <p className="text-[10px]">{phone}</p>}
            </div>

            {/* Meta */}
            <div className="mb-4 text-[10px] border-b border-black pb-2 border-dashed">
                <div className="flex justify-between">
                    <span>Date:</span>
                    <span>{date.toLocaleDateString()} {date.toLocaleTimeString()}</span>
                </div>
                <div className="flex justify-between">
                    <span>Receipt:</span>
                    <span>#{receiptId.slice(0, 8)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Payment:</span>
                    <span className="uppercase">{paymentMethod}</span>
                </div>
            </div>

            {/* Items */}
            <div className="space-y-2 mb-4 border-b border-black pb-2 border-dashed">
                {items.map((item, index) => (
                    <div key={`${item.id}-${index}`} className="flex flex-col">
                        <span className="font-bold">{item.name} {item.sellType === 'portion' ? `(${item.portionName})` : ''}</span>
                        <div className="flex justify-between pl-2">
                            <span>{item.quantity} x {formatCurrency(item.price)}</span>
                            <span>{formatCurrency(item.total)}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Totals */}
            <div className="space-y-1 mb-6 text-[12px]">
                <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Tax:</span>
                    <span>{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg mt-2 border-t border-black border-dashed pt-2">
                    <span>TOTAL:</span>
                    <span>{formatCurrency(total)}</span>
                </div>
            </div>

            {/* Footer */}
            <div className="text-center text-[10px] space-y-1">
                <p>*** THANK YOU ***</p>
                <p>Please come again!</p>
            </div>
        </div>
    );
});

Receipt.displayName = 'Receipt';
