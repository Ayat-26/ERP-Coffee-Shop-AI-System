
import { Suspense } from "react";

import ProductVariantsPageClient from "@/components/dashboard/products/variants/ProductVariantsPageClient";

interface ProductVariantsPageProps {
  params: Promise<{
    productId: string;
  }>;
}

interface ProductVariantsContentProps {
  params: Promise<{
    productId: string;
  }>;
}

async function ProductVariantsContent({
  params,
}: ProductVariantsContentProps) {
  const { productId } = await params;
  const id = Number(productId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return (
      <div className="rounded-lg border border-danger/20 bg-danger-light p-4 text-sm text-danger">
        معرف المنتج غير صالح.
      </div>
    );
  }

  return <ProductVariantsPageClient productId={id} />;
}

export default function ProductVariantsPage({
  params,
}: ProductVariantsPageProps) {
  return (
    <Suspense fallback={null}>
      <ProductVariantsContent params={params} />
    </Suspense>
  );
}
