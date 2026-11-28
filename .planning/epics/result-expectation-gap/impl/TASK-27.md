<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-26
last-reviewed: 2026-11-26
status: draft
epic-key: result-expectation-gap
task-id: TASK-27
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-27.md
  - .planning/epics/result-expectation-gap/context/TASK-27.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-25.md
supersedes: null
superseded-by: null
---

# Impl: TASK-27 TASK-25 을 막은 QA 소유 시험 둘을 테스트 계획대로 고친다

## 판정 요약

- 만드는 것: `page-chunks.test.ts`(TC-result-expectation-gap-035)를 테스트 계획 새 판(`context/TASK-27.md` 6절)대로 고친다. `offer-area.test.ts`(TC-global-launch-023)는 무료 결과 구획을 견주기 전에 `data-result-layout` 속성과 `split` 에서만 붙는 클래스 토큰을 뗀다.
- 지금 판정할 것: 없음. 두 시험 모두 계획 원문대로 고쳤고 TASK-25 가지 위에서 green 이다. 계획이 적은 멈춤 조건(딸린 안내 마크업이 (ㄱ)·(ㄴ) 밖, `R_OPEN` 없음, `R_TWO_SECTIONS` 구획 수 2 아님)은 하나도 걸리지 않았다.
- 남은 위험: `offer-area.test.ts` 가 떼는 클래스 토큰 이름(`result-split-body`·`result-split-slot`)은 TASK-25 렌더를 찍어 본 값이다. 구현이 토큰 이름을 바꾸면 이 목록도 함께 고쳐야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1 (읽기 범위): QA 규칙대로 구현 코드는 읽지 않았다. 타입(`ResultReading`·`ReadingSection`)과 기존 인수 시험 지원 모듈, 렌더 결과만 봤다.
- A2 (`R_OPEN` 고르기): 픽스처 원문의 「`READINGS`」 는 기존 `loadRepresentatives` 와 같이 `ko` 읽기 목록(`loadReadings(["ko"])`)으로 읽었다. 반응 항목 수는 원문이 적은 `pickReactionItems` 로 센다. 「성격 설명을 뺀 구획」 은 `sections` 그대로다(성격 설명은 `personality` 에 따로 있다).
- A3 (`R_TWO_SECTIONS` 구획 수 확인): task Notes 의 멈춤 조건(구획 수가 2 가 아니면 멈춤)을 시험 단언으로 옮겼다. (4) 기대값이 0 인 경우에 `02.section_toggle` 수가 2 인지 본다.
- A4 (떼는 클래스 토큰): `split` 에서만 붙는 토큰은 TASK-25 가지 렌더를 찍어 정했다. DE·GB·JE 는 `split`(결과 본문 `space-y-8 result-split-body`, 자리 `result-split-slot`), US 는 `single`(결과 본문 `space-y-8`)이었다. 틀 요소(`result-frame`)는 무료 결과 구획 밖이라 이 비교에 들지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` | 수정 | TC-035 새 판 글 | `context/TASK-27.md` 6절 |
| `integration_test/acceptance/global-launch/offer-area.test.ts` | 수정 | TC-global-launch-023 의 폭 배치 마크업 차이 떼기 | `context/TASK-27.md` 5절 마지막 줄 |
| `.planning/epics/result-expectation-gap/impl/TASK-27.md` | 새 파일 | 이 문서 | task 2절 |

## 3. Commit 로드맵

- batch 1 하나, 커밋 하나. 시험 두 파일과 이 문서를 함께 커밋한다. 커밋 끝에 `Refs: TASK-result-expectation-gap-27` 줄을 둔다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | 정적 | 6절 「계획 원문 대조」 표 | 바꾼 줄마다 원문 줄이 맞는지 |
| V2 | 1 | 게이트 래퍼 `--only` 두 파일, 전체 게이트 | TASK-25 가지 위 두 시험 green | 경우별 출력 줄 |
| V3 | 1 | 정적 | `git diff --stat origin/feat/result-expectation-gap-TASK-25` | 세 파일뿐인지 |

## 5. 리스크·트레이드오프

- 리스크 1 (클래스 토큰 목록): A4 대로 이름을 적어 둬 구현이 토큰 이름을 바꾸면 023 이 다시 red 가 된다. 「나라마다 다른 토큰을 모두 뗀다」 로 넓히면 무료 결과 구획의 다른 클래스 차이도 삼켜 계획(「다른 속성·글·요소는 떼지 않는다」)을 어긴다. 그래서 이름을 적는 쪽을 골랐다.
- 리스크 2 (n = 5 여유 0): `R_OPEN` 의 `ko` 여섯 경우가 상한과 같은 5 다. 계획 원문이 적은 대로이고 접힘 밖 덩어리가 하나만 늘어도 red 가 된다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2: 래퍼 `--only` 두 파일 `GATE_PARTIAL_RESULT=green`. 단독 실행 출력은 아래 「경우별 출력」 | skip: 인수 시험만 바꿈 | base(TASK-25 가지 그대로)에서 두 시험 red 확인. 아래 「base 결과」 | `page-chunks.test.ts` TC-result-expectation-gap-035, `offer-area.test.ts` TC-global-launch-023 |

### 계획 원문 대조 (V1)

| 바꾼 곳 | 따른 원문 줄 |
|---|---|
| page-chunks: 픽스처를 `R_MAIN` 에서 `R_OPEN`(`pickOpenFixture`)으로 | 6.1 측정 방법 첫 줄 「결과 `R_OPEN`(…)을 세 구매 상태 × 로캘 × 문맥 열두 경우」, 6.2 「`R_OPEN` 은 `READINGS` 를 `R_MAIN` 부터 목록 순서로 훑어 (ㄱ)·(ㄴ)·(ㄷ) 를 모두 채우는 첫 결과」 |
| page-chunks: 출생 시각 없음 변형을 `R_OPEN` 바탕으로 | 6.1 측정 방법 「`R_OPEN` 에 `birthTimeKnown: false` 를 준 변형(`withReading`)으로 사지 않음 × `ko` × 두 문맥」 |
| page-chunks: `R_TWO_SECTIONS` 두 경우 추가(`twoSectionsPatch`) | 6.1 측정 방법 「`R_TWO_SECTIONS` 로 사지 않음 × `ko` × 두 문맥 두 경우를 더한다. 모두 열여섯 경우다」, 6.2 「`sections` 를 문장이 1개 이상인 문장 구획 앞 하나만 남긴다(구획 목록 2개)」 |
| page-chunks: (3) 을 `countOutsideChunks` 한 함수로 | 6.1 (3) 끝 「세는 일은 DOM 뿌리 하나를 받아 (3) 의 묶음 수와 뺀 요소 목록을 내는 테스트 파일 안 함수 하나로 한다」 |
| page-chunks: 딸린 안내 빼기 `isAttachedNote`·`isControl` | 6.1 (3) 「(ㄱ) 위에서 모은 요소 가운데 `p` 이고 자손에 `br`·`p`·`li` 가 없다 (ㄴ) 그 `p` 의 바로 앞 요소 형제가 조작 요소다. 조작 요소는 `a`·`button` 이거나 `a`·`button` 을 하나 이상 담고 글이 모두 `a`·`button`·`label` 안에 있는 요소다」 |
| page-chunks: `딸린 안내(세지 않음): <글>` 출력과 경우마다 1개 이하 단언 | 6.1 (3) 「뺀 요소는 경우마다 `딸린 안내(세지 않음): <글>` 한 줄로 출력하고 경우마다 1개 이하여야 한다」 |
| page-chunks: 마크업 대조 넷 `MARKUP_CHECKS` | 6.1 n 줄 「(a) `button` 과 그 바로 뒤 `p` 하나 → 묶음 0·뺀 요소 1, (b) `p` 하나만 → 묶음 1·뺀 요소 0, (c) … 묶음 1·뺀 요소 1, (d) … 묶음 1·뺀 요소 0」 |
| page-chunks: (4) 를 `sectionCount >= 3 ? 1 : 0` 에서 경우마다 정한 값(`wantOpen`)으로, 펼친 구획 제목이 `personalityTitle` | 6.1 기준값 (4) 「`R_OPEN` 의 열두 경우와 출생 시각 없음 변형 두 경우에서 1 이고 그 `02.section_body` 를 가리키는 `02.section_toggle` 의 텍스트가 그 로캘 `personalityTitle` 이다. `R_TWO_SECTIONS` 두 경우에서 0 이다」, 6.3 「`sectionCount >= 3 ? 1 : 0` 과 그 위 「CR 대기」 주석은 걷는다」 |
| page-chunks: 출생 시각 없음 변형 비교를 네 수로 | 6.1 기준값 끝 「출생 시각 없음 변형의 (1)~(4) 는 같은 문맥의 `R_OPEN` `ko` 사지 않음 경우와 같다」 |
| offer-area: `data-result-layout` 속성과 `result-split-body`·`result-split-slot` 토큰 떼기 | `context/TASK-27.md` 5절 마지막 줄 「견주기 전에 그 속성과 `split` 에서만 더해지는 클래스 토큰만 뗀다. 다른 속성·글·요소는 떼지 않는다」 |

그대로 둔 것: `MAX_CHUNKS = 5`, (1) 기대값(`en` 사지 않음 3, 그 밖 4), (2) = 0, `[data-empty]` 0, 덩어리 Key 다섯 이름 확인, 연 구매 `paid_slot` 안 `li`·`p` 수 대조, `it` 이름과 수(page-chunks 1, offer-area 023 2).

### 경우별 출력 (V2, TASK-25 가지 위 `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-chunks.test.ts`)

- 열여섯 경우 모두 `딸린 안내(세지 않음)` 가 한 줄씩이다. `ko` 는 「링크를 보내면 상대는 생년월일만 넣으면 돼요 · 궁합 풀이 1,000원」, `en` 은 「Send a link and the other person just enters their birthday · Compatibility reading ₩1,000」 이다.
- `접힘 밖 덩어리` 값: `R_OPEN` `ko` 여섯 경우 5, `en` 사지 않음 두 경우 4, `en` 열기 전·연 구매 네 경우 5, 출생 시각 없음 두 경우 5, `R_TWO_SECTIONS` 두 경우 4. 계획 6.1 기준값의 값과 같다.
- 결과: `Test Files 1 passed (1)`, `Tests 1 passed (1)`.
- 래퍼: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/result-expectation-gap-TASK-25 --only <두 파일>` → `GATE_PARTIAL_RESULT=green checks=1 sha=a6f394d0 files=2`.

### base 결과 (revert-to-red, `.worktrees/wt-result-expectation-gap-TASK-27-r4-base` 에서 같은 명령)

- page-chunks: `사지 않음 ko 창작자 접힘 밖 덩어리 수: expected 6 to be less than or equal to 5`.
- offer-area: `한 결과를 네 나라에서 연 무료 결과 구획의 종류 수: expected 2 to be 1`. 같은 파일의 나머지 넷(010·023 궁합·024·025)은 base 와 수정 뒤 모두 통과다.

## N. Notes

- 앞 판 브랜치 `feat/result-expectation-gap-TASK-27`·`-r2`·`-r3` 는 커밋 없이 TASK-25 끝(`a6f394d0`)에 머물러 있었다. 이 판은 `-r4` 로 같은 끝에서 새로 잘랐다.
