/**
 * 운세 달력 상세 본문이 새면 안 되는 경로의 목록이다 (ADR-0006 6절 `FORTUNE_CALENDAR_GUARDED_ROUTES`).
 *
 * 스텁이 아니라 실제 목록이다. ADR-0006 2절 「응답 경로 목록」의 열다섯 곳을 그대로 옮겼다.
 * 궁합·결과 페이지와 두 opengraph 이미지, 그룹 페이지·들어오기 페이지와 그룹 opengraph 이미지,
 * 기존 서버 액션 둘, 결제 복귀 경로, 기간 상세 열어보기 route, 그룹 route handler 넷이다.
 * 열어보기 목록(`OPEN_STEP_GUARDED_ROUTES`)과 같은 꼴이고 합치지 않는다. 렌더 시험이 두 목록을 따로 돈다.
 *
 * `path` 는 `[locale]`·`[id]` 자리표시가 든 경로 틀이다. 서버 액션은 URL 경로가 없어 `module` 과 같은 값을 둔다.
 * `exportName` 은 렌더 시험이 그 모듈에서 부를 export 이름이다. 기본 export 는 `default` 로 적는다.
 * 종류별 개수와 `module` 파일과 `exportName` 의 export 선언은 `guarded-routes.test.ts` 로 확인한다.
 */

import type { GuardedRoute } from "@/server/open-step/guarded-routes";

export const FORTUNE_CALENDAR_GUARDED_ROUTES: readonly GuardedRoute[] = [
  {
    name: "match-page",
    kind: "page",
    path: "/[locale]/match/[id]",
    module: "apps/web/app/[locale]/match/[id]/page.tsx",
    exportName: "default",
  },
  {
    name: "result-page",
    kind: "page",
    path: "/[locale]/result/[id]",
    module: "apps/web/app/[locale]/result/[id]/page.tsx",
    exportName: "default",
  },
  {
    name: "group-page",
    kind: "page",
    path: "/[locale]/group/[id]",
    module: "apps/web/app/[locale]/group/[id]/page.tsx",
    exportName: "default",
  },
  {
    name: "group-join-page",
    kind: "page",
    path: "/[locale]/group/[id]/join",
    module: "apps/web/app/[locale]/group/[id]/join/page.tsx",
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
    name: "result-opengraph",
    kind: "opengraph",
    path: "/[locale]/result/[id]/opengraph-image",
    module: "apps/web/app/[locale]/result/[id]/opengraph-image.tsx",
    exportName: "default",
  },
  {
    name: "group-opengraph",
    kind: "opengraph",
    path: "/[locale]/group/[id]/opengraph-image",
    module: "apps/web/app/[locale]/group/[id]/opengraph-image.tsx",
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
    name: "fortune-calendar-open",
    kind: "route_handler",
    path: "/api/fortune-calendar/open",
    module: "apps/web/app/api/fortune-calendar/open/route.ts",
    exportName: "POST",
  },
  {
    name: "groups-create",
    kind: "route_handler",
    path: "/api/groups",
    module: "apps/web/app/api/groups/route.ts",
    exportName: "POST",
  },
  {
    name: "groups-join",
    kind: "route_handler",
    path: "/api/groups/[id]/join",
    module: "apps/web/app/api/groups/[id]/join/route.ts",
    exportName: "POST",
  },
  {
    name: "groups-leave",
    kind: "route_handler",
    path: "/api/groups/[id]/leave",
    module: "apps/web/app/api/groups/[id]/leave/route.ts",
    exportName: "POST",
  },
  {
    name: "groups-delete",
    kind: "route_handler",
    path: "/api/groups/[id]/delete",
    module: "apps/web/app/api/groups/[id]/delete/route.ts",
    exportName: "POST",
  },
];
