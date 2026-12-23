// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_SLIP_GRADES, type OmikujiSlipGrade } from "@/content/omikuji/slips.ko";
import * as krTokens from "@/lib/design/kr-tokens";

import { GradeFigure } from "../GradeFigure";
import { GRADE_FIGURE_SCENE_KO, gradeFigureAlt, gradeFigureSrc } from "../grade-figure";

const loadAnimation = vi.hoisted(() => vi.fn());
vi.mock("lottie-web/build/player/lottie_light", () => ({ default: { loadAnimation } }));

const PUBLIC_DIR = resolve(__dirname, "../../../public");
const svgOf = (grade: OmikujiSlipGrade) => readFileSync(resolve(PUBLIC_DIR, `.${gradeFigureSrc(grade)}`), "utf8");
const hexesIn = (text: string) => (text.match(/#[0-9a-f]{3,8}\b/gi) ?? []).map((hex) => hex.toLowerCase());

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches, addEventListener() {}, removeEventListener() {} }));
}

describe("등급 그림 파일과 대체 텍스트의 짝", () => {
  it("열 등급마다 그림 파일이 있고 장면 글이 서로 다르다", () => {
    expect(OMIKUJI_SLIP_GRADES).toHaveLength(10);
    for (const grade of OMIKUJI_SLIP_GRADES) {
      expect(existsSync(resolve(PUBLIC_DIR, `.${gradeFigureSrc(grade)}`)), grade).toBe(true);
    }
    expect(new Set(OMIKUJI_SLIP_GRADES.map(svgOf)).size).toBe(10);
    expect(new Set(Object.values(GRADE_FIGURE_SCENE_KO)).size).toBe(10);
  });

  it("해의 자리와 크기가 등급마다 다르다", () => {
    const suns = OMIKUJI_SLIP_GRADES.map((grade) => svgOf(grade).match(/<circle cx="\d+" cy="\d+" r="\d+"/)?.[0]);
    expect(suns.every(Boolean)).toBe(true);
    expect(new Set(suns).size).toBe(10);
  });

  it("그림의 색은 한국 판 토큰 값뿐이다", () => {
    const allowed = new Set(hexesIn(JSON.stringify(krTokens)));
    expect(allowed.size).toBeGreaterThan(10);
    for (const grade of OMIKUJI_SLIP_GRADES) {
      const used = hexesIn(svgOf(grade));
      expect(used.length, grade).toBeGreaterThan(0);
      expect(used.filter((hex) => !allowed.has(hex)), grade).toEqual([]);
    }
  });

  it("대체 텍스트는 발급 때 등급 이름으로 시작한다", () => {
    expect(gradeFigureAlt("daikichi", "대길")).toBe("대길 그림: 조각보 하늘 아래 산마루 위로 해가 떠오르는 그림");
    expect(gradeFigureAlt("hankichi", "반길")).toMatch(/^반길 그림: /);
  });
});

describe("등급 그림 자리", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    loadAnimation.mockReset();
    loadAnimation.mockReturnValue({ destroy: vi.fn(), addEventListener: vi.fn() });
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ v: "5" }) });
    vi.stubGlobal("fetch", fetchMock);
    stubReducedMotion(false);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const settle = () => new Promise((done) => setTimeout(done, 400));

  it("좁은 폭 152, 넓은 폭 240 자리를 처음부터 잡고 그림은 한 장이다", () => {
    const { container } = render(<GradeFigure grade="kyo" alt="흉 그림" size="wide" />);
    const box = container.querySelector('[data-ux-key="ux.epic_20261119_i2.02.result_art"]')!;
    expect(box.className.split(" ")).toEqual(expect.arrayContaining(["size-38", "min-[1100px]:size-60", "shrink-0"]));
    const images = container.querySelectorAll("img");
    expect(images).toHaveLength(1);
    expect(images[0]!.getAttribute("src")).toBe("/omikuji/grade/kyo.svg");
    expect(images[0]!.getAttribute("alt")).toBe("흉 그림");
  });

  it("대길이면 움직임을 늦게 불러 숨은 층에 한 번만 돌린다", async () => {
    const { container } = render(<GradeFigure grade="daikichi" alt="대길 그림" size="wide" />);
    expect(fetchMock).not.toHaveBeenCalled();
    await waitFor(() => expect(loadAnimation).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith("/omikuji/grade/gfx-02.json");
    const options = loadAnimation.mock.calls[0]![0] as { loop: boolean; container: HTMLElement };
    expect(options.loop).toBe(false);
    expect(options.container.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(container.querySelectorAll("img")).toHaveLength(1);
  });

  it("대길이 아니면 움직임을 요청하지 않는다", async () => {
    render(<GradeFigure grade="kichi" alt="길 그림" size="wide" />);
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("동작 줄이기를 켠 기기에서는 움직임을 요청하지 않는다", async () => {
    stubReducedMotion(true);
    render(<GradeFigure grade="daikichi" alt="대길 그림" size="wide" />);
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("움직임을 받지 못하면 정지 그림이 그대로 남는다", async () => {
    fetchMock.mockResolvedValue({ ok: false });
    const { container } = render(<GradeFigure grade="daikichi" alt="대길 그림" size="wide" />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await settle();
    expect(loadAnimation).not.toHaveBeenCalled();
    expect(container.querySelector("img")!.getAttribute("src")).toBe("/omikuji/grade/daikichi.svg");
  });
});
