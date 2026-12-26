import { afterEach, describe, expect, it, vi } from "vitest";
import enUi from "@/i18n/en/ui.json";
import koUi from "@/i18n/ko/ui.json";
import globalEnLegal from "@/i18n/legal/GLOBAL.en.json";
import krKoLegal from "@/i18n/legal/KR.ko.json";
import { AGE_SIGNAL_PARAM_DENYLIST } from "@/lib/analytics/age-signal";
import { MINOR_CANCEL_NOTICE_KO } from "@/components/checkout/minor-notice";
import {
  FEB29_BIRTHDAY,
  ageOnKst,
  birthDateInputBounds,
  isFutureBirthDate,
  isUnderMinAge,
} from "@/server/age-gate/age";
import { ageGateConfigFrom, minAgeFor, parseMinAge } from "@/server/age-gate/age-gate-config";
import { getAgeGateConfig } from "@/server/age-gate/age-gate-source";
import { checkBirthAge } from "@/server/age-gate/check";
import { underAgeNoticeText } from "@/server/age-gate/notice";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";
import { LEGAL_AGE_CLAUSE_EN, LEGAL_AGE_PHRASES } from "@/server/legal/age-clause";
import {
  CHILD_AGE_LIMIT,
  PAYMENT_START_MEASURABLE,
  PAYMENT_START_ROW_PRODUCTS,
} from "@/server/metrics/judgment-tally";
// 아래 타입은 값이 아니라 export 모양만 보려고 가져온다. 어긋나면 typecheck 가 실패한다.
import type { BirthAgeCheck } from "@/server/age-gate/check";
import type { UnderAgeMessages } from "@/server/age-gate/notice";
import type {
  JudgmentTallySource,
  PaymentStartRow,
  PersonalResultBirthRow,
} from "@/server/metrics/judgment-tally-source";

// 모든 시각은 오프셋을 붙인 ISO 로 만들어 실행기 시간대에 기대지 않는다.
const T0 = new Date("2026-11-20T12:00:00+09:00");

describe("만 나이 계산", () => {
  it("age on kst birthday boundary", () => {
    // 픽스처 여덟은 T0 에서 정해진 나이가 나와야 한다. 틀리면 뒤 시험도 같은 값을 믿지 못한다.
    expect(ageOnKst("2026-10-21", T0)).toBe(0);
    expect(ageOnKst("2012-11-21", T0)).toBe(13);
    expect(ageOnKst("2012-11-20", T0)).toBe(14);
    expect(ageOnKst("2013-11-21", T0)).toBe(12);
    expect(ageOnKst("2013-11-20", T0)).toBe(13);
    expect(ageOnKst("2016-05-17", T0)).toBe(10);
    expect(ageOnKst("1996-05-17", T0)).toBe(30);
    expect(ageOnKst("2026-11-20", T0)).toBe(0);

    // KST 로는 11월 18일 새벽이지만 UTC 로는 17일이라, UTC 날짜로 세면 13 이 된다.
    expect(ageOnKst("2012-11-18", new Date("2026-11-18T00:30:00+09:00"))).toBe(14);

    // 14번째 생일 하루 전은 걸리고 당일은 걸리지 않는다. 13번째 생일도 같다.
    expect(isUnderMinAge("2012-11-21", 14, T0)).toBe(true);
    expect(isUnderMinAge("2012-11-20", 14, T0)).toBe(false);
    expect(isUnderMinAge("2013-11-21", 13, T0)).toBe(true);
    expect(isUnderMinAge("2013-11-20", 13, T0)).toBe(false);
  });

  it("age on kst feb29", () => {
    const feb28 = new Date("2026-02-28T12:00:00+09:00");
    const mar01 = new Date("2026-03-01T12:00:00+09:00");

    // 평년에는 2월 28일까지 한 살이 모자라고 3월 1일에 오른다.
    expect(FEB29_BIRTHDAY).toBe("mar1");
    expect(ageOnKst("2008-02-29", feb28)).toBe(17);
    expect(ageOnKst("2008-02-29", mar01)).toBe(18);

    // 윤년에는 2월 29일 당일에 오른다.
    expect(ageOnKst("2008-02-29", new Date("2028-02-28T12:00:00+09:00"))).toBe(19);
    expect(ageOnKst("2008-02-29", new Date("2028-02-29T12:00:00+09:00"))).toBe(20);

    // 기준 나이가 없으면 어떤 생년월일도 어느 시각에도 막지 않는다.
    for (const birthDate of ["2026-10-21", "1996-05-17", "2008-02-29", "2027-01-01"]) {
      for (const at of [feb28, mar01]) {
        expect(isUnderMinAge(birthDate, null, at)).toBe(false);
      }
    }
  });
});

