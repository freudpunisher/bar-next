import React from 'react';
import { Product } from '@/types';

interface PrintableStockReportProps {
    products: Product[];
}

export const PrintableStockReport = React.forwardRef<HTMLDivElement, PrintableStockReportProps>(({ products }, ref) => {
    const today = new Date().toLocaleString();

    // Sort products by category then name
    const sortedProducts = [...products].sort((a, b) => {
        if (a.category !== b.category) {
            return a.category.localeCompare(b.category);
        }
        return a.name.localeCompare(b.name);
    });

    const totalItems = products.length;
    const lowStockItems = products.filter(p =>
        p.productType === 'countable' &&
        p.currentStock !== null &&
        p.minStockLevel !== null &&
        Number(p.currentStock) <= Number(p.minStockLevel)
    ).length;

    return (
        <div ref={ref} className="p-10 bg-white text-black font-serif print:block hidden">
            <div className="flex justify-between items-start border-b-4 border-black pb-6 mb-8">
                <div>
                    <h1 className="text-4xl font-bold uppercase tracking-tighter">Stock Audit Report</h1>
                    <p className="text-sm text-gray-600 mt-2 font-sans font-bold">RESTAURANT MANAGEMENT SYSTEM | INTERNAL INVENTORY LOG</p>
                </div>
                <div className="text-right font-sans">
                    <p className="text-lg font-bold">Date: {today}</p>
                    <p className="text-sm text-gray-500 uppercase tracking-widest">Verified Inventory Data</p>
                </div>
            </div>

            {/* Audit Summary Card */}
            <div className="flex gap-10 mb-10 border-2 border-black p-6 bg-gray-50 rounded-sm">
                <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Total Countable Items</p>
                    <p className="text-3xl font-bold">{totalItems}</p>
                </div>
                <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Critical Stock Alerts</p>
                    <p className={`text-3xl font-bold ${lowStockItems > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {lowStockItems}
                    </p>
                </div>
                <div className="ml-auto flex items-end">
                    <div className="border-l-2 border-gray-300 pl-6">
                        <p className="text-[10px] uppercase font-bold text-gray-400">Status</p>
                        <p className="text-lg font-bold uppercase">
                            {lowStockItems > 0 ? 'REPLENISHMENT REQUIRED' : 'STOCKS HEALTHY'}
                        </p>
                    </div>
                </div>
            </div>

            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b-2 border-black">
                        <th className="py-3 px-2 text-xs uppercase font-bold">Category</th>
                        <th className="py-3 px-2 text-xs uppercase font-bold">Product Name</th>
                        <th className="py-3 px-2 text-xs uppercase font-bold">SKU</th>
                        <th className="py-3 px-2 text-xs uppercase font-bold text-right">Current Stock</th>
                        <th className="py-3 px-2 text-xs uppercase font-bold text-right">Min Level</th>
                        <th className="py-3 px-2 text-xs uppercase font-bold text-right">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedProducts.map((product, index) => {
                        const isLow = product.productType === 'countable' &&
                            product.currentStock !== null &&
                            product.minStockLevel !== null &&
                            Number(product.currentStock) <= Number(product.minStockLevel);

                        return (
                            <tr key={product.id} className={`border-b border-gray-200 ${isLow ? 'bg-red-50' : index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                                <td className="py-3 px-2 text-[10px] uppercase font-bold text-gray-500">{product.category}</td>
                                <td className="py-3 px-2 text-xs font-bold">{product.name}</td>
                                <td className="py-3 px-2 text-[10px] font-mono">{product.sku || 'N/A'}</td>
                                <td className="py-3 px-2 text-xs text-right font-bold tabular-nums">
                                    {product.currentStock}
                                </td>
                                <td className="py-3 px-2 text-xs text-right text-gray-500 tabular-nums">
                                    {product.minStockLevel}
                                </td>
                                <td className="py-3 px-2 text-right">
                                    {isLow ? (
                                        <span className="text-[9px] font-bold text-red-600 uppercase border border-red-600 px-2 py-0.5 rounded-sm">LOW STOCK</span>
                                    ) : (
                                        <span className="text-[9px] font-bold text-green-600 uppercase border border-green-600 px-2 py-0.5 rounded-sm">OK</span>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            {/* Signatures / Approval Section */}
            <div className="mt-20 grid grid-cols-2 gap-20">
                <div className="border-t border-black pt-4">
                    <p className="text-[10px] uppercase font-bold text-gray-400">Inventory Manager Signature</p>
                    <div className="h-10"></div>
                </div>
                <div className="border-t border-black pt-4">
                    <p className="text-[10px] uppercase font-bold text-gray-400">System Administrator Verification</p>
                    <div className="h-10"></div>
                </div>
            </div>

            <footer className="mt-20 pt-10 border-t border-gray-100 flex justify-between items-center text-[10px] text-gray-400">
                <p>INTERNAL DOCUMENT - DO NOT REDISTRIBUTE</p>
                <p>&copy; {new Date().getFullYear()} Restaurant OS Management - Inventory Ledger</p>
            </footer>
        </div>
    );
});

PrintableStockReport.displayName = 'PrintableStockReport';
