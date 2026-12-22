import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";

import { krSans, krSeal, krSerif } from "@/components/newyear/fonts";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { krCssVariables, krThemeCss } from "@/lib/newyear/kr-tokens";

/** 입력과 내 결과의 제목이다. 공유로 연 결과처럼 제목이 따로 있는 쪽은 그 쪽의 값이 덮는다. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: newyearCopy((await params).locale === "en" ? "en" : "ko").title };
}

/**
 * 판에 맞지 않는 부품을 숨긴다. 부품이 인라인 `display` 를 달아도 숨도록 `!important` 를 쓴다.
 * 두 질의가 서로의 여집합이라 어느 기기에서나 한 쪽만 보인다.
 */
const THEME_ONLY_CSS =
  "@media not all and (prefers-color-scheme: dark){[data-kr-night-only]{display:none!important}}" +
  "@media (prefers-color-scheme: dark){[data-kr-day-only]{display:none!important}}";

/** 낙관이 한 번 찍히는 움직임이다. 동작 줄이기를 켠 기기에서는 처음부터 찍혀 있다. */
const SEAL_STAMP_CSS =
  "@media (prefers-reduced-motion: no-preference){[data-seal-stamp]{animation:kr-seal-stamp 400ms 1 both}}" +
  "@keyframes kr-seal-stamp{from{transform:scale(1.15);opacity:0}to{transform:scale(1);opacity:1}}";

const NEWYEAR_CSS = krThemeCss("[data-kr-theme]") + THEME_ONLY_CSS + SEAL_STAMP_CSS;

/** 신년 화면을 감싸는 틀이다(ADR-0077 6절). 판은 CSS 로만 갈려 서버 HTML 은 두 판이 같다. */
export default function NewyearLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${krSerif.variable} ${krSans.variable} ${krSeal.variable}`}
      style={krCssVariables() as CSSProperties}
      data-kr-theme=""
    >
      <style>{NEWYEAR_CSS}</style>
      {children}
    </div>
  );
}
