/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-8 이 채운다. 칸 이름은 ADR-0011 6절 재승인 원문(웨이브 2)을 따른다.
import type { IsoDate, Judgment } from "./measurement.ts";

/** 절 제목마다 표 머리 행의 열 이름이다. 파서가 이 이름으로 칸을 찾고, 기록 양식 머리도 이 글자와 같아야 한다. */
export const SECTION_COLUMNS = {
  "검색어 조사": ["slug", "lang", "target_query", "source", "researched_on"],
  배포: ["name", "commit", "finished_at", "indexing", "locales"],
  "검색 도구": ["tool", "origin", "verification", "verified_on", "sitemap_url", "sitemap_status", "submitted_on"],
  "앞단 설정": ["setting", "value", "checked_on"],
  "크롤러 확인": ["user_agent", "url", "status", "title_found", "checked_on"],
  "robots 대조": ["matched", "checked_on"],
  미리보기: ["item", "result", "checked_on"],
  "영어 확인": ["check", "url", "status", "html_lang", "heading_matched", "paid_entry_count", "by", "checked_on"],
  "주별 값": ["phase", "metric", "instrument", "week_start", "week_end", "value", "measured_on"],
  "주 평균": ["phase", "metric", "instrument", "average"],
  "AI 인용": ["phase", "week_start", "query", "engine", "cited", "cited_ref", "asked_on"],
  이어짐: ["week_start", "guide_visits", "birth_input_from_guide", "result_from_birth_input", "screens"],
  판정: ["metric", "instrument", "baseline_average", "after_average", "judgment", "judged_on", "note"],
  "영어 유입": ["week_start", "week_end", "value", "measured_on"],
  "영어 판정": ["after_average", "judgment", "judged_on", "note"],
} as const satisfies Record<string, readonly string[]>;

type Row = Record<string, string>;

const isSeparator = (cells: readonly string[]) => cells.every((c) => /^:?-+:?$/.test(c));

function splitCells(line: string): string[] {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
}

/**
 * `## 제목` 아래 첫 표만 절 이름 → 행 목록으로 읽는다. 제목 앞의 표는 키 `""` 이다.
 * 칸은 열 순서가 아니라 머리 행 이름으로 찾는다.
 */
function readTables(markdown: string): Map<string, Row[]> {
  const tables = new Map<string, Row[]>();
  const done = new Set<string>();
  let section = "";
  let header: string[] | null = null;
  const closeTable = () => {
    if (header) done.add(section);
    header = null;
  };
  for (const line of markdown.split("\n")) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      closeTable();
      section = heading[1]!;
      continue;
    }
    if (!line.trim().startsWith("|")) {
      closeTable();
      continue;
    }
    if (done.has(section)) continue;
    const cells = splitCells(line);
    if (!header) {
      header = cells;
      tables.set(section, []);
    } else if (!isSeparator(cells)) {
      const row: Row = {};
      header.forEach((name, i) => void (row[name] = cells[i] ?? ""));
      tables.get(section)!.push(row);
    }
  }
  return tables;
}

const cell = (row: Row, name: string): string => row[name] ?? "";
/** 해당 없는 칸 `-` 는 문자열 칸에서 빈 문자열이다. */
const text = (row: Row, name: string): string => (cell(row, name) === "-" ? "" : cell(row, name));
/** 못 읽는 숫자는 NaN 으로 두어 검사기가 문제로 낸다. */
const num = (row: Row, name: string): number => (cell(row, name) === "" ? Number.NaN : Number(cell(row, name)));
const numOrNull = (row: Row, name: string): number | null => (cell(row, name) === "-" ? null : num(row, name));
const boolOrNull = (row: Row, name: string): boolean | null => {
  const value = cell(row, name);
  return value === "예" ? true : value === "아니오" ? false : null;
};
const asIs = <T>(row: Row, name: string): T => cell(row, name) as T;
/** 숫자 또는 `볼 수 없음`. 빈 칸은 빈 문자열로 남겨 검사기가 잡는다. */
const countOrNote = (row: Row, name: string): number | "볼 수 없음" => {
  const value = cell(row, name);
  return value === "" || value === "볼 수 없음" ? (value as never) : Number(value);
};

export interface QueryResearchRow {
  slug: string;
  lang: "ko" | "en";
  targetQuery: string;
  source: string;
  researchedOn: IsoDate;
}

export function parseQueryResearch(markdown: string): readonly QueryResearchRow[] {
  const rows = [...readTables(markdown).values()][0] ?? [];
  return rows.map((row) => ({
    slug: cell(row, "slug"),
    lang: asIs<"ko" | "en">(row, "lang"),
    targetQuery: cell(row, "target_query"),
    source: cell(row, "source"),
    researchedOn: cell(row, "researched_on"),
  }));
}

export type MetricId = "indexed_pages" | "ai_cited_queries" | "search_clicks" | "search_visits";

export type Instrument =
  | "google_search_console"
  | "naver_search_advisor"
  | "ai_citation_check"
  | "cloudflare_web_analytics";

