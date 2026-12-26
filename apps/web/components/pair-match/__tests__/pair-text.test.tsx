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

  it("한국말에는 언어를 달고 한국어 화면의 글에는 아무것도 두르지 않는다", () => {
    expect(html("วอนจิน (원진)", "th")).toContain('(<span lang="ko">원진</span>)');
    expect(html("원진이 있어요", "ko")).toBe("원진이 있어요");
    expect(html("a pair", "en")).toBe("a pair");
  });
});
