<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-10
last-reviewed: 2026-11-10
status: done
epic-key: e2-e3-54-23
task-id: TASK-23
deps: [TASK-0m, TASK-22]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-e2-e3-54-23-017, TC-e2-e3-54-23-019, TC-e2-e3-54-23-028, TC-e2-e3-54-23-029]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-23.md
  - .planning/epics/e2-e3-54-23/context/TASK-22.md
  - .planning/epics/e2-e3-54-23/context/TASK-20.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-23-2c23d8cb2cbe
---

# TASK-23: 새 판 테스트 계획(Q-e2-e3-54-23-08·09 답)대로 TC-017 을 판매 자리 없는 렌더의 진입 0개와 접속 판매가 금액 기준으로 고쳐 쓰고 TC-019·028·029 의 진입 틀 머리 글·문맥 줄을 맞춰 TASK-22 스텁 위에서 넷 모두 assertion 으로 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): Q-e2-e3-54-23-08(판매 자리를 그리지 않은 렌더는 진입 0개)·09(ko 진입 글의 금액은 그 접속의 판매가) 답을 받은 테스트 계획 새 판의 1절 공통 규칙(「판매 자리가 없는 렌더」, 「진입 글의 금액」, 「문구」 의 틀·진입 틀 머리 글)과 2절 TC-e2-e3-54-23-017·019·028·029(원문 사본 `context/TASK-23.md`). TC-ID 와 덮는 AC 는 그대로다. 바뀌지 않은 공통 규칙(`BUY_BUTTON`, 「판매 자리와 판매 갈래」, 「결과 만들기와 문맥」, 「영어 문맥」, 「구매 상태」)은 `context/TASK-20.md` 2절이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-24 가 판매 자리 없는 렌더에 진입이 없고 진입 글의 금액이 같은 접속의 결제 화면 금액과 같다는 것을 red 에서 green 으로 가는 것으로 본다. 국내 밖에서 한국어로 보는 결과의 진입이 국내 가격을 적으면 시험이 잡는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 테스트 이름 앞머리의 TC-ID 와 기존 파일 이름(`task6-`·`task7-`)은 그대로 둔다.
  - `integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts`: TC-017 을 새 원문대로 고쳐 쓴다. 조합은 (결과 rA·rB, 로캘 `ko`·`en`, 나라 `KR`·`FOREIGN_SALE_COUNTRY`, 문맥 둘) 열여섯이고 조합마다 그 문맥의 `request-cookie` 모듈 대체를 놓은 채 `resultPageElement` 렌더와 `followLuckDeepEntryForTest` 를 함께 부른다(지원 모듈 `support/render-in-context.ts` 의 `followInContext`·같은 문맥 렌더 도움 함수). 진입 수 기준은 「`obs.saleSpot` 이 null 이면 0, 아니면 1」 이다. 지금 판의 `luckDeepEntryLabel(locale, products(locale)["luck-deep"].priceLabel)`(언어 판 가격) 기대는 지우고 `luckDeepEntryLabel(locale, obs.salePriceLabel)` 과 `obs.entryPriceLabel === obs.salePriceLabel` 로 견준다. 금액 숫자(1,000원·2,900원)는 화면 기대값으로 박지 않는다. 틀 채우기 머리 단언에만 채울 글의 예로 쓴다.
  - 같은 파일의 TC-019: 「진입 문구가 HTML 에 0번」 을 금액이 든 글 대신 그 로캘의 진입 틀 머리 글(ko `10년 단위 인생 흐름 상세 보기`, en 은 틀 전체)로 보게 고치고, `followLuckDeepEntryForTest` 를 부르는 입력은 렌더와 같은 문맥마다 부른다. 나머지 관측은 원문과 견줘 다른 곳만 고친다.
  - `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx`: TC-028·029 의 `followLuckDeepEntryForTest({ locale: 'ko', resultId: rid, country: 'KR' … })` 호출을 결과를 만든 브라우저 문맥을 놓은 채 부르게 고친다(지금은 문맥을 정하지 않고 바로 부른다. 307·392행). 관측 결과는 바꾸지 않는다. 같은 파일의 TC-018 과 다른 TC 는 바꾸지 않는다.
  - 지원 모듈(`integration_test/acceptance/e2-e3-54-23/support/**`): `copy.ts` 의 ko 진입 문구 상수(`10년 단위 인생 흐름 상세 보기 (1,000원)`)는 화면 명세 3절 예시 줄로 남기고 틀(`{price}` 자리)과 진입 틀 머리 글 상수를 더한다. 「진입 글의 금액」 머리 단언(성별 있는 P1 의 `KR`·`FOREIGN_SALE_COUNTRY` ko·판매 열림·구매 없음 렌더의 `salePriceLabel` 이 둘 다 null 이 아니고 서로 다름)과 틀 채우기 머리 단언(원문 TC-017 전제의 네 줄)을 도움 함수로 둔다.
  - 머리 단언 자리와 테스트 묶기(`plan-qa-07`, red-first): 위 두 머리 단언 도움 함수는 파일 머리·`beforeAll`·`describe` 머리에 두지 않고 이름이 `TC-e2-e3-54-23-017` 로 시작하는 모든 `it` 의 몸체 첫머리에서 부른다. 같은 파일의 TC-019 가 금액 머리 단언 때문에 함께 red 가 되지 않게 하고, 스텁(관측이 모두 `0`·`null`)에서 그대로 통과해 버리는 단언(판매 자리 없는 렌더의 `saleSpot` null·진입 0개, 「`saleSpot` 이 null 이면 진입 0」)만 담은 `it` 이 생기지 않게 하려는 것이다. TC-019 도 스텁에서 통과하는 단언(진입이 없어야 하는 렌더)만 따로 담은 `it` 을 새로 만들지 않는다(지금 묶음 그대로 둔다).
  - `FOREIGN_SALE_COUNTRY` 의 ko 판매가가 국내와 같아 금액 머리 단언이 설 수 없으면 판매가가 다른 나라로 상수만 바꾼다(테스트 계획 N절 2). S4a 가 본 Source 는 해외 원화 판매가를 국내 가격표와 따로 둔다(`sale-offer.ts:190` `withOfferProduct`).
  - 각 테스트는 실패를 assertion 으로만 낸다(스텁의 `0`·`null`·빈 글에서 예외가 아니라 `expect` 불일치).
