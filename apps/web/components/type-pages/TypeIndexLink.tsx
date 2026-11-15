// 한국어 유형 페이지와 홈에서 32가지 유형 목록 페이지로 가는 테두리 버튼.
import Link from "next/link";
import type { JSX } from "react";

import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { typeIndexPath } from "@/server/type-pages/type-page-content";

export function TypeIndexLink(props: {
  uxKey: "ux.type_intro_pages_32.01.hub_link" | "ux.type_intro_pages_32.03.hub_link";
  className?: string;
}): JSX.Element {
  const { uxKey, className } = props;
  return (
    <Link
      href={typeIndexPath()}
      data-ux-key={uxKey}
      className={
        className ??
        "mt-6 flex min-h-11 items-center justify-between rounded-full border border-[var(--color-line)] px-5 text-[14px] font-semibold break-keep"
      }
    >
      {TYPE_PAGE_UI_COPY_KO.hubLink}
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-[var(--color-muted)]" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 3l5 5-5 5" />
      </svg>
    </Link>
  );
}
