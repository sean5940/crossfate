/**
 * 소리 켜짐 표시가 버튼 너비를 바꾸지 않는지 본다 (ADR-0044 2.6, UXDR-0036).
 * 켜짐과 꺼짐 모두 조각보 판 보조 버튼의 1.5px 테두리와 같은 좌우 여백을 갖는다. 켜짐 꼴(쪽빛 바탕과 모시 글)은
 * `aria-pressed` 변형 클래스로만 붙어 두 상태의 클래스 문자열이 같다 (ADR-0052 2.5).
 * 서버 렌더 문자열로 클래스를 읽어 브라우저 없이 본다.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SoundToggle } from "../../../components/omikuji/SoundToggle";

function htmlOf(on: boolean): string {
  return renderToStaticMarkup(createElement(SoundToggle, { label: "소리·진동 켜기", on, onChange: () => {} }));
}

function classesOf(on: boolean): string[] {
  const match = /class="([^"]*)"/.exec(htmlOf(on));
  if (match === null || match[1] === undefined) throw new Error("버튼 class 가 없다");
  return match[1].split(/\s+/).filter((name) => name !== "");
}

function pressedOf(on: boolean): string | null {
  return /aria-pressed="([^"]*)"/.exec(htmlOf(on))?.[1] ?? null;
}

describe("omikuji sound toggle keeps width", () => {
  it("두 상태 모두 border-2 를 쓰지 않고 1.5px 테두리와 px-4 를 같게 가진다", () => {
    const off = classesOf(false);
    const on = classesOf(true);
    for (const classes of [off, on]) {
      expect(classes).not.toContain("border-2");
      expect(classes).not.toContain("aria-pressed:border-2");
      expect(classes).toContain("border-[1.5px]");
      expect(classes).toContain("px-4");
    }
    expect(on.filter((name) => name.startsWith("px-"))).toEqual(off.filter((name) => name.startsWith("px-")));
  });

  it("켜고 꺼도 클래스는 같고 켜짐의 쪽빛 바탕과 모시 글은 aria-pressed 변형으로만 붙는다", () => {
    const off = classesOf(false);
    const on = classesOf(true);
    expect(on).toEqual(off);
    expect([pressedOf(false), pressedOf(true)]).toEqual(["false", "true"]);
    for (const classes of [off, on]) {
      expect(classes).toContain("aria-pressed:bg-(--kr-jjok)");
      expect(classes).toContain("aria-pressed:text-(--kr-mosi)");
      expect(classes).not.toContain("bg-(--kr-jjok)");
      expect(classes.join(" ")).not.toMatch(/rose|pink|primary/);
    }
  });
});
