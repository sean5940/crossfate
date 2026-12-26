import { describe, expect, it } from "vitest";

import globalEn from "@/i18n/legal/GLOBAL.en.json";
import krKo from "@/i18n/legal/KR.ko.json";
import type { CopyLocale } from "@/i18n/config";

import {
  PAYMENT_PROVIDERS_EFFECTIVE_DATE,
  TERMS_NOTICE_LEAD_DAYS,
  applyRevision,
  legalDocAt,
  legalDocs,
  termsNotice,
  type LegalDocument,
} from "../legal";
import { shiftDate } from "../notice";
import { OVERSEAS_PRICE_USD_REFERENCE } from "@/server/global-launch/sale-offer";

/**
 * 결제대행사 개정(해외 접속 결제의 결제사·가격 명시) 판.
 *
 * 2026-11-01 해외 결제를 엑심베이(USD)에서 KG이니시스 해외카드 특약(원화)으로 바꿨다. 한국 밖에서 접속해도 포트원을 거쳐
 * KG이니시스가 원화로 처리하고 가격은 리포트 하나에 2,900원이다(국내 1,000원). 적용일은 특약 승인과 해외 결제
 * 스위치(OVERSEAS_SALES)를 켜는 날에 묶여 아직 모르므로 테스트는 가상의 적용일을 넣어 새 판을 만든다.
 * 운영 화면은 PAYMENT_PROVIDERS_EFFECTIVE_DATE 가 null 인 동안 지금 판 그대로다.
 * 가상의 적용일은 예고 시작일(7일 전)이 처리방침 맨 위 판(2026-11-25 흔들어 뽑는 운세 판)의 적용일보다 앞서지 않는 날이다.
 */
const DATE = "2026-12-02";

/** 이 파일은 결제대행사 개정만 본다. 그 위에 쌓는 무료 공개 개정(freeOpenTerms.test.ts)은 날짜를 null 로 넣어 뺀다. */
const NO_FREE_OPEN = null;
// 처리방침 2027년 1월 판은 결제대행사 개정과 영어 처리방침의 같은 문장을 바꿔 함께 쌓이지 않는다. 역시 뺀다.
const NO_PRIVACY_2027 = null;

/** 해외 접속 판매가. 판매 제안 상수 `OVERSEAS_PRICE_KRW`(server/global-launch/sale-offer.ts)와 같아야 한다. */
const OVERSEAS_PRICE_TEXT = { ko: "2,900원", en: "₩2,900" } as const;

const textOf = (doc: Pick<LegalDocument, "sections">, heading?: string) =>
  doc.sections
    .filter((s) => heading === undefined || s.heading === heading)
    .flatMap((s) => [s.heading, ...s.paragraphs])
    .join(" ");

const doc = (locale: CopyLocale, slug: string, date: string | null = DATE) =>
  legalDocs(locale, undefined, date, NO_FREE_OPEN, NO_PRIVACY_2027).find((d) => d.slug === slug)!;

/** 결제를 말하는 절. 한국어·영어 판의 이용약관 「유료 콘텐츠」 절과 처리방침 「처리 위탁」 절이다. */
const PAYMENT_SECTIONS: Record<CopyLocale, { terms: string; privacy: string }> = {
  ko: { terms: "유료 콘텐츠", privacy: "처리 위탁" },
  en: { terms: "Paid content", privacy: "Processors" },
};

/** 결제 절에 나와야 할 결제사 이름. 한국·해외 접속 모두 포트원을 거쳐 KG이니시스가 처리한다. */
const PROVIDER_NAMES: Record<CopyLocale, string[]> = {
  ko: ["포트원(PortOne)", "KG이니시스"],
  en: ["PortOne", "KG Inicis"],
};

