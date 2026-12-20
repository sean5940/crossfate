// @vitest-environment node
/**
 * TC-fortune-calendar-041: 같은 요청 id 로 다시 온 만들기·들어오기는 그룹·멤버를 하나 더 만들지 않고 서버가 받은 요청은 한 번이다.
 * 만들기는 차례로 둘과 동시에 둘, 들어오기는 차례로 둘을 route handler 로 보낸다. 이어서 처리 중 위젯 시험과 같은 화면 흐름
 * (누른 뒤 응답 전에 같은 자리를 세 번 더 누름)을 `fetch` 가 route handler 를 부르도록 이어 돌린다.
 * 화면 흐름은 jsdom 창을 직접 만들어(support/b15-dom.ts) 누른다. 그룹 저장소는 메모리 구현이다.
 *
 * Key 는 레지스트리와 먼저 맞춘다. 눌러 보는 요소만 적었다.
 *   uxkey:ux.fortune_calendar.05.create_button  uxkey:ux.fortune_calendar.06.birth_input  uxkey:ux.fortune_calendar.06.join_button
 *   uxkey:ux.fortune_calendar.07.leave_button  uxkey:ux.fortune_calendar.07.delete_button  uxkey:ux.fortune_calendar.07.confirm_ok
 * 문구는 시험이 읽지 않고 화면에 그대로 넘기는 구현의 한국어 상수다(UXDR-0007). 문구 정본 대조는 실패·오프라인 위젯 시험(test/acceptance/fortune-calendar/group-action-failure.test.tsx)이 맡는다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GroupActions } from "@/components/fortune-calendar/GroupActions";
import { GroupArea } from "@/components/fortune-calendar/GroupArea";
import { JoinForm } from "@/components/fortune-calendar/JoinForm";
import { GROUP_AREA_MESSAGES_KO, GROUP_PAGE_MESSAGES_KO, JOIN_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { fixtureJoinForm } from "@/server/groups/__tests__/fixtures";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { stubFetch } from "../open-to-unlock/support/fetch-swap";
import { React } from "../open-to-unlock/support/web-modules";

import { bodyForRoute, keyedIn, tick, withDom } from "./support/b15-dom";
import { asMember, memoryGroupWorld, postCreate, postJoin } from "./support/b15-groups";
import type { GroupSeed } from "./support/b15-groups";
import { kstAt } from "./support/dates";
import { GROUP_IDS, groupPersonSource } from "./support/groups";
import { expectKeysEqualRegistry } from "./support/key-check";
import {
  resetFortuneCalendar,
  useCreator,
  useGroups,
  useNow,
  usePersons,
  usePurchases,
  useReleased,
} from "./support/module-mocks";
import { creatorDouble } from "./support/stubs";

// 루트에는 server-only·next 가 없어 apps/web 쪽 실제 경로로 대체한다(module-mocks.ts 머리 주석).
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

const KEY_PAIRS = [
  { actual: fcKey("05", "create_button"), registry: "uxkey:ux.fortune_calendar.05.create_button" },
  { actual: fcKey("06", "birth_input"), registry: "uxkey:ux.fortune_calendar.06.birth_input" },
  { actual: fcKey("06", "join_button"), registry: "uxkey:ux.fortune_calendar.06.join_button" },
  { actual: fcKey("07", "leave_button"), registry: "uxkey:ux.fortune_calendar.07.leave_button" },
  { actual: fcKey("07", "delete_button"), registry: "uxkey:ux.fortune_calendar.07.delete_button" },
  { actual: fcKey("07", "confirm_ok"), registry: "uxkey:ux.fortune_calendar.07.confirm_ok" },
] as const;

const G = GROUP_IDS.G;
const BIRTH = { year: 1996, month: 8, day: 9 } as const;

beforeEach(() => {
  useNow(kstAt("2027-03-02", "12:00:00"));
  useReleased(["week", "year", "group"]);
  usePurchases(createMemoryPurchaseStore([]));
  usePersons(groupPersonSource());
});

type ActionKey = "create" | "join" | "leave" | "delete";

interface FlowSpec {
  key: ActionKey;
  seeds: readonly GroupSeed[];
  cookieOf: readonly string[];
  /** 화면을 그린다. */
  show(rtl: typeof import("@testing-library/react")): { container: HTMLElement };
  /** 첫 조작이다(나가기·지우기는 확인까지). */
  press(rtl: typeof import("@testing-library/react"), container: HTMLElement): void;
  /** 응답 전에 같은 자리를 한 번 더 누른다. */
  pressAgain(rtl: typeof import("@testing-library/react"), container: HTMLElement): void;
  /** 서버 상태가 한 번만 바뀌었는지 읽는다. */
  changed(store: Awaited<ReturnType<typeof memoryGroupWorld>>["store"]): Promise<unknown>;
  expectedChange: unknown;
}

