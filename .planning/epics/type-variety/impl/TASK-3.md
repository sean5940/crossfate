<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: type-variety
task-id: TASK-3
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 낡은 시험 수정

## 판정 요약

- 만드는 것: 새 유형 자료에 맞춘 시험 파일 8개. 구현 코드와 테스트 계획은 바꾸지 않았다.
- 지금 판정할 것: 테스트 계획 원문과 다르게 간 두 곳이다. 아래 「하네스 결정」 1·2번이 근거다.
- 남은 위험: 미룸 목록에 있는 시험 둘은 게이트가 건너뛴다. 이름 필터로 돌리면 아직 red 다(「미룬 시험의 남은 실패」).

### 하네스 결정

테스트 계획 원문은 고치지 않고 이 결정을 근거로 시험을 고쳤다.

1. 나눌 수 없는 유형 결과는 0개여도 된다.
   - `SUBTYPE_SPEC` 이 null 인 유형이 하나라도 있으면 지금처럼 1개 이상을 요구한다.
   - 하나도 없으면 결과도 0개임을 단언한다.
   - 픽스처 갈래와 `SUBTYPE_SPEC` 대조, 나눌 수 있는 결과 1개 이상 단언은 그대로 둔다.
   - `type-page-overlap.test.ts`, i4 `regression.test.ts`, i4 `env.test.ts` 도 고칠 대상에 넣는다.
2. TC-crossfate-s3-design-md-008 은 한국어 유형 페이지 32장의 title 과 본문만 옛 판과의 비교에서 뺀다.
   - 글과 title 은 자주 나오는 일간·별자리를 자료에서 뽑아 만든다. 가르는 값이 바뀌면 옛 글이 틀린 말이 된다.
   - 주소 32개, 응답 200, h1 한 개와 h1 글 동일, 본문 100자 이상, title 비지 않음은 계속 본다.
   - 영어 유형·체계·해설 글은 지금처럼 모두 같아야 한다.
3. `reaction-items.test.ts`·`trait-feedback-variant.test.tsx`·`task4-selection-golden.test.ts` 는 새 유형 자료 때문에 바뀐 값이면 새 자료로 다시 뽑는다. 단언의 뜻은 줄이지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1: 아래 「줄별 근거」<br>V2: 아래 「돌린 명령과 결과」<br>V3: 바꾼 파일은 시험 8개와 이 문서뿐 | 해당 없음(시험만 바꿈) | 해당 없음(시험 수정 task) | 테스트: 부분 게이트 green<br>테스트 이름: TC-epic-20261116-i4-006, TC-epic-20261116-006, TC-epic-20261116-007, TC-epic-20261104-033, TC-crossfate-s3-design-md-008<br>케이스 판단: 새 케이스 없이 기존 단언을 새 자료에 맞춤<br>주석 문체: 확인함 |

### 줄별 근거

줄 번호는 고친 뒤의 것이다.

| 파일 | 줄 | 바꾼 것 | 근거 |
|---|---|---|---|
| `integration_test/acceptance/epic-20261116-i4/support/fixture-results.ts` | 58, 67~69 | 나눌 수 없는 결과 수를 표에 따라 1개 이상 또는 0개로 본다 | 결정 1. 계획은 `epic-20261116-i4/context/TASK-0d.md` 164행 |
| `test/acceptance/epic-20261116-i4/events.test.tsx` | 20, 70~73 | 같음 | 결정 1. 계획 줄도 같음 |
| `integration_test/acceptance/epic-20261116-i4/type-page-overlap.test.ts` | 359~367 | (라) 갈래를 같은 꼴로 본다 | 결정 1. 계획은 `epic-20261116-i4/context/TASK-0d.md` 31행 |
| `test/acceptance/epic-20261116-i4/regression.test.ts` | 67~78, 139, 148, 214, 241~243 | 머리와 견준 수를 같은 꼴로 본다 | 결정 1. 계획은 같은 문서 54·160행 |
| `integration_test/acceptance/epic-20261116/reaction-items.test.ts` | 89~101 | 나눌 수 없는 픽스처가 없으면 `axis-only` 픽스처의 글을 바꿔 본다. 안 바꾼 사본은 차이가 없다는 단언을 더했다 | 결정 3. 계획은 `epic-20261116/context/TASK-3.md` 128행 |
| `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx` | 85~96, 180~194, 215, 227, 237, 248 | 첫 결과를 `subtype-trait` 안에서 고른다. 갈래마다 세부형 항목 수를 본다. 누르기 전에 그 항목의 저장된 반응을 지운다 | 결정 3. 계획은 `epic-20261116/context/TASK-3.md` 149~159행. `axis-only` 에 세부형 항목 1개가 오는 규칙은 `epic-20261116-i2/context/TASK-0d.md` 26·61행 |
| `test/acceptance/epic-20261104/task4-selection-golden.test.ts` | 13~15, 24, 47~76, 79~83, 89, 145, 163~168, 172 | 새 골든의 유형 키를 새 가르는 값으로 계산한다. 쌍 수는 130 이다. 유형 32개를 모두 담는지도 본다 | 결정 3. 계획은 `epic-20261104/context/TASK-4.md` 214~219행. ADR-0079 2.1·2.2(`type-variety/context/TASK-0a.md` 33~64행) |
| `test/acceptance/crossfate-s3-design-md/indexed-pages.test.ts` | 2~5, 36, 64~70 | 한국어 유형 페이지는 h1 만 옛 판과 견준다. 모든 주소의 지금 본문 길이와 title 도 본다 | 결정 2. 계획은 `crossfate-s3-design-md/context/TASK-4.md` 43~55행 |

