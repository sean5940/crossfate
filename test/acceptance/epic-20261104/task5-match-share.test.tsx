// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 궁합 화면의 보내기 상자가 보내는 주소와 수단, 상자를 본 일과 누른 일의 GA4 이벤트를 jsdom 에서 본다.
 * 이 파일의 TC 는 029·042 이다.
 *
 * 잠긴 궁합과 연 궁합은 `lockedMatchPageElement` 를 RTL 로 그대로 그린다. 연 궁합은 같은 궁합에 `seedOpenedMatch` 를 더한 뒤 다시 그린 것이다.
 * 공유 대역(클립보드·카카오·`navigator.share`)과 관찰자 대역은 `support/` 의 것을 그대로 쓴다. 카카오 호출은 `support/share.ts` 가 가정한 모양(`Kakao.Share.sendDefault`·`sendScrap`)을 따른다.
 * 렌더가 던져도 TypeError 가 아니라 assertion 실패로 끝나도록 `settle` 로 감싸 `ok` 를 먼저 단언한다.
 * 이벤트를 보는 TC 의 GA4 대역 머리 단언은 첫머리에서 부르고 `beforeEach` 는 시험 DB 와 문맥을 되돌리기만 한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { foldText } from "../../../integration_test/acceptance/epic-20261102/support/tc-helpers";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { assertSalesOpenHead, resetEpicContext, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";

import {
  assertGa4HeadAlive,
  byKey,
  createEventLog,
  createLockedMatch,
  customParams,
  allByKey,
  epicKey,
  eventCalls,
  found,
  installClipboardStub,
  installGa4,
  installIntersectionObserverStub,
  installKakaoStub,
  press,
  resetFixtureWorld,
  resetIntersectionObserverStub,
  resetShareStubs,
  seedOpenedMatch,
  setNativeShare,
  type Ga4Probe,
} from "./support/shared";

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
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
// 첫 beforeEach 의 resetFixtureWorld 가 픽스처 모듈을 처음 싣느라 기본 훅 한도(10초)를 넘겨 029 가 assertion 이 아닌 시간 초과로 실패했다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const OPENED_AT = new Date("2026-11-10T00:00:00.000Z");

const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  resetIntersectionObserverStub();
  resetShareStubs();
  resetEpicContext();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

type Gtag = (...args: unknown[]) => void;
type EventLog = ReturnType<typeof createEventLog>;

/** 궁합 화면을 jsdom 에 그려 그 컨테이너를 낸다. `creatorResultIds` 가 비면 쿠키 없는 문맥이다. 그리다 던지면 assertion 으로 실패한다. */
async function mountMatch(what: string, matchId: string, creatorResultIds: readonly string[]): Promise<HTMLElement> {
  const { lockedMatchPageElement } = await import("@/test-support/epic-20261104");
  const mounted = await settle(async () => render(await lockedMatchPageElement("ko", matchId, { creatorResultIds })).container);
  expect(mounted.ok, `${what} 궁합 화면을 그리다 던지지 않아야 한다 ${mounted.ok ? "" : describeError(mounted.error)}`).toBe(true);
  if (!mounted.ok) throw mounted.error;
  return mounted.value;
}

/** 누름 처리기가 부른 비동기 일이 끝나도록 한 번 비운다. */
async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

/** 보내기 상자 안에서 실패나 상태를 알리는 요소의 위치(가장 가까운 Key)·종류·글이다. */
function statusDisplays(box: Element): { place: string; kind: string; text: string }[] {
  return Array.from(box.querySelectorAll('[role="alert"], [role="status"], [aria-live]')).map((element) => ({
    place: element.closest("[data-ux-key]")?.getAttribute("data-ux-key") ?? "",
    kind: `${element.getAttribute("role") ?? ""}/${element.getAttribute("aria-live") ?? ""}`,
    text: foldText(element.textContent),
  }));
}

/**
 * 보내는 주소가 지금 궁합 주소에 그 수단의 출처 표지를 단 주소와 글자까지 같은지 본다.
 * epic-20261115-2(ADR-0034 2.7)가 버튼이 내보내는 링크에 표지를 붙여 기대값을 `tagShareUrl(<지금 주소>, <수단>)` 으로 바꿨다.
 * global-reach-10k(ADR-0076 2.4)는 그 끝에 `share=match` 를 하나 더하고 카카오 링크에서는 utm 을 뺐다.
 */
function expectTaggedMatchUrl(actual: string | undefined, plain: string, tagged: string, matchId: string, what: string): void {
  expect(plain, `${what} matchShareUrl 가 궁합 주소`).toContain(`/match/${matchId}`);
  expect(actual, `${what} 보낸 주소가 표지를 단 기대 주소와 같음`).toBe(tagged);
}

/** 카카오 대역이 받은 공유 호출(`sendDefault`·`sendScrap`)만 모은다. */
function kakaoShareCalls(kakao: ReturnType<typeof installKakaoStub>) {
  return kakao.calls.filter((call) => call.method === "sendDefault" || call.method === "sendScrap");
}

describe("잠긴 궁합 보내기 상자", () => {
  it("TC-epic-20261104-029 잠긴 궁합 보내기 상자가 지금 궁합 주소를 연 궁합 상자와 같은 수단으로 보낸다", async () => {
    useSalesOpenKo();
    await assertSalesOpenHead();
    installIntersectionObserverStub();
    const { matchId, resultId } = await createLockedMatch();
    const { matchShareUrl } = await import("@/components/ShareBar");
    const url = matchShareUrl(window.location.origin, "ko", matchId);
    const { tagShareUrl } = await import("@/lib/traffic/share-tag");
    const { withShareMarker } = await import("@/lib/share/share-marker");
    const copyUrl = withShareMarker(tagShareUrl(url, "copy"), "match");
    const kakaoUrl = withShareMarker(url, "match");
    for (const expected of [copyUrl, kakaoUrl]) expect.soft(new URL(expected).searchParams.getAll("share"), `기대 주소의 share 표지(${expected})`).toEqual(["match"]);
    const clipboard = installClipboardStub();
    const kakao = installKakaoStub();
    setNativeShare(true);

    const locked = await mountMatch("잠긴", matchId, [resultId]);
    const box = found(byKey(locked, epicKey("07.share_box")), "잠긴 궁합 07.share_box");
    press(found(byKey(locked, epicKey("07.share_copy")), "잠긴 궁합 07.share_copy"));
    await flush();
    expect(clipboard.writes, "복사를 누른 횟수").toHaveLength(1);
    expectTaggedMatchUrl(clipboard.writes[0], url, copyUrl, matchId, "잠긴 궁합 복사");

    press(found(byKey(locked, epicKey("07.share_kakao")), "잠긴 궁합 07.share_kakao"));
    await flush();
    const shares = kakaoShareCalls(kakao);
    expect(shares, "카카오 공유 호출 수").toHaveLength(1);
    expect(JSON.stringify(shares[0]?.args), "카카오 대역이 받은 인자에 든 주소").toContain(url);
    expect(JSON.stringify(shares[0]?.args), "카카오 대역이 받은 인자에 든 match 표지 주소").toContain(JSON.stringify(kakaoUrl));

    clipboard.rejectAlways();
    press(found(byKey(locked, epicKey("07.share_copy")), "잠긴 궁합 07.share_copy(거부 뒤)"));
    await flush();
    expect(clipboard.writes, "거부 뒤 복사를 누른 횟수").toHaveLength(2);
    const lockedStatus = statusDisplays(box);

    // navigator.share 를 지운 렌더에는 다른 앱 보내기가 없고 둔 렌더에는 하나 있다.
    cleanup();
    setNativeShare(false);
    expect(allByKey(await mountMatch("공유 없음", matchId, [resultId]), epicKey("07.share_native")), "navigator.share 없는 렌더의 07.share_native").toHaveLength(0);
    cleanup();
    setNativeShare(true);
    expect(allByKey(await mountMatch("공유 있음", matchId, [resultId]), epicKey("07.share_native")), "navigator.share 있는 렌더의 07.share_native").toHaveLength(1);

    // 만든 브라우저와 쿠키 없는 브라우저의 본문 글이 같다.
    cleanup();
    const creatorMain = found((await mountMatch("만든 브라우저", matchId, [resultId])).querySelector("main"), "만든 브라우저 main");
    const creatorText = foldText(creatorMain.textContent);
    cleanup();
    const otherMain = found((await mountMatch("다른 브라우저", matchId, [])).querySelector("main"), "다른 브라우저 main");
    expect(creatorText, "본문 글이 비지 않음").not.toBe("");
    expect(foldText(otherMain.textContent), "두 브라우저의 main 글").toBe(creatorText);

    // 연 궁합 상자도 같은 Key 를 달고 같은 거부 상황에서 같은 표시를 한다.
    await seedOpenedMatch(matchId, OPENED_AT);
    cleanup();
    resetShareStubs();
    installClipboardStub().rejectAlways();
    installKakaoStub();
    setNativeShare(true);
    const opened = await mountMatch("연", matchId, [resultId]);
    for (const name of ["07.share_box", "07.share_title", "07.share_kakao", "07.share_copy"] as const) {
      expect(allByKey(opened, epicKey(name)), `연 궁합 ${name} 수`).toHaveLength(1);
    }
    press(found(byKey(opened, epicKey("07.share_copy")), "연 궁합 07.share_copy"));
    await flush();
    expect(statusDisplays(found(byKey(opened, epicKey("07.share_box")), "연 궁합 07.share_box")), "연 궁합 거부 뒤 표시").toEqual(lockedStatus);
  });
});

describe("궁합 보내기 상자 이벤트", () => {
  /** gtag 대역을 감싸 이벤트 이름을 기록기에 쌓는다. 쌓는 이름은 `gtag.event:<이름>` 이다. */
  function logGa4Events(log: EventLog): void {
    const host = window as unknown as { gtag: Gtag };
    const inner = host.gtag;
    host.gtag = (...args) => {
      if (args[0] === "event") log.add(`gtag.event:${String(args[1])}`);
      inner(...args);
    };
  }

  /** 공유 대역 셋을 감싸 부른 순간을 기록기에 쌓는다. 쌓는 이름은 `share.copy`·`share.kakao`·`share.native` 다. */
  function logShareCalls(log: EventLog): void {
    const clipboard = navigator.clipboard as unknown as { writeText: (text: string) => Promise<void> };
    const writeText = clipboard.writeText;
    clipboard.writeText = (text) => {
      log.add("share.copy");
      return writeText(text);
    };
    const kakaoShare = (window as unknown as { Kakao: { Share: Record<"sendDefault" | "sendScrap", (...args: unknown[]) => void> } }).Kakao.Share;
    for (const name of ["sendDefault", "sendScrap"] as const) {
      const inner = kakaoShare[name];
      kakaoShare[name] = (...args) => {
        log.add("share.kakao");
        inner(...args);
      };
    }
    const host = navigator as unknown as { share: (data: unknown) => Promise<void> };
    const nativeShare = host.share;
    host.share = (data) => {
      log.add("share.native");
      return nativeShare(data);
    };
  }

  it("TC-epic-20261104-042 궁합 보내기 상자 보기와 누름에 상태와 수단 값이 실린다", async () => {
    assertGa4HeadAlive();
    useSalesOpenKo();
    await assertSalesOpenHead();
    const { matchId, resultId } = await createLockedMatch();

    for (const state of ["locked", "unlocked"] as const) {
      const what = state === "locked" ? "잠긴 궁합" : "연 궁합";
      if (state === "unlocked") await seedOpenedMatch(matchId, OPENED_AT);
      cleanup();
      for (const earlier of probes.splice(0).reverse()) earlier.restore();
      resetIntersectionObserverStub();
      resetShareStubs();

      const log = createEventLog();
      const probe = installGa4();
      probes.push(probe);
      logGa4Events(log);
      const observer = installIntersectionObserverStub();
      installClipboardStub();
      installKakaoStub();
      setNativeShare(true);
      logShareCalls(log);
      const screen = await mountMatch(what, matchId, [resultId]);
      await flush();

      const box = found(byKey(screen, epicKey("07.share_box")), `${what} 07.share_box`);
      // 관찰자는 상자 자신이나 그것을 감싼 요소를 본다.
      const watching = observer.instances.filter((instance) => Array.from(instance.targets).some((target) => target === box || target.contains(box) || box.contains(target)));
      found(watching[0], `${what} 상자를 보는 관찰자`);
      // share_view 관찰자(ADR-0076 2.6)가 하나 더 붙을 수 있다. 둘 다 0.5 이고 match_share_box_view 의 횟수는 아래 단언이 센다.
      expect(
        [...new Set(watching.map((instance) => instance.threshold))],
        `${what} 상자를 보는 관찰자의 threshold`,
      ).toEqual([0.5]);
      const targets = new Set(watching.flatMap((instance) => Array.from(instance.targets)));

      const fire = (isIntersecting: boolean, intersectionRatio: number): void => {
        act(() => {
          for (const target of targets) observer.fire(target, { isIntersecting, intersectionRatio });
        });
      };
      const views = () => eventCalls(probe).filter((call) => call.name === "match_share_box_view");

      fire(true, 0.3);
      expect(views(), `${what} 비율 0.3 뒤 보기 이벤트`).toHaveLength(0);
      fire(true, 0.6);
      expect(views(), `${what} 비율 0.6 뒤 보기 이벤트`).toHaveLength(1);
      expect(views()[0]?.params, `${what} 보기 이벤트 값`).toMatchObject({ state });
      fire(false, 0);
      fire(true, 0.6);
      expect(views(), `${what} 다시 들인 뒤 보기 이벤트`).toHaveLength(1);

      for (const name of ["07.share_copy", "07.share_kakao", "07.share_native"] as const) {
        press(found(byKey(screen, epicKey(name)), `${what} ${name}`));
        await flush();
      }
      const clicks = eventCalls(probe).filter((call) => call.name === "match_share_click");
      expect(
        clicks.map((call) => [call.params?.method, call.params?.state]),
        `${what} 누름 이벤트의 수단과 상태`,
      ).toEqual([
        ["copy", state],
        ["kakao", state],
        ["native", state],
      ]);
      const watched = new Set(["gtag.event:match_share_click", "share.copy", "share.kakao", "share.native"]);
      expect(
        log.entries.map((entry) => entry.kind).filter((kind) => watched.has(kind)),
        `${what} 이벤트와 공유 호출의 차례`,
      ).toEqual([
        "gtag.event:match_share_click",
        "share.copy",
        "gtag.event:match_share_click",
        "share.kakao",
        "gtag.event:match_share_click",
        "share.native",
      ]);
      expect(
        views().map((call) => Object.keys(customParams(call))),
        `${what} 보기 이벤트의 사용자 정의 매개변수 키`,
      ).toEqual([["state"]]);
      expect(
        clicks.map((call) => Object.keys(customParams(call)).sort()),
        `${what} 누름 이벤트의 사용자 정의 매개변수 키`,
      ).toEqual([
        ["method", "state"],
        ["method", "state"],
        ["method", "state"],
      ]);
    }
  });
});
