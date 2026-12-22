import type { CSSProperties } from "react";
import Link from "next/link";

import en from "@/i18n/en/home-newyear-entry.json";
import ko from "@/i18n/ko/home-newyear-entry.json";
import { krCssVariables, krThemeCss } from "@/lib/newyear/kr-tokens";
import { newyearInputPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 입구 줄을 찾는 속성이다. */
export const NEWYEAR_ENTRY_ATTR = "data-newyear-entry";

const ENTRY_CSS = krThemeCss("[data-newyear-entry]");

/**
 * 첫 화면에서 신년 화면으로 가는 한 줄이다(ADR-0077 6절). 글꼴은 첫 화면 것을 그대로 쓴다.
 * 첫 화면에는 신년 색 변수가 없어 이 줄에만 단다. 스타일은 줄 밖에 둬 줄의 글에 섞이지 않게 한다.
 */
export function NewyearEntryBand({ locale }: { locale: NewyearLocale }) {
  const { label } = (locale === "en" ? en : ko).homeNewyearEntry;
  return (
    <>
      <style>{ENTRY_CSS}</style>
      <Link
        href={newyearInputPath(locale)}
        prefetch={false}
        {...{ [NEWYEAR_ENTRY_ATTR]: "" }}
        style={krCssVariables() as CSSProperties}
        className="mt-4 flex min-h-11 items-center justify-center rounded-[4px] bg-(--kr-piece-2) px-4 py-2.5 text-center text-[15px] font-semibold break-keep text-(--kr-text)"
      >
        {label}
      </Link>
    </>
  );
}
