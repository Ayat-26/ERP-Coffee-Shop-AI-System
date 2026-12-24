<?php

namespace App\Http\Controllers\Api\V1\Inventory;

use App\Http\Controllers\Controller;
use App\Models\UnitOfMeasure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UnitOfMeasureController extends Controller
{
    /**
     * جلب وحدات القياس التابعة للشركة الحالية.
     */
    public function index(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $units = UnitOfMeasure::query()
            ->where('company_id', $companyId)
            ->orderBy('uom_name')
            ->get([
                'uom_id',
                'company_id',
                'uom_name',
                'abbreviation',
                'uom_type',
            ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب وحدات القياس بنجاح.',
            'data' => $units,
        ]);
    }
}
