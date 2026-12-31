import Link from "next/link";
import { Blossom } from "@/components/sakura";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <Blossom className="mx-auto mb-3 size-16" />
        <h1 className="text-3xl font-bold">Không có trang này</h1>
        <p className="mt-1 mb-5 text-ink-soft">Đường dẫn có thể đã sai hoặc đã đổi.</p>
        <Link href="/" className={buttonClass()}>
          Về trang đặt bánh
        </Link>
      </div>
    </main>
  );
}
