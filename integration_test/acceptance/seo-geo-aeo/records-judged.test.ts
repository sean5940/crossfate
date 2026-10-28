// @vitest-environment node
/**
 * 운영 기록 검사기 인수 테스트(배포 뒤·판정 단계): AI 인용(037), 배포 뒤 9~12주째(038), 사이트맵 제출(039),
 * 판정(041), 이어짐(042), 영어 유입(063).
 * 변형은 `RECORDS_OK` 를 복사해 한 곳만 바꾸고, 문제가 하나 이상이어야 하는 변형과 문제가 없어야 하는 대조군을 같이 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { OTHER_ORIGIN } from "./support/constants";
import { AFTER_WEEKS, BASELINE_WEEKS, METRIC_PAIRS, PHASE_AFTER, PHASE_BASELINE, RECORDS_OK, addDays } from "./fixtures/records";
import { errorText, mutate, problemsOf, recordMisses } from "./support/tc-helpers";
import type { EditableRecords, RecordStage, RecordVariant } from "./support/tc-helpers";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
});

const AC = {
  ai: "AC-seo-geo-aeo-027",
  after: "AC-seo-geo-aeo-028",
  sitemap: "AC-seo-geo-aeo-033",
  judged: "AC-seo-geo-aeo-035",
  funnel: "AC-seo-geo-aeo-036",
  english: "AC-seo-geo-aeo-043",
} as const;

/** 지표 id 는 TASK-8 이 정하므로 픽스처 여섯 쌍의 차례로 가리킨다. 0번이 AI 인용 수 쌍이다. */
const PAIR_AI = METRIC_PAIRS[0].id;
const PAIR_PLAIN = METRIC_PAIRS[1].id;
const PAIR_OTHER = METRIC_PAIRS[3].id;

async function expectBaseClean(): Promise<void> {
  const base = await problemsOf(RECORDS_OK, "judged");
  expect(base.ok, `RECORDS_OK 검사 ${base.ok ? "" : errorText(base.error)}`).toBe(true);
  expect(base.ok && base.value, "RECORDS_OK 문제 목록").toEqual([]);
}

function variant(ac: string, stage: RecordStage, name: string, records: RecordVariant["records"], expectProblem: boolean, extra: Partial<RecordVariant> = {}): RecordVariant {
  return { name, stage, ac, records, expectProblem, ...extra };
}

describe("AI 인용 기록", () => {
  it("TC-seo-geo-aeo-037 검사기가 AI 인용 기록의 행 수·질문 글자·날짜·인용 수 위반을 AC-seo-geo-aeo-027 로 낸다", async () => {
    await expectBaseClean();
    const make = (name: string, change: (r: EditableRecords) => void) => variant(AC.ai, "judged", name, mutate(RECORDS_OK, change), true);
    const variants = [
      make("가 기준 첫 주에서 한 행을 지움", (r) => void r.aiCitations.splice(r.aiCitations.findIndex((a) => a.weekStart === BASELINE_WEEKS[0]), 1)),
      make("나 배포 뒤 둘째 주 한 행의 질문 끝에 물음표", (r) => void (r.aiCitations.find((a) => a.weekStart === AFTER_WEEKS[1])!.query += "?")),
      make("다 한 행의 askedOn 이 그 주 밖", (r) => void (r.aiCitations[0]!.askedOn = addDays(r.aiCitations[0]!.weekStart, 30))),
      make("라 인용 예 행의 citedRef 가 빈칸", (r) => void (r.aiCitations.find((a) => a.cited === "예")!.citedRef = "")),
      make("마 검색어 조사 한 행의 researchedOn 이 기준 첫 주 시작", (r) => void (r.queryResearch[0]!.researchedOn = "2026-11-09")),
      make("바 기준 둘째 주 AI 인용 수 주별 값이 3", (r) => void (r.weeklyValues.find((w) => w.metric === PAIR_AI && w.phase === PHASE_BASELINE && w.weekStart === BASELINE_WEEKS[1])!.value = 3)),
      make("사 기준 셋째 주 perplexity 행 20개를 지움", (r) => void (r.aiCitations = r.aiCitations.filter((a) => !(a.weekStart === BASELINE_WEEKS[2] && a.engine === "perplexity")))),
    ];
    expect(await recordMisses(variants), "변형별 기대와 어긋난 점").toEqual([]);
  });
});

