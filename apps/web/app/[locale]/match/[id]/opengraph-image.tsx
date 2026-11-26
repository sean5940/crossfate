import { ImageResponse } from "next/og";

import { crossRead, typeKeyOf } from "@crossfate/axes";
import { computeBirthReadings } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { buildMatchProfile, buildProfile, fallbackNames } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { pageLocale } from "@/i18n/server";
import { OgTypeArt } from "@/components/og/og-type-art";
import { PASTEL_TOKENS, pastelFade } from "@/lib/design/pastel-tokens";
import { OG_TYPE_ART } from "@/lib/design/type-art";
import { typeArtDataUri } from "@/lib/design/type-art-server";
import { findUnlockedPurchase } from "@/lib/purchase";
import { getMatch, getReading } from "@/lib/store";
import { matchOgReveal } from "@/server/open-step/legacy-body-gate";
import { getReportView } from "@/server/open-step/report-view";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// alt 는 정적으로만 내보낼 수 있어 기본 언어 문구를 쓴다. 그림 안 글자는 언어를 따른다.
export const alt = getMessages("ko").ui.og.matchAlt;

/**
 * 궁합을 공유했을 때 뜨는 그림.
 *
 * 궁합은 링크를 받은 사람이 열어보는 비율이 개인 결과보다 훨씬 높다.
 * 점수가 썸네일에 보이면 그 비율이 더 오른다.
 *
 * 다만 궁합은 점수부터 유료라 아직 구매하지 않은 궁합은 점수 자리를 "??"로
 * 둔다. 미리보기로 점수가 새면 값을 받을 자리가 사라진다. 구매했어도 리포트를
 * 열어보기 전에는 점수 자리를 "??"로 두고 강점·부딪힘 개수 칩을 빼며 등급은 궁합 페이지와 같게 보인다.
 * 리포트를 연 뒤와 무료 기간 기록은 점수·등급·개수를 모두 보인다.
 *
 * 가운데에 점수를 두고 양옆에 두 사람의 유형 그림을 놓는다. 이름은 그림
 * 아래에 둔다. 닉네임이 열두 자까지라 한 줄에 "A x B" 로 늘어놓으면 넘친다.
 *
 * 색은 파스텔 토큰(`PASTEL_TOKENS`)에서만 가져온다(ADR-0029 2.10). 그림은 그 유형의 예전 일러스트 jpg 를
 * 라일락 띠를 두른 원에 둔다(ADR-0051 2.3).
 */
