
export default function Filters({ filters, setFilters }) {
    const setField = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

    return (
        <div className="mb-4 p-4 border rounded-lg bg-white shadow-sm">
            <div className="flex gap-4 items-center">
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700">From</label>
                    <input
                        type="date"
                        value={filters.from || ""}
                        onChange={(e) => setField("from", e.target.value)}
                        className="mt-1 p-2 border rounded-md"
                    />
                </div>
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700">To</label>
                    <input
                        type="date"
                        value={filters.to || ""}
                        onChange={(e) => setField("to", e.target.value)}
                        className="mt-1 p-2 border rounded-md"
                    />
                </div>
            </div>
        </div>
    );
}