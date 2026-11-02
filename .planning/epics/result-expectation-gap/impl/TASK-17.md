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

# Impl: TASK-17 결과 페이지 인수 시험을 Q-34·35 뒤 판 글로 다시 쓴다. 판매가 닫힌 en 은 사지 않은 결과만 유료 안내 자리를 빼고 구획 기대 목록을 읽기에서 만들며 사지 않음 골든을 결과 아이디가 든 렌더로 다시 뽑는다

## 판정 요약 (2026-11-02 재계획 판, Q-36·37 뒤)

- 위 첫 판의 미결 사안(결제 진입에 결과 id 가 없음)은 Q-36 답으로 풀렸다. 진입 마크업의 결과 id 단언을 빼고 진입을 제출한 결과(서버 액션에 닿은 결과 id 와 그 흐름이 만든 구매 기록의 `target_id`)로 본다. 사지 않음 골든은 지금 렌더 그대로다. 첫 판 batch 5 는 쓰지 않고 아래 batch 6·7 로 바꾼다(3.1절).
- 지금 판정할 것: TC-006 「진입을 누른 결과」 의 「응답이 luck-deep 결제 화면」 을 어떻게 관측하는지. 서버 액션은 HTML 이 아니라 상태 값을 돌려준다. 그래서 두 가지로 읽는다. (가) 제출한 진입 폼 안에 결제 화면 블록 Key(`ux.open_to_unlock.04.pay_button`)가 있다. (나) 포트원 설정을 시험 값으로 둔 채 부른 `unlockReport` 반환에 `error` 가 없고 결제창 값 `checkout` 이 있다. 결제 대행사에는 닿지 않는다(결제창은 브라우저가 연다).
- 남은 위험: 결과 id 를 얻는 길은 렌더 트리의 진입 컴포넌트 prop(`targetId`·`action`)이다. TASK-5 가 그 컴포넌트를 다른 컴포넌트의 prop 으로 넘기면 트리 걷기가 prop 값까지 내려가야 찾는다. 도우미가 children 밖 prop 도 걷는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 「결제 화면」 관측을 결제창 값(`checkout`)과 진입 폼 안 결제 화면 Key 로 읽은 해석 | QA·사람 | 해석이 테스트 계획 뜻과 다르면 TC-006 글을 고친다 |

## 판정 요약 (첫 판, 2026-11-02 needs_human 으로 멈춤)

- 만드는 것: TC-001·003·006·007·035 의 `it` 블록을 Q-34·35 뒤 판 글로 고친다(`data-empty` 빈 자리 기대를 걷고 "없음"으로 바꾸며 구획 기대 목록을 읽기에서 만든다). 구매 상태 도우미에 결제 확인 전·환불 둘을 더한다. TC-008 은 사지 않음 골든 재생성과 id 단언을 더하는 일이다. 쓰기 범위는 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 문서뿐이다.
- 지금 판정할 것: task 3절 멈춤 조건이 이미 걸렸다. 이 문서를 쓰며 epic root 작업트리(merge-base 와 유료 안내 자리 경로·결과 레이아웃 경로 diff 가 결제 구획을 건드리지 않음)에서 R_MAIN 사지 않음 `ko` 를 창작자·다른 브라우저 × 성별 있음·없음으로 렌더했다. 결제 진입 요소(`section#paywall` 안 `<form novalidate="">`)에는 `r-reg-t01` 이 없다. 어느 갈래에도 결제 진입에 결과 id 가 든 렌더가 없으므로 task 3절대로 골든을 뽑지 않고 `needs_human` 이다(근거 표는 1절 A5). 그래서 TC-008 골든 재생성(batch 5)과 TC-006 `ko` 결과 id 단언(`page-paid-slot.test.ts` 170줄)은 사람이 TC-006·008 의 결과 아이디 단언을 다시 정할 때까지 보류한다. task V·테스트 계획과 다르게 가는 결정이라 승인 대상이다. batch 1~3 은 이 결정과 독립이라 먼저 진행한다.
- 남은 위험: 여섯 TC 중 green 이 나오면 멈춘다(task N절). 결제 확인 전·환불 `en` 은 TASK-5 가 `purchase` 를 잡는 방식(ADR-0016 3절)에 달려 있어 epic root 에서는 판정하지 못한다(`01.fortune_summary` 수 0 으로 red). `verify_gate_mapping.py` 가 task V 줄 형식(`V2 [integration] red-first:`)을 못 읽으면 `skipped` 가 나올 수 있다(TASK-15 선례). 배정은 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| merge-base 사지 않음 렌더에 R_MAIN 결과 id 가 든 결제 진입이 없다(A5 표). TC-006 `ko` 의 "진입 값이 R_MAIN 결과 id 를 담는다" 와 TC-008 의 "골든 본문에 R_MAIN id 1건 이상" 이 이 base 에서 성립하지 않는다 | QA·사람(`needs_human`) | TC-006·008 결과 아이디 단언을 다시 정한다. 예: 결과 id 확인을 결제 진입이 아니라 같은 화면의 궁합 보러 가기 링크(`href="/invite/<id>"`)로 옮기거나 골든 id 단언을 빼는 CR. 답 전에는 batch 5 를 하지 않는다 |

## 1. 가정·전제

