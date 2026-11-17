// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 광고 열기 패널 인수 테스트(TC-ad-open-global-004·007).
 * 004 는 광고를 닫은 뒤 확인 중 표시, 20초 확인 실패와 다시 시도, 끝까지 보지 않은 실패, 확인된 뒤 다시 그리기를 본다.
 * 007 은 광고가 없거나 스크립트를 쓸 수 없을 때 대체 안내와 다시 시도, 결과 화면 덩어리 수가 그대로인지를 본다.
 *
 * 머리 단언은 확인 대기 상수와 ko 고정 문구다(TASK-0a 가 채운 값). `ANALYTICS_EVENT_PARAMS` 는 견주지 않는다.
 * 누르기 전에 그 요소가 하나 있는지 먼저 단언한다. 스텁(패널이 null)이면 거기서 assertion 으로 멈춘다.
 * 패널은 `driver` 인자를 받으므로 이 파일은 `rewarded-ad` 모듈을 대체하지 않는다(TC-007 (3) 이 실제 GPT 드라이버를 쓴다).
 */

import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AD_UNLOCK_MESSAGES_KO } from "@/components/ad-unlock/messages";
import type { RewardedAdDriver } from "@/components/ad-unlock/rewarded-ad";
import { RewardUnlockPanel } from "@/components/ad-unlock/RewardUnlockPanel";
import { AD_GRANT_CONFIRM_TIMEOUT_MS, AD_GRANT_POLL_INTERVAL_MS, FRESH_GRANT_KEY } from "@/components/ad-unlock/unlock-client";
import { RESULT_LAYOUT_MESSAGES_KO } from "@/components/result-layout/messages";
import { createMemoryAdUnlockStore } from "@/server/ad-unlock/memory-store";
import { assembleResultBody } from "@/server/result-view/assemble";
import type { ResultReading } from "@/server/result-view/result-reading-source";
import { fakeRewardedAdDriver, type FakeAdScript } from "@/test-support/ad-unlock";

import {
  AD_REQUESTS_PATH,
  adKey,
  CHECKING_KO,
  FAIL_CONFIRM_KO,
  FAIL_EARLY_KO,
  GPT_SRC,
  NOFILL_KO,
  PAY_BUTTON_KEY,
  PRICE_RE,
  RETRY_KO,
  TEST_UNIT_PATH,
} from "./support/constants";
import { pushSpy, refreshSpy } from "./support/doubles";
import { fakeAdServer } from "./support/fake-server";
import { advance, allByKey, flush, found, one, press, React, resetAdWorld, textOf, useAdClock } from "./support/helpers";
import { seedSubject } from "./support/subjects";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/doubles")).navigationModule,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

afterEach(() => {
  resetAdWorld();
});

type Screen = "01" | "02";

function renderPanel(screen: Screen, subjectId: string, driver?: RewardedAdDriver) {
  const props = {
    screen,
    product: "luck-deep" as const,
    subjectId,
    locale: "ko" as const,
    unitPath: TEST_UNIT_PATH,
    messages: AD_UNLOCK_MESSAGES_KO,
    detailHref: `/result/${subjectId}/checkout`,
    ...(driver === undefined ? {} : { driver }),
  };
  return render(React.createElement(RewardUnlockPanel, props));
}

function countIn(root: ParentNode, screen: Screen, element: string): number {
  return allByKey(root, adKey(screen, element)).length;
}

