"use client";

import { useEffect, useState, use } from 'react';
import { Plus, ArrowUpRight, ArrowDownRight, Trash2, RefreshCw, Wand2, TrendingUp, TrendingDown } from 'lucide-react';
import api from '@/services/api';
import AddHoldingModal from '@/components/AddHoldingModal';
import AllocationChart from '@/components/charts/AllocationChart';
import PerformanceChart from '@/components/charts/PerformanceChart';
import SectorChart from '@/components/charts/SectorChart';
import { useRouter } from 'next/navigation';

export default function PortfolioDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);

    const [portfolio, setPortfolio] = useState<any>(null);
    const [prices, setPrices] = useState<Record<string, any>>({});
    const [sectors, setSectors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [isHoldingModalOpen, setIsHoldingModalOpen] = useState(false);
    const [aiInsight, setAiInsight] = useState<string | null>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const router = useRouter();

    const fetchPortfolio = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/portfolios/${id}`);
            setPortfolio(res.data);

            // Fetch prices for all holdings
            if (res.data.holdings && res.data.holdings.length > 0) {
                const pricePromises = res.data.holdings.map(async (holding: any) => {
                    try {
                        const priceRes = await api.get(`/prices/${holding.ticker}`);
                        const sectorRes = await api.get(`/stocks/${holding.ticker}/profile`);
                        return {
                            ticker: holding.ticker,
                            price: priceRes.data,
                            sector: sectorRes.data.sector || 'Unknown',
                        };
                    } catch (error) {
                        console.error(`Failed to fetch data for ${holding.ticker}`, error);
                        return {
                            ticker: holding.ticker,
                            price: { price: 0 },
                            sector: 'Unknown',
                        };
                    }
                });

                const results = await Promise.all(pricePromises);
                const pricesMap: Record<string, any> = {};
                const sectorsMap: Record<string, string> = {};
                results.forEach(r => {
                    pricesMap[r.ticker] = r.price;
                    sectorsMap[r.ticker] = r.sector;
                });
                setPrices(pricesMap);
                setSectors(sectorsMap);
            }
        } catch (error) {
            console.error('Failed to fetch portfolio', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPortfolio();
    }, [id]);

    const handleDeletePortfolio = async () => {
        if (!confirm('Are you sure you want to delete this portfolio?')) return;
        try {
            await api.delete(`/portfolios/${id}`);
            router.push('/dashboard');
        } catch (error) {
            console.error('Failed to delete portfolio', error);
        }
    };

    const handleGenerateInsight = async () => {
        if (!portfolio) return;
        setAnalyzing(true);
        try {
            const res = await api.post('/ai/analyze', {
                name: portfolio.name,
                holdings: portfolio.holdings
            });
            setAiInsight(res.data.insight);
        } catch (error) {
            console.error('Failed to generate insight', error);
        } finally {
            setAnalyzing(false);
        }
    };

    const handleDeleteHolding = async (holdingId: string) => {
        if (!confirm('Remove this holding?')) return;
        try {
            await api.delete(`/portfolios/${id}/holdings/${holdingId}`);
            fetchPortfolio();
        } catch (error) {
            console.error('Failed to delete holding', error);
        }
    };

    // Calculate portfolio metrics
    const calculateMetrics = () => {
        if (!portfolio || !portfolio.holdings || portfolio.holdings.length === 0) {
            return {
                totalValue: 0,
                totalCost: 0,
                totalGainLoss: 0,
                totalGainLossPercent: 0,
            };
        }

        let totalValue = 0;
        let totalCost = 0;

        portfolio.holdings.forEach((holding: any) => {
            const currentPrice = prices[holding.ticker]?.price || 0;
            const holdingValue = currentPrice * holding.quantity;
            const holdingCost = holding.averageBuyPrice * holding.quantity;

            totalValue += holdingValue;
            totalCost += holdingCost;
        });

        const totalGainLoss = totalValue - totalCost;
        const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

        return {
            totalValue,
            totalCost,
            totalGainLoss,
            totalGainLossPercent,
        };
    };

    // Prepare chart data
    const prepareChartData = () => {
        if (!portfolio || !portfolio.holdings) return { allocation: [], performance: [], sector: [] };

        const allocationData = portfolio.holdings.map((holding: any) => {
            const currentPrice = prices[holding.ticker]?.price || 0;
            const value = currentPrice * holding.quantity;
            const cost = holding.averageBuyPrice * holding.quantity;
            const gainLoss = value - cost;

            return {
                name: holding.ticker,
                value: value,
                ticker: holding.ticker,
                gainLoss: gainLoss,
            };
        });

        const performanceData = portfolio.holdings.map((holding: any) => {
            const currentPrice = prices[holding.ticker]?.price || 0;
            const cost = holding.averageBuyPrice * holding.quantity;
            const value = currentPrice * holding.quantity;
            const gainLoss = value - cost;
            const gainLossPercent = cost > 0 ? (gainLoss / cost) * 100 : 0;

            return {
                ticker: holding.ticker,
                gainLoss: gainLoss,
                gainLossPercent: gainLossPercent,
            };
        });

        // Group by sector
        const sectorMap: Record<string, { value: number; count: number }> = {};
        portfolio.holdings.forEach((holding: any) => {
            const sector = sectors[holding.ticker] || 'Unknown';
            const currentPrice = prices[holding.ticker]?.price || 0;
            const value = currentPrice * holding.quantity;

            if (!sectorMap[sector]) {
                sectorMap[sector] = { value: 0, count: 0 };
            }
            sectorMap[sector].value += value;
            sectorMap[sector].count += 1;
        });

        const sectorData = Object.entries(sectorMap).map(([sector, data]) => ({
            sector,
            value: data.value,
            count: data.count,
        }));

        return {
            allocation: allocationData,
            performance: performanceData,
            sector: sectorData,
        };
    };

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!portfolio) return <div>Portfolio not found</div>;

    const metrics = calculateMetrics();
    const chartData = prepareChartData();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{portfolio.name}</h1>
                    <p className="text-gray-500 mt-1">Managed Portfolio • {portfolio.holdings.length} Holdings</p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={() => setIsHoldingModalOpen(true)}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-sm font-medium"
                    >
                        <Plus size={16} className="mr-2" />
                        Add Holding
                    </button>
                    <button
                        onClick={fetchPortfolio}
                        className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors shadow-sm"
                    >
                        <RefreshCw size={16} className="mr-2" />
                        Refresh
                    </button>
                    <button
                        onClick={handleDeletePortfolio}
                        className="flex items-center px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50 transition-colors shadow-sm"
                    >
                        <Trash2 size={16} className="mr-2" />
                        Delete
                    </button>
                </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                    <p className="text-sm text-gray-500 mb-1">Total Value</p>
                    <p className="text-2xl font-bold text-gray-900">
                        ${metrics.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                    <p className="text-sm text-gray-500 mb-1">Total Cost</p>
                    <p className="text-2xl font-bold text-gray-900">
                        ${metrics.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                    <p className="text-sm text-gray-500 mb-1">Total Gain/Loss</p>
                    <p className={`text-2xl font-bold flex items-center ${metrics.totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {metrics.totalGainLoss >= 0 ? <TrendingUp size={20} className="mr-1" /> : <TrendingDown size={20} className="mr-1" />}
                        {metrics.totalGainLoss >= 0 ? '+' : ''}${metrics.totalGainLoss.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                    <p className="text-sm text-gray-500 mb-1">Return</p>
                    <p className={`text-2xl font-bold ${metrics.totalGainLossPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {metrics.totalGainLossPercent >= 0 ? '+' : ''}{metrics.totalGainLossPercent.toFixed(2)}%
                    </p>
                </div>
            </div>

            {/* Charts */}
            {portfolio.holdings && portfolio.holdings.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                        <h2 className="text-lg font-semibold mb-4">Portfolio Allocation</h2>
                        <AllocationChart data={chartData.allocation} />
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                        <h2 className="text-lg font-semibold mb-4">Performance by Stock</h2>
                        <PerformanceChart data={chartData.performance} />
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow border border-gray-200 lg:col-span-2">
                        <h2 className="text-lg font-semibold mb-4">Sector Allocation</h2>
                        <SectorChart data={chartData.sector} />
                    </div>
                </div>
            )}

            {/* Holdings Table */}
            <div className="bg-white rounded-lg shadow border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold">Holdings</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ticker</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Price</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Price</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gain/Loss</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sector</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {portfolio.holdings && portfolio.holdings.length > 0 ? (
                                portfolio.holdings.map((holding: any) => {
                                    const currentPrice = prices[holding.ticker]?.price || 0;
                                    const value = currentPrice * holding.quantity;
                                    const cost = holding.averageBuyPrice * holding.quantity;
                                    const gainLoss = value - cost;
                                    const gainLossPercent = cost > 0 ? (gainLoss / cost) * 100 : 0;

                                    return (
                                        <tr key={holding._id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{holding.ticker}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-700">{holding.quantity}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-700">${holding.averageBuyPrice.toFixed(2)}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-700">${currentPrice.toFixed(2)}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-700">${value.toFixed(2)}</td>
                                            <td className={`px-6 py-4 whitespace-nowrap font-medium ${gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {gainLoss >= 0 ? '+' : ''}${gainLoss.toFixed(2)} ({gainLossPercent.toFixed(2)}%)
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-700">{sectors[holding.ticker] || 'Unknown'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <button
                                                    onClick={() => handleDeleteHolding(holding._id)}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                                        No holdings yet. Click "Add Holding" to get started.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* AI Insights */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">AI Portfolio Insights</h2>
                    <button
                        onClick={handleGenerateInsight}
                        disabled={analyzing || !portfolio.holdings || portfolio.holdings.length === 0}
                        className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                        <Wand2 size={16} className="mr-2" />
                        {analyzing ? 'Analyzing...' : 'Generate Insight'}
                    </button>
                </div>
                {aiInsight ? (
                    <div className="bg-purple-50 border border-purple-200 rounded-md p-4">
                        <p className="text-gray-700 whitespace-pre-wrap">{aiInsight}</p>
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-4">
                        Click "Generate Insight" to get AI-powered analysis of your portfolio
                    </p>
                )}
            </div>

            <AddHoldingModal
                isOpen={isHoldingModalOpen}
                onClose={() => setIsHoldingModalOpen(false)}
                portfolioId={id}
                onSuccess={fetchPortfolio}
            />
        </div>
    );
}
