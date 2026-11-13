<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: draft
epic-key: result-expectation-gap
task-id: TASK-22
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-22.md
  - .planning/epics/result-expectation-gap/context/TASK-22.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related:
  - .planning/epics/result-expectation-gap/impl/TASK-15.md
  - .planning/epics/result-expectation-gap/impl/TASK-17.md
supersedes: null
superseded-by: null
---

# Impl: TASK-22 결과 페이지 인수 시험을 2026-11-13 판 테스트 계획 글로 맞추고 유료 안내 자리 골든을 지금 merge-base 에서 다시 뽑는다

## 판정 요약

- 만드는 것: 이 에픽 인수 시험 아홉 TC(001·003·004·005·006·007·008·009·035)의 글을 `context/TASK-22.md` 2.2 원문에 맞춘다. 쓰기 범위는 `test/acceptance/result-expectation-gap/**`·`integration_test/acceptance/result-expectation-gap/**`·이 문서뿐이다.
- 지금 판정할 것: 없음. task V·테스트 계획과 다르게 간 결정은 없다.
- 멈춤 조건 확인: epic root(`origin/epic/result-expectation-gap` 3d8efd9f) `apps/web` 에서 `RESULT_BODY_CHILD_ORDER|guide_button|PurchaseGuideCard` 가 0건이라 task 3절 멈춤 조건에 걸리지 않는다.
- 결과: 아홉 TC 가 epic root 코드에서 모두 green 이다. 구현 코드(`apps/web/**`·`packages/**`)는 읽기만 했고 고치지 않았다.

## 1. 가정·전제

- A1: `TIMING_BLOCK` 상수는 지원 모듈 `head-checks.ts` 에 결정 문자열 그대로 둔다. 옛 이름 `TIMING_BLOCK_CHUNK_KEY` 는 이 에픽 두 파일만 썼으므로 이름을 바꾸고 호출처 둘을 함께 고쳤다.
- A2: TC-001 의 「직계 자식 허용 목록」 은 `RESULT_BODY_ALLOWED_CHILD_KEYS`(여섯 Key)로 지원 모듈에 두고 TC-006 `en` 갈래가 같은 목록을 쓴다. 이름은 V3 금지어(`RESULT_BODY_CHILD_ORDER`)와 겹치지 않게 지었다.
- A3: TC-003 의 기대 구획 id 목록은 이미 결과 읽기에서 만들고 있었다. 제목 원소 대조는 정렬한 사본 둘을 견준다. 구획 차례를 보지 않으므로 본문은 모델 인덱스가 아니라 제목 버튼의 `aria-controls` 로 찾는다.
- A4: TC-035 (3) 의 「글이 모두 a·button·label 안」 판정은 그 요소와 자손의 빈칸 아닌 글 노드 가운데 조작 요소 밖에 있는 것이 하나라도 있으면 센다는 뜻으로 읽었다. 묶음 단위는 main 직계 자식이고 결과 본문을 담은 쪽이면 결과 본문을 담지 않은 가장 높은 조상(결과 본문 또는 그 조상의 형제)이다.
- A5: TC-008 골든은 기준 커밋 `7eb590993818c204759a955237370c9e41740fcd`(= `git merge-base origin/main origin/epic/result-expectation-gap`) 작업트리에서 직접 렌더해 뽑았다(6절). 조각 본문이 지금 골든과 바이트가 같아 머리 주석만 바뀌었다.

## 2. 영향 파일

| 파일 | 변경 | 내용 |
|---|---|---|
| `integration_test/acceptance/result-expectation-gap/head-checks.ts` | 수정 | `TIMING_BLOCK`·`CHUNK_KEYS_WITH_TIMING`·`RESULT_BODY_ALLOWED_CHILD_KEYS` |
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts` | 수정 | TC-001 허용 목록·중복 없음·문맥별 반응 묶음/시기 덩어리, AC 밖 순서 단언 걷음. TC-003 제목 원소·개수 대조 |
| `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` | 수정 | TC-035 다섯 이름, (3) 묶음 셈, (4) 펼친 본문 셈, 기준값 4·4·3 |
| `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts` | 수정 | TC-006 페이지 전체 결제 진입 1개, `en` 다음 형제 단언을 허용 목록으로. TC-007 두 로캘 모두 결제 진입 0개 |
| `integration_test/acceptance/result-expectation-gap/page-content.test.ts` | 수정 | TC-009 `03.reaction_item` 만 센다는 것을 명시 |
| `test/acceptance/result-expectation-gap/folded-sections.test.tsx` | 수정 | TC-004·005 구획 id `personality`·`love`·`work`, 제목 `제목-A~C` |
| `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` | 수정 | TC-008 지우기 전 속성 수(사지 않음 1·산 결과 0), 머리 주석 sha 비지 않음 |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.{unpurchased,locked,opened}.ko.html` | 수정 | 머리 주석만 기준 커밋 7eb59099 로. 본문 바이트 동일 |

