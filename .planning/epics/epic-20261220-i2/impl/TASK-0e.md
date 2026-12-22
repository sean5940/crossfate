<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: epic-20261220-i2
task-id: TASK-0e
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/tasks/TASK-0e.md
  - .planning/epics/epic-20261220-i2/context/TASK-0e.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0e 앞 증분 인수 시험의 기대값과 궁합 골든 고치기

## 판정 요약

- 만드는 것: TC-epic-20261220-001·012 의 번호 줄 기대를 「산가지 N번」 으로 바꾼다. 001 의 등급 이름은 2판 표로 견준다. 궁합 골든 둘은 결제 안내 줄만 바꾼다.
- TC-epic-20261220-010 은 고치지 않았다. 이 시험은 `handleDrawRequest` 만 부르고 `drawSlipOutcome` 을 직접 부르지 않는다. 명세의 바꿀 조건에 걸리지 않는다.
- 010 은 구현 전에도 green 이다. 기준 커밋 `afb60e4a` 에서 이미 green 이라 유지 테스트로 인정한다(하네스 결정). 일부러 red 로 만들지 않았다.
- 남은 위험: 골든 둘은 손으로 바꿔서 새 화면과 견준 적이 없다. TASK-1 이 머지되기 전까지 red 다.

## 6. 자가검증 기록

base sha 는 `32f21068` 이다.

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 번호 줄 단언에 옛 표기 0줄<br>V2 충족 · `drawSlipOutcome(` 0줄<br>V3 충족 · `aic-tc-preview` 에서 001(2건)·012(10건)가 `assertion_red`, 010 은 green, 로딩 오류 0건, `TC_PREVIEW=green`. 보존 TC 는 `aic-gate-verify --only` 로 앞 증분 시험 파일 8개를 돌려 모두 통과했다(실패 12건은 001·012 뿐). 명세의 전체 인수 명령은 무인 권한 밖이라 쓰지 않았고 base 에서 따로 돌려 견주지도 않았다<br>V4 충족 · `GATE_VERIFY_RESULT=green`<br>V5 충족 · 시험 디렉토리와 골든 둘 밖에는 이 문서뿐이다<br>V6 충족 · 두 골든에서 「다시 결제」 0줄, 새 안내 줄 1줄, 더한 줄과 뺀 줄 각 1 | 미사용. 시험 파일만 고쳐 제품 코드 호출자가 없다 | 구현이 없어 red 가 기본이다. 010 은 예외로 green 이다 | 테스트: `test/acceptance/epic-20261220/draw-flow.test.ts`(001), `test/acceptance/epic-20261220/result.test.ts`(012)<br>테스트 이름: 바꾸지 않았다<br>케이스 판단: 새로 발급한 결과는 2판 표로 보고 1판 기록은 1판 표로 본다. 2판 표는 `test/acceptance/epic-20261220/support/kit.ts` 에 더했다<br>주석 문체: 한국어 평서문 |

## N. Notes

- 앞 회차는 미리보기가 010 을 `red_first_missing` 으로 막아 멈췄다. ai-config `33529a85` 가 그 판정을 고쳤다.
- 010 을 red 로 만들려고 단언을 더하지 않았다. 명세가 등급 분포와 재생 기대를 그대로 두라고 정했다.
