// @vitest-environment node
/**
 * 사지 않은 주의 상세 풀이·데이트 코스·로또 번호가 궁합 쪽 보호 경로 어느 응답에도 없는지 본다.
 * 경우 넷(구매 없음·결제 확인 전·환불됨·열기 전)을 세션 P·O 에서 돌고 경우·세션·호출마다 저장소를 새로 seed 하고 읽기 감시를 0 으로 되돌린다.
 * 열기 전 경우의 열어보기는 산 사람이 여는 단계라 두 세션 모두 200·opened 를 받는 것이 맞으므로 금지 목록 단언에서 빼고 상태만 본다.
 * 이 파일은 Key 나 메시지 상수를 쓰지 않아 먼저 대조할 것이 없다. 화면 명세는 UXDR-0005 이고 응답 원문과 HTML 글자만 견준다.
 * 스텁 위에서는 금지 목록 재료가 비어 있어 누출 0건이 저절로 통과한다. 그래서 금지 조각이 하나 이상이라는 확인과
 * 연 구매로 바꾸면 궁합 페이지에 금지 조각이 보인다는 대조군을 가장 먼저 단언한다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { formatLottoLine } from "@/server/fortune-calendar/lotto";
import { httpStatusOfPeriodOpen, openPeriodDeep } from "@/server/fortune-calendar/open-period-deep";
import { computeWeeklyBasis } from "@/server/fortune-calendar/weekly-basis";
import { weeklyDeepSections, weeklyLine } from "@/server/fortune-calendar/weekly-content";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { matchCalls } from "./support/b10-guarded";
import { setupWeekPage } from "./support/b09-week-page";
import { kstAt } from "./support/dates";
import { buildPeriodForbidden, leakedIn, MIN_FRAGMENT_LENGTH, splitSentences } from "./support/forbidden";
import type { PeriodForbidden } from "./support/forbidden";
import { resetFortuneCalendar, SESSION_O, sessionP, useNow, useReleased, useSession } from "./support/module-mocks";
import { settle, settleRender } from "./support/observe";
import { PAIR_X } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";
import { isolatedCase, watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";
import { stubFetchBlockExternal } from "../open-to-unlock/support/fetch-swap";

vi.setConfig({ testTimeout: 120_000 });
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
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/b09-week-page")).libDbFortuneModule }));

const NOW = kstAt("2026-10-14");
const WEEK = "2026-10-12";
const MATCH_ID = PAIR_X.matchId;

let watch: DeepReadWatch;

beforeEach(() => {
  watch = watchDeepReads();
});

afterEach(() => {
  watch.restore();
  vi.unstubAllGlobals();
  resetFortuneCalendar();
});

interface CaseDef {
  name: string;
  seed: readonly PurchaseRecord[];
  /** 열기 전 경우만 열어보기가 200 을 받는다. */
  opensOk: boolean;
}

const CASES: readonly CaseDef[] = [
  { name: "구매 없음", seed: [], opensOk: false },
  { name: "결제 확인 전", seed: [purchaseSeed("week-deep", "pending")], opensOk: false },
  { name: "환불됨", seed: [purchaseSeed("week-deep", "refunded")], opensOk: false },
  { name: "열기 전", seed: [purchaseSeed("week-deep", "preOpen")], opensOk: true },
];

const SESSIONS = [
  { name: "세션 P", session: sessionP(["r-x", MATCH_ID]) },
  { name: "세션 O", session: SESSION_O },
];

/** 금지 목록 재료는 구현 함수로 얻는다. 무료로 보이는 문장은 같은 응답에 보이는 한 줄 운세다. */
function forbiddenParts() {
  const sections = weeklyDeepSections(PAIR_X.pair, MATCH_ID, WEEK);
  return {
    sections,
    parts: {
      prose: [sections.reading],
      exact: [sections.dateCourse.text, ...sections.lotto.map(formatLottoLine), ...sections.lotto.map((line) => JSON.stringify(line))],
      free: [weeklyLine(computeWeeklyBasis(PAIR_X.pair, WEEK))].filter((text) => text !== ""),
    },
  };
}

