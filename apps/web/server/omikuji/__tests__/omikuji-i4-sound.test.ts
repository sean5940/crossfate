/**
 * 소리 켜짐 표시가 버튼 너비를 바꾸지 않는지 본다 (ADR-0044 2.6, UXDR-0036).
 * 켜짐과 꺼짐 모두 1px 테두리와 같은 좌우 여백을 갖고 켜짐만 안쪽 고리와 바탕을 더한다.
 * 서버 렌더 문자열로 클래스를 읽어 브라우저 없이 본다.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SoundToggle } from "../../../components/omikuji/SoundToggle";

function classesOf(on: boolean): string[] {
  const html = renderToStaticMarkup(createElement(SoundToggle, { label: "소리·진동 켜기", on, onChange: () => {} }));
  const match = /class="([^"]*)"/.exec(html);
  if (match === null || match[1] === undefined) throw new Error("버튼 class 가 없다");
  return match[1].split(/\s+/).filter((name) => name !== "");
}

describe("omikuji sound toggle keeps width", () => {
  it("두 상태 모두 border-2 를 쓰지 않고 border 와 px-4 를 같게 가진다", () => {
    const off = classesOf(false);
    const on = classesOf(true);
    for (const classes of [off, on]) {
      expect(classes).not.toContain("border-2");
      expect(classes).toContain("border");
      expect(classes).toContain("px-4");
    }
    expect(on.filter((name) => name.startsWith("px-"))).toEqual(off.filter((name) => name.startsWith("px-")));
  });

  it("켜짐일 때만 안쪽 고리와 ink-soft 바탕을 더하고 장밋빛 클래스를 쓰지 않는다", () => {
    const off = classesOf(false);
    const on = classesOf(true);
    expect(on).toContain("shadow-[inset_0_0_0_1px_currentColor]");
    expect(on).toContain("bg-[var(--color-ink-soft)]");
    expect(off).not.toContain("shadow-[inset_0_0_0_1px_currentColor]");
    expect(off.join(" ")).not.toMatch(/rose|pink|primary/);
    expect(on.join(" ")).not.toMatch(/rose|pink|primary/);
  });
});
