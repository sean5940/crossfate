/**
 * 공유 이미지(ImageResponse)가 함께 쓰는 조각보 부품이다(DESIGN.md 「한국 판」 밝은 판).
 *
 * 받는 사람의 밝기 설정을 알 수 없어 늘 밝은 판이다. 바깥 칸의 바탕이 솔기 색이라 조각 사이 틈이 곧 솔기다.
 * Satori 가 그리므로 자식이 여럿인 상자에는 모두 `display: flex` 를 적는다.
 */
import type { CSSProperties, JSX, ReactNode } from "react";

import type { SupportedLocale } from "@/i18n/config";
import type { KrColorToken } from "@/lib/design/kr-tokens";
import { KR_COLORS } from "@/lib/newyear/kr-tokens";
import { OG_TITLE_LANG } from "@/server/newyear/og-fonts";

/** 솔기 굵기다. */
export const OG_SEAM = 2;

/**
 * 정해진 글은 모두 함렛으로 그린다. 그 글꼴 파일에는 공유 이미지에 나올 수 있는 한국어 글자와 라틴 글자만 있다(`assets/fonts/README.md`).
 * 그 글자가 없는 언어(한국어·영어 밖)는 표식을 달지 않아 기본 글꼴로 그린다.
 */
function titleLang(locale: SupportedLocale): string | undefined {
  return locale === "ko" || locale === "en" ? OG_TITLE_LANG : undefined;
}

export function OgSheet({ locale, children }: { locale: SupportedLocale; children: ReactNode }): JSX.Element {
  return (
    <div
      lang={titleLang(locale)}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: OG_SEAM,
        background: KR_COLORS["kr-seam-day"],
        color: KR_COLORS["kr-ottchil"],
        fontWeight: 700,
        // 띄어쓰기가 없는 언어는 keep-all 이면 줄이 끊기지 않아 칸을 넘친다.
        wordBreak: locale === "ko" || locale === "en" ? "keep-all" : "normal",
      }}
    >
      {children}
    </div>
  );
}

/** 조각 한 장이다. */
export function OgPatch({ tone, style, children }: { tone: KrColorToken; style?: CSSProperties; children?: ReactNode }): JSX.Element {
  return <div style={{ display: "flex", background: KR_COLORS[tone], ...style }}>{children}</div>;
}

/**
 * 별명처럼 무엇이 올지 모르는 글이다. 함렛 부분집합에 없는 글자가 섞이지 않게 기본 글꼴로 그린다.
 */
export function OgFreeText({ locale, style, children }: { locale: SupportedLocale; style?: CSSProperties; children: string }): JSX.Element {
  return (
    <div lang={locale === "ko" ? "ko-KR" : undefined} style={{ display: "flex", ...style }}>
      {children}
    </div>
  );
}

/** 맨 아래 줄이다. 왼쪽은 한 줄 소개, 오른쪽은 홍화 조각에 쓴 서비스 이름이다. */
export function OgFooter({ line, brand }: { line: string; brand: string }): JSX.Element {
  return (
    <div style={{ display: "flex", height: 92, gap: OG_SEAM }}>
      <OgPatch tone="kr-changho" style={{ flex: 1, alignItems: "center", padding: "0 48px", fontSize: line.length > 52 ? 22 : 30 }}>
        {line}
      </OgPatch>
      <OgPatch
        tone="kr-hongwha"
        style={{ alignItems: "center", justifyContent: "center", padding: "0 44px", fontSize: 34, color: KR_COLORS["kr-saemosi"] }}
      >
        {brand}
      </OgPatch>
    </div>
  );
}

/** 결과를 찾지 못했을 때와 그룹처럼 그릴 내용이 없을 때의 카드다. 크기가 다른 조각 사이 치자 한 장에 이름만 둔다. */
export function OgBrandCard({ locale, brand, line }: { locale: SupportedLocale; brand: string; line?: string }): JSX.Element {
  return (
    <OgSheet locale={locale}>
      <div style={{ display: "flex", flex: 1, gap: OG_SEAM }}>
        <div style={{ display: "flex", flexDirection: "column", width: 190, gap: OG_SEAM }}>
          <OgPatch tone="kr-yeonjjok" style={{ height: 250 }} />
          <OgPatch tone="kr-chija-mid" style={{ flex: 1 }} />
          <OgPatch tone="kr-yeonssuk" style={{ height: 120 }} />
        </div>
        <OgPatch tone="kr-chija" style={{ flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 104 }}>{brand}</div>
          {line === undefined ? null : <div style={{ display: "flex", fontSize: 38 }}>{line}</div>}
        </OgPatch>
        <div style={{ display: "flex", flexDirection: "column", width: 130, gap: OG_SEAM }}>
          <OgPatch tone="kr-yeonchija" style={{ height: 160 }} />
          <OgPatch tone="kr-yeonssuk" style={{ height: 210 }} />
          <OgPatch tone="kr-yeonjjok" style={{ flex: 1 }} />
        </div>
      </div>
    </OgSheet>
  );
}
