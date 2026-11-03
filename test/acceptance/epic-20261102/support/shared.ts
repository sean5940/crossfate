/**
 * epic-20261102 위젯 인수 시험(jsdom)이 한 경로로 가져다 쓰는 지원 모듈 모음이다.
 *
 * 실제 코드는 integration_test/acceptance/epic-20261102/support/ 한 곳에만 있다. 여기서는 다시 내보내기만 한다.
 * reading-count.ts 의 (라) `d1ReadingWorld` 는 `sqliteD1` 을 늦게 불러온다. jsdom 의 https 주소 아래에서는 이관 파일 경로가 풀리지 않아
 * 정적으로 불러오면 모듈을 읽는 순간 던지기 때문이다. widget 시험은 (가)~(다) 대역을 쓴다.
 * JSX 를 쓰는 시험 파일은 머리에 classic 변환 pragma 두 줄을 두고 `React` 를 여기서 가져온다.
 * 루트에는 react 가 없어서 apps/web 의 사본을 빌린다(open-to-unlock `web-modules.ts`).
 * `server-only` 대체 줄은 이 모음이 대신 걸 수 없다. 서버 모듈을 부르는 시험 파일이 머리에 복사한다(context-parts.ts 머리 주석).
 */

export * from "../../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
export * from "../../../../integration_test/acceptance/epic-20261102/support/context-parts";
export * from "../../../../integration_test/acceptance/epic-20261102/support/copy";
export * from "../../../../integration_test/acceptance/epic-20261102/support/fixtures";
export * from "../../../../integration_test/acceptance/epic-20261102/support/ga4-count";
export * from "../../../../integration_test/acceptance/epic-20261102/support/keys";
export * from "../../../../integration_test/acceptance/epic-20261102/support/reading-count";
export * from "../../../../integration_test/acceptance/epic-20261102/support/tc-helpers";
export { installResizeObserverStub, renderWithConsent, resetResizeObserverStub } from "./consent-render";
export { found } from "../../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
export { React, renderToHtml } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
