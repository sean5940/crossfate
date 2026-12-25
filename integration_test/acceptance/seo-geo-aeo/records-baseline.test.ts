// @vitest-environment node
/**
 * 운영 기록 검사기 인수 테스트(기준값 단계까지): 검색어 조사 기록과 글 대응(021), 검색어 조사 위반(022),
 * 소유 확인 위반(034), 측정 주·평균·판정 함수(035), 기준값 위반(036).
 * 검사기와 측정 함수 호출은 모두 `attempt` 로 감싸 스텁이 던져도 assertion 실패로 보이게 한다.
 */

import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { MERGED_GUIDES } from "@/server/guides/merged-guides";

import { absoluteModulePath } from "../open-to-unlock/support/page-env";
import { BASELINE_WEEKS, METRIC_PAIRS, PHASE_AFTER, PHASE_BASELINE, RECORDS_BASELINE, RECORDS_OK } from "./fixtures/records";
import { attempt, errorText, mutate, problemsOf, recordMisses } from "./support/tc-helpers";
import type { EditableRecords, RecordVariant } from "./support/tc-helpers";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
});

const AC_016 = "AC-seo-geo-aeo-016";
const AC_025 = "AC-seo-geo-aeo-025";
const AC_026 = "AC-seo-geo-aeo-026";

/** 픽스처 여섯 쌍 가운데 방문 쌍과 구글 색인 쌍이다. 같은 지표가 도구마다 있어 쌍으로 가린다. */
const PAIR_VISITS = METRIC_PAIRS[5];
const PAIR_INDEXED = METRIC_PAIRS[0];
type Pair = { metric: string; instrument: string };
const isPair = (row: Pair, pair: Pair) => row.metric === pair.metric && row.instrument === pair.instrument;

