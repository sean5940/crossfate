// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 센서 값이 요청·이벤트·저장소에 새지 않는지 보는 인수 시험이다. TC-svg-css-8-280ms-007 을 다룬다(oracle: widget, observes: EVT-svg-css-8-280ms-01).
 * 분석 쿠키에 동의하고(`installGtagProbe` granted) 흔들어 한 번 뽑는 동안 나간 `fetch`·`sendBeacon`·gtag 호출을 글 하나로 모아 금지 글을 찾는다.
 * 저장소·쿠키·문서의 `data-*` 값도 따로 모아 본다. `omikuji_draw` 는 한 번이고 grade·draw_index·input 이 있으며 input 이 shake 여야 한다.
 *
 * 「실은 값」 해석: 공통 전송(`apps/web/lib/analytics/client.ts:46-60` 의 `send()`)은 모든 이벤트에 `page_location`·`page_referrer`·`page_title` 을 덧붙인다(ADR-0024).
 * 테스트 계획 글자 그대로 gtag 제어 키 셋만 빼면 (3) 이 어떤 구현에서도 실패한다. 그래서 이 저장소 인수 시험 관례(`GA4_BASE_PARAMS`)대로
 * 제어 키 셋(`transport_type`·`event_callback`·`event_timeout`)과 공통 문맥 키 셋을 뺀 나머지를 실은 값으로 읽는다(`context/TASK-0d.md` 5절).
 * 금지 글 대조 (1) 은 이 해석과 상관없이 호출 전체 글로 한다.
 * `visit` 은 ADR-0056 2.6 이 걷지 않기로 해서 허용 표에 둔다(테스트 계획 비고).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import { motionSample } from "@/test-support/omikuji";
import { replaceProperty, trackRestore } from "../omikuji-draw/support/browser-doubles";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { SENSOR_MARKS, shakeAmps } from "../epic-20261119/support/constants";
import {
  PROD_ORIGIN,
  advanceMs,
  clearAllCookies,
  feedShake,
  flush,
  flushMount,
  freshDocument,
  ga4Calls,
  installGtagProbe,
  issueRequests,
  one,
  press,
  renderPanel,
  renderResult,
  resetAnalyticsDoubles,
  resetAnalyticsForTest,
  resetWidgetWorld,
  sendMotion,
  softChecks,
} from "../epic-20261119/support/kit";

import { SETTLE, SHAKE_START, openDrawWorld, routeOnce, unmountPanel } from "./support/kit";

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

/** 미끼 표본(테스트 안 독립 상수). */
const BAIT = [
  { x: 7.123456, y: -3.654321, z: 1.111337 },
  { x: -7.123456, y: 3.654321, z: -1.111337 },
];
/** 금지 글(테스트 안 독립 상수). */
const FORBID = ["7.123456", "3.654321", "1.111337", "acceleration", "accelerationIncludingGravity", "rotationRate", "shake_strength", "strength", "tilt", "rotate("];
/** 저장소·쿠키·data-* 에서 찾는 금지 글이다(숫자 셋과 strength·tilt). */
const FORBID_STORED = ["7.123456", "3.654321", "1.111337", "strength", "tilt"];
/** 허용 표(analytics-spec 1절을 옮긴 독립 상수). */
const DRAW_REQUIRED = ["grade", "draw_index", "input"];
const DRAW_ALLOWED = ["grade", "draw_index", "input", "visit", "render"];
/** gtag 제어 키와 공통 전송이 덧붙이는 문맥 키다. 실은 값에서 뺀다. */
const CONTROL_KEYS = ["transport_type", "event_callback", "event_timeout"];
const CONTEXT_KEYS = ["page_location", "page_referrer", "page_title"];
/** 앞 증분 요청 본문 키(ADR-0035 2.4). */
const REQUEST_KEYS = ["requestKey"];

let probe: ReturnType<typeof installGtagProbe> | null = null;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
  window.sessionStorage.clear();
});

