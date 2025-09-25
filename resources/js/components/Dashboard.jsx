import { useState, useEffect, useMemo } from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer,
} from "recharts";

export default function Dashboard({ restaurant, filters }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!restaurant) return;
        const fetchOrders = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams({ restaurant_id: restaurant.id });
                const res = await fetch(`/orders?${params}`);
                const data = await res.json();
                setOrders(data);
            } catch (err) {
                console.error(err);
                setError("Failed to load orders.");
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [restaurant]);

    const filteredOrders = useMemo(() => {
        return orders.filter((o) => {
            const orderDate = new Date(o.order_time);
            const from = filters.from ? new Date(filters.from) : null;
            const to = filters.to ? new Date(filters.to) : null;
            if (from && orderDate < from) return false;
            if (to && orderDate > to) return false;
            return true;
        });
    }, [orders, filters]);

    const dailyData = useMemo(() => {
        const map = {};
        filteredOrders.forEach((o) => {
            const day = new Date(o.order_time).toISOString().split("T")[0];
            map[day] = (map[day] || 0) + o.order_amount;
        });
        return Object.entries(map)
            .map(([date, total]) => ({ date, total }))
            .sort((a, b) => new Date(a.date) - new Date(b.date));
    }, [filteredOrders]);

    if (loading) return <div className="p-6">Loading…</div>;
    if (error) return <div className="p-6 text-red-500">{error}</div>;
    if (!filteredOrders.length) return <div className="p-6">No orders found.</div>;

    const formatCurrency = (value) =>
        new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);

    return (
        <div className="bg-white p-4 rounded-xl shadow">
            <h2 className="text-xl font-semibold mb-4">
                Orders Dashboard — {restaurant.name}
            </h2>
            <div className="w-full h-64">
                <ResponsiveContainer>
                    <LineChart data={dailyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip formatter={(value) => formatCurrency(value)} />
                        <Line type="monotone" dataKey="total" stroke="#4F46E5" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

