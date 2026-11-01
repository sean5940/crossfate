import { describe, expect, it } from "vitest";

import {
  REACTION_PLACEMENT,
  koPreviousTitle,
  reactionItemIndex,
  withReactionPrivacyRevision,
} from "@/components/reactions/privacy-placement";
import { EDITIONS, type LegalDocument } from "@/lib/legal";

const doc: LegalDocument = {
  slug: "privacy",
  title: "개인정보처리방침",
  description: "설명",
  updatedAt: "2026-10-23",
  intro: "머리말",
  sections: [{ heading: "첫 조항", paragraphs: ["본문"] }],
  previousLabel: "바뀌기 전 방침 보기",
  previous: [{ title: "옛 판", updatedAt: "2026-10-09", intro: "옛 머리말", sections: [] }],
};

describe("반응 기록 항목 자리 표", () => {
  it("표에 적은 조항 수가 열두 판 처리방침의 실제 조항 수와 모두 같다", () => {
    for (const edition of EDITIONS) {
      const privacy = edition.docs.find((d) => d.slug === "privacy");
      const key = `${edition.country}.${edition.locale}`;
      expect(REACTION_PLACEMENT[key]?.clauseCount, key).toBe(privacy?.sections.length);
    }
  });

  it("한국어 판은 결과 주소와 공개 범위 조항 뒤, 보유 기간과 파기 조항 앞에 끼운다", () => {
    const kr = EDITIONS.find((e) => e.country === "KR" && e.locale === "ko");
    const sections = kr?.docs.find((d) => d.slug === "privacy")?.sections ?? [];
    const at = reactionItemIndex("KR", "ko", sections.length);

    expect(sections[at - 1]?.heading).toBe("결과 주소와 공개 범위");
    expect(sections[at]?.heading).toBe("보유 기간과 파기");
  });

  it("조항 수가 표와 다르면 본문 끝 순번을 준다", () => {
    expect(reactionItemIndex("KR", "ko", 15)).toBe(15);
  });

  it("표에 없는 판이면 본문 끝 순번을 준다", () => {
    expect(reactionItemIndex("FR", "fr", 10)).toBe(10);
  });
});

describe("개정일 처리", () => {
  it("개정일이 null 이면 문서를 그대로 준다", () => {
    expect(withReactionPrivacyRevision(doc, null, koPreviousTitle)).toBe(doc);
  });

  it("개정일이 있으면 개정일로 바뀌고 지금 판 글이 이전 판 맨 앞에 더해진다", () => {
    const revised = withReactionPrivacyRevision(doc, "2026-11-03", koPreviousTitle);

    expect(revised.updatedAt).toBe("2026-11-03");
    expect(revised.previous?.map((v) => v.updatedAt)).toEqual(["2026-10-23", "2026-10-09"]);
    expect(revised.previous?.[0]).toEqual({
      title: "2026년 10월 23일부터 적용한 방침",
      updatedAt: "2026-10-23",
      intro: "머리말",
      sections: doc.sections,
    });
  });

  it("이전 판 접힘이 없는 문서는 개정일이 있어도 그대로 준다", () => {
    const { previousLabel: _label, previous: _previous, ...plain } = doc;

    expect(withReactionPrivacyRevision(plain, "2026-11-03", koPreviousTitle)).toBe(plain);
  });

  it("개정일이 지금 개정일과 같으면 이전 판을 또 더하지 않는다", () => {
    expect(withReactionPrivacyRevision(doc, "2026-10-23", koPreviousTitle)).toBe(doc);
  });
});

describe("지난 판 제목", () => {
  it("두 자리 월과 일은 그대로 적는다", () => {
    expect(koPreviousTitle("2026-11-13")).toBe("2026년 11월 13일부터 적용한 방침");
  });

  it("한 자리 일은 앞의 0 을 뗀다", () => {
    expect(koPreviousTitle("2026-10-09")).toBe("2026년 10월 9일부터 적용한 방침");
  });
});
