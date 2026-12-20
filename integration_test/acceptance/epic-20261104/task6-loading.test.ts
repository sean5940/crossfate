// @vitest-environment node
/**
 * TASK-6(통합 흐름) 몫 TC-046 이다. 저장소 읽기가 2초 늦어도 화면마다 1초 안에 로딩 표시가 첫 조각에 실린다.
 *
 * - 화면 다섯: 결과, 결제(luck-deep 은 결과 아이디, match-deep 은 궁합 아이디), 초대, 궁합.
 *   `streamRouteForTest` 에 상품 칸이 없어 결제 두 번은 대상 아이디로 상품을 나눠 부른다.
 * - 첫 조각에는 로딩 표시만 있어야 한다. 유형 이름·가격·결과 아이디 같은 데이터가 먼저 나가면 로딩 화면이 데이터를 알고 있다는 뜻이다.
 * - 끝까지 읽은 HTML 에는 그 화면의 본문 Key 가 있어야 한다. 늦은 데이터가 끝내 그려지는지 본다.
 * - 이 파일의 시험은 TASK-6 이 구현하기 전에는 모두 실패하는 것이 정상이다.
 */

import { JSDOM } from "jsdom";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetEpicContext } from "./support/context";
import { CHECKOUT_COPY, INVITE_COPY, MATCH_COPY, RESULT_COPY } from "./support/copy";
import { renderStreamDocument } from "./support/dom";
import { createLockedMatch, resetFixtureWorld } from "./support/fixtures";
import { RESULT_BODY_KEY, RESULT_LOADING_KEY, TYPE_NAME_KEY, byKey, epicKey } from "./support/keys";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("./support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.setConfig({ testTimeout: 15_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(resetEpicContext);

type Route = "result" | "checkout" | "invite" | "match";

interface LoadingCase {
  name: string;
  route: Route;
  subject: "result" | "match" | "invite";
  loadingKey: string;
  loadingText: string;
  bodyKey: string;
}

const CASES: readonly LoadingCase[] = [
  { name: "결과", route: "result", subject: "result", loadingKey: RESULT_LOADING_KEY, loadingText: RESULT_COPY.ko.loading, bodyKey: RESULT_BODY_KEY },
  { name: "luck-deep 결제", route: "checkout", subject: "result", loadingKey: epicKey("04.loading_indicator"), loadingText: CHECKOUT_COPY.loading, bodyKey: epicKey("04.checkout_block") },
  { name: "match-deep 결제", route: "checkout", subject: "match", loadingKey: epicKey("04.loading_indicator"), loadingText: CHECKOUT_COPY.loading, bodyKey: epicKey("04.checkout_block") },
  { name: "초대", route: "invite", subject: "invite", loadingKey: epicKey("06.loading_indicator"), loadingText: INVITE_COPY.loading, bodyKey: epicKey("06.invite_form") },
  { name: "궁합", route: "match", subject: "match", loadingKey: epicKey("07.loading_indicator"), loadingText: MATCH_COPY.ko.loading, bodyKey: epicKey("07.type_cards") },
];

/** 결과 화면의 `type_name` 글이다. 로딩 첫 조각에 이 글이 있으면 데이터가 먼저 나간 것이다. */
async function p1TypeName(resultId: string): Promise<string> {
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  const rendered = await renderStreamDocument(await resultPageElement("ko", resultId));
  const name = (byKey(rendered.document, TYPE_NAME_KEY)?.textContent ?? "").replace(/\s+/g, " ").trim();
  rendered.close();
  return name;
}

describe("불러오는 중 표시", () => {
  for (const loading of CASES) {
    it(`TC-epic-20261104-046 ${loading.name} 화면은 저장소가 2초 늦어도 1초 안에 로딩 표시가 첫 조각에 실리고 본문은 끝내 그려진다`, async () => {
      const { resultId, inviteId, matchId } = await createLockedMatch();
      const typeName = await p1TypeName(resultId);
      expect(typeName, "결과 화면 type_name 글").not.toBe("");
      const subjectId = { result: resultId, match: matchId, invite: inviteId }[loading.subject];
      const { streamRouteForTest } = await import("@/test-support/epic-20261104");

      const streamed = await streamRouteForTest({ route: loading.route, locale: "ko", subjectId, storeDelayMs: 2000 });

      expect(streamed.firstChunkAtMs, "첫 조각이 나온 시각(ms)").toBeLessThan(1000);
      const first = new JSDOM(streamed.firstChunkHtml).window.document;
      const indicator = byKey(first, loading.loadingKey);
      expect(indicator, `첫 조각의 로딩 표시 ${loading.loadingKey}`).not.toBeNull();
      expect(indicator?.getAttribute("role"), "로딩 표시 role").toBe("status");
      expect((indicator?.textContent ?? "").replace(/\s+/g, " ").trim(), "로딩 표시 글").toBe(loading.loadingText);
      // TC 원문 범위(유형 이름·가격·결과 아이디)다. 초대·궁합·match-deep 결제 화면은 자기 대상이 아닌 결과 아이디가 나오는지도 함께 본다.
      const dataLeaks = [typeName, "1,000원", resultId].filter((text) => streamed.firstChunkHtml.includes(text));
      expect(dataLeaks, "첫 조각에 먼저 나간 데이터").toEqual([]);

      const full = new JSDOM(streamed.fullHtml).window.document;
      expect(byKey(full, loading.bodyKey), `끝까지 읽은 HTML 의 본문 ${loading.bodyKey}`).not.toBeNull();
    });
  }
});
