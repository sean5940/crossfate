// @vitest-environment node
/**
 * 열어보기 서비스의 실패 경로를 확인하는 파일이다.
 * 열람 시각 저장이 실패한 요청은 열람 시각을 비워 두고 본문을 내지 않으며 다시 열 수 있다.
 * 오류 코드 다섯 가지는 어느 것도 본문을 담지 않고 열람 시각도 남기지 않는다.
 */

import { expect, it, vi } from "vitest";

import { httpStatusOf, openReport } from "@/server/open-step/open-report";
import type { OpenReportResult } from "@/server/open-step/open-report";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { describeError, found, peek, settle, snap } from "./support/assert-helpers";
import type { Settled } from "./support/assert-helpers";
import { FIXTURE_SUBJECTS, MISSING_SUBJECT_ID } from "./support/fixtures";
import { leakedFragments } from "./support/forbidden";
import { preOpenPurchase } from "./support/purchase-rows";
import { allowAllAccess, denyAllAccess } from "./support/stubs";
import { C, plus } from "./support/times";

process.env.TZ = "UTC";
// server-only 를 비우고 리포트 원천을 가짜로 바꾼다. 접근 판정은 언제나 허용한다.
// 구매 저장소는 이 파일이 deps 로 직접 넘기므로 모듈 대체는 서버 모듈을 불러오기 위한 것이다.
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
const OPENED_AT = plus(C, { hours: 2 });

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

/** 오류면 오류 코드를 돌려주고 열렸으면 "opened" 를 돌려준다. 다섯 결과를 한 줄로 견주려는 용도다. */
const outcomeOf = (result: OpenReportResult): string => (result.status === "error" ? result.code : result.status);

it("TC-open-to-unlock-012 열람 시각 저장이 실패하면 열람 시각이 비고 응답에 본문이 없으며 다시 열 수 있다", async () => {
  const purchase = preOpenPurchase();
  const store = createMemoryPurchaseStore([purchase]);
  const deps = { store, clock: { now: () => OPENED_AT }, access: allowAllAccess };

  store.failNext("markOpened");
  const failed = valueOf(await settle(() => openReport(INPUT, openRequest(), deps)), "저장이 실패하는 openReport");
  const afterFailure = peek(store, purchase.id);
  const retried = valueOf(await settle(() => openReport(INPUT, openRequest(), deps)), "다시 부른 openReport");

  expect(failed).toEqual({ status: "error", code: "store_failed" });
  expect(httpStatusOf(failed)).toBe(500);
  expect(leakedFragments(JSON.stringify(failed))).toEqual([]);
  expect(retried.status, "실패 주입이 걷힌 뒤 다시 열면 열린다").toBe("opened");
  expect(found(afterFailure, "저장 실패 직후의 구매 기록").openedAt).toBeNull();
  expect(snap(store, purchase.id).openedAt).toEqual(OPENED_AT);
});

it("TC-open-to-unlock-017 열어보기 오류 응답은 어느 코드에서도 본문을 담지 않는다", async () => {
  const openable = preOpenPurchase();
  const refunding = preOpenPurchase({ subjectId: FIXTURE_SUBJECTS[PRODUCT][1] });
  const store = createMemoryPurchaseStore([openable, refunding]);
  const deps = { store, clock: { now: () => OPENED_AT }, access: allowAllAccess };
  const call = (input: { product: PremiumProduct; subjectId: string }, withDeps = deps) =>
    settle(() => openReport(input, openRequest(), withDeps));

  const claim = valueOf(await settle(() => store.claimRefund(refunding.id, plus(C, { hours: 1 }))), "claimRefund");
  expect(claim, "환불 처리 중 표시를 먼저 잡아 둔다").toBe("claimed");
  const invalid = valueOf(await call({ product: "other" as PremiumProduct, subjectId: SUBJECT_ID }), "잘못된 입력");
  const denied = valueOf(await call(INPUT, { ...deps, access: denyAllAccess }), "접근 거부");
  const missing = valueOf(await call({ product: PRODUCT, subjectId: MISSING_SUBJECT_ID }), "구매 없음");
  const claimed = valueOf(await call({ product: PRODUCT, subjectId: refunding.subjectId }), "환불 처리 중");
  store.failNext("markOpened");
  const failed = valueOf(await call(INPUT), "저장 실패");

  const results = [invalid, denied, missing, claimed, failed];
  expect(results.map(outcomeOf)).toEqual(["invalid_input", "forbidden", "not_found", "not_openable", "store_failed"]);
  expect(results.map((result) => httpStatusOf(result))).toEqual([400, 403, 404, 409, 500]);
  for (const result of results) {
    expect(result, `${outcomeOf(result)} 응답에 sections 칸이 없어야 한다`).not.toHaveProperty("sections");
    expect(leakedFragments(JSON.stringify(result)), `${outcomeOf(result)} 응답에 본문 문장이 없어야 한다`).toEqual([]);
  }
  expect([snap(store, openable.id).openedAt, snap(store, refunding.id).openedAt]).toEqual([null, null]);
});
