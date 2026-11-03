/**
 * 위젯 인수 시험(jsdom)이 한 경로로 가져다 쓰는 지원 모듈 모음이다.
 *
 * 실제 코드는 integration_test/acceptance/open-to-unlock/support/ 한 곳에만 있다. 여기서는 다시 내보내기만 한다.
 * 같은 코드를 두 벌 두면 한쪽만 고쳐져 어긋나기 때문이다.
 *
 * sqlite.ts 와 temp-store.ts 는 다시 내보내지 않는다. node:sqlite 와 파일 저장소는 node 환경에서만 돌고 위젯 시험이 쓰지 않는다.
 * sessions.ts 와 report-area.ts 도 node 환경 전용이라 빼고 timezone.ts 는 위젯 시험이 쓰지 않아 뺐다.
 *
 * JSX 를 쓰는 시험 파일은 머리에 classic 변환 pragma 두 줄을 두고 `React` 를 여기서 가져온다.
 * 루트에는 react 가 없어서 web-modules.ts 가 apps/web 의 사본을 빌린다.
 */

export * from "../../../../integration_test/acceptance/open-to-unlock/support/dom-reading";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/fetch-swap";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/fixtures";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/forbidden";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/match-paid-forbidden";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/match-paid-items";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/mutation-recorder";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/phrases";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/purchase-rows";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/report-source-mock";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/stubs";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/times";
export * from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
