// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
// 저장소 대역은 sqliteD1 하나를 결과·궁합·legacy 구매(d1Store)와 PurchaseRecord(createD1PurchaseStore)가 함께 써서
// 같은 purchases 표를 보게 한다. 시험 파일 머리의 vi.mock 이 아래 대역 값으로 모듈을 바꾼다.
// 구매 저장소 SQL 의 `?1` 자리표시는 Node 22.23 아래의 node:sqlite 가 못 묶어서 numberedD1 로 감싼다.
import type { AppLocale } from "@/i18n/config";
import { numberedD1 } from "@/lib/__tests__/numberedD1";
import { tableColumns } from "@/lib/__tests__/sqliteD1";
import { d1Store, type D1Database } from "@/lib/db/d1";
import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import copyReviewRows from "../copy-review-83.json";

let currentDb: D1Database | null = null;

/** 지금 시험이 쓰는 DB 다. 처음 부르면 이관을 모두 적용한 새 DB 를 연다. */
export function fixtureDb(): D1Database {
  currentDb ??= numberedD1();
  return currentDb;
}

/** 시험마다 beforeEach 에서 불러 앞 시험이 남긴 행을 버린다. */
export function resetFixtureDb(): D1Database {
  currentDb = numberedD1();
  return currentDb;
}

/** `@/lib/db` 를 대신한다. `getPurchaseStore` 도 `d1Binding` 을 보므로 같은 DB 의 D1 구현을 낸다. */
export const fixtureDbModule = {
  d1Binding: () => fixtureDb(),
  store: () => d1Store(fixtureDb()),
  storeKind: () => "d1" as const,
};

/** `@/server/purchases/purchase-store` 의 원래 모듈에 덧씌울 값이다. */
export const fixturePurchaseStoreModule = {
  getPurchaseStore: () => createD1PurchaseStore(fixtureDb()),
};

const cookieJar = new Map<string, string>();

/** 요청 Cookie 헤더를 통째로 바꾼다. 빈 문자열이면 쿠키 없는 요청이다. */
export function setFixtureCookieHeader(header: string): void {
  cookieJar.clear();
  for (const part of header.split(";")) {
    const at = part.indexOf("=");
    if (at > 0) cookieJar.set(part.slice(0, at).trim(), part.slice(at + 1).trim());
  }
}

function cookieHeader(): string {
  return [...cookieJar].map(([name, value]) => `${name}=${value}`).join("; ");
}

/** `next/headers` 를 대신한다. 서버 액션이 cookies().set 으로 준 쿠키도 같은 요청 쿠키에 남는다. */
export const fixtureHeadersModule = {
  headers: async () => new Headers(cookieJar.size > 0 ? { cookie: cookieHeader() } : {}),
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value === undefined ? undefined : { name, value };
    },
    getAll: () => [...cookieJar].map(([name, value]) => ({ name, value })),
    has: (name: string) => cookieJar.has(name),
    set: (name: string, value: string) => {
      cookieJar.set(name, value);
    },
    delete: (name: string) => {
      cookieJar.delete(name);
    },
  }),
};

/**
 * 초대 주소의 아이디는 초대한 사람의 결과 아이디 그 자체라 초대를 따로 만드는 경로가 없다.
 * 초대 페이지처럼 그 결과를 읽어 보고 없으면 실패한다.
 */
export async function seedInviteForTest(locale: AppLocale, inviterResultId: string): Promise<{ inviteId: string }> {
  // `@/lib/store` 는 대체한 `@/lib/db` 를 import 하므로 대역 모듈이 다 읽힌 뒤에 불러온다.
  const { getReading } = await import("@/lib/store");
  if ((await getReading(inviterResultId)) === null) {
    throw new Error(`초대할 결과가 없습니다(${locale}): ${inviterResultId}`);
  }
  return { inviteId: inviterResultId };
}

/** 결제 확인은 legacy 구매 기록(recordPurchase)으로, 열람 시각은 구매 저장소의 markOpened 로 남긴다. */
export async function seedPurchaseForTest(
  product: PremiumProduct,
  subjectId: string,
  opts: { confirmed: boolean; openedAt: Date | null; consentCheckedAt?: Date },
): Promise<void> {
  const db = fixtureDb();
  await d1Store(db).recordPurchase(product, subjectId, null, opts.confirmed, {
    amount: 1000,
    paymentId: `payment-fixture-${product}-${subjectId}`,
    consentedAt: opts.consentCheckedAt?.toISOString(),
  });
  if (opts.openedAt === null) return;

  const purchases = createD1PurchaseStore(db);
  const record = await purchases.findBySubject(product, subjectId);
  if (record === null) throw new Error(`시드한 구매를 다시 읽지 못했습니다: ${product} ${subjectId}`);
  const opened = await purchases.markOpened(record.id, opts.openedAt);
  if (opened.result === "not_openable") throw new Error(`열 수 없는 구매입니다: ${opened.reason}`);
}

/** 동의 체크 시각은 legacy 구매 기록의 consentedAt 이다. columns 는 purchases 표의 칸 이름이다. */
export async function readConsentCheckedAtForTest(
  product: PremiumProduct,
  subjectId: string,
): Promise<{ checkedAt: Date | null; columns: readonly string[] }> {
  const db = fixtureDb();
  const found = await d1Store(db).findPurchase(product, subjectId);
  const columns = (await tableColumns(db)).purchases ?? [];
  return { checkedAt: found?.consentedAt ? new Date(found.consentedAt) : null, columns };
}

export type ScreenId = "home" | "birth" | "result" | "checkout" | "invite" | "match" | "type" | "group" | "receipt";

const SCREEN_IDS: readonly ScreenId[] = ["home", "birth", "result", "checkout", "invite", "match", "type", "group", "receipt"];
const APP_LOCALES: readonly AppLocale[] = ["ko", "en"];

export const COPY_REVIEW_83_PATH = "apps/web/test-support/copy-review-83.json";

/** copy-review-83.json 을 읽어 행마다 칸 모양을 확인한다. 모양이 틀린 행이 있으면 그 id 로 실패한다. */
export function loadCopyReview83(): readonly { id: string; screen: ScreenId; locale: AppLocale; route?: string; before: string }[] {
  return (copyReviewRows as readonly Record<string, unknown>[]).map((row, index) => {
    const { id, screen, locale, route, before } = row;
    if (
      typeof id !== "string" ||
      id === "" ||
      !SCREEN_IDS.includes(screen as ScreenId) ||
      !APP_LOCALES.includes(locale as AppLocale) ||
      (route !== undefined && typeof route !== "string") ||
      typeof before !== "string"
    ) {
      throw new Error(`copy-review-83.json ${index}번째 행의 모양이 틀렸습니다: ${JSON.stringify(row)}`);
    }
    return {
      id,
      screen: screen as ScreenId,
      locale: locale as AppLocale,
      ...(route === undefined ? {} : { route }),
      before,
    };
  });
}
