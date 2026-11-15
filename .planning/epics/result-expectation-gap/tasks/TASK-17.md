<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-02
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-17
deps: [TASK-0m, TASK-15, TASK-18]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-result-expectation-gap-001, TC-result-expectation-gap-003, TC-result-expectation-gap-006, TC-result-expectation-gap-007, TC-result-expectation-gap-008, TC-result-expectation-gap-035]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-5.md
  - .planning/epics/result-expectation-gap/tasks/TASK-15.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-17-006b673f4454
---

# TASK-17: 결과 페이지 인수 시험을 Q-34·35 뒤 판 글로 다시 쓴다 — 판매가 닫힌 `en` 은 사지 않은 결과만 유료 안내 자리를 빼고 산 결과는 자리를 두며, 구획 기대 목록을 읽기에서 만들고, 사지 않음 골든을 결과 아이디가 든 렌더로 다시 뽑는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-02 Q-result-expectation-gap-34(「산 사람에게는 보임」 [log:35])·35(「시험을 고침」 [log:36]) 답 뒤 S3 재진입 판 테스트 계획(원문 N절 14, 1절 「영어 문맥」, TC-result-expectation-gap-001·003·006·007·008·035, 5절 둘째·셋째 줄), UXDR-0020, ADR-0016 2절 페이지 조립 2·덩어리 세기·「기존 인수 시험 맞추기」(`context/TASK-0a.md` 2.1, `context/TASK-0b.md` 2절 사본). AC-result-expectation-gap-001·003·006·007·023·026, NFR-result-expectation-gap-04 의 인수 테스트다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 페이지 조립 task(TASK-5)가 승인된 새 판 TC 로 판정된다. TASK-15 판 TC 는 `en` 의 `01.paid_slot` 을 빈 `data-empty="true"` 요소로 기대했고(Q-34 로 바뀜: 사지 않은 결과는 요소째 없고 산 결과는 자리가 있다), TC-003 은 결과 읽기의 모든 문장 구획(문장 0개인 대운 구획 포함)이 접힌 목록에 있기를 요구했으며, TC-006 의 결과 아이디 단언과 TC-008 사지 않음 골든(결과 아이디 없음)이 맞섰다. TASK-5 는 이 둘(결과 순서, 결제 진입)로 2026-11-02 `needs_human` 에 다시 멈췄다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - TC 파일(TASK-0b·15 가 둔 파일 그대로, 실제 경로는 `rg -l "TC-result-expectation-gap-0(0[13678]|35)" test/acceptance integration_test/acceptance` 로 찾는다. 지금 epic root 에서는 `integration_test/acceptance/result-expectation-gap/page-order.test.ts`·`page-paid-slot.test.ts`·`page-chunks.test.ts`, `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts`):
    - TC-001: `en` 사지 않음은 직계 자식 기대 목록에서 `01.paid_slot` 을 빼고 `01.fortune_summary` 의 다음 형제가 `01.type_block` 이다. `data-empty` 단언을 걷는다. `01.paid_slot` 뒤에 온다는 단언은 자리가 있을 때만 건다.
    - TC-003: 「구획 위치」 단언(지금 `reading.sections` 의 문장 구획마다 모델 위치가 0 이상)을 문장이 1개 이상인 문장 구획과 `custom` 구획으로 만든 기대 목록으로 바꾼다. `READINGS` 에 성별 없는 입력이 있으면 그 결과의 `02.section_toggle` 텍스트에 대운 구획 제목이 0건이고 렌더가 오류 없이 끝나는지 보고, 없으면 `withReading` 으로 `R_MAIN` 의 대운 구획 `sentences` 를 빈 목록으로 바꾼 변형으로 대신한다. 어느 쪽을 썼는지를 시험 안 주석과 PR 본문에 적는다.
    - TC-006: `ko` 는 두 문맥에서 `01.paid_checkout_entry` 가 정확히 하나이고, 진입이 링크면 `href`, 폼이면 `action` 과 숨은 입력 칸이 골든의 같은 진입 요소 값과 같으며 그 값이 `R_MAIN` 결과 id 를 담는다. `en` 은 두 문맥 × 세 구매 상태(사지 않음, luck-deep 결제 확인 전 행만, 결제 확인 뒤 환불 시각이 있는 행만)에서 `01.paid_slot`·`01.paid_checkout_entry`·`ux.open_to_unlock.01.*` Key 요소가 0개, `[data-empty]` 요소가 0개, `01.fortune_summary` 의 다음 요소 형제가 `01.type_block` 이다. 결제 확인 전·환불 행은 지원 모듈의 구매 저장소 대체로 seed 한다.
    - TC-007: `ko`·`en` × 두 문맥 네 경우 모두 `R_MAIN`(열기 전)·`R_SECOND`(연 구매)의 `01.fortune_summary` 다음 형제가 `01.paid_slot` 이다. `en` 의 `01.paid_slot` 안 `data-ux-key` 목록(문서 순서)이 같은 구매 상태 `ko` 목록과 같고, `R_MAIN` `en` 의 `01.paid_slot` 텍스트에 `LUCK_DEEP_AMOUNT` 숫자(쉼표 꼴과 아닌 꼴)가 0건이며, `01.paid_checkout_entry` 가 페이지에 0개다. 빈 자리 기대 갈래를 걷는다.
    - TC-035: 열네 경우의 기준값을 테스트 계획 새 판으로 고친다(`ko` 세 상태와 `en` 열기 전·연 구매는 창작자 4·다른 브라우저 3, `en` 사지 않음은 3·2 이고 `[data-empty]` 0개, 모든 경우 (2) = 0, 출생 시각 없음 변형은 같은 문맥 `ko` 사지 않음과 같다). (1) 셈의 `data-empty` 제외 조건을 걷는다.
    - TC-008: 사지 않음 골든 `paid-slot.unpurchased.ko.html` 을 결과 아이디가 든 결제 진입을 담은 렌더로 다시 뽑는다. 뽑는 커밋은 TASK-15 와 같은 `git merge-base origin/main origin/epic/result-expectation-gap` 이고(유료 안내 자리 경로 diff 확인도 TASK-15 2절과 같다), 렌더는 `R_MAIN` 고정 결과 id 로 하며 골든 안 결과 id 를 자리표시로 바꾸지 않거나, 바꾼다면 견줄 때 같은 규칙으로 되돌려 「골든 본문에 `R_MAIN` 결과 id 가 1건 이상」 단언이 실제 id 로 선다. 선택자는 결제 진입 요소(`paid_checkout_entry` 가 될 요소)를 담는 기존 리포트 자리 요소다. 열기 전·연 구매 골든 둘은 다시 뽑지 않는다(결과 아이디 단언이 없다). TC-008 시험에 「사지 않음 골든 본문에 `R_MAIN` 결과 id 가 있다」 단언을 더한다.
  - 지원 모듈(`integration_test/acceptance/result-expectation-gap/support/**`, `test/acceptance/result-expectation-gap/support/**`): 결제 확인 전·환불 구매 seed 도우미가 없으면 더한다. 영어 문맥 도우미(`english-context.ts`)의 `isGlobalLaunchEnabled` 기본값(끔)은 그대로 둔다. 바꾸면 `en` 판매가 열려 TC-006·035 `en` 사지 않음 기대값과 어긋난다.
  - 다른 에픽 인수 시험 가운데 판매가 닫힌 `en` 결과 페이지에서 산 결과(결제 확인되고 환불되지 않은 luck-deep)의 유료 안내 자리가 없기를 단언하는 줄(테스트 계획 5절 둘째 줄)을 찾는다(`rg -n "paid_slot|paywall|open_to_unlock" integration_test/acceptance test/acceptance` 가운데 `en` 렌더). 있으면 그 줄만 「자리가 운세 요약 바로 다음에 그 구매 상태 표시로 있고 결제 화면 진입·가격이 0개」 로 바꾸고 TC-ID 앞머리·시험 이름은 그대로 둔다. 없으면 PR 본문에 0건으로 적는다.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`·CI·`vitest.config.ts`·공유 설정 파일, 구현을 시험에 맞추기(Q-35 「구현을 시험에 맞추지 않는다」), 다른 TC(TC-002·004·005·009~034 는 같은 파일에 있어도 글자를 바꾸지 않는다), 열기 전·연 구매 골든 다시 뽑기, 결과 페이지 새 배치로 깨진 다른 에픽 위치·접힘 단언(TASK-16), `isPaidSaleOpen`·`shouldOmitPaidOffer` 대체, job 환경 값으로 영어 켜기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 이 에픽의 다른 인수 TC 결과(TC-002·004·005·009~034), 앞 에픽 인수 TC 결과, 영어가 꺼진 지금 운영 동작을 보는 global-launch 시험(영어 문맥 대체는 이 에픽 테스트 파일 안에서만).

## 3. 의존성

- 선행 task: TASK-0m, TASK-15(같은 TC 파일·지원 모듈·골든을 그 판 위에서 고친다), TASK-18(TC-006 「진입을 누른 결과」 가 import 하는 시험 도우미 `submitPaidCheckoutEntryForTest`, 2026-11-02 Q-38 재계획)
- 외부 자원·결정: merge-base 커밋의 사지 않음 렌더 어디에도 `R_MAIN` 결과 id 가 든 결제 진입이 없으면 골든을 뽑지 말고 멈춘다. 그때는 PR 본문에 렌더한 상태(구매 상태·문맥·성별 칸·판매 제안 갈래)와 진입 요소 HTML 을 적어 QA·사람이 TC-006·008 의 결과 아이디 단언을 다시 정하게 한다(`needs_human`). 구현이나 다른 커밋의 렌더로 대신하지 않는다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**`·이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-17.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다. `result-expectation-gap` 밖 디렉터리의 diff 는 2절 마지막 항목(판매가 닫힌 `en` 의 산 결과 자리 단언)의 줄뿐이다. 같은 diff 에서 TC-002·004·005·009~034 의 `it` 블록 줄이 바뀌지 않았다는 확인을 PR 본문에 적는다.
- [ ] V2 [integration] red-first: base 의 epic root 는 TASK-5 가 머지되지 않아 결과 본문 조립이 스텁이다. `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-001·003·006·007·008·035 가 각각 실행 1·skip 0 이고 실패 사유가 assertion 실패다. 모듈 import 오류·`notFound()`/404 로 끝난 렌더·`ENOENT` 로 끝나면 assertion 실패가 아니다. 다른 TC 의 결과는 base 와 같다. vitest 요약과 TC 별 실패 메시지 첫 줄이 PR 본문에 있다.
- [ ] V3 [static]: `rg -n "data-empty" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 의 줄이 모두 `[data-empty]` 요소 수가 0 이라는 단언이고(값 `"true"` 를 기대하거나 셈에서 빼는 줄이 0) 그 줄 목록을 PR 본문에 싣는다. 같은 두 디렉터리에서 `rg -n "\.skip|\.todo|\.only"` 가 0줄, `rg -n "process\.env\.(ENABLED_LOCALES|GLOBAL_LAUNCH)\s*=" test/acceptance integration_test/acceptance` 가 0줄이다. `paid-slot.unpurchased.ko.html` 머리 주석의 뽑은 커밋 sha 가 `git merge-base origin/main origin/epic/result-expectation-gap` 과 같고, 머리 주석을 뺀 본문에 `R_MAIN` 결과 id 문자열이 1건 이상이다(`rg -c` 출력). 유료 안내 자리 경로 diff 가 비었다는 명령 출력과 TC-003 이 쓴 대운 구획 경우(성별 없는 입력 또는 변형)가 PR 본문에 있다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.

