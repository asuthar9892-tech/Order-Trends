import { useState } from "react";
import RestaurantList from "./RestaurantList";
import Filters from "./Filters";
import Dashboard from "./Dashboard";

export default function App() {
    const [selected, setSelected] = useState(null);
    const [filters, setFilters] = useState({ from: "", to: "" });

    return (
        <div className="p-4">
            <h1 className="text-2xl mb-4">Restaurants Dashboard</h1>
            <div className="grid grid-cols-4 gap-4">
                {/* Left column: restaurant list */}
                <div className="col-span-1">
                    <RestaurantList onSelect={setSelected} filters={filters} />
                </div>

                {/* Right column: filters + dashboard */}
                <div className="col-span-3">
                    <Filters filters={filters} setFilters={setFilters} />

                    {selected ? (
                        <Dashboard restaurant={selected} filters={filters} />
                    ) : (
                        <div className="p-4 text-gray-500">
                            Select a restaurant to view stats
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
