/**
 * batch 21 의 나간 뒤 남은 판 시험(TC-fortune-calendar-075·076·077·078)이 함께 쓰는 도우미다.
 *
 * - `KEPT_CANON`·`actualKeptMessages()`: UXDR-0008(화면 명세 09 3절 표)의 남은 판 문구 정본과 구현의 `KEPT_PANEL_MESSAGES_KO` 값이다(정본의 제목·까닭 문장은 같은 상수에서 읽는다).
 *   함수 칸은 시험이 정한 인자로 불러 글자 칸으로 바꾼다. 던지면 `{ thrown }` 로 받아 `expectMessagesEqual` 이 assertion 으로 떨어지게 한다.
 * - `setupKeptWorld(watch, options)`: 그룹 여럿(각각 id·멤버·만든 사람)을 한 저장소에 세우고 단계 셋·기준 시각·사람 출처·결과 생성 대역·결제 요청 스텁을 끼운다.
 * - `startGroupDeep`·`confirmGroupDeep`·`openKept`: 그룹 상세 결제 시작·확인·열어보기를 B 처럼 그 멤버의 쿠키로 부른다. 던짐은 글자로 받는다.
 * - `renderResultOf(viewer, resultId, searchParams)`: 한국어 결과 페이지를 그 멤버(없으면 쿠키 없는 브라우저)의 쿠키로 그린다.
 * - `callResultOpengraph(viewer, resultId)`: 결과 opengraph 이미지 기본 export 를 부르고 응답 글자와 던짐을 낸다.
 * - `keptAreasOf(html)`: `09.kept_area` 마다 제목·그룹 줄·까닭 문장·동료 표시·축 점수 줄·풀이·요령 같은 읽을거리를 문서 순서로 낸다.
 * - `groupRecord(html, title)`·`keptRecord(area)`·`peerSlice(record, index)`: 동료마다 축 줄 4개와 요령 1개를 나눠 담는 기록이다.
 *   그룹 페이지(07)에서 기록한 문자열과 남은 판(09)의 문자열을 견주고, 동료 한 사람 몫만 잘라 본다.
 *
 * apps/web 의 런타임 import 는 문구 공급자와 결제 시작·확인 함수뿐이다. 나머지는 `import type` 으로 가져온다.
 */

