// @vitest-environment node
/**
 * 그룹 페이지가 클라이언트 컴포넌트에 함수 값을 props 로 넘기지 않는지 본다.
 * 서버 컴포넌트가 클라이언트 컴포넌트로 함수를 넘기면 RSC 직렬화가 던져 workerd 에서 페이지가 "This page couldn't load" 로 떨어진다
 * (브라우저 pageerror 는 Minified React error #441). jsdom 렌더는 함수를 그대로 넘겨 이 결함을 못 잡으므로 페이지가 낸 요소 나무를 직접 걷는다.
 * 클라이언트 컴포넌트는 `components/fortune-calendar` 에서 첫 줄이 `"use client"` 인 파일의 export 로 모은다. 새 클라이언트 부품도 저절로 검사에 든다.
 * 서버 모듈 대체 머리는 궁합 페이지 시험(`server/fortune-calendar/match-page-week-gate.test.ts`)과 같다.
 */

import { readdirSync, readFileSync } from "node:fs";
import { isValidElement } from "react";
import type { ReactElement } from "react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as groupView from "@/server/groups/group-view";
import type { GroupView } from "@/server/groups/group-view";

const { ACCEPTANCE } = vi.hoisted(() => {
  process.env.ENABLED_LOCALES = "ko,en,ja,zh-hant,zh-hans,th,vi,id,ar";
  return { ACCEPTANCE: new URL("../../../../integration_test/acceptance/", import.meta.url).pathname };
});
vi.setConfig({ testTimeout: 60_000 }); // 첫 페이지 호출이 페이지 모듈 전체를 불러온다
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextCacheModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).libDbModule,
}));

const GROUP_ID = "g-client-props";
const COMPONENTS_DIR = new URL("../../components/fortune-calendar/", import.meta.url);

type PageModule = {
  default: (props: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ year?: string; paid?: string }> }) => Promise<ReactElement>;
};

/** 첫 줄이 "use client" 인 부품 파일의 export 함수를 모은다. 이름은 실패 메시지에 쓴다. */
async function clientComponents(): Promise<Map<unknown, string>> {
  const found = new Map<unknown, string>();
  for (const file of readdirSync(COMPONENTS_DIR).filter((name) => name.endsWith(".tsx"))) {
    const source = readFileSync(new URL(file, COMPONENTS_DIR), "utf8");
    if (!source.trimStart().startsWith('"use client"')) continue;
    const exported = (await import(/* @vite-ignore */ new URL(file, COMPONENTS_DIR).pathname)) as Record<string, unknown>;
    for (const [name, value] of Object.entries(exported)) if (typeof value === "function") found.set(value, name);
  }
  return found;
}

/** 값 안의 함수 칸 경로를 모은다. React 요소는 따로 걷는 대상이라 들어가지 않는다. */
function functionPaths(value: unknown, path: string, out: string[] = []): string[] {
  if (typeof value === "function") out.push(path);
  else if (Array.isArray(value)) value.forEach((item, index) => functionPaths(item, `${path}[${index}]`, out));
  else if (value !== null && typeof value === "object" && !isValidElement(value) && !(value instanceof Date)) {
    for (const [key, inner] of Object.entries(value)) functionPaths(inner, `${path}.${key}`, out);
  }
  return out;
}

/** 요소 나무를 걸어 클라이언트 부품 요소마다 함수 props 경로를 낸다. */
function clientFunctionProps(node: unknown, clients: Map<unknown, string>, out: string[] = [], seen: string[] = []): { bad: string[]; seen: string[] } {
  if (Array.isArray(node)) node.forEach((child) => clientFunctionProps(child, clients, out, seen));
  else if (isValidElement(node)) {
    const props = node.props as Record<string, unknown>;
    const name = clients.get(node.type);
    if (name !== undefined) {
      seen.push(name);
      for (const [key, value] of Object.entries(props)) if (key !== "children") functionPaths(value, `${name}.${key}`, out);
    }
    clientFunctionProps(props.children, clients, out, seen);
  }
  return { bad: out, seen };
}

const PEERS = [{ memberNo: 2, seasonName: null, overallScore: 72, year: 2027, yearLine: "같이 일하기 좋은 해" }];
const AXES = [{ memberNo: 2, axes: [{ id: "pace", label: "일 속도", score: 70, reading: "풀이" }] }];

function memberView(overrides: Partial<Extract<GroupView, { kind: "member" }>> = {}): GroupView {
  return {
    kind: "member",
    groupId: GROUP_ID,
    selfResultId: "r-self",
    selfMemberNo: 1,
    selfSeasonCell: null,
    isCreatorMember: true,
    isLastMember: false,
    viewerHasKeepablePurchase: true,
    invitePath: `/group/${GROUP_ID}/join`,
    peers: PEERS,
    deep: { kind: "axes_open", axes: AXES, current: { kind: "pre_open", year: 2027, toc: ["같이 일하는 요령"] } },
    pastYears: [2026],
    selected: { year: 2026, view: { kind: "opened", year: 2026, tips: [{ memberNo: 2, workTip: "요령" }] } },
    paid: { kind: "group", year: 2027 },
    ...overrides,
  } as GroupView;
}

let viewSpy: { mockRestore: () => void } | undefined;
let clients: Map<unknown, string>;

beforeEach(async () => {
  const mocks = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`);
  const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
  mocks["useNow"](kstAt("2027-03-02", "12:00:00"));
  mocks["useReleased"](["week", "year", "group"]);
  clients ??= await clientComponents();
});

afterEach(async () => {
  viewSpy?.mockRestore();
  const { resetFortuneCalendar } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`);
  resetFortuneCalendar();
});

async function pageElement(view: GroupView): Promise<ReactElement> {
  viewSpy = vi.spyOn(groupView, "getGroupView").mockResolvedValue(view);
  const { absoluteModulePath } = await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`);
  const pageModule = (await import(/* @vite-ignore */ absoluteModulePath("apps/web/app/[locale]/group/[id]/page.tsx"))) as PageModule;
  return pageModule.default({ params: Promise.resolve({ locale: "ko", id: GROUP_ID }), searchParams: Promise.resolve({}) });
}

describe("그룹 페이지가 클라이언트 부품에 넘기는 props", () => {
  it("멤버 화면(축 열림·지난해 요령 열림)의 클라이언트 부품 props 에 함수 값이 없다", async () => {
    const { bad, seen } = clientFunctionProps(await pageElement(memberView()), clients);
    expect(seen).toEqual(expect.arrayContaining(["GroupDeepArea", "GroupTipsArea", "GroupActions"]));
    expect(bad).toEqual([]);
  });

  it("멤버 화면(사지 않음·지난해 사지 않음)의 클라이언트 부품 props 에 함수 값이 없다", async () => {
    const view = memberView({ deep: { kind: "not_bought", year: 2027, contents: ["축별 점수"] }, selected: { year: 2026, view: { kind: "not_bought", year: 2026 } }, paid: null });
    const { bad, seen } = clientFunctionProps(await pageElement(view), clients);
    expect(seen).toEqual(expect.arrayContaining(["GroupDeepArea", "GroupTipsArea", "GroupActions"]));
    expect(bad).toEqual([]);
  });

  it("들어오기 화면의 클라이언트 부품 props 에 함수 값이 없다", async () => {
    const { bad, seen } = clientFunctionProps(await pageElement({ kind: "join", groupId: GROUP_ID }), clients);
    expect(seen).toContain("JoinForm");
    expect(bad).toEqual([]);
  });
});
