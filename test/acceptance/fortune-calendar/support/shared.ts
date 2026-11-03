/**
 * 위젯 인수 시험(jsdom)이 한 경로로 가져다 쓰는 운세 달력 지원 모듈 모음이다.
 *
 * 실제 코드는 integration_test/acceptance/fortune-calendar/support/ 한 곳에만 있다. 여기서는 다시 내보내기만 한다.
 * 같은 코드를 두 벌 두면 한쪽만 고쳐져 어긋나기 때문이다.
 *
 * node 전용 모듈은 다시 내보내지 않는다. purchase-stores.ts(node:sqlite·파일 저장소)와 module-mocks.ts·holders.ts(서버 모듈 대체),
 * read-watch.ts(서버 모듈 spy), approval.ts·stubs.ts(결제 대행사·결과 생성기 대역)는 jsdom 에서 불러 쓸 일이 없다.
 * render.ts 는 순수 부분(`uxKeysInOrder`·`areaTextByTitle`)만 jsdom 에서 쓴다. 같은 파일의 페이지 렌더 함수는 동적 import 라
 * 부르지 않으면 서버 코드가 돌지 않는다.
 * 세션 P·O 도구(sessions.ts)도 node 환경 전용이라 빼고, 지연·reject·상태 코드를 만드는 fetch 바꿔 끼우기와 DOM 읽기,
 * apps/web 의 react 사본(`React`)은 open-to-unlock 의 것을 그대로 다시 내보낸다.
 *
 * JSX 를 쓰는 시험 파일은 머리에 classic 변환 pragma 두 줄을 두고 `React` 를 여기서 가져온다.
 * 루트에는 react 가 없어서 web-modules.ts 가 apps/web 의 사본을 빌린다.
 */

export * from "../../../../integration_test/acceptance/fortune-calendar/support/dates";
export * from "../../../../integration_test/acceptance/fortune-calendar/support/forbidden";
export * from "../../../../integration_test/acceptance/fortune-calendar/support/groups";
export * from "../../../../integration_test/acceptance/fortune-calendar/support/key-check";
export * from "../../../../integration_test/acceptance/fortune-calendar/support/observe";
export * from "../../../../integration_test/acceptance/fortune-calendar/support/pairs";
export * from "../../../../integration_test/acceptance/fortune-calendar/support/purchases";
export { areaTextByTitle, uxKeysInOrder } from "../../../../integration_test/acceptance/fortune-calendar/support/render";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/dom-reading";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/fetch-swap";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
