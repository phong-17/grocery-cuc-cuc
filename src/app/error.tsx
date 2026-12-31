"use client";

import { Blossom } from "@/components/sakura";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <Blossom className="mx-auto mb-3 size-16" />
        <h1 className="text-3xl font-bold">Trang này chưa tải được</h1>
        <p className="mt-1 mb-5 text-ink-soft">Bạn thử lại nhé. Nếu vẫn lỗi thì nhắn admin giúp.</p>
        <Button onClick={() => retry()}>Thử lại</Button>
      </div>
    </main>
  );
}
