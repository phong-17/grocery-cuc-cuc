import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Blossom, SakuraBackground } from "@/components/sakura";
import { getCurrentUser } from "@/lib/auth";
import { SHOP_NAME } from "@/lib/config";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-10">
      <SakuraBackground />
      <Suspense fallback={null}>
        <RedirectSignedIn />
      </Suspense>
      <main className="relative w-full max-w-md">
        <div className="mb-5 flex items-center justify-center gap-2.5">
          <Blossom className="size-12" />
          <span className="font-display text-3xl font-bold text-petal-700">{SHOP_NAME}</span>
        </div>
        <div className="card p-6 shadow-float md:p-8">{children}</div>
      </main>
    </div>
  );
}

async function RedirectSignedIn() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/");
  return null;
}
