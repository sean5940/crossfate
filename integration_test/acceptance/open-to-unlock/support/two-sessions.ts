/**
 * 결과·궁합 페이지를 결제한 브라우저(세션 P)와 결제 기록이 없는 브라우저(세션 O)에서 차례로 렌더해 HTML 을 돌려주는 도우미다.
 * 같은 저장소 상태에서 두 브라우저가 받는 report_area 가 같은지 두 세션 시험이 견줄 때 쓴다.
 *
 * - `renderAs(session, product, subjectId)`: 세션 하나를 골라 `renderPage` 로 렌더한 HTML 이다. 렌더가 던지면 그대로 던진다.
 * - `renderBothSessions(product, subjectId)`: 세션 P 와 세션 O 순서로 렌더한 HTML 을 `{ p, o }` 로 돌려준다.
 *   어느 쪽이 던져도 끝나면 현재 세션을 O 로 되돌린다.
 *
 * 세션은 sessions.ts 의 `useSession` 으로 고른다. 이 모듈을 쓰는 시험 파일은 sessions.ts 머리 주석대로 `next/headers` 대체를 세션용으로 걸고
 * 최상위에 `afterEach(resetSession)` 을 둔다. 페이지 렌더에 필요한 나머지 모듈 대체는 page-env.ts 머리 주석과 같다.
 * 던질 수 있는 호출이라 시험은 `settle` 로 감싸 `ok` 부터 단언한다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { renderPage } from "./page-env";
import { SESSION_O, sessionP, useSession } from "./sessions";
import type { BrowserSession } from "./sessions";

export interface SessionPages {
  p: string;
  o: string;
}

/** 세션을 고르고 상품의 결과·궁합 페이지를 렌더한 HTML 이다. */
export async function renderAs(session: BrowserSession, product: PremiumProduct, subjectId: string): Promise<string> {
  useSession(session);
  return renderPage(product, subjectId);
}

/** 세션 P 와 세션 O 에서 차례로 렌더한 HTML 둘이다. 끝나면 현재 세션이 O 다. */
export async function renderBothSessions(product: PremiumProduct, subjectId: string): Promise<SessionPages> {
  try {
    const p = await renderAs(sessionP(), product, subjectId);
    const o = await renderAs(SESSION_O, product, subjectId);
    return { p, o };
  } finally {
    useSession(SESSION_O);
  }
}