describe("결제대행사 개정 판의 켜고 끄기", () => {
  it("적용일 상수가 null 이면 새 판 문장도 공지도 나오지 않는다", () => {
    for (const locale of ["ko", "en"] as const) {
      for (const slug of ["terms", "privacy"]) {
        expect(textOf(doc(locale, slug, null))).not.toContain(OVERSEAS_PRICE_TEXT[locale]);
      }
      expect(textOf(doc("en", "terms", null), "Paid content")).not.toContain("KG Inicis");
      expect(termsNotice(locale, new Date("2026-11-28T12:00:00+09:00"), undefined, null, NO_FREE_OPEN)).toBeNull();
    }
  });

  it("지금 화면이 쓰는 기본값은 상수를 따른다", () => {
    // 결제대행사 개정 날짜는 undefined 로 두어 기본값을 쓰게 한다.
    const top = legalDocs("ko", undefined, undefined, NO_FREE_OPEN, NO_PRIVACY_2027).find((d) => d.slug === "terms")!;
    if (PAYMENT_PROVIDERS_EFFECTIVE_DATE === null) {
      expect(top.updatedAt).toBe(krKo[0]!.updatedAt);
      expect(textOf(top)).not.toContain(OVERSEAS_PRICE_TEXT.ko);
    } else {
      expect(top.updatedAt).toBe(PAYMENT_PROVIDERS_EFFECTIVE_DATE);
      expect(textOf(top)).toContain(OVERSEAS_PRICE_TEXT.ko);
    }
  });

  it("적용일을 넣으면 예고 시작일이 바탕 판 적용일보다 늦어야 한다", () => {
    // 예고가 바탕 판(처리방침 2026-11-06 판 등) 적용 전에 시작하면 아직 적용 전인 판을 지금 판으로 보이게 된다.
    const bases = [...krKo, ...globalEn].filter((d) => d.slug === "terms" || d.slug === "privacy").map((d) => d.updatedAt);
    for (const date of [DATE, PAYMENT_PROVIDERS_EFFECTIVE_DATE].filter((d): d is string => d !== null)) {
      const start = shiftDate(date, -TERMS_NOTICE_LEAD_DAYS);
      expect(start).not.toBeNull();
      for (const base of bases) expect(start! >= base).toBe(true);
    }
  });
});

describe("해외 접속 결제의 결제사와 가격", () => {
  it.each([
    ["ko", "terms"],
    ["ko", "privacy"],
    ["en", "terms"],
    ["en", "privacy"],
  ] as const)("%s %s 의 결제 절에 포트원과 KG이니시스가 있고 엑심베이는 없다", (locale, slug) => {
    const section = textOf(doc(locale, slug), PAYMENT_SECTIONS[locale][slug]);
    for (const name of PROVIDER_NAMES[locale]) expect(section).toContain(name);
    expect(textOf(doc(locale, slug))).not.toMatch(/엑심베이|Eximbay/);
  });

  it("해외에서 접속해도 KG이니시스가 원화로 처리한다고 적는다", () => {
    expect(textOf(doc("ko", "terms"), "유료 콘텐츠")).toContain(
      "결제는 결제대행사 포트원(PortOne)을 거쳐 KG이니시스가 원화로 처리합니다. 한국 밖에서 접속해 결제해도 같습니다.",
    );
    expect(textOf(doc("en", "terms"), "Paid content")).toContain(
      "processed by KG Inicis in Korean won, including when you connect from outside Korea",
    );
    expect(textOf(doc("en", "privacy"), "Processors")).toContain("including payments made from outside Korea");
  });

  it("이용약관 가격 목록에 국내 가격과 해외 접속 가격 2,900원이 함께 있다", () => {
    const ko = textOf(doc("ko", "terms"), "유료 콘텐츠");
    const en = textOf(doc("en", "terms"), "Paid content");
    expect(ko).toContain("1,000원 (부가세 포함)");
    expect(ko).toContain("한국 밖에서 접속해 결제하면 리포트 하나에 2,900원(부가세 포함)입니다.");
    expect(en).toContain("₩1,000 (VAT included)");
    expect(en).toContain(
      "If you pay while connecting from outside Korea, each report costs ₩2,900 (VAT included) and is charged in Korean won.",
    );
  });

  it("영어 이용약관은 결제 화면의 달러 금액이 참고이고 청구는 원화라고 적는다(화면 달러 참고 표시와 같은 값)", () => {
    const en = textOf(doc("en", "terms"), "Paid content");
    expect(en).toContain(`The US dollar amount shown on the payment screen (about ${OVERSEAS_PRICE_USD_REFERENCE}) is only a guide.`);
    expect(en).toContain("the amount on your statement may differ slightly");
    // 한국어 판은 화면에 달러를 보이지 않으므로 달러를 적지 않는다.
    expect(textOf(doc("ko", "terms"))).not.toContain("US$");
  });

  it("결제창 구매자 칸은 한국·해외 모두 이름·휴대폰·이메일이다(결제 폼과 같다)", () => {
    expect(textOf(doc("ko", "terms"), "유료 콘텐츠")).toContain("결제자 이름, 휴대폰 번호, 이메일이 필요하며");
    expect(textOf(doc("en", "terms"), "Paid content")).toContain("you enter your name, phone number and email address");
    expect(textOf(doc("ko", "privacy"))).not.toContain("휴대폰 번호는 받지 않습니다");
  });

  it("영어 판 결제 문장과 처리 위탁에 이름 없는 'our payment provider' 가 남지 않는다", () => {
    expect(textOf(doc("en", "terms"), "Paid content")).not.toContain("our payment provider");
    expect(textOf(doc("en", "privacy"), "Processors")).not.toContain("our payment provider");
  });

  it("한국어 처리방침은 이미 포트원과 KG이니시스를 밝혀 고치지 않는다", () => {
    expect(doc("ko", "privacy")).toEqual(doc("ko", "privacy", null));
  });
});