afterEach(() => {
  probe?.restore();
  probe = null;
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

interface Sent {
  url: string;
  body: string;
}

function bodyText(body: unknown): string {
  if (body === undefined || body === null) return "";
  if (typeof body === "string") return body;
  if (body instanceof URLSearchParams) return body.toString();
  try {
    return JSON.stringify(body);
  } catch {
    return String(body);
  }
}

/** `fetch` 와 `navigator.sendBeacon` 의 주소·본문을 모은다. 가짜 서버를 놓은 뒤에 놓는다. 걷기는 `resetWidgetWorld()` 가 한다. */
function recordOutbound(): Sent[] {
  const sent: Sent[] = [];
  const host = globalThis as unknown as { fetch: typeof fetch };
  const inner = host.fetch;
  trackRestore(
    replaceProperty(host, "fetch", (...args: Parameters<typeof fetch>) => {
      const [input, init] = args;
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      sent.push({ url, body: bodyText(init?.body) });
      return inner(...args);
    }),
  );
  trackRestore(
    replaceProperty(navigator, "sendBeacon", (url: string, data?: unknown) => {
      sent.push({ url: String(url), body: bodyText(data) });
      return true;
    }),
  );
  return sent;
}

/** 문서 안 모든 요소의 `data-*` 값이다. */
function dataValues(): string[] {
  const values: string[] = [];
  for (const el of document.querySelectorAll("*")) {
    for (const attr of Array.from(el.attributes)) if (attr.name.startsWith("data-")) values.push(attr.value);
  }
  return values;
}

function storageValues(storage: Storage): string[] {
  return Array.from({ length: storage.length }, (_, i) => storage.getItem(storage.key(i) ?? "") ?? "");
}

function found(text: string, needles: readonly string[]): string[] {
  const lower = text.toLowerCase();
  return needles.filter((needle) => lower.includes(needle.toLowerCase()));
}

describe("TC-svg-css-8-280ms-007 센서 값이 요청·이벤트에 없다", () => {
  it("TC-svg-css-8-280ms-007 분석 쿠키에 동의하고 흔들어 한 번 뽑는 동안 나간 모든 요청과 이벤트에 센서 값·세기·각도가 없고 omikuji_draw 는 한 번이며 grade·draw_index·input 이 있고 input 은 shake 다", async () => {
    // 머리: 독립 상수끼리
    expect(DRAW_ALLOWED.filter((key) => !DRAW_REQUIRED.includes(key)), "머리: 허용 표가 필수 키에 visit·render 만 더한다").toEqual(["visit", "render"]);
    expect(Number.isInteger(SHAKE_TARGET_BASE) && SHAKE_TARGET_BASE >= 1, "머리: SHAKE_TARGET_BASE 는 1 이상의 정수").toBe(true);

    const { world, server } = openDrawWorld("available-android");
    resetAnalyticsForTest();
    probe = installGtagProbe({ consent: "granted", measurementId: "G-TEST0000" });
    const sent = recordOutbound();
    const panel = await renderPanel({ remaining: 3 });
    await flushMount();

    // (가)
    await press(one(panel.container, SHAKE_START, "흔들기 시작 버튼"));
    sendMotion(BAIT.map((sample) => motionSample(sample)));
    // 흔드는 동안의 패널 data-* 도 모은다. 패널을 내린 뒤에는 산통 요소가 문서에 없다.
    const panelData = dataValues();
    feedShake(2 * SHAKE_TARGET_BASE);
    const fed = shakeAmps(2 * SHAKE_TARGET_BASE);
    const fedDecimals = [...new Set([...fed.flatMap((s) => [s.x, s.y, s.z]), Number(SENSOR_MARKS[2])].filter((n) => !Number.isInteger(n)).map((n) => String(Math.abs(n))))];
    await flush(2);
    await advanceMs(SETTLE);
    panelData.push(...dataValues());
    const route = routeOnce("(가)");
    unmountPanel();

    // (나)
    await renderResult(world, server.token(), route);
    await flushMount();
    await advanceMs(SETTLE);

    // (다)
    const calls = ga4Calls(probe);
    const outboundText = JSON.stringify({ sent, calls });
    const storedText = JSON.stringify({
      session: storageValues(window.sessionStorage),
      local: storageValues(window.localStorage),
      cookie: document.cookie,
      data: [...panelData, ...dataValues()],
    });

    const soft = softChecks();
    soft.check("(1)", () => {
      expect(found(outboundText, FORBID), "(1) 요청·이벤트 글에 나온 금지 글").toEqual([]);
      expect(found(outboundText, fedDecimals), "(1) 요청·이벤트 글에 나온 흔들기 표본 소수 값").toEqual([]);
    });
    soft.check("(2)", () => {
      expect(found(storedText, FORBID_STORED), "(2) 저장소·쿠키·data-* 에 나온 금지 글").toEqual([]);
    });
    soft.check("(3)", () => {
      const draws = calls.filter((call) => call.command === "event" && call.name === "omikuji_draw");
      expect(draws, "(3) omikuji_draw 수").toHaveLength(1);
      const params = draws[0]?.params ?? {};
      const carried = Object.keys(params).filter((key) => !CONTROL_KEYS.includes(key) && !CONTEXT_KEYS.includes(key));
      for (const key of DRAW_REQUIRED) expect(carried, `(3) 실은 값의 필수 키 ${key}`).toContain(key);
      expect(carried.filter((key) => !DRAW_ALLOWED.includes(key)), "(3) 허용 표 밖의 실은 키").toEqual([]);
      expect(params.input, "(3) input").toBe("shake");
    });
    soft.check("(4)", () => {
      const issued = issueRequests(server);
      expect(issued, "(4) 뽑기 요청 수").toHaveLength(1);
      const body = JSON.parse(issued[0]?.bodyText ?? "{}") as Record<string, unknown>;
      expect(Object.keys(body).sort(), "(4) 뽑기 요청 본문 키").toEqual(REQUEST_KEYS);
    });
    soft.done();
  });
});
