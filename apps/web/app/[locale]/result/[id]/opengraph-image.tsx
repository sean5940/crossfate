import { ImageResponse } from "next/og";

import { crossRead, typeKeyOf } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { buildProfile, luckyItems } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { pageLocale } from "@/i18n/server";
import { PASTEL_TOKENS, pastelFade } from "@/lib/design/pastel-tokens";
import { typeEmblemPath } from "@/lib/design/type-emblems";
import { getReading } from "@/lib/store";
import { requestOrigin, shareArtSrc } from "@/lib/typeArt";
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
 * 색은 파스텔 토큰(`PASTEL_TOKENS`)에서만 가져온다(ADR-0029 2.10). 오른쪽에는 화면과
 * 같은 유형 SVG 를 둔다. 그림을 못 가져오면 문양으로 물러서는데, Satori 는 SVG 요소를
 * 제한적으로만 다뤄서 화면의 문양 컴포넌트를 그대로 쓰지 않고 막대와 원을 배치해
 * 비슷한 인상을 만든다.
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
  const stored = await getReading(id);

  if (!stored) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: PASTEL_TOKENS.ink,
            color: PASTEL_TOKENS.gold,
            fontSize: 48,
          }}
        >
          {ui.meta.brand}
        </div>
      ),
      size,
    );
  }

  const readings = computeAll(stored.input, FIXED_READING_REFERENCE_TIME);
  const cross = crossRead(readings);
  const profile = buildProfile(cross, stored.nickname, locale);
  const lucky = luckyItems(readings, locale);
  const { rays, outward } = profile.emblem;
  const artSrc = await shareArtSrc(typeEmblemPath(typeKeyOf(cross.verdicts)), await requestOrigin());

  // 앞말이 붙은 긴 이름("두 얼굴의 겨울 소나무 까치")이 세 줄로 넘어가지 않게 줄인다.
  const nameSize = profile.typeName.length > 10 ? 60 : 72;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 80px",
          background: PASTEL_TOKENS.ink,
          // 빛은 같은 색의 알파 0 으로 끝낸다. `transparent` 로 끝내면 ink 면이 회색으로 탁해진다.
          backgroundImage: `radial-gradient(circle at 8% 0%, ${PASTEL_TOKENS.peach} 0%, ${pastelFade(PASTEL_TOKENS.peach)} 55%), radial-gradient(circle at 82% 50%, ${PASTEL_TOKENS.lilac} 0%, ${pastelFade(PASTEL_TOKENS.lilac)} 55%)`,
          color: PASTEL_TOKENS.text,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 56 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div
              style={{
                fontSize: 22,
                letterSpacing: 4,
                color: PASTEL_TOKENS.gold,
              }}
            >
              {ui.meta.brand}
            </div>

            <div
              style={{
                marginTop: 22,
                fontSize: nameSize,
                fontWeight: 700,
                color: PASTEL_TOKENS.text,
                lineHeight: 1.1,
                // 한글은 글자마다 줄을 바꿀 수 있어서 "조 / 개"처럼 낱말이 끊긴다.
                wordBreak: "keep-all",
              }}
            >
              {profile.typeName}
            </div>

            <div
              style={{
                marginTop: 20,
                fontSize: 30,
                color: PASTEL_TOKENS.muted,
                lineHeight: 1.4,
              }}
            >
              {/* Satori 는 자식이 여럿인 상자에 display 를 요구한다.
                  글과 값을 섞지 말고 한 문자열로 만들어 넘긴다. */}
              {fmt(t.dayLine, { day: lucky.dayLabel, keyword: lucky.keyword })}
            </div>

            <div style={{ display: "flex", gap: 14, marginTop: 34 }}>
              {[lucky.dayLabel, lucky.planet, fmt(t.luckyColor, { color: lucky.color })].map(
                (chip) => (
                  <div
                    key={chip}
                    style={{
                      display: "flex",
                      padding: "10px 20px",
                      borderRadius: 999,
                      border: `1px solid ${PASTEL_TOKENS.line}`,
                      background: PASTEL_TOKENS.card,
                      fontSize: 24,
                      color: PASTEL_TOKENS.muted,
                    }}
                  >
                    {chip}
                  </div>
                ),
              )}
            </div>
          </div>

          {artSrc ? (
            <img
              src={artSrc}
              alt=""
              width={380}
              height={380}
              style={{
                borderRadius: 28,
                border: `2px solid ${PASTEL_TOKENS.line}`,
              }}
            />
          ) : (
            <EmblemBars rays={rays} outward={outward} />
          )}
        </div>

        <div
          style={{
            marginTop: 52,
            fontSize: 24,
            color: PASTEL_TOKENS.muted,
          }}
        >
          {t.resultFooter}
        </div>
      </div>
    ),
    size,
  );
}

/** 그림이 없을 때 쓰는 문양. 갈래를 회전한 막대로 흉내 낸다. 막대는 gold 와 goldSoft 를 번갈아 쓴다. */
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
              borderRadius: 4,
              background: i % 2 === 0 ? PASTEL_TOKENS.gold : PASTEL_TOKENS.goldSoft,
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
          border: `4px solid ${PASTEL_TOKENS.gold}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 66,
          height: 66,
          borderRadius: 999,
          background: PASTEL_TOKENS.lilac,
        }}
      />
    </div>
  );
}
