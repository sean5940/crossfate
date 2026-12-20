// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면·궁합 화면·유형 해설 페이지의 유형 그림 자리가 고정 크기이고 그림이 떠도 DOM 이 안 바뀌는지 jsdom 에서 본다. TC-005 이다.
 *
 * 결과·궁합 화면은 운영 진입점(`resultPageElement`·`lockedMatchPageElement`)을 RTL 로 그려 그림마다 `load` 를 일으킨다.
 * 유형 해설 페이지는 서버 렌더 HTML 을 `JSDOM` 으로 읽어 속성만 본다.
 * 렌더가 던져도 TypeError 가 아니라 assertion 실패로 끝나도록 던질 수 있는 호출은 `settle` 로 감싸 먼저 단언한다.
 * 새 Key 셋(`ART_02`·`ART_03`·`NAME_03`)과 그림 크기 속성은 아직 화면에 없어서 이 시험은 지금 단언 실패로 빨갛다.
 * 공통 머리(`beforeEach`·`afterEach`)는 픽스처 초기화와 대역 정리만 한다. 새 Key 가 있는지는 시험 본문이 본다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { JSDOM } from "jsdom";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { resetEpicContext, useOtherBrowser } from "../../../integration_test/acceptance/epic-20261104/support/context";

import { allByKey, createLockedMatch, installIntersectionObserverStub, resetFixtureWorld, resetIntersectionObserverStub } from "../epic-20261104/support/shared";
import { typeKeyOfResult, typePageHtml } from "./support/baseline-screens";
import { ART_02, ART_03, CARDS_03, IMG_01, NAME_01, NAME_03, TITLE_02 } from "./support/screen-reading";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
// typeKeyOfResult 가 유형 해설 32쪽을 그려 한 번에 수십 초가 걸린다. 훅도 같이 올린다.
vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  resetIntersectionObserverStub();
  resetEpicContext();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 던질 수 있는 호출을 감싼다. 던지면 사유를 실어 assertion 으로 실패시킨다. */
async function ready<T>(what: string, run: () => Promise<T>): Promise<T> {
  const outcome = await settle(run);
  expect(outcome.ok, `${what} 이 던지지 않아야 한다 ${outcome.ok ? "" : describeError(outcome.error)}`).toBe(true);
  if (!outcome.ok) throw outcome.error;
  return outcome.value;
}

/** 그림 요소 하나에서 `img` 를 낸다. 요소 자신이 `img` 이거나 그 안의 `img` 들이다. */
function imgsOf(art: Element): Element[] {
  return art.tagName === "IMG" ? [art] : Array.from(art.querySelectorAll("img"));
}

/** 한 화면에서 읽은 그림·유형 이름 요소다. */
interface SlotRead {
  arts: Element[];
  imgs: Element[];
  names: Element[];
  /** 문서 순서로 훑은 그림·유형 이름 Key 목록이다(궁합 화면의 카드 순서를 본다). */
  keyOrder: string[];
  /** 그림·유형 이름 요소가 모두 `CARDS_03` 하나 안에 있는지다. */
  inCards: boolean;
}

/** 읽은 요소에 `load` 앞뒤 기록을 더한 것이다. */
interface Slot extends SlotRead {
  before: { html: string; sources: (string | null)[] };
  after: { html: string; sources: (string | null)[]; sameNameNodes: boolean };
}

function readSlot(root: ParentNode, artKey: string, nameKey: string): SlotRead {
  const arts = allByKey(root, artKey);
  const names = allByKey(root, nameKey);
  const ordered = Array.from(root.querySelectorAll(`[data-ux-key="${artKey}"], [data-ux-key="${nameKey}"]`));
  const cards = allByKey(root, CARDS_03);
  return {
    arts,
    imgs: arts.flatMap(imgsOf),
    names,
    keyOrder: ordered.map((element) => element.getAttribute("data-ux-key") ?? ""),
    inCards: cards.length === 1 && ordered.length > 0 && ordered.every((element) => cards[0]?.contains(element) === true),
  };
}

/** 그린 화면에서 그림마다 `load` 를 일으키고 그 앞뒤 `innerHTML`·`src`·유형 이름 노드를 적어 둔다. */
async function observeLive(container: HTMLElement, artKey: string, nameKey: string): Promise<Slot> {
  const read = readSlot(container, artKey, nameKey);
  const before = { html: container.innerHTML, sources: read.imgs.map((img) => img.getAttribute("src")) };
  for (const img of read.imgs) {
    act(() => {
      fireEvent.load(img);
    });
  }
  await act(async () => {});
  const namesAfter = allByKey(container, nameKey);
  const after = {
    html: container.innerHTML,
    sources: read.imgs.map((img) => img.getAttribute("src")),
    sameNameNodes: namesAfter.length === read.names.length && namesAfter.every((node, at) => node === read.names[at] && container.contains(node)),
  };
  return { ...read, before, after };
}

const POSITIVE_INTEGER = /^[1-9]\d*$/;

