/**
 * 인수 테스트가 쓰는 가짜 리포트다. 문장은 화면 문구가 아니라 시험용이다.
 *
 * 상품마다 subjectId 를 셋 두고, 같은 상품 안에서 섹션 수를 모두 다르게 했다.
 * 다른 subjectId 의 리포트가 섞여 나오면 섹션 수가 달라서 시험이 바로 알아챈다.
 * 목록의 앞쪽 subjectId 가 표준이다.
 *
 * 문장은 모든 리포트를 통틀어 한 번씩만 나온다. 첫 섹션 본문의 셋째 문장에는 `"`, `&`, `'` 가 들어 있다.
 * HTML 로 그려지면 이 문자들이 엔티티로 바뀌어 원문 그대로 검색하면 못 찾기 때문이다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { ReportContent } from "@/server/open-step/report-content-source";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export const FIXTURE_SUBJECTS: Record<PremiumProduct, readonly [string, string, string]> = {
  "luck-deep": ["luck-subject-a", "luck-subject-b", "luck-subject-c"],
  "match-deep": ["match-subject-a", "match-subject-b", "match-subject-c"],
};

/** 리포트가 없는 subjectId 다. */
export const MISSING_SUBJECT_ID = "no-such-subject";

const SECTION_COUNTS: Record<string, number> = {
  "luck-subject-a": 3,
  "luck-subject-b": 2,
  "luck-subject-c": 4,
  "match-subject-a": 4,
  "match-subject-b": 3,
  "match-subject-c": 5,
};

/** 부를 때마다 새 사본을 돌려준다. 상품과 subjectId 가 안 맞으면 null 이다. */
export function fixtureReport(product: PremiumProduct, subjectId: string): ReportContent | null {
  if (!FIXTURE_SUBJECTS[product].includes(subjectId)) return null;

  const sections = Array.from({ length: SECTION_COUNTS[subjectId] }, (_, index) => {
    const n = index + 1;
    const sentences = [
      `[${subjectId}] ${n}번째 섹션은 아침 지하철 이야기로 시작한다.`,
      `[${subjectId}] ${n}번째 섹션은 저녁 산책 이야기로 끝난다.`,
    ];
    if (n === 1) sentences.push(`[${subjectId}] 이야기는 "서두름" & '느긋함' 사이를 오간다.`);
    return { title: `${subjectId} 섹션 ${n} 제목`, body: sentences.join(" ") };
  });

  return { title: `${subjectId} 리포트 제목`, sections };
}

/** 여섯 개 모두다. 상품은 luck-deep 이 먼저이고 subjectId 는 목록 순서다. */
export function allFixtureReports(): ReportContent[] {
  const products = Object.keys(FIXTURE_SUBJECTS) as PremiumProduct[];
  return products.flatMap((product) =>
    FIXTURE_SUBJECTS[product].map((subjectId) => fixtureReport(product, subjectId) as ReportContent),
  );
}
