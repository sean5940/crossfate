// @vitest-environment jsdom

/**
 * 「소리·진동 켜기」 토글의 이름·눌림 상태·누를 때 넘기는 값을 본다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SoundToggle } from "../SoundToggle";

afterEach(cleanup);

const LABEL = "소리·진동 켜기";

function renderToggle(on: boolean) {
  const onChange = vi.fn();
  render(<SoundToggle label={LABEL} on={on} onChange={onChange} />);
  return { onChange, button: screen.getByRole("button", { name: LABEL }) };
}

describe("SoundToggle", () => {
  it("꺼짐으로 그리면 이름이 소리·진동 켜기인 눌리지 않은 button 이 하나 있다", () => {
    const { button } = renderToggle(false);

    expect(button.getAttribute("type")).toBe("button");
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(button.getAttribute("data-ux-key")).toBe("ux.epic_20261119_i2.01.sound_toggle");
  });

  it("켜짐으로 그리면 같은 이름으로 눌린 상태다", () => {
    const { button } = renderToggle(true);

    expect(button.getAttribute("aria-pressed")).toBe("true");
  });

  it("누르면 지금과 반대 값으로 onChange 를 한 번 부른다", () => {
    const off = renderToggle(false);
    fireEvent.click(off.button);
    expect(off.onChange.mock.calls).toEqual([[true]]);
    cleanup();

    const on = renderToggle(true);
    fireEvent.click(on.button);
    expect(on.onChange.mock.calls).toEqual([[false]]);
  });

  it("켜짐과 꺼짐의 아이콘 모양이 다르다", () => {
    const iconOf = (on: boolean) => {
      const d = renderToggle(on).button.querySelector("svg path")?.getAttribute("d") ?? null;
      cleanup();
      return d;
    };

    const off = iconOf(false);
    const on = iconOf(true);
    expect(off).not.toBeNull();
    expect(on).not.toBeNull();
    expect(on).not.toBe(off);
  });
});
