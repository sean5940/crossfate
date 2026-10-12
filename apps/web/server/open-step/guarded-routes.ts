/**
 * 리포트 본문이 새면 안 되는 경로의 목록이다 (ADR-0001 6절 `OPEN_STEP_GUARDED_ROUTES`).
 *
 * 스텁이 아니라 실제 목록이다. 63977d6 의 `apps/web/app` 에서 구매 기록으로 잠금을 판정하는 곳
 * (`findUnlockedPurchase`·`isUnlocked` 를 쓰는 파일)을 모두 찾아 정했다.
 * 그 밖에 본문이나 잠금 판정을 다루는 서버 액션과 route handler 는 없었다. 아래 둘은 일부러 뺐다.
 *   - `apps/web/app/api/payment/webhook/route.ts` 의 `POST`: 응답이 상태 코드만 있는 빈 본문이고 구매 기록을 쓰기만 한다.
 *     서명 검증이 먼저라 열어보기 입력으로 부를 수 없고 새어 나갈 본문도 없다.
 *   - `apps/web/app/[locale]/legal/[slug]/page.tsx`: 약관 페이지라 리포트도 구매 기록도 읽지 않는다.
 *     열어보기 약관 절은 이 페이지의 환불 정책 문서(slug `refund`, 주소 `/legal/refund`)에 들어간다.
 *
 * `path` 는 `[locale]`·`[id]` 자리표시가 든 경로 틀이다. 서버 액션은 URL 경로가 없어 `module` 과 같은 값을 둔다.
 * `exportName` 은 렌더 시험이 그 모듈에서 부를 export 이름이다. 기본 export 는 `default` 로 적는다.
 * 종류별 개수와 `module` 파일과 `exportName` 의 export 선언은 `guarded-routes.test.ts` 로 확인한다.
 */

export interface GuardedRoute {
  name: string;
  kind: "page" | "opengraph" | "server_action" | "payment_return" | "route_handler";
  path: string;
  module: string;
  exportName: string;
}

export const OPEN_STEP_GUARDED_ROUTES: readonly GuardedRoute[] = [
  {
    name: "result-page",
    kind: "page",
    path: "/[locale]/result/[id]",
    module: "apps/web/app/[locale]/result/[id]/page.tsx",
    exportName: "default",
  },
  {
    name: "match-page",
    kind: "page",
    path: "/[locale]/match/[id]",
    module: "apps/web/app/[locale]/match/[id]/page.tsx",
    exportName: "default",
  },
  {
    name: "result-opengraph",
    kind: "opengraph",
    path: "/[locale]/result/[id]/opengraph-image",
    module: "apps/web/app/[locale]/result/[id]/opengraph-image.tsx",
    exportName: "default",
  },
  {
    name: "match-opengraph",
    kind: "opengraph",
    path: "/[locale]/match/[id]/opengraph-image",
    module: "apps/web/app/[locale]/match/[id]/opengraph-image.tsx",
    exportName: "default",
  },
  {
    name: "unlock-report",
    kind: "server_action",
    path: "apps/web/app/actions.ts",
    module: "apps/web/app/actions.ts",
    exportName: "unlockReport",
  },
  {
    name: "confirm-payment",
    kind: "server_action",
    path: "apps/web/app/actions.ts",
    module: "apps/web/app/actions.ts",
    exportName: "confirmPayment",
  },
  {
    name: "payment-return",
    kind: "payment_return",
    path: "/api/payment/return/[locale]/[productId]/[targetId]",
    module: "apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts",
    exportName: "GET",
  },
  {
    name: "open-step-open",
    kind: "route_handler",
    path: "/api/open-step/open",
    module: "apps/web/app/api/open-step/open/route.ts",
    exportName: "POST",
  },
];
