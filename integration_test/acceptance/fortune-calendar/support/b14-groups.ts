/**
 * batch 14 의 그룹 만들기·들어오기·혼자인 그룹·기기 안내·주소 개인정보 시험이 함께 쓰는 도우미다.
 *
 * - `GROUP_NOW`: 그룹을 만든 시각(2027-02-01 10:00:00 KST)이다.
 * - `prepareGroupWorld({ now, groups })`: 단계 셋을 열고 기준 시각을 정하며 구매·열람 기록 저장소를 비워 끼운다.
 *   그룹 저장소는 `groups` 로 시작한다. 사람 출처는 그룹 픽스처 넷(`groupPersonSource`)이고 결과 생성기 대역도 끼운다.
 *   만든 그룹 저장소와 결과 생성기 대역을 돌려줘 시험이 호출 수와 저장된 행을 읽게 한다.
 * - `postCreateGroup(body, cookie)`·`postJoinGroup(groupId, form, cookie)`: 그룹 route handler 의 `POST` 를 `Request` 로 부른다.
 *   던짐은 상태 0 과 `json: { thrown }` 으로 받아 시험이 값으로 단언하게 한다. 들어오기 응답은 `Set-Cookie` 헤더 값도 낸다.
 * - `sessionFromSetCookie(setCookie)`: 응답의 `Set-Cookie` 첫 `이름=값` 을 그 쿠키만 가진 브라우저 세션으로 바꾼다. 없으면 세션 O 다.
 * - `renderGroupPage(id, session)`·`renderJoinPage(id, session)`: 한국어 그룹 페이지와 들어오기 페이지를 그 세션으로 그린다.
 *   던짐은 `thrown` 에 담기고 `html` 은 빈 문자열이다.
 * - `redirectOf(thrown)`: 던진 값이 `redirect()` 면 목적지와 상태 코드를 읽는다. 아니면 null 이다.
 * - `hrefsOf(html)`: HTML 안 모든 `a[href]` 값이다.
 *
 * 서버 모듈 대체 `vi.mock` 줄은 시험 파일이 머리에 복사한다(module-mocks.ts 머리 주석).
 * apps/web 의 타입은 `import type` 으로만 가져오고 런타임 import 는 메모리 저장소 생성자와 페이지·route 모듈(동적)뿐이다.
 */

import type { GroupMember, WorkGroup } from "@/server/groups/group-store";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import type { MemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { parseHtml } from "../../open-to-unlock/support/dom-reading";
import { absoluteModulePath } from "../../open-to-unlock/support/page-env";
import { SESSION_O, useSession } from "../../open-to-unlock/support/sessions";
import type { BrowserSession } from "../../open-to-unlock/support/sessions";
import { kstAt } from "./dates";
import { groupPersonSource } from "./groups";
import { useCreator, useGroups, useNow, usePersons, usePurchases, useReleased, useWeeklyViews } from "./module-mocks";
import { settle, settleRender } from "./observe";
import type { SettledRender } from "./observe";
import { creatorDouble } from "./stubs";
import type { CreatorDouble } from "./stubs";

export const GROUP_NOW = kstAt("2027-02-01", "10:00:00");

export interface GroupWorld {
  groups: MemoryGroupStore;
  creator: CreatorDouble;
}

export function prepareGroupWorld(options: { now?: Date; groups?: readonly (WorkGroup & { nextMemberNo: number })[]; members?: readonly GroupMember[] } = {}): GroupWorld {
  const groups = createMemoryGroupStore({ groups: options.groups, members: options.members });
  const creator = creatorDouble();
  useNow(options.now ?? GROUP_NOW);
  useReleased(["week", "year", "group"]);
  usePurchases(createMemoryPurchaseStore([]));
  useGroups(groups);
  useWeeklyViews(createMemoryWeeklyViewStore());
  usePersons(groupPersonSource());
  useCreator(creator.creator);
  useSession(SESSION_O);
  return { groups, creator };
}

export interface JsonResponse {
  status: number;
  json: Record<string, unknown> | null;
  setCookie: string | null;
}

function describe(thrown: unknown): string {
  return thrown instanceof Error ? `${thrown.name}: ${thrown.message}` : String(thrown);
}

async function readJson(response: Response): Promise<JsonResponse> {
  const text = await response.text();
  let json: Record<string, unknown> | null = null;
  try {
    json = JSON.parse(text) as Record<string, unknown>;
  } catch {
    json = null;
  }
  return { status: response.status, json, setCookie: response.headers.get("set-cookie") };
}

export async function postCreateGroup(body: Record<string, unknown>, cookie: string | null): Promise<JsonResponse> {
  const settled = await settle(async () => {
    const { POST } = (await import(/* @vite-ignore */ absoluteModulePath("apps/web/app/api/groups/route.ts"))) as { POST: (request: Request) => Promise<Response> };
    const headers = new Headers({ "content-type": "application/json" });
    if (cookie !== null) headers.set("cookie", cookie);
    return readJson(await POST(new Request("http://localhost/api/groups", { method: "POST", headers, body: JSON.stringify(body) })));
  });
  return settled.ok ? settled.value : { status: 0, json: { thrown: describe(settled.thrown) }, setCookie: null };
}

export async function postJoinGroup(groupId: string, form: FormData, cookie: string | null = null): Promise<JsonResponse> {
  const settled = await settle(async () => {
    const { POST } = (await import(/* @vite-ignore */ absoluteModulePath("apps/web/app/api/groups/[id]/join/route.ts"))) as {
      POST: (request: Request, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
    };
    const headers = new Headers();
    if (cookie !== null) headers.set("cookie", cookie);
    const request = new Request(`http://localhost/api/groups/${groupId}/join`, { method: "POST", headers, body: form });
    return readJson(await POST(request, { params: Promise.resolve({ id: groupId }) }));
  });
  return settled.ok ? settled.value : { status: 0, json: { thrown: describe(settled.thrown) }, setCookie: null };
}

export function sessionFromSetCookie(setCookie: string | null): BrowserSession {
  const first = (setCookie ?? "").split(";")[0] ?? "";
  const at = first.indexOf("=");
  if (at <= 0) return SESSION_O;
  return { name: "P", cookies: new Map([[first.slice(0, at).trim(), first.slice(at + 1).trim()]]) };
}

export function renderGroupPage(id: string, session: BrowserSession): Promise<SettledRender> {
  useSession(session);
  return settleRender("group-page", { id });
}

export function renderResultFor(id: string, session: BrowserSession): Promise<SettledRender> {
  useSession(session);
  return settleRender("result-page", { id });
}

export function renderJoinPage(id: string, session: BrowserSession): Promise<SettledRender> {
  useSession(session);
  return settleRender("group-join-page", { id });
}

export function redirectOf(thrown: unknown): { to: string; status: string } | null {
  const digest = typeof thrown === "object" && thrown !== null ? (thrown as { digest?: unknown }).digest : undefined;
  if (typeof digest !== "string") return null;
  const parts = digest.split(";");
  if (parts[0] !== "NEXT_REDIRECT") return null;
  return { to: parts[2] ?? "", status: parts[3] ?? "" };
}

export function hrefsOf(html: string): string[] {
  const { document, close } = parseHtml(html);
  try {
    return Array.from(document.querySelectorAll("a[href]"), (node) => node.getAttribute("href") ?? "");
  } finally {
    close();
  }
}
