import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductTable } from "@/components/admin/product-table";
import { PageSkeleton } from "@/components/ui/page";
import { requireAdmin } from "@/lib/auth";
import { getAllProducts } from "@/server/queries";

export const metadata: Metadata = { title: "Sản phẩm" };

export default function ProductsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProductsContent />
    </Suspense>
  );
}

async function ProductsContent() {
  await requireAdmin();
  return <ProductTable products={await getAllProducts()} />;
}