- 명시적 제외 (non-goals): 위 넷 밖 TC 의 단언(TC-018 포함. 새 판에서 글자가 그대로다), `apps/web/**`(TASK-22·24 몫), `packages/**`, 공유 설정 파일, 앞 에픽 인수 시험, 골든 파일, Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것, 위 넷 밖 이 에픽 TC 와 앞 에픽 인수 테스트의 지금 통과·실패 상태(`baseline: green` TC-007·010·027·030·031·032 통과 포함), TASK-0d `env:` 테스트, TC-018 이 쓰는 `assertForeignSaleHead`.

## 3. 의존성

- 선행 task: TASK-0m, TASK-22(관측 칸 `entryPriceLabel`·`salePriceLabel` 과 `luckDeepEntryPriceLabel` 스텁)
- 외부 자원·결정: 스텁 위에서 assertion 이 아닌 실패(import·타입·예외)가 나오면 TASK-22 스텁 결함인지 먼저 본다. 고쳐 쓴 테스트가 스텁에서 통과해 버리면 task 글로 풀지 않고 묶기 규칙(2절)을 다시 보고, 그래도 통과하면 S3 테스트 계획을 고칠 상류 결함으로 PR 본문과 멈춘 이유에 적는다(`plan-qa-04`). 원문이 요구하는 렌더(rB·`ko`·`KR`·다른 브라우저의 `saleSpot` null, rA 의 `ko` 네 조합 판매 자리 있음, `en`·rB 에 진입 있는 조합 하나 이상)가 Source 의 판매 자리 갈래로 만들어지지 않는지는 구현 전이라 이 task 에서 확인할 수 없다. TASK-24 뒤에 어긋나면 시험 수정 경로가 픽스처를 바꾼다(테스트 계획 N절 2 「판매 자리 갈래의 픽스처」).

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 결과에서 이름이 `TC-e2-e3-54-23-017`·`019`·`028`·`029` 로 시작하는 테스트가 각각 하나 이상 있고 모두 실패하며 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. `TypeError`·`ENOENT`·import 실패·제한 시간 초과로 끝난 테스트가 0개다. TC 별 테스트 수와 첫 실패 메시지 표가 PR 본문에 있다.
- [ ] V2 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 를 base(epic root)와 이 PR 에서 돌린 테스트별 통과·실패 표가 PR 본문에 있고, V1 의 네 TC 테스트 밖의 모든 테스트가 base 와 같은 결과다(TC-018 은 base 와 같이 실패, `baseline: green` 여섯은 통과).
- [ ] V3 [static]: `rg -n "priceLabel" integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts` 출력에 `products(` 로 언어 판 가격을 읽어 진입 글 기대값을 만드는 줄이 0줄이고 `salePriceLabel`·`entryPriceLabel` 줄이 각각 하나 이상이다. `rg -n "2,900원|1,000원" test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 출력이 틀 채우기 머리 단언과 화면 명세 예시 줄 상수(`support/copy.ts`) 밖에서 0줄이다(PR 본문에 두 출력).
- [ ] V4 [static]: 두 머리 단언 도움 함수를 부르는 곳이 TC-017 테스트 몸체 첫머리뿐이다(`rg -n "<도움 함수 이름>" test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 출력을 PR 본문에 옮긴다). TC-028·029 의 `followLuckDeepEntryForTest` 호출 바로 앞에 결과를 만든 브라우저 문맥을 놓는 줄이 있다(그 줄을 PR 본문에 옮긴다).
- [ ] V5 [static]: `corepack pnpm test --exclude '**/acceptance/**'` 와 `corepack pnpm typecheck` 가 종료 코드 0 이다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-23.md` 밖의 경로를 내지 않는다.

## N. Notes

- 2026-11-10 S4a 다섯 번째 재계획에서 새로 두었다(INDEX N절). TC-017·019·028·029 는 TASK-20 이 앞 판으로 고쳐 썼고 TASK-20 은 done 이라 다시 열지 않는다. 이 task 가 새 원문으로 고쳐 쓴다(TASK-10·15·20 과 같은 꼴).
- 고쳐 쓴 TC 를 `tested-by` 로 가진 끝나지 않은 엔지니어 task(TASK-24 의 017·019, TASK-7 의 028·029)는 모두 이 task 뒤에 온다.
- TC-028·029 는 문맥 줄만 바뀐다. 028 은 `result_view`·`result_section_view`·`trait_feedback` 이, 029 는 진입(`obs.entryCount` 1)이 스텁 위에 없어 이 task 뒤에도 assertion 으로 실패한다(TASK-24·7 이 green 으로 만든다).
- 남은 위험: 열여섯 조합을 렌더와 따라가기로 두 번씩 그려 실행 시간이 늘어난다. 기준을 늘리지 않고 파일 안 시간 제한으로 둔다(테스트 계획 4절).

### blocked 사유 (2026-11-11)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #441 · head 319da87 · tests: {"counts": {"TC-e2-e3-54-23-017": 1, "TC-e2-e3-54-23-019": 1, "TC-e2-e3-54-23-028": 1, "TC-e2-e3-54-23-029": 1}, "exclude_green": false, "exclude_run": 3636, "load_errors": [], "mode": "red_first", "retained_basis": {"base_green": [], "base_green_tests": {}, "candidates": 4, "red_retry": {"green": [], "load_errors": [], "ref": "862f065b37c469ebd490f8b819d61cd47c6eeb67", "source": "pr_base_fallback… · 검증: sdlc_task_verify (2026-11-11)

### blocked 사유 (2026-11-11)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #441 · head 319da87 · tests: {"counts": {"TC-e2-e3-54-23-017": 1, "TC-e2-e3-54-23-019": 1, "TC-e2-e3-54-23-028": 1, "TC-e2-e3-54-23-029": 1}, "exclude_green": false, "exclude_run": 3636, "load_errors": [], "mode": "red_first", "retained_basis": {"base_green": [], "base_green_tests": {}, "candidates": 4, "load_errors": ["loading /private/var/folders/9v/3691nrwx3czgm4m5zvf61r7h0000gn/T/sdlc-s5-yq5_1syy/wt/integration_test/accep… · 검증: sdlc_task_verify (2026-11-11)

### blocked 사유 (2026-11-11)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: 인수 시험 밖 실행이 `apps/web/components/global-launch/__tests__/payment-window.test.ts` 67행의 20ms 고정 대기 때문에 부하에서 간헐 실패한다(같은 head 두 번 중 한 번 red, 단독 실행은 green). 이 파일은 QA 쓰기 범위 밖이라 고치지 못했고 PR #441 은 그대로다 · 세션 da402c51-aa6c-4d0b-a076-aacc7fd26bb0 · 기록: ultra_run_one (2026-11-11)

### blocked 사유 (2026-11-12)

멈춘 이유: PR head 가 worktree HEAD 와 다르다(push 안 한 커밋이 있거나 PR 이 다른 커밋을 가리킨다) (`head_mismatch`)
재개 조건: PR head 와 worktree HEAD 를 맞춘 뒤 todo 로 되돌린다
근거: PR #441 (https://github.com/sean5940/crossfate/pull/441) · PR head 2c23d8c · worktree HEAD 319da87 · 검증: ultra_verify (2026-11-12)

### blocked 사유 (2026-11-12)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #441 · head 2c23d8c · tests: {"counts": {"TC-e2-e3-54-23-017": 1, "TC-e2-e3-54-23-019": 1, "TC-e2-e3-54-23-028": 1, "TC-e2-e3-54-23-029": 1}, "exclude_green": false, "exclude_run": 3636, "load_errors": [], "mode": "red_first", "retained_basis": {"base_green": [], "base_green_tests": {}, "candidates": 4, "red_retry": {"green": [], "load_errors": [], "ref": "5e741b124e92b10045b2f9b7994d394fbfa23765", "source": "pr_base_fallback… · 검증: sdlc_task_verify (2026-11-12)

### blocked 사유 (2026-11-12)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #441 · head 2c23d8c · tests: {"counts": {"TC-e2-e3-54-23-017": 1, "TC-e2-e3-54-23-019": 1, "TC-e2-e3-54-23-028": 1, "TC-e2-e3-54-23-029": 1}, "exclude_green": false, "exclude_run": 3636, "load_errors": [], "mode": "red_first", "retained_basis": {"base_green": [], "base_green_tests": {}, "candidates": 4, "red_retry": {"green": [], "load_errors": [], "ref": "5e741b124e92b10045b2f9b7994d394fbfa23765", "source": "pr_base_fallback… · 검증: sdlc_task_verify (2026-11-12)
