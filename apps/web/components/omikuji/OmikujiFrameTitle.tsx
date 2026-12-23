/** 뽑기 쪽 화면의 머리줄 왼쪽이다. 뒤로 가기 링크와 화면 이름을 함께 둔다. */

import Link from "next/link";
import type { JSX } from "react";

import { KrIcon } from "@/components/newyear/kr-ui";

export function OmikujiFrameTitle({ title, backHref, backLabel }: { title: string; backHref: string; backLabel: string }): JSX.Element {
  return (
    <div className="flex items-center gap-1">
      <Link href={backHref} prefetch={false} aria-label={backLabel} className="flex size-12 shrink-0 items-center justify-center">
        <KrIcon name="back" size={24} />
      </Link>
      <span className="min-w-0">{title}</span>
    </div>
  );
}
