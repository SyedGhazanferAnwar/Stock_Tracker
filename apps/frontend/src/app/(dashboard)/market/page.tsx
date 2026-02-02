"use client";

import { TrendingUp, TrendingDown, Clock } from 'lucide-react';

export default function MarketPage() {
    // Mock data since we are focusing on structure first
    const topGainers = [
        { symbol: 'NVDA', name: 'NVIDIA Corp', price: 824.15, change: 4.5 },
        { symbol: 'AMD', name: 'Advanced Micro Devices', price: 178.20, change: 3.2 },
        { symbol: 'META', name: 'Meta Platforms', price: 485.50, change: 2.1 },
    ];

    const topLosers = [
        { symbol: 'TSLA', name: 'Tesla Inc', price: 175.30, change: -3.4 },
        { symbol: 'AAPL', name: 'Apple Inc', price: 169.50, change: -1.2 },
        { symbol: 'GOOGL', name: 'Alphabet Inc', price: 138.40, change: -0.8 },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Market Overview</h1>
                <p className="text-gray-500">Global market trends and top movers.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Gainers Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 bg-green-50 flex items-center justify-between">
                        <h3 className="font-semibold text-green-900 flex items-center">
                            <TrendingUp className="mr-2 h-5 w-5" /> Top Gainers
                        </h3>
                        <span className="text-xs font-medium bg-green-200 text-green-800 px-2 py-1 rounded-full">24h</span>
                    </div>
                    <div className="p-0">
                        <table className="min-w-full divide-y divide-gray-100">
                            <tbody className="divide-y divide-gray-100">
                                {topGainers.map((stock) => (
                                    <tr key={stock.symbol} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-gray-900">{stock.symbol}</span>
                                                <span className="text-xs text-gray-500">{stock.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <div className="text-sm font-medium text-gray-900">${stock.price.toFixed(2)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <span className="text-sm font-medium text-green-600">+{stock.change}%</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Losers Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 bg-red-50 flex items-center justify-between">
                        <h3 className="font-semibold text-red-900 flex items-center">
                            <TrendingDown className="mr-2 h-5 w-5" /> Top Losers
                        </h3>
                        <span className="text-xs font-medium bg-red-200 text-red-800 px-2 py-1 rounded-full">24h</span>
                    </div>
                    <div className="p-0">
                        <table className="min-w-full divide-y divide-gray-100">
                            <tbody className="divide-y divide-gray-100">
                                {topLosers.map((stock) => (
                                    <tr key={stock.symbol} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-gray-900">{stock.symbol}</span>
                                                <span className="text-xs text-gray-500">{stock.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <div className="text-sm font-medium text-gray-900">${stock.price.toFixed(2)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <span className="text-sm font-medium text-red-600">{stock.change}%</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
