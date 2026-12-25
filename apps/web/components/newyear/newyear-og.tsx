import type { ReactElement } from "react";

import { fillCopy, newyearCopy } from "@/components/newyear/newyear-copy";
import { KR_COLORS } from "@/lib/newyear/kr-tokens";
import { kitAssetOfBranch, kitOgDataUri, type KitAsset } from "@/server/newyear/kit";
import { OG_SEAL_FONT, OG_TITLE_LANG } from "@/server/newyear/og-fonts";
import type { NewyearLocale } from "@/server/newyear/texts";
import type { DdiCard } from "@/server/newyear/view";

/** 조각 사이 솔기의 굵기다. 바깥 칸의 바탕이 솔기 색이라 틈이 곧 솔기다. */
const SEAM = 2;

/**
 * 공유 이미지로 그릴 요소다(ADR-0077 2.5·6절). 밝은 판 조각보 하나다.
 * 그림을 `kitOgDataUri` 로 읽어야 해서 비동기다. Satori 가 비동기 부품을 풀지 못하므로 다 읽은 요소를 낸다.
 */
export async function newyearOgElement(input: {
  locale: NewyearLocale;
  ddi: DdiCard;
  summary: string;
}): Promise<ReactElement> {
  const { locale, ddi, summary } = input;
  const { og: copy, result } = newyearCopy(locale);
  const figure = await kitOgDataUri(kitAssetOfBranch(ddi.branch) as Exclude<KitAsset, "book-tojeong">);

  return (
    // 한국어 판은 제목만 제목 글꼴로 그린다. 영어 판은 글자가 모두 그 글꼴에 있어 가르지 않는다.
    // 그 밖의 언어는 그 글꼴에 글자가 없어 표식을 달지 않고 기본 글꼴로 그린다.
    <div
      lang={locale === "ko" ? "ko-KR" : undefined}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        gap: SEAM,
        background: KR_COLORS["kr-seam-day"],
        color: KR_COLORS["kr-ottchil"],
        fontWeight: 700,
      }}
    >
      <div
        style={{
          width: 420,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          background: KR_COLORS["kr-chija"],
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- 공유 이미지(Satori)는 data URI img 만 그린다 */}
        <img src={figure} width={340} height={340} alt="" />
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 80,
              height: 80,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 2,
              background: KR_COLORS["kr-hongwha"],
              color: KR_COLORS["kr-mosi"],
              fontFamily: OG_SEAL_FONT,
              fontSize: 56,
            }}
          >
            {ddi.hanja}
          </div>
          <div style={{ display: "flex", fontSize: locale === "en" ? 36 : 52 }}>
            {fillCopy(result.ddiName, { name: ddi.name })}
          </div>
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: SEAM }}>
        <div
          lang={locale === "ko" || locale === "en" ? OG_TITLE_LANG : undefined}
          style={{
            height: 190,
            display: "flex",
            alignItems: "center",
            padding: "0 56px",
            background: KR_COLORS["kr-yeonjjok"],
            fontSize: locale === "ko" ? 68 : 52,
          }}
        >
          {copy.title}
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            padding: "0 56px",
            background: KR_COLORS["kr-saemosi"],
            fontSize: 46,
            lineHeight: 1.5,
            wordBreak: locale === "ko" ? "keep-all" : "normal",
          }}
        >
          {summary}
        </div>
        <div
          style={{
            height: 96,
            display: "flex",
            alignItems: "center",
            padding: "0 56px",
            background: KR_COLORS["kr-changho"],
            fontSize: 32,
          }}
        >
          {copy.brand}
        </div>
      </div>
    </div>
  );
}
