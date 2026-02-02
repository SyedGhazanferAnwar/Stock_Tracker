"use client";

import { useEffect, useState } from 'react';
import { Plus, TrendingUp, TrendingDown, RefreshCw, AlertCircle, PieChart } from 'lucide-react';
import api from '@/services/api';
import AddPortfolioModal from '@/components/AddPortfolioModal';
import Link from 'next/link';

interface Portfolio {
    _id: string;
    name: string;
    holdings: any[];
    totalValue?: number;
}

export default function DashboardPage() {
    const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchPortfolios = async () => {
        try {
            setLoading(true);
            const res = await api.get('/portfolios');
            // For a real app, we'd augment this with price data here or in the backend
            // We'll trust the simple list for now
            setPortfolios(res.data);
        } catch (error) {
            console.error('Failed to fetch portfolios', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPortfolios();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-500">Welcome back to your financial overview.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all"
                >
                    <Plus size={16} className="mr-2" />
                    New Portfolio
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            ) : portfolios.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="mx-auto h-12 w-12 text-gray-400 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Briefcase size={24} />
                    </div>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No portfolios</h3>
                    <p className="mt-1 text-sm text-gray-500">Get started by creating a new portfolio.</p>
                    <div className="mt-6">
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            <Plus className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                            Create Portfolio
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {portfolios.map((portfolio) => (
                        <Link key={portfolio._id} href={`/portfolios/${portfolio._id}`} className="block group">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow h-full flex flex-col">
                                <div className="flex items-start justify-between">
                                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                        <PieChart size={24} />
                                    </div>
                                    <span className="text-xs font-medium px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                                        {portfolio.holdings.length} Holdings
                                    </span>
                                </div>

                                <div className="mt-4">
                                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                                        {portfolio.name}
                                    </h3>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Click to view detailed analytics and AI insights.
                                    </p>
                                </div>

                                <div className="mt-auto pt-4 flex items-center text-sm font-medium text-blue-600">
                                    View Portfolio &rarr;
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            <AddPortfolioModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchPortfolios}
            />
        </div>
    );
}

// Icon for empty state
function Briefcase({ size, className }: { size?: number, className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
    );
}
