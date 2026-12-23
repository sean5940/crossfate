// @vitest-environment jsdom
/**
 * 시험 진입점 `renderSiteChrome` 이 오미쿠지 화면 뒤에 사이트 바닥을 붙이고 `main` 을 하나만 두는지 본다 (ADR-0052 2.2·6절).
 * 오미쿠지 화면은 이미 `main` 을 그리므로 진입점이 또 감싸면 `main` 이 둘이 된다.
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { resolveOmikujiResultPage } from "@/app/[locale]/omikuji/result/[day]/[n]/page";
import {
  createOmikujiTestWorld,
  omikujiNotFoundElement,
  omikujiPageDeps,
  renderSiteChrome,
  seedOmikujiDraw,
} from "@/test-support/omikuji";

// 아래 셋은 판정의 협력자가 아니라 jsdom 에서 모듈을 불러오게 하는 대체다.
// server-only 는 불러오는 순간 던지고 붓글씨 글꼴은 Next 빌드 때만 풀린다.
vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "brush" }) }));
// jsdom 에서는 sqliteD1 모듈을 불러오는 순간 던진다. 이 파일은 메모리 저장소만 쓴다.
vi.mock("@/lib/__tests__/sqliteD1", () => ({ sqliteD1: () => null }));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  cleanup();
});

/** 그린 문서에서 main·footer·header 개수, 바닥이 main 뒤에 오는지, 바닥 안 쿠키 설정 버튼 수를 읽는다. */
function readChrome(container: HTMLElement) {
  const mains = container.querySelectorAll("main");
  const footers = container.querySelectorAll("footer");
  const main = mains[0];
  const footer = footers[0];
  return {
    mains: mains.length,
    footers: footers.length,
    headers: container.querySelectorAll("header").length,
    footerAfterMain:
      main !== undefined && footer !== undefined && (main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
    footerButtons: footer?.querySelectorAll("button").length ?? 0,
  };
}

/** 머리줄은 공통 틀(`ScreenFrame`)이 그리는 하나뿐이다. */
const EXPECTED = { mains: 1, footers: 1, headers: 1, footerAfterMain: true, footerButtons: 1 };

describe("사이트 틀 시험 진입점", () => {
  it.each(["result", "shared"] as const)("찾을 수 없음 화면(%s)에 사이트 틀을 두르면 main 하나 뒤에 바닥 하나가 온다", async (screen) => {
    const { container } = render(await renderSiteChrome(omikujiNotFoundElement(screen)));

    expect(readChrome(container)).toEqual(EXPECTED);
  });

  it("기록이 있는 결과 화면에 사이트 틀을 두르면 main 하나 뒤에 바닥 하나가 온다", async () => {
    const world = createOmikujiTestWorld({ db: "memory" });
    const token = "a".repeat(32);
    await seedOmikujiDraw(world, { token, kstDay: "2026-12-01", drawIndex: 1, grade: "daeun" });
    const out = await resolveOmikujiResultPage({ day: "2026-12-01", n: "1" }, omikujiPageDeps(world, { token }));
    expect(out.kind).toBe("found");

    const { container } = render(await renderSiteChrome(out.element));

    expect(readChrome(container)).toEqual(EXPECTED);
  });
});