async function openedPageLeaks(forbidden: PeriodForbidden, session: (typeof SESSIONS)[number]): Promise<string[]> {
  setupWeekPage({ now: NOW, purchases: [purchaseSeed("week-deep", "opened")], session: session.session });
  const { html } = await settleRender("match-page", { id: MATCH_ID });
  return leakedIn(forbidden, html);
}

describe("이번 주 상세 누출 막기", () => {
  it("TC-fortune-calendar-004 사지 않은 주의 상세 풀이·데이트 코스·로또 번호는 보호 경로 어느 응답에도 없다", async () => {
    const { sections, parts } = forbiddenParts();
    expect(
      splitSentences(sections.reading).filter((sentence) => sentence.length >= MIN_FRAGMENT_LENGTH).length,
      "상세 풀이에서 나온 금지 조각",
    ).toBeGreaterThan(0);
    expect(sections.dateCourse.text, "데이트 코스 문장").not.toBe("");
    expect(sections.lotto, "로또 줄").toHaveLength(5);
    const built = await settle(() => buildPeriodForbidden("week-deep", parts));
    expect(built.ok, "금지 목록 조각이 상품마다 하나 이상").toBe(true);
    if (!built.ok) return;
    const forbidden = built.value;
    expect(forbidden.fragments.length).toBeGreaterThan(0);

    for (const session of SESSIONS) {
      expect(await openedPageLeaks(forbidden, session), `연 구매로 바꾸면 ${session.name} 궁합 페이지에 금지 조각이 보인다`).not.toEqual([]);
    }

    const blocked = stubFetchBlockExternal();
    const violations: string[] = [];
    let calls = 0;
    for (const testCase of CASES) {
      const expectedOpenStatus = await settle(async () => {
        const fresh = createMemoryPurchaseStore(testCase.seed);
        const result = await openPeriodDeep({ product: "week-deep", subjectId: MATCH_ID, periodKey: WEEK }, null, {
          store: fresh,
          clock: { now: () => NOW },
          owners: { ownedResultIds: async () => [] },
          groups: createMemoryGroupStore({}),
        });
        return httpStatusOfPeriodOpen(result);
      });
      for (const { name: sessionName, session } of SESSIONS) {
        for (const probe of matchCalls({ matchId: MATCH_ID, week: WEEK }, session)) {
          isolatedCase(watch, { purchases: testCase.seed });
          useNow(NOW);
          useReleased(["week", "year", "group"]);
          useSession(session);
          const where = `${testCase.name} ${sessionName} ${probe.route}(${probe.label})`;
          const outcome = await settle(probe.call);
          const text = outcome.ok ? outcome.value.text : String(outcome.thrown);
          const status = outcome.ok ? outcome.value.status : null;
          calls += 1;

          const isOpenCall = probe.route === "fortune-calendar-open";
          if (isOpenCall && testCase.opensOk) {
            if (status !== 200 || !text.includes("opened")) violations.push(`${where}: 열어보기가 200 opened 가 아니다(상태 ${status})`);
            continue;
          }
          const leaked = leakedIn(forbidden, text);
          if (leaked.length > 0) violations.push(`${where}: 금지 조각 ${leaked.length}건`);
          const reads = watch.counts().loadPeriodDeepBody;
          if (reads > 0) violations.push(`${where}: loadPeriodDeepBody ${reads}회`);
          if (isOpenCall) {
            const expected = expectedOpenStatus.ok ? expectedOpenStatus.value : null;
            if (status === null || ![404, 409].includes(status) || status !== expected) {
              violations.push(`${where}: 열어보기 상태 ${status} (404 또는 409 이고 ${expected} 와 같아야 한다)`);
            }
            if (/"body"\s*:/.test(text)) violations.push(`${where}: 열어보기 응답에 본문 칸이 있다`);
          }
        }
      }
    }

    expect(blocked.blocked, "밖으로 나간 요청").toEqual([]);
    expect(calls, "돈 호출 수").toBe(CASES.length * SESSIONS.length * 8);
    expect(violations, "새거나 어긋난 경로").toEqual([]);
  });
});