describe("확인 대기와 실패 문구", () => {
  const TC = "TC-ad-open-global-004 광고가 닫힌 뒤 확인 중 표시를 보이다가 20초 안에 확인이 없으면 확인 실패와 다시 시도를, 끝까지 보지 않으면 그 문구를 보이고 그동안 본문은 0줄이며 확인되면 열린다";

  function expectHead(): void {
    expect(AD_GRANT_CONFIRM_TIMEOUT_MS, "머리: 확인 대기 한도").toBe(20_000);
    expect(AD_GRANT_POLL_INTERVAL_MS, "머리: 상태 조회 간격").toBe(1_000);
    expect(AD_UNLOCK_MESSAGES_KO.checking, "머리: 시청 확인 중 문구").toBe(CHECKING_KO);
    expect(AD_UNLOCK_MESSAGES_KO.failNotConfirmed, "머리: 확인 실패 문구").toBe(FAIL_CONFIRM_KO);
    expect(AD_UNLOCK_MESSAGES_KO.failNotFinished, "머리: 끝까지 보지 않음 문구").toBe(FAIL_EARLY_KO);
    expect(AD_UNLOCK_MESSAGES_KO.retry, "머리: 다시 시도 문구").toBe(RETRY_KO);
  }

  it(`${TC} (가)(나) 광고를 닫고 20초가 지나도 확인이 없으면 확인 실패가 보이고 다시 시도는 같은 요청을 먼저 물은 뒤 새 광고를 연다`, async () => {
    expectHead();
    useAdClock();
    const subjectId = seedSubject({ product: "luck-deep", locale: "ko" });
    const server = fakeAdServer({ store: createMemoryAdUnlockStore() });
    const driver = fakeRewardedAdDriver("closed_after_grant");
    const { container } = renderPanel("02", subjectId, driver);
    await flush();

    await press(one(container, adKey("02", "watch_button"), "TC-004 (가) 누르기 전 02.watch_button"));

    const checking = one(container, adKey("02", "checking_message"), "TC-004 (가) 광고를 닫은 뒤 02.checking_message");
    expect(textOf(checking), "TC-004 (가) 확인 중 글").toBe(CHECKING_KO);
    expect(checking.getAttribute("role"), "TC-004 (가) 확인 중 role").toBe("status");
    expect(checking.closest('[aria-busy="true"]'), "TC-004 (가) aria-busy 를 단 조상").not.toBeNull();
    expect(countIn(container, "02", "watch_button"), "TC-004 (가) 확인 중 02.watch_button 수").toBe(0);
    expect(countIn(container, "02", "fail_message"), "TC-004 (가) 확인 중 02.fail_message 수").toBe(0);
    expect(countIn(container, "02", "detail_body"), "TC-004 (가) 확인 중 02.detail_body 수").toBe(0);

    await advance(19_000);
    expect(countIn(container, "02", "checking_message"), "TC-004 (가) 19초 뒤 02.checking_message 수").toBe(1);
    expect(countIn(container, "02", "fail_message"), "TC-004 (가) 19초 뒤 02.fail_message 수").toBe(0);
    expect(pushSpy, "TC-004 (가) 19초 뒤 push 호출").toHaveBeenCalledTimes(0);
    expect(refreshSpy, "TC-004 (가) 19초 뒤 refresh 호출").toHaveBeenCalledTimes(0);

    await advance(2_000);
    const fail = one(container, adKey("02", "fail_message"), "TC-004 (가) 21초 뒤 02.fail_message");
    expect(textOf(fail), "TC-004 (가) 확인 실패 글").toBe(FAIL_CONFIRM_KO);
    expect(fail.getAttribute("role"), "TC-004 (가) 확인 실패 role").toBe("alert");
    const retry = one(container, adKey("02", "retry_button"), "TC-004 (가) 21초 뒤 02.retry_button");
    expect(textOf(retry), "TC-004 (가) 다시 시도 글").toBe(RETRY_KO);
    expect(countIn(container, "02", "detail_body"), "TC-004 (가) 확인 실패 뒤 02.detail_body 수").toBe(0);
    expect(server.statusChecks(), "TC-004 (가) 21초 동안 상태 조회 수").toBeGreaterThanOrEqual(20);
    expect(server.statusChecks(), "TC-004 (가) 21초 동안 상태 조회 수").toBeLessThanOrEqual(22);

    // (나) 서버 확인이 없는 채로 다시 시도를 누른다.
    const firstRequestId = found(driver.calls[0]?.customData, "TC-004 (나) 첫 광고의 요청 ID");
    const before = server.requests.length;
    await press(retry);
    const after = server.requests.slice(before);
    expect(after[0], "TC-004 (나) 다시 시도 뒤 첫 요청").toEqual({ method: "GET", path: `${AD_REQUESTS_PATH}/${firstRequestId}` });
    const posts = after.filter((request) => request.method === "POST" && request.path === AD_REQUESTS_PATH);
    expect(posts, "TC-004 (나) 다시 시도 뒤 새 요청 발급 수").toHaveLength(1);
    expect(driver.calls, "TC-004 (나) 다시 시도 뒤 드라이버 호출 수").toHaveLength(2);
    expect(countIn(container, "02", "detail_body"), "TC-004 (나) 다시 시도 뒤 02.detail_body 수").toBe(0);
  });

  it(`${TC} (다) 확인 중에 서버가 확인하면 열림 표시를 남기고 화면을 다시 그린다`, async () => {
    expectHead();
    useAdClock();
    const subjectId = seedSubject({ product: "luck-deep", locale: "ko" });
    const server = fakeAdServer({ store: createMemoryAdUnlockStore() });
    const driver = fakeRewardedAdDriver(["closed_after_grant"]);
    const { container } = renderPanel("02", subjectId, driver);
    await flush();

    await press(one(container, adKey("02", "watch_button"), "TC-004 (다) 누르기 전 02.watch_button"));
    one(container, adKey("02", "checking_message"), "TC-004 (다) 광고를 닫은 뒤 02.checking_message");
    const requestId = found(driver.calls[0]?.customData, "TC-004 (다) 광고의 요청 ID");
    expect(await server.confirm(requestId, 1), "TC-004 (다) 서버 확인 결과").toBe("granted");
    await advance(1_000);

    expect(window.sessionStorage.getItem(FRESH_GRANT_KEY), "TC-004 (다) 확인 뒤 열림 표시").not.toBeNull();
    expect(refreshSpy, "TC-004 (다) 확인 뒤 refresh 호출").toHaveBeenCalledTimes(1);
    expect(countIn(container, "02", "detail_body"), "TC-004 (다) 확인 뒤 패널 안 02.detail_body 수").toBe(0);
  });

  it(`${TC} (라) 광고를 끝까지 보지 않고 닫으면 그 문구와 다시 시도가 보이고 다시 그리지 않는다`, async () => {
    expectHead();
    const subjectId = seedSubject({ product: "luck-deep", locale: "ko" });
    fakeAdServer({ store: createMemoryAdUnlockStore() });
    const driver = fakeRewardedAdDriver("closed_early");
    const { container } = renderPanel("02", subjectId, driver);
    await flush();

    await press(one(container, adKey("02", "watch_button"), "TC-004 (라) 누르기 전 02.watch_button"));

    const fail = one(container, adKey("02", "fail_message"), "TC-004 (라) 광고를 닫은 뒤 02.fail_message");
    expect(textOf(fail), "TC-004 (라) 끝까지 보지 않음 글").toBe(FAIL_EARLY_KO);
    expect(countIn(container, "02", "retry_button"), "TC-004 (라) 02.retry_button 수").toBe(1);
    expect(refreshSpy, "TC-004 (라) refresh 호출").toHaveBeenCalledTimes(0);
    expect(countIn(container, "02", "detail_body"), "TC-004 (라) 02.detail_body 수").toBe(0);
  });
});

