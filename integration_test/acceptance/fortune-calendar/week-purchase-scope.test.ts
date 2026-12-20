// @vitest-environment node
/**
 * 이번 주 상세 구매가 다른 주·match-deep·다른 궁합을 열지 않는지 본다. TC-fortune-calendar-011.
 *
 * 부정 단언(다른 주의 본문이 없다)이 금지 목록이 비어 거짓 통과하지 않게, 대조군을 맨 앞에 둔다.
 * 같은 상태에서 산 주(2026-10-12)의 금지 목록은 응답에 보여야 한다. 이 시험은 Key·메시지 상수를 쓰지 않아 먼저 대조하는 단언이 없다.
 * match-deep 본문은 open-to-unlock 시험의 ADR-0001 픽스처 리포트 문장이다.
 * 경우마다 구매 저장소를 새로 만든다. 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { getMatchWeekView } from "@/server/fortune-calendar/match-week-view";

import { FIXTURE_SUBJECTS, fixtureReport } from "../open-to-unlock/support/fixtures";
import { buildForbiddenSentences } from "../open-to-unlock/support/forbidden";
import { prepareStores, renderMatchPage } from "./support/b07-page";
import { valueOf, weekForbidden } from "./support/b08-week-deep";
import { kstAt } from "./support/dates";
import { leakedIn } from "./support/forbidden";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle, settleRender } from "./support/observe";
import { PAIR_X, PAIR_X_Y } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";

vi.setConfig({ testTimeout: 60_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("./support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("./support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("./support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("./support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));

afterEach(resetFortuneCalendar);

const OPEN_TO_UNLOCK_SECTION_BODY = "ux.open_to_unlock.02.section_body";

function matchDeepFixtureSentences(): string[] {
  const report = fixtureReport("match-deep", FIXTURE_SUBJECTS["match-deep"][0]);
  return buildForbiddenSentences(report === null ? [] : [report]);
}

describe("이번 주 상세 구매의 범위", () => {
  it("TC-fortune-calendar-011 이번 주 상세 구매는 다른 주·match-deep·다른 궁합을 열지 않는다", async () => {
    // 대조군: 산 주를 연 구매로 보는 같은 날(2026-10-14)에는 산 주(2026-10-12)의 금지 목록이 응답에 보인다
    const week12 = valueOf(await settle(() => weekForbidden("m-fc-x", PAIR_X.pair, "2026-10-12")), "m-fc-x 2026-10-12 금지 목록");
    prepareStores({ now: kstAt("2026-10-14"), purchases: [purchaseSeed("week-deep", "opened")] });
    const control = await renderMatchPage();
    expect(leakedIn(week12, control.html).length, "대조군: 산 주의 금지 목록이 응답에 보여야 한다").toBeGreaterThan(0);

    const week19 = valueOf(await settle(() => weekForbidden("m-fc-x", PAIR_X.pair, "2026-10-19")), "m-fc-x 2026-10-19 금지 목록");
    const matchDeepSentences = matchDeepFixtureSentences();
    expect(matchDeepSentences.length, "match-deep 픽스처 문장 수").toBeGreaterThan(0);

    // (가) 2026-10-12 주만 연 구매, 기준 시각 2026-10-21
    const nowA = kstAt("2026-10-21");
    prepareStores({ now: nowA, purchases: [purchaseSeed("week-deep", "opened")] });
    const viewA = valueOf(await settle(() => getMatchWeekView("m-fc-x", nowA)), "getMatchWeekView(가)");
    const pageA = await renderMatchPage();
    expect(viewA?.current.kind).toBe("not_bought");
    expect(leakedIn(week19, pageA.html)).toEqual([]);
    expect(leakedIn(matchDeepSentences, pageA.html)).toEqual([]);
    expect(pageA.html).not.toContain(OPEN_TO_UNLOCK_SECTION_BODY);

    // (나) match-deep 만 연 구매, 기준 시각 2026-10-14
    const nowB = kstAt("2026-10-14");
    prepareStores({ now: nowB, purchases: [purchaseSeed("match-deep", "opened")] });
    const viewB = valueOf(await settle(() => getMatchWeekView("m-fc-x", nowB)), "getMatchWeekView(나)");
    const pageB = await renderMatchPage();
    expect(viewB?.current.kind).toBe("not_bought");
    expect(leakedIn(week12, pageB.html)).toEqual([]);

    // (다) (가) 상태에서 같은 두 사람의 다른 궁합 m-fc-y
    const week12Y = valueOf(await settle(() => weekForbidden("m-fc-y", PAIR_X_Y.pair, "2026-10-12")), "m-fc-y 2026-10-12 금지 목록");
    prepareStores({ now: nowA, purchases: [purchaseSeed("week-deep", "opened")] });
    const viewC = valueOf(await settle(() => getMatchWeekView("m-fc-y", nowA)), "getMatchWeekView(다)");
    const pageC = await settleRender("match-page", { id: "m-fc-y" });
    expect(viewC?.current.kind).toBe("not_bought");
    expect(viewC?.pastWeeks).toEqual([]);
    expect(leakedIn(week12Y, pageC.html)).toEqual([]);
    expect(leakedIn(week12, pageC.html)).toEqual([]);
  });
});
