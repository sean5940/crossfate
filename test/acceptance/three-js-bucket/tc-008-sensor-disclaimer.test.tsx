// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * three.js 판에서 흔들어 뽑아도 센서 값·세기·프레임 값이 요청·이벤트·저장소·속성에 없고 안내와 동의 선택지가 배포 전과 같은지 보는 인수 시험이다.
 * TC-three-js-bucket-008 을 다룬다(oracle: widget, AC-three-js-bucket-008). release.json 스모크가 이 TC 를 가리킨다.
 *
 * 동의를 고르지 않은 상태는 `installGtagProbe({ consent: null })` 다. 테스트 계획은 `'pending'` 으로 적었지만 대역의 「고르지 않음」 값이 `null` 이다.
 * 기준 파일은 같은 디렉터리의 `disclaimer-baseline.json` 이다. 기준 커밋 B 에서 한 번 뽑아 커밋했고 다시 뽑지 않는다(ADR-0057 2.7).
 * `dumpOmikujiDisclaimerBaseline()` 은 앞 증분 `svg-css-8-280ms/disclaimer-baseline.ts` 의 것을 그대로 부른다. B 에서 뽑을 때도 같은 함수를 썼다.
 * 움직임 켬은 test-support 에 `stubMatchMedia` 가 없어 앞 증분 도우미 `installMatchMedia` 로 놓는다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import { fakeBucketSceneModule, motionSample, seedRenderArm } from "@/test-support/omikuji";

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
  one,
  press,
  renderPanel,
  renderResult,
  replaceSpy,
  resetAnalyticsDoubles,
  resetAnalyticsForTest,
  resetWidgetWorld,
  resultTargetOf,
  sendMotion,
  softChecks,
} from "../epic-20261119/support/kit";
import { replaceProperty, trackRestore } from "../omikuji-draw/support/browser-doubles";
import { dumpOmikujiDisclaimerBaseline } from "../svg-css-8-280ms/disclaimer-baseline";
import { firstKey, openDrawWorld, unmountPanel } from "../svg-css-8-280ms/support/kit";

import baselineJson from "./disclaimer-baseline.json";
import { advanceToHandover, enter3dContext, resetSceneMocks, step } from "./support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));
vi.mock("@/components/omikuji/bucket-3d/load", async () => (await import("./support/scene-mocks")).loadModule);
vi.mock("@/components/omikuji/webgl-support", async () => (await import("./support/scene-mocks")).webglModule);

vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

/** Key(테스트 안 독립 상수, keys.md). */
const SLOT = "ux.three_js_bucket.01.bucket_slot";
const CANVAS = "ux.three_js_bucket.01.bucket_3d";
const SHAKE_START = "ux.epic_20261119_i2.01.shake_start";
/** 값 표(테스트 안 독립 상수). */
const LOAD_TIMEOUT = 4000;
const HANDOVER = 200;
const FRAME = 16;
const SETTLE = 5000;
/** 미끼 표본과 금지 글(테스트 안 독립 상수). */
const BAIT = [
  { x: 7.123456, y: -3.654321, z: 1.111337 },
  { x: -7.123456, y: 3.654321, z: -1.111337 },
];
const FORBID = ["7.123456", "3.654321", "1.111337", "acceleration", "rotationRate", "strength", "tilt", "fps", "frame", "device_model", "deviceModel"];
const FORBID_STORED = ["7.123456", "3.654321", "1.111337", "strength", "tilt", "fps"];
/** 동의 선택을 적는 쿠키·저장 키 글자다. */
const CONSENT_MARK = /consent/i;

interface Screen {
  disclaimer: string;
  consentChoices: readonly string[];
}
interface Baseline {
  sourceCommit: string;
  drawScreen: Screen;
  resultScreen: Screen;
}

let probe: ReturnType<typeof installGtagProbe> | null = null;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
  freshDocument();
  clearAllCookies();
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.innerWidth = 375;
  window.dispatchEvent(new Event("resize"));
  resetSceneMocks();
});

