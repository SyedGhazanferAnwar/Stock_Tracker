"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Briefcase, ChevronRight } from 'lucide-react';
import api from '@/services/api';
import AddPortfolioModal from '@/components/AddPortfolioModal';

interface Portfolio {
    _id: string;
    name: string;
    holdings: any[];
}

export default function PortfoliosPage() {
    const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchPortfolios = async () => {
        try {
            setLoading(true);
            const res = await api.get('/portfolios');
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
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Your Portfolios</h1>
                    <p className="text-gray-500">Manage your collections of assets.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 shadow-sm"
                >
                    <Plus size={16} className="mr-2" />
                    Create New
                </button>
            </div>

            <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
                <ul className="divide-y divide-gray-200">
                    {loading ? (
                        <li className="p-6 text-center text-gray-500">Loading portfolios...</li>
                    ) : portfolios.length === 0 ? (
                        <li className="p-12 text-center text-gray-500">
                            <Briefcase className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                            <p>No portfolios found. Create one to get started.</p>
                        </li>
                    ) : (
                        portfolios.map((portfolio) => (
                            <li key={portfolio._id} className="hover:bg-gray-50 transition-colors">
                                <Link href={`/portfolios/${portfolio._id}`} className="block p-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 flex-shrink-0 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                                                <Briefcase size={20} />
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{portfolio.name}</div>
                                                <div className="text-sm text-gray-500">{portfolio.holdings.length} Holdings</div>
                                            </div>
                                        </div>
                                        <ChevronRight className="h-5 w-5 text-gray-400" />
                                    </div>
                                </Link>
                            </li>
                        ))
                    )}
                </ul>
            </div>

            <AddPortfolioModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchPortfolios}
            />
        </div>
    );
}
