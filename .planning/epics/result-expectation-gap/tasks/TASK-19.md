<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-13
last-reviewed: 2026-11-13
status: dropped
epic-key: result-expectation-gap
task-id: TASK-19
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: high
authors: [TC-result-expectation-gap-001, TC-result-expectation-gap-003, TC-result-expectation-gap-004, TC-result-expectation-gap-005, TC-result-expectation-gap-006, TC-result-expectation-gap-007, TC-result-expectation-gap-008, TC-result-expectation-gap-009, TC-result-expectation-gap-035]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-19.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-17.md
  - .planning/epics/result-expectation-gap/tasks/TASK-20.md
supersedes: null
superseded-by: null
---

# TASK-19: 결과 페이지 인수 시험을 2026-11-13 판 글로 다시 쓴다 — ADR-0027·0029 가 더한 시기 특징 덩어리·묶음 접힘·안내 카드를 받아들이고, AC 가 정하지 않은 상대 순서 단언을 걷으며, 유료 안내 자리 골든과 결제 화면 진입 골든을 epic root 가 마지막으로 받아들인 main 커밋에서 다시 뽑는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-13 S3 재진입 판 테스트 계획(원문 N절 17, 1절 공통 규칙의 Key 줄과 「뒤 결정과의 관계」, TC-result-expectation-gap-001·003·004·005·006·007·008·009·035, 5절 epic-20261104·e2-e3-54-23 줄)과 ADR-0016 2절 「ADR-0029 와의 관계」·「결제 진입」(`context/TASK-19.md` 사본). AC-result-expectation-gap-001·003·004·005·006·007·008·023·026, NFR-result-expectation-gap-04 의 인수 테스트다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 이 에픽 뒤에 승인되어 main 에 든 ADR-0027(e2-e3-54-23, 다른 브라우저 문맥의 `TIMING_BLOCK`, `RESULT_BODY_CHUNK_ELEMENTS` 다섯 이름)·ADR-0029(epic-20261104, 결과 화면 결제 진입 폼을 걷고 안내 카드 링크 `GUIDE_BUTTON`, 접힌 구획 묶음 `groups`, 결과 본문 밖 머리 `h1`·다음 행동 덩어리) 판 코드가 epic root 에 든 뒤에도 이 에픽 TC 가 승인된 AC 만 단언한다. TASK-17 판 TC 는 `01.paid_checkout_entry` 폼, ADR-0016 조립 순서 전체, `FoldedSectionList` 의 `sections` prop, 옛 덩어리 셈(창작자 4·다른 브라우저 3)을 단언해 그 코드와 맞지 않는다. TASK-20(엔지니어)이 이 판 TC 로 판정된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - TC 파일(TASK-0b·15·17 이 둔 파일 그대로. 실제 경로는 `rg -l "TC-result-expectation-gap-0(0[1345679]|08|35)" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 로 찾는다. TASK-17 때 epic root 에서는 `integration_test/acceptance/result-expectation-gap/page-order.test.ts`·`page-paid-slot.test.ts`·`page-chunks.test.ts`, `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` 와 접힘 widget 시험 파일이었다). TC 마다 `context/TASK-19.md` 2절 원문대로 고친다. 요점:
    - 공통: Key 상수 `TIMING_BLOCK` = `ux.e2_e3_54_23.01.timing_block`, `GUIDE_CARD` = `ux.epic_20261104.03.guide_card`, `GUIDE_BUTTON` = `ux.epic_20261104.03.guide_button`, 묶음 `ux.epic_20261104.03.section_group` 을 그 결정의 문자열 그대로 상수로 둔다(지원 모듈에 두면 두 폴더가 함께 쓴다).
    - TC-001: `ko` 는 `01.fortune_summary` 다음 형제가 `01.paid_slot`, `en` 사지 않음은 `01.paid_slot` 0개. 유형·첫 성격 설명 구획은 운세 요약(과 자리가 있으면 자리)보다 뒤. 직계 자식 허용 목록에 `TIMING_BLOCK` 을 더하고, 창작자는 `03.reaction_list` 있음·`TIMING_BLOCK` 없음, 다른 브라우저는 `03.reaction_list` 없음. `01.type_block`·`03.reaction_list`·`TIMING_BLOCK`·`02.section_list` 사이 상대 순서 단언을 걷는다.
    - TC-003: 구획 제목 대조를 묶음 차례에 기대지 않는 원소·개수 대조로(첫째가 `personalityTitle` 인 단언은 그대로). 성격 설명 `02.section_body` 도 처음 렌더에 숨어 있어야 한다는 단언은 AC-result-expectation-gap-003 문장대로 둔다. `assembleResultBody` 의 `sections` 칸을 직접 읽지 않고 기대값을 결과 읽기에서 만든다.
    - TC-004·005: `FoldedSectionList` 에 ADR-0029 6절 prop 꼴(`groups: [{ id: 'self', heading: '시험 묶음', sections: [A, B, C] }]`, 구획마다 `sectionKey` `personality`·`love`·`work`, `initiallyOpen` false)을 넘긴다. `trackEvent` 는 대체하지 않고 `window.gtag` 를 두지 않는다. prop 의 정확한 칸 이름은 merge 뒤 Source 의 `FoldedSectionList.tsx` export 타입에서 읽는다.
    - TC-006: `ko` 는 `01.paid_slot` 안 `GUIDE_CARD` 하나와 그 안 `GUIDE_BUTTON`(`a`) 정확히 하나, 안내 카드 글과 `href` 가 골든과 같음, 페이지 전체 `01.paid_checkout_entry` 0개·`01.paid_slot` 안 `form` 0개. 「진입을 누른 결과」 는 `submitPaidCheckoutEntryForTest` 반환 단언 그대로(`R_SECOND` 대조 포함). `en` 세 구매 상태에 `GUIDE_CARD`·`GUIDE_BUTTON` 0개를 더하고 `01.fortune_summary` 다음 형제가 `01.type_block` 이라는 단언을 「다음 형제가 TC-001 Key 목록 가운데 하나」 로 바꾼다.
    - TC-007: 두 결과·네 경우에 `01.paid_checkout_entry`·`GUIDE_CARD`·`GUIDE_BUTTON` 0개를 단언한다. 나머지 그대로.
    - TC-008: 골든 셋(`paid-slot.<상태>.ko.html`)을 다시 뽑고 결제 진입 골든 `__golden__/paid-entry.checkout.ko.html` 을 새로 뽑는다(사지 않음 렌더의 `GUIDE_BUTTON` `href` 가 여는 결제 화면을 ADR-0004 `checkoutScreenElement` 로 렌더한 `CheckoutOpenStepBlock` 조각). 기준 커밋은 「epic root 가 마지막으로 받아들인 main 커밋」 이다. main 을 epic root 에 들인 직후라면 `git merge-base origin/main origin/epic/result-expectation-gap` 가 그 커밋이다. 그 뒤 main 이 더 나갔으면 epic root 의 main 머지 커밋의 둘째 부모(`git rev-parse <머지 커밋>^2`)를 쓴다. 골든 머리 주석에 커밋 sha·고른 선택자를 적는다. 옛 `01.paid_checkout_entry` 폼이 든 골든은 지운다. 견주기 전 속성 지우기 단계를 걷는다.
    - TC-009: `03.reaction_list` 안의 시기 항목(`ux.e2_e3_54_23.02.*`)·진입 링크를 `03.reaction_item` 으로 세지 않는다.
    - TC-035: (3) 을 `result_body` 밖 본문 덩어리 묶음 수로, (4) 를 숨은 조상 없는 `02.section_body` 수로 더하고, `RESULT_BODY_CHUNK_ELEMENTS` 다섯 이름 확인, 기준값을 새 판(창작자 4·다른 브라우저 4, `en` 사지 않음 3·3, (2)=0, (4)=0)으로 고친다.
  - 지원 모듈(`integration_test/acceptance/result-expectation-gap/support/**`, `test/acceptance/result-expectation-gap/support/**`): 위 Key 상수, 결과 본문 밖 덩어리 셈 도우미가 필요하면 더한다.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`·CI·`vitest.config.ts`·공유 설정 파일. 구현을 시험에 맞추기. 다른 TC(TC-002·010~034 는 같은 파일에 있어도 글자를 바꾸지 않는다). epic-20261104·e2-e3-54-23 인수 시험(테스트 계획 5절, 그 에픽 몫). 결과 본문 순서와 처음 펼침을 ADR-0029 쪽으로 풀어 주는 단언(ADR-0016 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 답 전이다). `isPaidSaleOpen`·`shouldOmitPaidOffer` 대체. job 환경 값으로 영어 켜기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 이 에픽 다른 인수 TC 결과(TC-002·010~034), 앞 에픽 인수 TC 결과, 영어가 꺼진 지금 운영 동작을 보는 global-launch 시험(영어 문맥 대체는 이 에픽 테스트 파일 안에서만), `selection-base.json`(TC-024·026 이 읽기만 한다).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정:
  - (착수 조건, 사람) ADR-0026·0027·0029 판 코드가 든 main 을 epic root `epic/result-expectation-gap` 에 들이는 머지. 착수 때 `rg -n "RESULT_BODY_CHILD_ORDER|guide_button|timing_block" apps/web` 가 1줄 이상이어야 한다. 0줄이면 claim 하지 말고(claim 했으면 `needs_human`) 멈춘다. 2026-11-13 계획 세션이 본 epic root 는 0줄이었다.
  - 승인된 테스트 계획에 `baseline: green` 이 없다. main 머지 뒤 코드가 ADR-0029 판이라 이 판 TC 가운데 작성 직후 green 인 것(예상: TC-004·005·007·008·009)이 있으면 task 글로 풀지 않고 PR 본문에 TC 별 결과를 적어 멈춘다(`needs_human`, `plan-qa-04`). QA 가 S3 테스트 계획에 그 TC 의 `baseline: green` 을 다는 재승인을 받는다(INDEX N절 2026-11-13 상류 확인 요청 2).

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `test/acceptance/result-expectation-gap/**`·`integration_test/acceptance/result-expectation-gap/**`·이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-19.md` 밖의 경로를 담지 않는다. 같은 diff 에서 TC-002·010~034 의 `it` 블록 줄이 바뀌지 않았다는 확인(diff hunk 목록)을 PR 본문에 적는다.
- [ ] V2 [integration·widget·golden] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 이 task 의 `authors` 아홉 TC 가 각각 실행 1·skip 0 이고 실패 사유가 assertion 실패다. 모듈 import 오류·`notFound()`/404 렌더·`ENOENT` 는 assertion 실패가 아니다. TC-001·003 은 ADR-0029 의 순서·처음 펼침 때문에 red 여야 한다. 다른 TC 의 결과(통과·실패 수)는 base 와 같다. vitest 요약과 TC 별 실패 메시지 첫 줄을 PR 본문에 싣는다.
- [ ] V3 [static]: 두 폴더에서 `rg -n "paid_checkout_entry"` 의 줄이 모두 0개 단언이고, `rg -n "\.skip|\.todo|\.only"` 가 0줄, `rg -n "process\.env\.ENABLED_LOCALES\s*=" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 0줄이다. `rg -n "ux\.e2_e3_54_23\.01\.timing_block|ux\.epic_20261104\.03\.(guide_card|guide_button|section_group)"` 가 상수 정의 줄을 보여 준다. 출력 셋을 PR 본문에 싣는다.
- [ ] V4 [golden]: `test/acceptance/result-expectation-gap/__golden__/` 의 `paid-slot.unpurchased.ko.html`·`paid-slot.pre_open.ko.html`(또는 기존 파일 이름)·`paid-slot.opened.ko.html`·`paid-entry.checkout.ko.html` 머리 주석의 커밋 sha 가 2절 TC-008 줄의 「epic root 가 마지막으로 받아들인 main 커밋」 과 같다(그 sha 를 낸 명령과 출력을 PR 본문에 싣는다). 사지 않음 골든에 `GUIDE_CARD` 가 있고 `paid_checkout_entry` 가 0건이다(`rg -c` 출력).
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TASK-15·17 은 done 이라 다시 열지 않는다. 이 task 는 같은 꼴로 얼린 TC 의 글만 승인된 새 판에 맞춘다. TC 마다 지금처럼 `it` 하나로 두어 얼린 TC 별 테스트 수를 바꾸지 않는다.
- TC-001·003 은 이 판에서도 ADR-0029 판 운영 코드(유형 먼저, 성격 설명 처음 펼침)에서 red 다. ADR-0016 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 의 답이 오기 전에는 그대로 둔다. 답이 (a)·(c) 면 AC 가 CR 로 바뀌어 두 TC 를 다시 쓰는 task 를 재계획에서 둔다.
- 골든 기준 커밋: ADR-0016 2절 「기존 인수 시험 맞추기」 는 「epic root 가 갈라진 main 커밋」, 테스트 계획 TC-008 은 「epic root 가 마지막으로 받아들인 main 커밋」 이라 적었다(테스트 계획 N절 17 의 엔지니어 확인 요청). main 을 들인 직후에는 두 표현이 `git merge-base` 하나로 같은 커밋이다. 판정은 TC 글(테스트 계획)을 따른다.
- 시험 도우미 `submitPaidCheckoutEntryForTest` 가 아직 옛 길(결과 화면의 결제 진입 폼)을 찾으면 TC-006 「진입을 누른 결과」 는 throw 나 `checkoutOpened` false 로 실패한다. 진입 길을 안내 카드 링크 → 결제 화면으로 바꾸는 것은 TASK-20 몫이다. 이 task 는 도우미를 고치지 않는다(`apps/web/test-support/**` 는 엔지니어 소유).
- stack_references: ~/.ai-config/references/test-conventions.md

### blocked 사유 (2026-11-13)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: epic root(74601bbe)에 ADR-0026·0027·0029 판 main 이 아직 합쳐지지 않아 착수 조건 검색이 0줄이다(origin/main 7eb59099 에는 있음). main 을 epic root 에 들이는 머지가 필요하다 · 세션 ef9b3bf5-910c-498f-82ca-dc1ca08324aa · 기록: ultra_run_one (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: 하네스 결정은 epic root 에 `guide_button` 이 잡힌다고 했지만 실제로 잡힌 것은 `timing_block` 뿐이고, ADR-0029(안내 카드·묶음 접힘) 코드는 main 7eb59099 에도 epic-20261104 브랜치에도 없어 TC-008 골든(V4)과 TC-004·005 의 `groups` prop 시험을 승인된 계 · 세션 40426d0b-972f-4aec-b2a0-37d6c46e287d · 기록: ultra_run_one (2026-11-13)

### 재계획 (2026-11-13, 걷음)

- 이 task 를 `dropped` 로 둔다. 전제(ADR-0026·0027·0029 판 main 이 epic root 에 듦)가 틀렸다. ADR-0016 N절 2026-11-13 S4b 수리 정정과 그 뒤 S3 재진입 판이 ADR-0029 코드가 `origin/main` 7eb59099 에도 epic root 에도 없고 `origin/epic/epic-20261104` 스텁에만 있다고 적고, 이 에픽 기준을 epic root 의 지금 코드(main 과 ADR-0026·0027)로 정했다. 테스트 계획도 같은 판으로 ADR-0029 몫 단언을 되돌렸다(원문 N절 19).
- 남은 일(TC-001·003·004·005·006·007·008·009·035 를 새 판 글로 맞추기)은 TASK-22 가 맡는다. 착수 조건 머지를 기다리지 않는다.
