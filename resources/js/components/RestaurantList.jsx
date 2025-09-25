import { useEffect, useState } from "react";

export default function RestaurantList({ onSelect, filters }) {
    const [restaurants, setRestaurants] = useState([]);
    const [q, setQ] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        const fetchRestaurants = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                if (q) params.append("q", q);
                const res = await fetch(`/restaurants?${params}`, {
                    signal: controller.signal,
                });
                const data = await res.json();
                setRestaurants(data.data || data);
            } catch (err) {
                if (err.name !== "AbortError") console.error(err);
            } finally {
                setLoading(false);
            }
        };
        const delayDebounce = setTimeout(fetchRestaurants, 300);
        return () => {
            clearTimeout(delayDebounce);
            controller.abort();
        };
    }, [q, filters]);

    return (
        <div className="p-2 border rounded-lg bg-white shadow-sm">
            <input
                placeholder="Search restaurants..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full mb-2 p-2 border rounded-md"
            />
            {loading ? (
                <div className="text-sm text-gray-500">Loading...</div>
            ) : restaurants.length ? (
                <ul>
                    {restaurants.map((r) => (
                        <li
                            key={r.id}
                            className="p-2 border-b cursor-pointer hover:bg-gray-100"
                            onClick={() => onSelect(r)}
                        >
                            <div className="font-semibold">{r.name}</div>
                            <div className="text-sm text-gray-600">
                                {r.city} — {r.cuisine}
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-sm text-gray-500">No restaurants found.</div>
            )}
        </div>
    );
}