- A1: 구현 코드 본문을 기대값 근거로 쓰지 않았다. 기대값은 테스트 계획 사본(`context/TASK-0b.md` 2절 TC-001·003·006·007·008·035)과 ADR 사본(`context/TASK-0a.md`)에서 가져온다. 구현 파일은 둘만 열었다. (가) `apps/web/server/result-view/result-reading-source.ts` 의 `ResultReading` 타입(구획 모양 확인), (나) `apps/web/server/result-view/result-reading.ts` 의 구획 id 목록. 대운 구획 id 가 `luck_flow` 임을 알려고 읽었다(`life_flow` 는 다른 구획). 이 id 는 기대값이 아니라 변형을 만드는 키다. 워커는 batch 3 에서 `R_MAIN` 읽기의 `sections` 에 `id === "luck_flow"` 가 있는지 먼저 단언한다.
- A2: TC 마다 `it` 하나를 유지한다. TC-006 `en` 세 구매 상태와 TC-035 열네 경우는 그 `it` 안에서 돈다. 이름 앞머리와 제목은 그대로다. TC-002·004·005·009~034 의 `it` 블록은 글자를 바꾸지 않는다.
- A3: `isGlobalLaunchEnabled` 기본 끔은 그대로다(`support/english-context.ts` 5~9줄 주석). `process.env.ENABLED_LOCALES`·`GLOBAL_LAUNCH` 대입, `isPaidSaleOpen`·`shouldOmitPaidOffer` 대체, `.skip/.todo/.only` 는 쓰지 않는다.
- A4: 2절 마지막 항목 탐색 결과는 0건이다.
  - 명령: `Grep paid_slot|paywall|open_to_unlock`(두 디렉터리에서 `result-expectation-gap` 제외). `integration_test/acceptance` 12개 파일과 `test/acceptance` 10개 파일이 걸렸다. qmd(codebase, lex)는 0건이었다.
  - `en` 렌더를 쓰는 후보를 줄마다 확인했다. `integration_test/acceptance/global-launch/report-slot-en.test.ts`(61~102줄)는 `en`·US 결제 확인 전 구매의 열기 전 자리 Key 가 **있음**을 단언한다. `global-launch/unconfirmed-report.test.ts`(145~158줄)는 확인하지 못한 엑심베이 구매의 자리 안 요소를 본다. `fortune-calendar/luck-deep-kept.test.ts`·`year-match-line.test.ts` 는 `ux.open_to_unlock.0N.section_body` 상수만 쓴다. `test/acceptance` 쪽은 `global-launch/*.test.tsx`(체크아웃 화면)와 골든 HTML 이다.
  - `shouldOmitPaidOffer|isPaidSaleOpen|paidSlotShown|paidSaleOpen|data-empty` 도 찾았다. `integration_test/acceptance/seo-geo-aeo/paid-block.test.ts` 173~177줄이 `isPaidSaleOpen`·`shouldOmitPaidOffer` 표(`omit("en", true)` 거짓 / `omit("en", false)` 참)를 보지만 함수 반환값 표이고 결과 페이지 렌더가 아니다. Q-34(산 결과는 자리 있음)와 같은 방향이라 고치지 않는다. 다만 TASK-5 가 `shouldOmitPaidOffer` 인자를 바꾸면 이 줄이 깨질 수 있다(TASK-5·16 몫이라 Notes 에만 적는다).
  - 결론: 판매가 닫힌 `en` 결과 페이지에서 산 결과의 자리가 **없기**를 단언하는 줄은 `result-expectation-gap` 밖에 0건이다. 밖 디렉터리는 고치지 않고 PR 본문에 0건과 위 명령을 적는다.
- A5: 멈춤 조건 확인(렌더만 했고 임시 시험 파일은 커밋하지 않는다). 렌더 대상은 epic root(`origin/epic/result-expectation-gap` = `8ce4237`)다. `git merge-base origin/main origin/epic/result-expectation-gap` 은 `5a7e733f596673699158f032936b8dd89c65b29d` 이다. 유료 안내 자리 경로 diff(`git diff --stat 5a7e733f596673699158f032936b8dd89c65b29d origin/epic/result-expectation-gap -- apps/web/components/open-step apps/web/components/premium apps/web/components/Paywall.tsx apps/web/components/PremiumReports.tsx apps/web/components/global-launch apps/web/server/open-step`)는 출력이 없다. `apps/web/components/result-layout apps/web/app` diff 는 열두 파일이고 전부 결과 본문 조립(`ResultBody`·`FoldedSectionList`·`messages`·`ux-key`·`result-page-element`·`loading`·반응 라우트·테스트)이다. 결제 구획 형제를 바꾼 파일은 없다.

  | 렌더(ko, 사지 않음, R_MAIN `r-reg-t01`) | `r-reg-t01` 이 든 요소 | 결제 진입(`<form novalidate="">` 안 결제 금액·동의·결제하기) 안의 id |
  |---|---|---|
  | 성별 있음 창작자 | `<a href="/invite/r-reg-t01">궁합 보러 가기</a>`와 숨은 입력 `readingId=r-reg-t01` 이 든 두 번째 폼(결과 지우기) | 없음 |
  | 성별 있음 다른 브라우저 | `<a href="/invite/r-reg-t01">궁합 보러 가기</a>` | 없음 |
  | 성별 없음 창작자 | 성별 고르기 폼(`readingId`·`locale` 숨은 입력, "먼저 성별을 골라 주세요")과 결과 지우기 폼과 궁합 링크 | 성별 고르기 폼은 `#paywall` 이 없는 판매 제안이고 결제 진입이 아니다 |
  | 성별 없음 다른 브라우저 | `<a href="/invite/r-reg-t01">궁합 보러 가기</a>` | 없음(폼 0개) |

  기존 골든(`paid-slot.unpurchased.ko.html`)도 본문에 `__RESULT_ID__` 가 0건이다(읽어서 확인함). 이것이 Q-35 가 말한 충돌의 실체다. 임시 탐침 시험은 `test/acceptance/result-expectation-gap/__probe__/probe.test.ts` 에 만들었다. 삭제 권한이 없어 내용을 자리표시 시험 한 줄로 비워 두었다. 워커는 batch 1 시작 때 이 폴더를 지운다(untracked 이므로 커밋에 들어가면 안 된다).
- A6: TC-003 은 `READINGS` 에 성별 없는 입력이 없어(`apps/web/server/results/selection-snapshot.ts` 의 `SELECTION_FIXTURE_INPUTS` 24건 모두 `gender` 가 있음을 줄 단위 검색으로 확인함) `withReading` 변형을 쓴다. 변형은 `R_MAIN` 의 `luck_flow` 구획 `sentences` 를 빈 목록으로 바꾼 것이다. 이 선택을 시험 안 주석과 PR 본문에 적는다. 기존 빈 구획 변형(첫 비성격 문장 구획)은 그대로 두고 대운 변형을 같은 `it` 안에서 하나 더 돌린다.
- A7: 결제 확인 전·환불 구매 seed 는 `purchaseStoreFor` 의 `PurchaseState` 를 `"unconfirmed" | "refunded"` 로 넓혀 한다. 행은 앞 에픽 도우미 `unconfirmedPurchase`·`refundedPurchase`(`integration_test/acceptance/open-to-unlock/support/purchase-rows.ts`)를 쓴다. 추가뿐이라 호환된다. `PurchaseState` 를 `Record` 키로 쓰는 곳이 없는지 batch 1 에서 확인한다(`paid-slot-golden.test.ts` 의 `PURCHASE_OF` 는 `GoldenState` 키라 영향이 없다).

## 2. 영향 파일

