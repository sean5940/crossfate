<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-17
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-17.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-17 결과 페이지 인수 시험을 Q-34·35 뒤 판 글로 다시 쓴다. 판매가 닫힌 en 은 사지 않은 결과만 유료 안내 자리를 빼고 구획 기대 목록을 읽기에서 만들며 사지 않음 골든은 지금 렌더 그대로 둔다

## 판정 요약 (2026-11-02 Q-38 재계획 판)

- 만드는 것: TC-001·003·006·007·035 의 `it` 블록을 새 판 글로 고친다. 구매 상태 도우미에 결제 확인 전·환불 두 갈래를 더한다. TC-006 「진입을 누른 결과」 는 시험 도우미 `submitPaidCheckoutEntryForTest`(TASK-18) 하나로 결제창 요청의 상품 id·대상 id 만 본다. TC-008 은 골든을 다시 뽑아 지금 골든과 같음을 확인했고 시험 글은 바꾸지 않는다. 쓰기 범위는 `integration_test/acceptance/result-expectation-gap/**` 와 이 문서뿐이다.
- 지금 판정할 것: 없음. Q-36·37·38 답이 앞 두 판의 미결 사안(결제 진입 마크업의 결과 id, 결제창 단계의 구매 기록)을 모두 풀었다. epic root 에서 도우미 반환의 `targetId` 가 `R_MAIN`·`R_SECOND` 그대로라 task 3절 멈춤 조건(대상 id 가 그 결과 id 가 아님)은 걸리지 않았다.
- 남은 위험: 결제 확인 전·환불 `en`(TC-006)이 green 이 되는지는 TASK-5 가 `purchase` 를 잡는 방식(ADR-0016 3절)에 달렸다. 이 task 는 시험만 쓴다.
- 브랜치: PR #313 브랜치(`feat/result-expectation-gap-TASK-17`)는 TASK-18 머지 전 epic root 에서 갈라져 도우미가 없다. 무인 경로에서 `git merge`·`git cherry-pick`·`git checkout <커밋> -- <경로>` 가 모두 권한으로 막혀 `origin/epic/result-expectation-gap`(`fb459f3e`)에서 `feat/result-expectation-gap-TASK-17-r2` 를 새로 자르고 앞 판 변경을 파일 편집으로 다시 얹었다. epic root 가 앞 판 분기점(`09294935`) 뒤로 시험 두 폴더를 바꾸지 않아(diff 출력 없음) 다시 얹은 내용은 앞 판과 같다. 앞 판 도우미 `support/entry-click.ts` 는 Q-38 이 시험 안에서 FormData 를 만들지 말라 해서 옮기지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 기대값은 테스트 계획 사본(`context/TASK-0b.md` 2절)과 ADR 사본(`context/TASK-0a.md`)에서 가져온다. 구현에서 온 값은 대운 구획 id `luck_flow` 하나다(변형을 만드는 키이고 기대값이 아니다). 시험은 변형 전에 `luck_flow` 문장 구획이 있고 문장이 1개 이상임을 단언한다.
- A2: TC 마다 `it` 하나를 유지한다. TC-006 `en` 세 구매 상태와 TC-035 열네 경우는 그 `it` 안에서 돈다. 이름은 그대로다. TC-002·004·005·009~034 의 `it` 블록은 글자를 바꾸지 않는다.
- A3: `isGlobalLaunchEnabled` 기본 끔은 그대로다. `process.env.ENABLED_LOCALES`·`GLOBAL_LAUNCH` 대입, `isPaidSaleOpen`·`shouldOmitPaidOffer` 대체, `.skip/.todo/.only` 는 쓰지 않는다.
- A4: 2절 마지막 항목(판매가 닫힌 `en` 결과 페이지에서 산 결과의 자리가 없기를 단언하는 다른 에픽 줄)은 0건이다. 앞 판에서 `paid_slot|paywall|open_to_unlock` 과 `shouldOmitPaidOffer|isPaidSaleOpen|paidSlotShown|paidSaleOpen|data-empty` 로 두 디렉터리를 줄마다 확인했다. `global-launch/report-slot-en.test.ts` 는 `en`·US 결제 확인 전 구매의 자리가 있음을 단언하고 `seo-geo-aeo/paid-block.test.ts` 173~177줄은 함수 반환값 표라 대상이 아니다. epic root 는 그 뒤로 시험 폴더를 바꾸지 않았다.
- A5: TC-003 은 `READINGS` 24건이 모두 성별이 있어 성별 없는 입력이 없으므로 `withReading` 으로 `R_MAIN` 의 `luck_flow` 구획 `sentences` 를 비운 변형을 쓴다. 기존 빈 구획 변형(첫 비성격 문장 구획)과 함께 같은 `it` 안에서 돈다.
- A6: 결제 확인 전·환불 seed 는 `purchaseStoreFor` 의 `PurchaseState` 에 `"unconfirmed" | "refunded"` 를 더해 한다. 행은 앞 에픽 도우미 `unconfirmedPurchase`·`refundedPurchase` 다. 추가뿐이라 호환된다.
- A7: TC-006 「진입을 누른 결과」 는 `en` 루프 뒤, `ko` DOM 루프 앞에 `expect.soft` 로 둔다. `ko` 루프의 hard 단언이 스텁 판에서 먼저 끝내면 이 관측이 돌지 않아 멈춤 조건을 확인하지 못하기 때문이다. `it` 하나라 TC 판정은 바뀌지 않는다.
- A8: TC-003 의 「접힘 밖 덩어리 숨김 아님」 단언(`01.fortune_summary`·`01.paid_slot`·`01.type_block`)은 `en` 에서 `01.paid_slot` 을 뺀다. 앞 판이 놓친 줄이다. 그대로 두면 TASK-5 가 새 판대로 구현해도 `en` 에서 `01.paid_slot 요소 수` 로 영원히 red 다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `integration_test/acceptance/result-expectation-gap/support/store-swap.ts` | 수정 | `PurchaseState` 에 `unconfirmed`·`refunded` 갈래 |
| `integration_test/acceptance/result-expectation-gap/env.test.ts` | 수정 | 새 두 갈래 seed 확인 시험(green) |
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts` | 수정 | TC-001 `en` 기대 Key 목록에서 자리 빼기·`data-empty` 단언 걷기. TC-003 기대 구획 목록·대운 변형·`paidSlotShown`·`en` 숨김 단언 목록 |
| `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts` | 수정 | TC-006 `en` 두 문맥 × 세 구매 상태, 진입 마크업 결과 id 단언 삭제, 「진입을 누른 결과」. TC-007 `en` 자리 있음·`ko` Key 목록 동일·가격 숫자 0·결제 진입 0 |
| `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` | 수정 | TC-035 `data-empty` 제외 조건 삭제, `en` 사지 않음 기준값 3·2, `[data-empty]` 0 단언 |
| `.planning/epics/result-expectation-gap/impl/TASK-17.md` | 새로 씀(r2 브랜치) | 이 문서 |

손대지 말 것: `apps/web/**`·`packages/**`·CI·공유 설정, `support/english-context.ts`, 골든 세 파일, `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts`, 다른 에픽 시험.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 구매 상태 도우미에 결제 확인 전·환불 갈래 | `support/store-swap.ts`, `env.test.ts` | env 확인 시험 green |
| 2 | TC-001·003 새 판 | `page-order.test.ts` | TC-001·003 실행 1·skip 0·assertion 실패 |
| 3 | TC-006·007·035 새 판과 「진입을 누른 결과」 | `page-paid-slot.test.ts`, `page-chunks.test.ts` | TC-006·007·035 실행 1·skip 0·assertion 실패, 「진입을 누른 결과」 soft 실패 0건 |
| 4 | TC-008 골든 확인(커밋 없음) | 없음 | 앞 판 batch 7 의 추출 대조(같음)를 유지. 머리 주석 sha 가 merge-base 와 같음 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1~3 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `integration_test/acceptance/result-expectation-gap/**` 와 이 문서뿐. 다른 에픽 디렉터리 0개(A4). TC-002·004·005·009~034 `it` 블록 무변경 |
| V2 | 2, 3 | integration | `corepack pnpm test test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 에서 여섯 TC 가 실행 1·skip 0·assertion 실패 |
| V3 | 3, 4 | static | `data-empty` 남은 줄은 `[data-empty]` 0 단언뿐. skip·todo·only 0, 두 폴더 `process.env.(ENABLED_LOCALES\|GLOBAL_LAUNCH)\s*=` 0. 골든 머리 sha = merge-base `5a7e733f`. 유료 안내 자리 경로 diff 출력 없음 |
| V4 | 1~3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` green |

## 5. 리스크·트레이드오프

- TC-007 의 `ko`·`en` Key 목록 비교는 `LOCALES` 순서(`ko` 먼저)에 기댄다. 비교 전에 `ko` 목록이 비지 않았음을 단언한다.
- TC-003 의 `luck_flow` id 는 구현 구획 id 다. 구현이 id 를 바꾸면 변형 전 단언이 assertion 으로 알린다.
- 공용 심볼: `PurchaseState`·`purchaseStoreFor` 추가뿐. graphify skip — 시험 지원 코드이고 `apps/web` export 를 건드리지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static(두 파일 모두 이 에픽 인수 시험 폴더). V4 충족 · `gate_verify.sh` GATE_VERIFY_RESULT=green checks=5 | skip: 시험 지원 코드, `apps/web` export 변경 없음 | 안 돌림 — 도우미 갈래 추가와 확인 시험뿐 | - 테스트: integration_test/acceptance/result-expectation-gap/env.test.ts ← V4 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 결제 확인 전(확인 시각 null)과 환불(환불 시각 있음)을 한 번에 가른다. env 21건 통과<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static(TC-001·003 `it` 안만). V2 이 batch 몫 충족 · integration page-order(TC-001 첫 실패 `ko 창작자 의 01.result_body 요소 수: expected +0 to be 1`, TC-003 `ko 창작자 의 구획 수: expected 0 to be greater than or equal to 1`). V3 이 batch 몫 충족(대운 변형 `luck_flow`, `[data-empty]` 0 단언만). V4 충족 · green checks=5 | skip: 시험 단언만 | 해당 없음 — red-first 가 목적 | - 테스트: integration_test/acceptance/result-expectation-gap/page-order.test.ts ← V2·V3 — 케이스 2개(TC-001·003) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 2<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음(제목 무변경)<br>- 케이스 판단: 시나리오 2개 = 케이스 2개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static. V2 이 batch 몫 충족 · integration page-paid-slot·page-chunks(TC-006 첫 실패 `en 창작자 none 의 01.fortune_summary 수: expected +0 to be 1`, TC-007 `ko 창작자 열기 전 의 01.fortune_summary 수`, TC-035 `사지 않음 ko 창작자 의 01.result_body 수: expected +0 to be 1`). TC-006 단독 실행에서 실패 13건 모두 `en` 여섯 경우의 운세 요약 단언과 `ko` 첫 hard 단언이고 「진입을 누른 결과」 실패는 0건(R_MAIN·R_SECOND 모두 `checkoutOpened` true·`luck-deep`·`targetId` 그 결과 id·`error` null). V3 충족 · static(`data-empty` 세 줄 모두 `[data-empty]` 0 단언). V4 충족 · green checks=5 | skip: 시험 단언만 | 해당 없음 — red-first 가 목적 | - 테스트: integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts, page-chunks.test.ts ← V2·V3 — 케이스 3개(TC-006·007·035) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 2<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음(제목 무변경)<br>- 케이스 판단: 시나리오 3개 = 케이스 3개. 진입 마크업 결과 id 단언 하나를 지우고 「진입을 누른 결과」 를 TC-006 `it` 안에 더했다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · 골든 머리 주석 sha `5a7e733f596673699158f032936b8dd89c65b29d` = `git merge-base origin/main origin/epic/result-expectation-gap`. 유료 안내 자리 경로 diff 출력 없음. 앞 판 batch 7 의 일회성 추출 대조(merge-base 판 렌더를 정규화한 본문이 지금 골든 본문과 같음, 7542자)를 그대로 쓴다. 골든·`paid-slot-golden.test.ts` 커밋 없음. V2 TC-008 첫 실패 `unpurchased ko 의 01.paid_slot 요소 수: expected +0 to be 1` | skip: 파일 변경 없음 | 해당 없음 | - 테스트: 없음(골든 무변경)<br>- 테스트 이름: 해당 없음<br>- 케이스 판단: 같음 대조 한 번이라 영속 시험이 필요 없음<br>- 주석 문체: 해당 없음 |

전 batch 뒤 확인(2026-11-02): `corepack pnpm test test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 에서 여섯 TC 가 모두 실행 1·skip 0·assertion 실패다. 같은 실행에서 실패한 다른 TC(TC-009·028·029·033 등)는 epic root 스텁에서 원래 red 인 것들이고 이 task 가 글을 바꾸지 않았다.

## N. Notes

- 앞 판(PR #313, 브랜치 `feat/result-expectation-gap-TASK-17`)의 두 `needs_human` 은 Q-36·37·38 로 풀렸다. 이 판은 그 위에 TASK-18 도우미를 쓰도록 TC-006 을 바꾸고 앞 판이 놓친 TC-003 `en` 숨김 단언(A8)을 고쳤다.
- `seo-geo-aeo/paid-block.test.ts` 173~177줄은 `shouldOmitPaidOffer` 2인자 표를 본다. TASK-5 가 인자를 바꾸면 TASK-16 몫이다.
