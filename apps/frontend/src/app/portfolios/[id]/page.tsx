"use client";

import { useEffect, useState, use } from 'react';
import { Plus, ArrowUpRight, ArrowDownRight, Trash2, Sliders, RefreshCw, Wand2 } from 'lucide-react';
import api from '@/services/api';
import AddHoldingModal from '@/components/AddHoldingModal';
import { useRouter } from 'next/navigation';

export default function PortfolioDetailPage({ params }: { params: Promise<{ id: string }> }) {
    // Unwrap params using React.use()
    const { id } = use(params);

    const [portfolio, setPortfolio] = useState<any>(null);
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
        } catch (error) {
            console.error('Failed to fetch portfolio', error);
            // router.push('/dashboard'); // Handle not found/auth error gracefully in real app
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
            // Send portfolio data including holdings to AI endpoint
            // In a real app the backend would likely re-fetch fresh prices before sending to AI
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
    }

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!portfolio) return <div>Portfolio not found</div>;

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
                        onClick={handleDeletePortfolio}
                        className="flex items-center px-3 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            {/* AI Insights Panel */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2 text-indigo-900 font-semibold">
                        <Wand2 size={20} className="text-indigo-600" />
                        <span>AI Portfolio Analysis</span>
                    </div>
                    <button
                        onClick={handleGenerateInsight}
                        disabled={analyzing}
                        className="text-sm px-3 py-1 bg-white border border-indigo-200 text-indigo-600 rounded-md hover:bg-indigo-50 transition-colors disabled:opacity-50"
                    >
                        {analyzing ? 'Analyzing...' : aiInsight ? 'Refresh Analysis' : 'Generate Insights'}
                    </button>
                </div>

                {analyzing ? (
                    <div className="space-y-2 animate-pulse">
                        <div className="h-4 bg-indigo-200 rounded w-3/4"></div>
                        <div className="h-4 bg-indigo-200 rounded w-full"></div>
                        <div className="h-4 bg-indigo-200 rounded w-5/6"></div>
                    </div>
                ) : aiInsight ? (
                    <div className="prose prose-sm text-indigo-900 max-w-none">
                        {aiInsight.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                    </div>
                ) : (
                    <p className="text-indigo-800/70 text-sm">
                        Click "Generate Insights" to have Claude AI analyze your portfolio structure, risk, and opportunities.
                    </p>
                )}
            </div>

            {/* Holdings Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-900">Holdings</h3>
                    <span className="text-xs text-gray-500 uppercase tracking-wider font-medium">Real-time Data</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ticker</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Price</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Current Price</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
                                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {portfolio.holdings.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500 text-sm">
                                        No holdings yet. Add your first stock to get started.
                                    </td>
                                </tr>
                            ) : (
                                portfolio.holdings.map((holding: any) => (
                                    <tr key={holding._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs ring-2 ring-white">
                                                    {holding.ticker.substring(0, 2)}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{holding.ticker}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">{holding.quantity}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">${holding.averageBuyPrice.toFixed(2)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900 font-medium">
                                            {/* Placeholder for live price - we would fetch this via the prices endpoint typically */}
                                            $154.20
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900 font-bold">
                                            {/* Placeholder calc */}
                                            ${(holding.quantity * 154.20).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleDeleteHolding(holding._id)}
                                                className="text-gray-400 hover:text-red-600 transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <AddHoldingModal
                isOpen={isHoldingModalOpen}
                portfolioId={id}
                onClose={() => setIsHoldingModalOpen(false)}
                onSuccess={fetchPortfolio}
            />
        </div>
    );
}
