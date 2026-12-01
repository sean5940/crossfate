// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 소진 응답 인수 시험이다. TC-epic-20261119-i3-006 을 다룬다(oracle: widget).
 * 남은 뽑기 3번인 화면에서 다른 탭이 이미 세 번을 채웠을 때 뽑기를 확정하면 소진 응답(409)이 온다.
 * 그때 남은 횟수가 0번으로 바뀌고 소진 상태 화면이 되며, 소리·진동·이동·이벤트·발급 표시는 없고 포커스가 마지막 결과 링크로 가는지 본다.
 * 서버 오류(500)에서는 남은 횟수가 3 그대로이고 실패 안내만 뜨는지도 본다(0번으로 바뀌는 것은 소진 응답뿐이다).
 *
 * 다른 탭이 채운 상황은 세계에 같은 날 뽑기 셋을 미리 넣고 가짜 서버 쿠키 단지에 같은 토큰을 두어 만든다.
 * 그러면 가짜 서버가 실제 처리기의 409 본문을 돌려준다. 서버 오류는 `scriptedFetch` 가 첫 발급 요청에만 낸다.
 * 소리는 `stubAudio()` 위에 `play` 를 감싸 들리는 재생만 센다(`audio.plays`). 진동은 `stubVibrate()` 의 `calls` 다. 둘 다 첫 발급 요청이 나간 순간(`t0`)부터 센다.
 * 시각 기준 `t0` 는 가짜 서버로 가는 첫 발급 요청이 나간 순간의 `Date.now()` 다(`captureT0`).
 * 시간표 상수는 시험 안에서 따로 정하고 구현 상수를 import 하지 않는다. 저장소는 `db: 'memory'` 만 쓴다.
 * 경우마다 새 세계·새 패널에서 시작하고 관측 항목 하나가 틀려도 뒤 항목을 이어서 본다(`softChecks`).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { DAY0, T0 } from "../epic-20261119/support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  advanceTo,
  allByKey,
  captureT0,
  fakeServer,
  flush,
  flushMount,
  holdUntilIssued,
  installGa4,
  installMotion,
  makeWorld,
  one,
  press,
  renderPanel,
  replaceSpy,
  runSteps,
  scriptedFetch,
  seed,
  softChecks,
  textOf,
  useFakeClock,
  type FakeServer,
  type SoftChecks,
} from "../epic-20261119/support/kit";
import { checkEffectDoubles, freshMarked, installEffects, markAtIssue, peekRemaining, remainingOf, resetEffects, sinceT0, type Effects } from "./support/panel";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  window.sessionStorage.clear();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetEffects();
});

/** 레지스트리 값(ux/keys.md 2절)을 글자째 둔다. */
const E_REMAINING = "ux.epic_20261119_i2.01.remaining";
const E_SOLD = "ux.epic_20261119_i2.01.sold_out_message";
const E_LAST = "ux.epic_20261119_i2.01.last_result_link";
const E_BUCKET = "ux.epic_20261119_i2.01.bucket";
const E_STICK = "ux.epic_20261119_i2.01.pulled_stick";
const E_FAIL = "ux.epic_20261119_i2.01.fail_message";
const E_SOUND = "ux.epic_20261119_i2.01.sound_toggle";
const E_GAUGE = "ux.epic_20261119_i2.01.gauge";
const E_SHAKE = "ux.epic_20261119_i2.01.shake_start";
const E_HOLD = "ux.epic_20261119_i2.01.hold_draw";

/** 문구 상수(화면 명세 UX-01 3절)다. 글자째 둔다. */
const SOLD_COPY = "오늘 뽑기 세 번을 모두 썼어요. 다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요.";
const LAST_COPY = "오늘 마지막 결과 다시 보기";

/** 응답이 온 뒤 시계를 넉넉히 앞당기는 안전 여유다(독립 값). */
const SETTLE = 5000;

/** 소진 응답 본문의 `lastResultPath` 다(구현 문서 N절 확인 값: 접두 없는 `/omikuji/result/<날짜>/3`). */
const LAST_PATH = "/omikuji/result/2026-12-01/3";

/** 소진 화면에서 사라져야 하는 컨트롤 넷이다. */
const GONE_CONTROLS: ReadonlyArray<readonly [string, string]> = [
  [E_SOUND, "소리 켜기 토글"],
  [E_GAUGE, "게이지"],
  [E_SHAKE, "흔들기 시작 버튼"],
  [E_HOLD, "꾹 눌러서 뽑기 버튼"],
];

