/**
 * batch 8 의 이번 주 무료 한 줄·상세 자리·구매 범위·홈 화면 안내 시험이 함께 쓰는 도우미다.
 *
 * - `valueOf(settled, what)`: `settle` 결과가 던지지 않았다고 먼저 단언하고 값을 꺼낸다. 던졌으면 `what` 을 적은 assertion 으로 떨어진다.
 * - `weekDeepMessagesFlat()`·`WEEK_DEEP_MESSAGES_CANONICAL`: 이번 주 상세 자리 문구(`periodDeepMessagesKo`)를 칸마다 글자로 편 값과
 *   UXDR-0005 2절·화면 명세 01 의 정본 문구다. 정본 쪽은 `pastItem` 만 글자이고 나머지 칸(epic-20261104 가 「지난 주 자세한 풀이」로 바꾼
 *   `pastHeading` 포함)은 ADR-0029 2.9 에 따라 `periodDeepMessagesKo` 의 기준 주 값을 읽는다. 값이 함수인 칸(`pastItem`)은 `2026-10-05` 로 불러 편다.
 * - `DEEP_AREA_QUERY`: 제목이 `이번 주 상세` 인 `01.deep_area` 를 고르는 질의다(`areaTextByTitle`·`areaItems` 에 넘긴다).
 * - `areaItems(html, query, key)`: 질의로 고른 영역 안 `key` 요소들의 글자를 문서 순서로 낸다. 영역이 없으면 null 이다.
 * - `weekForbidden(matchId, pair, week)`: 그 궁합 그 주의 본문 금지 목록이다(테스트 계획 1절). 상세 풀이 조각, 데이트 코스 문장,
 *   로또 다섯 줄과 그 JSON 배열 꼴을 담고, 무료로 보이는 한 줄 운세·그해 궁합 문장에 든 조각은 뺀다.
 *   본문 재료가 비면 `buildPeriodForbidden` 이 던지므로 부르는 쪽이 `settle` 로 감싼다.
 * - `hasInteractiveInside(html, key)`: 그 Key 첫 요소 안에 `button`·`a` 가 있는지 낸다. 요소가 없으면 null 이다.
 * - `firstBlockText(html)`: 본문 영역(`main`, 없으면 `body`)의 첫 자식 요소 글자다. 없으면 빈 문자열이다.
 * - `followsInDocument(html, earlierKey, laterMatches)`: `earlierKey` 첫 요소가 `laterMatches` 글자를 가진 요소(조상·자손 제외)보다 문서에서 앞인지 낸다.
 *   뒤 요소의 글자는 그 안의 fortune-calendar Key 요소(단계를 열 때 더하는 요소) 글자를 빼고 견준다.
 *   epic-20261104 가 잠긴 궁합 화면에서 그해 궁합 문장을 무료 궁합 구획 안(잠긴 점수와 유료 안내 자리 사이)으로 옮겨서(ADR-0029 2.8)
 *   단계를 연 렌더의 기존 첫 블록 글자에 그 문장이 끼어든다. 그 문장을 걷으면 기존 블록 글자는 단계를 닫았을 때와 글자 그대로 같다.
 *
 * 서버 모듈 대체 `vi.mock` 줄은 시험 파일이 머리에 복사한다. apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { expect } from "vitest";

import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { kstWeekKey } from "@/server/fortune-calendar/kst-period";
import type { FortunePair } from "@/server/fortune-calendar/person-source";
import { formatLottoLine } from "@/server/fortune-calendar/lotto";
import { weeklyDeepSections, weeklyLine } from "@/server/fortune-calendar/weekly-content";
import { computeWeeklyBasis } from "@/server/fortune-calendar/weekly-basis";
import { yearMatchLine } from "@/server/fortune-calendar/year-content";

import { findAllByKey, parseHtml } from "../../open-to-unlock/support/dom-reading";

import { buildPeriodForbidden } from "./forbidden";
import type { PeriodForbidden } from "./forbidden";
import type { Settled } from "./observe";

export function valueOf<T>(settled: Settled<T>, what: string): T {
  expect(settled.ok, `${what} 이 던지지 않아야 한다: ${settled.ok ? "" : String(settled.thrown)}`).toBe(true);
  if (!settled.ok) throw new Error(`${what} 이 던졌다`);
  return settled.value;
}

/** 정본 문구의 출처다. 이번 주 상세 자리 문구 상수(`periodDeepMessagesKo`)의 기준 주(2026-10-12) 값이다. */
const WEEK_DEEP_NOW = periodDeepMessagesKo("week-deep", "2026-10-12", true);

export const DEEP_AREA_QUERY = {
  areaKey: "ux.fortune_calendar.01.deep_area",
  titleKey: "ux.fortune_calendar.01.deep_title",
  title: WEEK_DEEP_NOW.title,
} as const;

