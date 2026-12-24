import { computeAll } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { fmt } from "../format";
import * as F from "../fortune";
import type { Locale } from "../locale";
import { pack } from "../packs";
import { buildLuckReport, type LuckChapterDetail } from "../premium/luckReport";
import decadesKo from "../variety/decades-ko.json";

/*
 * 대운 첫 구간이 3~12세에 걸리는 사람의 결과 화면에 어른 장면이 나오지 않는지 본다.
 * 사전 검사는 한국어 사전만 본다. 다른 언어는 번역 파일 키 검사가 모양을 맞춘다.
 */
const KO: Locale = "ko";

// 어린 구간 문장에 쓰면 안 되는 낱말이다. 앞 열한 개(월급~퇴근)는 narrate.test.ts 의
// 검사와 같고 뒤 일곱 개(직함~빚)는 이 파일에서 더했다.
const ADULT_ONLY = [
  "월급", "회의", "결혼", "상사", "경력", "몸값", "연금", "이직", "부업", "가계부", "퇴근",
  "직함", "자격", "사귈", "연애", "연봉", "투자", "빚",
];

const TEN_GODS = ["비견", "겁재", "식신", "상관", "정재", "편재", "정관", "편관", "정인", "편인"];

interface ChildLines {
  childHeadline?: string;
  childCopy?: string;
}

interface StageLines extends ChildLines {
  headline: string;
  decade: string;
}

const STAGES = pack(KO).fortune.stages as Record<string, StageLines>;

// 유료 리포트 십신 카드에서 어린 구간이 쓰는 여섯 칸이다.
const CHILD_REPORT_KEYS = [
  "childOverview", "childWealth", "childRelation", "childWork", "childTodo", "childAvoid",
] as const;

type ReportLines = Partial<Record<(typeof CHILD_REPORT_KEYS)[number], string>>;

const DETAILS = pack(KO).luckReport.details as Record<string, ReportLines>;

const FIXED_NOW = new Date("2026-09-06T00:00:00+09:00");

// 표본은 2012-01-01 부터 29일 간격으로 150일치에 남녀를 곱한 300명이다.
// 대운 시작 나이는 절입일까지 남거나 지난 날수를 3 으로 나눠 정한다.
// 절기 간격(약 30일)과 어긋나는 29일 간격이면 1~10세가 고루 나온다.
// 지금(FIXED_NOW) 나이가 2~14세라 어린 구간을 지나는 중인 사람도 섞인다.
const DAY_MS = 24 * 60 * 60 * 1000;
const FIRST_BIRTH = Date.UTC(2012, 0, 1);

const SAMPLES = (["male", "female"] as const).flatMap((gender) =>
  Array.from({ length: 150 }, (_, i) => {
    const date = new Date(FIRST_BIRTH + i * 29 * DAY_MS).toISOString().slice(0, 10);
    return computeAll({ date, gender }, FIXED_NOW);
  }),
);

interface Period {
  fromAge: number;
  toAge: number;
  tenGod: string;
}

interface Row {
  chapter: F.LuckChapter;
  period: Period;
  // 같은 사람의 대운 전체다. 앞 구간에 같은 십신이 있었는지 볼 때 쓴다.
  periods: Period[];
  index: number;
}

// 엔진이 만든 대운(period)과 luckChapters 가 만든 구간(chapter)을 같은 순서로 맞댄다.
const ROWS: Row[] = SAMPLES.flatMap((readings) => {
  const periods = readings.saju.raw.luck ?? [];
  return F.luckChapters(readings, KO).map((chapter, index) => ({
    chapter,
    period: periods[index]!,
    periods,
    index,
  }));
});

// 구현의 isChildChapter 를 부르지 않고 경계를 여기에 한 번 더 적는다.
// 구현을 그대로 따라 쓰면 경계를 바꿀 때 테스트 값도 같이 바뀌어서 변경을 잡지 못한다.
const isChild = (toAge: number) => toAge < 13;
const CHILD_ROWS = ROWS.filter(({ period }) => isChild(period.toAge));
const ADULT_ROWS = ROWS.filter(({ period }) => !isChild(period.toAge));

const describeRow = ({ chapter, period }: Row) =>
  `${period.fromAge}~${period.toAge}세 ${period.tenGod}: ${chapter.headline} / ${chapter.copy}`;

// 나이대 경계도 구현을 부르지 않고 한 번 더 적는다. 구간 한가운데 나이가 25·40·55·70 에서 갈린다.
function expectedLead({ tenGod, fromAge, toAge }: Period): { headline: string; copy: string } {
  const mid = (fromAge + toAge) / 2;
  const band = mid < 25 ? "youth" : mid < 40 ? "settle" : mid < 55 ? "middle" : mid < 70 ? "later" : "elder";
  return (decadesKo as Record<string, Record<string, { headline: string; copy: string }>>)[tenGod]![band]!;
}