## N. Notes

- TASK-15 는 done 이라 다시 열지 않는다. 이 task 는 TASK-10·12·15 와 같은 꼴로 얼린 TC 의 글만 승인된 새 판에 맞춘다. TC 마다 지금처럼 `it` 하나로 두어 얼린 TC 별 테스트 수를 바꾸지 않는다(TC-006 의 `en` 세 구매 상태와 TC-035 의 열네 경우도 그 `it` 안에서 돈다).
- 승인된 테스트 계획에 `baseline: green` 이 없다. 이 PR 에서 여섯 TC 가운데 green 인 것이 있으면 task 글로 풀지 않고 PR 본문에 적어 멈춘다(`plan-qa-04`).
- TC-003 의 `assembleResultBody` 호출은 ADR-0016 6절 새 인자 `paidSlotShown` 을 그 경우의 구매 상태·로캘로 정한 값(`ko` 는 참, `en` 은 산 결과만 참)으로 넘긴다. epic root 스텁은 아직 `paidSaleOpen` 을 받지만 인수 시험은 CIC-0001 타입 검사 대상이 아니라 실행에 영향이 없다. 이름 바꾸기는 TASK-5 가 한다.
- 지금 결과 페이지는 `shouldOmitPaidOffer(locale, purchase !== null, saleContext.globalLaunch)` 를 이미 부른다(`apps/web/server/paid-sale/paid-sale-gate.ts`). 결제 확인 전·환불 구매가 `purchase` 로 잡히는지는 TASK-5 가 ADR-0016 3절 리스크(`purchased` 는 `getReportView` 한 번의 결과에서만)대로 맞춘다. 이 task 는 그 경우를 TC-006 `en` 으로만 본다.

