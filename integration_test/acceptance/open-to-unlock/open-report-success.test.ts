// @vitest-environment node
/**
 * 열어보기 서비스의 성공 경로를 확인하는 파일이다.
 * 열기 전 구매를 처음 열면 서버 시각이 열람 시각으로 남고 본문이 돌아온다.
 * 이미 연 구매를 다시 열어도 열람 시각은 그대로다. 동시에 두 번 열어도 열람 시각은 하나만 남는다.
 * 서비스 함수(openReport)와 route(POST)를 모두 부르고 저장소는 메모리 구현을 쓴다.
 */

import { expect, it, vi } from "vitest";

import { POST } from "@/app/api/open-step/open/route";
import { httpStatusOf, openReport } from "@/server/open-step/open-report";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";
import { systemClock } from "@/server/time";

import { describeError, found, settle, snap } from "./support/assert-helpers";
import type { Settled } from "./support/assert-helpers";
import { FIXTURE_SUBJECTS, fixtureReport } from "./support/fixtures";
import { preOpenPurchase } from "./support/purchase-rows";
import { allowAllAccess } from "./support/stubs";
import { useStore } from "./support/store-holder";
import { C, plus } from "./support/times";

process.env.TZ = "UTC";
// server-only 를 비우고 리포트 원천을 가짜로 바꾼다. 접근 판정은 언제나 허용한다.
// 구매 저장소는 시험이 useStore 로 갈아 끼운 메모리 저장소를 돌려준다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source-mock")).reportContentSourceModule);
vi.mock("@/server/open-step/report-access", async () => {
  const { allowAllAccess, reportAccessModule } = await import("./support/stubs");
  return reportAccessModule(allowAllAccess);
});
vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-holder")).holderPurchaseStoreModule);

const PRODUCT: PremiumProduct = "luck-deep";
const SUBJECT_ID = FIXTURE_SUBJECTS[PRODUCT][0];
const INPUT = { product: PRODUCT, subjectId: SUBJECT_ID };
const EXPECTED_SECTIONS = found(fixtureReport(PRODUCT, SUBJECT_ID), "픽스처 리포트").sections;
/** 기본 열기 전 구매의 id 다. 상품과 subjectId 에서 정해져 구매를 새로 만들어도 같다. */
const PURCHASE_ID = preOpenPurchase().id;

const openRequest = () =>
  new Request("http://localhost/api/open-step/open", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(INPUT),
  });

/** 던지지 않았다고 먼저 단언하고 값을 꺼낸다. 던졌다면 던진 오류를 실패 메시지에 싣는다. */
function valueOf<T>(result: Settled<T>, what: string): T {
  expect(result.ok, `${what} 호출이 던지면 안 된다: ${result.ok ? "" : describeError(result.error)}`).toBe(true);
  return (result as { ok: true; value: T }).value;
}

/** 열람 시각이 있고 from 이상 to 이하라고 단언한다. 두 값은 요청 직전과 응답 직후의 밀리초 시각이다. */
function expectOpenedBetween(openedAt: Date | null, from: number, to: number): void {
  const time = found(openedAt, "열람 시각").getTime();
  expect(time).toBeGreaterThanOrEqual(from);
  expect(time).toBeLessThanOrEqual(to);
}

