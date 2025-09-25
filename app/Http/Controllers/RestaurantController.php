<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Restaurant;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RestaurantController extends Controller
{
    // GET /api/restaurants
    public function index(Request $request)
    {
        // filters: q, city, cuisine, min_amount, max_amount, hour_from, hour_to, sort, page
        $q = $request->query('q');
        $location = $request->query('location');
        $cuisine = $request->query('cuisine');


        $query = Restaurant::query();


        if ($q) $query->where('name', 'like', "%{$q}%");
        if ($location) $query->where('location', $location);
        if ($cuisine) $query->where('cuisine', $cuisine);


        // simple sorting
        if ($request->query('sort') === 'revenue_desc') {
            // join with aggregated orders for revenue (last 30 days example)
            $query->withSum(['orders as revenue' => function ($q) {
                $q->where('placed_at', '>=', Carbon::now()->subDays(30));
            }], 'total_amount')->orderByDesc('revenue');
        }


        $perPage = (int) $request->query('per_page', 15);
        return $query->paginate($perPage);
    }


    // GET /api/restaurants/{id}/stats?from=YYYY-MM-DD&to=YYYY-MM-DD
    public function stats(Request $request, Restaurant $restaurant)
    {
        $from = Carbon::parse($request->query('from'))->startOfDay();
        $to = Carbon::parse($request->query('to'))->endOfDay();


        // 1) Daily Orders count and daily revenue and avg order value
        $daily = Order::selectRaw("DATE(placed_at) as date, COUNT(*) as orders_count, SUM(total_amount) as revenue, AVG(total_amount) as avg_order_value")
            ->where('restaurant_id', $restaurant->id)
            ->whereBetween('placed_at', [$from, $to])
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // 2) Peak order hour per day
        // For each date, find the hour (0-23) with max orders
        $hourly = Order::selectRaw("DATE(placed_at) as date, HOUR(placed_at) as hour, COUNT(*) as cnt")
            ->where('restaurant_id', $restaurant->id)
            ->whereBetween('placed_at', [$from, $to])
            ->groupBy('date', 'hour')
            ->orderBy('date')
            ->orderByDesc('cnt')
            ->get()
            ->groupBy('date')
            ->map(function ($group) {
                $top = $group->first();
                return [
                    'date' => $top->date,
                    'peak_hour' => (int)$top->hour,
                    'orders_at_peak' => (int)$top->cnt,
                ];
            })->values();


        return response()->json([
            'daily' => $daily,
            'peak_hours' => $hourly,
        ]);
    }


    // POST /api/top-restaurants?from=...&to=...&limit=3
    public function topByRevenue(Request $request)
    {
        $from = Carbon::parse($request->query('from'))->startOfDay();
        $to = Carbon::parse($request->query('to'))->endOfDay();
        $limit = (int)$request->query('limit', 3);


        $top = Restaurant::select('restaurants.*')
            ->join('orders', 'orders.restaurant_id', '=', 'restaurants.id')
            ->whereBetween('orders.placed_at', [$from, $to])
            ->groupBy('restaurants.id')
            ->selectRaw('restaurants.id, restaurants.name, SUM(orders.total_amount) as revenue')
            ->orderByDesc('revenue')
            ->limit($limit)
            ->get();


        return response()->json($top);
    }
}
