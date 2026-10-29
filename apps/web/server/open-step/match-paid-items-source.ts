/**
 * 궁합 유료 항목 포트다 (ADR-0001 6절 `MatchPaidItems`·`MatchPaidItemsSource`). 시험이 이 모듈을 대역으로 바꾸는 지점이다.
 *
 * `toMatchPaidItems` 는 궁합 페이지가 쓰던 프로필을 이 포트의 꼴로 바꾼다.
 * 카드는 강점을 먼저 두고 부딪힘을 이어 두며 문장은 카드의 결론 한 줄(`headline`)을 쓴다.
 * 조언은 줄바꿈 하나로 이은 한 문자열이다.
 * 크게 걸리지 않는 카드와 좋고 나쁨을 말하지 않는 카드는 담지 않는다(`MatchCard.kind` 가 두 값뿐이다).
 */

import "server-only";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { buildMatchProfile, buildProfile, fallbackNames } from "@crossfate/narrate";

import { DEFAULT_LOCALE } from "@/i18n/config";
import type { AppLocale } from "@/i18n/config";
import { getMatch, getReading } from "@/lib/store";

export interface MatchCard {
  kind: "strength" | "friction";
  text: string;
}

export interface MatchPaidItems {
  score: number;
  cards: MatchCard[];
  advice: string;
}

export interface MatchPaidItemsSource {
  /** 그 궁합의 유료 항목을 돌려준다. 궁합이 없으면 null 이다. */
  items(subjectId: string, locale?: AppLocale): Promise<MatchPaidItems | null>;
}

/** `toMatchPaidItems` 가 읽는 프로필 부분이다. narrate 의 `MatchProfile` 을 그대로 넘길 수 있다. */
export interface PaidItemsProfile {
  score: number;
  strengths: readonly { headline: string }[];
  frictions: readonly { headline: string }[];
  advice: readonly string[];
}

export function toMatchPaidItems(profile: PaidItemsProfile): MatchPaidItems {
  return {
    score: profile.score,
    cards: [
      ...profile.strengths.map((card): MatchCard => ({ kind: "strength", text: card.headline })),
      ...profile.frictions.map((card): MatchCard => ({ kind: "friction", text: card.headline })),
    ],
    advice: profile.advice.join("\n"),
  };
}

// 궁합 페이지의 `buildMatchProfile` 호출과 같은 순서다.
// 문장 언어는 `DEFAULT_LOCALE` 로 고정한다. 포트에 locale 이 없고 지금 켜진 locale 은 `ko` 하나뿐이다.
async function matchPaidItems(subjectId: string): Promise<MatchPaidItems | null> {
  const match = await getMatch(subjectId);
  if (!match) return null;

  const [a, b] = await Promise.all([getReading(match.a), getReading(match.b)]);
  if (!a || !b) return null;

  const fallback = fallbackNames(DEFAULT_LOCALE);
  const crossA = crossRead(computeAll(a.input));
  const crossB = crossRead(computeAll(b.input));

  const profile = buildMatchProfile(
    matchRead(crossA, crossB),
    { name: a.nickname ?? fallback.first, profile: buildProfile(crossA, a.nickname, DEFAULT_LOCALE) },
    { name: b.nickname ?? fallback.second, profile: buildProfile(crossB, b.nickname, DEFAULT_LOCALE) },
    DEFAULT_LOCALE,
  );

  return toMatchPaidItems(profile);
}

export function getMatchPaidItemsSource(): MatchPaidItemsSource {
  return { items: matchPaidItems };
}
