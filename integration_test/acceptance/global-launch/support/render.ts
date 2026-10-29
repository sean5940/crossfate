/**
 * 페이지 렌더 도우미다. 스텁이나 페이지가 던져도 값으로 돌려받아 assertion 으로 비교하게 한다.
 *
 * `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 페이지를 렌더하는 시험 파일은 머리에 아래 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/global-launch/ 바로 아래 시험 파일 기준이다.
 * 앞 세 줄과 `@/i18n/config` 줄은 switch.ts 머리 주석과 같다.
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).globalLaunchOnConfig(await importOriginal()));
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
 *   vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
 *   }));
 *   vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
 *   vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
 *   vi.mock("@/lib/db", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("../open-to-unlock/support/page-env")).libDbModule,
 *   }));
 *   vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
 *   vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./support/render")).nextServerConnection,
 *   }));
 *
 * 마지막 줄은 첫 화면 페이지가 `connection()` 으로 요청 범위를 요구해서 필요하다(요청 밖에서는 던진다).
 * 렌더가 많은 파일은 머리에 `vi.setConfig({ testTimeout: 120_000 })` 도 둔다.
 * 요소를 만드는 함수는 시험 파일이 인자로 넘긴다. 이 모듈이 페이지 모듈을 정적으로 불러오지 않으므로
 * 대체 줄이 없는 파일이 이 모듈만 불러와도 수집이 깨지지 않는다.
 *
 * apps/web 의 타입은 `import type` 으로 가져온다.
 */

import type { ReactElement } from "react";

import { settle, type Settled } from "../../open-to-unlock/support/assert-helpers";
import { renderToHtmlStream } from "../../open-to-unlock/support/page-env";
import { withHtml } from "./dom";

/** 요청 범위 밖에서도 `connection()` 이 바로 끝나게 한다. */
export const nextServerConnection = { connection: async () => undefined };

/** 요소를 만들고 HTML 로 렌더한다. 만들다 던지거나 렌더 중 던지면 `{ ok: false }` 다. */
export function renderHtml(make: () => Promise<ReactElement> | ReactElement): Promise<Settled<string>> {
  return settle(async () => renderToHtmlStream(await make()));
}

/** `<html lang>` 값이다. 없으면 null 이다. */
export function htmlLang(html: string): string | null {
  return withHtml(html, (document) => document.documentElement.getAttribute("lang"));
}

/** 같은 Key 가 달린 요소 수다. */
export function keyCount(html: string, key: string): number {
  return withHtml(html, (document) => document.querySelectorAll(`[data-ux-key="${key}"]`).length);
}

/** Key 로 찾은 첫 요소의 안쪽 HTML 이다. 없으면 null 이다. */
export function innerHtmlOfKey(html: string, key: string): string | null {
  return withHtml(html, (document) => document.querySelector(`[data-ux-key="${key}"]`)?.innerHTML ?? null);
}

/**
 * 렌더한 HTML 의 보이는 글이다. 문서를 읽어 `visibleText` 에 넘긴다.
 * `visibleText` 는 시험 진입점 모듈의 export 라 시험 파일이 넘긴다.
 */
export function visibleTextOf(html: string, visibleText: (root: ParentNode) => string): string {
  return withHtml(html, (document) => visibleText(document.body));
}
