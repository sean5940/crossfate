/**
 * 운영 기록 픽스처다. 정의는 테스트 계획 1절의 `RECORDS_OK` 를 따른다(날짜는 KST, 2026-10-12 가 월요일).
 *
 * 주 시작일은 구현의 `baselineWeeks`·`afterWeeks` 로 계산하지 않고 리터럴로 둔다.
 * 지표 여섯 쌍의 id 는 입력에 없어 `ai_cited_queries` 하나만 실제 이름이고 나머지는 자리 이름이다.
 * 칸 이름은 `server/seo-ops/records.ts` 타입을 따른다. 타입은 `import type` 으로만 가져온다.
 */

import type { AiCitationRow, DeployRow, FunnelRow, SeoRecords, ToolRow, WeeklyAverageRow, WeeklyValueRow } from "@/server/seo-ops/records";

import { PROD_ORIGIN } from "../support/constants";

export const BASELINE_WEEKS = ["2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30"] as const;
export const AFTER_WEEKS = ["2027-02-08", "2027-02-15", "2027-02-22", "2027-03-01"] as const;

export const PHASE_BASELINE = "기준";
export const PHASE_AFTER = "배포 뒤";

export const METRIC_PAIRS = [
  { id: "ai_cited_queries", instrument: "ai-answers" },
  { id: "metric-2", instrument: "search-console" },
  { id: "metric-3", instrument: "search-console" },
  { id: "metric-4", instrument: "search-advisor" },
  { id: "metric-5", instrument: "search-advisor" },
  { id: "metric-6", instrument: "web-analytics" },
] as const;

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

const queryResearch = LANGS.flatMap((lang) =>
  SLUGS.map((slug) => ({
    slug,
    lang,
    targetQuery: `${lang === "ko" ? "한국어" : "영어"} 질문 ${slug} 는 무엇을 묻는가`,
    source: "검색 도구 추천 검색어",
    researchedOn: "2026-10-26",
  })),
);

const deploys: DeployRow[] = [
  { finishedAt: "2026-11-02T15:00:00+09:00", indexing: "off", locales: "ko" },
  { finishedAt: "2026-12-09T14:00:00+09:00", indexing: "on", locales: "ko,en" },
];

const tools: ToolRow[] = [
  { tool: "서치 콘솔", verifiedOn: "2026-11-03", status: "확인됨", origin: PROD_ORIGIN, sitemapUrl: `${PROD_ORIGIN}/sitemap.xml`, sitemapStatus: "성공", submittedOn: "2026-12-09" },
  { tool: "서치어드바이저", verifiedOn: "2026-11-04", status: "확인됨", origin: PROD_ORIGIN, sitemapUrl: `${PROD_ORIGIN}/sitemap.xml`, sitemapStatus: "성공", submittedOn: "2026-12-09" },
];

function valuesOf(id: string, phase: typeof PHASE_BASELINE | typeof PHASE_AFTER): readonly number[] {
  return id === "ai_cited_queries" ? VALUES.ai_cited_queries[phase] : VALUES.default[phase];
}

const phases = [
  { phase: PHASE_BASELINE, weeks: BASELINE_WEEKS },
  { phase: PHASE_AFTER, weeks: AFTER_WEEKS },
] as const;

const weeklyValues: WeeklyValueRow[] = METRIC_PAIRS.flatMap(({ id }) =>
  phases.flatMap(({ phase, weeks }) =>
    weeks.map((weekStart, i) => ({
      metric: id,
      phase,
      weekStart,
      value: valuesOf(id, phase)[i] as number,
      measuredOn: addDays(weekStart, 7),
    })),
  ),
);

const weeklyAverages: WeeklyAverageRow[] = METRIC_PAIRS.flatMap(({ id }) =>
  phases.map(({ phase }) => {
    const values = valuesOf(id, phase);
    return { metric: id, phase, average: values.reduce((a, b) => a + b, 0) / values.length };
  }),
);

/** 그 주 `ai_cited_queries` 값만큼의 서로 다른 검색어가 chatgpt 에서 '예'이고 나머지는 '아니오'다. */
const aiCitations: AiCitationRow[] = phases.flatMap(({ phase, weeks }) =>
  weeks.flatMap((weekStart, week) => {
    const citedCount = valuesOf("ai_cited_queries", phase)[week] as number;
    return ENGINES.flatMap((engine) =>
      queryResearch.map((row, index) => {
        const cited = engine === "chatgpt" && index < citedCount;
        const path = `${row.lang === "ko" ? "" : "/en"}/guides/${row.slug}`;
        return {
          weekStart,
          query: row.targetQuery,
          engine,
          askedOn: addDays(weekStart, 2),
          cited: cited ? "예" : "아니오",
          citedRef: cited ? `${PROD_ORIGIN}${path}` : "",
        };
      }),
    );
  }),
);

const funnel: FunnelRow[] = AFTER_WEEKS.map((weekStart, i) =>
  i === 2
    ? { weekStart, resultFromBirthInput: "볼 수 없음", screens: "Web Analytics › Referrers" }
    : { weekStart, resultFromBirthInput: "볼 수 있음", screens: "" },
);

export const RECORDS_OK: SeoRecords = {
  queryResearch,
  deploys,
  tools,
  weeklyValues,
  weeklyAverages,
  aiCitations,
  funnel,
  judgments: METRIC_PAIRS.map(({ id }) => ({ metric: id, judgment: "성공", judgedOn: "2027-03-09" })),
  englishChecks: [],
  englishVisits: AFTER_WEEKS.map((weekStart, i) => ({ weekStart, value: ENGLISH_VISITS[i] as number, measuredOn: addDays(weekStart, 7) })),
  englishJudgments: [{ afterAverage: 1, judgment: "성공", judgedOn: "2027-03-09" }],
  edgeSettings: [],
  crawlerChecks: [],
};

/** 배포 B 이전에 쌓인 기록이다. 검색어 조사, 배포 A, 사이트맵 제출 전 도구 확인, 기준 네 주와 그 평균만 있다. */
export const RECORDS_BASELINE: SeoRecords = {
  queryResearch,
  deploys: [deploys[0] as DeployRow],
  tools: tools.map((row) => ({ ...row, sitemapStatus: "", submittedOn: "" })),
  weeklyValues: weeklyValues.filter((row) => row.phase === PHASE_BASELINE),
  weeklyAverages: weeklyAverages.filter((row) => row.phase === PHASE_BASELINE),
  aiCitations: [],
  funnel: [],
  judgments: [],
  englishChecks: [],
  englishVisits: [],
  englishJudgments: [],
  edgeSettings: [],
  crawlerChecks: [],
};
