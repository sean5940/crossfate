/** 뽑기 쪽 화면의 머리줄 왼쪽이다. 뒤로 가기 링크와 화면 이름을 함께 둔다. 아주 좁은 폭에서는 화살표를 본문 왼쪽 끝에 맞춰 언어 고르기가 두 줄이 되지 않게 한다. */

import Link from "next/link";
import type { JSX } from "react";

import { KrIcon } from "@/components/newyear/kr-ui";

export function OmikujiFrameTitle({ title, backHref, backLabel }: { title: string; backHref: string; backLabel: string }): JSX.Element {
  return (
    <div className="flex items-center gap-1 max-[379px]:-ml-3">
      <Link href={backHref} prefetch={false} aria-label={backLabel} className="flex size-12 shrink-0 items-center justify-center">
        <KrIcon name="back" size={24} />
      </Link>
      <span className="min-w-0">{title}</span>
    </div>
  );
}
