import { describe, expect, it } from "vitest";

import {
  BUSINESS,
  CONTACT_EMAIL,
  EDITIONS,
  FREE_OPEN_TERMS_EFFECTIVE_DATE,
  LEGAL_SLUGS,
  TERMS_EFFECTIVE_DATE,
  TERMS_NOTICE_LEAD_DAYS,
  WISH_SLIP_TERMS_EFFECTIVE_DATE,
  UPCOMING_VERSION_ANCHOR,
  businessFooterFields,
  businessReady,
  editionFor,
  ftcBusinessLookupUrl,
  ftcLookupReady,
  legalDocAt,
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

  it("한국 처리방침 쿠키 조항은 흔들어 뽑는 운세의 omikuji_token·130일 보관·센서 값을 받지 않는다는 문장을 담고 조항 수는 만 14세 미만 조항을 지운 13 그대로다", () => {
    const privacy = legalDocs("ko").find((d) => d.slug === "privacy")!;
    const cookies = privacy.sections.find((s) => s.heading === "쿠키와 방문 통계")!;
    const text = cookies.paragraphs.join(" ");
    expect(text).toContain("omikuji_token");
    expect(text).toContain("130일");
    expect(text).toContain("움직임 센서 값은 받지 않습니다");
    expect(privacy.sections).toHaveLength(13);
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

  it("적용일 상수는 달력에 있는 YYYY-MM-DD 날짜다", () => {
    expect(TERMS_EFFECTIVE_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(shiftDate(TERMS_EFFECTIVE_DATE, -TERMS_NOTICE_LEAD_DAYS)).not.toBeNull();
  });

  // 처리방침은 결제 개정 판 뒤에 2026-11-06 판(직장 그룹)과 2026-11-25 판(흔들어 뽑는 운세)이 있어
  // 결제 개정 판은 11월 6일 판 바로 앞 판이다. 이용약관과 환불 정책은 맨 위가 소원지 개정 판이고 그 아래 무료 공개 개정 판 바로 앞 판이다.
  const paymentRevision = (slug: string) => {
    const doc = legalDocs("ko").find((d) => d.slug === slug)!;
    if (slug !== "privacy") {
      expect(doc.updatedAt).toBe(WISH_SLIP_TERMS_EFFECTIVE_DATE);
      expect(doc.previous![0]!.updatedAt).toBe(FREE_OPEN_TERMS_EFFECTIVE_DATE);
      return doc.previous![1]!;
    }
    const groupEdition = doc.previous!.findIndex((v) => v.updatedAt === "2026-11-06");
    expect(groupEdition).toBeGreaterThan(-1);
    return doc.previous![groupEdition + 1]!;
  };

  it.each(KO_DOCS)("%s 의 결제 개정 판 개정일은 적용일 상수와 같다", (_, slug) => {
    expect(paymentRevision(slug).updatedAt).toBe(TERMS_EFFECTIVE_DATE);
  });

  it.each(KO_DOCS)("%s 의 결제 개정 판은 마지막 절에서 적용일 상수와 같은 날짜부터 적용한다고 밝힌다", (_, slug) => {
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
    const text = paymentRevision("refund").sections.flatMap((s) => s.paragraphs).join(" ");
    expect(text).toContain("3영업일");
    expect(text).toMatch(/다시 잠깁니다/);
    // 무료 공개 개정 판도 3영업일을 지킨다. 무료로 여는 동안에는 환불받은 사람에게도 열려 있어 잠기는 때를 유료로 바꾼 뒤로 적는다.
    expect(currentText("refund")).toContain("3영업일");
    expect(currentText("refund")).toContain("리포트를 다시 유료로 바꾸면 환불받은 리포트는 잠깁니다.");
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

  it.each(["terms", "refund"])("%s 의 이전 판은 최신순으로 12월 30일 판과 10월 23일 판과 9월 25일 판 셋이다", (slug) => {
    const previous = legalDocs("ko").find((d) => d.slug === slug)!.previous!;
    expect(previous.map((v) => v.updatedAt)).toEqual([FREE_OPEN_TERMS_EFFECTIVE_DATE, TERMS_EFFECTIVE_DATE, "2026-09-25"]);
  });

  it("이용약관의 가장 오래된 이전 판은 결제 수단이 연결되기 전 2026년 9월 25일 본문이다", () => {
    const previous = legalDocs("ko").find((d) => d.slug === "terms")!.previous!.at(-1)!;
    const text = previous.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(previous.updatedAt).toBe("2026-09-25");
    expect(text).toContain("이 약관은 2026년 9월 25일부터 적용합니다.");
    expect(text).toContain("결제 수단이 연결되기 전까지는");
  });

  it("환불 정책의 가장 오래된 이전 판은 결제 수단이 연결되지 않아 요금을 받지 않던 2026년 9월 25일 본문이다", () => {
    const previous = legalDocs("ko").find((d) => d.slug === "refund")!.previous!.at(-1)!;
    const text = previous.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(previous.updatedAt).toBe("2026-09-25");
    expect(text).toContain("지금은 결제 수단이 연결되지 않아");
  });

  const privacyEdition = (updatedAt: string) =>
    legalDocs("ko").find((d) => d.slug === "privacy")!.previous!.find((v) => v.updatedAt === updatedAt)!;

  it("처리방침의 이전 판은 최신순으로 11월 25일 판과 11월 6일 판과 10월 23일 판과 10월 9일 판과 9월 25일 판 다섯이다", () => {
    const previous = legalDocs("ko").find((d) => d.slug === "privacy")!.previous!;
    expect(previous.map((v) => v.updatedAt)).toEqual(["2026-11-25", "2026-11-06", "2026-10-23", "2026-10-09", "2026-09-25"]);
    expect(previous[0]!.title).toBe("2026년 11월 25일부터 적용한 방침");
    expect(previous[1]!.title).toBe("2026년 11월 6일부터 적용한 방침");
    expect(previous[2]!.title).toBe("2026년 10월 23일부터 적용한 방침");
  });

  it("처리방침의 10월 9일 판은 방문 통계 절과 그날 바뀐 내용을 담고 있다", () => {
    const previous = privacyEdition("2026-10-09");
    const text = previous.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(previous.sections.map((s) => s.heading)).toContain("쿠키와 방문 통계");
    expect(text).toContain("2026년 10월 9일에 바뀐 내용");
  });

  it("처리방침의 9월 25일 판은 쿠키 절만 있고 방문 통계 문단이 없다", () => {
    const previous = privacyEdition("2026-09-25");
    const headings = previous.sections.map((s) => s.heading);
    const text = previous.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(headings).toContain("쿠키");
    expect(headings).not.toContain("쿠키와 방문 통계");
    expect(text).toContain("분석 도구나 광고용 쿠키는 쓰지 않습니다.");
    expect(text).not.toContain("Cloudflare Web Analytics");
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
  // 결제 개정 판의 공지를 본다. 그 위에 쌓는 두 개정(결제대행사·무료 공개)은 날짜를 null 로 넣어 뺀다.
  const noticeOf = (locale: "ko" | "ja", at: Date) => termsNotice(locale, at, EFFECTIVE_DATE, null, null);

  it.each([
    { when: "적용일 8일 전 23:59:59", at: "2026-10-15T23:59:59+09:00", result: "나오지 않는다", notice: null },
    { when: "적용일 7일 전 00:00:00", at: "2026-10-16T00:00:00+09:00", result: "이용약관 화면으로 가는 문구가 나온다", notice: NOTICE },
    { when: "적용일 23:59:59", at: "2026-10-23T23:59:59+09:00", result: "이용약관 화면으로 가는 문구가 나온다", notice: NOTICE },
    { when: "적용일 다음 날 00:00:00", at: "2026-10-24T00:00:00+09:00", result: "나오지 않는다", notice: null },
  ])("적용일이 2026-10-23 이면 한국 판 공지는 $when 에 $result", ({ at, notice }) => {
    expect(noticeOf("ko", new Date(at))).toEqual(notice);
  });

  it("같은 시각에 한국어에는 공지가 나오고 운영 판이 없는 일본어에는 나오지 않는다", () => {
    const during = new Date("2026-10-20T12:00:00+09:00");
    expect(noticeOf("ko", during)).toEqual(NOTICE);
    expect(noticeOf("ja", during)).toBeNull();
  });

  it("일본 판을 운영으로 올려도 약관에 공지 문구가 없으면 공지가 나오지 않는다", () => {
    const jp = EDITIONS.find((e) => e.country === "JP")!;
    jp.status = "live";
    try {
      // 판이 켜졌는데도 null 이라는 것을 보이려고 먼저 editionFor 가 일본 판을 고르는지 확인한다
      expect(editionFor("ja")?.country).toBe("JP");
      expect(noticeOf("ja", new Date("2026-10-20T12:00:00+09:00"))).toBeNull();
    } finally {
      jp.status = "draft";
    }
  });
});

describe("처리방침 직장 그룹 개정 (2026-11-06)", () => {
  // 이 개정을 맨 위에 놓고 보려고 뒤에 쌓인 2027년 1월 판은 뺀다. 그 판은 privacy2027.test.ts 가 본다.
  const privacy = () => legalDocs("ko", undefined, undefined, undefined, null).find((d) => d.slug === "privacy")!;
  // 11월 6일 판 뒤에 2026-11-25 판(흔들어 뽑는 운세)이 더해져 두 판 모두 이전 판 목록에서 날짜로 찾는다.
  const edition = (updatedAt: string) => privacy().previous!.find((v) => v.updatedAt === updatedAt)!;
  const textOf = (sections: { heading: string; paragraphs: string[] }[]) =>
    sections.flatMap((s) => [s.heading, ...s.paragraphs]).join(" ");
  const NOTICE = {
    message:
      "개인정보처리방침이 2026년 11월 6일부터 바뀝니다. 직장 그룹 궁합을 쓸 때 처리하는 항목과 다른 멤버에게 보이는 범위, 그룹에서 나가거나 그룹을 지울 때 지우는 기록, 남은 그룹 상세의 보관을 더합니다. 이 날부터 직장 그룹 궁합을 열기 때문입니다.",
    linkLabel: "바뀌는 방침 보기",
    href: `/legal/privacy#${UPCOMING_VERSION_ANCHOR}`,
  };

  it("새 판의 적용일은 2026-11-06 이고 마지막 절이 그 날짜와 바뀐 내용을 밝힌다", () => {
    const doc = edition("2026-11-06");
    expect(doc.updatedAt).toBe("2026-11-06");
    const last = doc.sections[doc.sections.length - 1]!.paragraphs.join(" ");
    expect(last).toContain("이 방침은 2026년 11월 6일부터 적용합니다.");
    expect(last).toContain("2026년 11월 6일에 바뀐 내용");
  });

  it("새 판은 그룹 처리 항목·공개 범위·나가기와 지우기·남은 그룹 상세를 담고 옛 판에는 그룹 낱말이 없다", () => {
    const text = textOf(edition("2026-11-06").sections);
    for (const phrase of ["직장 그룹 궁합을 쓰면", "들어온 순서", "동료 1", "그룹에서 나가면", "남은 그룹 상세", "검색엔진"]) {
      expect(text).toContain(phrase);
    }
    expect(textOf(edition("2026-10-23").sections)).not.toMatch(/그룹|직장|동료|멤버/);
  });

  // 처리방침이 "적용일 7일 전부터 이 페이지에 알립니다"라고 약속한다. 예고 전·예고 중·적용 뒤 세 시점을 고정한다.
  it.each([
    { when: "예고 전(적용일 8일 전 23:59:59)", at: "2026-10-29T23:59:59+09:00", current: "2026-10-23", upcoming: true, notice: null },
    { when: "예고 첫 순간(적용일 7일 전 00:00:00)", at: "2026-10-30T00:00:00+09:00", current: "2026-10-23", upcoming: true, notice: NOTICE },
    { when: "예고 마지막 순간(적용일 전날 23:59:59)", at: "2026-11-05T23:59:59+09:00", current: "2026-10-23", upcoming: true, notice: NOTICE },
    { when: "적용 뒤(적용일 00:00:00)", at: "2026-11-06T00:00:00+09:00", current: "2026-11-06", upcoming: false, notice: null },
  ])("$when 에는 지금 판이 $current 판이다", ({ at, current, upcoming, notice }) => {
    const view = legalDocAt(privacy(), new Date(at), "ko");
    expect(view.doc.updatedAt).toBe(current);
    expect(view.notice).toEqual(notice);
    if (upcoming) {
      expect(view.upcoming?.updatedAt).toBe("2026-11-06");
      expect(view.upcoming?.title).toBe("2026년 11월 6일부터 적용할 방침");
      expect(view.upcoming?.sections).toEqual(edition("2026-11-06").sections);
      expect(view.doc.sections).toEqual(edition("2026-10-23").sections);
      // 지금 판으로 올린 10월 23일 판은 이전 판 목록에서 빠진다.
      expect(view.doc.previous!.map((v) => v.updatedAt)).toEqual(["2026-10-09", "2026-09-25"]);
    } else {
      // 11월 6일 판이 지금 판이 되면 그 뒤 11월 25일 판이 새 판으로 미리 보인다. 그 판의 예고는 11월 18일부터라 공지는 없다.
      expect(view.upcoming?.updatedAt).toBe("2026-11-25");
      expect(view.doc.sections).toEqual(edition("2026-11-06").sections);
      expect(view.doc.previous!.map((v) => v.updatedAt)).toEqual(["2026-10-23", "2026-10-09", "2026-09-25"]);
    }
  });

  it("적용일이 지난 이용약관은 시각과 상관없이 그대로이고 문서 화면 공지를 내지 않는다", () => {
    // 예약된 개정이 없는 상태를 보려고 두 개정 날짜를 null 로 넣는다.
    const terms = legalDocs("ko", undefined, null, null).find((d) => d.slug === "terms")!;
    const view = legalDocAt(terms, new Date("2026-10-30T12:00:00+09:00"), "ko");
    expect(view).toEqual({ doc: terms, upcoming: null, notice: null });
  });
});

describe("처리방침 흔들어 뽑는 운세 개정 (2026-11-25)", () => {
  // 이 개정을 맨 위에 놓고 보려고 뒤에 쌓인 2027년 1월 판은 뺀다. 그 판은 privacy2027.test.ts 가 본다.
  const privacy = () => legalDocs("ko", undefined, undefined, undefined, null).find((d) => d.slug === "privacy")!;
  const textOf = (sections: { heading: string; paragraphs: string[] }[]) =>
    sections.flatMap((s) => [s.heading, ...s.paragraphs]).join(" ");
  const NOTICE = {
    message:
      "개인정보처리방침이 2026년 11월 25일부터 바뀝니다. 흔들어 뽑는 운세가 브라우저에 두는 쿠키 omikuji_token 과 뽑기 기록, 그 기록을 쓰는 곳과 보관 기간을 더합니다. 흔들어 뽑는 운세를 열기 때문입니다.",
    linkLabel: "바뀌는 방침 보기",
    href: `/legal/privacy#${UPCOMING_VERSION_ANCHOR}`,
  };

  it("맨 위 판의 적용일은 2026-11-25 이고 마지막 절이 그 날짜와 바뀐 내용을 밝힌다", () => {
    const doc = privacy();
    expect(doc.updatedAt).toBe("2026-11-25");
    const last = doc.sections[doc.sections.length - 1]!.paragraphs.join(" ");
    expect(last).toContain("이 방침은 2026년 11월 25일부터 적용합니다.");
    expect(last).toContain("2026년 11월 25일에 바뀐 내용");
  });

  it("11월 6일 판은 시행 때 본문 그대로 이전 판에 남고 흔들어 뽑는 운세 문단이 없다", () => {
    const groupEdition = privacy().previous![0]!;
    expect(groupEdition.updatedAt).toBe("2026-11-06");
    expect(textOf(groupEdition.sections)).not.toMatch(/흔들어 뽑는 운세|omikuji_token/);
    expect(textOf(groupEdition.sections)).toContain("이 방침은 2026년 11월 6일부터 적용합니다.");
    // 맨 위 판과 다른 곳은 수집 항목·보유 기간 절에 하나씩, 쿠키 절에 셋 더한 문단과 마지막 절의 적용일 두 줄뿐이다.
    const added = privacy()
      .sections.flatMap((s) => s.paragraphs)
      .filter((p) => !groupEdition.sections.some((g) => g.paragraphs.includes(p)));
    expect(added).toHaveLength(7);
    expect(added.filter((p) => p.startsWith("흔들어 뽑는 운세"))).toHaveLength(5);
  });

  it.each([
    { when: "적용일 전날 23:59:59", at: "2026-11-24T23:59:59+09:00", result: "없다", summary: undefined },
    { when: "적용일 00:00:00", at: "2026-11-25T00:00:00+09:00", result: "11월 6일 판을 가리킨다", summary: "2026-11-06" },
  ])("$when 에 처리방침을 그리면 첫머리 바뀐 점 요약이 $result", ({ at, summary }) => {
    const view = legalDocAt(privacy(), new Date(at), "ko");
    expect(view.doc.changeSummary?.previousDate).toBe(summary);
  });

  // 처리방침이 "적용일 7일 전부터 이 페이지에 알립니다"라고 약속한다.
  it.each([
    { when: "예고 전(적용일 8일 전 23:59:59)", at: "2026-11-17T23:59:59+09:00", current: "2026-11-06", notice: null },
    { when: "예고 첫 순간(적용일 7일 전 00:00:00)", at: "2026-11-18T00:00:00+09:00", current: "2026-11-06", notice: NOTICE },
    { when: "예고 마지막 순간(적용일 전날 23:59:59)", at: "2026-11-24T23:59:59+09:00", current: "2026-11-06", notice: NOTICE },
    { when: "적용 뒤(적용일 00:00:00)", at: "2026-11-25T00:00:00+09:00", current: "2026-11-25", notice: null },
  ])("$when 에는 지금 판이 $current 판이다", ({ at, current, notice }) => {
    const view = legalDocAt(privacy(), new Date(at), "ko");
    expect(view.doc.updatedAt).toBe(current);
    expect(view.notice).toEqual(notice);
    if (current === "2026-11-06") {
      expect(view.upcoming?.updatedAt).toBe("2026-11-25");
      expect(view.upcoming?.title).toBe("2026년 11월 25일부터 적용할 방침");
      expect(view.upcoming?.sections).toEqual(privacy().sections);
      expect(view.doc.sections).toEqual(privacy().previous![0]!.sections);
      expect(view.doc.previous!.map((v) => v.updatedAt)).toEqual(["2026-10-23", "2026-10-09", "2026-09-25"]);
    } else {
      expect(view.upcoming).toBeNull();
      expect(view.doc.sections).toEqual(privacy().sections);
      expect(view.doc.previous!.map((v) => v.updatedAt)).toEqual(["2026-11-06", "2026-10-23", "2026-10-09", "2026-09-25"]);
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

  it("신고번호가 있어도 공정위 DB 등재를 확인하기 전에는 조회 링크를 띄우지 않는다", () => {
    expect(ftcLookupReady({ ...FILLED_BUSINESS, ftcListed: false })).toBe(false);
    expect(ftcLookupReady({ ...FILLED_BUSINESS, ftcListed: true })).toBe(true);
    // 실제 BUSINESS 는 2026-10-12 신고번호를 받았고 같은 날 공정위 등재를 확인해 링크를 띄운다
    expect(BUSINESS.mailOrderRegistrationNumber).toBe("제2026-서울중랑-1270호");
    expect(ftcLookupReady(BUSINESS)).toBe(true);
  });

  it("실제 BUSINESS 값은 준비 판정이 참이고 통신판매업 신고번호까지 여덟 줄이 나온다", () => {
    expect(businessReady(BUSINESS)).toBe(true);
    expect(businessFooterFields(BUSINESS)).toEqual([
      { key: "company", value: BUSINESS.company },
      { key: "representative", value: BUSINESS.representative },
      { key: "address", value: BUSINESS.address },
      { key: "phone", value: BUSINESS.phone },
      { key: "email", value: CONTACT_EMAIL },
      { key: "registrationNumber", value: BUSINESS.registrationNumber },
      { key: "mailOrderRegistrationNumber", value: BUSINESS.mailOrderRegistrationNumber },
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
