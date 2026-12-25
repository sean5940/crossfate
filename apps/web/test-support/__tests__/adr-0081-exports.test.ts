/**
 * ADR-0081 6절이 정한 공개 이름이 모두 있는지, 시그니처가 맞는지, 구현한 자리가 약속한 값을 내는지 확인한다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { computeBirthReadings, type BirthInput, type TenGod } from "@crossfate/engines";
import {
  MANSE_RULE_LINES,
  pickTaekil,
  taekilMonthOptions,
  taekilRuleLines,
  type DateKey,
  type RuleLine,
  type TaekilOptions,
  type TaekilPurpose,
  type TaekilResult,
  type YearMonth,
} from "@crossfate/engines/date-tools";
import { createElement, type JSX, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, expectTypeOf, it } from "vitest";

import { DateToolEntryList } from "@/components/date-tools/DateToolEntryList";
import { DateToolEntryTracker } from "@/components/date-tools/DateToolEntryTracker";
import { DateToolScreen, type DateToolStatus } from "@/components/date-tools/DateToolScreen";
import { dateToolCopy, dateToolScreenCopy, type DateToolScreenCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import {
  ANALYTICS_EVENT_PARAMS,
  ANALYTICS_EVENT_PARAM_VALUES,
  sanitizeEventParams,
  type AnalyticsEventParamMap,
} from "@/lib/analytics/events";
import {
  checkBirthDraft,
  DATE_TOOL_BIRTH_STORAGE_KEY,
  readStoredBirth,
  storeBirth,
  type BirthDraftError,
  type DateToolBirthDraft,
} from "@/lib/date-tools/birth";
import {
  DATE_TOOL_ENTRIES,
  dateToolHref,
  type DateTool,
  type DateToolPlace,
} from "@/lib/date-tools/entries";
import { loadDateTools } from "@/lib/date-tools/load";
import { LOCALE_ROUTE_TABLE } from "@/lib/i18n/language-links";
import { PAGE_KIND_LOCALES, type PublicPageKind } from "@/server/seo/public-pages";
import { personalResultBranchTenGods, SAMPLE_BIRTH_DRAFT, toBirthInput } from "@/test-support/manse-daily-taekil-i2";

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

const EXPORT_TABLE: readonly (readonly [file: string, names: readonly string[]])[] = [
  ["packages/engines/src/taekil/pick.ts", ["TaekilOptions", "pickTaekil", "taekilMonthOptions"]],
  ["packages/engines/src/manse-texts/index.ts", ["RuleLine", "MANSE_RULE_LINES", "taekilRuleLines"]],
  [
    "apps/web/lib/date-tools/entries.ts",
    ["DateTool", "DateToolPlace", "DATE_TOOL_ENTRIES", "dateToolHref"],
  ],
  [
    "apps/web/lib/date-tools/birth.ts",
    [
      "DateToolBirthDraft",
      "BirthDraftError",
      "checkBirthDraft",
      "DATE_TOOL_BIRTH_STORAGE_KEY",
      "readStoredBirth",
      "storeBirth",
    ],
  ],
  ["apps/web/lib/date-tools/load.ts", ["loadDateTools"]],
  ["apps/web/components/date-tools/DateToolScreen.tsx", ["DateToolStatus", "DateToolScreen"]],
  ["apps/web/components/date-tools/DateToolEntryList.tsx", ["DateToolEntryList"]],
  ["apps/web/components/date-tools/DateToolEntryTracker.tsx", ["DateToolEntryTracker"]],
  ["apps/web/app/[locale]/manse/page.tsx", ["generateMetadata", "default"]],
  ["apps/web/app/[locale]/iljin/page.tsx", ["generateMetadata", "default"]],
  ["apps/web/app/[locale]/taekil/page.tsx", ["generateMetadata", "default"]],
  ["apps/web/test-support/manse-daily-taekil-i2.ts", ["toBirthInput", "personalResultBranchTenGods"]],
];

function hasExport(source: string, name: string): boolean {
  if (name === "default") return /^export default (?:async )?function\b/m.test(source);
  return new RegExp(`^export (?:type|interface|const|(?:async )?function) ${name}\\b`, "m").test(source);
}

const TOOLS = ["manse", "iljin", "taekil"] as const;
const PURPOSES = ["move", "marriage", "opening", "contract"] as const;
const BIRTH: BirthInput = { date: "1990-05-17", time: "08:30", gender: "male" };

describe("ADR-0081 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 가 표의 이름을 모두 내보낸다", (file, names) => {
    const source = readFileSync(`${REPO_ROOT}/${file}`, "utf8");
    expect(names.filter((name) => !hasExport(source, name))).toEqual([]);
  });

  it("입구 셋은 만세력·오늘의 일진·택일 차례이고 한국어 밖 주소에만 언어 접두어가 붙는다", () => {
    expect(DATE_TOOL_ENTRIES.map(({ tool, path }) => [tool, path, dateToolCopy("ko").tools[tool].name])).toEqual([
      ["manse", "/manse", "만세력"],
      ["iljin", "/iljin", "오늘의 일진"],
      ["taekil", "/taekil", "택일"],
    ]);
    expect(TOOLS.map((tool) => dateToolHref(tool, "ko"))).toEqual(["/manse", "/iljin", "/taekil"]);
    expect(TOOLS.map((tool) => dateToolHref(tool, "zh-hant"))).toEqual(["/zh-hant/manse", "/zh-hant/iljin", "/zh-hant/taekil"]);
  });

  it("이어 쓰는 입력의 저장 열쇠", () => {
    expect(DATE_TOOL_BIRTH_STORAGE_KEY).toBe("crossfate:date-tools:birth:v1");
  });

  it("세 화면과 손 없는 날은 켜진 언어 모두에 있다", () => {
    expect([PAGE_KIND_LOCALES.date_tool, PAGE_KIND_LOCALES.sonnal]).toEqual(["enabled", "enabled"]);
    for (const [locale, routes] of Object.entries(LOCALE_ROUTE_TABLE)) {
      expect(routes, locale).toEqual(
        expect.arrayContaining(["/manse", "/iljin", "/taekil", "/taekil/sonnal", "/taekil/sonnal/[month]"]),
      );
    }
  });
});

describe("시그니처", () => {
  it("엔진 함수", () => {
    expectTypeOf<TaekilOptions>().toEqualTypeOf<{ from?: DateKey }>();
    expectTypeOf(pickTaekil).toEqualTypeOf<
      (input: BirthInput, purpose: TaekilPurpose, month: YearMonth, options?: TaekilOptions) => TaekilResult
    >();
    expectTypeOf(taekilMonthOptions).toEqualTypeOf<(today: DateKey) => readonly YearMonth[]>();
    expectTypeOf(MANSE_RULE_LINES).toEqualTypeOf<readonly RuleLine<"dst" | "longitude" | "midnight">[]>();
    expectTypeOf(taekilRuleLines).toEqualTypeOf<
      (purpose: TaekilPurpose) => readonly RuleLine<"son" | "purpose" | "scope">[]
    >();
  });

  it("화면 쪽 함수와 조각", () => {
    expectTypeOf<DateTool>().toEqualTypeOf<"manse" | "iljin" | "taekil">();
    expectTypeOf<DateToolPlace>().toEqualTypeOf<"home" | "result">();
    expectTypeOf<BirthDraftError>().toEqualTypeOf<"empty" | "invalid_date" | "future" | "out_of_range">();
    expectTypeOf<DateToolStatus>().toEqualTypeOf<
      "input" | "loading" | "input_error" | "failed" | "offline" | "result"
    >();
    expectTypeOf<DateToolBirthDraft>().toEqualTypeOf<{
      year: string;
      month: string;
      day: string;
      time: string;
      place: string;
      gender: "" | "female" | "male";
    }>();
    expectTypeOf(checkBirthDraft).toEqualTypeOf<
      (
        draft: DateToolBirthDraft,
        today: DateKey,
      ) =>
        | { ok: true; input: BirthInput }
        | { ok: false; error: Exclude<BirthDraftError, "out_of_range">; field: "year" | "month" | "day" }
    >();
    expectTypeOf(readStoredBirth).toEqualTypeOf<
      (storage: Pick<Storage, "getItem"> | null) => DateToolBirthDraft | null
    >();
    expectTypeOf(storeBirth).toEqualTypeOf<
      (storage: Pick<Storage, "setItem"> | null, draft: DateToolBirthDraft) => void
    >();
    expectTypeOf(loadDateTools).toEqualTypeOf<() => Promise<typeof import("@crossfate/engines/date-tools")>>();
    expectTypeOf(DateToolScreen).toEqualTypeOf<
      (props: { tool: DateTool; copy: DateToolScreenCopy; defaultCountry?: string; example?: ReactNode; guide?: ReactNode }) => JSX.Element
    >();
    expectTypeOf(DateToolEntryList).toEqualTypeOf<
      (props: { locale: AppLocale; place: DateToolPlace }) => JSX.Element
    >();
    expectTypeOf(DateToolEntryTracker).toEqualTypeOf<(props: { place: DateToolPlace }) => null>();
    expectTypeOf<"date_tool">().toExtend<PublicPageKind>();
  });

  it("시험 지원 함수", () => {
    expectTypeOf(toBirthInput).toEqualTypeOf<(draft: DateToolBirthDraft) => BirthInput>();
    expectTypeOf(personalResultBranchTenGods).toEqualTypeOf<
      (input: BirthInput) => { year: TenGod; month: TenGod; day: TenGod; hour: TenGod | null }
    >();
  });
});

describe("이벤트 여섯", () => {
  it.each([
    ["date_tool_open", ["tool"], { tool: TOOLS }],
    ["date_tool_result", ["tool"], { tool: TOOLS }],
    ["taekil_reason_view", [], undefined],
    ["taekil_reason_open", ["purpose"], { purpose: PURPOSES }],
    ["date_tool_entry_view", ["place"], { place: ["home", "result"] }],
    ["date_tool_entry_click", ["place", "tool"], { place: ["home", "result"], tool: TOOLS }],
  ] as const)("%s 의 칸은 %j 다", (name, keys, values) => {
    expect(ANALYTICS_EVENT_PARAMS[name]).toEqual(keys);
    expect(ANALYTICS_EVENT_PARAM_VALUES[name]).toEqual(values);
  });

  it("매개변수 타입", () => {
    expectTypeOf<AnalyticsEventParamMap["date_tool_open"]>().toEqualTypeOf<{ tool: DateTool }>();
    expectTypeOf<AnalyticsEventParamMap["date_tool_result"]>().toEqualTypeOf<{ tool: DateTool }>();
    expectTypeOf<AnalyticsEventParamMap["taekil_reason_open"]>().toEqualTypeOf<{ purpose: TaekilPurpose }>();
    expectTypeOf<AnalyticsEventParamMap["date_tool_entry_view"]>().toEqualTypeOf<{ place: DateToolPlace }>();
    expectTypeOf<AnalyticsEventParamMap["date_tool_entry_click"]>().toEqualTypeOf<{
      place: DateToolPlace;
      tool: DateTool;
    }>();
  });

  it("허용 값은 지나가고 표 밖의 값은 걸러진다", () => {
    expect(sanitizeEventParams("date_tool_entry_click", { place: "home", tool: "iljin" })).toEqual({
      place: "home",
      tool: "iljin",
    });
    expect(sanitizeEventParams("taekil_reason_view", {})).toEqual({});
    expect(sanitizeEventParams("taekil_reason_open", { purpose: "2027-03" } as never)).toBeNull();
  });
});

describe("구현이 들어온 자리", () => {
  it("엔진이 달 목록과 규칙 세 줄을 낸다", () => {
    expect(taekilMonthOptions("2026-12-23")).toHaveLength(13);
    expect(MANSE_RULE_LINES).toHaveLength(3);
    for (const purpose of PURPOSES) expect(taekilRuleLines(purpose)).toHaveLength(3);
  });

  it("넷째 인자의 날보다 앞선 날은 고르지 않는다", () => {
    const result = pickTaekil(BIRTH, "marriage", "2027-01", { from: "2027-01-20" });
    if (!result.ok) throw new Error(result.error);
    expect(result.picks.length).toBeGreaterThan(0);
    expect(result.picks.filter(({ date }) => date < "2027-01-20")).toEqual([]);
  });

  it("시안의 출생 입력을 계산 입력으로 바꾼다", () => {
    expect(checkBirthDraft(SAMPLE_BIRTH_DRAFT, "2026-12-23").ok).toBe(true);
    expect(toBirthInput(SAMPLE_BIRTH_DRAFT)).toMatchObject({ date: "1965-03-21", time: "14:00", gender: "female" });
  });

  it("저장한 출생 입력을 다시 읽는다", () => {
    const stored = new Map<string, string>();
    storeBirth({ setItem: (key, value) => void stored.set(key, value) }, SAMPLE_BIRTH_DRAFT);
    expect(readStoredBirth({ getItem: (key) => stored.get(key) ?? null })).toEqual(SAMPLE_BIRTH_DRAFT);
  });

  it.each(TOOLS)("화면 %s 는 서버에서 입력 상태로 그린다", (tool) => {
    const html = renderToStaticMarkup(createElement(DateToolScreen, { tool, copy: dateToolScreenCopy("ko") }));
    expect(html).toContain(`data-date-tool="${tool}"`);
    expect(html).toContain('data-status="input"');
  });
});

describe("입구 조각", () => {
  it.each(["home", "result"] as const)("%s 자리의 입구는 언어마다 셋을 그린다", (place) => {
    for (const locale of ["ko", "en", "ja", "zh-hant", "th", "vi"] as const) {
      const html = renderToStaticMarkup(createElement(DateToolEntryList, { locale, place }));
      expect([...html.matchAll(/data-date-tool-entry="(\w+)"/g)].map((match) => match[1]), locale).toEqual([...TOOLS]);
      for (const tool of TOOLS) expect(html, locale).toContain(`href="${dateToolHref(tool, locale)}"`);
    }
  });

  it("노출을 세는 조각은 화면에 아무것도 그리지 않는다", () => {
    expect(renderToStaticMarkup(createElement(DateToolEntryTracker, { place: "home" }))).toBe("");
  });
});

describe("스텁이 아닌 자리", () => {
  it("계산 묶음을 받으면 엔진 함수가 들어 있다", async () => {
    expect((await loadDateTools()).pickTaekil).toBe(pickTaekil);
  });

  it("개인 결과의 지지 십신은 기존 결과 계산이 낸 값이다", () => {
    const stages = computeBirthReadings(BIRTH).saju.raw.stages.map((stage) => stage.tenGod);
    const { year, month, day, hour } = personalResultBranchTenGods(BIRTH);
    expect([year, month, day, hour]).toEqual(stages);
    expect(stages).toHaveLength(4);
    expect(personalResultBranchTenGods({ date: BIRTH.date }).hour).toBeNull();
  });
});
