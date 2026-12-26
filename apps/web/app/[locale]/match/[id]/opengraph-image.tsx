import type { CSSProperties } from "react";

import { ImageResponse } from "next/og";

import { crossRead, typeKeyOf } from "@crossfate/axes";
import { computeBirthReadings } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { buildMatchProfile, buildProfile, fallbackNames, type Locale } from "@crossfate/narrate";

import { getMessages } from "@/i18n/messages";
import { pageLocale } from "@/i18n/server";
import { OG_SEAM, OgBrandCard, OgFooter, OgNameText, OgPatch, OgSheet } from "@/components/og/kr-og";
import { ogElement } from "@/components/og/og-element";
import { ogPlainImage } from "@/components/og/og-plain-image";
import { OgTypeArt } from "@/components/og/og-type-art";
import { jaPhrases } from "@/lib/copy/ja-phrases";
import { OG_TYPE_ART } from "@/lib/design/type-art";
import { typeArtDataUri } from "@/lib/design/type-art-server";
import { KR_COLORS } from "@/lib/newyear/kr-tokens";
import { findUnlockedPurchase } from "@/lib/purchase";
import { getMatch, getReading } from "@/lib/store";
import { ogNames, ogTitleFonts } from "@/server/newyear/og-fonts";
import { matchOgReveal, type MatchOgReveal } from "@/server/open-step/legacy-body-gate";
import { getReportView } from "@/server/open-step/report-view";
import { isFreeOpen } from "@/server/paid-sale/free-open";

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
 * 무료로 여는 동안에는 점수와 등급과 카드 두 줄(`profile.card`)을 모두 보인다. 링크를 받은 사람도 화면에서 같은 것을 본다.
 * 유료로 돌아가면 구매하지 않은 궁합은 점수 자리를 "??"로 둔다. 미리보기로 점수가 새면 값을 받을 자리가 사라진다.
 * 구매했어도 리포트를 열어보기 전에는 등급만 궁합 페이지와 같게 보인다. 연 뒤와 무료 기간 기록은 모두 보인다.
 *
 * 가운데 큰 모시 조각에 점수를 두고 양옆 조각에 두 사람의 유형 그림을 놓는다. 이름은 그림
 * 아래에 둔다. 닉네임이 열두 자까지라 한 줄에 "A x B" 로 늘어놓으면 넘친다.
 *
 * 색은 한국 판 토큰(`KR_COLORS`)에서만 가져온다.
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
  const [match, titleFonts] = await Promise.all([getMatch(id), ogTitleFonts(locale)]);
  if (titleFonts === null) return ogPlainImage(size);
  const [a, b] = match
    ? await Promise.all([getReading(match.a), getReading(match.b)])
    : [null, null];

  if (!match || !a || !b) return new ImageResponse(ogElement(<OgBrandCard locale={locale} brand={ui.meta.brand} />, titleFonts), { ...size, fonts: titleFonts });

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
  // 그림을 못 얻어도 응답이 500 이 되지 않게 번지는 판으로 물러선다.
  const [drawn, artA, artB, reveal] = await Promise.all([
    ogNames(
      [
        { nickname: a.nickname, fallback: fallback.first },
        { nickname: b.nickname, fallback: fallback.second },
      ],
      locale,
    ),
    typeArtDataUri(typeKeyOf(crossA.verdicts)).catch(() => null),
    typeArtDataUri(typeKeyOf(crossB.verdicts)).catch(() => null),
    revealOf(id),
  ]);
  // 열기 전(grade)에는 카드 줄도, 총평이 이미 보이는 페이지와 어긋나는 잠금 줄도 그리지 않는다.
  const notes = reveal === "full" ? profile.card : reveal === "none" ? [t.matchLockedChip] : [];

  const fonts = [...titleFonts, ...drawn.fonts];

  return new ImageResponse(
    ogElement(
      <OgSheet locale={locale}>
        <div style={{ display: "flex", flex: 1, gap: OG_SEAM }}>
          <Person tone="kr-yeonchija" name={drawn.names[0]!} typeName={profileA.typeName} src={artA} />
          <OgPatch tone="kr-saemosi" style={{ flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                // 점수를 감출 때는 흐린 글자색으로 물러 보이게 한다.
                color: reveal === "full" ? KR_COLORS["kr-hongwha"] : KR_COLORS["kr-ink-muted"],
              }}
            >
              <div style={{ display: "flex", fontSize: 176, lineHeight: 1 }}>
                {reveal === "full" ? String(profile.score) : "??"}
              </div>
              <div style={{ display: "flex", fontSize: 48, marginLeft: 10 }}>
                {t.points}
              </div>
            </div>
            {reveal === "none" ? (
              <div style={{ display: "flex", marginTop: 26, fontSize: 40 }}>{t.matchLocked}</div>
            ) : (
              <OgLine text={profile.grade} locale={locale} style={{ marginTop: 26, fontSize: gradeSize(profile.grade, locale), lineHeight: 1.25 }} />
            )}
            {notes.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, marginTop: 28 }}>
                {notes.map((note) => (
                  <OgLine key={note} text={note} locale={locale} style={{ fontSize: 28, lineHeight: 1.3, color: KR_COLORS["kr-ink-muted"] }} />
                ))}
              </div>
            )}
          </OgPatch>
          <Person tone="kr-yeonjjok" name={drawn.names[1]!} typeName={profileB.typeName} src={artB} />
        </div>
        <OgFooter line={t.matchFooter} brand={ui.meta.brand} />
      </OgSheet>,
      fonts,
    ),
    { ...size, fonts },
  );
}

