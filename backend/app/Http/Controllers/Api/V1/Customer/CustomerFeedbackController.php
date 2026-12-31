<?php

namespace App\Http\Controllers\Api\V1\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\CustomerFeedback;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CustomerFeedbackController extends Controller
{
    /**
     * عرض آراء العملاء مع البحث والتصفية.
     */
    public function index(Request $request): JsonResponse
    {
        $companyId = auth()->user()->company_id;

       $query = CustomerFeedback::query()
    ->with([
        'customer:customer_id,company_id,customer_no,full_name,phone',
        'branch:branch_id,branch_name',
    ])
    ->where(function ($q) use ($companyId) {
        $q->whereHas('customer', function ($customerQuery) use ($companyId) {
            $customerQuery->where('company_id', $companyId);
        })->orWhere(function ($branchQuery) use ($companyId) {
            $branchQuery->whereNull('customer_id')
                ->whereHas('branch', function ($q) use ($companyId) {
                    $q->where('company_id', $companyId);
                });
        });
    });

        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where(function ($q) use ($search) {
                $q->where('comment', 'ILIKE', "%{$search}%")
                    ->orWhereHas('customer', function ($customerQuery) use ($search) {
                        $customerQuery
                            ->where('full_name', 'ILIKE', "%{$search}%")
                            ->orWhere('phone', 'ILIKE', "%{$search}%");
                    });
            });
        }

        if ($request->filled('rating')) {
            $query->where('rating', $request->rating);
        }

        if ($request->filled('sentiment')) {
            $query->where('sentiment', $request->sentiment);
        }

        if ($request->filled('branch_id')) {
            $query->where('branch_id', $request->branch_id);
        }

        $statsQuery = clone $query;

        $stats = [
            'total' => (clone $statsQuery)->count(),
            'average_rating' => round(
                (float) ((clone $statsQuery)->avg('rating') ?? 0),
                2
            ),
            'positive' => (clone $statsQuery)
                ->where('sentiment', 'POSITIVE')->count(),
            'negative' => (clone $statsQuery)
                ->where('sentiment', 'NEGATIVE')->count(),
            'neutral' => (clone $statsQuery)
                ->where('sentiment', 'NEUTRAL')->count(),
            'mixed' => (clone $statsQuery)
                ->where('sentiment', 'MIXED')->count(),
        ];

        $perPage = min(max((int) $request->input('per_page', 10), 1), 100);

        $feedback = $query
            ->orderByDesc('created_at')
            ->orderByDesc('feedback_id')
            ->paginate($perPage);

        return response()->json([
            'status' => true,
            'message' => 'تم جلب آراء العملاء بنجاح.',
            'data' => [
                'items' => $feedback->items(),
                'pagination' => [
                    'current_page' => $feedback->currentPage(),
                    'last_page' => $feedback->lastPage(),
                    'per_page' => $feedback->perPage(),
                    'total' => $feedback->total(),
                ],
                'stats' => $stats,
            ],
        ]);
    }

    /**
     * عرض رأي محدد.
     */
    public function show(int $feedbackId): JsonResponse
    {
        $feedback = $this->findFeedback($feedbackId);

        return response()->json([
            'status' => true,
            'message' => 'تم جلب رأي العميل بنجاح.',
            'data' => $feedback,
        ]);
    }

    /**
     * إضافة رأي جديد.
     */
    public function store(Request $request): JsonResponse
    {
        $companyId = auth()->user()->company_id;

        $validated = $request->validate([
            'customer_id' => [
                'nullable',
                'integer',
                Rule::exists('pgsql.customers', 'customer_id')
                    ->where('company_id', $companyId),
            ],
            'branch_id' => [
                'nullable',
                'integer',
                Rule::exists('pgsql.branches', 'branch_id')
                    ->where('company_id', $companyId),
            ],
            'rating' => ['nullable', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string'],
            'sentiment' => [
                'nullable',
                Rule::in(['POSITIVE', 'NEGATIVE', 'NEUTRAL', 'MIXED']),
            ],
            'sentiment_score' => ['nullable', 'numeric', 'between:-1,1'],
            'analyzed_at' => ['nullable', 'date'],
        ]);

        $feedback = CustomerFeedback::create($validated);

        return response()->json([
            'status' => true,
            'message' => 'تمت إضافة رأي العميل بنجاح.',
            'data' => $feedback->load([
                'customer:customer_id,company_id,customer_no,full_name,phone',
                'branch:branch_id,branch_name',
            ]),
        ], 201);
    }

    /**
     * تحديث رأي عميل.
     */
    public function update(
        Request $request,
        int $feedbackId
    ): JsonResponse {
        $feedback = $this->findFeedback($feedbackId);
        $companyId = auth()->user()->company_id;

        $validated = $request->validate([
            'customer_id' => [
                'sometimes',
                'nullable',
                'integer',
                Rule::exists('pgsql.customers', 'customer_id')
                    ->where('company_id', $companyId),
            ],
            'branch_id' => [
                'sometimes',
                'nullable',
                'integer',
                Rule::exists('pgsql.branches', 'branch_id')
                    ->where('company_id', $companyId),
            ],
            'rating' => ['sometimes', 'nullable', 'integer', 'between:1,5'],
            'comment' => ['sometimes', 'nullable', 'string'],
            'sentiment' => [
                'sometimes',
                'nullable',
                Rule::in(['POSITIVE', 'NEGATIVE', 'NEUTRAL', 'MIXED']),
            ],
            'sentiment_score' => [
                'sometimes',
                'nullable',
                'numeric',
                'between:-1,1',
            ],
            'analyzed_at' => ['sometimes', 'nullable', 'date'],
        ]);

        $feedback->update($validated);

        return response()->json([
            'status' => true,
            'message' => 'تم تحديث رأي العميل بنجاح.',
            'data' => $feedback->fresh()->load([
                'customer:customer_id,company_id,customer_no,full_name,phone',
                'branch:branch_id,branch_name',
            ]),
        ]);
    }

    /**
     * حذف رأي عميل.
     */
    public function destroy(int $feedbackId): JsonResponse
    {
        $feedback = $this->findFeedback($feedbackId);

        $feedback->delete();

        return response()->json([
            'status' => true,
            'message' => 'تم حذف رأي العميل بنجاح.',
            'data' => null,
        ]);
    }

    /**
     * جلب رأي ضمن نطاق شركة المستخدم.
     */
    private function findFeedback(int $feedbackId): CustomerFeedback
    {
        $companyId = auth()->user()->company_id;

        return CustomerFeedback::query()
            ->with([
                'customer:customer_id,company_id,customer_no,full_name,phone',
                'branch:branch_id,branch_name',
            ])
            ->where(function ($query) use ($companyId) {
                $query->whereHas('customer', function ($customerQuery) use ($companyId) {
                    $customerQuery->where('company_id', $companyId);
                })->orWhere(function ($branchQuery) use ($companyId) {
                    $branchQuery->whereNull('customer_id')
                        ->whereHas('branch', function ($q) use ($companyId) {
                            $q->where('company_id', $companyId);
                        });
                });
            })
            ->findOrFail($feedbackId);
    }
}
