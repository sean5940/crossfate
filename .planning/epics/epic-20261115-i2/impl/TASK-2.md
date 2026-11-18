<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: epic-20261115-i2
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261115-i2/brief.md
  - .planning/epics/epic-20261115-i2/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 대조표의 `mismatch` 판정만 출처 규칙으로 고치고 반대 문장을 `after` 로 바꾸며 고치지 않은 판정과 구조가 그대로인지 확인한다

## 판정 요약

- 만드는 것: 단위 시험 `packages/narrate/src/__tests__/judgment-audit-sentences.test.ts` 하나(`sentence data equals audit after`). 판정 코드·문장 데이터·유형 페이지 문구·`selection-base.json` 은 바꾸지 않는다.
- 까닭: epic root(7bc96f98)의 `JUDGMENT_AUDIT` 은 열여섯 행이 모두 `unverifiable` 이다. `fixedSystems` 가 빈 목록이고 `oppositeSentences` 도 빈 목록이다. TASK-0a 결정(ADR-0040 N절 「대상 판정 0개일 때」)대로 이 증분은 대상 판정 0개로 닫혔다. task N절 「`mismatch` 가 0 이면 단위 시험을 두고 V1~V5 를 확인하는 것으로 끝낸다. 판정 코드를 바꾸지 않는다」 를 따른다.
- 지금 판정할 것:
  1. task V1·V2 와 다르게 가는 사실이 있다. V1 은 TC-002·003, V2 는 TC-004·007 통과를 요구한다. 이 넷은 TASK-0d 수리 결정(2026-11-18 11:50)이 대상 판정 0개에서 머리 단언으로 assertion red 가 되게 쓴 시험이다. 판정 코드를 바꿀 행이 없고 대조표·인수 시험은 이 task 가 못 고친다. 그래서 이 task 는 넷을 green 으로 만들 수 없다. 워커는 V1·V2 를 「TC-002·003·004·007 은 결정대로 머리 단언 assertion 실패, TC-008·009 통과」 로 읽었다. TASK-1 이 V2 의 TC-007 을 같은 꼴로 읽고 머지됐다.
  2. `selection-base.json` 을 다시 뽑지 않았다. 판정·문장이 바뀌지 않아 다시 뽑아도 같은 파일이다. `apps/web/server/results/__tests__/selection-golden.test.ts`(7건)가 지금 고르기와 그 파일이 같음을 green 으로 보인다. 뽑는 명령 `node apps/web/scripts/ops/dump-selection.ts` 는 무인 권한에서 거부됐다.
- 남은 위험: 다음 증분이 대조표에 `mismatch` 행을 넣으면 이 시험이 반대 문장의 `after` 와 문장 데이터를 견준다. 문장 데이터를 고치지 않고 대조표만 고치면 red 가 된다(의도한 동작).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 「문장 데이터」 는 결과 화면이 읽는 두 표다. 소축 행은 `copyBook(locale)[id][positive|negative].points` 앞 둘(slot 0·1), 영역 행은 `pack(locale).domains.copy[id][side]` 의 `headline`·`copy`·`points`(slot 0·1·2~)와 `domains.nuance[id]`(slot 0)다. 대조표 `row-builders.ts` 가 옮겨 적은 자리와 같다(`judgment-audit.test.ts` 의 `expectedTexts` 와 같은 읽기).
- A2: 기존 `judgment-audit.test.ts` 「뜻이 반대가 아닌 모든 문장이 문장 데이터와 같다」 는 반대 문장을 건너뛴다. 새 시험은 반대 문장도 포함해 모든 문장의 `after` 를 견준다. 그래서 반대 문장을 데이터에서 `after` 로 고쳤는지는 새 시험만 본다.

## 2. 영향 파일

| 파일 | 바꿈 | 까닭 |
|---|---|---|
| `packages/narrate/src/__tests__/judgment-audit-sentences.test.ts` | 새 파일 | task 2절 「단위 시험 하나를 더한다」 |

## 3. Commit 로드맵

| # | 내용 | 파일 |
|---|---|---|
| 1 | 대조표 `after` 와 문장 데이터를 견주는 단위 시험 | 위 시험 파일, 이 문서 |

