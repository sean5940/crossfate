"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";

/** 브라우저의 인쇄 창을 연다. `data-print-area` 로 감싼 구획만 종이에 나온다(globals.css). */
export function PrintButton({ uxKey, children }: { uxKey: string; children: ReactNode }) {
  return (
    <Button variant="secondary" uxKey={uxKey} data-print-hide="" onClick={() => window.print()} className="max-w-[320px]">
      {children}
    </Button>
  );
}
