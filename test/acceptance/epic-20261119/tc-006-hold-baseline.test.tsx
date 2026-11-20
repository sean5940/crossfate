// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 꾹 눌러서 뽑기 인수 시험이다. TC-epic-20261119-006 을 다룬다(oracle: widget, baseline: green).
 * 센서가 없는 기기와 센서 권한을 거부한 기기에서 정해진 시간 동안 누르면 요청이 한 건이고 그 전에 떼면 요청이 없는지 본다.
 * 이 에픽이 바꾸지 않는 동작이라 쓰자마자 통과한다. 스텁의 패널 Key 는 앞 증분 값이라 새 Key 로는 찾지 않는다.
 * 요소는 보이는 문구와 `role` 로 찾는다. 문구는 UX 문구 표 값이고 앞 증분부터 같다.
 *
 * 관측 항목은 센서 문맥마다 `runSteps` 한 칸이고 앞 칸이 실패해도 뒤 칸이 돈다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { fireEvent, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HOLD_DURATION_MS } from "@/components/omikuji/gauge";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { DAY0, T0 } from "./support/constants";
import {
  PROD_ORIGIN,
  advance,
  advanceMs,
  fakeServer,
  flushMount,
  gaugeValue,
  installMotion,
  installNavigation,
  issueRequests,
  makeWorld,
  press,
  renderPanel,
  replaceSpy,
  resetWidgetWorld,
  resultTargetOf,
  runSteps,
  until,
  useFakeClock,
} from "./support/kit";

vi.mock("server-only", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
});

const HOLD_LABEL = /꾹 눌러서 뽑기/;
const SHAKE_LABEL = /흔들기 시작/;
const DENIED_NOTICE = /움직임 센서를 쓸 수 없어요/;

/** 센서 문맥 하나에서 누르기를 끝까지 해 본다. */
async function holdInContext(kind: "none" | "denied-ios"): Promise<void> {
  installMotion(kind);
  installNavigation();
  useFakeClock();
  const world = makeWorld("memory", T0);
  const server = fakeServer({ world });
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const screen = within(panel.container);

  const holdButton = (): Element => {
    const buttons = screen.queryAllByRole("button", { name: HOLD_LABEL });
    expect(buttons, `${kind}: 꾹 눌러서 뽑기 버튼 개수`).toHaveLength(1);
    return buttons[0] as Element;
  };
  const gauge = (): number => {
    const bars = screen.queryAllByRole("progressbar");
    expect(bars, `${kind}: 게이지 개수`).toHaveLength(1);
    return gaugeValue(bars[0] as Element, `${kind}: 게이지`);
  };

  if (kind === "denied-ios") {
    const starts = screen.queryAllByRole("button", { name: SHAKE_LABEL });
    expect(starts, `${kind}: 흔들기 시작 버튼 개수`).toHaveLength(1);
    await press(starts[0] as Element);
    expect(await until(() => screen.queryAllByText(DENIED_NOTICE).length > 0), `${kind}: 권한 거부 뒤 거부 안내가 보인다`).toBe(true);
  }

  // (가) 절반만 누르고 떼면 요청이 없고 게이지가 0 으로 돌아온다
  const early = holdButton();
  fireEvent.pointerDown(early);
  advance(Math.floor(HOLD_ADVANCE_MS / 2));
  const middle = gauge();
  expect(middle > 0 && middle < 100, `${kind} (가) 누르는 동안 게이지는 0 과 100 사이다 (지금 ${middle})`).toBe(true);
  fireEvent.pointerUp(early);
  // 뗀 뒤에도 시간이 흐르게 해 떼고도 계속 세는 구현을 잡는다.
  advance(HOLD_ADVANCE_MS);
  await flushMount();
  expect(issueRequests(server), `${kind} (가) 요청 수`).toHaveLength(0);
  expect(gauge(), `${kind} (가) 뗀 뒤 게이지`).toBe(0);

  // (나) 끝까지 누르면 요청이 한 건이고 게이지가 100 이다
  server.net = "hold";
  const full = holdButton();
  fireEvent.pointerDown(full);
  advance(HOLD_ADVANCE_MS);
  await until(() => issueRequests(server).length >= 1);
  expect(issueRequests(server), `${kind} (나) 요청 수`).toHaveLength(1);
  expect(gauge(), `${kind} (나) 게이지`).toBe(100);
  fireEvent.pointerUp(full);
  const request = issueRequests(server)[0];
  let keys: string[];
  try {
    keys = Object.keys(JSON.parse(request?.bodyText ?? "") as object);
  } catch {
    keys = ["<JSON 아님>"];
  }
  expect(keys, `${kind} (나) 요청 본문 JSON 의 키`).toEqual(["requestKey"]);

  // (다) 응답을 풀고 5초가 지나면 결과 주소로 한 번 이동한다
  server.release();
  await advanceMs(5000);
  expect(replaceSpy.mock.calls.length, `${kind} (다) 이동 횟수`).toBe(1);
  const target = resultTargetOf(String(replaceSpy.mock.calls[0]?.[0]));
  expect(target, `${kind} (다) 이동한 결과 주소 꼴`).not.toBeNull();
  expect(target?.day, `${kind} (다) 결과 주소의 날짜`).toBe(DAY0);
  expect(target?.n, `${kind} (다) 결과 주소의 회차`).toBe(1);
}

describe("TC-epic-20261119-006 꾹 눌러서 뽑기", () => {
  it("TC-epic-20261119-006 센서가 없는 기기에서 꾹 눌러서 뽑기는 앞 증분이 정한 시간 동안 누르면 요청 한 건이고 그 전에 떼면 요청이 없다", async () => {
    // 머리: 앞 증분 값
    expect(HOLD_DURATION_MS, "머리: HOLD_DURATION_MS").toBe(1500);
    expect(HOLD_ADVANCE_MS, "머리: HOLD_ADVANCE_MS").toBe(HOLD_DURATION_MS + 50);

    await runSteps(
      [
        ["(센서 없음)", () => holdInContext("none")],
        ["(권한 거부)", () => holdInContext("denied-ios")],
      ],
      () => resetWidgetWorld(),
    );
  });
});
