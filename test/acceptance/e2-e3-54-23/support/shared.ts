/**
 * e2-e3-54-23 위젯 인수 시험(jsdom)이 한 경로로 가져다 쓰는 지원 모듈 모음이다.
 *
 * 실제 코드는 integration_test/acceptance/e2-e3-54-23/support/ 와 이 폴더의 세 대역에만 있다. 여기서는 다시 내보내기만 한다.
 * `result-world`·`module-holders`·`tz-runner` 는 내보내지 않는다. `sqliteD1()` 을 쓰는 node 전용 모듈이라 jsdom 의 https 주소 아래에서 읽으면 던진다.
 * 결과 화면이 필요한 시험은 node 쪽 파일에서 돌린다.
 * `server-only` 대체 줄은 이 모음이 대신 걸 수 없다. `luckDeepFlowDouble().element()` 를 부르는 시험 파일이 머리에 복사한다.
 * JSX 를 쓰는 시험 파일은 머리에 classic 변환 pragma 두 줄을 두고 `React` 를 여기서 가져온다.
 */

export * from "../../../../integration_test/acceptance/e2-e3-54-23/support/axes-access";
export * from "../../../../integration_test/acceptance/e2-e3-54-23/support/copy";
export * from "../../../../integration_test/acceptance/e2-e3-54-23/support/dom-order";
export * from "../../../../integration_test/acceptance/e2-e3-54-23/support/fixtures";
export * from "../../../../integration_test/acceptance/e2-e3-54-23/support/keys";
export * from "../../../../integration_test/acceptance/e2-e3-54-23/support/purchase-doubles";
export * from "./ga4-probe";
export * from "./intersection-observer";
export * from "./reaction-double";

export { React, renderToHtml } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
