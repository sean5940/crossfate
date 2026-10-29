/**
 * batch 17·18 시험이 같이 쓰는 그룹 환경 도우미다 (TC-fortune-calendar-033·034·035·036·059·060·062·063).
 *
 * - `sessionOf(...keys)`: 그룹 픽스처 결과(A·B·C·D)의 소유 쿠키를 가진 브라우저다. 키를 주지 않으면 쿠키 없는 세션 O 다.
 * - `groupSeed(options)`: 메모리·D1 그룹 저장소에 넣을 그룹 행과 멤버 행이다. 동료 번호는 `GROUP_PEER_NO`(A 1·B 2·C 3·D 4)를 따른다.
 * - `setupGroupWorld(watch, options)`: 경우 하나의 세계를 새로 세운다. 구매·그룹·열람 기록 저장소를 seed 로 새로 만들어 끼우고
 *   기준 시각·열린 단계 셋·세션·사람 출처·결과 생성 대역을 정한다. 저장소에는 호출을 세는 겉껍질을 씌워 `reads()` 로 읽기 호출 이름을 낸다.
 *   시험이 부르는 단언용 저장소 메서드는 겉껍질을 거치지 않는 `groups`·`purchases` 로 부른다.
 * - `renderGroup(session, id, extra)`: 세션을 고르고 페이지를 그려 `{ html, thrown }` 으로 받는다.
 * - `callGroupRoute(name, groupId, session)`: 나가기·지우기 route handler 를 부른다. 던져도 `thrown` 에 글자로 받는다.
 * - `groupViewOf(session, groupId, now)`: `getGroupView` 결과를 `settle` 로 받는다.
 * - `memberViewOf(settled)`: 뷰가 `member` 이면 그 값을, 아니면 null 을 낸다.
 * - `groupForbiddenParts(spec)`: 보는 멤버 V 기준 금지 목록의 재료다. 동료마다 축 점수 줄(`<label> · <score>점`)·풀이·요령·그해 문장을 구현 함수로 얻는다.
 *   같은 응답에 무료로 보이거나 다른 멤버 기준으로 함께 보이는 글은 `free` 로 넘겨 금지 조각에서 뺀다. 재료가 비면 `buildPeriodForbidden` 이 던진다.
 * - `textsInTipsArea(html, title, element)`: 제목이 `title` 인 요령 부분 안에서 `element` Key 요소의 글자를 문서 순서로 모은다.
 *
 * apps/web 의 런타임 import 는 문구·내용 함수와 `getGroupView` 뿐이다. 나머지는 `import type` 이다.
 */

