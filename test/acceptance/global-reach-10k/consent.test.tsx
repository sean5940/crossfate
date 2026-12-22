// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 동의를 거절하면 새 이벤트 셋이 나가지 않고, 동의했을 때는 정한 값만 실리는지 본다. TC-global-reach-10k-018·019.
 *
 * 두 시험은 같은 절차(`walkThrough`)를 돈다. 유입 네 가지와 공유 화면 넷의 보기·누르기다.
 * 018 은 같은 절차를 동의한 판으로도 돌려, 거절한 판의 0건이 절차가 비어서 나온 값이 아님을 함께 본다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AnalyticsLoader } from "@/components/analytics/AnalyticsLoader";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { ENTRY_VIEW_SESSION_KEY, entryBeaconStep } from "@/lib/analytics/entry-source";
import { sanitizeEventParams } from "@/lib/analytics/events";
import { captureOutgoingShares } from "@/test-support/share-capture";

import { MEASUREMENT_ID, React, customParams, eventCalls, installIntersectionObserverStub, resetIntersectionObserverStub, type Ga4Probe } from "../epic-20261104/support/shared";
import { entryRow, newStorage, openDocument, type CountedStorage } from "./support/entry-scene";
import { SURFACES, drawScene, linkRow, moveTo, pressMethod } from "./support/share-scene";
import type { Method } from "./support/share-scene";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const NEW_EVENTS = ["entry_view", "share_view", "share_click"] as const;
const ALLOWED: Readonly<Record<string, readonly string[]>> = {
  entry: ["share", "search", "direct", "other"],
  lang: ["ko", "en"],
  page_type: ["home", "guide", "system", "compare", "type", "omikuji", "result"],
  surface: ["omikuji", "result", "match", "group"],
  method: ["kakao", "link", "system"],
};
/** 주소와 참조에 넣어 두는 글자다. 이벤트 값에 나오면 안 된다. */
const LEAKS = ["1990", "05-17", "example.org", "secret"] as const;
const SECRET_REFERRER = "https://example.org/post?id=secret";

const undo: (() => void)[] = [];

function closeAll(): void {
  cleanup();
  for (const step of undo.splice(0).reverse()) step();
  resetIntersectionObserverStub();
  resetAnalyticsForTest();
  for (const script of document.querySelectorAll("script")) script.remove();
}

afterEach(closeAll);

interface Walked {
  probe: Ga4Probe;
  storages: CountedStorage[];
  scripts: string[];
}

async function walkThrough(consent: "granted" | "denied"): Promise<Walked> {
  const capture = captureOutgoingShares(window);
  const probe = installGtagProbe({ consent, measurementId: MEASUREMENT_ID });
  undo.push(() => capture.restore(), () => probe.restore());
  render(React.createElement(AnalyticsLoader, { measurementId: MEASUREMENT_ID, siteOrigin: "https://crossfate.app", consent }));

  const storages: CountedStorage[] = [];
  const landings = [...["E01", "E03", "E07", "E09"].map(entryRow), { href: "https://crossfate.app/ko/result/abc-1990-05-17", referrer: SECRET_REFERRER }];
  for (const { href, referrer } of landings) {
    const session = newStorage();
    storages.push(session);
    for (const landing of [{ href, referrer }, { href: "https://crossfate.app/ko/guides", referrer: SECRET_REFERRER }]) {
      const page = await openDocument(landing, session.storage);
      await page.moveTo({ href: "https://crossfate.app/ko/type", referrer: landing.referrer });
      page.close();
    }
  }

  for (const surface of SURFACES) {
    const observer = installIntersectionObserverStub();
    const { box, unmount } = await drawScene(surface, "ko", { marked: true, tracked: true });
    for (const ratio of [0.6, 0, 0.6]) await moveTo(observer, box, ratio);
    for (const method of linkRow(surface).methods as Method[]) await pressMethod(box, method, surface);
    unmount();
    resetIntersectionObserverStub();
  }

  const session = newStorage();
  storages.push(session);
  const last = entryRow("E03");
  (await openDocument({ href: last.href, referrer: last.referrer }, session.storage)).close();

  return { probe, storages, scripts: [...document.querySelectorAll("script")].map((script) => script.src).filter((src) => src.includes("gtag")) };
}

const newEvents = (probe: Ga4Probe) => eventCalls(probe).filter((call) => (NEW_EVENTS as readonly string[]).includes(call.name));

describe("동의와 이벤트 값", () => {
  it("TC-global-reach-10k-018 동의를 거절하면 세 이벤트도 측정 스크립트도 세션 표시도 없다", async () => {
    const denied = await walkThrough("denied");
    expect.soft(newEvents(denied.probe), "거절한 판의 세 이벤트").toEqual([]);
    expect.soft(denied.scripts, "거절한 판의 gtag 스크립트").toEqual([]);
    for (const [index, session] of denied.storages.entries()) {
      expect.soft(session.read(ENTRY_VIEW_SESSION_KEY), `거절한 판 ${index + 1}번째 세션 표시`).toBeNull();
      expect.soft(session.calls, `거절한 판 ${index + 1}번째 세션 저장소를 부른 수`).toEqual({ get: 0, set: 0 });
    }
    expect.soft(entryBeaconStep({ consent: "denied", alreadySent: false, params: { entry: "search", lang: "ko", page_type: "home" } }), "거절한 판의 단계").toBe("drop");
    closeAll();

    const granted = await walkThrough("granted");
    expect.soft(granted.scripts.length, "동의한 판의 gtag 스크립트 수").toBeGreaterThan(0);
    for (const name of NEW_EVENTS) expect.soft(eventCalls(granted.probe).filter((call) => call.name === name).length, `동의한 판의 ${name} 수`).toBeGreaterThan(0);
  });

  it("TC-global-reach-10k-019 세 이벤트에는 정한 키와 값만 실리고 주소·참조·생년월일 글자가 없다", async () => {
    const { probe } = await walkThrough("granted");
    const calls = newEvents(probe);
    for (const name of NEW_EVENTS) expect.soft(calls.filter((call) => call.name === name).length, `${name} 수`).toBeGreaterThan(0);
    for (const call of calls) {
      const params = customParams(call);
      for (const [key, value] of Object.entries(params)) expect.soft(ALLOWED[key] ?? [], `${call.name} 의 ${key}`).toContain(value);
      for (const leak of LEAKS) expect.soft(JSON.stringify(params), `${call.name} 의 ${leak}`).not.toContain(leak);
    }

    // 목록 밖 값은 이벤트를 통째로 버려도, 그 칸만 떼도 된다. 어느 쪽이든 그 값이 나가지 않으면 맞다.
    const clean = sanitizeEventParams as unknown as (name: string, params: Record<string, string>) => Record<string, unknown> | null;
    for (const [name, params, bad] of [
      ["entry_view", { entry: "search", lang: "ko", page_type: "birth" }, "birth"],
      ["share_view", { surface: "newyear" }, "newyear"],
      ["share_click", { surface: "match", method: "copy" }, "copy"],
    ] as const) {
      expect.soft(Object.values(clean(name, params) ?? {}), `${name} 의 목록 밖 값 ${bad}`).not.toContain(bad);
    }
    const known = { entry: "search", lang: "ko", page_type: "home" };
    expect.soft(clean("entry_view", { ...known, referrer: SECRET_REFERRER }), "모르는 키 referrer 만 떼고 보낸다").toEqual(known);
  });
});
