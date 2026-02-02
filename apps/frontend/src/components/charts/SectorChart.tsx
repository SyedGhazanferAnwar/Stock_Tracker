'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface SectorData {
    sector: string;
    value: number;
    count: number;
}

interface SectorChartProps {
    data: SectorData[];
}

const SECTOR_COLORS: Record<string, string> = {
    'Technology': '#3b82f6',
    'Financial Services': '#10b981',
    'Healthcare': '#ef4444',
    'Consumer Cyclical': '#f59e0b',
    'Energy': '#8b5cf6',
    'Industrials': '#06b6d4',
    'Unknown': '#6b7280',
};

export default function SectorChart({ data }: SectorChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No sector data available
            </div>
        );
    }

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
                    <p className="font-semibold">{data.sector}</p>
                    <p className="text-sm">
                        Value: ${data.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-sm text-gray-600">{data.count} stock{data.count > 1 ? 's' : ''}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ sector, percent }) => `${sector} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={SECTOR_COLORS[entry.sector] || SECTOR_COLORS['Unknown']}
                            />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
