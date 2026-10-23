/**
 * batch 11·12 시험이 같이 쓰는 도우미다. 이번 주·올해 상세 자리를 읽고, 시작 의존 값을 만들고, 열어보기 요청을 보낸다.
 *
 * - `keyOf(screen, element)`: `ux.fortune_calendar.<NN>.<element>` 문자열이다. 구현의 `fcKey` 와 달리 시험이 직접 만든 정본이다.
 *   시험은 `fcKey` 결과와 레지스트리 Key 를 `expectKeysEqualRegistry` 로 먼저 맞춰 본 뒤 이 값으로 요소를 찾는다.
 * - `deepAreaOf(html, screen, title)`: 같은 Key 가 여럿인 `deep_area` 를 안의 제목 글자로 가려 그 영역의 글자와 Key 목록을 낸다.
 * - `countKey(html, key)`: HTML 에서 그 Key 가 몇 번 나오는지 센다.
 * - `previousSiblingKeyOf(html, key)`: 그 Key 요소 바로 앞 형제의 Key 다. 앞 형제가 없거나 Key 가 없으면 null 이다.
 * - `WEEK_DEEP_CANON`·`yearDeepCanon(year)`: UXDR-0006 의 상세 자리 문구 정본이다(화면 명세 01·03 3절 표). 시험이 글자 그대로 옮겨 둔다.
 * - `flattenDeepMessages(messages)`: 구현의 `periodDeepMessagesKo` 값에서 정본과 견줄 칸만 뽑아 한 층 객체로 만든다.
 * - `actualDeepMessages(product, periodKey, isCurrent)`: 던져도 빈 객체로 받아 `expectMessagesEqual` 이 assertion 으로 떨어지게 한다.
 * - `startDeps(store, now, payments)`: `startPeriodPurchase` 의 deps 다. 소유 쿠키는 비어 있고 그룹 저장소는 빈 메모리 저장소다.
 * - `openRequestBody`·`postOpen(body)`: `/api/fortune-calendar/open` 의 `POST` 를 `Request` 로 부르고 `{ status, json }` 을 낸다.
 * - `describeThrown(thrown)`: 던진 값을 시험 메시지에 싣는 글자로 바꾼다.
 * - `valueOrThrown(settled)`: 던졌으면 `{ thrown }` 글자 값으로 바꿔 `toEqual` 이 기대값과 다르다고 실패하게 한다.
 * - `worldOf(kind, seed)`: 구현 한 가지의 구매 저장소를 세운다. seed 가 서지 않으면 사유를 밝혀 expect 로 실패한다.
 * - `textsInDeepArea`·`textsOfKeyAll`·`hrefOfKey`·`textOfKey`: 상세 자리 안 또는 페이지 전체에서 Key 요소의 글자와 링크를 읽는다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다. 런타임 import 는 문구 공급자와 메모리 그룹 저장소 생성자뿐이다.
 */

