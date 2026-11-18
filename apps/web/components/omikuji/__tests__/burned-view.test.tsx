// @vitest-environment jsdom

/**
 * 재 상태 보기가 화면 번호에 따라 다른 Key 와 행동을 그리는지, 태운 뽑기의 공유 페이지가 결과 대신 재 상태를 그리는지 본다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 * 공유 페이지 본문이 부르는 붓글씨 글꼴은 Next 빌드 때만 풀리므로 이름만 돌려주는 대역으로 바꾼다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OmikujiBurnedView } from "../OmikujiBurnedView";
import { OmikujiShared } from "../OmikujiShared";

vi.mock("next/font/local", () => ({ default: () => ({ className: "brush" }) }));

afterEach(cleanup);

const COPY = { burnedTitle: "태운 제목", burnedArtAlt: "재 그림 대체 글", burnedNote: "재 안내" };
const REDRAW = { href: "/omikuji/result/2026-12-01/2", label: "다시 뽑기 글" };
const ORDINAL = "회차 줄";

function keyed(container: HTMLElement, key: string): Element[] {
  return [...container.querySelectorAll(`[data-ux-key="${key}"]`)];
}

describe("재 상태 보기", () => {
  it("결과 화면 번호로 그리면 회차 줄과 다시 뽑기 링크가 결과 화면 Key 로 나온다", () => {
    const { container } = render(<OmikujiBurnedView screen="02" copy={COPY} ordinal={ORDINAL} redraw={REDRAW} />);

    const redraw = keyed(container, "ux.omikuji_draw_i2.02.redraw");
    expect(redraw).toHaveLength(1);
    expect(redraw[0]?.getAttribute("href")).toBe(REDRAW.href);
    expect(container.textContent).toContain(ORDINAL);
    expect(keyed(container, "ux.omikuji_draw_i2.02.burned_title")[0]?.tagName).toBe("H1");
  });

  it("공유 페이지 번호로 그리면 다시 뽑기와 회차를 넘겨도 그리지 않고 결과 화면 Key 가 하나도 없다", () => {
    const { container } = render(<OmikujiBurnedView screen="03" copy={COPY} ordinal={ORDINAL} redraw={REDRAW} />);

    expect(container.querySelectorAll('[data-ux-key^="ux.omikuji_draw_i2.02."]')).toHaveLength(0);
    expect(container.querySelector(`a[href="${REDRAW.href}"]`)).toBeNull();
    expect(container.textContent).not.toContain(ORDINAL);
    expect(keyed(container, "ux.omikuji_draw_i2.03.burned_title")).toHaveLength(1);
  });
});

describe("태운 뽑기의 공유 페이지", () => {
  const VIEW = {
    kstDay: "2026-12-01",
    grade: "daehyung",
    gradeName: "대흉",
    sijo: ["초장 글", "중장 글", "종장 글"],
    readingSummary: "풀이 요약 글.",
    inkSrc: "/omikuji/ink/daehyung.webp",
    inkAlt: "수묵화 대체 글",
    burned: true,
    previewPath: "/omikuji/og/v1/burned.png",
  } as const;
  const SHARED_COPY = {
    tryHint: "안내 한 줄",
    tryButton: "뽑으러 가기 글",
    ...COPY,
    notFoundTitle: "",
    notFoundMessage: "",
    notFoundLink: "",
    pageTitle: () => "",
    description: () => "",
    burnedPageTitle: "",
    burnedDescription: "",
    previewFooter: "교차운세 crossfate.app",
  } as const;

  it("태운 뽑기의 공유 페이지를 그리면 단계 이름·화선지 판·풀이 대신 재 상태와 뽑으러 가기 링크만 나온다", () => {
    const { container } = render(<OmikujiShared view={VIEW} copy={SHARED_COPY} drawHref="/omikuji" />);

    for (const element of ["grade_name", "result_art", "ink_art", "sijo_chojang", "reading_summary"]) {
      expect(keyed(container, `ux.omikuji_draw_i2.03.${element}`), element).toHaveLength(0);
    }
    expect(container.textContent).not.toContain(SHARED_COPY.tryHint);
    expect(keyed(container, "ux.omikuji_draw_i2.03.burned_title")).toHaveLength(1);
    expect(keyed(container, "ux.omikuji_draw_i2.03.try_draw")[0]?.getAttribute("href")).toBe("/omikuji");
  });
});