/** 지표 여섯 쌍이다. AC-026 문장 순서를 따른다. */
export const METRIC_ROWS: readonly { metric: MetricId; instrument: Instrument }[] = [
  { metric: "indexed_pages", instrument: "google_search_console" },
  { metric: "indexed_pages", instrument: "naver_search_advisor" },
  { metric: "ai_cited_queries", instrument: "ai_citation_check" },
  { metric: "search_clicks", instrument: "google_search_console" },
  { metric: "search_clicks", instrument: "naver_search_advisor" },
  { metric: "search_visits", instrument: "cloudflare_web_analytics" },
];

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
  const log = readTables(files.opsLog);
  const metrics = readTables(files.metrics);
  const rowsOf = (tables: Map<string, Row[]>, section: string): Row[] => tables.get(section) ?? [];

  const robots = rowsOf(log, "robots 대조")[0];
  const englishJudgment = rowsOf(metrics, "영어 판정")[0];

  return {
    queries: parseQueryResearch(files.queryResearch),
    deploys: rowsOf(log, "배포").map((r) => ({
      name: asIs<DeployRow["name"]>(r, "name"),
      commit: cell(r, "commit"),
      finishedAt: cell(r, "finished_at"),
      indexing: asIs<DeployRow["indexing"]>(r, "indexing"),
      locales: cell(r, "locales"),
    })),
    tools: rowsOf(log, "검색 도구").map((r) => ({
      tool: asIs<ToolRow["tool"]>(r, "tool"),
      origin: cell(r, "origin"),
      verification: asIs<ToolRow["verification"]>(r, "verification"),
      verifiedOn: cell(r, "verified_on"),
      sitemapUrl: text(r, "sitemap_url"),
      sitemapStatus: text(r, "sitemap_status"),
      submittedOn: text(r, "submitted_on"),
    })),
    edge: rowsOf(log, "앞단 설정").map((r) => ({
      setting: cell(r, "setting"),
      value: cell(r, "value"),
      checkedOn: cell(r, "checked_on"),
    })),
    crawler: rowsOf(log, "크롤러 확인").map((r) => ({
      userAgent: cell(r, "user_agent"),
      url: cell(r, "url"),
      status: num(r, "status"),
      titleFound: boolOrNull(r, "title_found") === true,
      checkedOn: cell(r, "checked_on"),
    })),
    robotsMatch: robots
      ? { matched: boolOrNull(robots, "matched") === true, checkedOn: cell(robots, "checked_on") }
      : null,
    weekly: rowsOf(metrics, "주별 값").map((r) => ({
      phase: asIs<WeeklyValueRow["phase"]>(r, "phase"),
      metric: asIs<MetricId>(r, "metric"),
      instrument: asIs<Instrument>(r, "instrument"),
      weekStart: cell(r, "week_start"),
      weekEnd: cell(r, "week_end"),
      value: num(r, "value"),
      measuredOn: cell(r, "measured_on"),
    })),
    averages: rowsOf(metrics, "주 평균").map((r) => ({
      phase: asIs<WeeklyAverageRow["phase"]>(r, "phase"),
      metric: asIs<MetricId>(r, "metric"),
      instrument: asIs<Instrument>(r, "instrument"),
      average: num(r, "average"),
    })),
    citations: rowsOf(metrics, "AI 인용").map((r) => ({
      phase: asIs<AiCitationRow["phase"]>(r, "phase"),
      weekStart: cell(r, "week_start"),
      query: cell(r, "query"),
      engine: asIs<AiCitationRow["engine"]>(r, "engine"),
      cited: asIs<AiCitationRow["cited"]>(r, "cited"),
      citedRef: text(r, "cited_ref"),
      askedOn: cell(r, "asked_on"),
    })),
    funnel: rowsOf(metrics, "이어짐").map((r) => ({
      weekStart: cell(r, "week_start"),
      guideVisits: countOrNote(r, "guide_visits"),
      birthInputFromGuide: countOrNote(r, "birth_input_from_guide"),
      resultFromBirthInput: countOrNote(r, "result_from_birth_input"),
      screens: text(r, "screens"),
    })),
    judgments: rowsOf(metrics, "판정").map((r) => ({
      metric: asIs<MetricId>(r, "metric"),
      instrument: asIs<Instrument>(r, "instrument"),
      baselineAverage: num(r, "baseline_average"),
      afterAverage: num(r, "after_average"),
      judgment: asIs<Judgment>(r, "judgment"),
      judgedOn: cell(r, "judged_on"),
      note: text(r, "note"),
    })),
    englishChecks: rowsOf(log, "영어 확인").map((r) => ({
      check: asIs<EnglishCheckRow["check"]>(r, "check"),
      url: cell(r, "url"),
      status: numOrNull(r, "status"),
      htmlLang: text(r, "html_lang"),
      headingMatched: boolOrNull(r, "heading_matched"),
      paidEntryCount: numOrNull(r, "paid_entry_count"),
      by: asIs<EnglishCheckRow["by"]>(r, "by"),
      checkedOn: cell(r, "checked_on"),
    })),
    englishVisits: rowsOf(metrics, "영어 유입").map((r) => ({
      weekStart: cell(r, "week_start"),
      weekEnd: cell(r, "week_end"),
      value: num(r, "value"),
      measuredOn: cell(r, "measured_on"),
    })),
    englishJudgment: englishJudgment
      ? {
          afterAverage: num(englishJudgment, "after_average"),
          judgment: asIs<Judgment>(englishJudgment, "judgment"),
          judgedOn: cell(englishJudgment, "judged_on"),
          note: text(englishJudgment, "note"),
        }
      : null,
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
