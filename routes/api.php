<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use App\Http\Controllers\RestaurantController;
use App\Models\Restaurant;
use App\Models\Order;


Route::get('/restaurants/{restaurant}/stats', [RestaurantController::class, 'stats']);
Route::get('/top-restaurants', [RestaurantController::class, 'topByRevenue']);

Route::get('/restaurants', function (Request $request) {
    $query = Restaurant::query();
    var_dump($request);
    if ($request->has('q')) {
        $q = $request->q;
        $query->where('name', 'like', "%{$q}%")
            ->orWhere('location', 'like', "%{$q}%")
            ->orWhere('cuisine', 'like', "%{$q}%");
    }

    return $query->get();
});

Route::get('/orders', fn() => Order::with('items')->get());
