/**
 * TC-004~009 jsdom 시험이 함께 쓰는 도우미다. jsdom 시험에서만 부른다.
 * 다른 support 파일에 없는 것만 둔다: Key 로 요소 하나 찾기, 패널에서 한 번 뽑아 결과 주소 받기, 소리 파일·발급 요청 세기.
 * 시험 대상 심볼은 부르기만 하고 상수를 견주지 않는다. 흔들기 표본 크기는 앞 증분 시험(TC-omikuji-draw-i3-009)과 같은 식으로 정한다.
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { expect } from "vitest";

import { SHAKE_NOISE_FLOOR, SHAKE_TARGET } from "@/components/omikuji/gauge";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { SOUND_OPEN, SOUND_SHAKE, k4, old01 } from "./constants";
import type { FakeServer } from "./fake-server";
import { allByKey, pathOf } from "./helpers";
import { flushMount, pressHold, replaceSpy, sendMotion, shakeEvents } from "./browser";
import { renderPanel, resultTargetOf, until, type ResultTarget } from "./ui";

/** 흔들기 표본 하나가 게이지에 쌓는 값이다. 테스트 안 독립 상수다. */
const SHAKE_STEP = 10.4321;
/** 게이지를 채우는 데 드는 표본 수와 그 표본의 진폭이다. */
export const SHAKE_NEED = Math.ceil(SHAKE_TARGET / SHAKE_STEP);
export const SHAKE_AMP = SHAKE_NOISE_FLOOR + SHAKE_STEP;

/** `elementKey` 요소 하나를 낸다. 없거나 여럿이면 단언 실패로 멈춘다. */
export function one(root: ParentNode, elementKey: string, label: string): Element {
  const list = allByKey(root, elementKey);
  expect(list, `${label} 개수`).toHaveLength(1);
  return list[0] as Element;
}

/** `new Audio(src)` 기록 가운데 두 효과음 파일의 경로만 낸다. */
export function soundFiles(created: readonly string[]): string[] {
  return created.map((src) => pathOf(src)).filter((path) => path === SOUND_SHAKE || path === SOUND_OPEN);
}

/** 경로가 `src` 인 기록 수다. */
export function countPath(list: readonly string[], src: string): number {
  return list.map((item) => pathOf(item)).filter((path) => path === src).length;
}

/** 가짜 서버가 받은 뽑기 발급 요청 수다. */
export function issueRequests(server: FakeServer): number {
  return server.requests.filter((request) => request.method === "POST" && request.path === "/api/omikuji/draws").length;
}

/** 가짜 서버가 받은 효과음 파일 요청 수다. */
export function soundFetches(server: FakeServer): number {
  return server.requests.filter((request) => request.path.includes("/omikuji/sound/")).length;
}

export interface DrawViaPanelInput {
  via: "shake" | "hold";
  remaining: number;
  lastResultPath: string | null;
  consent?: "denied";
  /** 흔들기로 뽑을 때 게이지를 채우는 표본 앞에 먼저 보낼 표본이다. */
  leadSamples?: readonly Event[];
  /** 패널을 그린 뒤 뽑기 전에 할 일이다(소리 토글 누르기 등). */
  beforeDraw?: (container: HTMLElement) => void | Promise<void>;
}

/**
 * 뽑기 패널에서 한 번 뽑아 `router.replace` 로 간 결과 주소를 날짜·회차로 낸다. 패널은 지우고 낸다.
 * `via` 가 `'shake'` 면 흔들기 시작을 누르고 표본을 보내 채우고 `'hold'` 면 꾹 눌러서 뽑기로 채운다.
 * 센서 문맥·가짜 타이머·가짜 서버는 부르는 쪽이 먼저 놓는다.
 */
export async function drawViaPanel(input: DrawViaPanelInput): Promise<ResultTarget> {
  const before = replaceSpy.mock.calls.length;
  const panel = await renderPanel({ remaining: input.remaining, lastResultPath: input.lastResultPath, ...(input.consent === undefined ? {} : { consent: input.consent }) });
  await flushMount();
  if (input.beforeDraw !== undefined) await input.beforeDraw(panel.container);
  if (input.via === "shake") {
    fireEvent.click(one(panel.container, old01("shake_start"), "누를 old01.shake_start"));
    await flushMount();
    if (input.leadSamples !== undefined) sendMotion(input.leadSamples);
    sendMotion(shakeEvents(SHAKE_AMP, SHAKE_NEED + 2));
  } else {
    pressHold(one(panel.container, k4("01.hold_draw"), "누를 i4.01.hold_draw"), HOLD_ADVANCE_MS);
  }
  const moved = await until(() => replaceSpy.mock.calls.length > before);
  expect(moved, "발급 응답을 받은 뒤 router.replace 가 불린다").toBe(true);
  const target = resultTargetOf(String(replaceSpy.mock.calls.at(-1)?.[0]));
  expect(target, "router.replace 로 간 결과 주소 꼴").not.toBeNull();
  cleanup();
  return target as ResultTarget;
}
