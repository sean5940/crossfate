// @vitest-environment jsdom

/**
 * 공유 페이지 본문이 기록 하나에 늘 같은 화선지 판 한 갈래로 그려지는지 본다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 * 붓글씨 글꼴은 Next 빌드 때만 풀리므로 이름만 돌려주는 대역으로 바꾸고, 보기 이벤트 심기도 빈 대역으로 바꾼다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { OmikujiSharedView, OmikujiSlipSharedView } from "@/server/omikuji/result-view";

import { OMIKUJI_SHARED_COPY_KO } from "../copy";
import { OmikujiShared } from "../OmikujiShared";
import { OmikujiSlipShared } from "../OmikujiSlipShared";

vi.mock("next/font/local", () => ({ default: () => ({ className: "brush" }) }));
vi.mock("@/components/analytics/TrackOnMount", () => ({ TrackOnMount: () => null }));

afterEach(cleanup);

// 단계 이름·시조·풀이 문장은 화면에서 하나씩 찾을 수 있게 서로 다른 글로 둔다.
// 이 시험이 쓰는 칸만 채우고, 공유 보기의 칸 구성이 바뀌어도 타입 검사가 서도록 단언으로 넘긴다.
const VIEW = {
  kstDay: "2026-12-01",
  grade: "daehyung",
  gradeName: "대흉",
  sijo: ["초장 글", "중장 글", "종장 글"],
  readingSummary: "풀이 요약 글.",
  inkSrc: "/omikuji/ink/daehyung.webp",
  inkAlt: "수묵화 대체 글",
  previewPath: "/omikuji/og/v1/daehyung-1.png",
} as unknown as OmikujiSharedView;

// 이번 에픽의 Key 목록에 있는 요소만 새 Key 로 옮겼다. 시조 세 줄은 앞 증분 Key 그대로다.
const EPIC_ELEMENTS = new Set(["shared_date", "grade_name", "ink_art", "reading_summary", "join_draw"]);

function keyed(container: HTMLElement, element: string): Element[] {
  const prefix = EPIC_ELEMENTS.has(element) ? "ux.epic_20261119_i2" : "ux.omikuji_draw_i2";
  return [...container.querySelectorAll(`[data-ux-key="${prefix}.03.${element}"]`)];
}

it("열 등급 판은 등급 바로 다음에 뽑으러 가는 단추가 있고 안내와 시조가 그 뒤를 잇는다", () => {
  const view = { kstDay: "2026-12-26", grade: "chukichi", gradeName: "중길", gradeHanja: "\u4e2d\u5409", poem: ["첫 줄", "둘째 줄", "셋째 줄"], items: [{ item: "wish", label: "소망", line: "소망 글" }] } as unknown as OmikujiSlipSharedView;
  const { container } = render(<OmikujiSlipShared view={view} copy={OMIKUJI_SHARED_COPY_KO} drawHref="/santong" />);
  const patches = [...container.querySelectorAll('[data-ui="patch"]')];
  expect(patches.map((patch) => patch.querySelector('[data-ux-key$=".03.join_draw"]')?.getAttribute("href"))).toEqual([undefined, "/santong", undefined]);
  expect(patches[0]?.textContent).toContain("중길");
  // 영어 안내는 석 줄이라 단추가 안내보다 먼저다.
  expect(patches[1]?.textContent).toBe(OMIKUJI_SHARED_COPY_KO.tryButton + OMIKUJI_SHARED_COPY_KO.tryHint);
  expect(patches[2]?.textContent).toContain("첫 줄");
});

describe("공유 페이지 본문", () => {
  it("공유 보기를 그리면 날짜 줄·단계 이름·시조 세 줄·풀이 첫 문장·뽑으러 가기 링크가 나온다", () => {
    const { container } = render(<OmikujiShared view={VIEW} copy={OMIKUJI_SHARED_COPY_KO} drawHref="/santong" />);

    const sharedDate = keyed(container, "shared_date");
    expect(sharedDate).toHaveLength(1);
    expect(sharedDate[0]?.textContent).toBe("2026년 12월 1일에 뽑은 운세");
    expect(keyed(container, "grade_name")[0]?.textContent).toBe("대흉");
    expect(keyed(container, "sijo_chojang")[0]?.textContent).toBe("초장 글");
    expect(keyed(container, "sijo_jungjang")[0]?.textContent).toBe("중장 글");
    expect(keyed(container, "sijo_jongjang")[0]?.textContent).toBe("종장 글");
    expect(keyed(container, "reading_summary")[0]?.textContent).toBe("풀이 요약 글.");
    expect(container.textContent).toContain(OMIKUJI_SHARED_COPY_KO.tryHint);
    const joinDraw = keyed(container, "join_draw");
    expect(joinDraw).toHaveLength(1);
    expect(joinDraw[0]?.getAttribute("href")).toBe("/santong");
    expect(joinDraw[0]?.textContent).toBe(OMIKUJI_SHARED_COPY_KO.tryButton);
  });
});