## 4. 검증 매핑

| V | 명령 | 결과 |
|---|---|---|
| V1 | `corepack pnpm test test/acceptance/epic-20261115-i2/personality-judgments.test.ts test/acceptance/epic-20261115-i2/wealth-business-judgments.test.ts` | TC-002·003 머리 단언 assertion 실패(결정대로, 판정 요약 1) |
| V2 | `corepack pnpm test integration_test/acceptance/epic-20261115-i2/legacy-result-screen.test.ts` 외 셋 | TC-004 머리 (가)·TC-007 머리 assertion 실패(결정대로), TC-008·009 통과 |
| V3 | `corepack pnpm test test/acceptance/epic-20261115-i2/regression.test.ts integration_test/acceptance/epic-20261115-i2/structure.test.ts` | TC-005·006 통과 |
| V4 | `corepack pnpm test packages/narrate apps/web/server/result-view apps/web/components/result-layout apps/web/server/results` 와 금지 경로 `git diff --stat` | 38파일 397건 통과 건너뜀 0, diff 빈 출력 |
| V5 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261115-i2` 와 전체 인수 시험 | 게이트 green, 이 에픽 밖 실패는 6절 |

## 5. 리스크·트레이드오프

- R1: 시험의 문장 데이터 읽기가 `judgment-audit.test.ts` 의 `expectedTexts` 와 거의 같은 코드다. 시험 파일끼리 공유 모듈을 두지 않는 이 저장소 꼴을 따라 복사했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V4 충족 · `packages/narrate apps/web/server/result-view apps/web/components/result-layout apps/web/server/results` 38파일 397건 통과 건너뜀 0, 새 시험 2건 포함. 금지 경로 `git diff --stat origin/epic/epic-20261115-i2 -- …` 빈 출력. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=7bc96f98`. V3 충족 · TC-005·006 통과. V2 부분 · TC-008·009 통과, TC-004 는 머리 (가) 「L 이 비어 있지 않다」, TC-007 은 머리 「TARGET_TRAIT_AXES 가 비어 있지 않다」 에서 assertion 실패. V1 · TC-002·003 은 머리 「출처와 대조할 수 있는 행 수」 에서 assertion 실패. 넷 모두 TASK-0d 결정대로 import·타입·TypeError·ENOENT 실패 0 | skip: 공용 심볼 변경 없음(시험 파일 하나만 더함) | 판별자: 시험의 소축 문장 읽기를 `points.slice(0, 2)` 에서 `slice(1, 3)` 으로 바꿈 → `sentence data equals audit after` 가 실제 대조표에서 red(`GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `packages/narrate/src/__tests__/judgment-audit-sentences.test.ts` ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (실제 대조표 전수 대조 1, 반대 문장 고침 여부를 가르는 합성 행 1). 리뷰 반영으로 실제 대조표 시험에 「견준 문장 수가 0보다 크다」 단언을 더해 빈 표에서 거짓으로 통과하지 않게 했다<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>주석 문체: 직역·의인화·자리 0건 |
| V5 | 전체 인수 시험(`corepack pnpm test test/acceptance integration_test/acceptance`) 1459건 가운데 실패 33건. 이 에픽: TC-epic-20261115-i2-002·003·004·007(결정대로). 이 에픽 밖: TC-epic-20261104-034, TC-result-expectation-gap-035, TC-omikuji-draw-005(d1·file)·008(일곱 단계와 본편 길 이동)·009(1~5)·010(셋)·011(1~7 가운데 여섯 건)·012(둘)·014. 이 에픽 밖 목록은 TASK-1 구현 문서 V5 줄이 cut base 03dd8d72 에서도 실패한 것으로 적은 이름과 같다. 이 PR 의 변경은 어느 파일도 import 하지 않는 새 단위 시험 하나라 인수 시험 결과에 닿지 않는다 | 해당 없음 | 해당 없음 | 해당 없음 |

## N. Notes

- 다시 뽑지 않은 것: `selection-base.json`(판정 요약 2), 판정이 바뀌어 기대가 달라진 기존 비인수 시험(바뀐 판정 없음).