describe("결제대행사 개정 판의 모양", () => {
  it.each([
    ["ko", "terms", "2026년 10월 23일부터 적용한 약관", "2026-10-23"],
    ["en", "terms", "Version applied from October 23, 2026", "2026-10-23"],
    ["en", "privacy", "Version applied from November 1, 2026", "2026-11-01"],
  ] as const)("%s %s 는 새 판이 맨 위에 오고 바탕 판은 본문 그대로 이전 판 맨 앞으로 간다", (locale, slug, title, base) => {
    const before = doc(locale, slug, null);
    const after = doc(locale, slug);
    expect(after.updatedAt).toBe(DATE);
    expect(after.previous![0]).toEqual({ title, updatedAt: base, intro: before.intro, sections: before.sections, notice: before.notice });
    expect(after.previous!.slice(1)).toEqual(before.previous ?? []);
    expect(after.previousLabel).toBeTruthy();
    expect(after.upcomingLabel).toBeTruthy();
  });

  it.each([
    ["ko", "terms", "이 약관은 2026년 12월 2일부터 적용합니다.", "2026년 12월 2일에 바뀐 내용"],
    ["en", "terms", "These Terms apply from December 2, 2026.", "Changes on December 2, 2026"],
    ["en", "privacy", "This policy applies from December 2, 2026.", "Changes on December 2, 2026"],
  ] as const)("%s %s 의 마지막 절이 적용일과 바뀐 내용을 그 언어 날짜로 밝힌다", (locale, slug, applies, changes) => {
    const d = doc(locale, slug);
    const last = d.sections[d.sections.length - 1]!.paragraphs.join(" ");
    expect(last).toContain(applies);
    expect(last).toContain(changes);
    expect(textOf(d)).not.toContain("{effectiveDate}");
  });

  it("바탕 문단을 찾지 못하면 조용히 넘어가지 않고 던진다", () => {
    const base = doc("ko", "terms", null);
    const patch = {
      previousTitle: "{date}",
      upcomingLabel: "",
      upcomingTitle: "",
      notice: { message: "", linkLabel: "" },
      replace: [{ from: "없는 문단", to: ["새 문단"] }],
    };
    expect(() => applyRevision(base, patch, DATE, "ko")).toThrow(/바탕 문단/);
  });

  it("새 절은 이름을 댄 절 바로 뒤에 적은 차례로 끼우고 앞 절을 찾지 못하면 던진다", () => {
    const base = doc("ko", "terms", null);
    const patch = {
      previousTitle: "{date}",
      upcomingLabel: "",
      upcomingTitle: "",
      notice: { message: "", linkLabel: "" },
      insertAfter: [
        { after: "유료 콘텐츠", section: { heading: "새 절", paragraphs: ["{effectiveDate}부터 합니다."] } },
        { after: "새 절", section: { heading: "그다음 절", paragraphs: ["글"] } },
      ],
    };
    const at = base.sections.findIndex((s) => s.heading === "유료 콘텐츠");
    const after = applyRevision(base, patch, DATE, "ko");
    expect(after.sections).toEqual([
      ...base.sections.slice(0, at + 1),
      { heading: "새 절", paragraphs: ["2026년 12월 2일부터 합니다."] },
      { heading: "그다음 절", paragraphs: ["글"] },
      ...base.sections.slice(at + 1),
    ]);
    expect(after.previous![0]!.sections).toEqual(base.sections);

    const lost = { ...patch, insertAfter: [{ after: "없는 절", section: { heading: "새 절", paragraphs: ["글"] } }] };
    expect(() => applyRevision(base, lost, DATE, "ko")).toThrow(/없는 절/);
  });

  it("무료 공개 개정과 함께 켜면 두 개정이 같은 문장을 바꾸므로 던진다", () => {
    expect(() => legalDocs("ko", undefined, DATE, "2026-12-30")).toThrow(/바탕 문단/);
    expect(() => legalDocs("en", undefined, DATE, "2026-12-30")).toThrow(/바탕 문단/);
  });
});