import { KEPT_PANEL_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { FORTUNE_CALENDAR_GUARDED_ROUTES } from "@/server/fortune-calendar/guarded-routes";
import { confirmPeriodPayment, startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { findAllByKey, parseHtml } from "../../open-to-unlock/support/dom-reading";
import { absoluteModulePath } from "../../open-to-unlock/support/page-env";
import { cookieHeaderOf } from "../../open-to-unlock/support/sessions";

import { describeThrown, keyOf, postOpen, startDeps } from "./b11-deep-reading";
import type { OpenResponse } from "./b11-deep-reading";
import { ALL_PHASES, groupSeed, renderGroup, sessionOf } from "./b17-group-env";
import type { GroupSeedOptions } from "./b17-group-env";
import { GROUP_CREATED_AT, GROUP_RESULTS, groupPersonSource } from "./groups";
import type { GroupMemberKey } from "./groups";
import { useCreator, useGroups, useNow, usePersons, usePurchases, useReleased, useRequester, useSession } from "./module-mocks";
import { settle } from "./observe";
import type { SettledRender } from "./observe";
import { isolatedCase } from "./read-watch";
import type { DeepReadWatch, IsolatedCase } from "./read-watch";
import { countingRequester, creatorDouble } from "./stubs";
import type { CreatorDouble } from "./stubs";

/**
 * UXDR-0008 의 남은 판 문구 정본이다(화면 명세 09 3절 표). 예시 그룹은 2027년 2월 1일에 만든 그룹이다.
 * 제목과 까닭 문장 둘은 ADR-0029 2.9 에 따라 `KEPT_PANEL_MESSAGES_KO` 에서 읽고 나머지 칸은 글자다.
 */
export const KEPT_CANON: Readonly<Record<string, string>> = {
  title: KEPT_PANEL_MESSAGES_KO.title(2027),
  groupLineDeleted: "2027년 2월 1일에 만든 그룹 · 지워진 그룹",
  groupLineLeft: "2027년 2월 1일에 만든 그룹 · 내가 나온 그룹",
  noticeDeleted: KEPT_PANEL_MESSAGES_KO.reasonNotice("deleted"),
  noticeLeft: KEPT_PANEL_MESSAGES_KO.reasonNotice("left"),
  memberLabel1: "동료 1",
  memberLabel2: "동료 2",
  memberLabel3: "동료 3",
  allLeft: "동료가 모두 떠나 보여 줄 궁합이 없어요.",
};

const GROUP_DEEP_2027 = periodDeepMessagesKo("group-deep", "2027", true);

export const KEPT_PAID_NOTICE = GROUP_DEEP_2027.paidNotice;
export const KEPT_PRE_OPEN_NOTICE = GROUP_DEEP_2027.preOpen.preOpenNotice;
export const KEPT_OPEN_NOTICE = GROUP_DEEP_2027.preOpen.openNotice;
export const KEPT_TOC = [GROUP_DEEP_2027.notBought.contents[0], GROUP_DEEP_2027.notBought.contents[1], "같이 일하는 요령"] as const;

export async function actualKeptMessages(): Promise<Record<string, string>> {
  const made = await settle(() => {
    const messages = KEPT_PANEL_MESSAGES_KO;
    return {
      title: messages.title(2027),
      groupLineDeleted: messages.groupLine(GROUP_CREATED_AT, "deleted"),
      groupLineLeft: messages.groupLine(GROUP_CREATED_AT, "left"),
      noticeDeleted: messages.reasonNotice("deleted"),
      noticeLeft: messages.reasonNotice("left"),
      memberLabel1: messages.memberLabel(1),
      memberLabel2: messages.memberLabel(2),
      memberLabel3: messages.memberLabel(3),
      allLeft: messages.allLeft,
    };
  });
  return made.ok ? made.value : { thrown: describeThrown(made.thrown) };
}

export interface KeptGroupSpec extends GroupSeedOptions {
  groupId: string;
}

export interface KeptWorldOptions {
  groups: readonly KeptGroupSpec[];
  now: Date;
  purchases?: readonly PurchaseRecord[];
  /** 이 결과 id 는 사람 출처가 null 을 낸다(결과를 지운 경우). */
  missing?: readonly string[];
}

export interface KeptWorld extends IsolatedCase {
  creator: CreatorDouble;
  persons: PersonSource;
  requests: ReturnType<typeof countingRequester>;
}

export function setupKeptWorld(watch: DeepReadWatch, options: KeptWorldOptions): KeptWorld {
  const seeds = options.groups.map((spec) => groupSeed(spec));
  const world = isolatedCase(watch, {
    purchases: options.purchases,
    groups: seeds.flatMap((seed) => seed.groups),
    members: seeds.flatMap((seed) => seed.members),
  });
  const requests = countingRequester();
  const creator = creatorDouble();
  const persons = groupPersonSource({ missing: options.missing });
  useGroups(world.groups);
  usePurchases(world.purchases);
  useNow(options.now);
  useReleased(ALL_PHASES);
  useSession(sessionOf());
  usePersons(persons);
  useCreator(creator.creator);
  useRequester(requests.requester);
  return { ...world, creator, persons, requests };
}

/** 그 멤버의 쿠키로 그룹 상세 결제를 시작한다. 시작하지 못하면 빈 문자열이다. */
export async function startGroupDeep(world: KeptWorld, viewer: GroupMemberKey, groupId: string, at: Date): Promise<string> {
  const deps = {
    ...startDeps(world.purchases, at, world.requests.requester),
    groups: world.groups,
    owners: { ownedResultIds: async () => [GROUP_RESULTS[viewer].resultId] },
  };
  const started = await settle(() => startPeriodPurchase({ product: "group-deep", subjectId: groupId, locale: "ko" }, cookieHeaderOf(sessionOf(viewer)), deps));
  return started.ok && started.value.status === "started" ? started.value.purchaseId : "";
}

/** 결제를 확인한다. 결과 상태 글자나 던진 글자를 낸다. */
export async function confirmGroupDeep(world: KeptWorld, purchaseId: string, at: Date): Promise<string> {
  const confirmed = await settle(() => confirmPeriodPayment({ purchaseId, paymentKey: `pk-${purchaseId}` }, { store: world.purchases, clock: { now: () => at } }));
  return confirmed.ok ? confirmed.value.status : describeThrown(confirmed.thrown);
}

export function openKept(groupId: string, viewer: GroupMemberKey): Promise<OpenResponse> {
  return postOpen(
    { product: "group-deep", subjectId: groupId, periodKey: "2027", viewerResultId: GROUP_RESULTS[viewer].resultId },
    cookieHeaderOf(sessionOf(viewer)),
  );
}

/** 한국어 결과 페이지를 그 멤버의 쿠키로 그린다. 멤버를 주지 않으면 쿠키 없는 브라우저다. */
export function renderResultOf(viewer: GroupMemberKey | null, resultId: string, searchParams?: Record<string, string>): Promise<SettledRender> {
  return renderGroup(viewer === null ? sessionOf() : sessionOf(viewer), resultId, { name: "result-page", ...(searchParams === undefined ? {} : { searchParams }) });
}

export interface OgReply {
  text: string;
  thrown: string | null;
}

export async function callResultOpengraph(viewer: GroupMemberKey | null, resultId: string): Promise<OgReply> {
  useSession(viewer === null ? sessionOf() : sessionOf(viewer));
  const settled = await settle(async () => {
    const route = FORTUNE_CALENDAR_GUARDED_ROUTES.find((entry) => entry.name === "result-opengraph");
    if (route === undefined) throw new Error("보호 경로 목록에 result-opengraph 가 없다");
    const imported = (await import(/* @vite-ignore */ absoluteModulePath(route.module))) as Record<string, unknown>;
    const candidate = imported[route.exportName];
    if (typeof candidate !== "function") throw new Error(`result-opengraph: ${route.exportName} 가 함수가 아니다`);
    const response = (await (candidate as (props: unknown) => unknown)({ params: Promise.resolve({ locale: "ko", id: resultId }) })) as Response;
    return response.text();
  });
  return settled.ok ? { text: settled.value, thrown: null } : { text: "", thrown: describeThrown(settled.thrown) };
}

export interface KeptArea {
  keys: string[];
  title: string | null;
  group: string | null;
  notice: string | null;
  paid: string | null;
  preOpenNotice: string | null;
  openNotice: string | null;
  tocItems: string[];
  labels: string[];
  scores: string[];
  readings: string[];
  tips: string[];
  allLeft: string[];
  /** 열어보기 버튼 바로 앞 형제의 Key 다. */
  beforeOpenButton: string | null;
  /** 안내 문구 둘이 같은 `09.kept_area` 안에서 `kept_notice` 뒤에 있는지 보려는 문서 순서다. */
  paidAfterNotice: boolean;
  fullText: string;
}

function textsInside(area: Element, element: string): string[] {
  return Array.from(area.querySelectorAll(`[data-ux-key="${keyOf("09", element)}"]`), (node) => (node.textContent ?? "").trim());
}

export function keptAreasOf(html: string): KeptArea[] {
  const { document, close } = parseHtml(html);
  try {
    return findAllByKey(document, keyOf("09", "kept_area")).map((area) => {
      const keys = Array.from(area.querySelectorAll("[data-ux-key]"), (node) => node.getAttribute("data-ux-key") ?? "");
      const first = (element: string): string | null => textsInside(area, element)[0] ?? null;
      const openButton = area.querySelector(`[data-ux-key="${keyOf("09", "open_button")}"]`);
      return {
        keys,
        title: first("kept_title"),
        group: first("kept_group"),
        notice: first("kept_notice"),
        paid: first("paid_notice"),
        preOpenNotice: first("pre_open_notice"),
        openNotice: first("open_notice"),
        tocItems: textsInside(area, "toc_item"),
        labels: textsInside(area, "deep_member_label"),
        scores: textsInside(area, "axis_score"),
        readings: textsInside(area, "axis_reading"),
        tips: textsInside(area, "work_tips"),
        allLeft: textsInside(area, "all_left_notice"),
        beforeOpenButton: openButton?.previousElementSibling?.getAttribute("data-ux-key") ?? null,
        paidAfterNotice: keys.indexOf(keyOf("09", "paid_notice")) > keys.indexOf(keyOf("09", "kept_notice")) && keys.indexOf(keyOf("09", "kept_notice")) >= 0,
        fullText: area.textContent ?? "",
      };
    });
  } finally {
    close();
  }
}

/** 동료마다 축 점수 줄 넷·풀이 넷·요령 하나다. 축은 `WORK_AXES` 의 네 개다. */
export const AXES_PER_PEER = 4;

export interface PeerRecord {
  labels: string[];
  scores: string[];
  readings: string[];
  tips: string[];
}

export const EMPTY_RECORD: PeerRecord = { labels: [], scores: [], readings: [], tips: [] };

function textsOfAll(html: string, key: string): string[] {
  const { document, close } = parseHtml(html);
  try {
    return Array.from(document.querySelectorAll(`[data-ux-key="${key}"]`), (node) => (node.textContent ?? "").trim());
  } finally {
    close();
  }
}

/** 그룹 페이지(07)에서 읽은 기록이다. 요령은 제목이 `tipsTitle` 인 요령 부분 안의 줄이다. */
export function groupRecord(html: string, tipsTitle: string): PeerRecord {
  return {
    labels: textsOfAll(html, keyOf("07", "deep_member_label")),
    scores: textsOfAll(html, keyOf("07", "axis_score")),
    readings: textsOfAll(html, keyOf("07", "axis_reading")),
    tips: textsInTips(html, tipsTitle),
  };
}

function textsInTips(html: string, title: string): string[] {
  const { document, close } = parseHtml(html);
  try {
    for (const area of findAllByKey(document, keyOf("07", "tips_area"))) {
      const titleNode = area.querySelector(`[data-ux-key="${keyOf("07", "tips_title")}"]`);
      if (titleNode === null || (titleNode.textContent ?? "").trim() !== title) continue;
      return Array.from(area.querySelectorAll(`[data-ux-key="${keyOf("07", "work_tips")}"]`), (node) => (node.textContent ?? "").trim());
    }
    return [];
  } finally {
    close();
  }
}

export function keptRecord(area: KeptArea | undefined): PeerRecord {
  return area === undefined ? EMPTY_RECORD : { labels: area.labels, scores: area.scores, readings: area.readings, tips: area.tips };
}

/** 기록에서 동료 한 사람(몇 번째 카드인지)의 몫만 자른다. */
export function peerSlice(record: PeerRecord, index: number): PeerRecord {
  const from = index * AXES_PER_PEER;
  return {
    labels: record.labels.slice(index, index + 1),
    scores: record.scores.slice(from, from + AXES_PER_PEER),
    readings: record.readings.slice(from, from + AXES_PER_PEER),
    tips: record.tips.slice(index, index + 1),
  };
}

/** 기록의 글을 합친 목록이다. 금지 조각으로 쓰기 전에 비어 있지 않은지 시험이 먼저 단언한다. */
export function recordFragments(record: PeerRecord): string[] {
  return [...record.scores, ...record.readings, ...record.tips].filter((text) => text !== "");
}