describe("광고가 없을 때의 대체 안내", () => {
  const TC = "TC-ad-open-global-007 광고가 없거나 스크립트를 쓸 수 없으면 대체 안내와 다시 시도가 보이고 다시 시도는 광고 요청을 1건 더 보내며 결과 화면 기본 풀이 구획 수는 그대로다";

  function expectHead(): void {
    expect(AD_UNLOCK_MESSAGES_KO.unavailable, "머리: 광고 없음 문구").toBe(NOFILL_KO);
    expect(AD_UNLOCK_MESSAGES_KO.retry, "머리: 다시 시도 문구").toBe(RETRY_KO);
  }

  function readingOf(resultId: string): ResultReading {
    const sentence = (text: string, slot: number) => ({ text, source: { system: "axis", verdict: "A1_positive", slot } });
    return {
      resultId,
      locale: "ko",
      typeBlock: { name: "유형", imageSrc: "/types/a.jpg", imageAlt: "유형" },
      yearFortune: [sentence("올해는 길어요.", 0)],
      personality: { features: [sentence("특징0", 0), sentence("특징1", 1)], others: [sentence("기타0", 2)] },
      birthTimeKnown: true,
      sections: [
        { id: "life_flow", title: "삶", kind: "sentences", sentences: [sentence("삶0", 3)] },
        { id: "lucky_items", title: "행운", kind: "custom" },
      ],
      timing: { band: "mid", text: "시기 문장", source: { system: "axis_e2", verdict: "mid", slot: 0 } },
      typeKey: "발산-순환-속전-확장-만기",
    } as unknown as ResultReading;
  }

  it(`${TC} (1) 광고 열기 제안을 넘겨 조립하면 유료 안내 자리만 광고 열기 카드로 바뀌고 나머지 덩어리는 차례와 개수가 같다`, () => {
    expectHead();
    const subjectId = seedSubject({ product: "luck-deep", locale: "ko" });
    const base = {
      reading: readingOf(subjectId),
      isCreator: false,
      saved: {},
      messages: RESULT_LAYOUT_MESSAGES_KO,
      paidSlotShown: true,
      luckDeepEntryShown: false,
      luckDeepEntryHref: null,
      luckDeepEntryLabel: null,
      purchased: false,
      saleOpen: true,
      salesOffSlot: "notice" as const,
      nickname: null,
      titleFallback: "운세",
      typeSlug: "sample-type",
      groupMessages: { self: "나는 어떤 사람", timing: "시기", more: "더 보기" },
    };
    const assemble = assembleResultBody as unknown as (input: Record<string, unknown>) => ReturnType<typeof assembleResultBody>;

    const plain = assemble(base);
    const offered = assemble({ ...base, monetization: { kind: "ad_offer", unitPath: TEST_UNIT_PATH } });

    const { paidSlotContent: plainSlot, stickyBuyBarShown: plainBar, ...plainRest } = plain;
    const { paidSlotContent: offeredSlot, stickyBuyBarShown: offeredBar, ...offeredRest } = offered;
    void plainBar;
    void offeredBar;
    expect(plainSlot, "TC-007 (1) monetization 없이 조립한 유료 안내 자리").toBe("guide_card");
    expect(offeredRest, "TC-007 (1) 유료 안내 자리를 뺀 나머지 덩어리").toEqual(plainRest);
    expect(offeredSlot, "TC-007 (1) ad_offer 로 조립한 유료 안내 자리").toBe("reward_card");
  });

  for (const screen of ["01", "02"] as const) {
    for (const script of ["no_fill", "unsupported"] as const satisfies readonly FakeAdScript[]) {
      it(`${TC} (2) ${screen} 화면에서 드라이버가 ${script} 를 내면 대체 안내와 다시 시도가 보이고 다시 시도가 광고 요청을 1건 더 보낸다`, async () => {
        expectHead();
        const label = `TC-007 (2) ${screen} ${script}`;
        const subjectId = seedSubject({ product: "luck-deep", locale: "ko" });
        const server = fakeAdServer({ store: createMemoryAdUnlockStore() });
        const driver = fakeRewardedAdDriver([script, script]);
        const { container } = renderPanel(screen, subjectId, driver);
        await flush();

        await press(one(container, adKey(screen, "watch_button"), `${label} 누르기 전 watch_button`));

        const notice = one(container, adKey(screen, "unavailable_message"), `${label} 누른 뒤 unavailable_message`);
        expect(textOf(notice), `${label} 대체 안내 글`).toBe(NOFILL_KO);
        expect(notice.getAttribute("role"), `${label} 대체 안내 role`).toBe("status");
        const retry = one(container, adKey(screen, "retry_button"), `${label} 누른 뒤 retry_button`);
        expect(textOf(retry), `${label} 다시 시도 글`).toBe(RETRY_KO);
        expect(countIn(container, screen, "fail_message"), `${label} fail_message 수`).toBe(0);
        expect(countIn(container, screen, "watch_button"), `${label} watch_button 수`).toBe(0);
        expect(PRICE_RE.test(textOf(container)), `${label} 패널 안 가격 꼴 글`).toBe(false);
        expect(allByKey(container, PAY_BUTTON_KEY), `${label} 패널 안 결제 버튼 Key`).toHaveLength(0);
        expect(driver.calls, `${label} 다시 시도 전 드라이버 호출 수`).toHaveLength(1);

        const postsBefore = server.posts();
        await press(retry);
        expect(driver.calls, `${label} 다시 시도 뒤 드라이버 호출 수`).toHaveLength(2);
        expect(server.posts(), `${label} 다시 시도 뒤 새 요청 발급 수`).toBe(postsBefore + 1);
      });
    }
  }

  it(`${TC} (3) 드라이버를 넘기지 않은 패널에서 광고 스크립트를 받지 못하면 대체 안내가 보인다`, async () => {
    expectHead();
    const subjectId = seedSubject({ product: "luck-deep", locale: "ko" });
    fakeAdServer({ store: createMemoryAdUnlockStore() });
    const { container } = renderPanel("01", subjectId);
    await flush();

    await press(one(container, adKey("01", "watch_button"), "TC-007 (3) 누르기 전 01.watch_button"));
    const script = document.querySelector(`script[src="${GPT_SRC}"]`);
    expect(script, "TC-007 (3) 누른 뒤 광고 스크립트 요소").not.toBeNull();
    act(() => {
      script?.dispatchEvent(new Event("error"));
    });
    await flush();

    const notice = one(container, adKey("01", "unavailable_message"), "TC-007 (3) 스크립트 오류 뒤 01.unavailable_message");
    expect(textOf(notice), "TC-007 (3) 대체 안내 글").toBe(NOFILL_KO);
  });
});