describe("유형 그림 자리", () => {
  it("TC-epic-20261122-005 세 화면의 유형 그림 자리는 너비·높이가 고정이고 그림이 떠도 DOM 이 바뀌지 않아 유형 이름 자리가 그대로다", async () => {
    const { resultId, matchId } = await ready("잠긴 궁합 픽스처 만들기", () => createLockedMatch());
    const kP1 = await ready("결과 화면에서 유형 키 찾기", () => typeKeyOfResult(resultId));

    // 유형 해설 페이지는 속성만 읽는다. 시험 진입점 `renderTypeArtScreensForTest` 는 jsdom 에서 모듈을 불러오다 `TypeError: The URL must be of scheme file` 로 던져서
    // node 환경 시험(TC-006)이 쓰는 같은 도우미 `typePageHtml` 로 얻는다. 같은 페이지의 같은 서버 렌더 HTML 이다.
    const typePageHtmlText = await ready("유형 해설 페이지 HTML 만들기", () => typePageHtml(kP1));
    const typeDoc = new JSDOM(typePageHtmlText).window.document;
    const typeArts = allByKey(typeDoc, ART_02);
    const typePage = { arts: typeArts, imgs: typeArts.flatMap(imgsOf), names: allByKey(typeDoc, TITLE_02) };

    // typeKeyOfResult 가 쿠키 문맥을 바꾸므로 그림 화면을 그리기 전에 다른 브라우저 문맥을 다시 맞춘다.
    useOtherBrowser(resultId, "none");
    installIntersectionObserverStub();
    const { resultPageElement } = await import("@/components/result-layout/result-page-element");
    const { lockedMatchPageElement } = await import("@/test-support/epic-20261104");

    const resultView = render(await ready("결과 화면 그리기", async () => resultPageElement("ko", resultId)));
    const result = await observeLive(resultView.container, IMG_01, NAME_01);
    cleanup();
    const matchView = render(await ready("궁합 화면 그리기", async () => lockedMatchPageElement("ko", matchId)));
    const match = await observeLive(matchView.container, ART_03, NAME_03);

    // (1) 렌더 직후부터 그림과 유형 이름이 화면마다 정해진 개수만큼 있다.
    expect(result.arts, "결과 화면 IMG_01 요소 수").toHaveLength(1);
    expect(result.imgs, "결과 화면 그림 img 수").toHaveLength(1);
    expect(result.names, "결과 화면 NAME_01 요소 수").toHaveLength(1);
    expect(match.arts, "궁합 화면 ART_03 요소 수").toHaveLength(2);
    expect(match.imgs, "궁합 화면 그림 img 수").toHaveLength(2);
    expect(match.names, "궁합 화면 NAME_03 요소 수").toHaveLength(2);
    expect(match.inCards, "궁합 화면 그림·유형 이름이 모두 CARDS_03 하나 안에 있다").toBe(true);
    expect(match.keyOrder, "궁합 화면 문서 순서(그림 → 유형 이름 → 그림 → 유형 이름)").toEqual([ART_03, NAME_03, ART_03, NAME_03]);
    expect(typePage.arts, "유형 해설 ART_02 요소 수").toHaveLength(1);
    expect(typePage.imgs, "유형 해설 그림 img 수").toHaveLength(1);
    expect(typePage.names, "유형 해설 TITLE_02 요소 수").toHaveLength(1);

    // (2) 그림 img 마다 너비·높이 속성이 같은 양의 정수 글이고 375 보다 작다. 인라인 style 에 너비·높이 선언이 없다.
    const boxed: [string, Element][] = [
      ...result.imgs.map((img): [string, Element] => ["결과 화면", img]),
      ...match.imgs.map((img, at): [string, Element] => [`궁합 화면 ${at + 1}번째`, img]),
      ...typePage.imgs.map((img): [string, Element] => ["유형 해설 페이지", img]),
    ];
    for (const [label, img] of boxed) {
      const width = img.getAttribute("width") ?? "";
      const height = img.getAttribute("height") ?? "";
      expect(width, `${label} 그림 width 속성`).toMatch(POSITIVE_INTEGER);
      expect(height, `${label} 그림 height 속성`).toMatch(POSITIVE_INTEGER);
      expect(width, `${label} 그림 width 와 height 가 같다`).toBe(height);
      expect(Number(width), `${label} 그림 너비가 375 보다 작다`).toBeLessThan(375);
      const style = (img as HTMLElement).style;
      expect(style.getPropertyValue("width"), `${label} 그림 인라인 style 의 width`).toBe("");
      expect(style.getPropertyValue("height"), `${label} 그림 인라인 style 의 height`).toBe("");
    }

    // (3) 그림이 뜬 뒤에도 DOM 글자·유형 이름 노드·그림 src 가 같다.
    for (const [label, slot] of [
      ["결과 화면", result],
      ["궁합 화면", match],
    ] as const) {
      expect(slot.after.html, `${label} load 뒤 innerHTML`).toBe(slot.before.html);
      expect(slot.after.sameNameNodes, `${label} load 뒤 유형 이름 요소가 같은 노드로 문서에 남아 있다`).toBe(true);
      expect(slot.after.sources, `${label} load 뒤 그림 src`).toEqual(slot.before.sources);
    }
  });
});
