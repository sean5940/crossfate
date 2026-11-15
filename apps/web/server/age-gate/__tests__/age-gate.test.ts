import { describe, expect, it } from "vitest";
import koUi from "@/i18n/ko/ui.json";
import globalEnLegal from "@/i18n/legal/GLOBAL.en.json";
import krKoLegal from "@/i18n/legal/KR.ko.json";
import { AGE_SIGNAL_PARAM_DENYLIST } from "@/lib/analytics/age-signal";
import { MINOR_CANCEL_NOTICE_KO } from "@/components/checkout/minor-notice";
import { FEB29_BIRTHDAY, ageOnKst, isUnderMinAge } from "@/server/age-gate/age";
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
    // TASK-2 가 판 파일에서 이 에픽 전 나이 문장을 지우면 낱말이 글에서 사라지므로 이 단언도 함께 고쳐야 한다.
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
        expect(all.some((text) => text.includes(phrase)), phrase).toBe(true);
        expect(cancel.some((text) => text.includes(phrase)), phrase).toBe(false);
      }
    }
    for (const phrase of LEGAL_AGE_PHRASES.en.forbidden) {
      expect(LEGAL_AGE_CLAUSE_EN.includes(phrase), phrase).toBe(false);
    }
  });
});
