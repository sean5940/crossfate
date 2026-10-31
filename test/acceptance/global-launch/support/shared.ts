/**
 * global-launch 위젯 인수 시험(jsdom)이 한 경로로 가져다 쓰는 지원 모듈 모음이다.
 *
 * 실제 코드는 integration_test/acceptance/global-launch/support/ 한 곳에만 있다. 여기서는 다시 내보내기만 한다.
 * migration.ts 는 다시 내보내지 않는다. node:sqlite 와 파일 읽기는 node 환경 전용이고 위젯 시험이 쓰지 않는다.
 * unconfirmed.ts 는 apps/web 저장소·결제 확인 모듈을 값으로 불러오므로 쓰는 시험만 직접 가져간다.
 *
 * JSX 를 쓰는 시험 파일은 머리에 classic 변환 pragma 두 줄을 두고 `React` 를 여기서 가져온다.
 * 루트에는 react 가 없어서 apps/web 의 사본을 빌린다(open-to-unlock `web-modules.ts`).
 */

export * from "../../../../integration_test/acceptance/global-launch/support/countries";
export * from "../../../../integration_test/acceptance/global-launch/support/dom";
export * from "../../../../integration_test/acceptance/global-launch/support/fixtures";
export * from "../../../../integration_test/acceptance/global-launch/support/preflight";
export * from "../../../../integration_test/acceptance/global-launch/support/report-source";
export * from "../../../../integration_test/acceptance/global-launch/support/switch";
export { React, renderToHtml } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