describe("배포 뒤 9~12주째 기록", () => {
  it("TC-seo-geo-aeo-038 검사기가 배포 뒤 9~12주째 기록의 시작·이어짐·평균·질문 목록 위반을 AC-seo-geo-aeo-028 로 낸다", async () => {
    await expectBaseClean();
    const shifted = mutate(RECORDS_OK, (r) => {
      for (const row of r.weeklyValues.filter((w) => w.phase === PHASE_AFTER)) {
        row.weekStart = addDays(row.weekStart, 7);
        row.measuredOn = addDays(row.measuredOn, 7);
      }
      for (const row of r.aiCitations.filter((a) => AFTER_WEEKS.includes(a.weekStart as (typeof AFTER_WEEKS)[number]))) {
        row.weekStart = addDays(row.weekStart, 7);
        row.askedOn = addDays(row.askedOn, 7);
      }
    });
    const changes: { name: string; records: RecordVariant["records"]; extra?: Partial<RecordVariant> }[] = [
      { name: "가 배포 뒤 네 주를 한 주씩 미룸", records: shifted, extra: { messageIncludes: ["2027-02-08"] } },
      { name: "나 배포 뒤 셋째 주를 지워 빈 주를 만듦", records: mutate(RECORDS_OK, (r) => void (r.weeklyValues = r.weeklyValues.filter((w) => !(w.phase === PHASE_AFTER && w.weekStart === AFTER_WEEKS[2])))) },
      { name: "다 배포 뒤 주 평균 하나가 12.25", records: mutate(RECORDS_OK, (r) => void (r.weeklyAverages.find((a) => a.metric === PAIR_PLAIN && a.phase === PHASE_AFTER)!.average = 12.25)) },
      { name: "라 한 쌍의 배포 뒤 행을 모두 지움", records: mutate(RECORDS_OK, (r) => void (r.weeklyValues = r.weeklyValues.filter((w) => !(w.metric === PAIR_OTHER && w.phase === PHASE_AFTER)))) },
      { name: "마 배포 뒤 AI 인용 질문이 조사 기록에 없는 문장", records: mutate(RECORDS_OK, (r) => void (r.aiCitations.find((a) => a.weekStart === AFTER_WEEKS[0])!.query = "조사 기록에 없는 질문입니다")) },
    ];
    const variants = (["deployed", "judged"] as const).flatMap((stage) => changes.map((c) => variant(AC.after, stage, c.name, c.records, true, c.extra)));
    expect(await recordMisses(variants), "변형별 기대와 어긋난 점").toEqual([]);
  });
});

describe("사이트맵 제출 기록", () => {
  it("TC-seo-geo-aeo-039 검사기가 사이트맵 제출 기록의 주소·상태·날짜 위반을 AC-seo-geo-aeo-033 으로 낸다", async () => {
    await expectBaseClean();
    const editSubmitted = (value: string) => mutate(RECORDS_OK, (r) => void (r.tools[0]!.submittedOn = value));
    const file = ["ops-log.md"];
    const variants = [
      variant(AC.sitemap, "deployed", "가 서치 콘솔 sitemapUrl 이 다른 호스트", mutate(RECORDS_OK, (r) => void (r.tools[0]!.sitemapUrl = `${OTHER_ORIGIN}/sitemap.xml`)), true, { files: file }),
      variant(AC.sitemap, "deployed", "나 서치어드바이저 sitemapStatus 가 대기", mutate(RECORDS_OK, (r) => void (r.tools[1]!.sitemapStatus = "대기")), true, { files: file }),
      variant(AC.sitemap, "deployed", "다 submittedOn 이 배포 B 앞", editSubmitted("2026-12-08"), true, { files: file }),
      variant(AC.sitemap, "deployed", "라 submittedOn 이 빈칸", editSubmitted(""), true, { files: file }),
      variant(AC.sitemap, "baseline", "대조군 마 baseline 단계에서 submittedOn 빈칸", editSubmitted(""), false),
    ];
    expect(await recordMisses(variants), "변형별 기대와 어긋난 점").toEqual([]);
  });
});

describe("판정 기록", () => {
  it("TC-seo-geo-aeo-041 검사기가 판정 기록의 행·날짜·판정·평균 위반을 AC-seo-geo-aeo-035 로 낸다", async () => {
    await expectBaseClean();
    const noImprovement = (judgment: string) =>
      mutate(RECORDS_OK, (r) => {
        const pair = r.weeklyValues.filter((w) => w.metric === PAIR_PLAIN && w.phase === PHASE_AFTER);
        [3, 4, 4, 4].forEach((value, i) => void (pair[i]!.value = value));
        r.weeklyAverages.find((a) => a.metric === PAIR_PLAIN && a.phase === PHASE_AFTER)!.average = 3.75;
        (r.judgments.find((j) => j.metric === PAIR_PLAIN) as { judgment: string }).judgment = judgment;
      });
    const variants = [
      variant(AC.judged, "judged", "가 한 쌍의 판정 행을 지움", mutate(RECORDS_OK, (r) => void (r.judgments = r.judgments.filter((j) => j.metric !== PAIR_PLAIN))), true),
      variant(AC.judged, "judged", "나 judgedOn 이 12주째 끝 날짜와 같음", mutate(RECORDS_OK, (r) => r.judgments.forEach((j) => void (j.judgedOn = "2027-03-07"))), true),
      variant(AC.judged, "judged", "다 배포 뒤 값이 기준과 같은데 판정이 성공", noImprovement("성공"), true),
      variant(AC.judged, "judged", "라 판정 행의 baselineAverage 가 4", mutate(RECORDS_OK, (r) => void ((r.judgments.find((j) => j.metric === PAIR_PLAIN) as unknown as { baselineAverage: number }).baselineAverage = 4)), true),
      variant(AC.judged, "judged", "마 판정 값이 실패", mutate(RECORDS_OK, (r) => void ((r.judgments[0] as { judgment: string }).judgment = "실패")), true),
      variant(AC.judged, "judged", "대조군 다를 성공 아님으로 고침", noImprovement("성공 아님"), false),
    ];
    expect(await recordMisses(variants), "변형별 기대와 어긋난 점").toEqual([]);
  });
});