모든 경로를 worktree 에서 존재 확인했다(`Glob`·`Read`·`git ls-files`). 신규 파일은 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/result-expectation-gap/support/store-swap.ts` | 수정 | `PurchaseState` 에 `unconfirmed`·`refunded` 추가. `purchaseStoreFor`(56~60줄)에 두 갈래 추가. 기존 세 갈래와 export 는 그대로 | read |
| `integration_test/acceptance/result-expectation-gap/env.test.ts` | 수정 | 새 구매 상태 두 갈래의 seed 확인 시험 추가(green 이어야 하는 확인 시험) | read |
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts` | 수정 | TC-001: 118~121줄 기대 Key 목록을 `en` 사지 않음에서 `01.paid_slot` 을 뺀 목록으로. 123~139줄 `data-empty` 단언(125~129)을 걷고 `later` 비교는 자리가 있을 때만. TC-003: 192~198줄 위치 단언을 기대 목록 단언으로. 220~257줄 빈 구획 변형 뒤에 대운 변형 추가 | read, qmd |
| `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts` | 수정 | TC-006: `en` 세 구매 상태 × 두 문맥(131·149~154줄 갈래와 117~123줄 `expectEmptySlot` 교체). `ko` 는 유지(170줄 결과 id 단언은 batch 5 몫). TC-007: 199~215줄 `en` 갈래를 "자리 있음 + ko Key 목록 동일 + 가격 숫자 0" 으로 | read, qmd |
| `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` | 수정 | TC-035: 124줄 `data-empty` 제외 조건 삭제. 133줄 기준값을 `en` 사지 않음 3·2 로. `[data-empty]` 0개 단언 추가 | read, qmd |
| `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` | 수정(보류) | TC-008: 사지 않음 골든 본문에 R_MAIN 결과 id 가 있다는 단언 추가(batch 5) | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html` | 수정(다시 뽑음, 보류) | 결과 id 가 든 결제 진입 렌더로 다시 뽑기(batch 5) | read |
| `.planning/epics/result-expectation-gap/impl/TASK-17.md` | 수정(자가검증 기록) | 워커가 6절을 채운다 | read |

**손대지 말 것**: `apps/web/**`·`packages/**`·`vitest.config.ts`·CI·공유 설정. `support/english-context.ts`(`isGlobalLaunchEnabled` 기본 끔). `support/reading-fixture.ts`·`head-checks.ts`·`page-render.ts`·`support/copy.ts`·`browser-context.ts`·`html-reading.ts`·`report-source-ids.ts`(이미 새 판이라 바꿀 일이 없다). `paid-slot.locked.ko.html`·`paid-slot.opened.ko.html` 골든(다시 뽑지 않는다). 같은 파일 안 TC-002·004·005·009~034 `it` 블록(`page-order.test.ts`·`page-paid-slot.test.ts`·`page-chunks.test.ts`·`paid-slot-golden.test.ts` 에는 해당 TC 가 없다). `global-launch`·`seo-geo-aeo`·`fortune-calendar` 인수 시험(A4: 바꿀 줄 0건).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 구매 상태 도우미: 결제 확인 전·환불 갈래 추가 | `support/store-swap.ts` / `env.test.ts` (untracked `__probe__` 폴더는 지운다) | `corepack pnpm exec vitest run integration_test/acceptance/result-expectation-gap/env.test.ts` 통과(확인 시험은 green). `corepack pnpm exec vitest run test/acceptance/result-expectation-gap/env.test.tsx` 도 통과 |
| 2 | TC-001·006(en)·007·035: 사지 않은 en 은 유료 안내 자리 없음, 산 en 은 자리 있음 | `page-order.test.ts`(TC-001 부분) / `page-paid-slot.test.ts`(TC-006 en 갈래·TC-007) / `page-chunks.test.ts` | 세 파일 실행 시 TC-001·006·007·035 가 각각 실행 1·skip 0·assertion 실패. 첫 실패 메시지가 `렌더:` 로 시작하지 않음 |
| 3 | TC-003: 구획 기대 목록을 읽기에서 만들고 대운 구획 변형을 더함 | `page-order.test.ts`(TC-003 부분) | `page-order.test.ts` 실행 시 TC-003 이 실행 1·assertion 실패(첫 줄 `ko 창작자 의 구획 수` 꼴). 시험 안 주석에 대운 변형을 쓴 이유 명시 |
| 4 | (확인만, 커밋 없음) 2절 마지막 항목 0건 확인과 V1·V3 정적 점검 | 없음 | A4 명령 출력을 PR 본문에 붙이고 `rg -n "data-empty"` 줄 목록(V3)을 싣는다 |
| 5 (보류) | TC-008 골든 재생성과 TC-006 ko 결과 id 단언 | `__golden__/paid-slot.unpurchased.ko.html` / `paid-slot-golden.test.ts` / `page-paid-slot.test.ts`(TC-006 ko 170줄) | 미결 사안이 풀린 뒤에만 착수한다. 아래 batch 5 세부 |

순서는 1 → 2 → 3 → (4) → 5 다. 1 이 먼저인 이유는 2 의 TC-006 `en` 이 새 구매 상태를 읽기 때문이다. 2 와 3 은 같은 파일(`page-order.test.ts`)을 다른 `it` 에서 고치므로 한 커밋으로 묶지 않는다. 각 batch 는 한 책임이다.

### batch 1 세부

- 워커는 시작할 때 멈춤 조건을 다시 확인한다(A5 와 같은 렌더). 결제 진입에 결과 id 가 든 갈래가 새로 보이면 미결 사안이 풀린 것이니 batch 5 를 진행하고 PR 에 적는다. 같으면 batch 5 를 하지 않고 PR 본문에 A5 표를 옮겨 `needs_human` 으로 끝낸다.
- `purchaseStoreFor("unconfirmed", id)` 는 `createMemoryPurchaseStore([unconfirmedPurchase({ subjectId: id })])` 이다. `("refunded", id)` 는 `[refundedPurchase(plus(C, { hours: 1 }), { subjectId: id })]` 이다(`plus`·`C` 는 이미 import 돼 있다). `preOpenPurchase`·`openedPurchase` import 줄에 두 도우미를 더한다.
- `env.test.ts` 확인 시험: 두 갈래가 `luck-deep` 행 하나이고 각각 `paymentConfirmedAt === null` 이거나 `refundedAt !== null && paymentConfirmedAt !== null` 인지 저장소 스냅숏으로 본다. 기존 갈래 세 개의 행 수(0·1·1)는 그대로다.

### batch 2 세부 (TC-001·006·007·035)

- 공통: `data-empty` 가 남는 줄은 `[data-empty]` 요소 수가 0 이라는 단언뿐이어야 한다(V3). `getAttribute("data-empty")` 를 `"true"` 로 기대하거나 셈에서 빼는 줄은 모두 지운다.
- TC-001(`page-order.test.ts`): `casesFor` 의 네 경우는 그대로다. `expectedKeys`(118~121줄)는 `locale === "en"` 이면 `01.paid_slot` 을 뺀다. 창작자는 `[fortune_summary, type_block, reaction_list, section_list]` 이고 다른 브라우저는 `[fortune_summary, type_block, section_list]` 다(`ko` 는 지금 목록 그대로). `firstByKey(document, "01.paid_slot")`(124줄)은 `ko` 만 부른다. `en` 은 `findAllByKey(document, uxKey("01.paid_slot")).length` 가 0 이고 `[data-empty]` 요소가 0개이며 `summary.nextElementSibling` 이 `01.type_block` 요소다. `later` 와의 앞뒤 비교에서 `slot` 항은 `ko` 일 때만 건다(자리가 있을 때만). 125~129줄 `data-empty="true"` 단언은 걷는다.
- TC-006(`page-paid-slot.test.ts`): `ko` 갈래(135~148, 156~172줄)는 batch 5 몫인 170줄을 빼고 그대로 둔다. `en` 갈래는 두 문맥 × 세 상태 `[none, unconfirmed, refunded]` 로 돈다. 상태·문맥마다 `renderHtml(locale, resultId, state, context)` 한 뒤 아래를 `expect.soft` 로 모은다. `01.paid_slot`·`01.paid_checkout_entry` Key 요소 0개 / `[data-ux-key^="ux.open_to_unlock.01."]` 0개 / `[data-empty]` 0개 / `01.fortune_summary` 가 1개이고 그 `nextElementSibling` 의 Key 가 `01.type_block`. `isPaidSaleOpen("en")` 거짓 단언(131줄)은 유지한다. `expectEmptySlot`(117~123줄)은 지우고 이 단언 묶음 함수로 바꾼다.
- TC-007(`page-paid-slot.test.ts`): 네 경우 모두 `slotOf`(186~197줄)로 본다. `en` 이면 `R_MAIN`(`before-open`)과 `R_SECOND`(`opened`) 둘 다 `slotOf` 를 통과한다(운세 요약의 다음 형제가 `01.paid_slot`, 자리 밖 `ux.open_to_unlock.01.*` 0개). 206~215줄 `en` 갈래는 아래로 바꾼다. (1) `locale === "ko"` 일 때 문맥·구매 상태별 `01.paid_slot` 안 `data-ux-key` 목록(문서 순서)을 `Map` 에 담고 `en` 렌더 때 같은 키의 목록과 `toEqual` 한다(`LOCALES` 순서가 `ko` 먼저라는 데 기댄다). (2) `R_MAIN` `en` 의 자리 `textContent` 에 `LUCK_DEEP_AMOUNT`(import 원본 `./ops-conversion-rows`)의 쉼표 꼴(`toLocaleString("en-US")`)과 아닌 꼴(`String(amount)`)이 0건이다. (3) `01.paid_checkout_entry` 가 페이지에 0개다. (4) HTML 원문 `leakedFragments` 가 빈 목록이다(열기 전). `R_SECOND` `en` 은 `open_button` 0개·`section_body` 1개 이상·금지 문장 대조 0보다 크다는 `ko` 단언을 로캘 구분 없이 같이 건다.
- TC-035(`page-chunks.test.ts`): 124줄을 `children.filter((child) => chunkKeys.includes(keyOf(child))).length` 로 바꾼다. 133줄 기준값은 `en` 이고 `state === "none"` 일 때만 창작자 3·다른 브라우저 2 로 하고 나머지는 `ko` 와 같은 4·3 으로 한다. `runCase` 안에 `[data-empty]` 요소 수가 0 이라는 단언을 더한다. 모든 경우 `strays` 0 은 그대로다. 출생 시각 없음 변형 비교(155~165줄)는 그대로다(같은 문맥 `ko` 사지 않음 `Counts` 와 같다). 열네 경우 `console.log` 줄도 그대로다.

### batch 3 세부 (TC-003)

- 기대 목록(위치 단언 대체): `reading.sections` 에서 `kind === "custom"` 이거나 `sentences.length >= 1` 인 구획의 `id` 목록 `expectedIds` 를 만든다. 성격 설명 구획(`PERSONALITY_SECTION_ID`)은 `reading.sections` 에 없으므로 모델 맨 앞으로 따로 더한다. 단언은 `new Set(model.sections.map(id))` 가 `new Set([PERSONALITY_SECTION_ID, ...expectedIds])` 와 같다는 것이다. `model.sections` 에 문장 0개 구획 id 가 0건이다. 기존 `toggles` 텍스트 == `model.sections` 제목 차례 단언(177줄)은 유지한다(DOM 이 모델을 따른다는 단언). 192~198줄 루프는 `section.sentences.length === 0` 이면 `index < 0` 으로, 아니면 `index >= 0` 이고 본문 안 문장이 있다는 단언으로 바꾼다(기존 `index >= 0` 고정 단언 삭제).
- 대운 변형: 기존 빈 구획 변형(220~257줄)을 `for (const emptiedId of [첫 비성격 문장 구획 id, "luck_flow"])` 로 감싼다. 두 번째 반복 전 `baseReading.sections.some((s) => s.id === "luck_flow" && s.kind === "sentences")` 를 단언해 키가 어긋나면 assertion 으로 끝나게 한다. 각 반복은 `try/finally` 로 `resetReadingVariants()` 를 부른다. 단언은 기존 다섯(빈 구획 id 가 모델에 없음 / 제목 토글 0개 / 나머지 토글 제목·차례가 원래에서 그 구획만 뺀 것 / 빈 `section_body` 0개 / `custom` 구획 유지)이다. 시험 안 주석에 "`READINGS` 24건이 모두 성별이 있어 성별 없는 입력이 없으므로 `luck_flow` 문장을 비운 변형으로 대신한다(테스트 계획 TC-003 기대 구획 목록)" 를 적는다.
- `READINGS` 전부 렌더 루프(259~275줄)는 그대로다.
- `assembleResultBody` 호출(165·226·236·263줄)에 ADR-0016 6절 새 인자 `paidSlotShown` 을 넘긴다. 값은 그 경우의 구매 상태·로캘로 정한다. `ko` 는 참이고 `en` 은 산 결과만 참이다(여기는 모두 사지 않음이므로 `en` 거짓). epic root 스텁이 아직 `paidSaleOpen` 만 받아도 인수 시험은 CIC-0001 타입 검사 대상이 아니라 실행에 영향이 없다(task N절). 이름 바꾸기는 TASK-5 몫이다.

### batch 5 세부 (보류: 미결 사안 해소 뒤에만)

task 2절 TC-008 절차를 따르되 TASK-15 선례(`impl/TASK-15.md` 3절 batch 3)의 명령 단위를 쓴다.

1. `git merge-base origin/main origin/epic/result-expectation-gap` 이 `5a7e733f596673699158f032936b8dd89c65b29d` 인지 본다.
2. `git diff --stat 5a7e733f596673699158f032936b8dd89c65b29d origin/epic/result-expectation-gap -- apps/web/components/open-step apps/web/components/premium apps/web/components/Paywall.tsx apps/web/components/PremiumReports.tsx apps/web/components/global-launch apps/web/server/open-step` 가 출력 없음인지 본다(작성 때 비어 있었다). `apps/web/components/result-layout apps/web/app` diff 에서 결제 구획 형제 JSX 가 바뀐 hunk 가 없는지도 본다(작성 때 없었다).
3. 일회성 추출 시험 `test/acceptance/result-expectation-gap/__extract__/extract-golden.test.ts`(untracked, 커밋 금지)를 만든다. `paid-slot-golden.test.ts` 의 `vi.mock` 머리(32~48줄)를 복사한다. `useStore(purchaseStoreFor("none", resultId))` 와 `useRenderContext(creatorContext(resultId), resultId)` 로 `renderResultHtml("ko", resultId)`(resultId 는 `R_MAIN ?? GOLDEN_RESULT_ID`)를 돌린다. `section#paywall` 부터 첫 `DETAILS` 형제 직전까지 연속 형제 `outerHTML` 을 이어 `normalizeSlotHtml` 을 적용하고 `__golden__/paid-slot.unpurchased.ko.html` 로 쓴다. 실행은 `corepack pnpm exec vitest run test/acceptance/result-expectation-gap/__extract__/extract-golden.test.ts` 다. 결과 id 를 `__RESULT_ID__` 로 바꾸는 규칙은 TC-008 비교(`normalizeSlotHtml`)와 같아 어긋나지 않는다.
4. 머리 주석은 기존 형식을 따른다. `뽑은 커밋 sha`·`epic root 가 갈라진 main 커밋` 두 줄은 모두 merge-base sha, `렌더한 작업트리: 8ce4237`, `선택자`, `결과 id`, `상태`, `뽑는 코드: .planning/epics/result-expectation-gap/impl/TASK-17.md 3절 batch 5` 를 적는다.
5. 새 조각이 `paywall`·계약 내용 상자 밖 요소를 섞지 않았고 R_MAIN 결과 id 가 결제 진입 요소에 든 것을 확인한다. 이 base 에서는 확인되지 않은 조건이다(A5). 안 들었으면 뽑지 말고 멈춘다.
6. `paid-slot-golden.test.ts` 의 TC-008 `it` 안 `compared` 대조(129~130줄) 뒤에 사지 않음 골든 본문에 `__RESULT_ID__`(정규화 뒤 R_MAIN id)가 1건 이상이라는 단언을 더한다. 골든이 틀려도 `01.paid_slot` 수 단언(118줄)이 먼저 assertion 실패를 낸다(epic root 스텁이라 0개).
7. `page-paid-slot.test.ts` 170줄을 미결 사안 답대로 고친다.
8. 추출 시험 파일과 `__extract__` 폴더를 지우고 `git status` 에 없음을 확인한다.

### 3.1 재계획 batch (Q-36·37 뒤)

batch 5 는 쓰지 않는다. 대신 아래 둘을 한다. 순서는 6 → 7 이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 6 | TC-006: 진입 마크업 결과 id 단언을 빼고 진입을 누른 결과 단언을 더함 | `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts`, 필요하면 `integration_test/acceptance/result-expectation-gap/support/` 아래 새 도우미 하나 | `page-paid-slot.test.ts` 실행 시 TC-006 이 실행 1·skip 0·assertion 실패(epic root 스텁의 `01.fortune_summary` 수). 진입을 누른 결과 부분은 epic root 에서도 서서 soft 실패가 0건이어야 한다 |
| 7 | TC-008: 사지 않음 골든을 merge-base 판 렌더 그대로 다시 뽑아 지금 골든과 같은지 확인 | 없음(같으면 커밋 없음). 다르면 `__golden__/paid-slot.unpurchased.ko.html` | 일회성 추출 시험(untracked, 커밋 금지)이 본문 같음을 출력. 결과 id 단언은 더하지 않는다 |

#### batch 6 세부

- 170줄 뒤 `expect(got.some(... "__RESULT_ID__"))` 단언(진입 값에 결과 id)을 지운다. 링크면 `href`, 폼이면 `action`·숨은 입력 칸이 골든과 같다는 단언(`toEqual(want)`)은 둔다. 파일 머리 주석과 `entryTargets` 주석에서 결과 id 이야기를 고친다.
- 진입을 누른 결과: `it` 안에서 `en` 루프 뒤, `ko` DOM 루프 앞에 둔다(`ko` 루프의 hard `expect` 가 epic root 에서 먼저 끝내지 않게). 단언은 모두 `expect.soft` 다.
  1. `R_MAIN` 과 `R_SECOND` 마다 `ko` 창작자 문맥으로 저장소(`purchaseStoreFor("none", id)`)·문맥을 고른 뒤 `resultPageElement("ko", id)` 의 React 요소 트리를 걷는다. `props.action` 이 함수이고 `props.targetId` 가 문자열인 첫 요소를 진입 컴포넌트로 본다. children 밖 prop 값(요소·배열)도 걷는다. 못 찾으면 soft 실패 메시지로 남긴다.
  2. 그 prop 으로 `FormData` 를 만든다. 칸은 결제 시작 폼(`SaleCheckoutForm.baseStart`)과 같은 `locale`·`productId`·`targetId`·`consent`·`offerCurrency`·`offerAmount` 이고 `targetId` 는 prop 값 그대로다(시험이 결과 id 를 손으로 넣지 않는다). 값의 출처는 `context/TASK-0a.md` 3절 「사지 않은 결과의 결제 진입이 결과 id 를 넘기는 길」 행이고 칸 값을 정하려고 `baseStart` 몇 줄만 읽는다(A1 같은 예외).
  3. 포트원 시험 설정(`fortune-calendar/support/b26-confirm-redirect.ts` 의 `stubPortoneEnv`)을 건 채 `props.action({}, formData)` 를 `settle` 로 부르고 끝에 `vi.unstubAllEnvs()` 로 되돌린다.
  4. 관측: 반환에 `error` 가 없고 `checkout` 이 있다. 저장소(`purchaseStoreFor` 가 준 메모리 저장소)의 행이 1건이고 상품 `luck-deep`, `subjectId`(= `target_id`)가 그 결과 id 다. 진입 폼 안에 `ux.open_to_unlock.04.pay_button` Key 요소가 있다. `R_SECOND` 의 행 `subjectId` 는 `R_SECOND` 다.
  5. 결과 id 가 액션에 닿지 않거나 행 `target_id` 가 그 결과 id 가 아니면 `skip`·`todo` 로 두지 않고 멈춘다(task 3절 재계획 판).

#### batch 7 세부

- 첫 판 batch 5 의 1~4 단계(merge-base·경로 diff 확인, 일회성 추출 시험)를 따른다. 추출 시험은 새 본문을 파일에 쓰지 않고 지금 골든 본문(머리 주석 뺀 것)과 견줘 같음·다름을 출력한다. 같으면 골든을 다시 커밋하지 않는다. 다르면 머리 주석을 새로 적어 다시 뽑는다.
- 추출 시험은 `git add` 뒤 `git rm -f` 로 지운다.

## 4. 검증 매핑

task 4절 V1~V4 의 마지막 열은 task 원문을 글자 그대로 옮긴 것이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~3, 5 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 결과가 `test/acceptance/**`·`integration_test/acceptance/**`·`.planning/epics/result-expectation-gap/impl/TASK-17.md` 밖 경로를 담지 않는지 본다. `apps/web`·`packages` 와 `result-expectation-gap` 밖 디렉터리가 diff 에 0개다(A4: 0건). `git diff -U0` hunk 가 TC-002·004·005·009~034 `it` 블록 줄 범위 밖임을 PR 본문에 적는다 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**`·이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-17.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다. `result-expectation-gap` 밖 디렉터리의 diff 는 2절 마지막 항목(판매가 닫힌 `en` 의 산 결과 자리 단언)의 줄뿐이다. 같은 diff 에서 TC-002·004·005·009~034 의 `it` 블록 줄이 바뀌지 않았다는 확인을 PR 본문에 적는다. <!-- style-exempt: task V1 원문 인용 --> |
| V2 | 2, 3, 5 | integration | base 에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌려 TC-001·003·006·007·008·035 가 각각 실행 1·skip 0 이고 첫 실패 메시지가 assertion 인지 확인한다. 404·import 오류·`ENOENT` 로 끝난 TC 가 없어야 한다. 다른 TC 결과는 batch 1 시작 전에 저장해 둔 같은 명령 결과와 같아야 한다. TC-008 은 batch 5 가 끝나기 전에는 기존 골든으로 `01.paid_slot` 요소 수에서 assertion red 다 | base 의 epic root 는 TASK-5 가 머지되지 않아 결과 본문 조립이 스텁이다. `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-001·003·006·007·008·035 가 각각 실행 1·skip 0 이고 실패 사유가 assertion 실패다. 모듈 import 오류·`notFound()`/404 로 끝난 렌더·`ENOENT` 로 끝나면 assertion 실패가 아니다. 다른 TC 의 결과는 base 와 같다. vitest 요약과 TC 별 실패 메시지 첫 줄이 PR 본문에 있다. <!-- style-exempt: task V2 원문 인용 --> |
| V3 | 2, 3, 4, 5 | static | `rg -n "data-empty" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 줄이 모두 `[data-empty]` 0 단언인지 보고 목록을 싣는다. 같은 디렉터리에서 `rg -n "\.skip\|\.todo\|\.only"` 0줄이고 `rg -n "process\.env\.(ENABLED_LOCALES\|GLOBAL_LAUNCH)\s*=" test/acceptance integration_test/acceptance` 0줄이다. 골든 머리 주석 sha 가 merge-base 와 같고(batch 5 후) 본문 `R_MAIN` id 1건 이상이다(`rg -c`, batch 5 후). 경로 diff 가 비었다는 출력과 TC-003 이 쓴 변형(`luck_flow` 문장 비움)을 PR 본문에 적는다 | `rg -n "data-empty" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 의 줄이 모두 `[data-empty]` 요소 수가 0 이라는 단언이고(값 `"true"` 를 기대하거나 셈에서 빼는 줄이 0) 그 줄 목록을 PR 본문에 싣는다. 같은 두 디렉터리에서 `rg -n "\.skip\|\.todo\|\.only"` 가 0줄, `rg -n "process\.env\.(ENABLED_LOCALES\|GLOBAL_LAUNCH)\s*=" test/acceptance integration_test/acceptance` 가 0줄이다. `paid-slot.unpurchased.ko.html` 머리 주석의 뽑은 커밋 sha 가 `git merge-base origin/main origin/epic/result-expectation-gap` 과 같고, 머리 주석을 뺀 본문에 `R_MAIN` 결과 id 문자열이 1건 이상이다(`rg -c` 출력). 유료 안내 자리 경로 diff 가 비었다는 명령 출력과 TC-003 이 쓴 대운 구획 경우(성별 없는 입력 또는 변형)가 PR 본문에 있다. <!-- style-exempt: task V3 원문 인용 --> |
| V4 | 1~3, 5 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 가 install·test(acceptance 제외)·typecheck·lint·build 를 이 순서로 돌려 모두 종료 코드 0 인지 본다. `test --exclude '**/acceptance/**'` 의 `--reporter=verbose` 파일 목록에 `acceptance` 경로가 0개다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다. <!-- style-exempt: task V4 원문 인용 --> |

V3 의 골든 머리 주석 sha·id 1건 조건은 batch 5 가 끝나야 충족된다. 미결 사안 때문에 batch 5 를 하지 않으면 V3 의 그 두 조각과 V2 의 TC-008 은 미충족으로 보고하고 `needs_human` 으로 끝낸다(가짜 골든을 만들지 않는다).

검증 한 줄은 전 batch 뒤 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 이다. red-first 확인은 `corepack pnpm test test/acceptance integration_test/acceptance` 로 한다. 다른 worktree 사본이 섞이면 `test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 로 좁힌다. 여섯 TC 중 green 이 나오면 task 글로 풀지 않고 PR 본문에 적어 멈춘다.

## 5. 리스크·트레이드오프

- 리스크: 결과 id 가 결제 진입에 들어가지 않는 base 라서 TC-006 `ko` 결과 id 단언과 TC-008 id 단언이 계속 red 이거나(구현이 바뀌어야 한다) 단언을 고쳐야 한다. 대응: 미결 사안으로 올리고 batch 5 를 보류한다. 구현을 시험에 맞추지 않는다(Q-35). 가짜 골든(손으로 `__RESULT_ID__` 를 끼워 넣기)은 만들지 않는다.
- 리스크: `en` 영어 문맥에서 TC-001·006·007·035 가 엉뚱한 사유(404·렌더 던짐)로 red 가 된다. 대응: TASK-15 에서 `renderResultHtml("en", …)` 가 404 없이 `main` 까지 렌더됨을 이미 확인했다. TC 마다 첫 실패 메시지가 `렌더:` 로 시작하지 않는지 batch 2·3 검증 칸에서 본다.
- 리스크: TC-007 의 `ko`·`en` 키 목록 비교는 `LOCALES = ["ko","en"]` 순서에 기대는 Map 공유다. 순서가 바뀌면 빈 비교가 된다. 대응: 비교 전에 `ko` 목록이 비어 있지 않음을 단언한다.
- 리스크: TC-003 의 `luck_flow` id 는 구현 구획 id 에 기댄다(A1). 구현이 id 를 바꾸면 변형이 아무것도 바꾸지 않는다. 대응: 변형 전에 `luck_flow` 존재를 단언하고 원래 문장 수가 1 이상이었음을 단언한다.
- 리스크: 결제 확인 전·환불 `en`(TC-006)은 TASK-5 의 `purchase` 잡기 방식(ADR-0016 3절)에 달렸다. 대응: 이 task 는 시험만 쓴다. epic root 에서는 `01.fortune_summary` 수 0 으로 red 이고 TASK-5 가 풀어야 green 이 된다.
- 공용 심볼 fan-in: 고치는 export 는 `PurchaseState`·`purchaseStoreFor`(`support/store-swap.ts`) 하나다. 호출처는 `result-expectation-gap` 안 `page-order`·`page-paid-slot`·`page-chunks`·`page-creator-only`·`paid-slot-golden`·`privacy-item` 시험이다. 추가뿐이라 호환된다. graphify skip 사유: 시험 지원 코드 변경이고 `apps/web` export 를 건드리지 않는다. 호출 관계는 두 디렉터리의 import 줄로 확인했다.
- 대응 요약: 모든 단언은 TC 의 `it` 하나 안에서 `expect.soft` 와 `settle` 로 assertion 으로만 끝나게 한다. 오라클은 테스트 계획 사본의 문자열과 사람이 적은 목록이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static (변경 파일 둘 모두 `integration_test/acceptance/result-expectation-gap/` 안, `apps/web`·`packages` 0개). V4 충족 · static `gate_verify.sh` green 5개 검사. V2·V3 는 이 batch 배정 아님 | skip: 시험 지원 코드 변경이고 `apps/web` export 를 건드리지 않음. `PurchaseState` 호출처는 `page-chunks`·`page-paid-slot` 의 `import type` 둘뿐이고 `Record` 키로 쓰는 곳은 없음(추가만이라 호환) | 안 돌림 — 지원 도우미와 확인 시험 추가뿐이라 되돌릴 판정 코드가 없음 | - 테스트: integration_test/acceptance/result-expectation-gap/env.test.ts ← V4 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, 도우미 두 갈래가 확인 시각 없음(null)과 환불 시각 있음을 가르는 것을 한 번에 본다 (확인 시험이라 green 이어야 하며 vitest 21건 통과)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static (변경 파일 셋 모두 `integration_test/acceptance/result-expectation-gap/` 안, TC-002·004·005·009~034 블록 무변경). V2 이 batch 몫(TC-001·006·007·035) 충족 · integration page-order·page-paid-slot·page-chunks (각 실행 1·skip 0, 첫 실패가 `01.result_body 수`·`01.fortune_summary 수` 등 assertion, `렌더:` 시작 0건). V3 이 batch 몫 충족 · static (`data-empty` 남은 줄은 `[data-empty]` 요소 수 0 단언뿐, skip·todo·only 0). V4 충족 · static `gate_verify.sh` GATE_VERIFY_RESULT=green checks=5 | skip: 시험 파일 단언만 고침, `apps/web` export 와 공용 심볼 변경 없음 | 해당 없음 — red-first 자체가 목적이며 epic root 스텁에서 네 TC 모두 assertion 실패로 확인 | - 테스트: integration_test/acceptance/result-expectation-gap/page-order.test.ts, page-paid-slot.test.ts, page-chunks.test.ts ← V2·V3 — 케이스 4개(TC-001·006·007·035) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 2<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음 (제목 무변경)<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응. TC 마다 `it` 하나 유지<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static (변경은 `page-order.test.ts` 한 파일, TC-003 `it` 밖 무변경). V2 이 batch 몫(TC-003) 충족 · integration page-order (실행 1·skip 0, 첫 실패 `ko 창작자 의 구획 수: expected 0 to be greater than or equal to 1` 로 assertion, `렌더:` 시작 0건). V3 이 batch 몫 충족 · static (대운 변형은 `luck_flow` 문장 비움, skip·todo·only 0). V4 충족 · static `gate_verify.sh` GATE_VERIFY_RESULT=green checks=5 | skip: 시험 파일 단언만 고침, `apps/web` export 와 공용 심볼 변경 없음 | 해당 없음 — red-first 자체가 목적이며 epic root 스텁에서 assertion 실패로 확인 | - 테스트: integration_test/acceptance/result-expectation-gap/page-order.test.ts ← V2·V3 — 케이스 1개(TC-003) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음 (제목 무변경)<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, `it` 하나 안에서 기대 구획 목록 단언과 대운 변형이 돈다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | 미착수(보류) — 메인이 다시 확인한 결과 지금 골든 `paid-slot.unpurchased.ko.html` 도 결과 id 가 머리 주석 6줄에만 있고 본문 결제 진입은 `<form novalidate="">`(action·숨은 결과 id 없음)이다. task 3절 멈춤 조건대로 골든을 뽑지 않았다. V2 의 TC-008 은 기존 골든으로 `unpurchased ko 의 01.paid_slot 요소 수: expected +0 to be 1` assertion red. V3 의 골든 머리 sha·본문 id 1건 조각은 미충족 | - | - | - |
| 6 | V1 충족 · static (변경은 `page-paid-slot.test.ts`·새 도우미 `support/entry-click.ts`, 둘 다 `integration_test/acceptance/result-expectation-gap/` 안, `apps/web`·`packages` 0개). V2 이 batch 몫(TC-006·007) 충족 · integration page-paid-slot (각 실행 1·skip 0, 첫 실패 `en 창작자 none 의 01.fortune_summary 수: expected +0 to be 1`·`ko 창작자 열기 전 의 01.fortune_summary 수: expected +0 to be 1`, `렌더:` 시작 0건). 「진입을 누른 결과」 soft 단언 중 행 단언 셋(구매 저장소 행 수 1·상품 luck-deep·subjectId)은 epic root 에서 결제창 단계라 구매 행이 0건이어서 R_MAIN·R_SECOND 모두 실패한다. 이 셋은 약하게 바꾸지 않고 사람 판단 대기다. 반환 `error` 없음·`checkout` 있음·결제창 값에 결과 id 는 통과한다. V3 이 batch 몫 충족 · static (`data-empty` 는 `[data-empty]` 0 단언과 그 설명 주석뿐, skip·todo·only 0, ENABLED_LOCALES·GLOBAL_LAUNCH 대입 0) | skip: 시험 파일 단언만 고쳤고 `apps/web` export 변경 없음 | 해당 없음 — red-first 자체가 목적이며 epic root 스텁에서 assertion 실패로 확인 | - 테스트: integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts ← V2·V3 — 케이스 2개(TC-006·007) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 2<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음 (제목 무변경)<br>- 케이스 판단: 시나리오 2개 = 케이스 2개. 결과 id 진입 값 단언 하나를 지우고 진입을 누른 결과 블록을 TC-006 `it` 안에 더했다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 의 TC-008 충족 · 일회성 추출 시험(커밋 안 함, `git add` 뒤 `git rm -f` 로 지움)이 merge-base 판 렌더(`ko`·사지 않음·창작자·R_MAIN, `section#paywall` 부터 첫 DETAILS 형제 직전까지)를 `normalizeSlotHtml` 한 본문이 지금 골든 `paid-slot.unpurchased.ko.html` 본문과 같음(7542자, 다른 첫 지점 없음). 골든을 고치지 않아 커밋 없음. `paid-slot-golden.test.ts` 에 결과 id 단언 없음(머리 주석 글에만 `__RESULT_ID__` 언급) | skip: 시험 파일 변경 없음 | 해당 없음 | - 테스트: 없음(추출 시험은 일회성이라 지움)<br>- 테스트 이름: 해당 없음<br>- 케이스 판단: 같음/다름 한 번 대조라 영속 시험이 필요 없음<br>- 주석 문체: 해당 없음 |

전 batch 뒤 메인 확인(2026-11-02):

- `corepack pnpm test test/acceptance integration_test/acceptance` 를 batch 1 뒤(기준선)와 batch 3 뒤 두 번 돌렸다. 두 번 모두 703건 중 통과 679·실패 24·skip 0 이고 실패 이름 집합이 같다. 여섯 TC 는 모두 실행 1·skip 0·assertion 실패다.
- 첫 실패 줄: TC-001 `ko 창작자 의 01.result_body 요소 수: expected +0 to be 1` / TC-003 `ko 창작자 의 구획 수: expected 0 to be greater than or equal to 1` / TC-006 `en 창작자 none 의 01.fortune_summary 수: expected +0 to be 1` / TC-007 `ko 창작자 열기 전 의 01.fortune_summary 수: expected +0 to be 1` / TC-008 `unpurchased ko 의 01.paid_slot 요소 수: expected +0 to be 1` / TC-035 `사지 않음 ko 창작자 의 01.result_body 수: expected +0 to be 1`.
- V3 의 `process.env.(ENABLED_LOCALES|GLOBAL_LAUNCH)\s*=` 는 `test/acceptance`·`integration_test/acceptance` 전체에서 4줄이 나온다. 모두 `fortune-calendar` 에픽 파일(`non-korean-hidden`·`group-non-korean-redirect`·`weekly-view-record`·`golden-non-korean`)에 base 부터 있던 줄이고 이 task diff 밖이다. `result-expectation-gap` 두 디렉터리에서는 0줄이다.

## N. Notes

- 이 문서를 쓰는 동안 구현 파일 둘의 일부를 열었다(A1). 기대값은 테스트 계획 사본과 사람이 적은 목록에서 가져왔고 구획 id `luck_flow` 만 구현에서 왔다.
- `integration_test/acceptance/seo-geo-aeo/paid-block.test.ts` 173~177줄은 `shouldOmitPaidOffer(locale, purchased)` 2인자 표를 본다. TASK-5 가 인자를 `paidSlotShown` 쪽으로 바꾸면 TASK-16(깨진 다른 에픽 단언 담당) 몫이다.
- 이 task 가 `needs_human` 으로 끝날 때 PR 본문에 적을 것은 A5 표 전체와 결제 진입 폼 HTML 첫 200자(`<form novalidate=""><div class="flex flex-col gap-1 sm:flex-row …">결제 금액…`)와 성별 없는 렌더의 판매 제안 갈래(성별 고르기 폼)다.
- batch 6 에서 읽은 구현 파일: `apps/web/components/premium/SaleCheckoutForm.tsx` 76~96행(폼 칸), `apps/web/app/[locale]/result/[id]/page.tsx` 340~377행, `apps/web/components/result-layout/result-page-element.ts`, `apps/web/server/purchases/purchase-store.ts` 타입 줄. 메인이 읽은 파일: `apps/web/app/actions.ts` 109~191행, `apps/web/lib/purchase.ts` 111~191행.
- batch 6 가정: 진입 액션(`unlockReport`)은 결제창 단계에서 구매 행을 만들지 않는다(epic root 관측: R_MAIN·R_SECOND 모두 행 0건, `checkout.customData` 의 `t` 와 `redirectUrl` 에 결과 id). 그래서 행 단언 셋은 실패하며 테스트 계획 글을 그대로 둔 채 사람 판단을 기다린다.
- 임시 탐침 `test/acceptance/result-expectation-gap/__probe__/probe.test.ts` 는 batch 1 전에 메인이 지웠다.
