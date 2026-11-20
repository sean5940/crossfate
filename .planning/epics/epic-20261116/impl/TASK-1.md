<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261116
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/tasks/TASK-1.md
  - .planning/epics/epic-20261116/context/TASK-1.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 앞 열여섯 유형 가운데 나눌 수 있는 대유형의 세부형 성격·재물 문장(세부형 둘 × 절 둘 × ko·en)을 쓴다

## 판정 요약

- 만드는 것: `packages/narrate/src/subtypes/data/types-01-16.ts` 에 나눌 수 있는 대유형 15개의 세부형 1·2 성격·재물 문장을 ko·en 으로 채운다. 단위 시험 `subtype-sentences-01-16.test.ts` 를 더한다. 15 × 2 × 2 × 7 × 2 = 840문장이다.
- 지금 판정할 것: `subtype-sentences.test.ts` 의 자리표시 시험 두 건(자료가 비어 있음을 단언)은 자료가 들어오면 반드시 red 가 된다. 게이트 green 이 우선이라 나눌 수 없는 대유형만 비어 있음을 보도록 좁혔다. 이 파일은 task 범위 표(V4)의 두 파일 밖이다. TASK-2 도 같은 줄을 고치면 머지 충돌이 난다.
- 남은 위험: 문장이 가르는 소축 쪽을 바르게 담았는지는 시험이 보지 못한다(ADR-0039 3절 Negative).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `subtype-sentences.test.ts` 자리표시 시험 수정이 V4 범위 밖 | PR 리뷰 | TASK-2 와 같은 줄 수정이 겹치지 않게 순서를 정한다 |

## 1. 가정·전제

- A1: 나눌 수 있는 대유형은 `SUBTYPE_SPEC` 이 `null` 이 아닌 유형이다. 앞 반쪽은 16개 가운데 15개이고 나눌 수 없는 것은 `발산-축적-속전-심화-만기` 하나다.
- A2: 소축 둘 쪽의 뜻은 `axes.json` 의 `positive`(값이 높은 쪽 = 세부형 2)·`negative`(낮은 쪽 = 세부형 1)에서 읽었다.
- A3: 한국어 문장은 연결어미 뒤 쉼표를 쓰지 않고 금지어(「편인데」가 「편인」에 걸린 것 포함)를 피한다. 재물 문장에 자산 이름(주식·코인·부동산·펀드·채권)을 쓰지 않는다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `packages/narrate/src/subtypes/data/types-01-16.ts` | 문장 자료 채움 |
| `packages/narrate/src/__tests__/subtype-sentences-01-16.test.ts` | 새 단위 시험 |
| `packages/narrate/src/__tests__/subtype-sentences.test.ts` | 자리표시 시험 두 건을 나눌 수 없는 대유형 기준으로 좁힘 |

## 3. Commit 로드맵

- 시험과 유형 1·2 를 먼저 커밋하고 유형 두 개씩 이어 커밋한다(커밋 규모 가드 200줄). 마지막은 유형 16 이다.

## 4. 검증 매핑

- V1: `subtype-sentences-01-16.test.ts` 5건. V2: 게이트 래퍼 green, `apps/web/server/results` 시험 통과. V3: TC-epic-20261116-004. V4: 변경 파일 범위.

## 5. 리스크·트레이드오프

- 한 파일 1370줄이라 리뷰 부담이 크다. 유형 블록마다 소축과 두 쪽의 뜻을 머리 주석에 적었다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족: `subtype-sentences-01-16.test.ts` 5건 통과·실패 0·건너뜀 0. V2 충족: `gate_verify.sh --base origin/epic/epic-20261116` 이 `GATE_VERIFY_RESULT=green`, `apps/web/server/results` 시험과 `result-expectation-gap/korean-style.test.ts` 통과. V3 충족: `regression.test.ts` 의 TC-epic-20261116-004 통과. V4: 자료 파일과 시험 파일 외에 기존 시험 한 파일을 고쳤다(판정 요약) | skip: 문장 자료만 채웠고 export 심볼 변경 없음 | n/a: 문장 자료만 채운 task 라 되돌릴 판정 코드가 없다. 자료가 없는 상태에서 새 시험이 red 인지는 따로 돌리지 않았다 | 테스트: `packages/narrate/src/__tests__/subtype-sentences-01-16.test.ts` ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(나눌 수 없는 대유형은 빈 목록)·화면 동작 0(문장 자료 검사라 다섯 종류 밖이지만 task V1 이 요구해 둔다)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V1 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 문체 검사가 읽은 한국어 세부형 문장은 420개다(15 유형 × 2 × 2 × 7). 검사하는 시험 파일은 `apps/web/server/results/__tests__/korean-style.test.ts` 와 `apps/web/lib/copy/__tests__/haeyo.test.ts` 다.