afterEach(() => {
  probe?.restore();
  probe = null;
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  resetSceneMocks();
  freshDocument();
  clearAllCookies();
  window.localStorage.clear();
  window.sessionStorage.clear();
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

function storageValues(storage: Storage): string[] {
  return Array.from({ length: storage.length }, (_, i) => storage.getItem(storage.key(i) ?? "") ?? "");
}

function found(text: string, needles: readonly string[]): string[] {
  const lower = text.toLowerCase();
  return needles.filter((needle) => lower.includes(needle.toLowerCase()));
}

function fold(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** 지금 SLOT·CANVAS 의 속성 이름과 값을 모은다. */
function collectAttrs(into: { slotNames: Set<string>; canvasNames: Set<string>; values: string[] }): void {
  const slot = firstKey(document, SLOT);
  const canvas = firstKey(document, CANVAS);
  for (const attr of Array.from(slot?.attributes ?? [])) {
    into.slotNames.add(attr.name);
    into.values.push(attr.value);
  }
  for (const attr of Array.from(canvas?.attributes ?? [])) {
    into.canvasNames.add(attr.name);
    into.values.push(attr.value);
  }
}

describe("TC-three-js-bucket-008 센서 값과 안내·동의 보존", () => {
  it("TC-three-js-bucket-008 분석 쿠키를 아직 고르지 않은 새 브라우저로 폭 375 에서 three.js 판에 배정된 뽑기 화면을 열고 센서 미끼로 흔들어 한 번 뽑으면 모든 요청과 속성에 센서 값·세기·프레임 값이 없고 뽑기·결과 화면의 안내와 동의 선택지가 배포 전과 같다", async () => {
    // 머리: 기준 파일 꼴
    const base = baselineJson as Baseline;
    expect(base.sourceCommit, "머리: sourceCommit 은 40자 소문자 hex").toMatch(/^[0-9a-f]{40}$/);
    for (const [label, screen] of [["뽑기", base.drawScreen], ["결과", base.resultScreen]] as const) {
      expect(screen.disclaimer.length, `머리: ${label} 화면 안내 글`).toBeGreaterThan(0);
      expect(screen.consentChoices, `머리: ${label} 화면 선택지 수`).toHaveLength(2);
      expect(screen.consentChoices, `머리: ${label} 화면 '허용 안 함'`).toContain("허용 안 함");
      expect(screen.consentChoices.some((c) => c !== "허용 안 함" && c.includes("허용")), `머리: ${label} 화면 '허용' 을 품는 선택지`).toBe(true);
    }
    expect(window.innerWidth, "머리: 폭 375").toBe(375);

    const { world, server } = openDrawWorld("available-android");
    resetAnalyticsForTest();
    probe = installGtagProbe({ consent: null, measurementId: "G-TEST0000" });
    const fake = fakeBucketSceneModule({ fps: 60 });
    enter3dContext(fake, (arm) => seedRenderArm(arm));
    const sent = recordOutbound();
    const attrs = { slotNames: new Set<string>(), canvasNames: new Set<string>(), values: [] as string[] };

    // (가)
    const panel = await renderPanel({ remaining: 3 });
    await flushMount();
    const renderOf = (): string | null => firstKey(document, SLOT)?.getAttribute("data-render") ?? null;
    await advanceToHandover(renderOf, { frame: FRAME, limitMs: LOAD_TIMEOUT - FRAME, handoverMs: HANDOVER });
    const handedOver = renderOf();

    // (나)
    collectAttrs(attrs);
    await press(one(panel.container, SHAKE_START, "흔들기 시작 버튼"));
    sendMotion(BAIT.map((sample) => motionSample(sample)));
    collectAttrs(attrs);
    feedShake(2 * SHAKE_TARGET_BASE);
    const fed = shakeAmps(2 * SHAKE_TARGET_BASE);
    const fedDecimals = [...new Set([...fed.flatMap((s) => [s.x, s.y, s.z]), Number(SENSOR_MARKS[2])].filter((n) => !Number.isInteger(n)).map((n) => String(Math.abs(n))))];
    await flush(2);
    collectAttrs(attrs);
    const liveTilts = (fake.scenes[0]?.calls ?? []).filter((call) => call.name === "setLiveTilt").length;

    // (다)
    for (let t = 0; t < SETTLE && replaceSpy.mock.calls.length === 0; t += FRAME) {
      await step(FRAME);
      collectAttrs(attrs);
    }
    await advanceMs(SETTLE);
    const target = replaceSpy.mock.calls.length === 1 ? resultTargetOf(String(replaceSpy.mock.calls[0]?.[0])) : null;
    unmountPanel();
    if (target !== null) {
      await renderResult(world, server.token(), target);
      await flushMount();
      await advanceMs(SETTLE);
    }

    // (라)
    const dataLayer = (window as unknown as { dataLayer?: unknown }).dataLayer ?? null;
    const outboundText = JSON.stringify({ sent, calls: ga4Calls(probe), dataLayer });
    const storedText = JSON.stringify({ session: storageValues(window.sessionStorage), local: storageValues(window.localStorage), cookie: document.cookie });
    const consentCookie = CONSENT_MARK.test(document.cookie);
    const consentKeys = Array.from({ length: window.localStorage.length }, (_, i) => window.localStorage.key(i) ?? "").filter((key) => CONSENT_MARK.test(key));

    // (마)
    const scenesBeforeDump = fake.scenes.length;
    unmountPanel();
    resetWidgetWorld();
    freshDocument();
    enter3dContext(fake, (arm) => seedRenderArm(arm));
    const now = await dumpOmikujiDisclaimerBaseline();
    const scenesAfterDump = fake.scenes.length;

    const soft = softChecks();
    soft.check("(1)", () => {
      expect(handedOver, "(1) (가) 뒤 data-render").toBe("webgl");
      expect(liveTilts, "(1) (나) 동안 setLiveTilt 호출 수").toBeGreaterThanOrEqual(1);
    });
    soft.check("(2)", () => {
      expect(found(outboundText, FORBID), "(2) 요청·이벤트 글에 나온 금지 글").toEqual([]);
      expect(found(outboundText, fedDecimals), "(2) 요청·이벤트 글에 나온 흔들기 표본 소수 값").toEqual([]);
    });
    soft.check("(3)", () => {
      expect(found(storedText, FORBID_STORED), "(3) 저장소·쿠키에 나온 금지 글").toEqual([]);
    });
    soft.check("(4)", () => {
      const slotData = [...attrs.slotNames].filter((name) => name.startsWith("data-")).sort();
      const canvasData = [...attrs.canvasNames].filter((name) => name.startsWith("data-")).sort();
      expect(slotData, "(4) SLOT 의 data- 속성 이름").toEqual(["data-render", "data-ux-key"]);
      expect(canvasData, "(4) CANVAS 의 data- 속성 이름").toEqual(["data-pulled", "data-stage", "data-ux-key"]);
      expect(found(attrs.values.join("\n"), FORBID_STORED), "(4) SLOT·CANVAS 속성 값에 나온 금지 글").toEqual([]);
    });
    soft.check("(5) 장면", () => {
      expect(scenesBeforeDump, "(5) 뽑은 화면에서 만든 장면 수").toBeGreaterThanOrEqual(1);
      expect(scenesAfterDump, "(5) 덤프 뒤 장면 수").toBeGreaterThanOrEqual(scenesBeforeDump);
    });
    soft.check("(5) 안내", () => {
      expect({ disclaimer: fold(now.drawScreen.disclaimer), consentChoices: now.drawScreen.consentChoices }, "(5) 뽑기 화면 안내 글·선택지").toEqual({
        disclaimer: fold(base.drawScreen.disclaimer),
        consentChoices: base.drawScreen.consentChoices,
      });
      expect({ disclaimer: fold(now.resultScreen.disclaimer), consentChoices: now.resultScreen.consentChoices }, "(5) 결과 화면 안내 글·선택지").toEqual({
        disclaimer: fold(base.resultScreen.disclaimer),
        consentChoices: base.resultScreen.consentChoices,
      });
    });
    soft.check("(6)", () => {
      expect(consentCookie, "(6) 쿠키에 동의 선택 기록이 없다").toBe(false);
      expect(consentKeys, "(6) localStorage 에 동의 선택 기록이 없다").toEqual([]);
    });
    soft.done();
  });
});
