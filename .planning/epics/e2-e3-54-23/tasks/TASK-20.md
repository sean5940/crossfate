<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-10
last-reviewed: 2026-11-10
status: done
epic-key: e2-e3-54-23
task-id: TASK-20
deps: [TASK-0m, TASK-19]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-e2-e3-54-23-010, TC-e2-e3-54-23-017, TC-e2-e3-54-23-018, TC-e2-e3-54-23-019, TC-e2-e3-54-23-028, TC-e2-e3-54-23-029, TC-e2-e3-54-23-030]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-20.md
  - .planning/epics/e2-e3-54-23/context/TASK-19.md
  - .planning/epics/e2-e3-54-23/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-20-1643ddfe78ec
---

# TASK-20: 새 판 테스트 계획대로 진입 목적지·노출을 보는 TC 다섯을 판매 자리 기준으로 고쳐 쓰고 자동 TC 로 바뀐 TC-010·030 을 새로 써서 TASK-19 스텁 위에서 다섯은 assertion 으로 실패하고 두 baseline green 은 통과하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): Q-e2-e3-54-23-04·05·06·07 답을 받은 테스트 계획 새 판의 1절 공통 규칙(`BUY_BUTTON`, 「판매 자리와 판매 갈래」·`FOREIGN_SALE_COUNTRY`, 「결과 만들기와 문맥」, 「영어 문맥」, 「구매 상태」), 골든 `fixed-reference-tests.json`, 2절의 TC-e2-e3-54-23-010·017·018·019·028·029·030(원문 사본 `context/TASK-20.md`). TC-ID 와 덮는 AC 는 그대로다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-21·7 이 시기 특징 뒤 진입이 그 페이지가 실제로 그린 판매 자리와 같은 앵커로 가고 결제할 수 없는 결과에는 없다는 것을 red 에서 green 으로 가는 것으로 본다. 2026-09-06 고정에 기대던 기존 시험이 기준 시각 인자로 통과하는 것(TC-010)과 GA4 스크립트 불러오기 실패에도 결과 화면 요소가 동작하는 것(TC-030)을 자동 시험으로 지킨다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 테스트 이름 앞머리의 TC-ID 와 기존 파일 이름(`task6-`·`task7-`)은 그대로 둔다.
  - `integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts`: TC-017·019 를 새 원문대로 고쳐 쓴다. `luckDeepCheckoutTarget`·`luckDeepEntryShownFor` 를 부르던 단언은 지운다(새 원문은 두 함수를 부르지 않는다). 렌더는 ADR-0012 시험 진입점 `resultPageElement({ locale, country, salesOpen, id })`(`apps/web/components/global-launch/__tests__/sale-screens.tsx`, `salesOpen` 칸은 TASK-19)로 하고, 구매 상태는 그 진입점이 `store` 를 읽지 않으므로 지금 지원 모듈의 저장소 대체(`support/purchase-doubles.ts` 의 `seedPurchases` 꼴, open-to-unlock `store-holder`)로 넣는다. 결제 확인 대기(`unconfirmed`)·환불됨 기록이 지금 대체에 없으면 같은 지원 모듈 안에서 넓힌다(1절 「구매 상태」).
  - `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx`: TC-018·028·029 의 `followLuckDeepEntryForTest` 호출을 새 입력(`{ locale, resultId, country, salesOpen }`)과 새 관측 칸으로 고쳐 쓴다. 같은 파일의 다른 TC 는 바꾸지 않는다.
  - 1절 공통 규칙의 `BUY_BUTTON` 고르기(`[data-ux-key$=".buy_button"]` 가운데 화면 번호가 `offerScreenOf('luck-deep')` 인 요소)와 `FOREIGN_SALE_COUNTRY = 'US'`, 그 머리 단언(그 나라·`ko`·판매 열림·구매 없음 렌더의 `saleSpot` 이 `offer_buy_button` 이고 `BUY_BUTTON` 이 1개)을 지원 모듈의 도움 함수로 두고 그것을 쓰는 TC(017·018·019) 몸체 첫머리에서 부른다. 파일 머리·`beforeAll`·`describe` 머리에 두지 않는다. 같은 파일의 TC-028·029 와 task7 파일의 다른 TC 가 TASK-21 몫 값을 견주어 함께 red 가 되지 않게 하려는 것이다(`plan-qa-07`). 미국 접속이 그렇게 그려지지 않으면 상수만 그렇게 되는 나라로 바꾼다(테스트 계획 N절 2).
  - 골든 `test/acceptance/e2-e3-54-23/__golden__/fixed-reference-tests.json`(새 파일)과 TC-010(새 파일 `integration_test/acceptance/e2-e3-54-23/task4-fixed-reference-tests.test.ts`): 골든은 이 에픽 epic root 가 갈라진 main 커밋(다른 골든의 `source_commit` 과 같은 커밋)에서 원문 1절 「골든 파일」 대로 `constant`·`files` 를 뽑는다. 뽑는 코드는 `__golden__/extract/` 안에 두고 `extracted_by` 를 그 명령으로 적는다. 테스트는 lockfile 에 있는 vitest 실행 파일을 `node` 자식 프로세스로 띄워 `files` 를 하나씩 경로로 넘긴다(TASK-0d 의 `support/tz-runner.ts` 꼴을 따른다. 새 의존을 더하지 않는다). 시간 제한은 파일 안에서 정한다.
  - TC-030(새 파일 `test/acceptance/e2-e3-54-23/task7-ga4-script-failure.test.tsx`): GA4 대역을 놓지 않는 TC 라 GA4 대역 머리 단언을 두는 파일에 넣지 않는다. 감쌈은 epic-20261102 지원 모듈의 `renderWithConsent` 를 쓴다.
  - 공통 규칙·지원 모듈은 TASK-0d 의 `support/**` 를 쓰고 필요하면 같은 디렉터리 안에서 넓힌다.
  - 각 테스트는 실패를 assertion 으로만 낸다(스텁의 `0`·`null` 에서 예외가 아니라 `expect` 불일치).
