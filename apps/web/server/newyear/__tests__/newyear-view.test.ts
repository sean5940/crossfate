import { computeDdi, DDI_NAMES, yearGanji } from "@crossfate/engines";
import { afterEach, describe, expect, it, vi } from "vitest";

import { KR_SEAL_GLYPHS } from "@/components/newyear/fonts";
import { NEWYEAR_LOCALES } from "@/i18n/newyear-locales";

import {
  ageInTargetYear,
  branchOfSlug,
  DDI_HANJA,
  DDI_NAMES_EN,
  DDI_SLUGS,
  ddiBirthYears,
  ddiSlugOf,
  NEWYEAR_INPUT_YEAR_RANGE,
  NEWYEAR_TARGET_YEAR,
  targetYearStage,
} from "../constants";
import { validateNewyearInput, yearOnlyBirth, type NewyearFormInput } from "../input";
import { birthPagePath, newyearDdiPagePath, newyearInputPath, newyearMyResultPath } from "../paths";
import {
  newyearOgImageUrl,
  newyearResultTitle,
  newyearSharedNote,
  newyearSharePath,
  newyearShareTitle,
  newyearShareUrl,
  parseShareToken,
  shareTokenOf,
} from "../share";
import { loadNewyearReadings, newyearTexts, ONE_LINE_SUMMARY_MAX, oneLineSummary } from "../texts";
import { buildNewyearView, buildSharedNewyearView } from "../view";

// Next 변환이 없는 vitest 에서는 글꼴 함수가 서지 않는다.
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: { fontFamily: "" } }) }));

const BRANCHES = DDI_NAMES.map((_, branch) => branch);

const dateInput = (
  calendar: "solar" | "lunar",
  year: string,
  month: string,
  day: string,
  leap = false,
): NewyearFormInput => ({ mode: "date", calendar, year, month, day, leap });

