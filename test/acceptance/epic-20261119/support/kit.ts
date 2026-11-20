/**
 * 에픽 20261119 jsdom 시험이 함께 쓰는 도우미 묶음이다. jsdom 시험에서만 부른다.
 * 앞 증분(i5) 도우미를 다시 내보내고 이 에픽이 더하는 도우미만 여기 둔다.
 * 앞 증분의 옛 Key 상수(`k4`·`old01` 등)는 다시 내보내지 않는다. 이 에픽 시험은 레지스트리 Key 를 시험 파일 안 상수로 쓴다.
 *
 * 이 파일이 더하는 것:
 * - `one(root, key, label)`: Key 요소 하나를 낸다. 없거나 여럿이면 `TypeError` 가 아니라 단언 실패로 멈춘다.
 * - `shakeFeeder()`·`feedShake(total)`: 게이지에 쌓이는 값이 정확히 `total` 이 되는 흔들기 표본을 센서 이벤트로 보낸다.
 * - `issueRequests(server)`: 가짜 서버가 받은 뽑기 발급 요청이다.
 * - `recordFetch()`: `fetch` 호출의 주소(쿼리 포함)와 요청 머리를 모은다. 가짜 서버를 놓은 뒤에 놓는다.
 * - `gaugeValue(element)`: 진행 막대의 `aria-valuenow` 숫자다.
 */

import { expect } from "vitest";

import { replaceProperty, trackRestore } from "../../omikuji-draw/support/browser-doubles";
import { motion, sendMotion } from "../../omikuji-draw-i5/support/browser";
import type { FakeServer } from "../../omikuji-draw-i5/support/fake-server";
import { allByKey } from "../../omikuji-draw-i5/support/helpers";

import { SENSOR_MARKS, shakeAmps } from "./constants";

export {
  advance,
  flushMount,
  installIntersectionObserver,
  installMatchMedia,
  installMotion,
  installNavigation,
  motion,
  pressHold,
  pushSpy,
  replaceSpy,
  resetWidgetWorld,
  reveal,
  sendMotion,
  seedPrivateTexts,
  useFakeClock,
} from "../../omikuji-draw-i5/support/browser";
export { fakeServer, resetFakeServers, type FakeServer } from "../../omikuji-draw-i5/support/fake-server";
export { PROD_ORIGIN, TOKEN_A, GRADE_NAMES } from "../../omikuji-draw-i5/support/constants";
export { allByKey, expectOk, norm, pathOf, pd, runSteps, textOf } from "../../omikuji-draw-i5/support/helpers";
export { advanceMs, flush, pause, placeResultDoubles, press, renderPanel, renderResult, resultTargetOf, until } from "../../omikuji-draw-i5/support/ui";
export { makeWorld, seed, sid, type OmikujiTestWorld } from "../../omikuji-draw-i5/support/world";

/** `key` 요소 하나를 낸다. 없거나 여럿이면 단언 실패로 멈춘다. */
export function one(root: ParentNode, key: string, label: string): Element {
  const found = allByKey(root, key);
  expect(found, `${label} (${key}) 개수`).toHaveLength(1);
  return found[0] as Element;
}

/** 진행 막대 요소의 `aria-valuenow` 숫자다. 속성이 없으면 단언 실패로 멈춘다. */
export function gaugeValue(element: Element, label: string): number {
  const raw = element.getAttribute("aria-valuenow");
  expect(raw, `${label} 의 aria-valuenow`).not.toBeNull();
  return Number(raw);
}

/** 가짜 서버가 받은 뽑기 발급 요청이다. */
export function issueRequests(server: FakeServer): FakeServer["requests"] {
  return server.requests.filter((request) => request.method === "POST" && request.path === "/api/omikuji/draws");
}

/**
 * 흔들기 표본을 보내는 도구다. 한 패널에는 도구 하나를 쓴다.
 * 첫 호출은 표본 `total + 1` 개를 보낸다(첫 표본은 기준이라 쌓이지 않는다).
 * 이어 부르면 앞 표본에서 이어 번갈아 `total` 개를 보내 표본마다 1 씩 쌓인다.
 * 짝수 번째 표본의 x 는 0 이고 홀수 번째는 `noiseFloor + 1` 이다. y·z 와 회전 성분은 센서 표식 값이라 두 표본의 차이는 정확히 `noiseFloor + 1` 이다.
 */
export interface ShakeFeeder {
  feed(total: number): void;
}

export function shakeFeeder(noiseFloor = 3): ShakeFeeder {
  let lastX: number | null = null;
  const rotation = Number(SENSOR_MARKS[2]);
  return {
    feed(total) {
      const all = shakeAmps(total, noiseFloor);
      const samples = lastX === null ? all : lastX === 0 ? all.slice(1) : all.slice(0, total);
      const last = samples.at(-1);
      if (last !== undefined) lastX = last.x;
      sendMotion(samples.map((sample) => motion(sample.x, sample.y, sample.z, rotation)));
    },
  };
}

/** 새 패널에 표본을 한 번 보낸다. 게이지에 쌓이는 값이 정확히 `total` 이 된다. */
export function feedShake(total: number, noiseFloor = 3): void {
  shakeFeeder(noiseFloor).feed(total);
}

export interface FetchRecord {
  /** 쿼리를 포함한 요청 주소다. */
  url: string;
  /** 요청 머리를 `[이름, 값]` 쌍의 JSON 글로 접은 값이다. */
  headers: string;
}

/** `fetch` 호출을 모아 원래 `fetch` 로 넘긴다. 가짜 서버를 놓은 뒤에 놓고 걷기는 `resetWidgetWorld()` 가 한다. */
export function recordFetch(): { calls: FetchRecord[] } {
  const host = globalThis as unknown as { fetch: typeof fetch };
  const inner = host.fetch;
  const calls: FetchRecord[] = [];
  trackRestore(
    replaceProperty(host, "fetch", (...args: Parameters<typeof fetch>) => {
      const [input, init] = args;
      const isRequest = typeof Request !== "undefined" && input instanceof Request;
      const headers = new Headers(isRequest ? input.headers : undefined);
      new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
      calls.push({ url: isRequest ? input.url : String(input), headers: JSON.stringify([...headers]) });
      return inner(...args);
    }),
  );
  return { calls };
}
