/**
 * epic-20261104 jsdom 인수 테스트(widget TC)가 한 경로로 가져오는 모음이다.
 *
 * - 이 폴더의 대역: `ga4`·`observer`·`share`·`network`·`press`.
 * - integration 쪽 지원 모듈: `keys`·`copy`·`clock`·`dom`·`fixtures`.
 * - 앞 에픽 도우미: `installLocationRecorder`·`resetLocationRecorder`·`createEventLog`(`checkout-flow`), `found`(`assert-helpers`),
 *   `React`·`renderToHtml`(`web-modules`).
 *
 * 뺀 것: `context`·`copy-heads`. 둘은 시험 파일이 `vi.mock` 줄에서 직접 가져오거나 TC 몸체에서 동적 import 한다.
 * 이 모음이 apps/web 서버 모듈을 정적 import 하지 않아야 jsdom 파일이 가져가도 던지지 않는다.
 * `fixtures` 는 apps/web 모듈을 함수 안에서 동적 import 하므로 여기서 읽어도 된다.
 */

export * from "./ga4";
export * from "./observer";
export * from "./share";
export * from "./network";
export * from "./press";

export * from "../../../../integration_test/acceptance/epic-20261104/support/keys";
export * from "../../../../integration_test/acceptance/epic-20261104/support/copy";
export * from "../../../../integration_test/acceptance/epic-20261104/support/clock";
export * from "../../../../integration_test/acceptance/epic-20261104/support/dom";
export * from "../../../../integration_test/acceptance/epic-20261104/support/fixtures";

export { createEventLog, installLocationRecorder, resetLocationRecorder } from "../../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
export { found } from "../../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
export { React, renderToHtml } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
