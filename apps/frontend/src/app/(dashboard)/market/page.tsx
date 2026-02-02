"use client";

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import api from '@/services/api';

interface MarketMover {
    symbol: string;
    name: string;
    price: number;
    change: number;
}

export default function MarketPage() {
    const [topGainers, setTopGainers] = useState<MarketMover[]>([]);
    const [topLosers, setTopLosers] = useState<MarketMover[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

    const fetchMarketData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [gainersRes, losersRes] = await Promise.all([
                api.get('/market/gainers'),
                api.get('/market/losers'),
            ]);

            setTopGainers(gainersRes.data);
            setTopLosers(losersRes.data);
            setLastUpdated(new Date());
        } catch (err) {
            console.error('Failed to fetch market data', err);
            setError('Failed to load market data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMarketData();
    }, []);

    if (loading && topGainers.length === 0) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Market Overview</h1>
                    <p className="text-gray-500">Real-time market trends and top movers</p>
                </div>
                <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-500">
                        Updated: {lastUpdated.toLocaleTimeString()}
                    </span>
                    <button
                        onClick={fetchMarketData}
                        disabled={loading}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                        <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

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
                                {topGainers.slice(0, 10).map((stock) => (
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
                                            <span className="text-sm font-medium text-green-600">+{stock.change.toFixed(2)}%</span>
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
                                {topLosers.slice(0, 10).map((stock) => (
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
                                            <span className="text-sm font-medium text-red-600">{stock.change.toFixed(2)}%</span>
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