### blocked 사유 (2026-11-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 결제 진입에 결과 아이디가 없어 골든을 다시 뽑지 못함 — TC-006·008 결과 아이디 단언을 사람이 다시 정해야 함 (draft PR https://github.com/sean5940/crossfate/pull/313) · 세션 7da7d872-6993-4e31-aa65-a718f415dc4d · 기록: ultra_run_one (2026-11-02)

### S4a 재계획 (2026-11-02, Q-result-expectation-gap-36·37 뒤)

- 위 `needs_human` 은 S3 재진입으로 풀렸다(`context/TASK-0a.md` 2.1 「기존 인수 시험 맞추기」 결제 진입 줄, `context/TASK-0b.md` 2절 TC-006·008·1절 「영어 문맥」·4절·5절, 원문 N절 15). Q-36 「단언을 빼고 골든 재추출」 [log:37]: 사지 않은 결과의 결제 진입은 결과 id 를 마크업에 담지 않는 지금 폼 그대로이고, TC-006·008 의 결과 id 단언을 빼며, 사지 않음 골든은 지금 렌더 그대로 다시 뽑는다. AC-result-expectation-gap-006 의 「그 결과의 결제 화면」 은 TC-006 의 새 「진입을 누른 결과」 단언(제출 뒤 결제 화면과 구매 기록 `target_id`)이 본다. Q-37 「이 에픽 폴더로 좁힘」 [log:38]: `process.env.ENABLED_LOCALES` 대입 0줄 조건은 이 에픽 두 인수 시험 폴더에만 건다. 재개 조건(답이 정해짐)은 채워졌다. todo 로 되돌리는 것은 L0 몫이다. PR #313(draft)을 이 판으로 이어 쓴다.
- 2절·3절·4절을 새 판으로 이렇게 읽는다.
  - TC-006 `ko`: 2절의 「그 값이 `R_MAIN` 결과 id 를 담는다」 는 더 쓰지 않는다. 진입이 링크면 `href`, 폼이면 `action` 과 입력 칸(이름·값)이 골든의 같은 진입 요소 값과 같다는 단언만 둔다. 그 위에 「진입을 누른 결과」 단언을 같은 `it` 안에 더한다: `R_MAIN` 결과 페이지 문맥에서 진입을 제출하는 길대로 서버 액션을 부르고 메모리 구매 저장소를 대체한 채 결제 화면 표시까지 돌아, 응답이 luck-deep 결제 화면(`CheckoutOpenStepBlock` 의 결제 화면 Key 요소)이고 그 흐름이 만든 구매 기록이 1건이며 상품 luck-deep·`target_id` 가 `R_MAIN` 이다. 같은 길을 `R_SECOND` 결과 페이지 문맥에서 돌면 `target_id` 가 `R_SECOND` 다. 제출 길은 `context/TASK-0a.md` 3절 「사지 않은 결과의 결제 진입이 결과 id 를 넘기는 길」 행이다: 페이지가 `Paywall` 에 `targetId={id}`·`action={unlockReport}` 를 넘기고 `SaleCheckoutForm.baseStart()` 가 그 prop 으로 `FormData` 를 만들어 `unlockReport` 를 부른다. 결과 id 는 시험이 손으로 넣지 말고 그 결과 페이지 렌더(렌더 트리의 진입 컴포넌트 prop, 또는 jsdom 에서 진입을 실제로 누른 요청)에서 얻는다. 어떤 방식을 썼는지 시험 안 주석과 PR 본문에 적는다. 결제 대행사에는 닿지 않는다(개발용 결제 어댑터나 기존 시험의 결제 대역을 쓴다, 테스트 계획 4절 외부 호출).
  - TC-008: 사지 않음 골든 `paid-slot.unpurchased.ko.html` 을 2절의 merge-base 커밋에서 지금 렌더 그대로 다시 뽑는다(TASK-15 가 뽑은 판과 같으면 다시 커밋하지 않아도 된다. 그때는 PR 본문에 같다는 diff 출력을 적는다). 2절의 「골든 본문에 `R_MAIN` 결과 id 가 1건 이상」 단언과 결과 id 를 자리표시로 바꾸는 규칙은 더 쓰지 않는다. 열기 전·연 구매 골든은 그대로다.
  - 3절 외부 자원: 「merge-base 렌더에 `R_MAIN` 결과 id 가 든 결제 진입이 없으면 멈춘다」 는 더 쓰지 않는다. 대신 「진입을 누른 결과」 에서 결과 id 가 서버 액션에 닿지 않거나 구매 기록 `target_id` 가 그 결과 id 가 아니면 단언을 `skip`·`todo` 로 두지 않고 멈춘다(`needs_human`, ADR-0016 N절 상류 확인 요청 「AC-result-expectation-gap-006 관측」). PR 본문에 제출한 값과 저장된 구매 행을 적는다. 결제 진입 폼이나 `unlockReport` 를 고치지 않는다.
  - V2 red-first: 「진입을 누른 결과」 부분은 base 에서도 설 수 있지만 TC-006 의 `it` 은 `01.paid_slot` Key 단언(스텁 조립)에서 먼저 assertion 으로 실패해야 한다. `it` 하나 그대로라 TC 별 판정은 바뀌지 않는다.
  - V3: 「`paid-slot.unpurchased.ko.html` 머리 주석을 뺀 본문에 `R_MAIN` 결과 id 문자열이 1건 이상」 은 더 쓰지 않는다(머리 주석 sha 가 merge-base 와 같다는 확인은 그대로). `rg -n "process\.env\.(ENABLED_LOCALES|GLOBAL_LAUNCH)\s*="` 의 대상은 `test/acceptance integration_test/acceptance` 전체가 아니라 `test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 두 폴더다(Q-37). 대입이 남은 fortune-calendar 인수 시험 파일은 이 task 가 고치지 않는다.
  - TC-001·003·007·035 와 2절 마지막 항목(판매가 닫힌 `en` 산 결과 자리 단언)은 Q-34·35 판 그대로다.

### blocked 사유 (2026-11-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: 결제창 단계에서 구매 기록이 생기지 않아 TC-006 「진입을 누른 결과」 의 구매 기록 단언 셋을 세울 수 없어 단언을 어떻게 고칠지 사람 판단이 필요함 (draft PR https://github.com/sean5940/crossfate/pull/313, 커밋 cd53b4d) · 세션 aa097380-aa6d-43ac-a62f-1b8349198707 · 기록: ultra_run_one (2026-11-02)

### S4a 재계획 (2026-11-02, Q-result-expectation-gap-38 뒤)

- 위 둘째 `needs_human` 은 S3 재진입으로 풀렸다(`context/TASK-0a.md` 2.1 「기존 인수 시험 맞추기」 결제 진입 줄과 6절 `apps/web/test-support/paid-entry-flow.ts`, `context/TASK-0b.md` 2절 TC-006·원문 N절 16). Q-38 「결제창 요청만 확인」 [log:39]: TC-006 「진입을 누른 결과」 는 구매 기록을 보지 않고 결제창을 여는 요청 값(`FormState.checkout`)의 상품 id·대상 id 만 본다. 관측은 ADR-0016 6절 시험 도우미 `submitPaidCheckoutEntryForTest` 하나로 한다. 그 도우미 자리 `apps/web/test-support/` 는 이 task 의 쓰기 범위 밖이라 엔지니어 task TASK-18 이 짓고 deps 에 더했다. 재개 조건은 TASK-18 done 이다(todo 전이는 L0 몫). PR #313(draft)을 이 판으로 이어 쓴다.
- 앞 소절(Q-36·37 재계획)의 TC-006 「진입을 누른 결과」 줄은 더 쓰지 않고 이렇게 읽는다: 사지 않음 메모리 구매 저장소 위에서 `submitPaidCheckoutEntryForTest({ locale: 'ko', resultId: R_MAIN })` 를 부르고 반환이 `checkoutOpened` true, `productId` `'luck-deep'`, `targetId` `R_MAIN`, `error` null 이다. `resultId: R_SECOND` 로 부르면 `targetId` 가 `R_SECOND` 다. 구매 기록 수·상품·`target_id` 단언과 결제 화면(`CheckoutOpenStepBlock`) 렌더는 두지 않고 결제 확인을 흉내 내지 않는다. 시험 안에서 서버 액션·결제 어댑터를 따로 대체하거나 FormData 를 손으로 만들지 않는다(도우미가 그 일을 한다). 반환의 `targetId` 가 그 결과 id 가 아니거나 null 이면 단언을 `skip`·`todo` 로 두지 않고 멈춘다(ADR-0016 N절 상류 확인 요청 「AC-result-expectation-gap-006 관측」).
- 앞 소절의 3절 외부 자원 줄(「구매 기록 `target_id` 가 그 결과 id 가 아니면 멈춘다」)은 위 반환 `targetId` 조건으로 읽는다. 앞 소절의 V2 줄(TC-006 의 `it` 은 `01.paid_slot` Key 단언에서 먼저 assertion 으로 실패)은 그대로다. TASK-18 도우미는 TASK-5 전에도 green 이라 그 순서가 red-first 를 지킨다.
- TC-001·003·007·008·035 와 2절 마지막 항목, 앞 소절의 TC-008·V3 읽기는 그대로다.
