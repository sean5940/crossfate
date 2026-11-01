import { describe, expect, it } from "vitest";

import globalEn from "@/i18n/legal/GLOBAL.en.json";

interface Doc {
  slug: string;
  title: string;
  description: string;
  updatedAt: string;
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
  previous?: unknown;
  notice?: unknown;
}

const docs = globalEn as Doc[];
const HANGUL = /[ㄱ-ㅎㅏ-ㅣ가-힣]/;

function allStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (typeof value === "object" && value !== null) return Object.values(value).flatMap(allStrings);
  return [];
}

function bodyOf(slug: string): string {
  const doc = docs.find((d) => d.slug === slug);
  return doc ? [doc.intro, ...doc.sections.flatMap((s) => [s.heading, ...s.paragraphs])].join("\n") : "";
}

describe("공통 영어 약관 데이터 GLOBAL.en.json", () => {
  it("문서는 이용약관·개인정보처리방침·환불 정책 셋이고 이전 판과 개정 안내는 없다", () => {
    expect(docs.map((d) => d.slug)).toEqual(["terms", "privacy", "refund"]);
    for (const doc of docs) {
      expect(doc.previous, `${doc.slug} 이전 판`).toBeUndefined();
      expect(doc.notice, `${doc.slug} 개정 안내`).toBeUndefined();
    }
  });

  it("모든 문자열에 한글이 없다", () => {
    const withHangul = allStrings(globalEn).filter((text) => HANGUL.test(text));
    expect(withHangul).toEqual([]);
  });

  it("환불 정책의 환불 방법 절은 문의처 자리표시자를 담는다", () => {
    expect(bodyOf("refund")).toContain("{email}");
  });

  it("이용약관과 개인정보처리방침에도 문의처는 값이 아닌 자리표시자로 적는다", () => {
    expect(bodyOf("terms")).toContain("{email}");
    expect(bodyOf("privacy")).toContain("{email}");
    expect(allStrings(globalEn).join("\n")).not.toMatch(/@crossfate|mailto:/i);
  });

  it("환불 정책은 결제 직후 열린다는 옛 문장을 담지 않는다", () => {
    const text = [bodyOf("refund"), bodyOf("terms")].join("\n");
    expect(text).not.toMatch(/immediately (after|upon) (the )?payment/i);
    expect(text).not.toMatch(/(as soon as|when|once) (the |your )?payment (is|has been|was) (complete|completed|confirmed|made)/i);
    expect(text).not.toMatch(/opens? (as soon as|immediately)/i);
  });

  it("이용약관에는 재판 관할 절만 있고 준거법 문장은 없다", () => {
    const terms = docs.find((d) => d.slug === "terms");
    const headings = terms?.sections.map((s) => s.heading) ?? [];
    expect(headings).toContain("Jurisdiction");
    expect(headings).not.toContain("Governing law");
    expect(bodyOf("terms")).not.toMatch(/governed by|laws of the Republic of Korea/i);
  });

  // 영어 화면에서도 한국 접속자에게 국내 결제가 일어나므로 처리방침 수탁자 칸에 국내 결제 수탁자를 적는다.
  // 약관 본문은 해외 결제 개정 판이 이름을 넣으므로 여기서는 처리방침만 이름을 허용한다.
  it("결제대행사 이름은 처리방침 수탁자 칸에만 있고 엑심베이는 없다", () => {
    const others = docs.filter((doc) => doc.slug !== "privacy");
    expect(allStrings(others).join("\n")).not.toMatch(/portone|inicis|eximbay/i);
    const privacyText = allStrings(docs.find((doc) => doc.slug === "privacy")).join("\n");
    expect(privacyText).toMatch(/PortOne and KG Inicis/);
    expect(privacyText).not.toMatch(/eximbay/i);
  });
});
