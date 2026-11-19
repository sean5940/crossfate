<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261116
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/tasks/TASK-2.md
  - .planning/epics/epic-20261116/context/TASK-2.md
  - .planning/epics/epic-20261116/context/TASK-1.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 `TYPE_KEYS` 뒤 16개 유형 가운데 나눌 수 있는 대유형의 세부형 성격·재물 문장 묶음을 쓴다

## 판정 요약

- 만드는 것: 나눌 수 있는 대유형 14개의 세부형 둘 × 절 둘 × 7문장 × ko·en 문장 784개와 이 반쪽의 단위 시험이다.
- 작은 변경 예외를 썼다. 바꿀 파일은 자료 파일 하나와 시험 파일 둘이고 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했다.
- 지금 판정할 것: 작업 범위(V4)는 파일 둘이지만 세 번째로 `packages/narrate/src/__tests__/subtype-sentences.test.ts` 의 「자료가 비어 있을 때」 블록을 고쳤다. 자료를 채우면 그 블록의 「모두 null·빈 목록」 단언 둘이 옛 기대값이 되어 red 가 된다. 단언은 그대로 두고 두 자료 파일을 빈 자료로 모듈 대체해 다시 불러오게 했다.
- 남은 위험: TASK-1 도 같은 시험 블록을 고칠 수 있어 머지할 때 같은 줄이 겹칠 수 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `subtype-sentences.test.ts` 를 이 PR 에서 고친 것이 작업 범위 밖인지 | 사람 | 범위를 넓혀 인정하거나 TASK-1 과 합쳐 한 곳에서 고친다 |

## 1. 가정·전제

- A1: 나눌 수 있는 대유형은 `SUBTYPE_SPEC` 의 `null` 이 아닌 칸이다. 뒤 16개에서 14개이고 `축적-순환-만전-심화-조기`·`축적-축적-속전-심화-조기` 는 자료를 두지 않는다.
- A2: 세부형 1 은 가르는 소축 값이 낮은 쪽이다. 성격 묶음은 `copy.A.negative`(생각을 정리하고 말하는 큰 성향)를 잇고 재물 묶음은 둘째 칸이 `순환` 이면 `copy.B.positive`(돈이 몰렸다 빠지는 쪽) `축적` 이면 `copy.B.negative`(안 쓰는 재주) 를 잇는다.
- A3: 같은 소축을 가르는 유형이 여럿이라(A1 아홉·A2 둘·A3 둘·E1 하나) 유형마다 장면을 달리해 문장이 겹치지 않게 했다. 장면은 회식·동창 모임·가족 명절·메신저·나이와 시기·여행 취미·집 주말·새 프로젝트 합류·혼자 앉는 자리·수업 등록·이웃·경조사·오래 다닌 직장·오래 산 집이다.
- A4: 한 커밋이 프로덕션 200줄을 넘지 못해 유형 둘씩 일곱 번으로 나눠 커밋했다.

## 2. 영향 파일

| 파일 | 종류 | 내용 |
|---|---|---|
| `packages/narrate/src/subtypes/data/types-17-32.ts` | 수정 | 14개 유형 ko·en 문장 자료 |
| `packages/narrate/src/__tests__/subtype-sentences-17-32.test.ts` | 신규 | 이 반쪽의 자료 집합·길이·겹침 시험 |
| `packages/narrate/src/__tests__/subtype-sentences.test.ts` | 수정 | 「자료가 비어 있을 때」 블록이 빈 자료를 직접 주입 |

## 3. Commit 로드맵

| batch | 내용 | 파일 |
|---|---|---|
| 1a~1g | 유형 둘씩 문장을 더한다(첫 커밋에 시험 파일 포함) | `types-17-32.ts` `subtype-sentences-17-32.test.ts` |
| 2 | 옛 시험 정정 | `subtype-sentences.test.ts` |

## 4. 검증 매핑

| V | 확인 |
|---|---|
| V1 | `corepack pnpm test packages/narrate/src/__tests__/subtype-sentences-17-32.test.ts` 통과 건너뜀 0 |
| V2 | 게이트 래퍼 green. 문체·해요체·투자 어휘는 6절 확인 기록 |
| V3 | `test/acceptance/epic-20261116/regression.test.ts` 의 TC-epic-20261116-004 통과 |
| V4 | `git diff --stat origin/epic/epic-20261116 -- packages apps` 확인(6절) |

## 5. 리스크·트레이드오프

- 리스크 1: 문장을 손으로 쓰므로 정규화 뒤 겹침이 생길 수 있다. 시험이 세부형 쌍·나눌 수 없는 대유형 공용 문장·자기 유형 공용 문장 세 방향을 모두 본다.
- 리스크 2: 한국어 문체 검사가 연결어미 뒤 쉼표를 막는다. 한국어 문장에는 쉼표를 거의 쓰지 않았다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1a~1g | V1 충족 · 새 시험 7개 통과. V2 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green`. 한국어 세부형 문장 392개가 해요체 끝맺음 검사(`findFormalEndings`)와 ADR-0019 `findStyleViolations` 와 투자 자산어 검사를 모두 통과함(임시 탐침으로 확인하고 지움). 문체 목록에는 `apps/web/server/results/__tests__/korean-style.test.ts`(9개 통과)가 392개를 읽는다. `apps/web/server/results` 36개 통과. V3 충족 · `regression.test.ts` 1개 통과. V4 부분 충족 · 3번째 파일이 있다(판정 요약 참조) | skip: 새 문장 자료라 호출 관계가 없다 | 미실행 — 시험이 단언하는 것이 자료의 집합·길이·겹침이라 문장을 일부러 베껴 보는 방식은 쓰지 않았다. 첫 커밋에서 자료가 두 유형뿐일 때 「집합이 같다」·「길이가 같다」 단언이 red 였고 14개를 채운 뒤 green 이 됐다 | - 테스트: `packages/narrate/src/__tests__/subtype-sentences-17-32.test.ts` ← V1 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2 (나머지 5개는 집합·길이·겹침 고정이라 결함 종류 밖이고 V1 이 요구)<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · `subtype-sentences.test.ts` 가 이 변경 뒤에도 통과(「자료가 비어 있을 때」 세 케이스를 빈 자료 주입으로 바꿈) | skip: 시험만 고쳤다 | 미실행 — 단언 내용이 그대로라 기대값만 같은 값을 다른 방식으로 만든다 | - 테스트: `packages/narrate/src/__tests__/subtype-sentences.test.ts` ← V2 — 케이스 3개 변경 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 기존 시나리오 3개를 그대로 유지<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

1. 구현 문서와 6절 기록이 `.planning/` 아래에 있는 것은 이 task 의 쓰기 범위로 읽었다.
2. 이 task 의 일부 커밋은 `git commit` 크기 가드(프로덕션 200줄)를 맞추려고 유형 둘씩 나눴다.