- 명시적 제외 (non-goals): 위 일곱 밖 TC 의 단언, `apps/web/**`(시험 진입점·시험 도움 모듈 포함, TASK-19·21 몫), `packages/**`, 공유 설정 파일, 앞 에픽 인수 시험, Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것, 위 일곱 밖 이 에픽 TC 와 앞 에픽 인수 테스트의 지금 통과·실패 상태(TC-001~009·011~016·020·021·024·033·034·035·007·027·031·032 통과), TASK-0d `env:` 테스트.

## 3. 의존성

- 선행 task: TASK-0m, TASK-19(새 심볼 스텁과 시험 진입점 `salesOpen`)
- 외부 자원·결정: 스텁 위에서 assertion 이 아닌 실패(import·타입·예외)가 나오면 TASK-19 스텁 결함인지 먼저 본다. 스텁에서 통과해 버리는 고쳐 쓴 테스트(baseline green 둘 밖)가 나오거나 TC-010·030 이 지금 epic root 에서 실패하면 task 글로 풀지 않고 S3 테스트 계획을 고칠 상류 결함으로 PR 본문과 멈춘 이유에 적는다(`plan-qa-04`). TC-010 골든의 `files` 가운데 지금 작업 트리에 없는 파일이 있으면 같다.
- 알려진 상류 모순(INDEX N절 상류 확인 요청 7): TC-017 원문은 (결과, 로캘, 나라)·두 문맥의 렌더마다 진입이 정확히 1개라고 하지만, rB(P2, 성별 없음)를 다른 브라우저가 국내 판매(`KR`)로 열면 결과 페이지가 결제 구획도 성별 고르기도 유료 안내 자리 구매 버튼도 그리지 않아(`genderPickView` 가 `none`, 국내 판매라 `showOffer` 거짓) ADR-0027 2.3 대로 진입이 0개여야 한다. 이 task 는 TC-017 을 원문 그대로 쓰고(task 글로 단언을 풀지 않는다) 그 렌더를 별도 `it` 로 나눠 다른 렌더의 단언과 섞이지 않게 한다. PR 본문에 이 렌더가 TASK-21 뒤에도 실패할 것임을 적는다.

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 결과에서 이름이 `TC-e2-e3-54-23-017`·`018`·`019`·`028`·`029` 로 시작하는 테스트가 각각 하나 이상 있고 모두 실패하며 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. `TypeError`·`ENOENT`·import 실패·제한 시간 초과로 끝난 테스트가 0개다. TC 별 테스트 수와 첫 실패 메시지 표가 PR 본문에 있다.
- [ ] V2 [integration·widget]: 같은 실행에서 `baseline: green` TC-e2-e3-54-23-010·030 의 테스트가 각각 하나 이상 있고 모두 통과한다. TC-010 테스트 출력에 자식 vitest 가 돈 파일 수와 통과 시험 수가 있고, TC-030 테스트가 `googletagmanager.com/gtag/js` `script` 요소 1개를 먼저 단언한다.
- [ ] V3 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 를 base(epic root)와 이 PR 에서 돌린 테스트별 통과·실패 표가 PR 본문에 있고, V1·V2 의 일곱 TC 테스트 밖의 모든 테스트가 base 와 같은 결과다.
- [ ] V4 [golden]: 골든 `fixed-reference-tests.json` 의 `source_commit` 이 `test/acceptance/e2-e3-54-23/__golden__/axes-keys.json` 의 `source_commit` 과 같고 `constant` 가 빈 글이 아니며 `files` 가 비어 있지 않다. 같은 커밋에서 뽑는 명령을 두 번 돌린 두 출력이 바이트 단위로 같다(`plan-qa-09`, 두 출력의 sha256 을 PR 본문에 적는다).
- [ ] V5 [static]: `corepack pnpm test --exclude '**/acceptance/**'` 와 `corepack pnpm typecheck` 가 종료 코드 0 이다. `FOREIGN_SALE_COUNTRY` 머리 단언 도움 함수를 부르는 곳이 017·018·019 테스트 몸체 첫머리뿐이다(`rg -n "<도움 함수 이름>" test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 출력). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-20.md` 밖의 경로를 내지 않는다.

## N. Notes

- 2026-11-10 S4a 재계획에서 새로 두었다(INDEX N절). TC-017·018·019·028·029 는 TASK-0b 가 앞 판으로 썼고 TASK-0b 는 done 이라 다시 열지 않는다. 이 task 가 새 원문으로 고쳐 쓴다(TASK-10·15 와 같은 꼴). TC-010·030 은 앞 판에서 device_manual 이라 아무 task 도 쓰지 않았고 새 판에서 자동 TC 가 되어 이 task 가 처음 쓴다.
- 고쳐 쓴 TC 를 `tested-by` 로 가진 끝나지 않은 엔지니어 task(TASK-21 의 017·019, TASK-7 의 018·028·029·030)는 모두 이 task 뒤에 온다. TC-010 을 가진 TASK-4 는 done 이다.
- TC-028 은 결제 흐름 진입점에서도 `checkout_view` 가 나서 진입 구현과 상관없이 다섯 이벤트가 모이지만 `result_view`·`result_section_view`·`trait_feedback` 이 TASK-7 전에는 없어 스텁 위에서 assertion 으로 실패한다.
- 남은 위험: TC-010 의 자식 vitest 가 이 에픽 인수 루트 밖 시험 파일을 돌므로 실행 시간이 길다. 기준을 늘리지 않고 파일 안 시간 제한으로 둔다. 실행기 속도로 흔들리면 S5 가 flaky 로 판정한다.
