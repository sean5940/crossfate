/** 다른 언어 글 속 한글에 한국어라고 다는지 본다. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { HangulText } from "../HangulText";

const html = (locale: string, jamo?: boolean) => renderToStaticMarkup(<HangulText text="ㄱ is 기역" locale={locale} jamo={jamo ?? false} />);

describe("글 속 한글", () => {
  it("한국어 글은 그대로 두고 다른 언어 글은 한글에만 단다", () => {
    expect(html("ko", true)).toBe("ㄱ is 기역");
    expect(html("th")).toBe('ㄱ is <span lang="ko">기역</span>');
  });

  it("다른 언어 글에 든 태국말에는 태국어를 달고 태국어 글에는 달지 않는다", () => {
    const thai = (locale: string) => renderToStaticMarkup(<HangulText text="Pi Chong (ปีชง) 삼재" locale={locale} />);
    expect(thai("zh-hant")).toBe('Pi Chong (<span lang="th">ปีชง</span>) <span lang="ko">삼재</span>');
    expect(thai("th")).toBe('Pi Chong (ปีชง) <span lang="ko">삼재</span>');
  });

  it("낱자까지 달라고 하면 낱자에도 단다", () => {
    expect(html("th", true)).toBe('<span lang="ko">ㄱ</span> is <span lang="ko">기역</span>');
  });
});