import type { PeriodDeepMessages } from "@/components/fortune-calendar/messages";
import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import type { PaymentRequester } from "@/server/fortune-calendar/payment-requester";
import type { StartPeriodPurchaseDeps } from "@/server/fortune-calendar/start-purchase";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import type { PeriodProduct, PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import { expect } from "vitest";

import { findByKey, parseHtml } from "../../open-to-unlock/support/dom-reading";

import { areaTextByTitle } from "./render";
import type { AreaReading } from "./render";
import { settle } from "./observe";
import type { Settled } from "./observe";
import { createPurchaseWorlds } from "./purchase-stores";
import type { PurchaseWorld, StoreKind } from "./purchase-stores";

export type DeepScreen = "01" | "03";

/** 던졌으면 던진 글자를 담은 값으로 바꿔 toEqual 이 기대값과 다르다고 실패하게 한다. */
export function valueOrThrown<T>(settled: Settled<T>): T | { thrown: string } {
  return settled.ok ? settled.value : { thrown: describeThrown(settled.thrown) };
}

/** 구현 한 가지로 저장소를 세운다. seed 가 서지 않으면(파일 저장소의 기간 행 등) 사유를 밝혀 expect 로 실패한다. */
export async function worldOf(kind: StoreKind, seed: readonly PurchaseRecord[]): Promise<PurchaseWorld> {
  const made = await settle(() => createPurchaseWorlds(seed, { kinds: [kind] }));
  expect(made.ok, `[${kind}] 저장소를 세우지 못했다: ${made.ok ? "" : describeThrown(made.thrown)}`).toBe(true);
  return (made as { ok: true; value: PurchaseWorld[] }).value[0] as PurchaseWorld;
}

export function keyOf(screen: string, element: string): string {
  return `ux.fortune_calendar.${screen}.${element}`;
}

export function describeThrown(thrown: unknown): string {
  return thrown instanceof Error ? `${thrown.name}: ${thrown.message}` : String(thrown);
}

export function deepAreaOf(html: string, screen: DeepScreen, title: string): AreaReading | null {
  return areaTextByTitle(html, { areaKey: keyOf(screen, "deep_area"), titleKey: keyOf(screen, "deep_title"), title });
}

export function countKey(html: string, key: string): number {
  const { document, close } = parseHtml(html);
  try {
    return document.querySelectorAll(`[data-ux-key="${key}"]`).length;
  } finally {
    close();
  }
}

export function previousSiblingKeyOf(html: string, key: string): string | null {
  const { document, close } = parseHtml(html);
  try {
    const node = findByKey(document, key);
    return node?.previousElementSibling?.getAttribute("data-ux-key") ?? null;
  } finally {
    close();
  }
}

/** 제목이 `title` 인 상세 자리 안에서 `element` Key 요소의 글자를 문서 순서로 모은다. 그 자리가 없으면 null 이다. */
export function textsInDeepArea(html: string, screen: DeepScreen, title: string, element: string): string[] | null {
  const { document, close } = parseHtml(html);
  try {
    for (const area of Array.from(document.querySelectorAll(`[data-ux-key="${keyOf(screen, "deep_area")}"]`))) {
      const titleNode = area.querySelector(`[data-ux-key="${keyOf(screen, "deep_title")}"]`);
      if (titleNode === null || (titleNode.textContent ?? "").trim() !== title) continue;
      return Array.from(area.querySelectorAll(`[data-ux-key="${keyOf(screen, element)}"]`), (node) => (node.textContent ?? "").trim());
    }
    return null;
  } finally {
    close();
  }
}

/** 페이지 전체에서 그 Key 요소의 글자를 문서 순서로 모은다. */
export function textsOfKeyAll(html: string, key: string): string[] {
  const { document, close } = parseHtml(html);
  try {
    return Array.from(document.querySelectorAll(`[data-ux-key="${key}"]`), (node) => (node.textContent ?? "").trim());
  } finally {
    close();
  }
}

/** 그 Key 요소(또는 안의 첫 링크)의 `href` 다. 없으면 null 이다. */
export function hrefOfKey(html: string, key: string): string | null {
  const { document, close } = parseHtml(html);
  try {
    const node = findByKey(document, key);
    if (node === null) return null;
    return node.getAttribute("href") ?? node.querySelector("a")?.getAttribute("href") ?? null;
  } finally {
    close();
  }
}

export function textOfKey(html: string, key: string): string | null {
  const { document, close } = parseHtml(html);
  try {
    const node = findByKey(document, key);
    return node === null ? null : (node.textContent ?? "").trim();
  } finally {
    close();
  }
}

export interface DeepCanon {
  title: string;
  intro: string;
  buyButton: string;
  tocHeading: string;
  preOpenNotice: string;
  openNotice: string;
  openButton: string;
  opening: string;
  errorServer: string;
  errorOffline: string;
  paidNotice: string;
}

const COMMON_PRE_OPEN = { tocHeading: "목차", openButton: "열어보기", opening: "여는 중…" } as const;

/** 이번 주 상세 자리 문구 정본(UXDR-0006, 화면 명세 01 3절 표). 기준 주는 2026-10-12 다. */
export const WEEK_DEEP_CANON: Readonly<Record<string, string>> = {
  title: "이번 주 상세",
  intro: "이 궁합의 이번 주에 맞춘 상세가 담겨요. 사면 이 궁합 링크로 여는 누구나 볼 수 있어요.",
  buyButton: "이번 주 상세 구매하기 · 1,000원",
  ...COMMON_PRE_OPEN,
  preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 이번 주 상세 제공이 시작돼요.",
  openNotice: "이 궁합 링크를 가진 사람은 짝을 포함해 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
  errorServer: "이번 주 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
  errorOffline: "인터넷에 연결되어 있지 않아 이번 주 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
  paidNotice: "결제가 확인됐어요. 10월 12일(월)부터 시작하는 주의 이번 주 상세예요.",
};

/** 올해 상세 자리 문구 정본(UXDR-0006, 화면 명세 03 4.1 표). */
export function yearDeepCanon(year: number): Readonly<Record<string, string>> {
  return {
    title: `${year}년 올해 상세`,
    intro: "이 결과의 올해에 맞춘 상세가 담겨요. 산 해의 상세는 해가 바뀐 뒤에도 다시 볼 수 있어요.",
    buyButton: "올해 상세 구매하기 · 1,000원",
    ...COMMON_PRE_OPEN,
    preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 올해 상세 제공이 시작돼요.",
    openNotice: "이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
    errorServer: "올해 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
    errorOffline: "인터넷에 연결되어 있지 않아 올해 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
    paidNotice: `결제가 확인됐어요. ${year}년 올해 상세예요.`,
  };
}

export function flattenDeepMessages(messages: PeriodDeepMessages): Record<string, string> {
  return {
    title: messages.title,
    intro: messages.notBought.intro,
    buyButton: messages.notBought.buyButton,
    tocHeading: messages.preOpen.tocHeading,
    preOpenNotice: messages.preOpen.preOpenNotice,
    openNotice: messages.preOpen.openNotice,
    openButton: messages.preOpen.openButton,
    opening: messages.preOpen.opening,
    errorServer: messages.preOpen.errorServer,
    errorOffline: messages.preOpen.errorOffline,
    paidNotice: messages.paidNotice,
  };
}

export async function actualDeepMessages(product: PeriodProduct, periodKey: string, isCurrent: boolean): Promise<Record<string, string>> {
  const made = await settle(() => flattenDeepMessages(periodDeepMessagesKo(product, periodKey, isCurrent)));
  return made.ok ? made.value : { thrown: describeThrown(made.thrown) };
}

export function startDeps(store: PurchaseStore, now: Date, payments: PaymentRequester): StartPeriodPurchaseDeps {
  return {
    store,
    clock: { now: () => now },
    owners: { ownedResultIds: async () => [] },
    payments,
    groups: createMemoryGroupStore(),
  };
}

export interface OpenRequestBody {
  product: PeriodProduct;
  subjectId: string;
  periodKey: string;
  viewerResultId?: string;
}

export interface OpenResponse {
  status: number;
  json: Record<string, unknown> | null;
}

/** 열어보기 route handler 의 `POST` 를 부른다. 던짐은 상태 0 과 `json: { thrown }` 으로 받아 시험이 값으로 단언하게 한다. */
export async function postOpen(body: OpenRequestBody, cookie: string | null = null): Promise<OpenResponse> {
  const settled = await settle(async () => {
    const { POST } = await import("@/app/api/fortune-calendar/open/route");
    const headers = new Headers({ "content-type": "application/json" });
    if (cookie !== null) headers.set("cookie", cookie);
    const response = await POST(new Request("http://localhost/api/fortune-calendar/open", { method: "POST", headers, body: JSON.stringify(body) }));
    const text = await response.text();
    let json: Record<string, unknown> | null = null;
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      json = null;
    }
    return { status: response.status, json };
  });
  return settled.ok ? settled.value : { status: 0, json: { thrown: describeThrown(settled.thrown) } };
}
