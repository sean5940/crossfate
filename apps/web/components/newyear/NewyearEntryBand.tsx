import type { CSSProperties } from "react";
import Link from "next/link";

import en from "@/i18n/en/home-newyear-entry.json";
import ko from "@/i18n/ko/home-newyear-entry.json";
import { krCssVariables } from "@/lib/newyear/kr-tokens";
import { newyearInputPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 입구 줄을 찾는 속성이다. */
export const NEWYEAR_ENTRY_ATTR = "data-newyear-entry";

/**
 * 첫 화면에서 신년 화면으로 가는 한 줄이다(ADR-0077 6절). 글꼴은 첫 화면 것을 그대로 쓴다.
 * 첫 화면에는 신년 색 변수가 없어 이 줄에만 단다. 첫 화면은 기기 설정과 상관없이 늘 밝은 판이라
 * 판에 따라 바뀌는 역할 변수 대신 밝은 판의 색을 바로 쓴다.
 */
export function NewyearEntryBand({ locale }: { locale: NewyearLocale }) {
  const { label } = (locale === "en" ? en : ko).homeNewyearEntry;
  return (
    <Link
      href={newyearInputPath(locale)}
      prefetch={false}
      {...{ [NEWYEAR_ENTRY_ATTR]: "" }}
      style={krCssVariables() as CSSProperties}
      className="mt-4 flex min-h-11 items-center justify-center rounded-[4px] bg-(--kr-yeonjjok) px-4 py-2.5 text-center text-[15px] font-semibold break-keep text-(--kr-ottchil)"
    >
      {label}
    </Link>
  );
}