/** 점수·등급·카드 줄을 보일지 궁합 페이지와 같은 판정으로 정한다. 무료로 여는 동안에는 구매 기록을 보지 않는다. */
async function revealOf(id: string): Promise<MatchOgReveal> {
  if (isFreeOpen()) return "full";
  const [view, purchase] = await Promise.all([getReportView("match-deep", id), findUnlockedPurchase("match-deep", id)]);
  return matchOgReveal(view, purchase);
}

/** 등급 글자의 크기다. 긴 등급은 줄여 조각 안에 두고, 중국어는 낱말 가운데서 나뉘지 않게 한 줄에 담는다. */
function gradeSize(grade: string, locale: Locale): number {
  if (locale === "th" && grade.length > 30) return 30;
  if (locale.startsWith("zh") && grade.length > 9) return 36;
  return grade.length > 16 ? 34 : 44;
}

/**
 * 가운데 조각의 한 줄이다. 조각보다 길면 낱말이나 말마디 사이에서만 줄을 바꾼다.
 * 태국어는 한 줄로 둔다. 그림 도구가 태국어를 나누지 못해 너비를 묶거나 고르게 나누면 글이 오른쪽으로 쏠린다.
 */
function OgLine({ text, locale, style }: { text: string; locale: Locale; style: CSSProperties }) {
  const oneLine = locale === "th";
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", textAlign: "center", ...(!oneLine && { maxWidth: 440 }), ...style }}>
      {jaPhrases(text).map((phrase, i) => (
        <div key={i} style={{ display: "flex", ...(!oneLine && { textWrap: "balance" }) }}>
          {phrase}
        </div>
      ))}
    </div>
  );
}

/** 한 사람의 유형 그림과 이름이다. 그림을 못 가져오면 치자 원으로 물러선다. */
function Person({
  tone,
  name,
  typeName,
  src,
}: {
  tone: "kr-yeonchija" | "kr-yeonjjok";
  name: string;
  typeName: string;
  src: string | null;
}) {
  const { diameter } = OG_TYPE_ART.match;

  return (
    <OgPatch tone={tone} style={{ width: 350, flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 20px" }}>
      {src ? (
        <OgTypeArt src={src} {...OG_TYPE_ART.match} />
      ) : (
        <div style={{ display: "flex", width: diameter, height: diameter, borderRadius: 9999, background: KR_COLORS["kr-chija"] }} />
      )}
      {/* 닉네임은 열두 자까지 받는다. 길면 줄여서 한 줄에 담는다. 한글 열두 자는 28px 이면 안쪽 여백을 넘는다. */}
      <OgNameText style={{ marginTop: 34, fontSize: name.length > 11 ? 25 : name.length > 8 ? 28 : 40 }}>
        {name}
      </OgNameText>
      <div style={{ display: "flex", marginTop: 10, fontSize: 28, lineHeight: 1.3, textAlign: "center", color: KR_COLORS["kr-ink-muted"] }}>
        {typeName}
      </div>
    </OgPatch>
  );
}