## 3. Commit 로드맵

| batch | 내용 | 파일 |
|---|---|---|
| 1 | TC-008 골든 다시 뽑기와 골든 시험 | `__golden__/*.ko.html`, `paid-slot-golden.test.ts` |
| 2 | 결과 본문 배치·접힘·덩어리·유료 자리 TC 글 맞춤(TC-001·003·006·007·035) | `head-checks.ts`, `page-order.test.ts`, `page-chunks.test.ts`, `page-paid-slot.test.ts` |
| 3 | 접힘 widget·반응 항목 TC 글 맞춤(TC-004·005·009) | `folded-sections.test.tsx`, `page-content.test.ts` |
| 4 | 이 문서 | `impl/TASK-22.md` |

## 4. 검증 매핑

| V | 방법 | 결과 |
|---|---|---|
| V1 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` | 두 시험 폴더와 이 문서뿐. `page-content.test.ts` 변경 hunk 는 TC-009 `it` 안 한 곳뿐이고 TC-002·010~034 `it` 블록 줄은 바뀌지 않았다 |
| V2 | `corepack pnpm test test/acceptance integration_test/acceptance` JSON 리포트를 head 와 epic root 에서 각각 받음 | head 930/930 통과, epic root 930/930 통과. 아홉 TC 각각 실행 1·skip 0·통과 |
| V3 | Grep 넷 | skip·todo·only 0줄, 영어 켜기 대입 0줄, ADR-0029 심볼 0줄, `ux.e2_e3_54_23.01.timing_block` 은 `head-checks.ts:61` 한 줄 |
| V4 | 골든 머리 주석과 merge-base | 세 골든 모두 `뽑은 커밋 sha: 7eb590993818c204759a955237370c9e41740fcd`, `paid_checkout_entry` 0건 |
| V5 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` | `GATE_VERIFY_RESULT=green checks=5` |

## 5. 리스크·트레이드오프

- TC-035 (3) 셈은 epic root 렌더에서 0 이라 열네 경우 모두 n 이 (1) 과 같다. 다른 에픽이 결과 본문 밖에 문단을 더하면 n 이 늘고 5 를 넘을 때 red 가 된다(계획 의도대로다).
- 기준 커밋 렌더에도 `01.paid_slot` 이 있었다(추출 로그 `paid_slot=1`). 조각 시작 요소(`section#paywall`·`ux.open_to_unlock.01.report_area`)의 부모가 자식 2개를 가진 요소이고 두 자식 모두 조각에 들어 「기존 리포트 자리 전체를 담는 가장 작은 공통 조상의 자식」 과 같은 범위다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V4 충족 · 세 골든 머리 주석 sha = merge-base 7eb59099. 본문 바이트 동일(`git diff -U0` 이 머리 주석 줄만). V2 TC-008 통과 | skip: 시험·골든만, `apps/web` export 변경 없음 | 안 돌림 — 골든 본문이 바뀌지 않아 끝 상태 green 이 목적(task N절) | - 테스트: test/acceptance/result-expectation-gap/paid-slot-golden.test.ts ← V2·V4 — 케이스 1개(TC-008) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>- 테스트 이름: 제목 무변경<br>- 케이스 판단: 속성 수 단언과 sha 비지 않음 단언을 같은 `it` 안에 더했다<br>- 주석 문체: 직역·의인화 0건 |
| 2 | V1 충족 · static. V2 충족 · TC-001·003·006·007·035 각각 실행 1·통과. TC-035 출력 열네 줄(아래) | skip: 시험 단언만 | 안 돌림 — 승인된 계획 글에 시험 글을 맞추는 task 라 끝 상태가 green(task N절) | - 테스트: integration_test/acceptance/result-expectation-gap/page-order.test.ts, integration_test/acceptance/result-expectation-gap/page-chunks.test.ts, integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts ← V2·V3 — 케이스 5개(TC-001·003·035·006·007) / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 3<br>- 테스트 이름: 제목 무변경<br>- 케이스 판단: TC 마다 `it` 하나 유지<br>- 주석 문체: 직역·의인화 0건 |
| 3 | V1 충족 · static. V2 충족 · TC-004·005·009 각각 실행 1·통과 | skip: 시험 단언만 | 안 돌림 — 같은 사유 | - 테스트: test/acceptance/result-expectation-gap/folded-sections.test.tsx, integration_test/acceptance/result-expectation-gap/page-content.test.ts ← V2 — 케이스 3개(TC-004·005·009) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>- 테스트 이름: 제목 무변경<br>- 케이스 판단: prop 값·셈 대상만 바꿈<br>- 주석 문체: 직역·의인화 0건 |