// 앞 구간에 같은 십신이 없으면 나이대 글이고 있으면 가장 가까운 앞 구간을 가리키는 반복 문장이다.
function expectedAdultCopy({ period, periods, index }: Row): string {
  const t = pack(KO).fortune;
  const previous = periods
    .slice(0, index)
    .map((p) => p.tenGod)
    .lastIndexOf(period.tenGod);
  if (previous < 0) return expectedLead(period).copy;
  const earlier = periods[previous]!;
  return fmt(previous === index - 1 ? t.repeatAdjacent : t.repeatLater, {
    previous: fmt(t.ageRange, { from: earlier.fromAge, to: earlier.toAge }),
    span: t.spanDecade,
  });
}

// 유료 리포트 구간을 엔진의 대운과 같은 순서로 맞댄다.
const REPORT_KEYS = ["headline", "overview", "wealth", "relation", "work", "todo", "avoid"] as const;

interface ReportRow {
  detail: LuckChapterDetail;
  period: Period;
}

const REPORT_ROWS: ReportRow[] = SAMPLES.flatMap((readings) => {
  const periods = readings.saju.raw.luck ?? [];
  return (buildLuckReport(readings, KO)?.chapters ?? []).map((detail, index) => ({
    detail,
    period: periods[index]!,
  }));
});

const REPORT_CHILD_ROWS = REPORT_ROWS.filter(({ period }) => isChild(period.toAge));
const REPORT_ADULT_ROWS = REPORT_ROWS.filter(({ period }) => !isChild(period.toAge));

const ADULT_DETAILS = pack(KO).luckReport.details as Record<
  string,
  Record<"overview" | "wealth" | "relation" | "work" | "todo" | "avoid", string>
>;

const describeReport = ({ detail, period }: ReportRow) =>
  `${period.fromAge}~${period.toAge}세 ${period.tenGod}: ${detail.headline}`;

// 한국어 사전의 첫 문장은 마침표까지다.
const firstSentenceOf = (text: string) => {
  const end = text.indexOf(".");
  return end < 0 ? text : text.slice(0, end + 1);
};

