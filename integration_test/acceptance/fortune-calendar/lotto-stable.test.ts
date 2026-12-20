// @vitest-environment node
/**
 * 같은 궁합·같은 주의 로또 번호가 기준 시각과 브라우저(세션 P·O)와 스냅숏 유무와 상관없이 같은지 본다.
 * Key 상수는 uxkey:ux.fortune_calendar.01.lotto_line 이고 화면 명세 UXDR-0005 의 이번 주 상세 자리에 나온다.
 * 페이지를 렌더하므로 모듈 대체는 support/module-mocks.ts 머리 주석의 복사용 줄과 같다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { formatLottoLine, LOTTO_SEED_PREFIX, lottoLines } from "@/server/fortune-calendar/lotto";
import { kstWeekKey } from "@/server/fortune-calendar/kst-period";

import { setupWeekPage, textsByKey } from "./support/b09-week-page";
import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry } from "./support/key-check";
import { resetFortuneCalendar, SESSION_O, sessionP, useSession } from "./support/module-mocks";
import { settleRender } from "./support/observe";
import { PAIR_X } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";

vi.setConfig({ testTimeout: 60_000 });
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("./support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("./support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/b09-week-page")).libDbFortuneModule }));

afterEach(resetFortuneCalendar);

const KEY_PAIRS = [{ actual: fcKey("01", "lotto_line"), registry: "uxkey:ux.fortune_calendar.01.lotto_line" }];
const WEEK = "2026-10-12";
const OPENED = purchaseSeed("week-deep", "opened");
const SESSIONS = [
  { label: "세션 P", session: sessionP(["r-x", "m-fc-x"]) },
  { label: "세션 O", session: SESSION_O },
];

const START = kstAt("2026-10-12", "00:00:00");
const END = kstAt("2026-10-18", "23:59:59");

async function lottoTexts(): Promise<string[]> {
  const { html } = await settleRender("match-page", { id: PAIR_X.matchId });
  return textsByKey(html, fcKey("01", "lotto_line"));
}

describe("로또 번호 결정론", () => {
  it("TC-fortune-calendar-013 같은 궁합·같은 주의 로또 번호는 시각과 브라우저가 달라도 같다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    const times = [START, END];

    // 시각마다 저장소 하나를 두고 세션 P·O 가 차례로 렌더한다. 둘째 렌더는 첫 렌더가 남긴 스냅숏을 읽는다.
    const rendered: { label: string; texts: string[] }[] = [];
    for (const at of times) {
      setupWeekPage({ now: at, purchases: [OPENED] });
      for (const { label, session } of SESSIONS) {
        useSession(session);
        rendered.push({ label: `${label} ${at.toISOString()}`, texts: await lottoTexts() });
      }
    }
    // 스냅숏을 지워 본문을 다시 만드는 경우는 같은 구매 행을 새 저장소에 넣어 스냅숏 없이 렌더한다.
    setupWeekPage({ now: START, purchases: [OPENED] });
    rendered.push({ label: "스냅숏 없음", texts: await lottoTexts() });

    const byFunction = times.map((at) => lottoLines(PAIR_X.matchId, kstWeekKey(at)).map(formatLottoLine));
    expect(byFunction.map((lines) => lines.length), "함수가 낸 줄 수").toEqual([5, 5]);
    expect(byFunction[1], "두 시각의 함수 값").toEqual(byFunction[0]);
    for (const { label, texts } of rendered) {
      expect(texts, `${label} 의 lotto_line 텍스트`).toEqual(byFunction[0]);
    }
    expect(rendered, "렌더 수").toHaveLength(5);
    expect(lottoLines(PAIR_X.matchId, WEEK).map(formatLottoLine)).toEqual(byFunction[0]);
    expect(LOTTO_SEED_PREFIX).toBe("fortune-calendar/lotto/v1");
  });
});
