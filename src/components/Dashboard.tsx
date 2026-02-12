import React, { useEffect, useState } from 'react';
import { useDB } from '../db/provider';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from 'recharts';
import { TrendingUp, CreditCard, ShoppingBag, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { format, startOfDay, endOfDay, subDays } from 'date-fns';

export const Dashboard: React.FC = () => {
    const [data, setData] = useState<any[]>([]);
    const [stats, setStats] = useState({ totalSales: 0, totalExpenses: 0, topItem: '' });
    const [itemStats, setItemStats] = useState<any[]>([]);
    const db = useDB();

    useEffect(() => {
        const fetchStats = async () => {
            const transactions = await db.transactions.find({
                selector: {
                    timestamp: { $gt: startOfDay(subDays(new Date(), 7)).getTime() }
                }
            }).exec();

            setData(transactions);

            // Simple aggregations
            let sales = 0;
            let expenses = 0;
            const count: Record<string, number> = {};

            transactions.forEach((t: any) => {
                if (t.type === 'sale') {
                    sales += t.total;
                    t.items.forEach((i: any) => {
                        count[i.name] = (count[i.name] || 0) + i.qty;
                    });
                } else {
                    expenses += t.total;
                }
            });

            const topItem = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

            setStats({ totalSales: sales, totalExpenses: expenses, topItem });
            setItemStats(Object.entries(count).map(([name, value]) => ({ name, value })));
        };

        fetchStats();

        // Subscribe to changes
        const sub = db.transactions.$.subscribe(() => fetchStats());
        return () => sub.unsubscribe();
    }, [db]);

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    return (
        <div className="dashboard animate-fade-in">
            <header className="page-header">
                <h1>Dashboard</h1>
                <p>Insights for the last 7 days</p>
            </header>

            <div className="stats-grid">
                <div className="stat-card glass">
                    <div className="stat-icon sales">
                        <TrendingUp size={24} />
                    </div>
                    <div className="stat-info">
                        <p>Total Sales</p>
                        <h3>₹{stats.totalSales}</h3>
                    </div>
                    <div className="stat-trend positive">
                        <ArrowUpRight size={16} />
                        <span>12%</span>
                    </div>
                </div>

                <div className="stat-card glass">
                    <div className="stat-icon expenses">
                        <CreditCard size={24} />
                    </div>
                    <div className="stat-info">
                        <p>Total Expenses</p>
                        <h3>₹{stats.totalExpenses}</h3>
                    </div>
                    <div className="stat-trend negative">
                        <ArrowDownRight size={16} />
                        <span>5%</span>
                    </div>
                </div>

                <div className="stat-card glass">
                    <div className="stat-icon items">
                        <ShoppingBag size={24} />
                    </div>
                    <div className="stat-info">
                        <p>Top Seller</p>
                        <h3>{stats.topItem}</h3>
                    </div>
                </div>
            </div>

            <div className="charts-grid">
                <div className="chart-container glass">
                    <h3>Sales Volume by Item</h3>
                    <div className="chart-wrapper">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={itemStats}>
                                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                                <YAxis stroke="#64748b" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ background: '#1e1e1e', border: '1px solid #333' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="chart-container glass">
                    <h3>Item Distribution</h3>
                    <div className="chart-wrapper">
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={itemStats}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {itemStats.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ background: '#1e1e1e', border: '1px solid #333' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};
