/**
 * 결과를 만들고 창작자나 다른 브라우저로 결과 화면을 읽는 TC 가 함께 쓰는 도우미다. node 환경 전용이다.
 *
 * - 저장소는 `sqliteD1()` 위 `d1Store` 이고 `@/lib/db` 대체(`module-holders.ts`)가 이것을 낸다.
 *   `sqliteD1()` 은 jsdom 의 https 주소 아래에서 모듈을 읽는 순간 던지므로 늦게 불러오고 jsdom 쪽 `shared.ts` 는 이 파일을 내보내지 않는다.
 * - 결과 수는 구현 원천을 거치지 않고 직접 `select count(*)` 로 센다.
 * - 창작자 문맥은 소유 쿠키(`own_<아이디>`)와 시험 열쇠를, 다른 브라우저 문맥은 쿠키 없음·다른 결과 쿠키·변조 쿠키를 건다.
 *   쿠키 서명은 앞 에픽 `browser-context.ts`·`sessions.ts` 가 계산한다.
 * - 서버 모듈(`resultPageElement` 등)은 모두 동적 import 한다. 부르는 TC 파일이 머리에 `server-only` 와 `next/*` 대체 줄을 둔다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { expect } from "vitest";

import type { AppLocale } from "@/i18n/config";
import type { BirthFixtureInput } from "@/components/start-intent/birth-flow";
import type { D1Database } from "@/lib/db/d1";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { SESSION_O, resetSession, sessionP, useSession } from "../../open-to-unlock/support/sessions";
import { useStore } from "../../open-to-unlock/support/store-holder";
import { creatorContext, otherBrowserContexts, restoreOwnerSecret, useBrowserContext, useOwnerSecret } from "../../result-expectation-gap/support/browser-context";
import { renderStreamDocument, type StreamDocument } from "../../epic-20261102/support/tc-helpers";
import { resetModuleHolders, useLibDbStore } from "./module-holders";

export type OtherBrowserKind = "none" | "other-result" | "tampered";

let activeCookie: string | null = null;

/** 새 SQLite D1 을 열고 `@/lib/db` 의 저장소로 건다. */
export async function openResultWorld(): Promise<{ db: D1Database }> {
  const { sqliteD1 } = await import("@/lib/__tests__/sqliteD1");
  const { d1Store } = await import("@/lib/db/d1");
  const db = sqliteD1();
  useLibDbStore(d1Store(db));
  return { db };
}

/** 생년월일 제출 처리기를 불러 결과를 만들고 결과 아이디와 이동 주소를 낸다. */
export async function createResult(input: { locale: AppLocale; birth: BirthFixtureInput }): Promise<{ resultId: string; location: string }> {
  const { submitBirthForm } = await import("@/components/start-intent/birth-flow");
  return submitBirthForm(input);
}

/** 저장소에 든 개인 결과 수다. */
export async function countReadings(db: D1Database): Promise<number> {
  const row = await db.prepare("select count(*) as n from readings").first<{ n: number }>();
  return row?.n ?? -1;
}

/** 이후 결과 화면과 쿠키 읽기가 이 결과를 만든 브라우저로 돈다. */
export function useCreator(resultId: string): void {
  const context = creatorContext(resultId);
  useBrowserContext(context);
  useSession(sessionP([resultId]));
  useOwnerSecret();
  activeCookie = context.cookie;
}

/** 이후 결과 화면과 쿠키 읽기가 다른 브라우저로 돈다. 세 종류는 쿠키 없음·다른 결과의 쿠키·변조한 쿠키다. */
export function useOtherBrowser(resultId: string, kind: OtherBrowserKind): void {
  const context = otherBrowserContexts(resultId).find((candidate) => candidate.name === kind);
  if (context === undefined) throw new Error(`useOtherBrowser: 알 수 없는 문맥 ${kind}`);
  useBrowserContext(context);
  useSession(SESSION_O);
  useOwnerSecret();
  activeCookie = context.cookie;
}

/** 지금 고른 브라우저의 Cookie 헤더 값이다. 반응 요청 다리가 이 값을 쓴다. 고르지 않았거나 쿠키가 없으면 null 이다. */
export function activeCookieHeader(): string | null {
  return activeCookie;
}

/**
 * 쿠키 문맥·세션·열쇠·모듈 보관값·구매 기록을 처음 상태로 돌린다. TC 파일이 `afterEach` 에서 부른다.
 * 구매 기록 보관 모듈(`store-holder.ts`)에는 되돌리는 함수가 없어 빈 메모리 저장소를 다시 건다.
 * 그러지 않으면 앞 TC 가 넣은 luck-deep 기록이 다음 TC 의 결과 화면에 남는다.
 */
export function resetResultWorld(): void {
  restoreOwnerSecret();
  resetSession();
  resetModuleHolders();
  useStore(createMemoryPurchaseStore([]));
  activeCookie = null;
}

/** 결과 화면을 스트리밍 렌더로 끝까지 읽은 문서를 낸다. 닫는 것은 부른 쪽이 `close()` 로 한다. */
export async function renderResultDocument(locale: AppLocale, resultId: string): Promise<StreamDocument> {
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  return renderStreamDocument(await resultPageElement(locale, resultId));
}

/** 켜진 언어에 영어가 든 것을 단언한다. 머리 단언이다. */
export async function assertEnglishEnabled(): Promise<void> {
  const { enabledLocales } = await import("@/i18n/config");
  expect(enabledLocales(), "영어가 켜져 있어야 한다").toContain("en");
}
