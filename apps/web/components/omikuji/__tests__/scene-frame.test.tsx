// @vitest-environment jsdom

/**
 * 산통 장면 조각(UX-crossfate-s3-design-md-02)이 칸을 어떻게 감싸는지 본다.
 * 크기는 jsdom 이 재지 못해 클래스로만 보고 실제 픽셀은 브라우저 인수 시험이 잰다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SCENE_CANVAS_SIZE, SceneFrame } from "../SceneFrame";

const FRAME = '[data-ux-key="ux.crossfate_s3_design_md.02.scene_frame"]';

afterEach(cleanup);

describe("산통 장면 조각", () => {
  it("장면 칸을 조각보 묶음 안에 그리고 양옆 조각 넷은 읽히지 않게 둔다", () => {
    const { container } = render(<SceneFrame>{() => <div id="slot" />}</SceneFrame>);
    const frame = container.querySelector(FRAME);
    expect(frame).not.toBeNull();
    expect(frame?.querySelectorAll("#slot")).toHaveLength(1);
    const decor = Array.from(frame?.querySelectorAll("[data-scene-side]") ?? []);
    expect(decor).toHaveLength(4);
    expect(decor.every((el) => el.closest('[aria-hidden="true"]') !== null)).toBe(true);
  });

  it("가운데 칸 요소를 children 에 넘긴다", () => {
    const seen: (HTMLElement | null)[] = [];
    const { container } = render(
      <SceneFrame>
        {(host) => {
          seen.push(host);
          return <div id="slot" />;
        }}
      </SceneFrame>,
    );
    const host = seen.at(-1);
    expect(host).toBeInstanceOf(HTMLElement);
    expect(host?.contains(container.querySelector("#slot"))).toBe(true);
  });

  it("캔버스 자리는 폭 390 에서 294x330 이고 1280 에서 464x476 이다", () => {
    expect(SCENE_CANVAS_SIZE).toEqual({ narrow: [294, 330], wide: [464, 476] });
    const { container } = render(<SceneFrame>{() => null}</SceneFrame>);
    const html = container.innerHTML;
    for (const px of ["294px", "464px", "330px", "476px"]) expect(html, px).toContain(px);
  });
});
