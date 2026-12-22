/**
 * 첫 화면 기능 입구 목록이다(ADR-0078 2.6). 화면이 있고 그 언어가 열린 기능만 한 줄씩 둔다.
 * 진입 조각 셋보다 물러나 보이게 채움 없이 옅은 조각을 쓴다. 누름은 따로 세지 않는다.
 */
import type { JSX } from "react";

import { KR_BODY, KR_CAPTION } from "@/components/newyear/kr-ui";
import { Patch } from "@/components/ui/Patch";
import type { AppLocale } from "@/i18n/config";
import type { OperatorLocale } from "@/i18n/locale-route";
import { openFeatureEntries } from "@/lib/home/feature-entries";
import { homeFeatureCopy } from "./jogakbo-copy";

export function HomeFeatureList({
  locale,
  open,
}: {
  locale: AppLocale;
  open: readonly OperatorLocale[];
}): JSX.Element | null {
  const entries = openFeatureEntries(locale, open).flatMap((entry) => {
    const copy = homeFeatureCopy(locale, entry);
    return copy === null || entry.uxKey === null ? [] : [{ key: entry.key, href: entry.href, uxKey: entry.uxKey, copy }];
  });
  if (entries.length === 0) return null;
  return (
    <ul
      data-ux-key="ux.crossfate_s3_design_md.01.feature_list"
      className="grid grid-cols-1 gap-[2px] bg-(--kr-seam-line) p-[2px]"
    >
      {entries.map(({ key, href, uxKey, copy }) => (
        <li key={key} className="grid min-w-0">
          <Patch tone="kr-yeonssuk" href={href} uxKey={uxKey} weave className="min-h-14">
            <span data-ux-key={`${uxKey}_name`} className={`${KR_BODY} block font-bold`}>
              {copy.name}
            </span>
            <span data-ux-key={`${uxKey}_desc`} className={`${KR_CAPTION} block`}>
              {copy.desc}
            </span>
          </Patch>
        </li>
      ))}
    </ul>
  );
}