import { workTipYearLine, workYearLine } from "@/server/fortune-calendar/year-content";
import { FORTUNE_CALENDAR_GUARDED_ROUTES } from "@/server/fortune-calendar/guarded-routes";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import { groupAxisContent, groupWorkTip } from "@/server/groups/group-deep-content";
import type { GroupPartyInput } from "@/server/groups/group-deep-content";
import type { GroupMember, GroupStore, KeptPanelInput, WorkGroup } from "@/server/groups/group-store";
import { getGroupView } from "@/server/groups/group-view";
import type { GroupView } from "@/server/groups/group-view";
import type { PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import { findAllByKey, parseHtml } from "../../open-to-unlock/support/dom-reading";
import { absoluteModulePath } from "../../open-to-unlock/support/page-env";
import { cookieHeaderOf, requestOf } from "../../open-to-unlock/support/sessions";
import type { BrowserSession } from "../../open-to-unlock/support/sessions";

import { kstAt } from "./dates";
import type { ForbiddenParts } from "./forbidden";
import { GROUP_CREATED_AT, GROUP_IDS, GROUP_PEER_NO, GROUP_RESULTS, groupPerson, groupPersonSource, subAxisValuesOf } from "./groups";
import type { GroupMemberKey } from "./groups";
import { describeThrown } from "./b11-deep-reading";
import { SESSION_O, sessionP, useCreator, useGroups, useNow, usePersons, usePurchases, useReleased, useSession } from "./module-mocks";
import { settle, settleRender } from "./observe";
import type { Settled, SettledRender } from "./observe";
import { isolatedCase } from "./read-watch";
import type { DeepReadWatch, IsolatedCase } from "./read-watch";
import { creatorDouble } from "./stubs";
import type { CreatorDouble } from "./stubs";

export const GROUP_ID = GROUP_IDS.G;

/** 그룹 상세 시험의 기준 시각이다. 2027-03-02 12:00:00 KST. */
export const GROUP_NOW: Date = kstAt("2027-03-02", "12:00:00");

export const ALL_PHASES = ["week", "year", "group"] as const;

/** 그룹 화면의 동료 표시 글자다. UXDR-0007 의 `동료 <N>` 이다. */
export function peerLabel(memberNo: number): string {
  return `동료 ${memberNo}`;
}

export function sessionOf(...keys: readonly GroupMemberKey[]): BrowserSession {
  return keys.length === 0 ? SESSION_O : sessionP(keys.map((key) => GROUP_RESULTS[key].resultId));
}

export interface GroupSeedOptions {
  groupId?: string;
  members: readonly GroupMemberKey[];
  creator?: GroupMemberKey;
  createdAt?: Date;
}

export interface GroupSeed {
  groupId: string;
  groups: (WorkGroup & { nextMemberNo: number })[];
  members: GroupMember[];
}

export function groupSeed(options: GroupSeedOptions): GroupSeed {
  const groupId = options.groupId ?? GROUP_ID;
  const createdAt = options.createdAt ?? GROUP_CREATED_AT;
  const creator = options.creator ?? "A";
  const members = options.members.map((key, index) => ({
    groupId,
    resultId: GROUP_RESULTS[key].resultId,
    memberNo: GROUP_PEER_NO[key],
    joinedAt: new Date(createdAt.getTime() + index * 60_000),
  }));
  const nextMemberNo = Math.max(0, ...members.map((member) => member.memberNo)) + 1;
  return { groupId, groups: [{ id: groupId, creatorResultId: GROUP_RESULTS[creator].resultId, createdAt, nextMemberNo }], members };
}

export interface GroupWorldOptions extends GroupSeedOptions {
  now?: Date;
  purchases?: readonly PurchaseRecord[];
  kept?: readonly KeptPanelInput[];
  session?: BrowserSession;
  /** 이 결과 id 는 사람 출처가 null 을 낸다(결과를 지운 경우). */
  missing?: readonly string[];
}

export interface GroupWorld extends IsolatedCase {
  groupId: string;
  creator: CreatorDouble;
  persons: PersonSource;
  /** 구매·그룹 저장소에 나간 읽기 호출 이름을 순서대로 낸다. 단언용 호출은 세지 않는다. */
  reads(): string[];
}

function counted<T extends object>(target: T): { value: T; calls: string[] } {
  const calls: string[] = [];
  const value = new Proxy(target, {
    get(inner, property, receiver) {
      const member = Reflect.get(inner, property, receiver) as unknown;
      if (typeof member !== "function") return member;
      return (...args: unknown[]) => {
        calls.push(String(property));
        return (member as (...inner: unknown[]) => unknown).apply(inner, args);
      };
    },
  });
  return { value, calls };
}

export function setupGroupWorld(watch: DeepReadWatch, options: GroupWorldOptions): GroupWorld {
  const seed = groupSeed(options);
  const world = isolatedCase(watch, { purchases: options.purchases, groups: seed.groups, members: seed.members, kept: options.kept });
  const groupReads = counted<GroupStore>(world.groups);
  const purchaseReads = counted<PurchaseStore>(world.purchases);
  useGroups(groupReads.value);
  usePurchases(purchaseReads.value);
  useNow(options.now ?? GROUP_NOW);
  useReleased(ALL_PHASES);
  useSession(options.session ?? SESSION_O);
  const persons = groupPersonSource({ missing: options.missing });
  usePersons(persons);
  const creator = creatorDouble();
  useCreator(creator.creator);
  return { ...world, groupId: seed.groupId, creator, persons, reads: () => [...groupReads.calls, ...purchaseReads.calls] };
}

export interface RenderExtra {
  name?: "group-page" | "group-join-page" | "result-page" | "match-page";
  locale?: string;
  searchParams?: Record<string, string>;
}

export async function renderGroup(session: BrowserSession, id: string, extra: RenderExtra = {}): Promise<SettledRender> {
  useSession(session);
  return settleRender(extra.name ?? "group-page", {
    id,
    ...(extra.locale === undefined ? {} : { locale: extra.locale }),
    ...(extra.searchParams === undefined ? {} : { searchParams: extra.searchParams }),
  });
}

export interface RouteReply {
  status: number;
  json: Record<string, unknown> | null;
  text: string;
  thrown: string | null;
}

export async function replyOf(response: Response): Promise<RouteReply> {
  const text = await response.text();
  let json: Record<string, unknown> | null = null;
  try {
    json = JSON.parse(text) as Record<string, unknown>;
  } catch {
    json = null;
  }
  return { status: response.status, json, text, thrown: null };
}

type GroupRouteName = "groups-leave" | "groups-delete";

export async function callGroupRoute(name: GroupRouteName, groupId: string, session: BrowserSession): Promise<RouteReply> {
  useSession(session);
  const settled = await settle(async () => {
    const route = FORTUNE_CALENDAR_GUARDED_ROUTES.find((entry) => entry.name === name);
    if (route === undefined) throw new Error(`보호 경로 목록에 ${name} 이 없다`);
    const imported = (await import(/* @vite-ignore */ absoluteModulePath(route.module))) as {
      POST?: (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
    };
    if (typeof imported.POST !== "function") throw new Error(`${name}: POST 가 함수가 아니다`);
    const url = `http://localhost${route.path.replace("[id]", groupId)}`;
    return replyOf(await imported.POST(requestOf(session, url, { method: "POST" }), { params: Promise.resolve({ id: groupId }) }));
  });
  return settled.ok ? settled.value : { status: 0, json: null, text: "", thrown: describeThrown(settled.thrown) };
}

export async function groupViewOf(session: BrowserSession, groupId: string, now: Date = GROUP_NOW): Promise<Settled<GroupView>> {
  useSession(session);
  return settle(() => getGroupView({ groupId, locale: "ko", now }, cookieHeaderOf(session)));
}

export type MemberView = Extract<GroupView, { kind: "member" }>;

export function memberViewOf(settled: Settled<GroupView>): MemberView | null {
  return settled.ok && settled.value.kind === "member" ? settled.value : null;
}

export function partyOf(key: GroupMemberKey): GroupPartyInput {
  return { person: groupPerson(key), subAxes: subAxisValuesOf(GROUP_RESULTS[key].subAxisRaw) };
}

export interface ForbiddenSpec {
  viewer: GroupMemberKey;
  peers: readonly GroupMemberKey[];
  year: number;
  /** 그해 한 줄을 어떻게 다루나. 기본은 같은 응답에 무료로 보이는 글(`free`)이다. */
  yearLine?: "free" | "exact" | "none";
  /** 참이면 축 점수·풀이를 빼고 요령(그해 문장 포함)만 모은다. */
  tipsOnly?: boolean;
  /** 다른 멤버 기준으로 같은 응답에 함께 보이는 글이다. 금지 조각에서 뺀다. */
  alsoVisible?: readonly { viewer: GroupMemberKey; peers: readonly GroupMemberKey[] }[];
  /** 이 해의 요령은 같은 응답에 무료로 보이는 글이다(지난해 요령). 금지 조각에서 뺀다. */
  visibleTipYears?: readonly number[];
}

const nonEmpty = (text: string): boolean => text !== "";

function peerOf(key: GroupMemberKey) {
  return { ...partyOf(key), memberNo: GROUP_PEER_NO[key] };
}

export function groupForbiddenParts(spec: ForbiddenSpec): ForbiddenParts {
  const viewer = partyOf(spec.viewer);
  const prose: string[] = [];
  const exact: string[] = [];
  const free: string[] = [];
  for (const key of spec.peers) {
    const peer = peerOf(key);
    if (spec.tipsOnly !== true) {
      for (const axis of groupAxisContent(viewer, peer).axes) {
        exact.push(`${axis.label} · ${axis.score}점`);
        prose.push(axis.reading);
      }
    }
    prose.push(groupWorkTip(viewer, peer, spec.year).workTip);
    exact.push(workTipYearLine(viewer.person, peer.person, spec.year));
    const yearLine = workYearLine(viewer.person, peer.person, spec.year);
    if (spec.yearLine === "exact") exact.push(yearLine);
    else if (spec.yearLine !== "none") free.push(yearLine);
    for (const year of spec.visibleTipYears ?? []) free.push(groupWorkTip(viewer, peer, year).workTip);
  }
  for (const other of spec.alsoVisible ?? []) {
    const otherViewer = partyOf(other.viewer);
    for (const key of other.peers) {
      for (const axis of groupAxisContent(otherViewer, peerOf(key)).axes) free.push(`${axis.label} · ${axis.score}점`, axis.reading);
      free.push(groupWorkTip(otherViewer, peerOf(key), spec.year).workTip);
    }
  }
  return { prose: prose.filter(nonEmpty), exact: exact.filter(nonEmpty), free: free.filter(nonEmpty) };
}

/** 금지 재료 둘 이상을 하나로 잇는다. */
export function mergeParts(...parts: readonly ForbiddenParts[]): ForbiddenParts {
  return {
    prose: parts.flatMap((part) => part.prose ?? []),
    exact: parts.flatMap((part) => part.exact ?? []),
    free: parts.flatMap((part) => part.free ?? []),
  };
}

export function textsInTipsArea(html: string, title: string, element: string): string[] | null {
  const { document, close } = parseHtml(html);
  try {
    for (const area of findAllByKey(document, "ux.fortune_calendar.07.tips_area")) {
      const titleNode = area.querySelector('[data-ux-key="ux.fortune_calendar.07.tips_title"]');
      if (titleNode === null || (titleNode.textContent ?? "").trim() !== title) continue;
      return Array.from(area.querySelectorAll(`[data-ux-key="ux.fortune_calendar.07.${element}"]`), (node) => (node.textContent ?? "").trim());
    }
    return null;
  } finally {
    close();
  }
}
