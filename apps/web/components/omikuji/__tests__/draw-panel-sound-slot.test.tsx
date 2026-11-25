// @vitest-environment jsdom

/**
 * 뽑기 판의 소리·진동 자리(ADR-0042 6절)를 본다.
 * 라우터와 소리 모듈의 저장소 읽기·쓰기·게이트만 대역으로 바꾸고 플레이어는 props 로 넣는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 * jsdom 에는 matchMedia 가 없어 마운트 때 센서 판정이 던진다. 마우스 기기처럼 늘 거짓을 답하게 채운다.
 */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }));
vi.mock("../sound", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../sound")>()),
  readSoundPreference: vi.fn(() => false),
  writeSoundPreference: vi.fn(),
  createFeedbackGate: vi.fn(() => ({ onGauge() {}, onIssued() {} })),
}));

import { OMIKUJI_DRAW_COPY_KO } from "../copy";
import { HOLD_DURATION_MS } from "../gauge";
import { OmikujiDrawPanel } from "../OmikujiDrawPanel";
import { createFeedbackGate, readSoundPreference, writeSoundPreference } from "../sound";

vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const storage = {} as Storage;

function renderPanel() {
  const sound = { prepare: vi.fn(), unlock: vi.fn(), play: vi.fn() };
  const { container } = render(
    <OmikujiDrawPanel remaining={3} lastResultPath={null} copy={OMIKUJI_DRAW_COPY_KO} sound={sound} storage={storage} />,
  );
  const holdButton = container.querySelector('[data-ux-key="ux.epic_20261119_i2.01.hold_draw"]');
  if (holdButton === null) throw new Error("꾹 눌러서 뽑기 버튼이 없다");
  return { container, sound, holdButton };
}

describe("뽑기 판의 소리·진동 자리", () => {
  it("남은 뽑기 3번으로 그리면 소리·진동 켜기 토글이 하나 그려지고 꺼짐이다", () => {
    const { container } = renderPanel();

    const toggles = container.querySelectorAll('[data-ux-key="ux.epic_20261119_i2.01.sound_toggle"]');
    expect(toggles).toHaveLength(1);
    expect(toggles[0]?.getAttribute("aria-pressed")).toBe("false");
    expect(container.querySelector('[data-ux-key="ux.epic_20261119_i2.01.remaining"]')?.textContent).toBe("오늘 남은 뽑기 3번");
  });

  it("그리고 나면 넘긴 저장소에서 소리 선택을 한 번 읽고 소리 게이트를 하나 만든다", () => {
    renderPanel();

    expect(readSoundPreference).toHaveBeenCalledTimes(1);
    expect(readSoundPreference).toHaveBeenCalledWith(storage);
    expect(createFeedbackGate).toHaveBeenCalledTimes(1);
  });

  it("소리를 꺼 둔 채 꾹 눌러서 뽑기를 누르면 소리를 열지 않고 파일도 받지 않는다", () => {
    const { sound, holdButton } = renderPanel();

    fireEvent.pointerDown(holdButton);

    expect(sound.unlock).toHaveBeenCalledTimes(0);
    expect(sound.prepare).toHaveBeenCalledTimes(0);
    expect(sound.play).toHaveBeenCalledTimes(0);
  });

  it("켜짐이 저장돼 있으면 누르지 않아도 마운트 뒤 파일을 한 번 받는다", () => {
    vi.mocked(readSoundPreference).mockReturnValueOnce(true);
    const { sound } = renderPanel();

    expect(sound.prepare).toHaveBeenCalledTimes(1);
    expect(sound.unlock).toHaveBeenCalledTimes(0);
  });

  it("토글을 켜면 저장한 뒤 파일을 받고 소리를 열되 소리를 내지 않고 끄면 더 부르지 않는다", () => {
    const { container, sound } = renderPanel();
    const toggle = container.querySelector('[data-ux-key="ux.epic_20261119_i2.01.sound_toggle"]');
    if (toggle === null) throw new Error("토글이 없다");

    fireEvent.click(toggle);
    expect(writeSoundPreference).toHaveBeenLastCalledWith(true, storage);
    expect(sound.prepare).toHaveBeenCalledTimes(1);
    expect(sound.unlock).toHaveBeenCalledTimes(1);
    expect(sound.prepare.mock.invocationCallOrder[0]).toBeLessThan(sound.unlock.mock.invocationCallOrder[0] as number);
    expect(sound.play).toHaveBeenCalledTimes(0);

    fireEvent.click(toggle);
    expect(writeSoundPreference).toHaveBeenLastCalledWith(false, storage);
    expect(sound.prepare).toHaveBeenCalledTimes(1);
    expect(sound.unlock).toHaveBeenCalledTimes(1);
  });

  it("소리를 켜 둔 채 꾹 눌러서 뽑기를 누르면 소리를 한 번 연다", () => {
    vi.mocked(readSoundPreference).mockReturnValueOnce(true);
    const { sound, holdButton } = renderPanel();

    fireEvent.pointerDown(holdButton);

    expect(sound.unlock).toHaveBeenCalledTimes(1);
  });

  it("소리를 켜 둔 채 Space 를 누르고 있으면 처음 누를 때 한 번만 소리를 열고 다른 키에는 열지 않는다", () => {
    vi.mocked(readSoundPreference).mockReturnValueOnce(true);
    const { sound, holdButton } = renderPanel();

    fireEvent.keyDown(holdButton, { key: "a" });
    expect(sound.unlock).toHaveBeenCalledTimes(0);

    fireEvent.keyDown(holdButton, { key: " " });
    fireEvent.keyDown(holdButton, { key: " ", repeat: true });

    expect(sound.unlock).toHaveBeenCalledTimes(1);
  });

  it("누르고 있어 게이지가 다 차면 소리 게이트에 게이지 100 을 넘긴다", () => {
    vi.useFakeTimers();
    // 게이지가 차면 뽑기 요청이 나간다. 응답이 오지 않게 두고 게이트에 넘어간 값만 본다.
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(() => {})));
    const onGauge = vi.fn();
    vi.mocked(createFeedbackGate).mockReturnValueOnce({ onGauge, onIssued() {} });
    try {
      const { holdButton } = renderPanel();

      fireEvent.pointerDown(holdButton);
      act(() => {
        vi.advanceTimersByTime(HOLD_DURATION_MS);
      });

      expect(onGauge.mock.calls.at(-1)?.[0]).toBe(100);
    } finally {
      vi.unstubAllGlobals();
      vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));
      vi.useRealTimers();
    }
  });
});
