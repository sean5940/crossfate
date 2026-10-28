/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-8 이 채운다. 칸 이름은 TASK-0b 의 RECORDS_OK 서술에서 뽑았다(ADR-0011 6절 원문 미수신).
import type { IsoDate, Judgment } from "./measurement";

export interface QueryResearchRow {
  slug: string;
  lang: string;
  targetQuery: string;
  source: string;
  researchedOn: IsoDate;
}

export function parseQueryResearch(markdown: string): readonly QueryResearchRow[] {
  return [];
}

export type MetricId = string;

export type Instrument = string;

// 여섯 쌍은 TASK-8 이 채운다. 스텁은 빈 값이다.
export const METRIC_ROWS: readonly { id: MetricId; instrument: Instrument }[] = [];

export interface WeeklyValueRow {
  metric: MetricId;
  phase: string;
  weekStart: IsoDate;
  value: number;
  measuredOn: IsoDate;
}

export interface WeeklyAverageRow {
  metric: MetricId;
  phase: string;
  average: number;
}

export interface AiCitationRow {
  weekStart: IsoDate;
  query: string;
  engine: string;
  askedOn: IsoDate;
  cited: string;
  citedRef: string;
}

export interface FunnelRow {
  weekStart: IsoDate;
  resultFromBirthInput: string;
  screens: string;
}

export interface JudgmentRow {
  metric: MetricId;
  judgment: Judgment;
  judgedOn: IsoDate;
}

export interface DeployRow {
  finishedAt: string;
  indexing: "on" | "off";
  locales: string;
}

export interface EnglishCheckRow {
  item: string;
  result: string;
  checkedOn: IsoDate;
}

export interface EnglishVisitRow {
  weekStart: IsoDate;
  value: number;
  measuredOn: IsoDate;
}

export interface EnglishJudgmentRow {
  afterAverage: number;
  judgment: Judgment;
  judgedOn: IsoDate;
}

export interface ToolRow {
  tool: string;
  verifiedOn: IsoDate;
  status: string;
  origin: string;
  sitemapUrl: string;
  sitemapStatus: string;
  submittedOn: IsoDate;
}

export interface EdgeSettingRow {
  item: string;
  value: string;
  checkedOn: IsoDate;
}

export interface CrawlerCheckRow {
  userAgent: string;
  page: string;
  status: string;
  checkedOn: IsoDate;
}

export interface SeoRecords {
  queryResearch: readonly QueryResearchRow[];
  deploys: readonly DeployRow[];
  tools: readonly ToolRow[];
  weeklyValues: readonly WeeklyValueRow[];
  weeklyAverages: readonly WeeklyAverageRow[];
  aiCitations: readonly AiCitationRow[];
  funnel: readonly FunnelRow[];
  judgments: readonly JudgmentRow[];
  englishChecks: readonly EnglishCheckRow[];
  englishVisits: readonly EnglishVisitRow[];
  englishJudgments: readonly EnglishJudgmentRow[];
  edgeSettings: readonly EdgeSettingRow[];
  crawlerChecks: readonly CrawlerCheckRow[];
}

export function parseSeoRecords(input: {
  ops: string;
  metrics: string;
  queryResearch: string;
}): SeoRecords {
  return {
    queryResearch: [],
    deploys: [],
    tools: [],
    weeklyValues: [],
    weeklyAverages: [],
    aiCitations: [],
    funnel: [],
    judgments: [],
    englishChecks: [],
    englishVisits: [],
    englishJudgments: [],
    edgeSettings: [],
    crawlerChecks: [],
  };
}

export interface RecordProblem {
  ac: string;
  message: string;
}

export function checkSeoRecords(
  records: SeoRecords,
  options: {
    stage: "baseline" | "judged";
    firstCommitOf: (slug: string, lang: string) => IsoDate | null;
  },
): readonly RecordProblem[] {
  return [];
}