describe("어린 구간 문장", () => {
  it("십신 열 개 모두 사전에 어린 구간 제목과 본문이 채워져 있다", () => {
    const empty = TEN_GODS.flatMap((god) =>
      (["childHeadline", "childCopy"] as const)
        .filter((key) => !STAGES[god]?.[key]?.trim())
        .map((key) => `${god}.${key}`),
    );
    expect(empty).toEqual([]);
  });

  it("어린 구간 제목과 본문 사전에는 어른에게만 맞는 말이 없다", () => {
    const hits = TEN_GODS.flatMap((god) =>
      [STAGES[god]?.childHeadline ?? "", STAGES[god]?.childCopy ?? ""].flatMap((text) =>
        ADULT_ONLY.filter((word) => text.includes(word)).map((word) => `${god} "${word}": ${text}`),
      ),
    );
    expect(hits).toEqual([]);
  });

  it("표본 대운에는 끝 나이 12 인 구간과 13 인 구간이 모두 나온다", () => {
    const toAges = new Set(ROWS.map(({ period }) => period.toAge));
    expect([12, 13].filter((age) => !toAges.has(age))).toEqual([]);
  });

  it("끝 나이가 13 미만인 구간의 제목과 본문에는 어른에게만 맞는 말이 없다", () => {
    const hits = CHILD_ROWS.flatMap((row) =>
      ADULT_ONLY.filter((word) => `${row.chapter.headline} ${row.chapter.copy}`.includes(word)).map(
        (word) => `"${word}" ${describeRow(row)}`,
      ),
    );
    expect(hits).toEqual([]);
  });

  it("끝 나이가 13 미만인 구간은 사전의 어린 구간 제목과 본문을 쓴다", () => {
    const wrong = CHILD_ROWS.filter(
      ({ chapter, period }) =>
        chapter.headline !== STAGES[period.tenGod]?.childHeadline ||
        chapter.copy !== STAGES[period.tenGod]?.childCopy,
    ).map(describeRow);
    expect(wrong).toEqual([]);
  });

  it("끝 나이가 13 이상인 구간의 제목과 본문은 나이대에 맞춘 글이다", () => {
    const wrong = ADULT_ROWS.filter(
      (row) =>
        row.chapter.headline !== expectedLead(row.period).headline ||
        row.chapter.copy !== expectedAdultCopy(row),
    ).map(describeRow);
    expect(wrong).toEqual([]);
  });

  it("구간 순서와 지금 구간 표시는 엔진의 대운과 같다", () => {
    const actual = SAMPLES.map((readings) =>
      F.luckChapters(readings, KO).map(({ fromAge, toAge, current }) => ({ fromAge, toAge, current })),
    );
    const expected = SAMPLES.map((readings) => {
      const nowFrom = readings.saju.raw.currentLuck?.fromAge;
      return (readings.saju.raw.luck ?? []).map(({ fromAge, toAge }) => ({
        fromAge,
        toAge,
        current: fromAge === nowFrom,
      }));
    });
    expect(actual).toEqual(expected);
  });

  it("십신 열 개 모두 사전에 어린 구간 유료 리포트 여섯 칸이 채워져 있다", () => {
    const empty = TEN_GODS.flatMap((god) =>
      CHILD_REPORT_KEYS.filter((key) => !DETAILS[god]?.[key]?.trim()).map((key) => `${god}.${key}`),
    );
    expect(empty).toEqual([]);
  });

  // 리포트 제목은 childOverview 의 첫 문장이 된다. 그 문장도 따로 올려서 제목에 걸린 낱말을 짚는다.
  it("어린 구간 유료 리포트 사전에는 어른에게만 맞는 말이 없다", () => {
    const targets = TEN_GODS.flatMap((god): [string, string][] => {
      const overview = DETAILS[god]?.childOverview ?? "";
      const end = overview.indexOf(".");
      return [
        ...CHILD_REPORT_KEYS.map((key): [string, string] => [`${god}.${key}`, DETAILS[god]?.[key] ?? ""]),
        [`${god} 리포트 제목`, end < 0 ? overview : overview.slice(0, end + 1)],
      ];
    });
    const hits = targets.flatMap(([where, text]) =>
      ADULT_ONLY.filter((word) => text.includes(word)).map((word) => `${where} "${word}": ${text}`),
    );
    expect(hits).toEqual([]);
  });

  it("끝 나이가 13 미만인 구간의 유료 리포트 제목과 여섯 칸에는 어른에게만 맞는 말이 없다", () => {
    const hits = REPORT_CHILD_ROWS.flatMap((row) =>
      REPORT_KEYS.flatMap((key) =>
        ADULT_ONLY.filter((word) => row.detail[key].includes(word)).map(
          (word) => `"${word}" ${describeReport(row)} ${key}: ${row.detail[key]}`,
        ),
      ),
    );
    expect(hits).toEqual([]);
  });

  it("끝 나이가 13 미만인 구간의 유료 리포트는 사전의 어린 구간 문장을 쓴다", () => {
    const wrong = REPORT_CHILD_ROWS.filter(({ detail, period }) => {
      const lines = DETAILS[period.tenGod] ?? {};
      return (
        detail.headline !== firstSentenceOf(lines.childOverview ?? "") ||
        detail.overview !== lines.childOverview ||
        detail.wealth !== lines.childWealth ||
        detail.relation !== lines.childRelation ||
        detail.work !== lines.childWork ||
        detail.todo !== lines.childTodo ||
        detail.avoid !== lines.childAvoid
      );
    }).map(describeReport);
    expect(wrong).toEqual([]);
  });

  it("끝 나이가 13 이상인 구간의 유료 리포트는 사전의 기존 문장 그대로다", () => {
    const wrong = REPORT_ADULT_ROWS.filter(({ detail, period }) => {
      const lines = ADULT_DETAILS[period.tenGod];
      return (
        !lines ||
        detail.headline !== firstSentenceOf(lines.overview) ||
        REPORT_KEYS.some((key) => key !== "headline" && detail[key] !== lines[key])
      );
    }).map(describeReport);
    expect(wrong).toEqual([]);
  });

  it("유료 리포트의 구간 순서와 지금 구간 표시는 엔진의 대운과 같다", () => {
    const actual = SAMPLES.map((readings) =>
      (buildLuckReport(readings, KO)?.chapters ?? []).map(({ fromAge, toAge, current }) => ({
        fromAge,
        toAge,
        current,
      })),
    );
    const expected = SAMPLES.map((readings) => {
      const nowFrom = readings.saju.raw.currentLuck?.fromAge;
      return (readings.saju.raw.luck ?? []).map(({ fromAge, toAge }) => ({
        fromAge,
        toAge,
        current: fromAge === nowFrom,
      }));
    });
    expect(actual).toEqual(expected);
  });

  it("유료 리포트의 전환점 문장과 지금 구간 요약은 어린 구간 분기와 상관없이 만들어진다", () => {
    const t = pack(KO).luckReport;
    const wrong = SAMPLES.flatMap((readings) => {
      const report = buildLuckReport(readings, KO);
      const periods = readings.saju.raw.luck ?? [];
      const later = new Set(periods.slice(1).map((p) => p.fromAge));
      const current = readings.saju.raw.currentLuck;
      const expectedNow = current ? fmt(t.now, { from: current.fromAge, to: current.toAge }) : null;
      const badPoints = (report?.turningPoints ?? []).filter(
        (point) => ![t.turnOutIn, t.turnInOut].includes(point.note) || !later.has(point.age),
      );
      return report?.now === expectedNow && badPoints.length === 0
        ? []
        : [`now=${report?.now} 기대=${expectedNow} 전환점=${JSON.stringify(badPoints)}`];
    });
    expect(wrong).toEqual([]);
  });
});
