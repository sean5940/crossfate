// @vitest-environment node
/**
 * 운세 달력 인수 테스트가 node 환경에서 기대는 사실을 확인하는 파일이다.
 * server-only 를 대체하면 서버 모듈 여섯을 불러올 수 있는지, now-source·release·person-source·저장소·결제 요청기·결과 생성기·next/headers
 * 대체가 시험이 정한 값을 내는지, 이관 0006 까지 적용한 시험 DB 의 칸과 유일 색인이 맞는지,
 * 임시 디렉터리가 만들어지고 지워지는지, 세 구매 저장소가 같은 seed 로 서고 중복 seed 를 거절하는지를 본다.
 */

import { existsSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { sqliteD1, sqliteD1UpTo, tableColumns } from "@/lib/__tests__/sqliteD1";
import { ownershipCookieHeader } from "@/server/groups/__tests__/fixtures";
import { getPersonSource } from "@/server/fortune-calendar/person-source";
import { getNow } from "@/server/fortune-calendar/now-source";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { getGroupStore } from "@/server/groups/group-store";
import { getResultCreator } from "@/server/groups/result-creator";
import { getPaymentRequester } from "@/server/fortune-calendar/payment-requester";
import { getWeeklyViewStore } from "@/server/metrics/weekly-views";
import { FORTUNE_CALENDAR_PURCHASE_COLUMNS, PURCHASES_PERIOD_UNIQUE_INDEX, getPurchaseStore } from "@/server/purchases/purchase-store";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";

import { cookieHeaderOf } from "../open-to-unlock/support/sessions";
import { PAIR_X } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";
import { TEMP_DIR_PREFIX, createPurchaseWorlds, eachStore } from "./support/purchase-stores";
import { countingRequester, creatorDouble } from "./support/stubs";
import {
  SESSION_O,
  resetFortuneCalendar,
  sessionP,
  useCreator,
  useGroups,
  useNow,
  usePurchases,
  useReleased,
  useRequester,
  useSession,
  useWeeklyViews,
} from "./support/module-mocks";

// 루트 node_modules 에는 server-only·next 가 없고 apps/web 에만 있다. 테스트 계획 4절의 vi.mock("server-only", ...) 꼴은
// 대체 키가 어긋나 "This module cannot be imported from a Client Component module" 로 실패한다. apps/web 쪽 실제 경로로 대체한다.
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

afterEach(resetFortuneCalendar);

describe("env: server-only 대체", () => {
  it("env: server-only 를 대체하면 서버 모듈 여섯이 함수를 내며 불러와진다", async () => {
    const loaded = {
      personSource: (await import("@/server/fortune-calendar/person-source")).getPersonSource,
      nowSource: (await import("@/server/fortune-calendar/now-source")).getNow,
      deepContent: (await import("@/server/fortune-calendar/deep-content")).loadPeriodDeepBody,
      ownership: (await import("@/server/fortune-calendar/ownership")).getOwnershipReader,
      resultCreator: (await import("@/server/groups/result-creator")).getResultCreator,
      paymentRequester: (await import("@/server/fortune-calendar/payment-requester")).getPaymentRequester,
    };

    expect(Object.values(loaded).map((value) => typeof value)).toEqual(Array(6).fill("function"));
  });
});

describe("env: 모듈 대체", () => {
  it("env: useNow 로 정한 시각을 getNow 가 같은 순간으로 낸다", () => {
    useNow(new Date("2026-10-14T12:00:00+09:00"));

    expect(getNow().toISOString()).toBe("2026-10-14T03:00:00.000Z");
  });

  it("env: 시각을 정하지 않고 getNow 를 부르면 던진다", () => {
    expect(() => getNow()).toThrow("useNow");
  });

  it("env: 세 단계를 열면 isPhaseReleased 가 week·year·group 모두 참이다", () => {
    useReleased(["week", "year", "group"]);

    expect(["week", "year", "group"].map((phase) => isPhaseReleased(phase as "week"))).toEqual([true, true, true]);
  });

  it("env: 단계를 열지 않으면 isPhaseReleased 가 세 단계 모두 거짓이다", () => {
    expect(["week", "year", "group"].map((phase) => isPhaseReleased(phase as "week"))).toEqual([false, false, false]);
  });

  it("env: 시각을 정한 뒤 resetFortuneCalendar 를 부르면 다시 시각을 읽을 수 없다", () => {
    useNow(new Date("2026-10-14T12:00:00+09:00"));

    resetFortuneCalendar();

    expect(() => getNow()).toThrow("useNow");
  });

  it("env: 사람 출처 대체는 PAIR_X 의 두 사람을 낸다", async () => {
    const pair = await getPersonSource().pair("m-fc-x");

    expect(pair).toEqual(PAIR_X.pair);
  });

  it("env: 구매·그룹·열람 기록 저장소 대체는 시험이 끼운 저장소를 그대로 낸다", () => {
    const purchases = createMemoryPurchaseStore([]);
    const groups = createMemoryGroupStore();
    const weeklyViews = createMemoryWeeklyViewStore();
    usePurchases(purchases);
    useGroups(groups);
    useWeeklyViews(weeklyViews);

    expect([getPurchaseStore(), getGroupStore(), getWeeklyViewStore()]).toEqual([purchases, groups, weeklyViews]);
    expect(getPurchaseStore()).toBe(purchases);
  });

  it("env: 구매 저장소를 대체해도 원래 모듈의 상수 export 는 그대로 남는다", () => {
    expect(FORTUNE_CALENDAR_PURCHASE_COLUMNS).toEqual(["period_key", "viewer_result_id"]);
    expect(PURCHASES_PERIOD_UNIQUE_INDEX).toBe("purchases_period_uq");
  });

  it("env: 결제 요청기와 결과 생성기 대체는 시험이 끼운 대역을 그대로 낸다", () => {
    const { requester } = countingRequester();
    const { creator } = creatorDouble();
    useRequester(requester);
    useCreator(creator);

    expect(getPaymentRequester()).toBe(requester);
    expect(getResultCreator()).toBe(creator);
  });

  it("env: 결제 요청기를 끼우지 않고 부르면 던진다", () => {
    expect(() => getPaymentRequester()).toThrow("useRequester");
  });
});

describe("env: next/headers 대체와 세션", () => {
  it("env: 세션 P 는 소유 쿠키가 있어 isOwner 가 참이고 세션 O 는 거짓이다", async () => {
    const { isOwner } = await import("@/lib/ownership");

    useSession(sessionP(["r-b"]));
    const asP = await isOwner("r-b");
    useSession(SESSION_O);
    const asO = await isOwner("r-b");

    expect([asP, asO]).toEqual([true, false]);
  });

  it("env: 세션 P 의 쿠키 헤더는 그룹 픽스처 ownershipCookieHeader 가 만든 헤더와 글자 그대로 같다", async () => {
    useSession(SESSION_O);

    const expected = await ownershipCookieHeader(["r-a", "r-b"]);

    expect(cookieHeaderOf(sessionP(["r-a", "r-b"]))).toBe(expected);
  });
});

describe("env: 시험 DB sqliteD1", () => {
  it("env: 이관 0006 까지 적용한 DB 의 weekly_views 칸이 ADR-0008 6절 순서와 같다", async () => {
    const columns = await tableColumns(sqliteD1());

    expect(columns.weekly_views).toEqual(["kind", "target_id", "week_start", "first_viewed_at"]);
  });

  it("env: work_groups 와 group_deep_kept_peers 의 칸이 ADR-0008 6절 순서와 같다", async () => {
    const columns = await tableColumns(sqliteD1());

    expect(columns.work_groups).toEqual(["id", "creator_result_id", "created_at", "next_member_no", "create_request_id"]);
    expect(columns.group_deep_kept_peers).toEqual(["purchase_id", "peer_result_id", "peer_member_no", "content"]);
  });

  it("env: purchases 에 기간 키와 멤버 칸이 마지막 두 칸으로 더해져 있다", async () => {
    // 0006 까지만 적용한 표를 본다. 뒤 이관(0007 global-launch)이 칸을 더 붙여도 이 에픽의 사실은 그대로다.
    const columns = await tableColumns(sqliteD1UpTo(6));

    expect(columns.purchases?.slice(-2)).toEqual(["period_key", "viewer_result_id"]);
  });

  it("env: purchases_period_uq 가 유일 색인으로 sqlite_master 에 있다", async () => {
    const row = await sqliteD1()
      .prepare("select sql from sqlite_master where type = 'index' and name = ?")
      .bind(PURCHASES_PERIOD_UNIQUE_INDEX)
      .first<{ sql: string }>();

    expect(row?.sql).toMatch(/create unique index/i);
  });
});

describe("env: 임시 디렉터리", () => {
  it("env: 파일 저장소용 임시 디렉터리는 만들어진 뒤 dispose 로 지워진다", async () => {
    const [world] = await createPurchaseWorlds([], { kinds: ["file"] });
    const dir = world?.dir ?? "";

    const existedBefore = existsSync(dir);
    world?.dispose();

    expect(dir).toContain(TEMP_DIR_PREFIX);
    expect([existedBefore, existsSync(dir)]).toEqual([true, false]);
  });
});

describe("env: 세 구매 저장소", () => {
  it("env: 같은 seed 로 메모리·D1·파일 저장소가 서고 같은 행을 찾는다", async () => {
    const seed = [purchaseSeed("luck-deep", "preOpen"), purchaseSeed("match-deep", "opened")];
    const found: string[] = [];

    await eachStore(seed, async (world) => {
      const luck = await world.store.findBySubject("luck-deep", "r-x");
      const match = await world.store.findBySubject("match-deep", "m-fc-x");
      found.push(`${world.kind}:${luck?.id}:${match?.id}`);
    });

    expect(found).toEqual(["memory:" + seed.map((row) => row.id).join(":"), "d1:" + seed.map((row) => row.id).join(":"), "file:" + seed.map((row) => row.id).join(":")]);
  });

  it("env: 같은 기간 환불 안 된 행이 둘인 seed 는 세 저장소를 만들기 전에 거절된다", async () => {
    const seed = [purchaseSeed("week-deep", "preOpen"), purchaseSeed("week-deep", "opened")];

    await expect(createPurchaseWorlds(seed)).rejects.toThrow("환불 안 된 행이 둘이다");
  });
});
