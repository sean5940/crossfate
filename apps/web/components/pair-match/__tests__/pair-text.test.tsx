import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PairText } from "../PairText";

const html = (text: string, locale: "ko" | "en" | "th"): string => renderToStaticMarkup(<PairText text={text} locale={locale} />);

describe("PairText", () => {
  it("태국어의 외래어는 한 줄에 붙들고 글자는 그대로 둔다", () => {
    const text = "ตัวล่างคือโง่ว กับจื้อ";
    const out = html(text, "th");
    expect(out).toContain('<span class="whitespace-nowrap">โง่ว</span>');
    expect(out.replace(/<[^>]+>/g, "")).toBe(text);
  });

  it("태국어 글을 사전대로 잘라도 여권과 저장과 보기 이름이 갈리지 않는다", () => {
    for (const word of ["พาสปอร์ต", "บันทึก", "กาอน", "นูรี", "มารู", "ดวง"]) {
      expect(html(`จะ${word}กับ`, "th"), word).toContain(`<span class="whitespace-nowrap">${word}</span>`);
    }
    // 뒤에 성조가 붙으면 다른 낱말이다.
    expect(html("มารู้", "th")).toBe("มารู้");
  });

  it("띠 궁합 글의 이웃과 수증기와 띠 이름도 갈리지 않는다", () => {
    for (const word of ["เพื่อนบ้าน", "ไอน้ำ", "ปีมะโรง", "ปีนักษัตร", "จอมอง"]) {
      expect(html(`กับ${word}แล้ว`, "th"), word).toContain(`<span class="whitespace-nowrap">${word}</span>`);
    }
  });

  it("한국말에는 언어를 달고 한국어 화면의 글에는 아무것도 두르지 않는다", () => {
    expect(html("วอนจิน (원진)", "th")).toContain('(<span lang="ko">원진</span>)');
    expect(html("원진이 있어요", "ko")).toBe("원진이 있어요");
    expect(html("a pair", "en")).toBe("a pair");
  });
});
