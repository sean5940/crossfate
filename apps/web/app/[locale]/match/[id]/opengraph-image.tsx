import { ImageResponse } from "next/og";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { buildMatchProfile, buildProfile, fallbackNames } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { pageLocale } from "@/i18n/server";
import { findUnlockedPurchase } from "@/lib/purchase";
import { getMatch, getReading } from "@/lib/store";
import { requestOrigin, shareArtSrc } from "@/lib/typeArt";
import { paidSummaryVisible } from "@/server/open-step/legacy-body-gate";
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
 * 열어보기 전에는 구매 전과 같은 잠긴 그림을 낸다. 점수는 열어보기를 누르는 순간 제공이
 * 시작되는 유료 항목이라 열기 전에 보이면 그 환불 기준이 흐려진다. 연 궁합은 점수를
 * 보여준다. 연 사람이 링크를 퍼뜨릴 때 미리보기가 눈길을 끈다.
 *
 * 가운데에 점수를 두고 양옆에 두 사람의 유형 그림을 놓는다. 이름은 그림
 * 아래에 둔다. 닉네임이 열두 자까지라 한 줄에 "A x B" 로 늘어놓으면 넘친다.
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

  const fallback = fallbackNames(locale);
  const nameA = a.nickname ?? fallback.first;
  const nameB = b.nickname ?? fallback.second;

  const crossA = crossRead(computeAll(a.input));
  const crossB = crossRead(computeAll(b.input));
  const profileA = buildProfile(crossA, a.nickname, locale);
  const profileB = buildProfile(crossB, b.nickname, locale);
  const profile = buildMatchProfile(
    matchRead(crossA, crossB),
    { name: nameA, profile: profileA },
    { name: nameB, profile: profileB },
    locale,
  );
  const origin = await requestOrigin();
  // 점수·등급을 보일지는 궁합 페이지 위쪽과 같은 함수로 정한다.
  // 연 뒤 구매와 무료 기간 기록은 보이고 열기 전 구매·구매 없음·환불됨은 가려진다.
  const [artA, artB, view, purchase] = await Promise.all([
    shareArtSrc(profileA.typeArt, origin),
    shareArtSrc(profileB.typeArt, origin),
    getReportView("match-deep", id),
    findUnlockedPurchase("match-deep", id),
  ]);
  const unlocked = paidSummaryVisible(view, purchase);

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
          background: "#0d0f16",
          backgroundImage:
            "radial-gradient(circle at 50% 12%, #1e2436 0%, transparent 62%)",
          color: "#e8e6e1",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{ fontSize: 22, letterSpacing: 10, color: "#d8b26a", opacity: 0.75 }}
        >
          CROSSFATE
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 40,
            marginTop: 34,
          }}
        >
          <Person
            name={nameA}
            typeName={profileA.typeName}
            src={artA}
            hue={profileA.emblem.hue}
          />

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
                color: unlocked ? "#d8b26a" : "rgba(216, 178, 106, 0.4)",
              }}
            >
              <span style={{ fontSize: 148, fontWeight: 700, lineHeight: 1 }}>
                {unlocked ? String(profile.score) : "??"}
              </span>
              <span style={{ fontSize: 40, marginLeft: 8, color: "#8d93a5" }}>
                {t.points}
              </span>
            </div>

            <div
              style={{ marginTop: 14, fontSize: 40, fontWeight: 700, color: "#f0dcb0" }}
            >
              {unlocked ? profile.grade : t.matchLocked}
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 30 }}>
              {(unlocked
                ? [
                    fmt(t.strengths, { count: profile.strengths.length }),
                    fmt(t.frictions, { count: profile.frictions.length }),
                  ]
                : [t.matchLockedChip]
              ).map((chip) => (
                <div
                  key={chip}
                  style={{
                    display: "flex",
                    padding: "10px 18px",
                    borderRadius: 999,
                    border: "1px solid #2a3042",
                    background: "#151824",
                    fontSize: 20,
                    color: "#8d93a5",
                  }}
                >
                  {chip}
                </div>
              ))}
            </div>
          </div>

          <Person
            name={nameB}
            typeName={profileB.typeName}
            src={artB}
            hue={profileB.emblem.hue}
          />
        </div>

        <div style={{ marginTop: 40, fontSize: 22, color: "#8d93a5" }}>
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
 * 그림이 없으면 유형 색으로 칠한 판으로 물러선다.
 */
function Person({
  name,
  typeName,
  src,
  hue,
}: {
  name: string;
  typeName: string;
  src: string | null;
  hue: number;
}) {
  const frame = {
    borderRadius: 24,
    border: "2px solid #2a3042",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.55)",
  };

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
        <img src={src} alt="" width={220} height={220} style={frame} />
      ) : (
        <div
          style={{
            ...frame,
            display: "flex",
            width: 220,
            height: 220,
            backgroundImage: `radial-gradient(circle, hsla(${hue}, 70%, 62%, 0.45) 0%, #151824 70%)`,
          }}
        />
      )}

      <div
        style={{
          marginTop: 18,
          // 닉네임은 열두 자까지 받는다. 길면 줄여서 한 줄에 담는다.
          fontSize: name.length > 8 ? 22 : 30,
          fontWeight: 700,
          color: "#e8e6e1",
        }}
      >
        {name}
      </div>

      <div
        style={{
          marginTop: 6,
          fontSize: 20,
          lineHeight: 1.3,
          color: "#8d93a5",
          textAlign: "center",
          wordBreak: "keep-all",
        }}
      >
        {typeName}
      </div>
    </div>
  );
}