const click = (rtl: typeof import("@testing-library/react"), container: HTMLElement, screen: string, element: string): void => {
  const target = keyedIn<HTMLElement>(container, screen, element);
  if (target !== null) rtl.fireEvent.click(target);
};

const FLOWS: readonly FlowSpec[] = [
  {
    key: "create",
    seeds: [],
    cookieOf: ["r-a"],
    show: (rtl) => rtl.render(React.createElement(GroupArea, { resultId: "r-a", locale: "ko", links: [], messages: GROUP_AREA_MESSAGES_KO })),
    press: (rtl, container) => click(rtl, container, "05", "create_button"),
    pressAgain: (rtl, container) => click(rtl, container, "05", "create_button"),
    changed: async (store) => (await store.listGroupsOfResult("r-a")).length,
    expectedChange: 1,
  },
  {
    key: "join",
    seeds: [{ groupId: G, creator: "r-a", others: [] }],
    cookieOf: [],
    show: (rtl) => rtl.render(React.createElement(JoinForm, { groupId: G, locale: "ko", messages: JOIN_MESSAGES_KO })),
    press: (rtl, container) => {
      const input = keyedIn<HTMLInputElement>(container, "06", "birth_input");
      if (input !== null) rtl.fireEvent.change(input, { target: { value: "1996-08-09" } });
      click(rtl, container, "06", "join_button");
    },
    pressAgain: (rtl, container) => click(rtl, container, "06", "join_button"),
    changed: async (store) => store.countMembers(G),
    expectedChange: 2,
  },
  {
    key: "leave",
    seeds: [{ groupId: G, creator: "r-a", others: ["r-b"] }],
    cookieOf: ["r-b"],
    show: (rtl) =>
      rtl.render(React.createElement(GroupActions, { groupId: G, isCreatorMember: false, isLastMember: false, viewerHasKeepablePurchase: false, messages: GROUP_PAGE_MESSAGES_KO })),
    press: (rtl, container) => {
      click(rtl, container, "07", "leave_button");
      click(rtl, container, "07", "confirm_ok");
    },
    pressAgain: (rtl, container) => click(rtl, container, "07", "leave_button"),
    changed: async (store) => store.countMembers(G),
    expectedChange: 1,
  },
  {
    key: "delete",
    seeds: [{ groupId: G, creator: "r-a", others: ["r-b"] }],
    cookieOf: ["r-a"],
    show: (rtl) =>
      rtl.render(React.createElement(GroupActions, { groupId: G, isCreatorMember: true, isLastMember: false, viewerHasKeepablePurchase: false, messages: GROUP_PAGE_MESSAGES_KO })),
    press: (rtl, container) => {
      click(rtl, container, "07", "delete_button");
      click(rtl, container, "07", "confirm_ok");
    },
    pressAgain: (rtl, container) => click(rtl, container, "07", "delete_button"),
    changed: async (store) => (await store.findGroup(G)) === null,
    expectedChange: true,
  },
];

function routeOf(pathname: string): ActionKey | null {
  if (pathname === "/api/groups") return "create";
  if (/^\/api\/groups\/[^/]+\/join$/.test(pathname)) return "join";
  if (/^\/api\/groups\/[^/]+\/leave$/.test(pathname)) return "leave";
  if (/^\/api\/groups\/[^/]+\/delete$/.test(pathname)) return "delete";
  return null;
}

/** 화면의 `fetch` 를 route handler 로 잇고 응답을 풀어 줄 때까지 붙잡는다. 서버가 받은 요청을 종류별로 센다. */
async function runFlow(spec: FlowSpec) {
  const made = await memoryGroupWorld(spec.seeds);
  useGroups(made.store);
  const creator = creatorDouble();
  useCreator(creator.creator);
  const cookie = asMember(spec.cookieOf);
  const received: Record<ActionKey, number> = { create: 0, join: 0, leave: 0, delete: 0 };
  let finished = 0;
  let answered = true;
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  const outcome = await withDom(async ({ rtl }) => {
    stubFetch(async (input, init) => {
      const url = new URL(input instanceof Request ? input.url : String(input), "http://localhost");
      const key = routeOf(url.pathname);
      if (key === null) throw new TypeError(`시험이 모르는 주소다: ${url.pathname}`);
      received[key] += 1;
      await gate;
      const headers = new Headers(init?.headers);
      if (cookie !== null) headers.set("cookie", cookie);
      const request = new Request(url, { method: "POST", headers, body: bodyForRoute(init?.body) });
      const id = url.pathname.split("/")[3] ?? "";
      const ctx = { params: Promise.resolve({ id }) };
      const response =
        key === "create"
          ? await (await import("@/app/api/groups/route")).POST(request)
          : key === "join"
            ? await (await import("@/app/api/groups/[id]/join/route")).POST(request, ctx)
            : key === "leave"
              ? await (await import("@/app/api/groups/[id]/leave/route")).POST(request, ctx)
              : await (await import("@/app/api/groups/[id]/delete/route")).POST(request, ctx);
      finished += 1;
      return response;
    });
    const { container } = spec.show(rtl);
    spec.press(rtl, container);
    for (let index = 0; index < 3; index += 1) spec.pressAgain(rtl, container);
    await tick(30);
    release();
    await rtl
      .waitFor(() => expect(finished).toBeGreaterThanOrEqual(1), { timeout: 5000 })
      .catch(() => {
        answered = false;
      });
    await tick(30);
    return null;
  });
  return { drawn: outcome, answered, received, changed: await spec.changed(made.store), creates: creator.creates.length };
}