export function weekDeepMessagesFlat(): Record<string, string> {
  const messages = periodDeepMessagesKo("week-deep", "2026-10-12", true);
  return {
    title: messages.title,
    intro: messages.notBought.intro,
    contents: messages.notBought.contents.join(" / "),
    buyButton: messages.notBought.buyButton,
    tocHeading: messages.preOpen.tocHeading,
    preOpenNotice: messages.preOpen.preOpenNotice,
    openNotice: messages.preOpen.openNotice,
    openButton: messages.preOpen.openButton,
    opening: messages.preOpen.opening,
    errorServer: messages.preOpen.errorServer,
    errorOffline: messages.preOpen.errorOffline,
    paidNotice: messages.paidNotice,
    pastHeading: messages.pastHeading,
    pastItem: messages.pastItem("2026-10-05"),
  };
}

export const WEEK_DEEP_MESSAGES_CANONICAL: Record<string, string> = {
  title: WEEK_DEEP_NOW.title,
  intro: WEEK_DEEP_NOW.notBought.intro,
  contents: WEEK_DEEP_NOW.notBought.contents.join(" / "),
  buyButton: WEEK_DEEP_NOW.notBought.buyButton,
  tocHeading: WEEK_DEEP_NOW.preOpen.tocHeading,
  preOpenNotice: WEEK_DEEP_NOW.preOpen.preOpenNotice,
  openNotice: WEEK_DEEP_NOW.preOpen.openNotice,
  openButton: WEEK_DEEP_NOW.preOpen.openButton,
  opening: WEEK_DEEP_NOW.preOpen.opening,
  errorServer: WEEK_DEEP_NOW.preOpen.errorServer,
  errorOffline: WEEK_DEEP_NOW.preOpen.errorOffline,
  paidNotice: WEEK_DEEP_NOW.paidNotice,
  pastHeading: WEEK_DEEP_NOW.pastHeading,
  pastItem: "10월 5일 주",
};

export function areaItems(html: string, query: { areaKey: string; titleKey: string; title: string }, key: string): string[] | null {
  const { document, close } = parseHtml(html);
  try {
    for (const area of findAllByKey(document, query.areaKey)) {
      const titleNode = area.querySelector(`[data-ux-key="${query.titleKey}"]`);
      if (titleNode === null || (titleNode.textContent ?? "").trim() !== query.title) continue;
      return Array.from(area.querySelectorAll(`[data-ux-key="${key}"]`), (node) => (node.textContent ?? "").trim());
    }
    return null;
  } finally {
    close();
  }
}

export function weekForbidden(matchId: string, pair: FortunePair, week: string): PeriodForbidden {
  const sections = weeklyDeepSections(pair, matchId, week);
  const basis = computeWeeklyBasis(pair, kstWeekKey(new Date(`${week}T12:00:00+09:00`)));
  const lottoTexts = sections.lotto.map((line) => formatLottoLine(line));
  const lottoJson = sections.lotto.map((line) => JSON.stringify([...line]));
  return buildPeriodForbidden(`${matchId} ${week}`, {
    prose: [sections.reading],
    exact: [sections.dateCourse.text, ...lottoTexts, ...lottoJson],
    free: [weeklyLine(basis), yearMatchLine(pair, Number(week.slice(0, 4)))],
  });
}

export function hasInteractiveInside(html: string, key: string): boolean | null {
  const { document, close } = parseHtml(html);
  try {
    const node = findAllByKey(document, key)[0];
    if (node === undefined) return null;
    return node.querySelector("button, a") !== null;
  } finally {
    close();
  }
}

export function firstBlockText(html: string): string {
  const { document, close } = parseHtml(html);
  try {
    const root = document.querySelector("main") ?? document.body;
    return (root.firstElementChild?.textContent ?? "").trim();
  } finally {
    close();
  }
}

const DOCUMENT_POSITION_FOLLOWING = 4;

/** 단계를 열 때 이 에픽(fortune-calendar)이 더하는 요소의 Key 머리말이다. */
const FORTUNE_CALENDAR_KEY_PREFIX = "ux.fortune_calendar.";

/** 요소의 글자에서 그 안의 fortune-calendar Key 요소 글자를 뺀 값이다. 그런 요소가 없으면 요소 글자 그대로다. */
function textWithoutFortuneCalendar(node: Element): string {
  if (node.querySelector(`[data-ux-key^="${FORTUNE_CALENDAR_KEY_PREFIX}"]`) === null) return (node.textContent ?? "").trim();
  const copy = node.cloneNode(true) as Element;
  for (const added of Array.from(copy.querySelectorAll(`[data-ux-key^="${FORTUNE_CALENDAR_KEY_PREFIX}"]`))) added.remove();
  return (copy.textContent ?? "").trim();
}

export function followsInDocument(html: string, earlierKey: string, laterMatches: string): boolean {
  const { document, close } = parseHtml(html);
  try {
    const earlier = findAllByKey(document, earlierKey)[0];
    if (earlier === undefined || laterMatches === "") return false;
    const later = Array.from(document.body.querySelectorAll("*")).find(
      (node) => !node.contains(earlier) && !earlier.contains(node) && textWithoutFortuneCalendar(node) === laterMatches,
    );
    if (later === undefined) return false;
    return (earlier.compareDocumentPosition(later) & DOCUMENT_POSITION_FOLLOWING) !== 0;
  } finally {
    close();
  }
}
