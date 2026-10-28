/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-8 이 채운다. 칸 이름은 ADR-0011 6절 재승인 원문(웨이브 2)을 따른다.
import type { IsoDate, Judgment } from "./measurement";

export interface QueryResearchRow {
  slug: string;
  lang: "ko" | "en";
  targetQuery: string;
  source: string;
  researchedOn: IsoDate;
}

export function parseQueryResearch(markdown: string): readonly QueryResearchRow[] {
  return [];
}

export type MetricId = "indexed_pages" | "ai_cited_queries" | "search_clicks" | "search_visits";

export type Instrument =
  | "google_search_console"
  | "naver_search_advisor"
  | "ai_citation_check"
  | "cloudflare_web_analytics";

// 여섯 쌍은 TASK-8 이 채운다. 스텁은 빈 값이다.
export const METRIC_ROWS: readonly { metric: MetricId; instrument: Instrument }[] = [];

export interface WeeklyValueRow {
  phase: "baseline" | "after";
  metric: MetricId;
  instrument: Instrument;
  weekStart: IsoDate;
  weekEnd: IsoDate;
  value: number;
  measuredOn: IsoDate;
}

export interface WeeklyAverageRow {
  phase: "baseline" | "after";
  metric: MetricId;
  instrument: Instrument;
  average: number;
}

export interface AiCitationRow {
  phase: "baseline" | "after";
  weekStart: IsoDate;
  query: string;
  engine: "chatgpt" | "perplexity";
  cited: "예" | "아니오";
  citedRef: string;
  askedOn: IsoDate;
}

export interface FunnelRow {
  weekStart: IsoDate;
  guideVisits: number | "볼 수 없음";
  birthInputFromGuide: number | "볼 수 없음";
  resultFromBirthInput: number | "볼 수 없음";
  screens: string;
}

export interface JudgmentRow {
  metric: MetricId;
  instrument: Instrument;
  baselineAverage: number;
  afterAverage: number;
  judgment: Judgment;
  judgedOn: IsoDate;
  note: string;
}

export interface DeployRow {
  name: "A" | "B" | "indexing_off" | "indexing_on" | "locales_change";
  commit: string;
  finishedAt: string;
  indexing: "off" | "on";
  locales: string;
}

export interface EnglishCheckRow {
  check: "page" | "paid_entry" | "result_flow";
  url: string;
  status: number | null;
  htmlLang: string;
  headingMatched: boolean | null;
  paidEntryCount: number | null;
  by: "script" | "browser";
  checkedOn: IsoDate;
}

export interface EnglishVisitRow {
  weekStart: IsoDate;
  weekEnd: IsoDate;
  value: number;
  measuredOn: IsoDate;
}

export interface EnglishJudgmentRow {
  afterAverage: number;
  judgment: Judgment;
  judgedOn: IsoDate;
  note: string;
}

export interface ToolRow {
  tool: "google_search_console" | "naver_search_advisor";
  origin: string;
  verification: "확인됨" | "미확인";
  verifiedOn: IsoDate;
  sitemapUrl: string;
  sitemapStatus: string;
  submittedOn: IsoDate | "";
}

export interface EdgeSettingRow {
  setting: string;
  value: string;
  checkedOn: IsoDate;
}

export interface CrawlerCheckRow {
  userAgent: string;
  url: string;
  status: number;
  titleFound: boolean;
  checkedOn: IsoDate;
}

export interface SeoRecords {
  queries: readonly QueryResearchRow[];
  deploys: readonly DeployRow[];
  tools: readonly ToolRow[];
  edge: readonly EdgeSettingRow[];
  crawler: readonly CrawlerCheckRow[];
  robotsMatch: { matched: boolean; checkedOn: IsoDate } | null;
  weekly: readonly WeeklyValueRow[];
  averages: readonly WeeklyAverageRow[];
  citations: readonly AiCitationRow[];
  funnel: readonly FunnelRow[];
  judgments: readonly JudgmentRow[];
  englishChecks: readonly EnglishCheckRow[];
  englishVisits: readonly EnglishVisitRow[];
  englishJudgment: EnglishJudgmentRow | null;
}

export function parseSeoRecords(files: {
  queryResearch: string;
  opsLog: string;
  metrics: string;
}): SeoRecords {
  return {
    queries: [],
    deploys: [],
    tools: [],
    edge: [],
    crawler: [],
    robotsMatch: null,
    weekly: [],
    averages: [],
    citations: [],
    funnel: [],
    judgments: [],
    englishChecks: [],
    englishVisits: [],
    englishJudgment: null,
  };
}

export interface RecordProblem {
  file: "query-research.md" | "ops-log.md" | "metrics.md";
  line: number | null;
  ac: string;
  message: string;
}

export function checkSeoRecords(
  records: SeoRecords,
  opts: {
    stage: "baseline" | "deployed" | "judged";
    firstCommitOf?: (slug: string, lang: "ko" | "en") => IsoDate | null;
  },
): readonly RecordProblem[] {
  return [];
}
