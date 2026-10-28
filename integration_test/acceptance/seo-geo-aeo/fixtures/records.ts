/**
 * 운영 기록 픽스처다. 정의는 테스트 계획 1절의 `RECORDS_OK` 를 따른다(날짜는 KST, 2026-10-12 가 월요일).
 *
 * 주 시작일은 구현의 `baselineWeeks`·`afterWeeks` 로 계산하지 않고 리터럴로 둔다.
 * 지표 여섯 쌍의 짝과 차례는 PRD AC-seo-geo-aeo-026 문장과 ADR-0011 6절 `METRIC_ROWS` 주석(AC-026 순서)을 따른다.
 * 칸 이름은 `server/seo-ops/records.ts` 의 `SeoRecords` 를 따른다. 타입은 `import type` 으로만 가져온다.
 */

import type { AiCitationRow, DeployRow, FunnelRow, JudgmentRow, QueryResearchRow, SeoRecords, ToolRow, WeeklyAverageRow, WeeklyValueRow } from "@/server/seo-ops/records";

import { PROD_ORIGIN } from "../support/constants";

export const BASELINE_WEEKS = ["2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30"] as const;
export const AFTER_WEEKS = ["2027-02-08", "2027-02-15", "2027-02-22", "2027-03-01"] as const;

export const PHASE_BASELINE = "baseline";
export const PHASE_AFTER = "after";

/** 지표 여섯 쌍이다. AC-026 문장 순서: 색인 페이지 수(서치 콘솔·서치어드바이저), 인용 질문 수(AI 인용 측정), 주간 검색 클릭 수(서치 콘솔·서치어드바이저), 주간 검색 유입 방문 수(Cloudflare 방문 통계). */
export const METRIC_PAIRS = [
  { metric: "indexed_pages", instrument: "google_search_console" },
  { metric: "indexed_pages", instrument: "naver_search_advisor" },
  { metric: "ai_cited_queries", instrument: "ai_citation_check" },
  { metric: "search_clicks", instrument: "google_search_console" },
  { metric: "search_clicks", instrument: "naver_search_advisor" },
  { metric: "search_visits", instrument: "cloudflare_web_analytics" },
] as const;

type Pair = (typeof METRIC_PAIRS)[number];

const VALUES = {
  default: { [PHASE_BASELINE]: [3, 4, 4, 4], [PHASE_AFTER]: [10, 12, 12, 14] },
  ai_cited_queries: { [PHASE_BASELINE]: [1, 2, 2, 3], [PHASE_AFTER]: [4, 5, 5, 6] },
} as const;

const ENGLISH_VISITS = [0, 1, 2, 1] as const;

const SLUGS = ["q01", "q02", "q03", "q04", "q05", "q06", "q07", "q08", "q09", "q10"] as const;
const LANGS = ["ko", "en"] as const;
const ENGINES = ["chatgpt", "perplexity"] as const;

/** `YYYY-MM-DD` 에 일수를 더한다. 계산은 UTC 날짜로만 하므로 TZ 와 무관하다. */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** 모든 글의 첫 커밋 날짜다. 인자는 쓰지 않는다. */
export const firstCommitOf = (): string => "2026-10-27";

const queries: QueryResearchRow[] = LANGS.flatMap((lang) =>
  SLUGS.map((slug) => ({
    slug,
    lang,
    targetQuery: `${lang === "ko" ? "한국어" : "영어"} 질문 ${slug} 는 무엇을 묻는가`,
    source: "검색 도구 추천 검색어",
    researchedOn: "2026-10-26",
  })),
);

const deploys: DeployRow[] = [
  { name: "A", commit: "a1b2c3d", finishedAt: "2026-11-02T15:00:00+09:00", indexing: "off", locales: "ko" },
  { name: "B", commit: "b2c3d4e", finishedAt: "2026-12-09T14:00:00+09:00", indexing: "on", locales: "ko,en" },
];

const tools: ToolRow[] = [
  { tool: "google_search_console", verifiedOn: "2026-11-03", verification: "확인됨", origin: PROD_ORIGIN, sitemapUrl: `${PROD_ORIGIN}/sitemap.xml`, sitemapStatus: "성공", submittedOn: "2026-12-09" },
  { tool: "naver_search_advisor", verifiedOn: "2026-11-04", verification: "확인됨", origin: PROD_ORIGIN, sitemapUrl: `${PROD_ORIGIN}/sitemap.xml`, sitemapStatus: "성공", submittedOn: "2026-12-09" },
];