describe("이어짐 기록", () => {
  it("TC-seo-geo-aeo-042 검사기가 이어짐 기록의 주·칸·화면 이름 위반을 AC-seo-geo-aeo-036 으로 낸다", async () => {
    await expectBaseClean();
    const file = ["metrics.md"];
    const make = (name: string, change: (r: EditableRecords) => void) => variant(AC.funnel, "judged", name, mutate(RECORDS_OK, change), true, { files: file });
    const variants = [
      make("가 넷째 주 행을 지움", (r) => void r.funnel.pop()),
      make("나 셋째 주 screens 를 빈칸으로", (r) => void (r.funnel[2]!.screens = "")),
      make("다 첫 주 weekStart 가 9주째 밖", (r) => void (r.funnel[0]!.weekStart = "2027-02-01")),
      make("라 한 칸이 숫자도 볼 수 없음도 아닌 빈칸", (r) => void (r.funnel[0]!.resultFromBirthInput = "")),
      variant(AC.funnel, "judged", "대조군 RECORDS_OK 셋째 주의 볼 수 없음과 화면 이름", RECORDS_OK, false),
    ];
    expect(await recordMisses(variants), "변형별 기대와 어긋난 점").toEqual([]);
  });
});

describe("영어 유입 기록", () => {
  it("TC-seo-geo-aeo-063 검사기가 영어 유입 기록의 주·값·평균·판정 위반을 AC-seo-geo-aeo-043 으로 낸다", async () => {
    await expectBaseClean();
    const files = ["metrics.md", "ops-log.md"];
    const zeroVisits = (judgment: string) =>
      mutate(RECORDS_OK, (r) => {
        r.englishVisits.forEach((v) => void (v.value = 0));
        r.englishJudgments[0]!.afterAverage = 0;
        (r.englishJudgments[0] as { judgment: string }).judgment = judgment;
      });
    const make = (name: string, change: (r: EditableRecords) => void, extra: Partial<RecordVariant> = {}) => variant(AC.english, "judged", name, mutate(RECORDS_OK, change), true, { files, ...extra });
    const variants = [
      make("가 셋째 주 행을 지움", (r) => void r.englishVisits.splice(2, 1)),
      make("나 네 주를 한 주씩 미룸", (r) => r.englishVisits.forEach((v) => void ((v.weekStart = addDays(v.weekStart, 7)), (v.measuredOn = addDays(v.measuredOn, 7))))),
      make("다 한 주 값이 1.5", (r) => void (r.englishVisits[1]!.value = 1.5)),
      make("라 afterAverage 가 1.25", (r) => void (r.englishJudgments[0]!.afterAverage = 1.25)),
      variant(AC.english, "judged", "마 값이 모두 0 인데 판정이 성공", zeroVisits("성공"), true, { files }),
      make("바 judgedOn 이 12주째 끝 날짜와 같음", (r) => void (r.englishJudgments[0]!.judgedOn = "2027-03-07")),
      make("사 영어 판정 행을 지움", (r) => void (r.englishJudgments = [])),
      make(
        "아 영어를 켠 배포 날짜가 바뀜",
        // ADR-0011 6절 DeployRow 꼴이다. 스텁 타입에는 name·commit 이 없어 형 변환으로 넣는다.
        (r) =>
          void r.deploys.push({
            name: "locales_change",
            commit: "locales-change-fixture",
            finishedAt: "2026-11-20T10:00:00+09:00",
            indexing: "off",
            locales: "ko,en",
          } as never),
        { messageIncludes: ["2027-01-18"] },
      ),
      variant(AC.english, "judged", "대조군 마를 성공 아님으로 고침", zeroVisits("성공 아님"), false),
      variant(AC.english, "deployed", "대조군 자 deployed 단계에서 영어 판정 행을 지움", mutate(RECORDS_OK, (r) => void (r.englishJudgments = [])), false),
    ];
    expect(await recordMisses(variants), "변형별 기대와 어긋난 점").toEqual([]);
  });
});
