import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import { NoticeBanner } from "@/components/NoticeBanner";

import { termsNotice } from "../legal";

// 적용일 2026-10-23 을 주입해 한국 시각 기준 네 시점으로 첫 화면 공지 띠를 그려 본다.
const EFFECTIVE_DATE = "2026-10-23";
const render = (now: string) =>
  renderToStaticMarkup(createElement(NoticeBanner, { notice: termsNotice("ko", new Date(now), EFFECTIVE_DATE) }));

describe("첫 화면 개정 공지 띠", () => {
  it.each([
    ["적용일 7일 전 0시", "2026-10-16T00:00:00+09:00"],
    ["적용일 마지막 순간", "2026-10-23T23:59:59+09:00"],
  ])("%s 에 열면 이용약관으로 가는 링크와 적용일이 든 문구가 보인다", (_, now) => {
    const html = render(now);
    expect(html).toContain('href="/legal/terms"');
    expect(html).toContain("2026년 10월 23일");
    expect(html).toContain("바뀌는 약관 보기");
  });

  it.each([
    ["적용일 8일 전 마지막 순간", "2026-10-15T23:59:59+09:00"],
    ["적용일 다음 날 0시", "2026-10-24T00:00:00+09:00"],
  ])("%s 에 열면 띠가 그려지지 않는다", (_, now) => {
    expect(render(now)).toBe("");
  });
});
