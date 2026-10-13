import { describe, expect, it } from "vitest";

import {
  BUSINESS,
  CONTACT_EMAIL,
  EDITIONS,
  LEGAL_SLUGS,
  TERMS_EFFECTIVE_DATE,
  TERMS_NOTICE_LEAD_DAYS,
  businessFooterFields,
  businessReady,
  editionFor,
  ftcBusinessLookupUrl,
  ftcLookupReady,
  legalDocs,
  termsNotice,
} from "../legal";
import { koreanDate, shiftDate } from "../notice";

/** 필수·선택 칸을 모두 채운 픽스처. 실제 BUSINESS 를 바꾸지 않고 인자로만 넘긴다. */
const FILLED_BUSINESS = {
  company: "제이콤비네이터(J-Combinator)",
  representative: "정성일",
  address: "서울특별시 중랑구 겸재로15길 41-3, 302호 (면목동, 대성쉐르빌)",
  registrationNumber: "815-35-01854",
  hostingProvider: "Cloudflare, Inc.",
  phone: "010-1234-5678",
  mailOrderRegistrationNumber: "2026-서울중랑-1234",
};

/** 모든 칸이 빈 픽스처. */
const EMPTY_BUSINESS = {
  company: "",
  representative: "",
  address: "",
  registrationNumber: "",
  hostingProvider: "",
  phone: "",
  mailOrderRegistrationNumber: "",
};

/** FILLED_BUSINESS 를 기준으로 일부 칸만 덮어써서 각 케이스를 만든다. */
function fixture(overrides: Partial<typeof FILLED_BUSINESS>) {
  return { ...FILLED_BUSINESS, ...overrides };
}

