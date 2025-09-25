<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Order extends Model
{
    protected $fillable = ['restaurant_id', 'total_amount', 'placed_at'];
    protected $dates = ['placed_at'];


    public function restaurant(): BelongsTo
    {
        return $this->belongsTo(Restaurant::class);
    }
}
