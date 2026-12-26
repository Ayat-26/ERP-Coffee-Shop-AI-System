<?php

namespace App\Http\Controllers\Api\V1\Product;

use App\Http\Controllers\Controller;
use App\Models\PriceList;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PriceListController extends Controller
{
    /**
     * جلب قوائم الأسعار النشطة للشركة الحالية.
     */
    public function index(Request $request): JsonResponse
    {
        $companyId = (int) $request->user()->company_id;
        $today = now()->toDateString();

        $priceLists = PriceList::query()
            ->where('company_id', $companyId)
            ->where('is_active', true)
            ->where(function ($query) use ($today) {
                $query->whereNull('valid_from')
                    ->orWhereDate('valid_from', '<=', $today);
            })
            ->where(function ($query) use ($today) {
                $query->whereNull('valid_to')
                    ->orWhereDate('valid_to', '>=', $today);
            })
            ->orderByDesc('is_default')
            ->orderBy('price_list_name')
            ->get([
                'price_list_id',
                'price_list_name',
                'currency_code',
                'is_default',
            ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب قوائم الأسعار بنجاح.',
            'data' => [
                'items' => $priceLists,
            ],
        ]);
    }
}
