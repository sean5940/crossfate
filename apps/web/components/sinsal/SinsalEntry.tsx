/** 다른 화면에서 신살 찾기로 이어지는 조각이다. 글이 없는 언어에서는 그리지 않는다. */
import type { JSX } from "react";

import { KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { Patch } from "@/components/ui/Patch";
import { SINSAL_ENTRY } from "@/content/sinsal/entry";
import { publicPath } from "@/i18n/public-path";
import { isSinsalLocale } from "@/i18n/sinsal-locales";
import { SINSAL_PATH } from "@/lib/sinsal/paths";

import { CardArt } from "./CardArt";

const ART = ["dohwasal", "cheoneulgwiin"] as const;

export function SinsalEntry({ locale, uxKey, className = "" }: { locale: string; uxKey: string; className?: string }): JSX.Element | null {
  if (!isSinsalLocale(locale)) return null;
  return (
    <div className={`grid bg-(--kr-seam-line) p-[2px] ${className}`}>
      <Patch tone="kr-ottchil-raised" href={publicPath(locale, SINSAL_PATH)} uxKey={uxKey} className="flex items-center gap-4">
        <span className="min-w-0 flex-1">
          <span className={`${KR_BRAND} block underline underline-offset-4`}>{SINSAL_ENTRY.name}</span>
          <span className={`${KR_CAPTION} mt-1 block`}>{SINSAL_ENTRY.note}</span>
        </span>
        {ART.map((slug) => (
          <span key={slug} className="w-12 shrink-0">
            <CardArt slug={slug} sizes="48px" />
          </span>
        ))}
      </Patch>
    </div>
  );
}