it("TC-open-to-unlock-007 열어보기는 요청 시작과 응답 사이의 서버 시각을 열람 시각으로 저장하고 본문을 돌려준다", async () => {
  const serviceStore = createMemoryPurchaseStore([preOpenPurchase()]);
  const serviceFrom = Date.now();
  const opened = valueOf(
    await settle(() => openReport(INPUT, openRequest(), { store: serviceStore, clock: systemClock, access: allowAllAccess })),
    "openReport",
  );
  const serviceTo = Date.now();

  const routeStore = createMemoryPurchaseStore([preOpenPurchase()]);
  useStore(routeStore);
  const routeFrom = Date.now();
  const response = valueOf(await settle(() => POST(openRequest())), "POST");
  const routeTo = Date.now();
  const routeBody = valueOf(await settle(() => response.json()), "POST 응답 본문 읽기");

  expect(opened).toEqual({ status: "opened", sections: EXPECTED_SECTIONS });
  expect(httpStatusOf(opened)).toBe(200);
  expectOpenedBetween(snap(serviceStore, PURCHASE_ID).openedAt, serviceFrom, serviceTo);
  expect(response.status).toBe(200);
  expect(routeBody).toEqual({ status: "opened", sections: EXPECTED_SECTIONS });
  expectOpenedBetween(snap(routeStore, PURCHASE_ID).openedAt, routeFrom, routeTo);
});

it("TC-open-to-unlock-009 두 번째 열어보기 요청은 열람 시각을 바꾸지 않고 본문을 준다", async () => {
  const purchase = preOpenPurchase();
  const store = createMemoryPurchaseStore([purchase]);
  const firstOpenedAt = plus(C, { hours: 2 });
  let now = firstOpenedAt;
  const deps = { store, clock: { now: () => now }, access: allowAllAccess };

  const first = valueOf(await settle(() => openReport(INPUT, openRequest(), deps)), "첫 openReport");
  expect(first.status, "처음 여는 요청은 opened 를 돌려준다").toBe("opened");
  now = plus(firstOpenedAt, { hours: 1 });
  const second = valueOf(await settle(() => openReport(INPUT, openRequest(), deps)), "두 번째 openReport");
  const direct = valueOf(await settle(() => store.markOpened(purchase.id, now)), "markOpened");

  expect(second).toEqual({ status: "opened", sections: EXPECTED_SECTIONS });
  expect(direct).toEqual({ result: "already_opened", openedAt: firstOpenedAt });
  expect(snap(store, purchase.id).openedAt).toEqual(firstOpenedAt);
});

it("TC-open-to-unlock-010 동시에 온 열어보기 요청 둘은 열람 시각 하나를 남긴다", async () => {
  const start = plus(C, { hours: 2 });
  const tickingClock = () => {
    let tick = 0;
    return { now: () => new Date(start.getTime() + tick++) };
  };
  const openPurchase = preOpenPurchase();
  const openStore = createMemoryPurchaseStore([openPurchase]);
  const deps = { store: openStore, clock: tickingClock(), access: allowAllAccess };
  const opens = await Promise.all([
    settle(() => openReport(INPUT, openRequest(), deps)),
    settle(() => openReport(INPUT, openRequest(), deps)),
  ]);

  const markPurchase = preOpenPurchase();
  const markStore = createMemoryPurchaseStore([markPurchase]);
  const markClock = tickingClock();
  const marks = await Promise.all([
    settle(() => markStore.markOpened(markPurchase.id, markClock.now())),
    settle(() => markStore.markOpened(markPurchase.id, markClock.now())),
  ]);

  const expectedOpened = { status: "opened", sections: EXPECTED_SECTIONS };
  const [firstOpen, secondOpen] = opens.map((result, index) => valueOf(result, `${index + 1}번째 openReport`));
  const [firstMark, secondMark] = marks.map((result, index) => valueOf(result, `${index + 1}번째 markOpened`));
  expect(firstOpen).toEqual(expectedOpened);
  expect(secondOpen).toEqual(expectedOpened);
  expect([firstMark?.result, secondMark?.result].sort()).toEqual(["already_opened", "opened"]);
  const openedAts = [firstMark, secondMark].map((mark) => (mark !== undefined && "openedAt" in mark ? mark.openedAt : null));
  expect(openedAts[0]).toEqual(openedAts[1]);
  const firstRead = found(snap(openStore, openPurchase.id).openedAt, "첫 번째 읽은 열람 시각");
  const secondRead = found(snap(openStore, openPurchase.id).openedAt, "두 번째 읽은 열람 시각");
  expect(firstRead).toEqual(secondRead);
});
