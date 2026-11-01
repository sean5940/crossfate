/**
 * 위젯 인수 시험(jsdom)이 한 경로로 가져다 쓰는 지원 모듈 모음이다.
 *
 * 실제 코드는 integration_test/acceptance/result-expectation-gap/support/ 와 reaction-bridge.ts 에만 있다.
 * 여기서는 다시 내보내기만 한다. 같은 코드를 두 벌 두면 한쪽만 고쳐져 어긋난다.
 *
 * `React` 와 `renderToHtml` 은 앞 에픽 web-modules.ts 에서, `stubFetch` 와 `stubFetchOffline` 은 fetch-swap.ts 에서 가져온다.
 * 이름이 겹치는 모듈을 `export *` 로 이으면 모호해지므로 이 넷은 이름을 하나씩 내보낸다.
 *
 * JSX 를 쓰는 시험 파일은 머리에 classic 변환 pragma 두 줄을 두고 `React` 를 여기서 가져온다.
 */

export * from "../../../../integration_test/acceptance/result-expectation-gap/support/browser-context";
export * from "../../../../integration_test/acceptance/result-expectation-gap/support/copy";
export * from "../../../../integration_test/acceptance/result-expectation-gap/support/html-reading";
export * from "../../../../integration_test/acceptance/result-expectation-gap/support/reading-fixture";
export * from "../../../../integration_test/acceptance/result-expectation-gap/support/store-swap";
export * from "./reaction-bridge";

export { stubFetch, stubFetchOffline } from "../../../../integration_test/acceptance/open-to-unlock/support/fetch-swap";
export { React, renderToHtml } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