describe("결제대행사 개정 예고", () => {
  const at = (iso: string) => new Date(iso);

  it.each([
    { when: "예고 전(8일 전 23:59:59)", iso: "2026-11-24T23:59:59+09:00", current: "2026-10-23", notice: false },
    { when: "예고 첫 순간(7일 전 00:00:00)", iso: "2026-11-25T00:00:00+09:00", current: "2026-10-23", notice: true },
    { when: "적용일 전날 23:59:59", iso: "2026-12-01T23:59:59+09:00", current: "2026-10-23", notice: true },
    { when: "적용일 00:00:00", iso: "2026-12-02T00:00:00+09:00", current: DATE, notice: false },
  ])("한국어 이용약관은 $when 에 $current 판이 본문이다", ({ iso, current, notice }) => {
    const view = legalDocAt(doc("ko", "terms"), at(iso), "ko");
    expect(view.doc.updatedAt).toBe(current);
    expect(view.notice !== null).toBe(notice);
    if (notice) {
      expect(view.notice!.message).toContain("이용약관이 2026년 12월 2일부터 바뀝니다.");
      expect(view.upcoming?.title).toBe("2026년 12월 2일부터 적용할 약관");
    }
  });

  it("영어 판 공지와 미리 보기 제목은 영어 날짜를 쓴다", () => {
    const view = legalDocAt(doc("en", "terms"), at("2026-11-28T12:00:00+09:00"), "en");
    expect(view.doc.updatedAt).toBe("2026-10-23");
    expect(view.notice?.message).toContain("change on December 2, 2026");
    expect(view.notice?.href).toBe("/en/legal/terms#upcoming-version");
    expect(view.upcoming?.title).toBe("Version that applies from December 2, 2026");
  });

  it("첫 화면 띠는 예고 기간에만 그 언어 문구로 뜬다", () => {
    const during = at("2026-11-28T12:00:00+09:00");
    expect(termsNotice("ko", during, undefined, DATE, NO_FREE_OPEN)?.message).toBe(
      "이용약관이 2026년 12월 2일부터 바뀝니다. 한국 밖에서 접속해 결제하면 리포트 하나에 2,900원(부가세 포함)이고 이때도 포트원을 거쳐 KG이니시스가 원화로 결제를 처리한다는 점을 더합니다. 이 날부터 한국 밖에서 접속한 이용자의 가격을 따로 정하기 때문입니다.",
    );
    expect(termsNotice("en", during, undefined, DATE, NO_FREE_OPEN)?.message).toContain("change on December 2, 2026");
    expect(termsNotice("ko", at("2026-11-24T12:00:00+09:00"), undefined, DATE, NO_FREE_OPEN)).toBeNull();
    expect(termsNotice("ko", at("2026-12-03T00:00:00+09:00"), undefined, DATE, NO_FREE_OPEN)).toBeNull();
  });
});