| 4(리뷰 반영) | 리뷰가 원문에 있는데 시험에 없던 단언 셋을 짚었다. TC-007 자리와 조상의 `hidden` 없음, TC-006 `ko` 자리가 닫힌 `details` 안이 아님, TC-001 「뒤에 온다」 대상에 `01.type_block` 더함. 두 파일 재실행 4건 통과 | skip: 시험 단언만 | 안 돌림 — 같은 사유 | - 테스트: integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts, integration_test/acceptance/result-expectation-gap/page-order.test.ts ← V2 — 케이스 3개(TC-001·006·007) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2<br>- 테스트 이름: 제목 무변경<br>- 케이스 판단: 기존 `it` 안에 단언만 더함<br>- 주석 문체: 직역·의인화 0건 |

TC-008 골든 추출 절차(일회성, 커밋 안 함): 기준 커밋 7eb59099 를 `--detach` worktree 로 받아 설치하고 `test/acceptance/result-expectation-gap/__extract__/extract-golden.test.ts` 를 써서 `corepack pnpm test <그 파일>` 로 돌렸다. `paid-slot-golden.test.ts` 와 같은 모듈 대체 머리로 `R_MAIN ?? GOLDEN_RESULT_ID` 를 `ko`·창작자 문맥으로 세 구매 상태 렌더했다. 시작 요소부터 첫 `DETAILS` 형제 직전까지 형제 `outerHTML` 을 이어 `normalizeSlotHtml` 을 적용했다. 로그는 세 상태 모두 `EXTRACT <상태> parts=2 parent=DIV/2 paid_slot=1` 이다. 추출 파일은 `git add` 뒤 `git rm -f` 로 지웠고 비교 worktree 도 지웠다.

TC-035 출력(head):

```
접힘 밖 덩어리: 4 (사지 않음 ko 창작자)
접힘 밖 덩어리: 4 (사지 않음 ko 다른 브라우저(가))
접힘 밖 덩어리: 4 (열기 전 ko 창작자)
접힘 밖 덩어리: 4 (열기 전 ko 다른 브라우저(가))
접힘 밖 덩어리: 4 (연 구매 ko 창작자)
접힘 밖 덩어리: 4 (연 구매 ko 다른 브라우저(가))
접힘 밖 덩어리: 3 (사지 않음 en 창작자)
접힘 밖 덩어리: 3 (사지 않음 en 다른 브라우저(가))
접힘 밖 덩어리: 4 (열기 전 en 창작자)
접힘 밖 덩어리: 4 (열기 전 en 다른 브라우저(가))
접힘 밖 덩어리: 4 (연 구매 en 창작자)
접힘 밖 덩어리: 4 (연 구매 en 다른 브라우저(가))
접힘 밖 덩어리: 4 (사지 않음 ko 창작자 출생 시각 없음)
접힘 밖 덩어리: 4 (사지 않음 ko 다른 브라우저(가) 출생 시각 없음)
```

전 batch 뒤 확인(2026-11-13): 이 에픽 두 폴더 23파일 62건 통과. 전체 인수 시험은 head 와 epic root 모두 `numTotalTests` 930 · `numPassedTests` 930 · 실패 0 · pending 0 · todo 0 이다.

## N. Notes

- ADR-0029 코드가 나중에 main 에 들어 이 시험이 깨지면 고치는 일은 ADR-0029 2.9 대로 epic-20261104 몫이다.
- 워커가 impl-plan·impl-worker subagent 없이 메인 세션에서 직접 고쳤다. 바꿀 줄이 시험 글 몇 군데로 좁고 계획 원문이 줄 단위로 주어져 위임 왕복보다 직접 고치는 쪽이 짧았다.
