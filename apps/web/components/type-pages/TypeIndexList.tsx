// 32가지 유형 목록 페이지의 제목·안내·유형 줄(TASK-2). 줄은 홈 기능 줄과 같은 꼴이고 유형 키 순서대로 그린다.
import Link from "next/link";
import type { JSX } from "react";

import { TYPE_KEYS } from "@crossfate/axes";

import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { typePageHeading, typePagePath, typeTagline } from "@/server/type-pages/type-page-content";
import { TYPE_INTRO_UX_KEYS } from "@/server/type-pages/ux-key";

// 홈 기능 줄(HomeDashboard)의 클래스를 그대로 옮겼다. 그쪽 상수는 내보내지 않는다.
const ROW_LINK_CLASS =
  "flex items-center justify-between gap-4 px-1 py-4 transition-colors hover:bg-[var(--color-card)] focus-visible:bg-[var(--color-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold-soft)]";

export function TypeIndexList(): JSX.Element {
  return (
    <div>
      <h1
        data-ux-key={TYPE_INTRO_UX_KEYS.hubTitle}
        className="font-display text-3xl font-bold leading-snug break-keep wrap-break-word sm:text-4xl"
      >
        {TYPE_PAGE_UI_COPY_KO.hubTitle}
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-[var(--color-muted)]">{TYPE_PAGE_UI_COPY_KO.hubLead}</p>
      <ul data-ux-key={TYPE_INTRO_UX_KEYS.hubList} className="mt-8 border-t border-[var(--color-line)]">
        {TYPE_KEYS.map((typeKey) => (
          <li key={typeKey} className="border-b border-[var(--color-line)]">
            <Link href={typePagePath(typeKey)} data-ux-key={TYPE_INTRO_UX_KEYS.hubTypeLink} className={ROW_LINK_CLASS}>
              <span>
                <span data-ux-key={TYPE_INTRO_UX_KEYS.hubTypeName} className="block font-display text-[17px] font-bold break-keep">
                  {typePageHeading(typeKey)}
                </span>
                <span className="mt-1 block text-[13px] leading-relaxed text-[var(--color-muted)] break-keep">
                  {typeTagline(typeKey, "ko")}
                </span>
              </span>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-[var(--color-muted)]" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 3l5 5-5 5" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