- i4 `env.test.ts` 는 바꿀 줄이 없었다. 단언이 `fixture-results.ts` 안에 있다.
- `reaction-items.test.ts` 는 바꿔 볼 픽스처의 갈래 이름을 목록 사본에서만 `undivided` 로 적는다. `diffUnchangedReactions` 가 그 갈래만 보기 때문이다(ADR-0045 2.6 의 1).
- `task4-selection-golden.test.ts` 의 계획 원문은 문장 밖 차이 0건과 같은 결과 수를 요구한다.
  - 이 시험은 ADR-0073 2.6 때부터 고친 계산이 닿는 칸의 차이를 허용했다. 이번에는 허용하는 칸을 넓히지 않았다.
  - 결과 수는 앞 골든과 겹치는 78쌍이 모두 남았는지로 본다.
- 쌍 수 130 은 결과 65개에 언어 둘을 곱한 값이다. TASK-1 이 결과 13개(t46~t58)를 더했다(커밋 fc2d4091).
- 지금 표에는 나눌 수 없는 유형이 없다. 그래서 그 유형의 견줌은 0건이다. 이 시험들이 green 이어도 나눌 수 없는 유형의 동작을 확인했다는 뜻이 아니다.
- 골든 파일은 TASK-1 이 다시 뽑아 커밋한 것을 읽는다. 이 task 에서는 고치지 않고 아래처럼 다시 계산해 견줬다.

### 돌린 명령과 결과

- `aic-gate-verify run --base 8170258e --only <파일>` 에 시험 파일 7개를 넘겼다.
  - 결과 줄: `GATE_PARTIAL_RESULT=green checks=1 sha=2f7a7cf6 files=7`
  - 이 가운데 i4 `regression.test.ts` 와 `type-page-overlap.test.ts` 는 미룸 목록 때문에 건너뛰었다.
- 같은 명령에 `indexed-pages.test.ts` 하나를 넘겼다. 결과는 `GATE_PARTIAL_RESULT=green` 이고 `files=1` 이다.
- 리뷰 지적을 고친 뒤 목록의 시험 5개(미룬 둘과 도움 파일 제외)를 다시 돌렸다.
  - 결과 줄: `GATE_PARTIAL_RESULT=green checks=1 sha=3feeea13 files=5`(고친 줄은 커밋 전 작업 트리에 있었다)
- 골든 확인
  - `node apps/web/scripts/ops/dump-selection.ts --out <임시 경로>` 로 결과 65개를 다시 뽑았다.
  - 뽑은 파일과 커밋본의 바이트 비교는 못 했다. `cmp` 실행이 권한에 막혔다.
  - 골든을 다시 계산해 견주는 `apps/web/server/results/__tests__/selection-golden.test.ts` 는 통과했다. 결과 줄은 `GATE_PARTIAL_RESULT=green checks=1 sha=3feeea13 files=1` 이다.
  - 이 시험은 유형·점수·교차 판정·문장 출처·영어 글을 모두 견준다. 한국어 글은 문장 수만 견준다.
- 커밋 3feeea13 에서 전체 게이트를 돌렸다. 결과 줄은 `GATE_VERIFY_RESULT=green checks=5 sha=3feeea13` 이다. 인수 시험은 여기 들지 않는다.
- `aic-tc-preview` 는 `TC_PREVIEW=green tcs=0` 이다. 이 task 에 배정된 TC 가 없어 돌린 시험도 없다.

### 미룬 시험의 남은 실패

- 미룸 목록은 `.planning/epics/epic-20261116-i4/deferred-tests.json` 이다. TC-epic-20261116-i4-001·002·003 을 건너뛴다.
- `corepack pnpm test <두 파일> -t TC-` 로 미룸을 덮어 돌렸다. 7건 가운데 5건 통과, 2건 실패다.
- 이번에 고친 단언은 모두 통과했다. 남은 실패는 다른 단언이다.
  - `type-page-overlap.test.ts` (나)(바): 영어 유형 글의 겹친 문장 70묶음
  - `regression.test.ts` 216행: 궁합 p01~p04 와 한국어 유형 페이지 32장이 기준 파일과 다르다.
- `regression.test.ts` 는 216행에서 멈춘다. 같은 시험의 217~223행 단언은 돌지 않아 결과를 모른다.
- 고치기 전 base 에서도 실패하는지는 확인하지 않았다.
- 이 두 묶음은 task 목록과 하네스 결정 밖이라 고치지 않았다.

## N. Notes

- TASK-1 이 남긴 다른 인수 실패는 `impl/TASK-1.md` 에 있다. 이 task 의 대상이 아니다.