describe("약관 판", () => {
  it.each(EDITIONS.map((e) => [`${e.country}.${e.locale}`, e] as const))(
    "%s 는 약관 화면이 기대하는 모양이다",
    (_, edition) => {
      const slugs = edition.docs.map((d) => d.slug);
      // 이용약관·처리방침·환불정책은 모든 판에 있어야 한다.
      expect(slugs).toEqual(expect.arrayContaining(["terms", "privacy", "refund"]));
      for (const doc of edition.docs) {
        expect(LEGAL_SLUGS as readonly string[]).toContain(doc.slug);
        expect(doc.title && doc.intro && doc.updatedAt).toBeTruthy();
        expect(doc.sections.length).toBeGreaterThan(0);
        // 이전 판 본문도 같은 자리 표시만 쓴다
        for (const s of [...doc.sections, ...(doc.previous ?? []).flatMap((v) => v.sections)]) {
          expect(s.heading).toBeTruthy();
          for (const p of s.paragraphs) {
            // 코드가 채우는 자리 표시는 {email} 과 {prices} 뿐이다.
            const holes = [...p.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
            expect(holes.every((h) => h === "email" || h === "prices"), p.slice(0, 40)).toBe(true);
          }
        }
      }
    },
  );

  it("현지 검토 전 초안은 화면에 나가지 않는다", () => {
    expect(editionFor("ja")).toBeUndefined();
    expect(editionFor("zh-hant", "TW")).toBeUndefined();
    expect(legalDocs("ja")).toEqual([]);
  });

  it("한국어는 한국 판을 보여 주고 문의 메일을 채운다", () => {
    expect(editionFor("ko")?.country).toBe("KR");
    const privacy = legalDocs("ko").find((d) => d.slug === "privacy")!;
    const text = privacy.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(text).toContain("contact@crossfate.app");
    expect(text).not.toContain("{email}");
  });

  it("한국 처리방침은 방문 통계 도구를 밝히고 분석 도구를 쓰지 않는다는 옛 문장을 지금 방침으로 남기지 않는다", () => {
    const privacy = legalDocs("ko").find((d) => d.slug === "privacy")!;
    const cookies = privacy.sections.find((s) => s.heading === "쿠키와 방문 통계")!;
    expect(cookies.paragraphs.join(" ")).toContain("Cloudflare Web Analytics");
    expect(cookies.paragraphs).not.toContain("분석 도구나 광고용 쿠키는 쓰지 않습니다.");
  });

  it("방문 통계를 처음 밝힌 2026년 10월 9일 방침은 이전 판으로 남아 있다", () => {
    const previous = legalDocs("ko").find((d) => d.slug === "privacy")!.previous!.find((v) => v.updatedAt === "2026-10-09")!;
    const cookies = previous.sections.find((s) => s.heading === "쿠키와 방문 통계")!;
    expect(cookies.paragraphs.join(" ")).toContain("Cloudflare Web Analytics");
  });
});

describe("실결제 기준 개정", () => {
  const KO_DOCS = [
    ["이용약관", "terms"],
    ["개인정보처리방침", "privacy"],
    ["취소·환불 정책", "refund"],
  ] as const;
  const section = (slug: string, heading: string) =>
    legalDocs("ko").find((d) => d.slug === slug)!.sections.find((s) => s.heading === heading)!.paragraphs.join(" ");
  const currentText = (slug: string) =>
    legalDocs("ko")
      .find((d) => d.slug === slug)!
      .sections.flatMap((s) => [s.heading, ...s.paragraphs])
      .join(" ");
  // 실결제 기준으로 고친 판. 처리방침은 지금 판이다. 이용약관과 환불 정책은 열어보기 개정 뒤 이전 판 맨 앞으로 옮겼다.
  const paymentRevision = (slug: string) => {
    const doc = legalDocs("ko").find((d) => d.slug === slug)!;
    return slug === "privacy" ? doc : doc.previous![0]!;
  };

  it("적용일 상수는 달력에 있는 YYYY-MM-DD 날짜다", () => {
    expect(TERMS_EFFECTIVE_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(shiftDate(TERMS_EFFECTIVE_DATE, -TERMS_NOTICE_LEAD_DAYS)).not.toBeNull();
  });

  it.each(KO_DOCS)("%s 의 실결제 개정판 개정일은 적용일 상수와 같다", (_, slug) => {
    expect(paymentRevision(slug).updatedAt).toBe(TERMS_EFFECTIVE_DATE);
  });

  it.each(KO_DOCS)("%s 의 실결제 개정판은 마지막 절에서 적용일 상수와 같은 날짜부터 적용한다고 밝힌다", (_, slug) => {
    const sections = paymentRevision(slug).sections;
    const last = sections[sections.length - 1]!.paragraphs.join(" ");
    expect(last).toContain(`${koreanDate(TERMS_EFFECTIVE_DATE)}부터 적용합니다`);
    expect(last).toContain(`${koreanDate(TERMS_EFFECTIVE_DATE)}에 바뀐 내용`);
  });

  it("처리방침의 처리 위탁 절은 포트원과 KG이니시스를 밝힌다", () => {
    const text = section("privacy", "처리 위탁");
    expect(text).toContain("포트원");
    expect(text).toContain("KG이니시스");
  });

  it("처리방침의 수집 항목 절은 결제자 이름·휴대폰 번호·이메일을 밝히고 저장하지 않는다고 적는다", () => {
    const text = section("privacy", "처리하는 개인정보 항목");
    expect(text).toContain("결제자 이름");
    expect(text).toContain("휴대폰 번호");
    expect(text).toContain("이메일");
    expect(text).toContain("저장하지 않");
  });

  it.each(KO_DOCS)("%s 의 지금 판에는 결제 전 상태를 현재형으로 말하는 문장이 없다", (_, slug) => {
    const text = currentText(slug);
    for (const phrase of [
      "지금은 결제 수단이 연결되지 않아",
      "결제 수단이 연결되기 전까지는",
      "결제를 연결하면",
      "(결제를 연결한 뒤)",
    ]) {
      expect(text).not.toContain(phrase);
    }
    expect(text).not.toMatch(/결제(를| 수단이| 수단을)? ?연결/);
  });

  it("환불 정책은 3영업일 안에 취소하고 환불 뒤 리포트가 다시 잠긴다고 밝힌다", () => {
    const text = currentText("refund");
    expect(text).toContain("3영업일");
    expect(text).toMatch(/다시 잠깁니다/);
  });
});

describe("바뀌기 전 약관", () => {
  it.each([
    ["이용약관", "terms"],
    ["취소·환불 정책", "refund"],
    ["개인정보처리방침", "privacy"],
  ])("%s 의 이전 판 본문에는 문의 메일이 채워지고 자리 표시가 남지 않는다", (_, slug) => {
    const previous = legalDocs("ko").find((d) => d.slug === slug)!.previous!;
    const text = previous.flatMap((v) => v.sections.flatMap((s) => s.paragraphs)).join(" ");
    expect(text).toContain(CONTACT_EMAIL);
    expect(text).not.toMatch(/[{}]/);
  });

  it.each([
    ["이용약관", "terms"],
    ["취소·환불 정책", "refund"],
  ])("%s 의 이전 판은 새 판부터 10월 23일 판과 9월 25일 판 둘이다", (_, slug) => {
    const previous = legalDocs("ko").find((d) => d.slug === slug)!.previous!;
    expect(previous.map((v) => v.updatedAt)).toEqual(["2026-10-23", "2026-09-25"]);
  });

  it("이용약관의 9월 25일 판은 결제 수단이 연결되기 전 본문이다", () => {
    const previous = legalDocs("ko").find((d) => d.slug === "terms")!.previous![1]!;
    const text = previous.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(previous.updatedAt).toBe("2026-09-25");
    expect(text).toContain("이 약관은 2026년 9월 25일부터 적용합니다.");
    expect(text).toContain("결제 수단이 연결되기 전까지는");
  });

  it("환불 정책의 9월 25일 판은 결제 수단이 연결되지 않아 요금을 받지 않던 본문이다", () => {
    const previous = legalDocs("ko").find((d) => d.slug === "refund")!.previous![1]!;
    const text = previous.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(previous.updatedAt).toBe("2026-09-25");
    expect(text).toContain("지금은 결제 수단이 연결되지 않아");
  });

  it.each([
    ["이용약관", "terms", "리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다."],
    ["취소·환불 정책", "refund", "결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다."],
  ])("%s 의 10월 23일 판은 결제가 끝나면 제공이 시작된다던 문장을 그대로 담는다", (_, slug, sentence) => {
    const previous = legalDocs("ko").find((d) => d.slug === slug)!.previous![0]!;
    const text = previous.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(text).toContain(sentence);
  });

  it("처리방침의 이전 판은 최신순으로 10월 9일 판과 9월 25일 판 둘이다", () => {
    const previous = legalDocs("ko").find((d) => d.slug === "privacy")!.previous!;
    expect(previous.map((v) => v.updatedAt)).toEqual(["2026-10-09", "2026-09-25"]);
  });

  it("처리방침의 10월 9일 판은 방문 통계 절과 그날 바뀐 내용을 담고 있다", () => {
    const previous = legalDocs("ko").find((d) => d.slug === "privacy")!.previous![0]!;
    const text = previous.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(previous.sections.map((s) => s.heading)).toContain("쿠키와 방문 통계");
    expect(text).toContain("2026년 10월 9일에 바뀐 내용");
  });

  it("처리방침의 9월 25일 판은 쿠키 절만 있고 방문 통계 문단이 없다", () => {
    const previous = legalDocs("ko").find((d) => d.slug === "privacy")!.previous![1]!;
    const headings = previous.sections.map((s) => s.heading);
    const text = previous.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(headings).toContain("쿠키");
    expect(headings).not.toContain("쿠키와 방문 통계");
    expect(text).toContain("분석 도구나 광고용 쿠키는 쓰지 않습니다.");
    expect(text).not.toContain("Cloudflare Web Analytics");
  });
});

describe("열어보기 기준 개정", () => {
  const doc = (slug: string) => legalDocs("ko").find((d) => d.slug === slug)!;
  const paragraphs = (slug: string, heading: string) => doc(slug).sections.find((s) => s.heading === heading)!.paragraphs;
  const currentText = (slug: string) => doc(slug).sections.flatMap((s) => [s.heading, ...s.paragraphs]).join(" ");

  it.each([
    ["이용약관", "terms"],
    ["취소·환불 정책", "refund"],
  ])("%s 는 마지막 절에서 개정일과 같은 날짜부터 적용하고 그날 바뀐 내용을 밝힌다", (_, slug) => {
    const { updatedAt, sections } = doc(slug);
    const last = sections[sections.length - 1]!.paragraphs.join(" ");
    expect(last).toContain(`${koreanDate(updatedAt)}부터 적용합니다`);
    expect(last).toContain(`${koreanDate(updatedAt)}에 바뀐 내용`);
    expect(last).toContain("168시간(7일)");
    expect(last).toContain("결제가 끝난 때에서 열어보기를 누르는 때로");
  });

  it("환불 정책은 열어보기를 누르는 때를 제공 시작으로 보고 연 뒤에만 청약철회를 제한한다", () => {
    expect(paragraphs("refund", "리포트가 열리는 때")).toEqual([
      "리포트는 결제가 끝나면 열 수 있습니다. 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작된 것으로 봅니다.",
    ]);
    expect(paragraphs("refund", "청약철회가 제한되는 경우")[0]).toBe(
      "리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호). 열기 전 환불은 아래 「유료 리포트 열어보기와 환불」 절을 따릅니다.",
    );
  });

  it("이용약관은 열어보기를 누르는 때 제공이 시작되고 연 뒤에 청약철회가 제한된다고 적는다", () => {
    expect(paragraphs("terms", "유료 콘텐츠")).toContain(
      "리포트는 열어보기를 누르는 때 제공이 시작되므로 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다. 결제 전에 미리보기로 내용을 확인해 주세요. 자세한 기준은 취소·환불 정책에 있습니다.",
    );
  });

  it.each([
    ["이용약관", "terms"],
    ["취소·환불 정책", "refund"],
  ])("%s 의 지금 판에는 결제가 끝나면 바로 제공이 시작된다는 문장이 없다", (_, slug) => {
    const text = currentText(slug);
    for (const phrase of [
      "결제와 동시에 제공이 시작",
      "결제가 끝나는 즉시",
      "결제가 끝나면 디지털 콘텐츠 제공이 시작",
      "결제가 끝나면 단순 변심에 의한 청약철회가 제한",
    ]) {
      expect(text).not.toContain(phrase);
    }
  });
});

describe("약관 개정 공지", () => {
  const EFFECTIVE_DATE = "2026-10-23";
  const NOTICE = {
    message:
      "이용약관, 개인정보처리방침, 취소·환불 정책이 2026년 10월 23일부터 바뀝니다. 이 날부터 유료 리포트 결제를 받기 때문입니다.",
    linkLabel: "바뀌는 약관 보기",
    href: "/legal/terms",
  };

  it.each([
    { when: "적용일 8일 전 23:59:59", at: "2026-10-15T23:59:59+09:00", result: "나오지 않는다", notice: null },
    { when: "적용일 7일 전 00:00:00", at: "2026-10-16T00:00:00+09:00", result: "이용약관 화면으로 가는 문구가 나온다", notice: NOTICE },
    { when: "적용일 23:59:59", at: "2026-10-23T23:59:59+09:00", result: "이용약관 화면으로 가는 문구가 나온다", notice: NOTICE },
    { when: "적용일 다음 날 00:00:00", at: "2026-10-24T00:00:00+09:00", result: "나오지 않는다", notice: null },
  ])("적용일이 2026-10-23 이면 한국 판 공지는 $when 에 $result", ({ at, notice }) => {
    expect(termsNotice("ko", new Date(at), EFFECTIVE_DATE)).toEqual(notice);
  });

  it("같은 시각에 한국어에는 공지가 나오고 운영 판이 없는 일본어에는 나오지 않는다", () => {
    const during = new Date("2026-10-20T12:00:00+09:00");
    expect(termsNotice("ko", during, EFFECTIVE_DATE)).toEqual(NOTICE);
    expect(termsNotice("ja", during, EFFECTIVE_DATE)).toBeNull();
  });

  it("일본 판을 운영으로 올려도 약관에 공지 문구가 없으면 공지가 나오지 않는다", () => {
    const jp = EDITIONS.find((e) => e.country === "JP")!;
    jp.status = "live";
    try {
      // 판이 켜졌는데도 null 이라는 것을 보이려고 먼저 editionFor 가 일본 판을 고르는지 확인한다
      expect(editionFor("ja")?.country).toBe("JP");
      expect(termsNotice("ja", new Date("2026-10-20T12:00:00+09:00"), EFFECTIVE_DATE)).toBeNull();
    } finally {
      jp.status = "draft";
    }
  });
});

describe("사업자 정보", () => {
  it("필수·선택 칸을 모두 채운 픽스처로 부르면 여덟 줄이 정해진 순서로 나온다", () => {
    expect(businessFooterFields(FILLED_BUSINESS)).toEqual([
      { key: "company", value: FILLED_BUSINESS.company },
      { key: "representative", value: FILLED_BUSINESS.representative },
      { key: "address", value: FILLED_BUSINESS.address },
      { key: "phone", value: FILLED_BUSINESS.phone },
      { key: "email", value: CONTACT_EMAIL },
      { key: "registrationNumber", value: FILLED_BUSINESS.registrationNumber },
      { key: "mailOrderRegistrationNumber", value: FILLED_BUSINESS.mailOrderRegistrationNumber },
      { key: "hostingProvider", value: FILLED_BUSINESS.hostingProvider },
    ]);
  });

  it("사업자등록번호의 하이픈을 지우고 공정위 조회 링크를 만든다", () => {
    expect(ftcBusinessLookupUrl("815-35-01854")).toBe(
      "https://www.ftc.go.kr/bizCommPop.do?wrkr_no=8153501854",
    );
  });

  it("통신판매업 신고번호가 있을 때만 공정위 조회 링크를 띄운다", () => {
    expect(ftcLookupReady(FILLED_BUSINESS)).toBe(true);
    expect(ftcLookupReady(fixture({ mailOrderRegistrationNumber: "" }))).toBe(false);
  });

  it("실제 BUSINESS 는 신고번호가 비어 있어 조회 링크를 띄우지 않는다", () => {
    expect(ftcLookupReady(BUSINESS)).toBe(false);
  });

  it("실제 BUSINESS 값은 준비 판정이 참이고 빈 통신판매업 신고번호 줄만 빠진 일곱 줄이 나온다", () => {
    expect(businessReady(BUSINESS)).toBe(true);
    expect(businessFooterFields(BUSINESS)).toEqual([
      { key: "company", value: BUSINESS.company },
      { key: "representative", value: BUSINESS.representative },
      { key: "address", value: BUSINESS.address },
      { key: "phone", value: BUSINESS.phone },
      { key: "email", value: CONTACT_EMAIL },
      { key: "registrationNumber", value: BUSINESS.registrationNumber },
      { key: "hostingProvider", value: BUSINESS.hostingProvider },
    ]);
  });

  it("모든 칸이 빈 픽스처는 줄이 하나도 안 나오고 준비 판정도 거짓이다", () => {
    expect(businessReady(EMPTY_BUSINESS)).toBe(false);
    expect(businessFooterFields(EMPTY_BUSINESS)).toEqual([]);
  });

  it("필수 다섯 칸 중 대표자만 비어도 준비 판정은 거짓이다", () => {
    expect(businessReady(fixture({ representative: "" }))).toBe(false);
  });

  it.each(["phone", "mailOrderRegistrationNumber"] as const)(
    "선택 칸 %s 만 비면 준비 판정은 참이고 그 줄만 빠진다",
    (key) => {
      const business = fixture({ [key]: "" });
      expect(businessReady(business)).toBe(true);
      const keys = businessFooterFields(business).map((f) => f.key);
      expect(keys).not.toContain(key);
      expect(keys).toHaveLength(7);
    },
  );
});