export default async function MatchOgImage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  const locale = pageLocale(raw);
  const { ui } = getMessages(locale);
  const t = ui.og;
  const match = await getMatch(id);
  const [a, b] = match
    ? await Promise.all([getReading(match.a), getReading(match.b)])
    : [null, null];

  if (!match || !a || !b) {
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

  const fallback = fallbackNames(locale);
  const nameA = a.nickname ?? fallback.first;
  const nameB = b.nickname ?? fallback.second;

  const crossA = crossRead(computeBirthReadings(a.input));
  const crossB = crossRead(computeBirthReadings(b.input));
  const profileA = buildProfile(crossA, a.nickname, locale);
  const profileB = buildProfile(crossB, b.nickname, locale);
  const profile = buildMatchProfile(
    matchRead(crossA, crossB),
    { name: nameA, profile: profileA },
    { name: nameB, profile: profileB },
    locale,
  );
  // 점수·등급·개수를 보일지는 궁합 페이지와 같은 갈래 판정에서 나온 한 함수로 정한다.
  // 그림을 못 얻어도 응답이 500 이 되지 않게 번지는 판으로 물러선다.
  const [artA, artB, view, purchase] = await Promise.all([
    typeArtDataUri(typeKeyOf(crossA.verdicts)).catch(() => null),
    typeArtDataUri(typeKeyOf(crossB.verdicts)).catch(() => null),
    getReportView("match-deep", id),
    findUnlockedPurchase("match-deep", id),
  ]);
  const reveal = matchOgReveal(view, purchase);
  // 열기 전(grade)에는 개수 칩도, 총평이 이미 보이는 페이지와 어긋나는 잠금 칩도 그리지 않는다.
  const chips =
    reveal === "full"
      ? [
          fmt(t.strengths, { count: profile.strengths.length }),
          fmt(t.frictions, { count: profile.frictions.length }),
        ]
      : reveal === "none"
        ? [t.matchLockedChip]
        : [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: PASTEL_TOKENS.ink,
          // 빛은 같은 색의 알파 0 으로 끝낸다. `transparent` 로 끝내면 ink 면이 회색으로 탁해진다.
          backgroundImage: `radial-gradient(circle at 15% 0%, ${PASTEL_TOKENS.peach} 0%, ${pastelFade(PASTEL_TOKENS.peach)} 55%), radial-gradient(circle at 90% 10%, ${PASTEL_TOKENS.lilac} 0%, ${pastelFade(PASTEL_TOKENS.lilac)} 55%)`,
          color: PASTEL_TOKENS.text,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 4, color: PASTEL_TOKENS.gold }}>
          {ui.meta.brand}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 40,
            marginTop: 34,
          }}
        >
          <Person name={nameA} typeName={profileA.typeName} src={artA} />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: 380,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                // 점수를 감출 때는 흐린 금색 대신 muted 토큰으로 물러 보이게 한다.
                color: reveal === "full" ? PASTEL_TOKENS.gold : PASTEL_TOKENS.muted,
              }}
            >
              <span style={{ fontSize: 148, fontWeight: 700, lineHeight: 1 }}>
                {reveal === "full" ? String(profile.score) : "??"}
              </span>
              <span style={{ fontSize: 40, marginLeft: 8, color: PASTEL_TOKENS.muted }}>
                {t.points}
              </span>
            </div>

            <div
              style={{ marginTop: 14, fontSize: 40, fontWeight: 700, color: PASTEL_TOKENS.text }}
            >
              {reveal === "none" ? t.matchLocked : profile.grade}
            </div>

            {chips.length > 0 && (
              <div style={{ display: "flex", gap: 12, marginTop: 30 }}>
                {chips.map((chip) => (
                  <div
                    key={chip}
                    style={{
                      display: "flex",
                      padding: "10px 18px",
                      borderRadius: 999,
                      border: `1px solid ${PASTEL_TOKENS.line}`,
                      background: PASTEL_TOKENS.card,
                      fontSize: 20,
                      color: PASTEL_TOKENS.muted,
                    }}
                  >
                    {chip}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Person name={nameB} typeName={profileB.typeName} src={artB} />
        </div>

        <div style={{ marginTop: 40, fontSize: 22, color: PASTEL_TOKENS.muted }}>
          {t.matchFooter}
        </div>
      </div>
    ),
    size,
  );
}

/**
 * 한 사람의 유형 그림과 이름.
 *
 * 그림을 못 가져오면 peach 에서 lilac 으로 번지는 판으로 물러선다.
 */
function Person({
  name,
  typeName,
  src,
}: {
  name: string;
  typeName: string;
  src: string | null;
}) {
  const { diameter } = OG_TYPE_ART.match;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: 280,
      }}
    >
      {src ? (
        <OgTypeArt src={src} {...OG_TYPE_ART.match} />
      ) : (
        <div
          style={{
            borderRadius: 9999,
            display: "flex",
            width: diameter,
            height: diameter,
            backgroundImage: `radial-gradient(circle, ${PASTEL_TOKENS.peach} 0%, ${PASTEL_TOKENS.lilac} 70%)`,
          }}
        />
      )}

      <div
        style={{
          marginTop: 18,
          // 닉네임은 열두 자까지 받는다. 길면 줄여서 한 줄에 담는다.
          fontSize: name.length > 8 ? 22 : 30,
          fontWeight: 700,
          color: PASTEL_TOKENS.text,
        }}
      >
        {name}
      </div>

      <div
        style={{
          marginTop: 6,
          fontSize: 20,
          lineHeight: 1.3,
          color: PASTEL_TOKENS.muted,
          textAlign: "center",
          wordBreak: "keep-all",
        }}
      >
        {typeName}
      </div>
    </div>
  );
}