function viewOf(locale: "ko" | "en", input: NewyearFormInput) {
  const result = buildNewyearView(locale, input);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.view;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("공유로 연 결과의 제목과 첫 글", () => {
  const sharedOf = async (locale: (typeof NEWYEAR_LOCALES)[number], token: string) => {
    await loadNewyearReadings(locale);
    const view = buildSharedNewyearView(locale, token);
    if (view === null) throw new Error(token);
    return view;
  };

  it("괘가 있으면 토정비결이라고 적고 괘 번호는 싣지 않는다", async () => {
    const tojeong = await sharedOf("ko", "811-goat");
    const ddi = await sharedOf("ko", "goat");
    expect(newyearResultTitle(tojeong)).toBe("2027 토정비결 · 양띠");
    expect(newyearResultTitle(ddi)).toBe("2027 신년 운세 · 양띠");
    // 두 결과에 같은 글을 쓰므로 무엇으로 봤는지는 말하지 않는다.
    const note = "양띠인 사람의 2027 신년 운세예요. 생년월일이나 태어난 해만 넣으면 내 운세도 바로 나와요.";
    for (const view of [tojeong, ddi]) expect(newyearSharedNote(view)).toBe(note);
  });

  it.each(NEWYEAR_LOCALES)("%s: 열두 띠 모두 자리가 채워지고 괘 있는 결과의 제목이 따로 있다", async (locale) => {
    for (const slug of DDI_SLUGS) {
      const tojeong = await sharedOf(locale, `811-${slug}`);
      const ddi = await sharedOf(locale, slug);
      const titles = [newyearResultTitle(tojeong), newyearResultTitle(ddi)];
      expect(new Set(titles).size, slug).toBe(2);
      for (const text of [...titles, newyearSharedNote(tojeong)]) {
        expect(text, slug).not.toMatch(/[{}]|811/);
        expect(text, slug).toContain(locale === "th" ? "2570" : "2027");
        expect(text, slug).toContain(tojeong.ddi.ipchun.name.replace(/띠$/u, ""));
        if (locale !== "ko") expect(text, slug).not.toMatch(/[가-힣]/);
      }
    }
  });
});

describe("띠 상수", () => {
  it("열두 띠의 slug·한자·영어 이름이 지지 차례로 있다", () => {
    expect(DDI_SLUGS).toHaveLength(12);
    expect(DDI_HANJA.join("")).toBe(KR_SEAL_GLYPHS);
    expect(DDI_NAMES_EN).toHaveLength(12);
    for (const name of DDI_NAMES_EN) expect(name).toMatch(/^[A-Z][a-z]+ \([A-Z][a-z]+\)$/);
    for (const branch of BRANCHES) expect(branchOfSlug(ddiSlugOf(branch))).toBe(branch);
    expect(ddiSlugOf(7)).toBe("goat");
    expect(branchOfSlug("sheep")).toBeNull();
    expect(() => ddiSlugOf(12)).toThrow();
  });

  it("공개 범위의 해는 모두 한 띠에만 들고 오름차순이다", () => {
    const all = BRANCHES.flatMap((branch) => {
      const years = [...ddiBirthYears(branch)];
      expect(years).toEqual([...years].sort((a, b) => a - b));
      return years;
    });
    expect(all.sort((a, b) => a - b)).toEqual(Array.from({ length: 78 }, (_, i) => 1950 + i));
    expect(ddiBirthYears(7)).toEqual([1955, 1967, 1979, 1991, 2003, 2015, 2027]);
  });

  it("2027년의 나이는 생일 뒤의 만 나이와 태어난 해를 한 살로 세는 나이다", () => {
    expect(ageInTargetYear(1987)).toEqual({ full: 40, counted: 41 });
    expect(ageInTargetYear(2027)).toEqual({ full: 0, counted: 1 });
  });

  it("2027년의 삼재는 돼지·토끼·양띠만 나가는 해다", () => {
    expect(BRANCHES.filter((branch) => targetYearStage(branch) !== "none")).toEqual([3, 7, 11]);
    for (const branch of [3, 7, 11]) expect(targetYearStage(branch)).toBe("nal");
  });
});

describe("태어난 해만 넣은 입력", () => {
  const { min, max } = NEWYEAR_INPUT_YEAR_RANGE;
  const years = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  it.each(years)("%i년은 오류 없이 그해의 띠 하나로 셈한다", (year) => {
    const ddi = computeDdi({ birth: yearOnlyBirth(year), targetYear: NEWYEAR_TARGET_YEAR });
    expect(ddi.ok ? null : ddi.error).toBeNull();
    if (!ddi.ok) return;
    expect(ddi.split).toBe(false);
    expect(ddi.ipchun.ddi.branch).toBe(yearGanji(year).branch);

    const view = viewOf("ko", { mode: "year", year: String(year) });
    expect(view.ddi.ipchun.branch).toBe(yearGanji(year).branch);
    expect(view.ddi.seol).toBeNull();
    expect(view.tojeong).toBeNull();
  });
});

describe("입력 검사", () => {
  it("빈 칸·숫자 아님·범위 밖을 칸마다 알린다", () => {
    expect(validateNewyearInput({ mode: "year", year: " " })).toEqual({ year: "empty" });
    expect(validateNewyearInput({ mode: "year", year: "19x0" })).toEqual({ year: "invalid_date" });
    expect(validateNewyearInput({ mode: "year", year: "1939" })).toEqual({ year: "year_out_of_range" });
    expect(validateNewyearInput({ mode: "year", year: "2028" })).toEqual({ year: "birth_after_target" });
    expect(validateNewyearInput(dateInput("solar", "", "", ""))).toEqual({ year: "empty", month: "empty", day: "empty" });
    expect(validateNewyearInput(dateInput("lunar", "2000", "13", "1"))).toEqual({ month: "invalid_date" });
    expect(validateNewyearInput(dateInput("solar", "2000", "1", "1.5"))).toEqual({ day: "invalid_date" });
    expect(validateNewyearInput(dateInput("solar", "2000", "1", "1"))).toEqual({});
  });

  it("달력에 없는 날짜는 계산 결과로 알고 날 칸에 적는다", () => {
    const invalidDay = { ok: false, errors: { day: "invalid_date" } };
    expect(buildNewyearView("ko", dateInput("solar", "2026", "2", "30"))).toEqual(invalidDay);
    expect(buildNewyearView("ko", dateInput("lunar", "2024", "2", "1", true))).toEqual(invalidDay);
    // 양력 1940년 1월은 음력으로 1939년이라 셈할 수 없다.
    expect(buildNewyearView("ko", dateInput("solar", "1940", "1", "15"))).toEqual({
      ok: false,
      errors: { year: "year_out_of_range" },
    });
  });

  it("모양이 어긋난 값이 와도 던지지 않는다", () => {
    const broken = [null, {}, { mode: "date" }, { mode: "year", year: 1990 }, { mode: "date", calendar: "x" }];
    for (const input of broken) {
      expect(buildNewyearView("ko", input as unknown as NewyearFormInput).ok).toBe(false);
    }
  });
});

describe("신년 결과 값", () => {
  it("설과 입춘 사이에 태어나면 두 기준의 띠를 함께 낸다", () => {
    // 1990년 설은 1월 27일, 입춘은 2월 4일이다.
    for (const locale of ["ko", "en"] as const) {
      const view = viewOf(locale, dateInput("solar", "1990", "1", "30"));
      expect(view.ddi.split).toBe(true);
      expect(view.ddi.ipchun.slug).toBe("snake");
      expect(view.ddi.seol?.slug).toBe("horse");
      expect(view.splitText).not.toBeNull();
      expect(view.shareToken).toMatch(/^\d{3}-snake$/);
    }
    const after = viewOf("ko", dateInput("solar", "1990", "2", "5"));
    expect(after.ddi).toMatchObject({ split: false, seol: null, ipchun: { slug: "horse" } });
    expect(after.splitText).toBeNull();
  });

  it("음력으로 넣어도 같은 날의 양력과 결과가 같다", () => {
    expect(viewOf("ko", dateInput("lunar", "1990", "1", "4"))).toEqual(viewOf("ko", dateInput("solar", "1990", "1", "30")));
    // 2020년 윤4월 1일은 양력 5월 23일이고 평달 4월 1일은 4월 23일이다.
    expect(viewOf("ko", dateInput("lunar", "2020", "4", "1", true))).toEqual(viewOf("ko", dateInput("solar", "2020", "5", "23")));
    expect(viewOf("ko", dateInput("lunar", "2020", "4", "1"))).toEqual(viewOf("ko", dateInput("solar", "2020", "4", "23")));
  });

  it("입춘 당일에 태어나면 시각을 확인하라고 알린다", () => {
    expect(viewOf("ko", dateInput("solar", "1990", "2", "4")).ddi.timeCheckNeeded).toBe(true);
    expect(viewOf("ko", dateInput("solar", "1990", "2", "6")).ddi.timeCheckNeeded).toBe(false);
  });

  it("공유로 연 결과가 처음 본 결과와 같은 글을 보인다", () => {
    for (const locale of ["ko", "en"] as const) {
      const mine = viewOf(locale, dateInput("solar", "1990", "7", "15"));
      const shared = buildSharedNewyearView(locale, mine.shareToken);
      expect(shared?.tojeong).toEqual(mine.tojeong);
      expect(shared?.ddi.ipchun).toEqual(mine.ddi.ipchun);
      expect(shared?.ddiText).toBe(mine.ddiText);
      expect(shared?.samjaeText).toBe(mine.samjaeText);
      expect(shared?.summary).toBe(mine.summary);
    }
  });

  it("띠만 담긴 토큰이면 토정비결 칸이 없다", () => {
    const shared = buildSharedNewyearView("ko", "goat");
    expect(shared).toMatchObject({ input: "birth_year", tojeong: null, shareToken: "goat" });
    expect(buildSharedNewyearView("ko", "911-goat")).toBeNull();
  });
});

describe("한 줄 총평", () => {
  it("첫 문장만 남기고 길면 말줄임표로 끊는다", () => {
    expect(oneLineSummary("첫 문장이다. 둘째다.", 34)).toBe("첫 문장이다.");
    expect(oneLineSummary("정말? 그렇다.", 34)).toBe("정말?");
    expect(oneLineSummary("마침표 없는 글", 34)).toBe("마침표 없는 글");
    expect(oneLineSummary("가".repeat(40), 34)).toBe(`${"가".repeat(34)}…`);
    expect(oneLineSummary(`${"가".repeat(33)}.`, 34)).toBe(`${"가".repeat(33)}.`);
  });

  it("모르는 괘·띠·해에는 글 대신 오류를 낸다", async () => {
    for (const locale of NEWYEAR_LOCALES) {
      await loadNewyearReadings(locale);
      const texts = newyearTexts(locale);
      expect(texts.tojeongReading("toString")).toEqual({ ok: false, error: "unknown_gua" });
      expect(texts.ddiYearReading(0, 2026, "none", false)).toEqual({ ok: false, error: "no_text_for_year" });
    }
    expect(ONE_LINE_SUMMARY_MAX).toEqual({ ko: 34, en: 60, ja: 34, "zh-hant": 34, th: 60, vi: 60 });
  });
});

describe("공유 토큰과 주소", () => {
  it("토큰을 만들고 다시 읽는다", () => {
    expect(shareTokenOf("811", 7)).toBe("811-goat");
    expect(shareTokenOf(null, 7)).toBe("goat");
    expect(parseShareToken("811-goat")).toEqual({ guaKey: "811", slug: "goat" });
    expect(parseShareToken("goat")).toEqual({ guaKey: null, slug: "goat" });
  });

  it.each(["", "811", "811-", "-goat", "911-goat", "871-goat", "814-goat", "811-sheep", "811-goat-x", "GOAT", "toString", "811-goat\n"])(
    "읽지 못하는 토큰 %j 는 null 이다",
    (token) => {
      expect(parseShareToken(token)).toBeNull();
    },
  );

  it("언어 접두어를 붙이고 쿼리는 붙이지 않는다", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.test");
    expect(newyearSharePath("ko", "811-goat")).toBe("/newyear/r/811-goat");
    expect(newyearShareUrl("en", "goat")).toBe("https://crossfate.test/en/newyear/r/goat");
    expect(newyearOgImageUrl("ko", "goat")).toBe("https://crossfate.test/newyear/r/goat/opengraph-image");
    expect(newyearShareTitle("ko", "양")).toContain("양띠");
    expect(newyearShareTitle("en", "Goat (Yang)")).toContain("Goat (Yang)");
    expect(newyearInputPath("ko")).toBe("/newyear");
    expect(newyearMyResultPath("en")).toBe("/en/newyear/me");
    expect(newyearDdiPagePath("en", "rat")).toBe("/en/newyear/ddi/rat");
    expect(birthPagePath("ko")).toBe("/birth");
  });
});
