// @vitest-environment jsdom

/**
 * 뽑기 판의 소리·진동 자리(ADR-0042 6절)를 본다. 토글과 소리 함수는 TASK-1 이 채울 때까지 스텁이다.
 * 라우터와 소리 모듈의 저장소 읽기·쓰기·게이트만 대역으로 바꾸고 플레이어는 props 로 넣는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 * jsdom 에는 matchMedia 가 없어 마운트 때 센서 판정이 던진다. 마우스 기기처럼 늘 거짓을 답하게 채운다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }));
vi.mock("../sound", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../sound")>()),
  readSoundPreference: vi.fn(() => false),
  writeSoundPreference: vi.fn(),
  createFeedbackGate: vi.fn(() => ({ onGauge() {}, onIssued() {} })),
}));

import { OMIKUJI_DRAW_COPY_KO } from "../copy";
import { OmikujiDrawPanel } from "../OmikujiDrawPanel";
import { createFeedbackGate, readSoundPreference } from "../sound";

vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const storage = {} as Storage;

function renderPanel() {
  const sound = { unlock: vi.fn(), play: vi.fn() };
  const { container } = render(
    <OmikujiDrawPanel remaining={3} lastResultPath={null} copy={OMIKUJI_DRAW_COPY_KO} sound={sound} storage={storage} />,
  );
  const holdButton = container.querySelector('[data-ux-key="ux.omikuji_draw.01.hold_button"]');
  if (holdButton === null) throw new Error("꾹 눌러서 뽑기 버튼이 없다");
  return { container, sound, holdButton };
}

describe("뽑기 판의 소리·진동 자리", () => {
  it("남은 뽑기 3번으로 그리면 소리·진동 켜기 토글은 아직 하나도 없다", () => {
    const { container } = renderPanel();

    expect(container.querySelectorAll('[data-ux-key="ux.omikuji_draw_i3.01.sound_toggle"]')).toHaveLength(0);
    expect(container.querySelector('[data-ux-key="ux.omikuji_draw.01.remaining"]')?.textContent).toBe("오늘 남은 뽑기 3번");
  });

  it("그리고 나면 넘긴 저장소에서 소리 선택을 한 번 읽고 소리 게이트를 하나 만든다", () => {
    renderPanel();

    expect(readSoundPreference).toHaveBeenCalledTimes(1);
    expect(readSoundPreference).toHaveBeenCalledWith(storage);
    expect(createFeedbackGate).toHaveBeenCalledTimes(1);
  });

  it("소리를 꺼 둔 채 꾹 눌러서 뽑기를 누르면 소리를 열지 않는다", () => {
    const { sound, holdButton } = renderPanel();

    fireEvent.pointerDown(holdButton);

    expect(sound.unlock).toHaveBeenCalledTimes(0);
  });

  it("소리를 켜 둔 채 꾹 눌러서 뽑기를 누르면 소리를 한 번 연다", () => {
    vi.mocked(readSoundPreference).mockReturnValueOnce(true);
    const { sound, holdButton } = renderPanel();

    fireEvent.pointerDown(holdButton);

    expect(sound.unlock).toHaveBeenCalledTimes(1);
  });
});
