<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: result-expectation-gap
task-id: TASK-30
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-30.md
  - .planning/epics/result-expectation-gap/context/TASK-30.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-30 `FoldedSectionList` 의 옛 `sections` 입력 갈래를 걷는다

## 판정 요약

- 만드는 것: `FoldedSectionList` 가 옛 입력 `sections` 를 읽던 캐스팅 줄과 그 위 주석 두 줄, 옛 입력일 때 묶음 없이 그리던 반환 갈래를 지운다. `allSections` 는 `props.groups` 에서만 만든다. 묶음 렌더 마크업·상태·이벤트 줄은 그대로다.
- 지금 판정할 것: 없음. task 3절 멈춤 조건(인수 시험에 `sections={` 호출이 남음)은 성립하지 않았다. epic root `1b34d129` 의 `folded-sections.test.tsx` 는 `groups` 로만 부른다.
- 남은 위험: 없음. 운영 호출(`ResultBody.tsx`)과 단위 시험은 이미 `groups` 다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 작은 변경 예외를 썼다. 바꿀 파일이 컴포넌트 하나와 이 문서 하나이고 batch 가 하나라 subagent 없이 이 세션이 직접 고쳤다.
- A2: V3 의 base 실행 시험 수는 단위 시험 파일이 이 PR 에서 바뀌지 않아 head 와 같은 7건이다. base 에서 따로 돌리지 않았다.
- A3: 인수 시험 리포트는 저장소 밖(`.worktrees/wt-result-expectation-gap-TASK-30.{base,head}-acc.json`)에 받았고 커밋하지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/result-layout/FoldedSectionList.tsx` | 수정 | 옛 `sections` 갈래(41~44행 주석·캐스팅, 104~110행 반환)를 걷고 `allSections` 를 `groups` 에서만 만든다 | read |
| `.planning/epics/result-expectation-gap/impl/TASK-30.md` | 신규 | 이 task 의 구현 문서 | - |

**손대지 말 것**: `renderSection`·`toggle`·`useState` 초깃값·`result_section_open` 이벤트 줄과 마크업·클래스, `section-groups.ts`, `ResultBody.tsx`, 인수 시험, 단위 시험 기대값.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 옛 `sections` 입력 갈래를 걷는다 | 2절 두 파일 | V1~V6 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 옛 칸 이름·옛 호출 검색 | 두 검색 모두 0줄 |
| V2 | 1 | widget | folded-sections 단독 실행 | TC-004·005 통과, 실행 2·skip 0 |
| V3 | 1 | unit | FoldedSectionList 단위 시험 | 통과, 실행 수 base 와 같음 |
| V4 | 1 | static | diff 경로·더한 줄 | 경로 둘, 더한 줄은 `allSections` 한 줄 |
| V5 | 1 | integration | CIC-0002 명령 head·base | 실패 목록 비교 |
| V6 | 1 | static | 게이트 래퍼 | `GATE_VERIFY_RESULT=green` |

## 5. 리스크·트레이드오프

- 리스크: 옛 입력으로 부르는 호출이 어딘가 남아 있으면 `props.groups` 가 없어 던진다.
- 대응: `apps`·`test`·`integration_test` 의 `*.tsx` 에서 `FoldedSectionList sections=` 가 0줄이다. 타입이 `groups` 를 필수로 요구해 타입 검사도 잡는다.
- graphify skip 사유: 내보내는 심볼과 시그니처가 그대로다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static: 컴포넌트에서 `legacySections\|sections\?:` 0줄. `apps`·`test`·`integration_test` 의 `*.tsx` 에서 `FoldedSectionList sections=` 0줄(Grep 도구)<br>V2 충족 · widget: `folded-sections.test.tsx` 2 passed, skip 0<br>V3 충족 · unit: `FoldedSectionList.test.tsx` 7 passed. base 도 같은 파일이라 7<br>V4 충족 · static: diff 경로는 2절 둘. 컴포넌트 diff 의 더한 줄은 `const allSections = props.groups.flatMap((group) => group.sections);` 한 줄이고 나머지 12줄은 지운 줄<br>V5 충족 · integration: 아래 「인수 시험 전체」<br>V6 일부 충족 · static: 게이트 래퍼 green(아래) | skip — 시그니처 그대로 | 해당 없음 — 지운 갈래를 타는 호출이 없어 새 시험을 더하지 않았다 | 테스트: test/acceptance/result-expectation-gap/folded-sections.test.tsx ← V2 — 케이스 2개(기존 시험 재실행)<br>테스트: apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx ← V3 — 케이스 7개(기존 시험 재실행)<br>케이스 판단: 새 시험 없음. 동작이 바뀌지 않아 기존 시험이 그대로 지킨다<br>주석 문체: 새 주석 0건 |

- 인수 시험 전체(V5, `corepack pnpm test test/acceptance integration_test/acceptance`):
  - base(`1b34d129`): 1864건 중 통과 1848·실패 16·skip 0.
  - head: 1864건 중 통과 1849·실패 15·skip 0.
  - head 실패 15건은 base 실패 16건에 모두 들어 있다. base 에만 있던 실패는 `TC-epic-20261104-027 생년월일 폼에 잘못된 날짜를 브라우저에서 제출하면…`(`task2-forms-golden.test.tsx`) 하나다. base 에서 그 파일만 다시 돌리면 17건 모두 통과해 부하에 따른 간헐 실패로 본다. 이 PR 이 새로 깨뜨린 시험은 0건이다.
  - 두 쪽 모두 실패한 15건: `TC-epic-20261104-034`, `TC-epic-20261115-i2-002`·`003`·`004`·`007`, `TC-epic-20261116-i2-005`·`008`, `TC-result-expectation-gap-035`·`036`, `TC-epic-20261119-001`·`002`·`014`·`015`·`016`·`017`.
- 게이트 래퍼(V6): `gate_verify.sh --base origin/epic/result-expectation-gap` 가 `GATE_VERIFY_RESULT=green checks=4` 였다. task 모드라 설치·관련 단위 시험(`vitest run --changed`)·타입 검사·린트를 돌았다. 전체 단위 시험과 빌드는 래퍼가 빼고 에픽 머지 PR 의 CI job `CIC-0001` 이 돈다. 그래서 V6 다섯 명령 가운데 그 둘은 이 세션에서 직접 확인하지 않았다.

## N. Notes

- 비교용 base worktree: `.worktrees/wt-result-expectation-gap-TASK-30-base`(detached `1b34d129`).
