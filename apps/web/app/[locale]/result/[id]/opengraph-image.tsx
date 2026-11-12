import { ImageResponse } from "next/og";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { buildProfile, luckyItems } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { pageLocale } from "@/i18n/server";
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
 * 오른쪽에는 유형 그림을 둔다. 그림이 없으면 문양으로 물러서는데, Satori 는
 * SVG 요소를 제한적으로만 다뤄서 화면의 문양 컴포넌트를 그대로 쓰지 않고
 * 같은 값으로 막대와 원을 배치해 비슷한 인상을 만든다.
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
            background: "#0d0f16",
            color: "#d8b26a",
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
  const profile = buildProfile(crossRead(readings), stored.nickname, locale);
  const lucky = luckyItems(readings, locale);
  const { hue, rays, outward } = profile.emblem;
  const artSrc = await shareArtSrc(profile.typeArt, await requestOrigin());

  const accent = `hsl(${hue} 70% 62%)`;
  // 색 뒤에 16진 투명도를 붙이는 식("hsl(...)44")은 올바른 색이 아니라
  // 그려지지 않는다. 투명도는 hsla 로 준다.
  const glow = `hsla(${hue}, 60%, 45%, 0.22)`;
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
          background: "#0d0f16",
          backgroundImage: `radial-gradient(circle at 78% 50%, ${glow} 0%, transparent 55%)`,
          color: "#e8e6e1",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 56 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div
              style={{
                fontSize: 22,
                letterSpacing: 10,
                color: "#d8b26a",
                opacity: 0.75,
              }}
            >
              CROSSFATE
            </div>

            <div
              style={{
                marginTop: 22,
                fontSize: nameSize,
                fontWeight: 700,
                color: "#f0dcb0",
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
                color: "#8d93a5",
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
                      border: "1px solid #2a3042",
                      background: "#151824",
                      fontSize: 24,
                      color: "#8d93a5",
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
                border: "2px solid #2a3042",
                boxShadow: "0 24px 70px rgba(0, 0, 0, 0.55)",
              }}
            />
          ) : (
            <EmblemBars accent={accent} rays={rays} outward={outward} />
          )}
        </div>

        <div
          style={{
            marginTop: 52,
            fontSize: 24,
            color: "#8d93a5",
          }}
        >
          {t.resultFooter}
        </div>
      </div>
    ),
    size,
  );
}

/** 그림이 없을 때 쓰는 문양. 갈래를 회전한 막대로 흉내 낸다. */
function EmblemBars({
  accent,
  rays,
  outward,
}: {
  accent: string;
  rays: number;
  outward: boolean;
}) {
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
              background: accent,
              opacity: i % 2 === 0 ? 0.95 : 0.5,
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
          border: `4px solid ${accent}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 66,
          height: 66,
          borderRadius: 999,
          background: accent,
          opacity: 0.5,
        }}
      />
    </div>
  );
}
