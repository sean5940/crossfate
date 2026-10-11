/**
 * 리포트 본문을 내보내지 않아야 하는 응답 경로 목록.
 *
 * 렌더 테스트가 이 목록을 돌며 열기 전 구매의 응답에 섹션 본문이 없는지 확인한다.
 * 이 모듈은 아무것도 import 하지 않는다. `server-only` 모듈을 끌어오면 vitest 가
 * import 하는 순간에 던지기 때문이다.
 *
 * 항목을 찾은 방법: `apps/web/app` 에서 `findUnlockedPurchase`·`isUnlocked`·
 * `findPurchase` 를 부르는 파일을 찾았다. `actions.ts`(`unlockReport`·`confirmPayment`)
 * 와 결과·궁합 페이지와 궁합 공유 이미지가 나왔다. 리포트 본문을 만드는
 * `buildLuckReport`·`buildMatchReport` 는 결과·궁합 두 페이지만 부르므로 숨은 본문
 * 경로는 없다. `confirmPayment` 와 결제 복귀 `GET` 은 `paymentAdapter().confirm` 을
 * 거쳐 `lib/payment/confirm.ts` 의 `findPurchase` 에 간접으로 닿는다.
 *
 * 넣지 않은 것: `createReading`·`pickGender`·`deleteMyReading`·`createMatch` 는 구매
 * 기록도 본문도 다루지 않는다. 결제 웹훅(`app/api/payment/webhook/route.ts`)은 구매를
 * 기록하지만 상태 코드만 돌려준다. 결과 페이지의 공유 이미지는 지금 잠금 판정을 부르지
 * 않는다. 그래도 설계가 두 공유 이미지를 모두 목록에 두라고 해서 넣었다.
 *
 * 기본 내보내기는 `exportName` 을 `default` 로 적는다. 페이지 함수의 실제 이름은
 * 호출에 쓰이지 않는다. 서버 액션은 URL 경로가 없어 `path` 에 `module` 과 같은 값을 둔다.
 *
 * 약관의 환불 정책 slug 는 `refund` 다(`apps/web/i18n/legal/KR.ko.json` 과
 * `apps/web/lib/legal.ts` 의 `LEGAL_SLUGS`). 열어보기 약관 절은 이 slug 의 문서에 붙는다.
 */

export interface GuardedRoute {
  name: string;
  kind: "page" | "opengraph" | "server_action" | "payment_return" | "route_handler";
  /** `[locale]`·`[id]` 자리표시가 든 경로 틀이다. */
  path: string;
  /** 저장소 뿌리 기준 상대 경로다. */
  module: string;
  /** 렌더 테스트가 그 모듈에서 부를 export 이름이다. */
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