/** JSON 안의 모든 문자열을 모은다. */
function collectStrings(node: unknown): string[] {
  if (typeof node === "string") return [node];
  if (Array.isArray(node)) return node.flatMap(collectStrings);
  if (node !== null && typeof node === "object") return Object.values(node).flatMap(collectStrings);
  return [];
}

describe("공용 값 뼈대", () => {
  it("scaffold: shared constants match the approved text", () => {
    // 타입 모양은 컴파일에서만 본다. 값 단언이 아니라 export 이름과 필드가 맞는지 보려는 것이다.
    const typeSurface: [BirthAgeCheck, UnderAgeMessages, PersonalResultBirthRow, PaymentStartRow, keyof JudgmentTallySource] = [
      { ok: true },
      { underAge: "", underAgeMin: "" },
      { id: "r1", createdAt: T0, birthDate: "2026-10-21" },
      { product: "luck-deep", targetId: "r1" },
      "listMarkedResultIds",
    ];
    void typeSurface;

    expect(AGE_LIMIT_OFF_UX_KEYS).toEqual({
      underAgeNotice: "ux.age_limit_off.01.under_age_notice",
      ageClause: "ux.age_limit_off.02.age_clause",
      minorCancelNotice: "ux.age_limit_off.03.minor_cancel_notice",
    });

    expect(LEGAL_AGE_CLAUSE_EN).toBe("Children under 13 may not use this service.");
    expect(LEGAL_AGE_PHRASES.en.required).toEqual(["under 13"]);

    // 상수와 JSON 값을 둘 다 글자로 견주어, 두 글이 따로 바뀌면 잡는다.
    expect(MINOR_CANCEL_NOTICE_KO).toBe(koUi.paywall.minorsNote);
    expect(MINOR_CANCEL_NOTICE_KO).toBe(
      "만 19세 미만이 법정대리인 동의 없이 결제하면 본인이나 법정대리인이 계약을 취소할 수 있어요.",
    );

    expect(CHILD_AGE_LIMIT).toBe(14);
    expect(PAYMENT_START_ROW_PRODUCTS).toEqual(["luck-deep", "year-deep"]);
    expect(PAYMENT_START_MEASURABLE).toBe(false);
    expect(AGE_SIGNAL_PARAM_DENYLIST).toEqual(["birth_date", "birth_year", "age", "age_band", "under_age", "min_age"]);

    // 법 문장 낱말은 판 파일의 실제 글에서 찾는다. 원문 사본을 따로 두지 않는다.
    // TASK-2 가 판 파일에서 이 에픽 전 나이 문장을 지웠으므로 이제 어느 글에도 이 낱말이 없어야 한다.
    const koStrings = collectStrings(krKoLegal);
    const enStrings = collectStrings(globalEnLegal);
    const koCancel = koStrings.filter((text) => text.includes("만 19세 미만"));
    const enCancel = enStrings.filter((text) => text.includes("without the consent of a legal guardian"));
    expect(koCancel.length).toBeGreaterThan(0);
    expect(enCancel.length).toBeGreaterThan(0);

    const phraseChecks = [
      { forbidden: LEGAL_AGE_PHRASES.ko.forbidden, all: koStrings, cancel: koCancel },
      { forbidden: LEGAL_AGE_PHRASES.en.forbidden, all: enStrings, cancel: enCancel },
    ];
    for (const { forbidden, all, cancel } of phraseChecks) {
      expect(forbidden.length).toBeGreaterThan(0);
      for (const phrase of forbidden) {
        expect(all.some((text) => text.includes(phrase)), phrase).toBe(false);
        expect(cancel.some((text) => text.includes(phrase)), phrase).toBe(false);
      }
    }
    for (const phrase of LEGAL_AGE_PHRASES.en.forbidden) {
      expect(LEGAL_AGE_CLAUSE_EN.includes(phrase), phrase).toBe(false);
    }
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("기준 나이 설정", () => {
  it("age gate config parse", () => {
    // 값이 없거나 비면 언어판 기본값을 쓰라는 뜻이다. off 는 기준 나이 없음이다.
    expect(parseMinAge(undefined)).toEqual({ value: "default", invalid: false });
    expect(parseMinAge("")).toEqual({ value: "default", invalid: false });
    expect(parseMinAge("off")).toEqual({ value: null, invalid: false });
    for (const raw of ["1", "13", "14", "19"]) {
      expect(parseMinAge(raw)).toEqual({ value: Number(raw), invalid: false });
    }

    expect(ageGateConfigFrom({ AGE_GATE_EN: "off" })).toEqual({ config: { ko: null, en: null }, invalid: [] });
    expect(ageGateConfigFrom({})).toEqual({ config: { ko: null, en: 13 }, invalid: [] });
    expect(ageGateConfigFrom({ AGE_GATE_KO: "16", AGE_GATE_EN: "off" }).config).toEqual({ ko: 16, en: null });

    // 설정에 없는 언어판은 설정과 상관없이 이 에픽 전 기준 14다.
    expect(minAgeFor("ko", { ko: 16, en: null })).toBe(16);
    expect(minAgeFor("en", { ko: 16, en: null })).toBeNull();
    expect(minAgeFor("ja", { ko: null, en: null })).toBe(14);
  });

  it("age gate invalid falls back to 14", () => {
    // 오타가 제한을 푸는 쪽(off)이나 기본값으로 가지 않고 14로 떨어진다.
    for (const raw of ["0", "20", "abc", "13.5", " 13", "Off"]) {
      expect(parseMinAge(raw), raw).toEqual({ value: 14, invalid: true });
    }
    expect(ageGateConfigFrom({ AGE_GATE_KO: "abc" })).toEqual({
      config: { ko: 14, en: 13 },
      invalid: ["AGE_GATE_KO"],
    });

    // 환경값은 부를 때마다 읽는다. 처음 읽은 값을 붙들고 있으면 이 단언이 깨진다.
    vi.stubEnv("AGE_GATE_KO", "off");
    vi.stubEnv("AGE_GATE_EN", "");
    expect(getAgeGateConfig()).toEqual({ ko: null, en: 13 });
    vi.stubEnv("AGE_GATE_KO", "16");
    expect(getAgeGateConfig()).toEqual({ ko: 16, en: 13 });

    // 틀린 값은 이름만 한 줄 남기고 값 글자는 로그에 싣지 않는다.
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("AGE_GATE_KO", "abc");
    expect(getAgeGateConfig()).toEqual({ ko: 14, en: 13 });
    expect(logged).toHaveBeenCalledTimes(1);
    expect(logged).toHaveBeenCalledWith("age_gate_invalid AGE_GATE_KO");
  });
});

describe("나이 거절 판정", () => {
  const config = { ko: 14, en: 13 };

  it("ko 기준 나이가 없으면 갓 태어난 아이도 통과한다", () => {
    expect(checkBirthAge({ birthDate: "2026-11-19", locale: "ko", at: T0 }, { ko: null, en: 13 })).toEqual({
      ok: true,
    });
  });

  it("ko 기준 14에서 14번째 생일 하루 전은 거절하고 생일 당일은 통과한다", () => {
    expect(checkBirthAge({ birthDate: "2012-11-21", locale: "ko", at: T0 }, config)).toEqual({
      ok: false,
      reason: "under_age",
      minAge: 14,
    });
    expect(checkBirthAge({ birthDate: "2012-11-20", locale: "ko", at: T0 }, config)).toEqual({ ok: true });
  });

  it("en 기준 13에서 13번째 생일 하루 전은 거절하고 생일 당일은 통과한다", () => {
    expect(checkBirthAge({ birthDate: "2013-11-21", locale: "en", at: T0 }, config)).toEqual({
      ok: false,
      reason: "under_age",
      minAge: 13,
    });
    expect(checkBirthAge({ birthDate: "2013-11-20", locale: "en", at: T0 }, config)).toEqual({ ok: true });
  });

  it("설정에 없는 언어판은 두 언어를 끈 설정에서도 만 14세 미만을 거절한다", () => {
    expect(checkBirthAge({ birthDate: "2012-11-21", locale: "ja", at: T0 }, { ko: null, en: null })).toEqual({
      ok: false,
      reason: "under_age",
      minAge: 14,
    });
  });

  it("설정을 넘기지 않으면 환경값을 읽어 판정한다", () => {
    vi.stubEnv("AGE_GATE_KO", "14");
    expect(checkBirthAge({ birthDate: "2012-11-21", locale: "ko", at: T0 })).toEqual({
      ok: false,
      reason: "under_age",
      minAge: 14,
    });
  });
});

describe("미래 생년월일 판정", () => {
  it("오늘 날짜는 미래가 아니고 내일 날짜는 미래다", () => {
    expect(isFutureBirthDate("2026-11-20", T0)).toBe(false);
    expect(isFutureBirthDate("2026-11-21", T0)).toBe(true);
    // 양력에 없는 음력 날짜도 해·달·날의 차례로만 견준다.
    expect(isFutureBirthDate("1990-02-30", T0)).toBe(false);
    expect(isFutureBirthDate("2027-02-30", T0)).toBe(true);
  });

  it("KST 새벽 00:30 에는 UTC 로는 전날이어도 KST 오늘 날짜를 미래로 보지 않는다", () => {
    const kstDawn = new Date("2026-11-21T00:30:00+09:00");
    expect(isFutureBirthDate("2026-11-21", kstDawn)).toBe(false);
    expect(isFutureBirthDate("2026-11-22", kstDawn)).toBe(true);
  });

  it("future birth date rejected when gate off", () => {
    // 기준 나이가 없어도 T0 의 KST 날짜보다 뒤인 생년월일은 꼴이 틀린 입력으로 거절한다.
    const off = { ko: null, en: null };
    expect(checkBirthAge({ birthDate: "2026-11-21", locale: "ko", at: T0 }, off)).toEqual({
      ok: false,
      reason: "future_date",
    });
    expect(checkBirthAge({ birthDate: "2026-11-21", locale: "en", at: T0 }, off)).toEqual({
      ok: false,
      reason: "future_date",
    });
    expect(checkBirthAge({ birthDate: "2026-11-20", locale: "ko", at: T0 }, off)).toEqual({ ok: true });

    // KST 새벽이면 UTC 날짜는 전날이지만 KST 오늘 날짜는 미래가 아니다.
    const kstDawn = new Date("2026-11-21T00:30:00+09:00");
    expect(checkBirthAge({ birthDate: "2026-11-21", locale: "ko", at: kstDawn }, off)).toEqual({ ok: true });
    expect(checkBirthAge({ birthDate: "2026-11-22", locale: "ko", at: kstDawn }, off)).toEqual({
      ok: false,
      reason: "future_date",
    });

    // 기준 나이가 숫자면 같은 미래 날짜가 이 에픽 전처럼 나이 거절로 걸린다.
    const on = { ko: 14, en: 13 };
    expect(checkBirthAge({ birthDate: "2026-11-21", locale: "ko", at: T0 }, on)).toEqual({
      ok: false,
      reason: "under_age",
      minAge: 14,
    });
    expect(checkBirthAge({ birthDate: "2026-11-21", locale: "en", at: T0 }, on)).toEqual({
      ok: false,
      reason: "under_age",
      minAge: 13,
    });
  });
});

describe("안내 문구", () => {
  it("under age notice keeps legacy text at 14", () => {
    // 14는 이 에픽 전 문구를 글자까지 그대로 낸다.
    expect(underAgeNoticeText(14, koUi.errors)).toBe(koUi.errors.underAge);
    expect(underAgeNoticeText(14, enUi.errors)).toBe(enUi.errors.underAge);

    const en13 = underAgeNoticeText(13, enUi.errors);
    expect(en13).toBe("Readings are only available for people aged 13 or older. Please check the date of birth.");
    expect(en13).not.toContain("14");

    expect(underAgeNoticeText(16, koUi.errors)).toBe(
      "만 16세 이상만 결과를 볼 수 있어요. 생년월일을 다시 확인해 주세요.",
    );
  });
});

describe("생년월일 칸 범위", () => {
  it("birth date bounds max today when off", () => {
    // 기준 나이가 없으면 오늘이 상한이다. 숫자가 있으면 오늘에서 그 햇수를 뺀 날이 상한이다.
    const today = "2026-11-20";
    expect(birthDateInputBounds(null, today)).toEqual({ min: "1900-01-01", max: "2026-11-20" });
    expect(birthDateInputBounds(13, today)).toEqual({ min: "1900-01-01", max: "2013-11-20" });
    expect(birthDateInputBounds(14, today)).toEqual({ min: "1900-01-01", max: "2012-11-20" });

    // 2월 29일의 N 년 전이 평년이면 2월 28일이다. 3월 1일에 태어난 사람은 아직 N 살이 아니다.
    expect(birthDateInputBounds(14, "2028-02-29").max).toBe("2014-02-28");
    expect(birthDateInputBounds(4, "2028-02-29").max).toBe("2024-02-29");
  });
});
