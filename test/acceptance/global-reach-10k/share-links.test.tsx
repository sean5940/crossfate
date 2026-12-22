// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 공유 화면 넷의 나가는 주소에 표지가 하나씩 붙고 그 밖의 글자는 그대로인지 본다. TC-global-reach-10k-012.
 *
 * 견주는 두 판은 (가) `surface` 를 넘긴 판과 (나) 넘기지 않은 판이다. (나) 는 바꾸기 전 동작이다.
 * 카카오 주소는 (가) 에서 utm 을 붙이지 않기로 했으므로(ADR-0076 2.4) utm 을 뗀 (나) 주소와 견준다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { stripShareMarker } from "@/lib/share/share-marker";
import { captureOutgoingShares } from "@/test-support/share-capture";

import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../epic-20261104/support/shared";
import { DATE_PIECES, SURFACES, drawScene, linkRow, pressMethod, visibleUrl } from "./support/share-scene";
import { markersOf, withoutMarker, withoutUtm } from "./support/share-url";
import type { Method, SceneLang, Surface } from "./support/share-scene";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

afterEach(() => {
  cleanup();
  resetIntersectionObserverStub();
  resetAnalyticsForTest();
});

interface Pressed {
  urls: Map<Method, string[]>;
  visible: string | null;
}

async function pressAll(surface: Surface, lang: SceneLang, marked: boolean): Promise<Pressed> {
  const capture = captureOutgoingShares(window);
  installIntersectionObserverStub();
  try {
    const scene = await drawScene(surface, lang, { marked });
    const visible = visibleUrl(scene.box, surface);
    const urls = new Map<Method, string[]>();
    for (const method of linkRow(surface).methods as Method[]) {
      const before = capture.sent().length;
      await pressMethod(scene.box, method, `${surface} ${lang}`);
      const sent = capture.sent().slice(before);
      expect(sent.map((share) => share.method), `${surface} ${lang} ${method} 로 나간 수단`).toEqual([method]);
      urls.set(method, sent.flatMap((share) => share.urls));
    }
    return { urls, visible };
  } finally {
    cleanup();
    resetIntersectionObserverStub();
    capture.restore();
  }
}

const countOf = (text: string, piece: string): number => text.split(piece).length - 1;

function expectMarkedUrl(marked: string, plain: string, surface: Surface, what: string): void {
  expect.soft(markersOf(marked), `${what} 표지`).toEqual([surface]);
  expect.soft(markersOf(plain), `${what} 표지를 넘기지 않은 판의 표지`).toEqual([]);
  expect.soft(marked, `${what} 두 판의 주소`).not.toBe(plain);
  expect.soft(withoutMarker(marked), `${what} 표지를 뗀 주소`).toBe(plain);
  expect.soft(stripShareMarker(marked), `${what} stripShareMarker`).toBe(plain);
  for (const piece of DATE_PIECES) expect.soft(countOf(marked, piece), `${what} ${piece} 나옴 수`).toBeLessThanOrEqual(countOf(plain, piece));
}

describe("공유 화면 넷의 나가는 주소", () => {
  for (const surface of SURFACES) {
    it(`TC-global-reach-10k-012 ${surface} 화면의 나가는 주소와 보이는 주소에 표지가 하나 붙고 나머지 글자는 그대로다`, async () => {
      for (const lang of ["ko", "en"] as const) {
        const marked = await pressAll(surface, lang, true);
        const plain = await pressAll(surface, lang, false);
        expect(marked.urls.size, `${surface} ${lang} 누른 수단 수`).toBeGreaterThan(0);

        for (const [method, urls] of marked.urls) {
          const before = plain.urls.get(method) ?? [];
          expect(urls.length, `${surface} ${lang} ${method} 나간 주소 수`).toBeGreaterThan(0);
          expect(before, `${surface} ${lang} ${method} 두 판의 주소 수`).toHaveLength(urls.length);
          urls.forEach((url, index) => {
            const base = before[index] ?? "";
            const what = `${surface} ${lang} ${method}`;
            expectMarkedUrl(url, method === "kakao" ? withoutUtm(base) : base, surface, what);
            if (method === "kakao") expect.soft(url, `${what} utm`).not.toContain("utm_");
          });
        }

        if (marked.visible !== null) expectMarkedUrl(marked.visible, plain.visible ?? "", surface, `${surface} ${lang} 보이는 주소`);
        // 뽑기 상자는 복사한 주소에서 `https://` 만 뗀 글자를 보인다.
        if (surface === "omikuji") expect.soft(marked.urls.get("copy"), `${lang} 뽑기의 보이는 주소와 복사한 주소`).toEqual([`https://${marked.visible}`]);
      }
    });
  }
});
