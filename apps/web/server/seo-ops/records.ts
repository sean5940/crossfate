// TASK-0a 스텁, 몸체는 TASK-8 이 채운다. 칸 이름은 ADR-0011 6절 재승인 원문(웨이브 2)을 따른다.
import { addDays, afterWeeks, baselineWeeks, earliestIndexingDeploy, isIsoDate, judge, judgeEnglish, weeklyAverage } from "./measurement.ts";
import type { IsoDate, Judgment } from "./measurement.ts";

/** 절 제목마다 표 머리 행의 열 이름이다. 파서가 이 이름으로 칸을 찾고, 기록 양식 머리도 이 글자와 같아야 한다. */
export const SECTION_COLUMNS = {
  "검색어 조사": ["slug", "lang", "target_query", "source", "researched_on"],
  배포: ["name", "commit", "finished_at", "indexing", "locales"],
  "검색 도구": ["tool", "origin", "verification", "verified_on", "sitemap_url", "sitemap_status", "submitted_on"],
  "색인 조건 확인": ["check", "url", "status", "result", "checked_on"],
  "앞단 설정": ["setting", "value", "checked_on"],
  "크롤러 확인": ["user_agent", "url", "status", "title_found", "checked_on"],
  "robots 대조": ["matched", "checked_on"],
  미리보기: ["link_kind", "app", "preview_shown", "checked_on"],
  "영어 확인": ["check", "url", "status", "html_lang", "heading_matched", "paid_entry_count", "by", "checked_on"],
  "주별 값": ["phase", "metric", "instrument", "week_start", "week_end", "value", "measured_on"],
  "주 평균": ["phase", "metric", "instrument", "average"],
  "AI 인용": ["phase", "week_start", "query", "engine", "cited", "cited_ref", "asked_on"],
  이어짐: ["week_start", "guide_visits", "birth_input_from_guide", "result_from_birth_input", "screens"],
  판정: ["metric", "instrument", "baseline_average", "after_average", "judgment", "judged_on", "note"],
  "영어 유입": ["week_start", "week_end", "value", "measured_on"],
  "영어 판정": ["after_average", "judgment", "judged_on", "note"],
} as const satisfies Record<string, readonly string[]>;

/**
 * ADR-0064 2.5 가 「검색 도구」 표 끝에 덧붙인 열이다. 그 에픽이 적는 줄(덧붙인 줄)만 이 칸을 채운다.
 * 열이 없는 옛 줄은 세 칸이 빈칸이고 덧붙인 열 검사를 받지 않는다.
 */
export const TOOL_APPENDED_COLUMNS = ["sitemap_read_count", "checked_on", "epic"] as const;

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
/** 십진 숫자만 읽는다. 천 단위 쉼표·지수·16진 꼴은 NaN 으로 두어 검사기가 문제로 낸다. */
const num = (row: Row, name: string): number => (/^-?\d+(\.\d+)?$/.test(cell(row, name)) ? Number(cell(row, name)) : Number.NaN);
const numOrNull = (row: Row, name: string): number | null => (cell(row, name) === "-" ? null : num(row, name));
const boolOrNull = (row: Row, name: string): boolean | null => {
  const value = cell(row, name);
  return value === "예" ? true : value === "아니오" ? false : null;
};
const asIs = <T>(row: Row, name: string): T => cell(row, name) as T;
/** 숫자 또는 `볼 수 없음`. 빈 칸은 빈 문자열로 남겨 검사기가 잡는다. */
const countOrNote = (row: Row, name: string): number | "볼 수 없음" => {
  const value = cell(row, name);
  return value === "" || value === "볼 수 없음" ? (value as never) : num(row, name);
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
  /** 덧붙인 세 열(TOOL_APPENDED_COLUMNS)의 원문. 옛 줄은 빈 문자열이다. 이 칸이 없던 때 만든 값은 칸이 없다. */
  sitemapReadCount?: string;
  checkedOn?: string;
  epic?: string;
}

