import { ImageResponse } from "next/og";

import { crossRead, typeKeyOf } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { birthCellView, buildProfile, luckyItems } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { pageLocale } from "@/i18n/server";
import { OG_SEAM, OgBrandCard, OgFooter, OgPatch, OgSheet } from "@/components/og/kr-og";
import { OgTypeArt } from "@/components/og/og-type-art";
import { OG_TYPE_ART } from "@/lib/design/type-art";
import { typeArtDataUri } from "@/lib/design/type-art-server";
import { KR_COLORS } from "@/lib/newyear/kr-tokens";
import { getReading } from "@/lib/store";
import { newyearOgFonts } from "@/server/newyear/og-fonts";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// alt 는 정적으로만 내보낼 수 있어 기본 언어 문구를 쓴다. 그림 안 글자는 언어를 따른다.
export const alt = getMessages("ko").ui.og.resultAlt;

/**
 * 결과를 공유했을 때 뜨는 그림.
 *
 * 카카오톡이나 메시지에 링크를 붙였을 때 썸네일이 없으면 클릭률이 무너진다.
 * 링크가 아니라 결과가 보여야 한다.
 *
 * 왼쪽 치자 조각에 유형 그림, 오른쪽에 유형 이름과 자기 칸 이름을 잇는다. 자기 칸은 한국어에만 있고 유형 이름보다 작게 쓴다.
 * 색은 한국 판 토큰(`KR_COLORS`)에서만 가져온다. 그림을 못 가져오면 문양으로 물러선다.
 */
export default async function OgImage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  const locale = pageLocale(raw);
  const { ui } = getMessages(locale);
  const t = ui.og;
  const [stored, fonts] = await Promise.all([getReading(id), newyearOgFonts()]);

  if (!stored) return new ImageResponse(<OgBrandCard locale={locale} brand={ui.meta.brand} />, { ...size, fonts });

  const readings = computeAll(stored.input, FIXED_READING_REFERENCE_TIME);
  const cross = crossRead(readings);
  const profile = buildProfile(cross, stored.nickname, locale);
  const lucky = luckyItems(readings, locale);
  const cell = locale === "ko" ? birthCellView(stored.input, locale) : null;
  const { rays, outward } = profile.emblem;
  // 그림을 못 얻어도 응답이 500 이 되지 않게 문양으로 물러선다.
  const artSrc = await typeArtDataUri(typeKeyOf(cross.verdicts)).catch(() => null);

  return new ImageResponse(
    (
      <OgSheet locale={locale}>
        <div style={{ display: "flex", flex: 1, gap: OG_SEAM }}>
          <OgPatch tone="kr-chija" style={{ width: 460, alignItems: "center", justifyContent: "center" }}>
            {artSrc ? <OgTypeArt src={artSrc} {...OG_TYPE_ART.result} /> : <EmblemBars rays={rays} outward={outward} />}
          </OgPatch>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: OG_SEAM }}>
            <OgPatch tone="kr-saemosi" style={{ flex: 1, flexDirection: "column", justifyContent: "center", padding: "0 52px" }}>
              <div style={{ display: "flex", fontSize: profile.typeName.length > 16 ? 60 : 82, lineHeight: 1.2 }}>
                {profile.typeName}
              </div>
              {cell === null ? null : (
                <div style={{ display: "flex", marginTop: 22, fontSize: 42, lineHeight: 1.35, color: KR_COLORS["kr-jjok"] }}>
                  {cell.name}
                </div>
              )}
            </OgPatch>
            <div style={{ display: "flex", height: 150, gap: OG_SEAM }}>
              <OgPatch tone="kr-yeonjjok" style={{ flex: 1, alignItems: "center", padding: "0 44px", fontSize: 30, lineHeight: 1.35 }}>
                {/* Satori 는 자식이 여럿인 상자에 display 를 요구한다. 글과 값을 섞지 말고 한 문자열로 만들어 넘긴다. */}
                {fmt(t.dayLine, { day: weekdayOnly(lucky.dayLabel), keyword: lucky.keyword })}
              </OgPatch>
              <OgPatch tone="kr-yeonssuk" style={{ width: 48 }} />
            </div>
          </div>
        </div>
        <OgFooter line={t.resultFooter} brand={ui.meta.brand} />
      </OgSheet>
    ),
    { ...size, fonts },
  );
}

/**
 * 요일 이름에서 괄호를 뗀다. 태국식 요일은 수요일만 「수요일(밤)」 처럼 태어난 때의 낮밤을 붙인다.
 * 이 그림은 링크를 받은 누구나 보므로 태어난 시각을 짐작할 말을 싣지 않는다.
 */
function weekdayOnly(dayLabel: string): string {
  return dayLabel.replace(/\s*[(（].*$/u, "");
}

/** 그림이 없을 때 쓰는 문양. 갈래를 회전한 막대로 흉내 낸다. */
function EmblemBars({ rays, outward }: { rays: number; outward: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: 300,
        height: 300,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {Array.from({ length: rays }, (_, i) => {
        const angle = (360 / rays) * i;
        const offset = outward ? 92 : 62;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 4,
              height: outward ? 56 : 44,
              background: i % 2 === 0 ? KR_COLORS["kr-ottchil"] : KR_COLORS["kr-hongwha"],
              transform: `rotate(${angle}deg) translateY(-${offset}px)`,
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          width: 128,
          height: 128,
          borderRadius: 999,
          border: `4px solid ${KR_COLORS["kr-ottchil"]}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 66,
          height: 66,
          borderRadius: 999,
          background: KR_COLORS["kr-hongwha"],
        }}
      />
    </div>
  );
}
