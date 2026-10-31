/**
 * 리포트·궁합 유료 항목 원천 대체다 (테스트 계획 TC-global-launch-016·017, ADR-0014 6절).
 *
 * open-to-unlock 의 원천 대체 픽스처를 넓혀 쓴다. `locale` 인자가 `'en'` 이면 영어 픽스처(한글 0)를,
 * 아니면(`'ko'` 나 인자 없음) open-to-unlock 의 한국어 픽스처를 그대로 낸다.
 * 영어 픽스처는 한국어 픽스처와 subjectId·섹션 수·카드 수가 같다. 섹션 수로 섞임을 가르는 open-to-unlock 방식이 그대로 선다.
 * 영어 문장도 모든 리포트를 통틀어 한 번씩만 나오고 첫 섹션 셋째 문장에 `"`, `&`, `'` 가 든다.
 *
 * 원천이 어느 locale 로 불렸는지는 `sourceCalls` 에 쌓인다. 시험 머리에서 `resetSourceCalls()` 로 비운다.
 *
 * vi.mock 은 호이스팅 때문에 지원 모듈에서 대신 걸 수 없다. 이 값을 쓰는 시험 파일이 머리에 아래 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/global-launch/ 바로 아래 시험 파일 기준이다.
 * report-content 를 함께 불러오는 시험은 server-only 대체 줄(switch.ts 머리 주석)도 둔다.
 *
 *   vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source")).localizedReportContentSourceModule);
 *   vi.mock("@/server/open-step/match-paid-items-source", async () => (await import("./support/report-source")).localizedMatchPaidItemsSourceModule);
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { AppLocale } from "@/i18n/config";
import type { MatchPaidItems, MatchPaidItemsSource } from "@/server/open-step/match-paid-items-source";
import type { ReportContent, ReportContentSource } from "@/server/open-step/report-content-source";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { FIXTURE_SUBJECTS, fixtureReport } from "../../open-to-unlock/support/fixtures";
import { fixtureMatchPaidItems } from "../../open-to-unlock/support/match-paid-items";

export { FIXTURE_SUBJECTS, MISSING_SUBJECT_ID } from "../../open-to-unlock/support/fixtures";

/** 영어 픽스처다. 한국어 픽스처가 없는 조합이면 null 이다. 부를 때마다 새 사본을 돌려준다. */
export function englishFixtureReport(product: PremiumProduct, subjectId: string): ReportContent | null {
  const korean = fixtureReport(product, subjectId);
  if (korean === null) return null;

  const sections = korean.sections.map((_, index) => {
    const n = index + 1;
    const sentences = [
      `[${subjectId}] Section ${n} opens with a ride on the morning subway.`,
      `[${subjectId}] Section ${n} closes with an evening walk.`,
    ];
    if (n === 1) sentences.push(`[${subjectId}] The story swings between "hurry" & 'ease'.`);
    return { title: `${subjectId} section ${n} title`, body: sentences.join(" ") };
  });

  return { title: `${subjectId} report title`, sections };
}

/** 영어 궁합 유료 항목이다. 궁합 subjectId 가 아니면 null 이다. 부를 때마다 새 사본을 돌려준다. */
export function englishFixtureMatchPaidItems(subjectId: string): MatchPaidItems | null {
  const korean = fixtureMatchPaidItems(subjectId);
  if (korean === null) return null;

  const index = FIXTURE_SUBJECTS["match-deep"].indexOf(subjectId);
  const head = `[${subjectId}]`;
  return {
    score: korean.score,
    cards: [
      { kind: "strength", text: `${head} Pair ${index + 1} checks in first when replies run late.` },
      { kind: "friction", text: `${head} Pair ${index + 1} talks long at the checkout over spending.` },
    ],
    advice: `${head} Pair ${index + 1} agrees on big purchases three days ahead.`,
  };
}

export function localizedFixtureReport(product: PremiumProduct, subjectId: string, locale?: AppLocale): ReportContent | null {
  return locale === "en" ? englishFixtureReport(product, subjectId) : fixtureReport(product, subjectId);
}

export function localizedFixtureMatchPaidItems(subjectId: string, locale?: AppLocale): MatchPaidItems | null {
  return locale === "en" ? englishFixtureMatchPaidItems(subjectId) : fixtureMatchPaidItems(subjectId);
}

/** 영어 픽스처 전부다. 리포트 여섯과 궁합 유료 항목 셋. */
export function allEnglishFixtures(): { reports: ReportContent[]; matchPaidItems: MatchPaidItems[] } {
  const products = Object.keys(FIXTURE_SUBJECTS) as PremiumProduct[];
  return {
    reports: products.flatMap((product) =>
      FIXTURE_SUBJECTS[product].map((subjectId) => englishFixtureReport(product, subjectId) as ReportContent),
    ),
    matchPaidItems: FIXTURE_SUBJECTS["match-deep"].map((subjectId) => englishFixtureMatchPaidItems(subjectId) as MatchPaidItems),
  };
}

export interface SourceCall {
  source: "report" | "match-paid-items";
  subjectId: string;
  locale: AppLocale | undefined;
}

export const sourceCalls: SourceCall[] = [];

export function resetSourceCalls(): void {
  sourceCalls.length = 0;
}

export const localizedReportContentSource: ReportContentSource = {
  report: async (product, subjectId, locale) => {
    sourceCalls.push({ source: "report", subjectId, locale });
    return localizedFixtureReport(product, subjectId, locale);
  },
};

export const localizedMatchPaidItemsSource: MatchPaidItemsSource = {
  items: async (subjectId, locale) => {
    sourceCalls.push({ source: "match-paid-items", subjectId, locale });
    return localizedFixtureMatchPaidItems(subjectId, locale);
  },
};

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. 실제 모듈의 `getReportContentSource` 를 대신한다. */
export const localizedReportContentSourceModule = {
  getReportContentSource: (): ReportContentSource => localizedReportContentSource,
};

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. 실제 모듈의 `getMatchPaidItemsSource` 를 대신한다. */
export const localizedMatchPaidItemsSourceModule = {
  getMatchPaidItemsSource: (): MatchPaidItemsSource => localizedMatchPaidItemsSource,
};
