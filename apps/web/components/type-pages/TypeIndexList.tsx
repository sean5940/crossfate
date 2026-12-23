// 32가지 유형 목록 페이지의 제목·안내·유형 줄(TASK-2). 줄은 홈 기능 줄과 같은 꼴이고 유형 키 순서대로 그린다.
import Link from "next/link";
import type { JSX } from "react";

import { TYPE_KEYS } from "@crossfate/axes";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Patch } from "@/components/ui/Patch";
import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { typePageHeading, typePagePath, typeTagline } from "@/server/type-pages/type-page-content";
import { TYPE_INTRO_UX_KEYS } from "@/server/type-pages/ux-key";

const ROW_LINK_CLASS = "flex min-h-12 items-center justify-between gap-4 py-4 hover:underline";

export function TypeIndexList(): JSX.Element {
  return (
    <Patch tone="kr-saemosi" weave>
      <h1 data-ux-key={TYPE_INTRO_UX_KEYS.hubTitle} className={`${KR_HEADLINE} break-keep wrap-break-word`}>
        {TYPE_PAGE_UI_COPY_KO.hubTitle}
      </h1>
      <p className={`mt-3 ${KR_BODY}`}>{TYPE_PAGE_UI_COPY_KO.hubLead}</p>
      <ul data-ux-key={TYPE_INTRO_UX_KEYS.hubList} className="mt-6 border-t border-(--kr-seam-line)">
        {TYPE_KEYS.map((typeKey) => (
          <li key={typeKey} className="border-b border-(--kr-seam-line)">
            <Link href={typePagePath(typeKey)} data-ux-key={TYPE_INTRO_UX_KEYS.hubTypeLink} className={ROW_LINK_CLASS}>
              <span className="min-w-0">
                <span data-ux-key={TYPE_INTRO_UX_KEYS.hubTypeName} className={`block ${KR_BRAND} break-keep`}>
                  {typePageHeading(typeKey)}
                </span>
                <span className={`mt-1 block ${KR_CAPTION} text-(--kr-text-muted) break-keep`}>
                  {typeTagline(typeKey, "ko")}
                </span>
              </span>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-(--kr-text-muted)" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 3l5 5-5 5" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </Patch>
  );
}
