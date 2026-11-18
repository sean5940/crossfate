/**
 * epic-20261115 인수 시험 가운데 남은 TC-epic-20261115-001(`test/acceptance/epic-20261115/pillars.test.ts`)이 쓰는 도움이다.
 *
 * TC-epic-20261115-002~009 는 2증분 epic-20261115-i2 의 같은 번호 TC 로 옮겨 쓰고 지웠다(ADR-0040 2.8).
 * 옛 L 경로·bf5ee444 기준을 단언하던 머리 단언과 결과 넣기 도움은 그 시험들만 썼으므로 함께 지웠다.
 * 워크스페이스 패키지 값은 저장소 안 소스 경로로 읽는다(루트 `node_modules` 에 `@crossfate/*` 가 없다).
 */

export const loadEngines = () => import("../../../../packages/engines/src/index");