function valuesOf(metric: Pair["metric"], phase: typeof PHASE_BASELINE | typeof PHASE_AFTER): readonly number[] {
  return metric === "ai_cited_queries" ? VALUES.ai_cited_queries[phase] : VALUES.default[phase];
}

const phases = [
  { phase: PHASE_BASELINE, weeks: BASELINE_WEEKS },
  { phase: PHASE_AFTER, weeks: AFTER_WEEKS },
] as const;

const weekly: WeeklyValueRow[] = METRIC_PAIRS.flatMap(({ metric, instrument }) =>
  phases.flatMap(({ phase, weeks }) =>
    weeks.map((weekStart, i) => ({
      phase,
      metric,
      instrument,
      weekStart,
      weekEnd: addDays(weekStart, 6),
      value: valuesOf(metric, phase)[i] as number,
      measuredOn: addDays(weekStart, 7),
    })),
  ),
);

const average = (values: readonly number[]): number => values.reduce((a, b) => a + b, 0) / values.length;

const averages: WeeklyAverageRow[] = METRIC_PAIRS.flatMap(({ metric, instrument }) =>
  phases.map(({ phase }) => ({ phase, metric, instrument, average: average(valuesOf(metric, phase)) })),
);

/** 그 주 `ai_cited_queries` 값만큼의 서로 다른 검색어가 chatgpt 에서 '예'이고 나머지는 '아니오'다. */
const citations: AiCitationRow[] = phases.flatMap(({ phase, weeks }) =>
  weeks.flatMap((weekStart, week) => {
    const citedCount = valuesOf("ai_cited_queries", phase)[week] as number;
    return ENGINES.flatMap((engine) =>
      queries.map((row, index) => {
        const cited = engine === "chatgpt" && index < citedCount;
        const path = `${row.lang === "ko" ? "" : "/en"}/guides/${row.slug}`;
        return {
          phase,
          weekStart,
          query: row.targetQuery,
          engine,
          askedOn: addDays(weekStart, 2),
          cited: cited ? ("예" as const) : ("아니오" as const),
          citedRef: cited ? `${PROD_ORIGIN}${path}` : "",
        };
      }),
    );
  }),
);

const funnel: FunnelRow[] = AFTER_WEEKS.map((weekStart, i) =>
  i === 2
    ? { weekStart, guideVisits: 22, birthInputFromGuide: 10, resultFromBirthInput: "볼 수 없음", screens: "Web Analytics › Referrers" }
    : { weekStart, guideVisits: 20 + i, birthInputFromGuide: 8 + i, resultFromBirthInput: 5 + i, screens: "" },
);

const judgments: JudgmentRow[] = METRIC_PAIRS.map(({ metric, instrument }) => ({
  metric,
  instrument,
  baselineAverage: average(valuesOf(metric, PHASE_BASELINE)),
  afterAverage: average(valuesOf(metric, PHASE_AFTER)),
  judgment: "성공",
  judgedOn: "2027-03-09",
  note: "",
}));

export const RECORDS_OK: SeoRecords = {
  queries,
  deploys,
  tools,
  edge: [],
  crawler: [],
  robotsMatch: null,
  weekly,
  averages,
  citations,
  funnel,
  judgments,
  englishChecks: [],
  englishVisits: AFTER_WEEKS.map((weekStart, i) => ({
    weekStart,
    weekEnd: addDays(weekStart, 6),
    value: ENGLISH_VISITS[i] as number,
    measuredOn: addDays(weekStart, 7),
  })),
  englishJudgment: { afterAverage: 1, judgment: "성공", judgedOn: "2027-03-09", note: "" },
};

/**
 * 원문 1절: RECORDS_OK 에서 배포 뒤 주별 값·주 평균·AI 인용·이어짐·판정·영어 유입·영어 판정을 뺀 것이다.
 * 배포(A·B)·도구·검색어 조사·기준 네 주(주별 값·주 평균·AI 인용)는 RECORDS_OK 그대로 둔다.
 */
export const RECORDS_BASELINE: SeoRecords = {
  queries,
  deploys,
  tools,
  edge: [],
  crawler: [],
  robotsMatch: null,
  weekly: weekly.filter((row) => row.phase === PHASE_BASELINE),
  averages: averages.filter((row) => row.phase === PHASE_BASELINE),
  citations: citations.filter((row) => row.phase === PHASE_BASELINE),
  funnel: [],
  judgments: [],
  englishChecks: [],
  englishVisits: [],
  englishJudgment: null,
};
