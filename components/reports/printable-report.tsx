import React from 'react';
import { formatCurrency } from '@/lib/utils';

interface ReportData {
    summary: {
        totalRevenue: number;
        totalItemsSold: number;
        totalProfit: number;
    };
    salesByCategory: Array<{ category: string; revenue: number; sales: number }>;
    salesOverTime: Array<{ date: string; revenue: number }>;
    topProducts: Array<{ name: string; quantity: number; revenue: number }>;
}

interface PrintableReportProps {
    data: ReportData;
    title: string;
    filters: {
        startDate?: string;
        endDate?: string;
    };
}

export const PrintableReport = React.forwardRef<HTMLDivElement, PrintableReportProps>(({ data, title, filters }, ref) => {
    const today = new Date().toLocaleDateString();

    return (
        <div ref={ref} className="p-8 bg-white text-black font-serif print:block hidden">
            <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-6">
                <div>
                    <h1 className="text-3xl font-bold uppercase tracking-tight">{title}</h1>
                    <p className="text-sm text-gray-600 mt-1">Restaurant Management System | Professional Audit</p>
                </div>
                <div className="text-right">
                    <p className="font-bold">Date Genérée: {today}</p>
                    <p className="text-sm italic">Période: {filters.startDate || 'Debut'} - {filters.endDate || 'Aujourd\'hui'}</p>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-3 gap-6 mb-8">
                <div className="border p-4 rounded-lg bg-gray-50">
                    <p className="text-xs uppercase font-bold text-gray-500 mb-1">Chiffre d'Affaire Total</p>
                    <p className="text-xl font-bold text-blue-800">{formatCurrency(data.summary.totalRevenue)}</p>
                </div>
                <div className="border p-4 rounded-lg bg-gray-50">
                    <p className="text-xs uppercase font-bold text-gray-500 mb-1">Articles Vendus</p>
                    <p className="text-xl font-bold text-green-800">{data.summary.totalItemsSold}</p>
                </div>
                <div className="border p-4 rounded-lg bg-gray-50">
                    <p className="text-xs uppercase font-bold text-gray-500 mb-1">Profit Estimé</p>
                    <p className="text-xl font-bold text-indigo-800">{formatCurrency(data.summary.totalProfit)}</p>
                </div>
            </div>

            {/* Sales by Category Table */}
            <div className="mb-8">
                <h2 className="text-lg font-bold border-b mb-3 uppercase tracking-wide">Ventes par Catégorie</h2>
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="p-2 text-left">Catégorie</th>
                            <th className="p-2 text-right">Quantité</th>
                            <th className="p-2 text-right">Chiffre d'Affaire</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.salesByCategory.map((cat, idx) => (
                            <tr key={idx} className="border-b">
                                <td className="p-2 uppercase">{cat.category}</td>
                                <td className="p-2 text-right">{cat.sales}</td>
                                <td className="p-2 text-right">{formatCurrency(cat.revenue)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Top Products Table */}
            <div className="mb-8">
                <h2 className="text-lg font-bold border-b mb-3 uppercase tracking-wide">Meilleurs Produits</h2>
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="p-2 text-left">Produit</th>
                            <th className="p-2 text-right">Unités</th>
                            <th className="p-2 text-right">Chiffre d'Affaire</th>
                            <th className="p-2 text-right">Contribution</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.topProducts.map((prod, idx) => (
                            <tr key={idx} className="border-b">
                                <td className="p-2 font-medium">{prod.name}</td>
                                <td className="p-2 text-right">{prod.quantity}</td>
                                <td className="p-2 text-right">{formatCurrency(prod.revenue)}</td>
                                <td className="p-2 text-right text-xs">
                                    {((prod.revenue / data.summary.totalRevenue) * 100).toFixed(1)}%
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Footer */}
            <div className="mt-20 pt-8 border-t border-gray-200 text-center text-xs text-gray-400">
                <p>Ce rapport est généré automatiquement par le système de gestion de restaurant.</p>
                <p>&copy; {new Date().getFullYear()} Restaurant Management Dashboard</p>
            </div>
        </div>
    );
});

PrintableReport.displayName = 'PrintableReport';
