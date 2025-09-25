<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Restaurant;

class RestaurantSeeder extends Seeder
{
    public function run(): void
    {
        $data = json_decode(file_get_contents(database_path('seeders/data/restaurants.json')), true);
        foreach ($data as $item) {
            Restaurant::create($item);
        }
    }
}
