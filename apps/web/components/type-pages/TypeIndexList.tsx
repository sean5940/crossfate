// 32가지 유형 목록 페이지의 제목·안내·유형 줄(TASK-2). 줄마다 유형 그림을 앞에 두고 유형 키 순서대로 그린다.
import type { JSX } from "react";

import { TYPE_KEYS } from "@crossfate/axes";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { TYPE_ART_FRAME_CLASS } from "@/components/type-art-frame";
import { Link } from "@/components/ui/Link";
import { Patch } from "@/components/ui/Patch";
import type { TypePageLocale } from "@/content/type-pages/locales";
import { typeArtSrc } from "@/lib/design/type-art";
import { typePageHeading, typePagePath, typeTagline } from "@/server/type-pages/type-page-content";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";
import { TYPE_INTRO_UX_KEYS } from "@/server/type-pages/ux-key";

const ROW_LINK_CLASS = "flex min-h-12 items-center justify-between gap-4 py-4 hover:underline";

export function TypeIndexList({ locale }: { locale: TypePageLocale }): JSX.Element {
  return (
    <Patch tone="kr-saemosi" weave>
      <h1 data-ux-key={TYPE_INTRO_UX_KEYS.hubTitle} className={`${KR_HEADLINE} break-keep wrap-break-word`}>
        {TYPE_PAGE_PACKS[locale].ui.hubTitle}
      </h1>
      <p className={`mt-3 ${KR_BODY}`}>{TYPE_PAGE_PACKS[locale].ui.hubLead}</p>
      <ul data-ux-key={TYPE_INTRO_UX_KEYS.hubList} className="mt-6 border-t border-(--kr-seam-line)">
        {TYPE_KEYS.map((typeKey, index) => (
          <li key={typeKey} className="border-b border-(--kr-seam-line)">
            <Link href={typePagePath(typeKey, locale)} data-ux-key={TYPE_INTRO_UX_KEYS.hubTypeLink} className={ROW_LINK_CLASS}>
              {/* 이름이 바로 옆에 있어 그림은 읽어 주지 않는다. 아래쪽 그림은 보일 때 받는다. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={typeArtSrc(typeKey)}
                alt=""
                width={64}
                height={64}
                loading={index < 6 ? "eager" : "lazy"}
                className={`h-16 w-16 shrink-0 ${TYPE_ART_FRAME_CLASS}`}
              />
              <span className="min-w-0 flex-1">
                <span data-ux-key={TYPE_INTRO_UX_KEYS.hubTypeName} className={`block ${KR_BRAND} break-keep`}>
                  {typePageHeading(typeKey, locale)}
                </span>
                <span className={`mt-1 block ${KR_CAPTION} text-(--kr-text-muted) break-keep`}>
                  {typeTagline(typeKey, locale)}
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
