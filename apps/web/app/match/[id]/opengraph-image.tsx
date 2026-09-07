import { ImageResponse } from "next/og";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { buildMatchProfile, buildProfile } from "@crossfate/narrate";

import { getMatch, getReading } from "@/lib/store";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "교차운세 궁합 결과";

/**
 * 궁합을 공유했을 때 뜨는 그림.
 *
 * 궁합은 링크를 받은 사람이 열어보는 비율이 개인 결과보다 훨씬 높다.
 * 점수가 썸네일에 보이면 그 비율이 더 오른다.
 */
export default async function MatchOgImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
          교차운세
        </div>
      ),
      size,
    );
  }

  const nameA = a.nickname ?? "먼저 본 사람";
  const nameB = b.nickname ?? "나중에 본 사람";

  const crossA = crossRead(computeAll(a.input));
  const crossB = crossRead(computeAll(b.input));
  const profile = buildMatchProfile(
    matchRead(crossA, crossB),
    { name: nameA, profile: buildProfile(crossA, a.nickname) },
    { name: nameB, profile: buildProfile(crossB, b.nickname) },
  );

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
            gap: 24,
            marginTop: 26,
            fontSize: 44,
            fontWeight: 700,
          }}
        >
          <span>{nameA}</span>
          <span style={{ color: "#8d93a5", fontSize: 32 }}>x</span>
          <span>{nameB}</span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            marginTop: 30,
            color: "#d8b26a",
          }}
        >
          <span style={{ fontSize: 148, fontWeight: 700, lineHeight: 1 }}>
            {profile.score}
          </span>
          <span style={{ fontSize: 40, marginLeft: 8, color: "#8d93a5" }}>점</span>
        </div>

        <div
          style={{ marginTop: 14, fontSize: 40, fontWeight: 700, color: "#f0dcb0" }}
        >
          {profile.grade}
        </div>

        <div
          style={{
            display: "flex",
            gap: 14,
            marginTop: 36,
          }}
        >
          {[
            `잘 맞는 자리 ${profile.strengths.length}`,
            `부딪히는 자리 ${profile.frictions.length}`,
          ].map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                padding: "12px 24px",
                borderRadius: 999,
                border: "1px solid #2a3042",
                background: "#151824",
                fontSize: 24,
                color: "#8d93a5",
              }}
            >
              {chip}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 40, fontSize: 22, color: "#8d93a5" }}>
          네 가지 전통으로 함께 본 궁합
        </div>
      </div>
    ),
    size,
  );
}