it("TC-fortune-calendar-041 같은 요청 id 로 다시 온 만들기·들어오기는 그룹·멤버를 하나 더 만들지 않고 서버가 받은 요청은 한 번이다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);

  // 만들기를 같은 요청 id 로 차례로 둘 보낸다. 그룹 행은 하나이고 두 응답의 그룹 id 가 같다.
  const sequential = await memoryGroupWorld([]);
  useGroups(sequential.store);
  const createCookie = asMember(["r-a"]);
  const body = { resultId: "r-a", requestId: "c-seq", locale: "ko" };
  const first = await postCreate(body, createCookie);
  const second = await postCreate(body, createCookie);
  expect(first.status, "차례 만들기 첫 응답 상태").toBe(200);
  expect(second.status, "차례 만들기 둘째 응답 상태").toBe(200);
  expect(await sequential.store.listGroupsOfResult("r-a"), "차례 만들기 뒤 그룹 행").toHaveLength(1);
  expect(second.json?.groupId, "차례 만들기 두 응답의 그룹 id").toBe(first.json?.groupId);

  // 같은 요청 id 둘을 동시에 보내도 같다.
  const concurrent = await memoryGroupWorld([]);
  useGroups(concurrent.store);
  const [left, right] = await Promise.all([postCreate({ ...body, requestId: "c-par" }, createCookie), postCreate({ ...body, requestId: "c-par" }, createCookie)]);
  expect(left.status, "동시 만들기 한쪽 응답 상태").toBe(200);
  expect(right.status, "동시 만들기 다른쪽 응답 상태").toBe(200);
  expect(await concurrent.store.listGroupsOfResult("r-a"), "동시 만들기 뒤 그룹 행").toHaveLength(1);
  expect(right.json?.groupId, "동시 만들기 두 응답의 그룹 id").toBe(left.json?.groupId);

  // 들어오기를 같은 요청 id 로 둘 보낸다. 멤버는 하나만 늘고 결과 id 가 같으며 둘째 응답에도 Set-Cookie 가 있다. 둘째는 결과를 다시 만들지 않는다.
  const joining = await memoryGroupWorld([{ groupId: G, creator: "r-a", others: [] }]);
  useGroups(joining.store);
  const creator = creatorDouble();
  useCreator(creator.creator);
  const before = await joining.store.countMembers(G);
  const joinOnce = await postJoin(G, fixtureJoinForm({ requestId: "j-same", locale: "ko", birth: BIRTH }));
  const joinTwice = await postJoin(G, fixtureJoinForm({ requestId: "j-same", locale: "ko", birth: BIRTH }));
  expect(joinOnce.status, "들어오기 첫 응답 상태").toBe(200);
  expect(joinTwice.status, "들어오기 둘째 응답 상태").toBe(200);
  expect(await joining.store.countMembers(G), "들어오기 뒤 멤버 수").toBe(before + 1);
  expect(joinTwice.json?.resultId, "들어오기 두 응답의 결과 id").toBe(joinOnce.json?.resultId);
  expect(joinTwice.setCookie, "들어오기 둘째 응답 Set-Cookie").not.toBeNull();
  expect(creator.creates, "들어오기에서 결과를 만든 횟수").toHaveLength(1);

  // 화면 흐름: 동작마다 누르고 응답 전에 세 번 더 눌러도 서버가 받은 요청은 한 번이고 서버 상태는 한 번만 바뀐다.
  for (const spec of FLOWS) {
    const flow = await runFlow(spec);
    expect(flow.drawn.ok, `[${spec.key}] 화면을 그리지 못했다: ${flow.drawn.ok ? "" : String((flow.drawn as { thrown: unknown }).thrown)}`).toBe(true);
    expect(flow.answered, `[${spec.key}] 응답이 시한 안에 끝나지 않았다`).toBe(true);
    expect(flow.received, `[${spec.key}] 서버가 받은 요청 수`).toEqual({ create: 0, join: 0, leave: 0, delete: 0, [spec.key]: 1 });
    expect(flow.changed, `[${spec.key}] 서버 상태 변화`).toEqual(spec.expectedChange);
    if (spec.key === "join") expect(flow.creates, "화면 들어오기에서 결과를 만든 횟수").toBe(1);
  }
});
