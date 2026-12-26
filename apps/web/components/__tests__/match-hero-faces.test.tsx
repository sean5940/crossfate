// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { MatchProfile } from "@crossfate/narrate";

import { getMessages } from "@/i18n/messages";
import { typeFaceSrc } from "@/lib/design/type-face";

import { MatchHero } from "../MatchPanels";

const t = getMessages("ko").ui.match;
const profile = { title: "여우와 표범", score: 87, grade: "손발이 척척 맞는 사이", summary: "함께 있으면 편한 사이예요." } as unknown as MatchProfile;
const FACES = [
  { art: "mist-fox.webp", alt: "여우 그림" },
  { art: "dusk-leopard.webp", alt: "표범 그림" },
] as const;

afterEach(cleanup);

describe("궁합 점수 옆의 두 사람 그림", () => {
  it("제목과 같은 차례로 놓고 자리 크기를 미리 적는다", () => {
    render(<MatchHero profile={profile} t={t} faces={FACES} />);
    const images = screen.getAllByRole("img");
    expect(images.map((image) => [image.getAttribute("src"), image.getAttribute("alt")])).toEqual([
      [typeFaceSrc("mist-fox.webp"), "여우 그림"],
      [typeFaceSrc("dusk-leopard.webp"), "표범 그림"],
    ]);
    for (const image of images) {
      expect([image.getAttribute("width"), image.getAttribute("height")]).toEqual(["80", "80"]);
      // 첫 화면에 드는 그림이라 늦게 부르지 않는다.
      expect(image.hasAttribute("loading")).toBe(false);
    }
  });

  it("점수와 등급과 막대는 그림이 있어도 그대로 있다", () => {
    const { container } = render(<MatchHero profile={profile} t={t} faces={FACES} />);
    for (const text of ["여우와 표범", "87", t.points, "손발이 척척 맞는 사이", "함께 있으면 편한 사이예요."]) expect(screen.getByText(text)).toBeTruthy();
    expect(container.querySelector<HTMLElement>("[style]")?.style.width).toBe("87%");
  });

  it("화면 낭독기가 점수 바로 다음에 등급을 읽게 그림을 점수보다 앞에 둔다", () => {
    const { container } = render(<MatchHero profile={profile} t={t} faces={FACES} />);
    const read = [...container.querySelectorAll("img, .tabular-nums, p")].map((node) => node.getAttribute("alt") ?? node.textContent);
    expect(read.slice(1, 5)).toEqual(["여우 그림", "표범 그림", "87", "손발이 척척 맞는 사이"]);
  });

  it("점수를 보이지 않는 판에는 그림을 넘겨도 그리지 않는다", () => {
    render(<MatchHero profile={profile} t={t} scoreVisible={false} faces={FACES} />);
    expect(screen.queryAllByRole("img")).toEqual([]);
  });
});