/** 「색인 조건 확인」 표 한 줄이다(ADR-0064 6절 `seo-index-check` 출력). status 는 요청 실패면 빈칸이다. */
export interface IndexCheckRow {
  check: string;
  url: string;
  status: string;
  result: string;
  checkedOn: string;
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
  /** 「색인 조건 확인」 표. 이 표가 없던 때 만든 값은 칸이 없다. */
  indexChecks?: readonly IndexCheckRow[];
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
      sitemapReadCount: text(r, "sitemap_read_count"),
      checkedOn: text(r, "checked_on"),
      epic: text(r, "epic"),
    })),
    indexChecks: rowsOf(log, "색인 조건 확인").map((r) => ({
      check: cell(r, "check"),
      url: cell(r, "url"),
      status: cell(r, "status"),
      result: cell(r, "result"),
      checkedOn: cell(r, "checked_on"),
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

const issue = (file: RecordProblem["file"], ac: string, message: string): RecordProblem => ({ file, line: null, ac, message });

const QUERY_ROWS = 20;
const TOOL_NAMES: readonly ToolRow["tool"][] = ["google_search_console", "naver_search_advisor"];
const KST_FINISHED_AT = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}:\d{2}\+09:00$/;

/** 배포 `finished_at` 의 KST 날짜다. `+09:00` 꼴이 아니거나 달력에 없으면 null 이다. */
function deployDate(deploy: DeployRow | undefined): IsoDate | null {
  const date = deploy ? KST_FINISHED_AT.exec(deploy.finishedAt)?.[1] : undefined;
  return date !== undefined && isIsoDate(date) ? date : null;
}

/** AC-016: 검색어 조사 기록 */
function checkQueryResearch(records: SeoRecords, firstCommitOf: ((slug: string, lang: "ko" | "en") => IsoDate | null) | undefined): RecordProblem[] {
  const out: RecordProblem[] = [];
  const add = (message: string) => void out.push(issue("query-research.md", "AC-seo-geo-aeo-016", message));
  if (records.queries.length !== QUERY_ROWS) add(`조사 기록은 ${QUERY_ROWS}행이어야 하는데 ${records.queries.length}행이다`);
  const seen = new Set<string>();
  for (const row of records.queries) {
    const label = `${row.slug} (${row.lang})`;
    if (seen.has(label)) add(`${label} 행이 두 번 이상 있다`);
    seen.add(label);
    if (row.source.trim() === "") add(`${label} 의 source 가 비어 있다`);
    if (row.targetQuery.trim() === "") add(`${label} 의 target_query 가 비어 있다`);
    if (!isIsoDate(row.researchedOn)) {
      add(`${label} 의 researched_on 이 달력 날짜가 아니다: ${row.researchedOn}`);
      continue;
    }
    const first = firstCommitOf?.(row.slug, row.lang);
    if (first && row.researchedOn > first) add(`${label} 의 researched_on ${row.researchedOn} 이 글 첫 커밋 ${first} 보다 늦다`);
  }
  return out;
}

/** 덧붙인 세 열 가운데 하나라도 채운 줄이다. ADR-0064 2.5 뒤 에픽이 도구마다 적는 줄이라 seo-geo-aeo 의 도구 검사에서 뺀다. */
const isAppendedToolRow = (row: ToolRow): boolean =>
  [row.sitemapReadCount, row.checkedOn, row.epic].some((value) => (value ?? "") !== "");

/** seo-geo-aeo 가 적은 옛 줄이다. AC-025·026·033 은 이 줄만 본다. */
const legacyTools = (records: SeoRecords): ToolRow[] => records.tools.filter((row) => !isAppendedToolRow(row));

const SITEMAP_STATUSES = ["success", "error", "pending"];

/** ADR-0064 2.5: 「검색 도구」 덧붙인 줄의 꼴. 열이 없는 옛 줄은 보지 않는다. */
function checkAppendedTools(records: SeoRecords): RecordProblem[] {
  const out: RecordProblem[] = [];
  const add = (message: string) => void out.push(issue("ops-log.md", "ADR-0064 2.5", message));
  for (const row of records.tools.filter(isAppendedToolRow)) {
    const label = `검색 도구 ${row.tool} (${row.epic || "epic 빈칸"})`;
    if ((row.epic ?? "") === "") add(`${label} 의 epic 이 비어 있다`);
    if (!isIsoDate(row.checkedOn ?? "")) add(`${label} 의 checked_on 이 YYYY-MM-DD 날짜가 아니다: ${row.checkedOn || "빈칸"}`);
    if (!/^\d+$/.test(row.sitemapReadCount ?? "")) add(`${label} 의 sitemap_read_count 가 0 이상 정수가 아니다: ${row.sitemapReadCount || "빈칸"}`);
    if (!SITEMAP_STATUSES.includes(row.sitemapStatus)) add(`${label} 의 sitemap_status 가 success·error·pending 이 아니다: ${row.sitemapStatus || "빈칸"}`);
  }
  return out;
}

/** ADR-0064 2.5: 「색인 조건 확인」 표 줄의 꼴(`seo-index-check` 출력을 옮긴 것). */
function checkIndexChecks(records: SeoRecords): RecordProblem[] {
  const out: RecordProblem[] = [];
  const add = (message: string) => void out.push(issue("ops-log.md", "ADR-0064 2.5", message));
  for (const row of records.indexChecks ?? []) {
    const label = `색인 조건 확인 ${row.check || "check 빈칸"} ${row.url || "url 빈칸"}`;
    if (row.check === "") add(`${label} 의 check 가 비어 있다`);
    if (row.url === "") add(`${label} 의 url 이 비어 있다`);
    if (row.status !== "" && !/^\d{3}$/.test(row.status)) add(`${label} 의 status 가 세 자리 숫자도 빈칸도 아니다: ${row.status}`);
    if (row.result === "") add(`${label} 의 result 가 비어 있다`);
    if (!isIsoDate(row.checkedOn)) add(`${label} 의 checked_on 이 YYYY-MM-DD 날짜가 아니다: ${row.checkedOn || "빈칸"}`);
  }
  return out;
}

/** AC-025: 소유 확인 */
function checkOwnership(records: SeoRecords, a: IsoDate | null, b: IsoDate | null): RecordProblem[] {
  const out: RecordProblem[] = [];
  const add = (message: string) => void out.push(issue("ops-log.md", "AC-seo-geo-aeo-025", message));
  const tools = legacyTools(records);
  for (const tool of TOOL_NAMES) {
    const count = tools.filter((t) => t.tool === tool).length;
    if (count !== 1) add(`검색 도구 ${tool} 행이 ${count}개다. 정확히 1개여야 한다`);
  }
  for (const row of tools) {
    if (row.verification !== "확인됨") add(`${row.tool} 의 소유 확인이 ${row.verification || "빈칸"} 이다`);
    if (!isIsoDate(row.verifiedOn)) add(`${row.tool} 의 verified_on 이 달력 날짜가 아니다: ${row.verifiedOn}`);
    else if (a && row.verifiedOn < a) add(`${row.tool} 의 verified_on ${row.verifiedOn} 이 배포 A ${a} 보다 앞이다`);
    else if (b && row.verifiedOn >= b) add(`${row.tool} 의 verified_on ${row.verifiedOn} 이 배포 B ${b} 보다 앞서야 한다`);
  }
  return out;
}

/** 한 단계(기준·배포 뒤)의 주별 값 행이 주 × 지표 쌍마다 정확히 하나이고 각 행의 날짜·값이 맞는지 본다. */
function checkPhaseValues(records: SeoRecords, phase: WeeklyValueRow["phase"], weeks: readonly IsoDate[], ac: string): RecordProblem[] {
  const out: RecordProblem[] = [];
  const add = (message: string) => void out.push(issue("metrics.md", ac, message));
  const rows = records.weekly.filter((r) => r.phase === phase);
  const keyOf = (metric: string, instrument: string, week: string) => `${metric}/${instrument} ${week}`;
  const counts = new Map<string, number>();
  for (const r of rows) counts.set(keyOf(r.metric, r.instrument, r.weekStart), (counts.get(keyOf(r.metric, r.instrument, r.weekStart)) ?? 0) + 1);
  const expected = new Set(METRIC_ROWS.flatMap((p) => weeks.map((w) => keyOf(p.metric, p.instrument, w))));
  for (const key of expected) if (counts.get(key) !== 1) add(`${phase} 주별 값 ${key} 행이 ${counts.get(key) ?? 0}개다. 기대 주는 ${weeks.join(", ")} 이고 정확히 1개여야 한다`);
  for (const key of counts.keys()) if (!expected.has(key)) add(`${phase} 주별 값에 기대한 주·지표 쌍이 아닌 행이 있다: ${key}`);
  for (const r of rows) {
    const label = keyOf(r.metric, r.instrument, r.weekStart);
    if (!isIsoDate(r.weekStart) || r.weekEnd !== addDays(r.weekStart, 6)) add(`${label} 의 week_end ${r.weekEnd} 이 week_start + 6일이 아니다`);
    if (!isIsoDate(r.measuredOn) || r.measuredOn <= r.weekEnd) add(`${label} 의 measured_on ${r.measuredOn || "빈칸"} 이 week_end ${r.weekEnd} 보다 뒤 날짜가 아니다`);
    if (!Number.isInteger(r.value) || r.value < 0) add(`${label} 의 value ${r.value} 이 0 이상 정수가 아니다`);
  }
  return out;
}

/** 한 단계의 주 평균 행이 쌍마다 하나이고 주별 값의 평균과 같은지 본다. */
function checkPhaseAverages(records: SeoRecords, phase: WeeklyValueRow["phase"], ac: string): RecordProblem[] {
  const out: RecordProblem[] = [];
  const add = (message: string) => void out.push(issue("metrics.md", ac, message));
  for (const { metric, instrument } of METRIC_ROWS) {
    const label = `${phase} ${metric}/${instrument}`;
    const same = <T extends { phase: string; metric: string; instrument: string }>(r: T) => r.phase === phase && r.metric === metric && r.instrument === instrument;
    const rows = records.averages.filter(same);
    if (rows.length !== 1) add(`${label} 주 평균 행이 ${rows.length}개다. 정확히 1개여야 한다`);
    const values = records.weekly.filter(same).map((r) => r.value);
    if (values.length === 0) continue;
    const mean = weeklyAverage(values);
    for (const r of rows) if (!(Math.abs(r.average - mean) < 1e-9)) add(`${label} 주 평균 ${r.average} 이 주별 값의 평균 ${mean} 와 다르다`);
  }
  return out;
}

/**
 * 기준 네 주를 세는 기준점이다. 두 검색 도구 소유 확인이 모두 끝난 날(늦은 verified_on)이다.
 * 소유 확인 기록이 없거나 깨졌으면 AC-025 가 따로 내므로 null 을 주어 주 계산을 건너뛰게 한다.
 */
function baselineAnchor(records: SeoRecords): IsoDate | null {
  const verified = TOOL_NAMES.map((tool) => legacyTools(records).find((t) => t.tool === tool)?.verifiedOn ?? "");
  return verified.every(isIsoDate) ? verified.reduce((x, y) => (x > y ? x : y)) : null;
}

/** 조건에 맞는 배포 가운데 가장 이른 날짜다. */
function earliestDeployDate(records: SeoRecords, pick: (deploy: DeployRow) => boolean): IsoDate | null {
  const dates = records.deploys.filter(pick).map(deployDate).filter((d): d is IsoDate => d !== null);
  return dates.length > 0 ? dates.reduce((x, y) => (x < y ? x : y)) : null;
}

const sameWeeks = (got: readonly string[], want: readonly string[]) => got.length === want.length && [...got].sort().join() === [...want].sort().join();

/** AC-026: 배포 A·B 날짜와 기준값 네 주 */
function checkBaseline(records: SeoRecords, a: IsoDate | null, b: IsoDate | null): RecordProblem[] {
  const ac = "AC-seo-geo-aeo-026";
  const out: RecordProblem[] = [];
  for (const d of records.deploys) {
    if (deployDate(d) === null) out.push(issue("ops-log.md", ac, `배포 ${d.name} 의 finished_at ${d.finishedAt} 이 2026-11-02T15:00:00+09:00 꼴이 아니다`));
  }
  if (!records.deploys.some((d) => d.name === "A")) out.push(issue("ops-log.md", ac, "배포 A 행이 없다"));
  const anchor = baselineAnchor(records);
  if (a === null || anchor === null) return out;
  const weeks = baselineWeeks(anchor);
  const earliestB = earliestIndexingDeploy(anchor);
  if (b && b < earliestB) out.push(issue("ops-log.md", ac, `배포 B ${b} 는 기준 넷째 주 다음 월요일 ${earliestB} 이후여야 한다`));
  return [...out, ...checkPhaseValues(records, "baseline", weeks, ac), ...checkPhaseAverages(records, "baseline", ac)];
}

/** AC-033: 사이트맵 제출 */
function checkSitemapSubmission(records: SeoRecords, b: IsoDate | null): RecordProblem[] {
  const out: RecordProblem[] = [];
  const add = (message: string) => void out.push(issue("ops-log.md", "AC-seo-geo-aeo-033", message));
  for (const row of legacyTools(records)) {
    if (row.sitemapUrl !== `${row.origin}/sitemap.xml`) add(`${row.tool} 의 sitemap_url ${row.sitemapUrl || "빈칸"} 이 ${row.origin}/sitemap.xml 이 아니다`);
    if (row.sitemapStatus !== "성공") add(`${row.tool} 의 sitemap_status 가 ${row.sitemapStatus || "빈칸"} 이다`);
    if (!isIsoDate(row.submittedOn)) add(`${row.tool} 의 submitted_on 이 달력 날짜가 아니다: ${row.submittedOn || "빈칸"}`);
    else if (b && row.submittedOn < b) add(`${row.tool} 의 submitted_on ${row.submittedOn} 이 배포 B ${b} 보다 앞이다`);
  }
  return out;
}

const ENGINES = ["chatgpt", "perplexity"] as const;

/** AC-027: AI 인용 기록 */
function checkAiCitations(records: SeoRecords, stage: "baseline" | "deployed" | "judged", baseline: readonly IsoDate[] | null, after: readonly IsoDate[] | null): RecordProblem[] {
  const out: RecordProblem[] = [];
  const add = (message: string, file: RecordProblem["file"] = "metrics.md") => void out.push(issue(file, "AC-seo-geo-aeo-027", message));
  const targets = new Set(records.queries.map((q) => q.targetQuery));
  const wanted = [...targets].flatMap((q) => ENGINES.map((e) => `${q}/${e}`));
  const phases = [{ phase: "baseline", weeks: baseline }, ...(stage === "baseline" ? [] : [{ phase: "after", weeks: after }])];
  for (const { phase, weeks } of phases) {
    if (weeks === null) continue;
    const rows = records.citations.filter((r) => r.phase === phase);
    const outside = rows.filter((r) => !weeks.includes(r.weekStart)).length;
    if (outside > 0) add(`${phase} AI 인용에 기대 주(${weeks.join(", ")}) 밖의 행이 ${outside}개 있다`);
    for (const week of weeks) {
      const inWeek = rows.filter((r) => r.weekStart === week);
      const counts = new Map<string, number>();
      for (const r of inWeek) counts.set(`${r.query}/${r.engine}`, (counts.get(`${r.query}/${r.engine}`) ?? 0) + 1);
      const bad = wanted.filter((k) => counts.get(k) !== 1).length + [...counts.keys()].filter((k) => !wanted.includes(k)).length;
      if (bad > 0) add(`${phase} AI 인용 ${week} 주가 ${inWeek.length}행이다. 질문 ${targets.size} × 엔진 ${ENGINES.length} = ${wanted.length}행이 각각 1개여야 하는데 어긋난 (질문, 엔진)이 ${bad}개다`);
      for (const r of inWeek) {
        const label = `${phase} ${week} ${r.engine} "${r.query}"`;
        if (!isIsoDate(r.askedOn) || r.askedOn < week || r.askedOn > addDays(week, 6)) add(`${label} 의 asked_on ${r.askedOn || "빈칸"} 이 ${week} ~ ${addDays(week, 6)} 안이 아니다`);
        if (r.cited !== "예" && r.cited !== "아니오") add(`${label} 의 cited 가 예·아니오 가 아니다: ${r.cited || "빈칸"}`);
        if (r.cited === "예" && !r.citedRef.startsWith("http")) add(`${label} 은 인용 예인데 cited_ref 가 http 로 시작하지 않는다: ${r.citedRef || "빈칸"}`);
      }
      const cited = new Set(inWeek.filter((r) => r.cited === "예").map((r) => r.query)).size;
      const recorded = records.weekly.find((w) => w.phase === phase && w.metric === "ai_cited_queries" && w.weekStart === week);
      if (recorded && recorded.value !== cited) add(`${phase} ${week} 주 ai_cited_queries 주별 값 ${recorded.value} 이 AI 인용에서 센 인용 질문 수 ${cited} 와 다르다`);
    }
  }
  const first = baseline?.[0];
  if (first) {
    for (const q of records.queries) {
      if (isIsoDate(q.researchedOn) && q.researchedOn >= first) add(`${q.slug} (${q.lang}) 의 researched_on ${q.researchedOn} 이 기준 첫 주 ${first} 보다 앞이어야 한다`, "query-research.md");
    }
  }
  return out;
}

/** AC-028: 배포 뒤 9~12주째 기록. 판정 행의 after_average 도 여기서 주 평균 표와 견준다. */
function checkAfterWeeks(records: SeoRecords, onDate: IsoDate | null, judged: boolean): RecordProblem[] {
  const ac = "AC-seo-geo-aeo-028";
  if (onDate === null) return [issue("ops-log.md", ac, "색인을 켠 배포(indexing on) 행이 없거나 finished_at 이 날짜 꼴이 아니다")];
  const out = [...checkPhaseValues(records, "after", afterWeeks(onDate), ac), ...checkPhaseAverages(records, "after", ac)];
  const asked = new Set(records.citations.filter((r) => r.phase === "after").map((r) => r.query));
  const targets = new Set(records.queries.map((q) => q.targetQuery));
  const stray = [...asked].filter((q) => !targets.has(q)).length;
  const missing = [...targets].filter((q) => !asked.has(q)).length;
  if (stray + missing > 0) out.push(issue("metrics.md", ac, `배포 뒤 AI 인용 질문이 조사 기록 target_query 와 다르다. 조사 기록에 없는 질문 ${stray}개, 빠진 질문 ${missing}개`));
  if (judged) {
    for (const j of records.judgments) {
      const avg = records.averages.find((a) => a.phase === "after" && a.metric === j.metric && a.instrument === j.instrument)?.average;
      if (avg !== undefined && !(Math.abs(j.afterAverage - avg) < 1e-9)) out.push(issue("metrics.md", ac, `${j.metric}/${j.instrument} 판정 행의 after_average ${j.afterAverage} 이 배포 뒤 주 평균 ${avg} 와 다르다`));
    }
  }
  return out;
}

/** AC-035: 판정 기록 */
function checkJudgments(records: SeoRecords, after: readonly IsoDate[] | null): RecordProblem[] {
  const out: RecordProblem[] = [];
  const add = (message: string) => void out.push(issue("metrics.md", "AC-seo-geo-aeo-035", message));
  const lastEnd = after ? addDays(after[3]!, 6) : null;
  for (const { metric, instrument } of METRIC_ROWS) {
    const label = `${metric}/${instrument}`;
    const rows = records.judgments.filter((j) => j.metric === metric && j.instrument === instrument);
    if (rows.length !== 1) add(`${label} 판정 행이 ${rows.length}개다. 정확히 1개여야 한다`);
    const avgOf = (phase: string) => records.averages.find((a) => a.phase === phase && a.metric === metric && a.instrument === instrument)?.average;
    const base = avgOf("baseline");
    const aft = avgOf("after");
    for (const j of rows) {
      if (j.judgment !== "성공" && j.judgment !== "성공 아님") add(`${label} 의 judgment 가 성공·성공 아님이 아니다: ${j.judgment || "빈칸"}`);
      else if (base !== undefined && aft !== undefined && j.judgment !== judge(base, aft)) add(`${label} 의 판정 ${j.judgment} 이 기준 평균 ${base}, 배포 뒤 평균 ${aft} 로 낸 ${judge(base, aft)} 와 다르다`);
      if (base !== undefined && !(Math.abs(j.baselineAverage - base) < 1e-9)) add(`${label} 판정 행의 baseline_average ${j.baselineAverage} 이 기준 주 평균 ${base} 와 다르다`);
      if (lastEnd !== null && (!isIsoDate(j.judgedOn) || j.judgedOn <= lastEnd)) add(`${label} 의 judged_on ${j.judgedOn || "빈칸"} 이 마지막 배포 뒤 주 끝 ${lastEnd} 보다 뒤 날짜가 아니다`);
    }
  }
  return out;
}

/** AC-036: 이어짐 기록 */
function checkFunnel(records: SeoRecords, after: readonly IsoDate[] | null): RecordProblem[] {
  const out: RecordProblem[] = [];
  const add = (message: string) => void out.push(issue("metrics.md", "AC-seo-geo-aeo-036", message));
  if (after && !sameWeeks(records.funnel.map((r) => r.weekStart), after)) add(`이어짐 행의 주가 기대 주 ${after.join(", ")} 와 다르다. 현재 ${records.funnel.length}행: ${records.funnel.map((r) => r.weekStart).join(", ")}`);
  for (const r of records.funnel) {
    const counts = [r.guideVisits, r.birthInputFromGuide, r.resultFromBirthInput];
    if (counts.some((v) => v !== "볼 수 없음" && !(typeof v === "number" && Number.isInteger(v) && v >= 0))) add(`${r.weekStart} 주 이어짐 칸이 0 이상 정수도 볼 수 없음도 아니다: ${counts.join(" / ")}`);
    if (counts.includes("볼 수 없음") && r.screens.trim() === "") add(`${r.weekStart} 주에 볼 수 없음 칸이 있는데 screens 가 비어 있다`);
  }
  return out;
}

/** AC-043: 영어 유입과 영어 판정. 영어 판정은 judged 에서만 본다. */
function checkEnglish(records: SeoRecords, enDate: IsoDate | null, judged: boolean): RecordProblem[] {
  const ac = "AC-seo-geo-aeo-043";
  if (enDate === null) return [issue("ops-log.md", ac, "locales 에 en 이 든 배포 행이 없거나 finished_at 이 날짜 꼴이 아니다")];
  const out: RecordProblem[] = [];
  const add = (message: string) => void out.push(issue("metrics.md", ac, message));
  const weeks = afterWeeks(enDate);
  const visits = records.englishVisits;
  if (!sameWeeks(visits.map((v) => v.weekStart), weeks)) add(`영어 유입 행의 주가 기대 주 ${weeks.join(", ")} 와 다르다. 현재 ${visits.length}행: ${visits.map((v) => v.weekStart).join(", ")}`);
  for (const v of visits) {
    if (!isIsoDate(v.weekStart) || v.weekEnd !== addDays(v.weekStart, 6)) add(`영어 유입 ${v.weekStart} 의 week_end ${v.weekEnd} 이 week_start + 6일이 아니다`);
    if (!isIsoDate(v.measuredOn) || v.measuredOn <= v.weekEnd) add(`영어 유입 ${v.weekStart} 의 measured_on ${v.measuredOn || "빈칸"} 이 week_end ${v.weekEnd} 보다 뒤 날짜가 아니다`);
    if (!Number.isInteger(v.value) || v.value < 0) add(`영어 유입 ${v.weekStart} 의 value ${v.value} 이 0 이상 정수가 아니다`);
  }
  if (!judged) return out;
  const j = records.englishJudgment;
  if (j === null) return [...out, issue("metrics.md", ac, "영어 판정 행이 없다")];
  const mean = weeklyAverage(visits.map((v) => v.value));
  if (!(Math.abs(j.afterAverage - mean) < 1e-9)) add(`영어 판정의 after_average ${j.afterAverage} 이 영어 유입의 평균 ${mean} 와 다르다`);
  if (j.judgment !== judgeEnglish(j.afterAverage)) add(`영어 판정 ${j.judgment || "빈칸"} 이 after_average ${j.afterAverage} 로 낸 ${judgeEnglish(j.afterAverage)} 와 다르다`);
  const lastEnd = addDays(weeks[3]!, 6);
  if (!isIsoDate(j.judgedOn) || j.judgedOn <= lastEnd) add(`영어 판정의 judged_on ${j.judgedOn || "빈칸"} 이 마지막 영어 유입 주 끝 ${lastEnd} 보다 뒤 날짜가 아니다`);
  return out;
}

export function checkSeoRecords(
  records: SeoRecords,
  opts: {
    stage: "baseline" | "deployed" | "judged";
    firstCommitOf?: (slug: string, lang: "ko" | "en") => IsoDate | null;
  },
): readonly RecordProblem[] {
  const a = deployDate(records.deploys.find((d) => d.name === "A"));
  const b = deployDate(records.deploys.find((d) => d.name === "B"));
  const anchor = baselineAnchor(records);
  const onDate = earliestDeployDate(records, (d) => d.indexing === "on");
  const baseline = anchor ? baselineWeeks(anchor) : null;
  const after = onDate ? afterWeeks(onDate) : null;
  const enDate = earliestDeployDate(records, (d) => d.locales.split(",").map((l) => l.trim()).includes("en"));
  const judged = opts.stage === "judged";
  return [
    ...checkQueryResearch(records, opts.firstCommitOf),
    ...checkOwnership(records, a, b),
    ...checkAppendedTools(records),
    ...checkIndexChecks(records),
    ...checkBaseline(records, a, b),
    ...checkAiCitations(records, opts.stage, baseline, after),
    ...(opts.stage === "baseline" ? [] : [...checkAfterWeeks(records, onDate, judged), ...checkSitemapSubmission(records, b), ...checkEnglish(records, enDate, judged)]),
    ...(judged ? [...checkJudgments(records, after), ...checkFunnel(records, after)] : []),
  ];
}
