import { describe, expect, it } from "vitest";

import { EDITIONS, LEGAL_SLUGS, editionFor, legalDocs } from "../legal";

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
        for (const s of doc.sections) {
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
});
