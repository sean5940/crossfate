/**
 * 기간 상세 열어보기 서비스다 (ADR-0006 6절 `open-period-deep.ts`).
 *
 * week·year 의 차례는 입력 검사, `findPeriodPurchase`(없으면 `not_found`), `markOpened`(열 수 없으면 `not_openable`),
 * 스냅숏 우선 본문(`resolvePeriodBody`)이다. 접근 판정은 없다(링크를 가진 누구나 연다. ADR-0006 2절).
 * 처음 연 요청(`opened`)과 다시 연 요청(`already_opened`)은 같은 길이라 같은 스냅숏 문자열을 받는다.
 * 열람 시각 저장이 끝난 뒤에 본문을 만들 수 없으면(궁합·결과를 지운 뒤) `not_found` 이고 열람 시각은 이미 남아 있다.
 * 저장소·본문 읽기가 던지면 서버 로그에 오류 메시지만 남기고 `store_failed` 로 낸다. 본문은 로그에 싣지 않는다.
 * 오류 결과는 `{ status: "error", code }` 뿐이라 본문 칸이 없다.
 *
 * Source 배치 확인(impl 문서 N절 행 11·13): 열어보기 접근은 소유 쿠키(`own_<결과 id>`, HMAC-SHA256 base64url)로 판정한다
 * (`apps/web/lib/ownership.ts:18-66`). group-deep 갈래가 이 쿠키를 쓴다.
 */

import { keptDeepBody, resolveGroupDeepOpen } from "@/server/groups/group-deep-open";
import type { GroupDeepBody } from "@/server/groups/group-deep-content";
import { getGroupStore } from "@/server/groups/group-store";
import type { GroupStore } from "@/server/groups/group-store";
import type { OpenReportErrorCode } from "@/server/open-step/open-report";
import { getPurchaseStore } from "@/server/purchases/purchase-store";
import type { PeriodProduct, PurchaseStore } from "@/server/purchases/purchase-store";
import { systemClock } from "@/server/time";
import type { Clock } from "@/server/time";

import { loadGroupDeepBody } from "./deep-content";
import type { PeriodDeepBody } from "./deep-content";
import { isWeekKey, isYearKey } from "./kst-period";
import { getOwnershipReader } from "./ownership";
import type { OwnershipReader } from "./ownership";
import { getPersonSource } from "./person-source";
import type { PersonSource } from "./person-source";
import { resolvePeriodBody } from "./period-deep-view";
import { isPeriodProduct } from "./products";

export type OpenPeriodDeepBody = PeriodDeepBody | { product: "group-deep"; body: GroupDeepBody };

export type OpenPeriodDeepResult =
  | { status: "opened"; body: OpenPeriodDeepBody }
  | { status: "error"; code: OpenReportErrorCode };

export interface OpenPeriodDeepDeps {
  store: PurchaseStore;
  clock: Clock;
  owners: OwnershipReader;
  groups: GroupStore;
  persons?: PersonSource;
}

type PeriodOpenInput = { product: PeriodProduct; subjectId: string; periodKey: string; viewerResultId?: string };

const HTTP_STATUS_OF_ERROR = {
  invalid_input: 400,
  forbidden: 403,
  not_found: 404,
  not_openable: 409,
  store_failed: 500,
} as const;

const failure = (code: OpenReportErrorCode): OpenPeriodDeepResult => ({ status: "error", code });

/** 상품이 세 상품 안이고 `subjectId`·`periodKey` 가 빈 문자열이 아닌 문자열일 때만 참이다. 여분 칸은 무시한다. */
export function isPeriodOpenInput(value: unknown): value is PeriodOpenInput {
  if (typeof value !== "object" || value === null) return false;
  const { product, subjectId, periodKey } = value as { product?: unknown; subjectId?: unknown; periodKey?: unknown };
  return (
    typeof product === "string" &&
    isPeriodProduct(product) &&
    typeof subjectId === "string" &&
    subjectId !== "" &&
    typeof periodKey === "string" &&
    periodKey !== ""
  );
}

/**
 * group-deep 은 `resolveGroupDeepOpen`(소유 쿠키·구매·멤버 여부·동료 유무) -> 본문 만들기 -> `markOpened` 순서다. 본문은 열람 시각을 남긴 뒤에만 돌려준다.
 * 본문은 지금 멤버면 `loadGroupDeepBody`, 나간 멤버면 굳힌 동료 행(`keptDeepBody`)이고 스냅숏은 쓰지 않는다(ADR-0006 2절).
 */
async function openGroupDeep(
  input: { groupId: string; year: number; viewerResultId: string },
  cookieHeader: string | null,
  deps?: OpenPeriodDeepDeps,
): Promise<OpenPeriodDeepResult> {
  try {
    const { store, clock, owners, groups } = deps ?? {
      store: getPurchaseStore(),
      clock: systemClock,
      owners: getOwnershipReader(),
      groups: getGroupStore(),
    };
    const persons = deps?.persons ?? getPersonSource();
    const access = await resolveGroupDeepOpen(input, cookieHeader, { groups, purchases: store, owners, persons });
    if (access.access === "denied") return failure(access.code);

    // 본문을 먼저 만든다. 본문 만들기가 던졌는데 열람 시각이 이미 남으면 환불 길이 닫힌다.
    const body =
      access.access === "group"
        ? await loadGroupDeepBody({ groupId: input.groupId, viewerResultId: input.viewerResultId, year: input.year })
        : await keptDeepBody(access.panel, { groups, persons });

    const marked = await store.markOpened(access.purchase.id, clock.now());
    if (marked.result === "not_openable") return failure("not_openable");
    return { status: "opened", body: { product: "group-deep", body } };
  } catch (error) {
    console.error("[fortune-calendar] store_failed", error instanceof Error ? error.message : String(error));
    return failure("store_failed");
  }
}

/** week·year 는 `findPeriodPurchase` -> `markOpened` -> `putDeepSnapshot` -> 본문 순서다. */
export async function openPeriodDeep(
  input: PeriodOpenInput,
  cookieHeader: string | null,
  deps?: OpenPeriodDeepDeps,
): Promise<OpenPeriodDeepResult> {
  if (!isPeriodOpenInput(input)) return failure("invalid_input");
  const { product, subjectId, periodKey } = input;
  if (product === "group-deep") {
    const { viewerResultId } = input;
    if (!isYearKey(periodKey) || typeof viewerResultId !== "string" || viewerResultId === "") return failure("invalid_input");
    return openGroupDeep({ groupId: subjectId, year: Number(periodKey), viewerResultId }, cookieHeader, deps);
  }
  if (product === "week-deep" ? !isWeekKey(periodKey) : !isYearKey(periodKey)) return failure("invalid_input");

  try {
    const { store, clock } = deps ?? { store: getPurchaseStore(), clock: systemClock };
    const purchase = await store.findPeriodPurchase({ product, subjectId, periodKey });
    if (purchase === null) return failure("not_found");

    const marked = await store.markOpened(purchase.id, clock.now());
    if (marked.result === "not_openable") return failure("not_openable");

    const body = await resolvePeriodBody(store, { ...purchase, openedAt: marked.openedAt }, { product, subjectId, periodKey });
    if (body === null) return failure("not_found");
    return { status: "opened", body };
  } catch (error) {
    console.error("[fortune-calendar] store_failed", error instanceof Error ? error.message : String(error));
    return failure("store_failed");
  }
}

export function httpStatusOfPeriodOpen(result: OpenPeriodDeepResult): 200 | 400 | 403 | 404 | 409 | 500 {
  return result.status === "opened" ? 200 : HTTP_STATUS_OF_ERROR[result.code];
}
