"use client";

/** 1,000원 소원지를 쓰러 가는 단추다. 방문 통계가 도는 쪽이라 문서를 새로 연다. */
import type { JSX } from "react";

import { Button } from "@/components/ui/Button";

import { openPage } from "./open-page";

export function WishDoor({ label }: { label: string }): JSX.Element {
  return (
    <Button variant="secondary" className="mt-4" onClick={() => openPage("/bell/wish")}>
      {label}
    </Button>
  );
}