interface Run {
  root: HTMLElement;
  server: FakeServer;
  fx: Effects;
  ga4: ReturnType<typeof installGa4>;
  t0: number;
  /** 확정 전 남은 횟수 숫자다. */
  before: number;
}

/**
 * 새 패널(`remaining={3}`)에서 소리 켜기를 켜고 꾹 눌러서 뽑기를 확정해 첫 발급 요청이 나가게 한 뒤 응답을 푼다.
 * `spent` 면 같은 날 뽑기 셋이 이미 있고 쿠키 단지에 같은 토큰이 있다. `serverError` 면 첫 발급 요청에 500 을 낸다.
 * 응답이 온 뒤 시계를 `t0 + SETTLE` 까지 앞당겨 돌려준다.
 */
async function startRun(setup: { spent: boolean; serverError?: boolean }): Promise<Run> {
  installMotion("none");
  const ga4 = installGa4();
  useFakeClock();
  const fx = installEffects();
  const world = makeWorld("memory", T0);
  if (setup.spent) {
    for (const drawIndex of [1, 2, 3] as const) await seed(world, { grade: "sohyung", token: TOKEN_A, drawIndex });
  }
  const server = fakeServer(setup.spent ? { world, token: TOKEN_A } : { world });
  if (setup.serverError === true) scriptedFetch(["server_error"]);
  const clock = captureT0();
  markAtIssue(fx);
  const panel = await renderPanel({ remaining: 3, lastResultPath: null });
  await flushMount();
  const root = panel.container;

  await press(one(root, E_SOUND, "소리 켜기 토글"));
  expect(one(root, E_SOUND, "소리 켜기 토글").getAttribute("aria-pressed"), "소리 켜기를 누른 뒤 aria-pressed").toBe("true");
  const before = remainingOf(root);

  await holdUntilIssued(one(root, E_HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_ADVANCE_MS - 200);
  await flush();
  const t0 = clock.t0();
  await advanceTo(t0 + SETTLE);
  return { root, server, fx, ga4, t0, before };
}

/** 소진 상태 화면의 공통 모습이다: 남은 횟수 0, 소진 안내 하나, 마지막 결과 링크 하나, 컨트롤 넷 없음. `lastHref` 는 링크 주소가 끝나야 하는 글이다. */
function expectSoldOutScreen(root: HTMLElement, soft: SoftChecks, label: string, lastHref: string): void {
  soft.check(`${label} 남은 횟수`, () => {
    expect(remainingOf(root), `${label} 남은 횟수 숫자`).toBe(0);
  });
  soft.check(`${label} 소진 안내`, () => {
    const sold = one(root, E_SOLD, `${label} 소진 안내`);
    expect(sold.getAttribute("role"), `${label} 소진 안내의 role`).toBe("status");
    expect(textOf(sold), `${label} 소진 안내 글`).toBe(SOLD_COPY);
  });
  soft.check(`${label} 마지막 결과 링크`, () => {
    const last = one(root, E_LAST, `${label} 마지막 결과 링크`);
    expect(last.tagName, `${label} 마지막 결과 링크의 요소`).toBe("A");
    expect(textOf(last), `${label} 마지막 결과 링크 글`).toBe(LAST_COPY);
    expect(last.getAttribute("href") ?? "", `${label} 마지막 결과 링크 주소`).toMatch(new RegExp(`${lastHref}$`));
  });
  soft.check(`${label} 사라진 컨트롤`, () => {
    for (const [key, name] of GONE_CONTROLS) expect(allByKey(root, key), `${label} ${name}(${key}) 개수`).toHaveLength(0);
  });
}

describe("TC-epic-20261119-i3-006 소진 응답", () => {
  it("TC-epic-20261119-i3-006 남은 뽑기 3번인 화면에서 뽑기를 확정했는데 소진 응답이 오면 남은 횟수가 0번으로 바뀌고 소진 상태 화면이 되며 효과·이동·이벤트·발급 표시가 없다", async () => {
    // 머리: 이 TC 가 쓰는 독립 상수와 대역의 성질
    expect(SETTLE, "머리: SETTLE").toBe(5000);
    expect(Number.isInteger(HOLD_ADVANCE_MS) && HOLD_ADVANCE_MS > 0, "머리: HOLD_ADVANCE_MS 는 양의 정수").toBe(true);
    expect(SOLD_COPY.length > 0 && LAST_COPY.length > 0, "머리: 문구 상수가 비어 있지 않다").toBe(true);
    expect(LAST_PATH, "머리: 마지막 결과 주소 꼴").toMatch(/^\/omikuji\/result\/\d{4}-\d{2}-\d{2}\/3$/);
    await checkEffectDoubles();

    await runSteps(
      [
        [
          "(가) 다른 탭이 세 번을 채운 뒤 확정한 뽑기가 소진 응답을 받는다",
          async () => {
            const soft = softChecks();
            const run = await startRun({ spent: true });
            soft.check("(가) 확정 전 남은 횟수", () => {
              expect(run.before, "(가) 확정 전 남은 횟수 숫자").toBe(3);
            });
            expectSoldOutScreen(run.root, soft, "(가)", LAST_PATH);
            soft.check("(가) 효과·이동·이벤트·발급 표시 없음", () => {
              const now = sinceT0(run.fx);
              const where = `(t0 부터 callLog: [${now.callLog.join(", ")}], 모든 재생: [${run.fx.plays.join(", ")}])`;
              expect(now.sounds, `(가) ${where} t0 부터 들리는 재생 수(audio.plays)`).toBe(0);
              expect(now.vibrations, `(가) ${where} t0 부터 vibrate.calls.length`).toBe(0);
              expect(replaceSpy.mock.calls.length, `(가) ${where} replaceSpy 호출 수`).toBe(0);
              expect(run.ga4.eventsNamed("omikuji_draw"), "(가) GA4 omikuji_draw 기록").toHaveLength(0);
              // three-js-bucket: omikuji_render 는 뽑기 화면 열 때마다 나간다(ADR-0057 2.3). 테스트 계획 N절 권고 (a)
              expect(run.ga4.events().filter((e) => e.name !== "omikuji_render"), "(가) GA4 모든 이벤트 기록").toHaveLength(0);
              expect(freshMarked(), "(가) 발급 표시").toBe(false);
              expect(run.server.requests, "(가) 보낸 요청 수").toHaveLength(1);
            });
            soft.check("(가) 통·막대·실패 안내", () => {
              expect(one(run.root, E_BUCKET, "(가) 통").getAttribute("data-stage"), "(가) 통의 data-stage").toBe("idle");
              expect(allByKey(run.root, E_STICK), "(가) 올라온 막대 요소 수").toHaveLength(0);
              expect(allByKey(run.root, E_FAIL), "(가) 실패 안내 수").toHaveLength(0);
              expect(run.root.querySelectorAll('[role="alert"]'), "(가) role=alert 요소 수").toHaveLength(0);
            });
            soft.check("(가) 포커스", () => {
              const last = allByKey(run.root, E_LAST)[0];
              expect(last, "(가) 마지막 결과 링크 요소").toBeDefined();
              expect(document.activeElement === last, `(가) document.activeElement 가 마지막 결과 링크다(지금 ${describe_(document.activeElement)})`).toBe(true);
            });
            soft.done();
          },
        ],
        [
          "(나) 처음부터 소진 상태로 연 화면",
          async () => {
            const soft = softChecks();
            installMotion("none");
            useFakeClock();
            const panel = await renderPanel({ remaining: 0, lastResultPath: LAST_PATH });
            await flushMount();
            expectSoldOutScreen(panel.container, soft, "(나)", LAST_PATH);
            soft.check("(나) 포커스를 옮기지 않는다", () => {
              const last = allByKey(panel.container, E_LAST)[0];
              expect(last, "(나) 마지막 결과 링크 요소").toBeDefined();
              expect(document.activeElement === last, `(나) document.activeElement 가 마지막 결과 링크가 아니다(지금 ${describe_(document.activeElement)})`).toBe(false);
            });
            soft.done();
          },
        ],
        [
          "(다) 서버 오류 500 이면 남은 횟수가 그대로다",
          async () => {
            const soft = softChecks();
            const run = await startRun({ spent: false, serverError: true });
            soft.check("(다) 남은 횟수", () => {
              expect(remainingOf(run.root), "(다) 남은 횟수 숫자").toBe(3);
              expect(peekRemaining(), "(다) 남은 횟수 줄 글").toBe(3);
            });
            soft.check("(다) 실패 안내", () => {
              expect(allByKey(run.root, E_FAIL), "(다) 실패 안내 수").toHaveLength(1);
              expect(allByKey(run.root, E_SOLD), "(다) 소진 안내 수").toHaveLength(0);
            });
            soft.done();
          },
        ],
      ],
      () => resetEffects(),
    );
  });
});

/** 실패 메시지에 싣는 요소 설명이다. */
function describe_(el: Element | null): string {
  if (el === null) return "없음";
  const key = el.getAttribute("data-ux-key");
  return key === null ? el.tagName : `${el.tagName}[${key}]`;
}