describe("검색어 조사 기록", () => {
  it("TC-seo-geo-aeo-021 검색어 조사 기록 20행이 한국어·영어 해설 글과 합쳐진 글에 하나씩 맞고 제목이 대상 검색어를 담는다", async () => {
    const read = await attempt(() => readFileSync(absoluteModulePath(".planning/epics/seo-geo-aeo/query-research.md"), "utf8"));
    expect(read.ok, `query-research.md 읽기 ${read.ok ? "" : errorText(read.error)}`).toBe(true);
    const parsed = await attempt(async () => (await import("@/server/seo-ops/records")).parseQueryResearch(read.ok ? read.value : ""));
    expect(parsed.ok, `parseQueryResearch ${parsed.ok ? "" : errorText(parsed.error)}`).toBe(true);
    const rows = parsed.ok ? parsed.value : [];
    expect(rows.length, "조사 기록 행 수").toBe(20);

    const source = await attempt(async () => (await import("@/server/guides/guide-source")).getGuideArticles());
    expect(source.ok, `getGuideArticles ${source.ok ? "" : errorText(source.error)}`).toBe(true);
    // 검색어 조사는 한국어와 영어 글만 했다. 그 밖의 언어 글은 한국어 글을 옮긴 것이라 조사 기록이 없다.
    const articles = (source.ok ? source.value : []).filter((a) => a.lang === "ko" || a.lang === "en");
    expect(articles.length, "한국어·영어 글 수").toBe(16);
    const keyOf = (x: { slug: string; lang: string }) => `${x.slug}|${x.lang}`;
    // 조사 기록은 글 스무 편을 쓰던 때의 것이다. 그 뒤 체계 해설·비교 페이지에 합쳐진 두 글은 기록에만 남는다.
    const merged = MERGED_GUIDES.flatMap(({ slug }) => [{ slug, lang: "ko" }, { slug, lang: "en" }]);
    expect(rows.map(keyOf).sort(), "(slug, lang) 집합").toEqual([...articles, ...merged].map(keyOf).sort());

    for (const row of rows) {
      const label = keyOf(row);
      expect(row.targetQuery.trim().length, `${label} targetQuery`).toBeGreaterThan(0);
      expect(row.source.trim().length, `${label} source`).toBeGreaterThan(0);
      expect(row.researchedOn, `${label} researchedOn 꼴`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (merged.some((m) => keyOf(m) === label)) continue;
      const article = articles.find((a) => a.slug === row.slug && a.lang === row.lang);
      expect(row.targetQuery, `${label} targetQuery 가 글과 같다`).toBe(article?.targetQuery);
      expect(article?.title ?? "", `${label} 제목이 targetQuery 를 담는다`).toContain(row.targetQuery);
    }
  });

  it("TC-seo-geo-aeo-022 검사기가 검색어 조사 기록의 빈칸·개수·날짜 위반을 AC-seo-geo-aeo-016 으로 낸다", async () => {
    const base = await problemsOf(RECORDS_OK, "judged");
    expect(base.ok, `RECORDS_OK 검사 ${base.ok ? "" : errorText(base.error)}`).toBe(true);
    expect(base.ok && base.value, "RECORDS_OK 문제 목록").toEqual([]);

    const file = ["query-research.md"];
    const variants: RecordVariant[] = [
      { name: "가 한 행을 지움", records: mutate(RECORDS_OK, (r) => void r.queries.splice(0, 1)), expectProblem: true },
      { name: "나 source 를 빈칸으로", records: mutate(RECORDS_OK, (r) => void (r.queries[0]!.source = "")), expectProblem: true },
      { name: "다 researchedOn 이 첫 커밋 다음 날", records: mutate(RECORDS_OK, (r) => void (r.queries[0]!.researchedOn = "2026-10-28")), expectProblem: true },
      { name: "라 같은 (slug, lang) 행을 하나 더 둠", records: mutate(RECORDS_OK, (r) => void r.queries.push({ ...r.queries[0]! })), expectProblem: true },
      { name: "대조군 researchedOn 이 첫 커밋과 같은 날", records: mutate(RECORDS_OK, (r) => void (r.queries[0]!.researchedOn = "2026-10-27")), expectProblem: false },
    ].map((v) => ({ ...v, stage: "baseline" as const, ac: AC_016, files: v.expectProblem ? file : undefined }));
    expect(await recordMisses(variants), "변형별 기대와 어긋난 점").toEqual([]);

    const markdown = [
      "| slug | lang | target_query | source | researched_on |",
      "|---|---|---|---|---|",
      "| q01 | ko | 사주는 무엇을 보는가 | 추천 검색어 | 2026-10-26 |",
      "| q02 | en | What does saju look at | autocomplete | 2026-10-26 |",
      "| q03 | ko | 별자리는 어떻게 정하는가 | 추천 검색어 | 2026-10-27 |",
    ].join("\n");
    const parsed = await attempt(async () => (await import("@/server/seo-ops/records")).parseQueryResearch(markdown));
    expect(parsed.ok, `parseQueryResearch ${parsed.ok ? "" : errorText(parsed.error)}`).toBe(true);
    expect(parsed.ok && parsed.value, "세 행을 칸 그대로 읽는다").toEqual([
      { slug: "q01", lang: "ko", targetQuery: "사주는 무엇을 보는가", source: "추천 검색어", researchedOn: "2026-10-26" },
      { slug: "q02", lang: "en", targetQuery: "What does saju look at", source: "autocomplete", researchedOn: "2026-10-26" },
      { slug: "q03", lang: "ko", targetQuery: "별자리는 어떻게 정하는가", source: "추천 검색어", researchedOn: "2026-10-27" },
    ]);
  });
});

describe("소유 확인 기록", () => {
  it("TC-seo-geo-aeo-034 검사기가 소유 확인 상태와 날짜 순서 위반을 AC-seo-geo-aeo-025 로 낸다", async () => {
    const consoleRow = (r: EditableRecords) => r.tools.find((t) => t.tool === "google_search_console")!;
    const advisorRow = (r: EditableRecords) => r.tools.find((t) => t.tool === "naver_search_advisor")!;
    const file = ["ops-log.md"];
    const variants: RecordVariant[] = [
      { name: "가 서치어드바이저 확인 상태가 미확인", records: mutate(RECORDS_OK, (r) => void (advisorRow(r).verification = "미확인")), expectProblem: true },
      { name: "나 서치 콘솔 verifiedOn 이 배포 A 날짜 앞", records: mutate(RECORDS_OK, (r) => void (consoleRow(r).verifiedOn = "2026-11-01")), expectProblem: true },
      { name: "다 서치어드바이저 verifiedOn 이 배포 B 날짜와 같음", records: mutate(RECORDS_OK, (r) => void (advisorRow(r).verifiedOn = "2026-12-09")), expectProblem: true },
      { name: "라 서치 콘솔 행을 지움", records: mutate(RECORDS_OK, (r) => void r.tools.splice(r.tools.findIndex((t) => t.tool === "google_search_console"), 1)), expectProblem: true },
      { name: "대조군 마 서치 콘솔 verifiedOn 이 배포 A 와 같은 날", records: mutate(RECORDS_OK, (r) => void (consoleRow(r).verifiedOn = "2026-11-02")), expectProblem: false },
    ].map((v) => ({ ...v, stage: "deployed" as const, ac: AC_025, files: v.expectProblem ? file : undefined }));
    expect(await recordMisses(variants), "변형별 기대와 어긋난 점").toEqual([]);
  });
});

describe("측정 주와 판정 함수", () => {
  it("TC-seo-geo-aeo-035 측정 주 계산과 주 평균·판정 함수가 손계산 값과 같다", async () => {
    const run = await attempt(async () => {
      const m = await import("@/server/seo-ops/measurement");
      return {
        week1: m.measurementWeekStart("2026-12-07"),
        week2: m.measurementWeekStart("2026-12-13"),
        week3: m.measurementWeekStart("2027-01-03"),
        baseline1: m.baselineWeeks("2026-11-04"),
        baseline2: m.baselineWeeks("2026-11-09"),
        earliest: (m.earliestIndexingDeploy as unknown as (date: string) => unknown)("2026-11-04"),
        after1: m.afterWeeks("2026-12-09"),
        after2: m.afterWeeks("2026-10-14"),
        avg1: m.weeklyAverage([3, 4, 4, 4]),
        avg2: m.weeklyAverage([1, 2, 2, 3]),
        avg3: m.weeklyAverage([0, 0, 0, 0]),
        judge1: m.judge(3.75, 4),
        judge2: m.judge(3.75, 3.75),
        judge3: m.judge(4, 3.75),
        english1: m.judgeEnglish(0.25),
        english2: m.judgeEnglish(0),
      };
    });
    expect(run.ok, `measurement 호출 ${run.ok ? "" : errorText(run.error)}`).toBe(true);
    const baseline = ["2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30"];
    expect(run.ok && run.value, "손계산 값 묶음").toEqual({
      week1: "2026-12-07",
      week2: "2026-12-07",
      week3: "2026-12-28",
      baseline1: baseline,
      baseline2: baseline,
      earliest: "2026-12-07",
      after1: ["2027-02-08", "2027-02-15", "2027-02-22", "2027-03-01"],
      after2: ["2026-12-14", "2026-12-21", "2026-12-28", "2027-01-04"],
      avg1: 3.75,
      avg2: 2,
      avg3: 0,
      judge1: "성공",
      judge2: "성공 아님",
      judge3: "성공 아님",
      english1: "성공",
      english2: "성공 아님",
    });
  });
});

describe("기준값 기록", () => {
  it("TC-seo-geo-aeo-036 검사기가 기준값 여섯 행의 주·날짜·평균 위반을 AC-seo-geo-aeo-026 으로 낸다", async () => {
    const base = await problemsOf(RECORDS_BASELINE, "baseline");
    expect(base.ok, `RECORDS_BASELINE 검사 ${base.ok ? "" : errorText(base.error)}`).toBe(true);
    expect(base.ok && base.value, "RECORDS_BASELINE 문제 목록").toEqual([]);

    const metrics = ["metrics.md"];
    const either = ["ops-log.md", "metrics.md"];
    const baselineRows = (r: EditableRecords, pair: Pair) => r.weekly.filter((w) => isPair(w, pair) && w.phase === PHASE_BASELINE);
    const variants: (Omit<RecordVariant, "stage" | "ac"> & { files: readonly string[] })[] = [
      {
        name: "가 방문 지표 기준 주별 값 네 행을 지움",
        records: mutate(RECORDS_BASELINE, (r) => void (r.weekly = r.weekly.filter((w) => !(isPair(w, PAIR_VISITS) && w.phase === PHASE_BASELINE)))),
        expectProblem: true,
        files: metrics,
      },
      {
        name: "나 한 행 묶음의 weekStart 가 화요일",
        records: mutate(RECORDS_BASELINE, (r) => r.weekly.filter((w) => w.weekStart === BASELINE_WEEKS[0]).forEach((w) => void (w.weekStart = "2026-11-10"))),
        expectProblem: true,
        files: metrics,
      },
      {
        name: "다 셋째 주를 12월 7일 주로 바꿔 빈 주를 만듦",
        records: mutate(RECORDS_BASELINE, (r) => r.weekly.filter((w) => w.weekStart === BASELINE_WEEKS[2]).forEach((w) => void (w.weekStart = "2026-12-07"))),
        expectProblem: true,
        files: metrics,
      },
      {
        name: "라 배포 B 가 가장 이른 색인 배포 날짜보다 앞",
        records: mutate(RECORDS_BASELINE, (r) => void (r.deploys.find((d) => d.name === "B")!.finishedAt = "2026-12-06T10:00:00+09:00")),
        expectProblem: true,
        files: either,
      },
      {
        name: "마 서치어드바이저 verifiedOn 이 11월 10일",
        records: mutate(RECORDS_BASELINE, (r) => void (r.tools.find((t) => t.tool === "naver_search_advisor")!.verifiedOn = "2026-11-10")),
        expectProblem: true,
        files: either,
      },
      {
        name: "바 색인 지표 기준 주 평균이 3.7",
        records: mutate(RECORDS_BASELINE, (r) => void (r.averages.find((a) => isPair(a, PAIR_INDEXED) && a.phase === PHASE_BASELINE)!.average = 3.7)),
        expectProblem: true,
        files: metrics,
        messageIncludes: ["3.7", "3.75"],
      },
      {
        name: "사 한 주별 값이 3.5",
        records: mutate(RECORDS_BASELINE, (r) => void (baselineRows(r, PAIR_INDEXED)[0]!.value = 3.5)),
        expectProblem: true,
        files: metrics,
      },
      {
        name: "아 한 주 평균이 3.755",
        records: mutate(RECORDS_BASELINE, (r) => void (r.averages.find((a) => isPair(a, PAIR_INDEXED) && a.phase === PHASE_BASELINE)!.average = 3.755)),
        expectProblem: true,
        files: metrics,
      },
      {
        name: "자 한 행의 measuredOn 이 빈칸",
        records: mutate(RECORDS_BASELINE, (r) => void (r.weekly[0]!.measuredOn = "")),
        expectProblem: true,
        files: metrics,
      },
      {
        name: "차 한 쌍의 주 평균 행을 지움",
        records: mutate(RECORDS_BASELINE, (r) => void (r.averages = r.averages.filter((a) => !(isPair(a, PAIR_VISITS) && a.phase === PHASE_BASELINE)))),
        expectProblem: true,
        files: metrics,
      },
    ];
    expect(PHASE_AFTER, "배포 뒤 단계 이름이 기준과 다르다").not.toBe(PHASE_BASELINE);
    expect(await recordMisses(variants.map((v) => ({ ...v, stage: "baseline" as const, ac: AC_026 }))), "변형별 기대와 어긋난 점").toEqual([]);
  });
});
