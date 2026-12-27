// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import breaks from "@/content/wish/breaks.ko.json";
import lines from "@/content/wish/lines.ko.json";
import { checkWishText, isReadyLine } from "@/server/wish/text-rules";

import { PaperWords, paperRows } from "../PaperWords";

vi.mock("server-only", () => ({}));

const READY = [...lines.zodiac.flat(), ...lines.home];
const bare = (marked: string) => marked.replaceAll(/ [/|] /g, " ");

describe("지어 둔 문장의 숨 자리", () => {
  it("서른아홉 문장에 하나씩 있고 표시를 떼면 견주는 글과 똑같다", () => {
    expect(breaks.map(bare)).toEqual(READY);
    for (const body of READY) {
      expect(body, body).not.toMatch(/[/|]/);
      expect(isReadyLine(body), body).toBe(true);
      expect(checkWishText(body, true)).toEqual({ ok: true, body });
      expect(paperRows(body)?.length, body).toBeGreaterThan(1);
    }
  });

  it("좁은 종이에서 넘치지 않게 한 토막이 열한 글자 안이다", () => {
    for (const marked of breaks) for (const piece of marked.split(/ [/|] /)) expect(piece.length, piece).toBeLessThanOrEqual(11);
  });

  it.each(["저녁마다 부엌 불이 켜져 있기를", "현관에 신발이 여러 켤레 놓이는 날이 많기를"])("화면 읽기에는 한 문장이고 눈에 보이는 토막은 읽지 않는다: %s", (body) => {
    const { container } = render(<PaperWords body={body} />);
    const shown = container.querySelector("[aria-hidden]")!;
    expect(shown.textContent).toBe(body);
    shown.remove();
    expect(container.textContent).toBe(body);
    expect(container.querySelectorAll(".inline-block")).toHaveLength(0);
  });

  it("고쳐 쓴 글은 나누지 않는다", () => {
    const body = "저녁마다 부엌 불이 켜져 있기를.";
    const { container } = render(<PaperWords body={body} />);
    expect(paperRows(body)).toBeNull();
    expect(container.textContent).toBe(body);
    expect(container.querySelector(".inline-block")).toBeNull();
  });
});
