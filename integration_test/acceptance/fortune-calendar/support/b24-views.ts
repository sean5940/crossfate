/**
 * batch 24 의 주간 열람 기록 시험(TC-fortune-calendar-044·045·084)이 함께 쓰는 도우미다.
 *
 * - `nextHeadersWithRequestHeaders`: `next/headers` 대체 값이다. 쿠키는 module-mocks.ts 의 세션 대체와 같고
 *   `headers()` 는 거기에 요청 헤더(`User-Agent` 등)를 더해 낸다. 시험 파일이 머리에 아래 줄을 복사한다.
 *
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/b24-views")).nextHeadersWithRequestHeaders);
 *
 * - `useRequestHeaders(headers)`: 이후 페이지가 읽는 요청 헤더를 바꾼다. `User-Agent` 를 주지 않으면 일반 브라우저 값(`BROWSER_USER_AGENT`)이다.
 * - `resetRequestHeaders()`: 처음 상태(일반 브라우저)로 돌린다. 시험 파일이 `afterEach` 에서 부른다.
 * - `viewRows(store)`: 열람 기록 행을 `<종류>|<대상>|<주>` 글자로 바꿔 정렬해 낸다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { WeeklyViewRow } from "@/server/metrics/weekly-views";

import { nextHeadersFortuneModule } from "./module-mocks";

export const BROWSER_USER_AGENT =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";

let requested: Record<string, string> = {};

export function useRequestHeaders(headers: Record<string, string>): void {
  requested = { ...headers };
}

export function resetRequestHeaders(): void {
  requested = {};
}

export const nextHeadersWithRequestHeaders = {
  ...nextHeadersFortuneModule,
  headers: async () => {
    const headers = await nextHeadersFortuneModule.headers();
    if (!("user-agent" in lowerCased(requested))) headers.set("user-agent", BROWSER_USER_AGENT);
    for (const [name, value] of Object.entries(requested)) headers.set(name, value);
    return headers;
  },
};

function lowerCased(source: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(source).map(([name, value]) => [name.toLowerCase(), value]));
}

export function viewRows(rows: readonly WeeklyViewRow[]): string[] {
  return rows.map((row) => `${row.kind}|${row.targetId}|${row.week}`).sort();
}
