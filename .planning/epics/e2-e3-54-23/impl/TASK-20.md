<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-10
last-reviewed: 2026-11-10
status: draft
epic-key: e2-e3-54-23
task-id: TASK-20
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-20.md
  - .planning/epics/e2-e3-54-23/context/TASK-20.md
  - .planning/epics/e2-e3-54-23/context/TASK-7.md
  - .planning/epics/e2-e3-54-23/context/TASK-19.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-20 새 판 테스트 계획대로 진입 목적지·노출을 보는 TC 다섯을 판매 자리 기준으로 고쳐 쓰고 자동 TC 로 바뀐 TC-010·030 을 새로 써서 TASK-19 스텁 위에서 다섯은 assertion 으로 실패하고 두 baseline green 은 통과하는지 확인한다

## 판정 요약

Gate 1 판정은 막힘 없음이다. 영향 모듈이 파일 경로로 정해져 있고 V1~V5 는 시험 이름·명령·출력으로 단언할 수 있다. 이 task 는 시험 코드만 쓰고 `apps/web/**` 는 읽기만 한다.

- 만드는 것
  - 골든 `fixed-reference-tests.json` 과 뽑는 코드 `extract-fixed-reference.ts`. 기준 커밋(`7734b7f6`)의 git 객체에서 상수 이름과 시험 파일 목록을 뽑는다.
  - TC-010(`task4-fixed-reference-tests.test.ts`)과 TC-030(`task7-ga4-script-failure.test.tsx`). 스텁 위에서 처음부터 통과해야 하는 baseline green 둘이다.
  - TC-017·019(`task6-luck-deep-entry.test.ts`)와 TC-018·028·029(`task7-result-flow.test.tsx`)를 판매 자리 기준 새 원문으로 고쳐 쓴다. 지원 모듈에 `sale-spot.ts`(BUY_BUTTON 고르기·`FOREIGN_SALE_COUNTRY`·머리 단언)를 새로 두고 `render-in-context.ts`·`purchase-doubles.ts`·`task7-support.ts` 를 넓힌다.
- 지금 판정할 것
  - `FOREIGN_SALE_COUNTRY = 'US'` 를 그대로 쓴다. 시험 진입점 `resultPageElement({ locale: 'ko', country: 'US', salesOpen: true, id })` 는 `saleContextFor` 에 `globalLaunch: true` 와 `overseasSales: true` 를 기본으로 끼운다. `classifyAccess('US')` 는 `overseas` 이고 `resolveSaleOffer` 가 `sell`(KG이니시스 원화 2,900원)을 낸다. 국내 가격표와 값이 달라 `isOffListPrice` 가 참이므로 결과 페이지의 `showOffer` 가 참이 되어 `OfferArea` 의 `buy_button` 을 그린다고 시그니처 수준에서 판단했다. 구현 본문을 오라클로 삼지 않으려고 이 판단은 가정으로만 두고 `assertForeignSaleHead` 가 실제 렌더로 닫는다(BUY_BUTTON 1개). 어긋나면 상수만 `'US'` 에서 바꾼다(테스트 계획 N절 2).
  - TC-017 상류 모순(TASK-20 3절)은 원문 그대로 쓰고 별도 `it` 로 가른다. 아래 미결 사안 표 1행이다.
  - 구매 상태 (다) 결제 확인 대기는 `eximbayPendingRecord` 를 메모리 저장소에 넣고 PAID 결제가 없는 조회 대역(`createFakePaymentLookup([])`)으로 `settleEximbayPayment` 를 한 번 돌려 `not_paid` 로 끝낸 저장소를 쓴다. 결제 대행은 부르지 않는다.
  - 골든 `constant` 는 `COMPUTE_ALL_REFERENCE_NOW_ISO` 이고 `source_commit` 은 기존 골든과 같은 `7734b7f6a19685e34d3bdad4f0d56bcdd0e89255` 다(근거는 1절 A3·A4).
  - 새 원문과 다르게 가는 곳은 없다. 다만 TC-010 원문의 「파일을 하나씩 경로로 넘긴다」와 「한 자식 프로세스로 돈다」를 한 프로세스에 경로 인자를 파일마다 하나씩 두는 것으로 합쳐 읽었다(A5).
- 남은 위험
  - 스텁 위에서 task7 쪽 세 TC(018·028·029)는 기존 머리 단언(`assertProbeAlive` 는 TASK-7 몫)에서 먼저 실패해 본문 assertion 의 모양을 못 본다. 본문은 머리를 임시로 걷고 돌려 TypeError 0건을 확인한다(5절).
  - TC-010 자식 vitest 가 16개 시험 파일을 돌아 실행이 길다. 기준 커밋의 시험 파일이 이 베이스에서 한 건이라도 실패하면 TC-010 이 red 가 되고 그것은 상류 결함이다(5절).
  - TC-017 별도 `it`(rB·국내·다른 브라우저)은 TASK-21 뒤에도 실패한다. PR 본문에 적는다.
  - `verify_gate_mapping.py e2-e3-54-23 TASK-20` 이 `GATE_MAPPING=skipped` 를 냈다. task 「4. 검증 기준」의 V 줄(`- [ ] V1 [integration·widget]: ...`)을 스크립트가 못 읽는 형식이라서다. 판정을 안 한 것이므로 통과로 세지 않고 4절을 손으로 확인했다. V1~V5 가 모두 행에 있고 게이트 칸 값은 `integration`·`widget`·`static` 뿐이다. task 가 V3·V4 에 붙인 `golden` 은 게이트 다섯 값이 아니라서 쓰지 않았다. V4 는 `static`(뽑기 두 번 비교)과 `integration`(TC-010 머리 단언)으로 받았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-017 원문은 (결과·로캘·나라)·두 문맥의 모든 렌더에 진입이 정확히 1개라고 하지만 성별 없는 결과 rB(P2)를 다른 브라우저가 국내 판매(`KR`)로 열면 결제 구획도 성별 고르기도 구매 버튼도 없어 ADR-0027 2.3 대로 진입이 0개여야 한다 | S3 테스트 계획(TC-017 새 판)과 에픽 INDEX N절 상류 확인 요청 7 | 원문의 해당 렌더 기대를 「진입 0개」로 고치거나 rB 문맥을 바꾼다. 그 전까지 이 task 는 원문대로 별도 `it` 를 쓰고 TASK-21 뒤에도 그 `it` 만 실패한다고 PR 본문에 적는다 |

## 1. 가정·전제

- A1: 결과 페이지는 시험 진입점 `resultPageElement({ locale, country, salesOpen, store, id })`(`apps/web/components/global-launch/__tests__/sale-screens.tsx`, ADR-0012)로만 그린다. 옛 `@/components/result-layout/result-page-element` 의 `resultPageElement(locale, id)` 는 나라·판매 열림 입력이 없어 후보에서 뺀다(후보 단일성 근거). task7 TC-029 가 서버 렌더 텍스트를 읽는 줄은 원문이 옛 형태 그대로라 바꾸지 않는다.
- A2: 시험 진입점은 `store` 를 읽지 않는다(`void input.store`). 구매 기록은 지금 지원 모듈의 저장소 대체(`seedPurchases` 꼴과 open-to-unlock `store-holder` 의 `useStore`)로 넣는다. `store` 인자에는 같은 저장소를 넘겨 원문 호출 꼴만 맞춘다. 결과를 만든 브라우저와 다른 브라우저는 지금 `useCreator`·`useOtherBrowser(resultId, 'none')` 가 정한다.
- A3: 골든 `source_commit` 은 `7734b7f6a19685e34d3bdad4f0d56bcdd0e89255` 다. `axes-keys.json` 머리와 `extract/inputs.ts` 의 `SOURCE_COMMIT` 과 `headers.ts` 의 `GOLDEN_SOURCE_COMMIT` 이 같은 값이다. 이 worktree 에서 `git merge-base origin/main origin/epic/e2-e3-54-23` 을 부르면 에픽 머리(`78c59c10`)가 나와 「갈라진 커밋」을 새로 구할 수 없다. 새 값을 만들면 V4(다른 골든과 같은 커밋)가 깨지므로 기존 골든 값을 따른다.
- A4: 골든 `constant` 는 기준 커밋 `packages/engines/src/index.ts` 에서 `export const <이름> = "2026-09-06T00:00:00.000Z"` 로 선언된 이름이다. 뽑는 코드가 값으로 찾아 이름을 읽는다(손으로 적지 않는다). TASK-0a 대응표 254행이 `COMPUTE_ALL_REFERENCE_NOW_ISO` 라고 적었다. 지금 베이스의 `packages/engines/src/index.ts` 에는 그 이름이 없고 `packages/engines/src/__tests__` 에도 쓰는 곳이 없다(TASK-4 가 지웠다).
- A5: TC-010 자식 vitest 는 TASK-0d `support/tz-runner.ts` 꼴을 따른다. `process.execPath` 와 `vitest/package.json` 에서 푼 `vitest.mjs` 를 쓰고 `spawnSync` 로 띄우며 `VITEST*` 환경값을 지운다. `--config` 는 주지 않는다. 인자는 `run --root <저장소 루트> --reporter=json --outputFile=<임시 경로>` 와 `files` 의 경로를 파일마다 하나씩 positional 로 넘긴 것이다. 자식 환경에서 `TZ` 를 지운다(「`TZ` 를 주지 않는다」). 새 의존이 없다. 시간 제한은 시험 파일 머리 `vi.setConfig` 와 `spawnSync` 의 `timeout` 이 같은 값(600초)으로 정한다.
- A6: TC-030 의 「GA4 스크립트 요소 1개를 먼저 단언」은 `renderWithConsent` 로 그린 직후 `epic-20261102/support/ga4-count.ts` 의 `countGa4Scripts()`(TC-031 이 쓰는 판정이고 `src` 가 `https://www.googletagmanager.com/gtag/js` 로 시작하는 `script` 수)가 1 인지를 시험 본문의 첫 `expect` 로 두는 것이다. 그 뒤에 `fireEvent.error(script)` 로 불러오기 실패를 보낸다. GA4 대역은 놓지 않는다(`installGa4Probe` 와 `assertProbeAlive` 를 부르지 않는다).
- A7: `sale-screens` 의 `applySaleInput` 이 `GLOBAL_LAUNCH=on` 을 `vi.stubEnv` 로 건다. task6 파일의 `afterEach` 에 `vi.unstubAllEnvs()` 를 더한다(task7 파일은 이미 있다). `resetResultWorld` 는 다른 시험도 부르므로 바꾸지 않는다.
- A8: `sale-screens` 는 모듈 안 `vi.mock('@/server/global-launch/access-country-source')` 로 접속 나라 읽기를 대체한다. 결과 페이지 모듈이 먼저 올라와 있으면 그 대체가 먹지 않는다. 그래서 새 도움 함수는 렌더 전에 `await import('@/components/global-launch/__tests__/sale-screens')` 를 부르고 TC 쪽은 페이지 모듈을 먼저 끌어오지 않는다. 진입점을 거치지 않으면 `getSaleContext` 가 던진다(조용히 틀린 나라로 돌지 않는다).
- A9: `FOREIGN_SALE_COUNTRY` 머리 단언 도움 함수 이름은 `assertForeignSaleHead(resultId)` 다. 구매 없음 저장소를 걸고 `ko`·`US`·판매 열림·다른 브라우저로 렌더해 BUY_BUTTON 이 1개인지 단언한 뒤 같은 입력의 `followLuckDeepEntryForTest` 의 `saleSpot` 이 `offer_buy_button` 인지 단언한다. 스텁에서는 앞 단언이 통과하고 뒤 단언이 `null` 이라 assertion 으로 실패한다.
- A10: 스텁이 내는 `null`·`0`·`false` 는 모두 값 비교로 읽는다. 관측 칸을 읽을 때 `?.` 와 `?? null` 을 쓴다. `href` 가 `#` 로 시작할 때만 `document.getElementById` 로 앵커를 찾는다(`querySelector('#'+값)` 은 id 특수문자에 약하다). `new URL(null)` 같은 호출을 두지 않는다. 본문은 `problems` 배열에 모아 마지막에 `expect(problems).toEqual([])` 로 끝내는 기존 꼴을 따른다.
- A11: TC-018 의 「진입을 따라가지 않은 렌더」는 jsdom 에서 `mountElement`(`test/acceptance/global-launch/support/b13-15-flow.ts` 가 RTL `render` 를 부른다)로 그린 뒤 `flush` 한다. 루트 레이아웃 `<html>` 을 `div` 안에 그리는 경고(`console.error`)는 이 TC 가 세지 않는다. 그 렌더가 React 에서 막히면 `renderStreamDocument` 로 바꾸고 `checkout_view` 수 한 줄은 「측정 못 함」으로 남긴다(원문이 이 수를 기준이 아니라고 했다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/e2-e3-54-23/__golden__/extract/extract-fixed-reference.ts` | 신규 | 기준 커밋 git 객체에서 `constant` 와 `files` 를 뽑는 코드. `inputs.ts` 의 `SOURCE_COMMIT`·`extractedBy`·`writeGolden` 을 쓴다. 이름에 `.test.` 가 없어 CIC-0002 가 집지 않고 `extract-vitest.config.ts` 의 `extract-*.ts` 로만 돈다 | read |
| `test/acceptance/e2-e3-54-23/__golden__/fixed-reference-tests.json` | 신규 | 골든. 머리 `source_commit`·`extracted_by` 와 본문 `constant`·`files` | read |
| `integration_test/acceptance/e2-e3-54-23/support/child-vitest.ts` | 신규 | 자식 vitest 실행기(`tz-runner.ts` 꼴). 파일 경로 목록을 받아 JSON 리포트를 돌려준다 | read |
| `integration_test/acceptance/e2-e3-54-23/task4-fixed-reference-tests.test.ts` | 신규 | TC-010 | read |
| `test/acceptance/e2-e3-54-23/task7-ga4-script-failure.test.tsx` | 신규 | TC-030. GA4 대역 머리 단언이 있는 파일과 섞이지 않게 새 파일에 둔다 | read |
| `test/acceptance/e2-e3-54-23/support/task7-support.ts` | 수정 | `keyed` 와 `pressAndSettle` 내보내기를 더한다(TC-030 이 쓴다). `task7-result-flow` 의 같은 이름 지역 함수는 손대지 않는다 | read |
| `integration_test/acceptance/e2-e3-54-23/support/sale-spot.ts` | 신규 | `FOREIGN_SALE_COUNTRY`·BUY_BUTTON 고르기 `buyButtonsOf`·머리 단언 `assertForeignSaleHead` | read |
| `integration_test/acceptance/e2-e3-54-23/support/render-in-context.ts` | 수정 | 판매 입력을 받는 `readSaleInContext` 와 `followInContext` 를 더한다. 기존 `readInContext` 는 그대로 둔다 | read |
| `integration_test/acceptance/e2-e3-54-23/support/purchase-doubles.ts` | 수정 | `seedPurchaseState`(결제 확인 대기와 환불됨을 포함한 구매 상태 여섯)를 더한다. 기존 `seedPurchases` 와 `PurchaseKind` 는 그대로 둔다 | read |
| `integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts` | 수정 | TC-017(둘로 나눔)과 TC-019 를 새 원문으로 고쳐 쓴다. `luckDeepCheckoutTarget`·`luckDeepEntryShownFor` 단언을 지운다 | read |
| `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx` | 수정 | TC-018·028·029 의 `followLuckDeepEntryForTest` 호출과 단언을 새 입력·새 관측 칸으로 고쳐 쓴다 | read |
| `.planning/epics/e2-e3-54-23/impl/TASK-20.md` | 신규 | 이 문서(허용 경로) | read |

읽기만 하는 파일(편집 안 함)은 다음과 같다.

- `apps/web/components/global-launch/__tests__/sale-screens.tsx`(시험 진입점)
- `apps/web/test-support/luck-deep-entry-flow.ts`(스텁 시그니처)
- `apps/web/components/global-launch/ux-key.ts`(`offerScreenOf`)
- `apps/web/server/purchases/__tests__/eximbay-fixtures.ts`(`eximbayPendingRecord`·`createFakePaymentLookup`)
- `apps/web/server/payment/settle-eximbay.ts`(`settleEximbayPayment` 시그니처)
- `apps/web/server/global-launch/sale-offer.ts`(`saleContextFor`·`resolveSaleOffer` 시그니처. qmd 로 좌표를 좁혔다)
- `test/acceptance/epic-20261102/support/consent-render.ts`(`renderWithConsent`)
- `integration_test/acceptance/epic-20261102/support/ga4-count.ts`
- `integration_test/acceptance/open-to-unlock/support/store-holder.ts`·`purchase-rows.ts`
- `integration_test/acceptance/e2-e3-54-23/support/headers.ts`·`fixtures.ts`·`keys.ts`·`module-holders.ts`·`result-world.ts`·`tz-runner.ts`
- `test/acceptance/e2-e3-54-23/__golden__/axes-keys.json`·`extract/inputs.ts`·`extract/extract-vitest.config.ts`

**손대지 말 것**
- `apps/web/**`(시험 진입점과 `test-support` 포함. TASK-19·21 몫)·`packages/**`·공유 설정 파일·앞 에픽 인수 시험·Product 저장소
- 일곱 TC 밖 이 에픽 TC 의 단언과 파일(`task7-events.test.tsx`·`task7-baseline-green.test.tsx`·`task5-*`·`env.test.ts` 등)
- `seedPurchases` 의 시그니처와 `PurchaseKind`(`env.test.ts` 네 곳과 task6·task7 두 파일이 부른다)
- `useSaleOpen`·`useReferenceNow` 정의
- 기존 골든 다섯 파일

## 3. Commit 로드맵

각 batch 는 한 책임이고 시험 파일을 새로 쓰거나 고친다. 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 래퍼로 돌리고 batch 중간에는 `--only <시험 파일>` 을 붙인다. 인수 시험 경로는 게이트 밖(CIC-0001 이 돌리지 않는다)이다. 그래서 시험 결과는 `corepack pnpm test <경로들> --reporter=json --outputFile=/tmp/<이름>.json` 으로 직접 돌려 JSON 으로 본다. 명령 앞에 환경값 접두를 붙이지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 골든 `fixed-reference-tests.json` 과 뽑는 코드 | `__golden__/extract/extract-fixed-reference.ts`·`__golden__/fixed-reference-tests.json` | 뽑는 명령(`corepack pnpm exec vitest run --config test/acceptance/e2-e3-54-23/__golden__/extract/extract-vitest.config.ts test/acceptance/e2-e3-54-23/__golden__/extract/extract-fixed-reference.ts`)을 두 번 돌려 출력의 `GOLDEN_SHA256` 줄 둘과 파일 sha256 이 같음. 머리 필드 확인. 이 골든을 읽는 시험은 batch 2 의 TC-010 이다 |
| 2 | TC-010 기존 시험이 기준 시각 인자로 통과 | `support/child-vitest.ts`·`task4-fixed-reference-tests.test.ts` | `--only integration_test/acceptance/e2-e3-54-23/task4-fixed-reference-tests.test.ts`. 테스트 이름 앞머리 `TC-e2-e3-54-23-010`. 기대 결과는 baseline green(통과)이다. 출력 한 줄에 자식이 돈 파일 수와 통과 시험 수 |
| 3 | TC-030 GA4 스크립트 불러오기 실패 | `task7-ga4-script-failure.test.tsx`·`support/task7-support.ts` | `--only test/acceptance/e2-e3-54-23/task7-ga4-script-failure.test.tsx`. 테스트 이름 앞머리 `TC-e2-e3-54-23-030`. 기대 결과는 baseline green 이다. 같은 실행에서 `task7-baseline-green.test.tsx`(027·031·032)가 그대로 통과 |
| 4 | 판매 자리 지원 모듈과 TC-017 고쳐 쓰기 | `support/sale-spot.ts`·`support/render-in-context.ts`·`task6-luck-deep-entry.test.ts`(017 부분) | `--only integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts`. 테스트 이름 앞머리 `TC-e2-e3-54-23-017` 둘(본 `it` 와 별도 `it`). 기대 결과는 둘 다 스텁 위 assertion red 다(`assertForeignSaleHead` 의 `saleSpot` 불일치). TC-019 는 이 batch 에서 옛 본문이라 base 와 같게 실패 |
| 5 | 구매 상태 시드 확장과 TC-019 고쳐 쓰기 | `support/purchase-doubles.ts`·`task6-luck-deep-entry.test.ts`(019 부분) | 같은 `--only`. 테스트 이름 앞머리 `TC-e2-e3-54-23-019`. 기대 결과는 assertion red 다. 같은 실행에서 `env.test.ts`(TASK-0d `seedPurchases` 네 곳)가 그대로 통과 |
| 6 | TC-018·028·029 고쳐 쓰기와 전체 대조 | `task7-result-flow.test.tsx` | `--only test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx` 뒤에 래퍼 전체 게이트와 인수 시험 전체 JSON(base 대조). 테스트 이름 앞머리 `TC-e2-e3-54-23-018`·`028`·`029`. 기대 결과는 assertion red 다 |

batch 4 는 도움 함수 둘과 TC-017 을 한 번에 묶는다. 도움 함수는 TC-017 이 처음 쓰고 그 TC 없이는 쓰임을 보일 수 없어서다. 파일은 셋이지만 TC-017 두 `it` 까지 합쳐 200줄을 넘으면 별도 `it`(국내·rB·다른 브라우저)를 batch 4 안의 두 번째 commit 으로 가른다. 각 batch 끝에 6절 자가검증 기록 한 행을 채운다. 시험은 기대 결과(red 또는 green)가 나온 것을 확인한 뒤 커밋한다.

### 시험 이름과 기대 결과

| TC | 파일 | 스텁 위 기대 | 비고 |
|---|---|---|---|
| TC-e2-e3-54-23-010 | `integration_test/.../task4-fixed-reference-tests.test.ts` | green | 새 파일 |
| TC-e2-e3-54-23-030 | `test/.../task7-ga4-script-failure.test.tsx` | green | 새 파일 |
| TC-e2-e3-54-23-017 (본) | `task6-luck-deep-entry.test.ts` | red (assertion) | 머리 단언 `saleSpot` 불일치에서 먼저 멈춤 |
| TC-e2-e3-54-23-017 (rB·KR·다른 브라우저) | 같은 파일 | red (assertion) | 상류 모순이라 TASK-21 뒤에도 red |
| TC-e2-e3-54-23-019 | 같은 파일 | red (assertion) | 상태 확인 단언과 진입이 있어야 하는 렌더에서 실패 |
| TC-e2-e3-54-23-018 | `task7-result-flow.test.tsx` | red (assertion) | 머리 `assertProbeAlive` 가 먼저 |
| TC-e2-e3-54-23-028 | 같은 파일 | red (assertion) | 같음 |
| TC-e2-e3-54-23-029 | 같은 파일 | red (assertion) | 같음 |

### 시험 본문 설계

**TC-010**
- 파일 머리는 `// @vitest-environment node` 와 `vi.setConfig({ testTimeout: 600_000, hookTimeout: 600_000 })` 다.
- 머리 단언은 `once` 로 감싼 약속 하나를 `beforeEach` 에서 부른다(`headers.ts` 규약). 내용은 `assertGoldenHead('fixed-reference-tests.json', golden)` 과 `golden.source_commit` 이 `axes-keys.json` 의 `source_commit` 과 같음과 `constant` 가 빈 글이 아님과 `files.length > 0` 이다.
- 동작은 원문대로다. `files` 마다 `existsSync` 로 보고(없는 파일은 모아 마지막에 보고) 있는 파일의 소스를 읽는다. 있는 파일 모두를 한 자식 프로세스로 돌려 JSON 리포트를 읽는다.
- 관측은 다음 다섯이다. 모든 파일이 있다. 어느 소스도 `constant` 를 담지 않는다. `REFERENCE_TIME_2026_09_06` 을 담은 파일이 1개 이상이다. `numFailedTests === 0` 이다. `files` 의 파일마다 통과 시험이 1개 이상이다. 실패 메시지에는 파일·시험 이름·`failureMessages[0]` 앞부분을 싣는다.
- `console.log` 로 `TC-010 자식 vitest 파일 N개 통과 M건 실패 0건` 한 줄을 남긴다(V2).
- 자식 리포트가 없으면(종료 코드 1 이고 outputFile 없음) 출력 끝 2KB 를 담아 assertion 으로 실패시킨다. `tz-runner` 는 던지지만 여기서는 `expect` 로 바꿔 TypeError 와 구분한다.

**TC-030**
- 파일 머리는 `// @vitest-environment jsdom` 과 주소 `https://crossfate.app/` 와 classic JSX pragma 다. `task7-result-flow` 의 `vi.mock` 줄들과 `sandbox`(파일 저장소 임시 폴더 `chdir`)를 그대로 복사한다. `vi.mock` 은 호이스팅되어 공유할 수 없다.
- GA4 대역을 놓지 않는다. 머리 단언도 없다(GA4 대역 머리 단언은 대역을 놓는 파일 몫이다).
- 앞 단계는 `useReferenceNow()` 와 `createResult({ locale: 'ko', birth: toFormBirth(P1) })` 와 `buildReactionFixture(P1)` 와 `createReactionDouble`(029 와 같은 꼴)과 `console.error` 감시와 `countErrors` 다.
- `renderWithConsent(<>ResultViewTracker·TrackOnFirstView·ReactionList</>, { locale: 'ko', initialConsent: 'granted' })` 뒤 `flush()` 한다.
- 첫 단언은 `countGa4Scripts()` 가 1 인 것이다(`toBe(1)`. 메시지는 「gtag.js 불러오기 시도」).
- 그 뒤 순서는 `fireEvent.error(script)` 와 관찰자 대역 `fire(true, 1)` 과 `pressAndSettle(keyed(epicKey('02.timing_yes')))` 와 관측 단언과 `unmount` 와 오류 세 통로 0 이다.

**공통 도움 함수 (`sale-spot.ts`)**
- `FOREIGN_SALE_COUNTRY = 'US' as const`.
- `buyButtonsOf(root)` 는 `[data-ux-key$=".buy_button"]` 가운데 Key 를 `.` 로 쪼갠 끝에서 둘째 칸(화면 번호)이 `offerScreenOf('luck-deep')` 인 요소를 낸다.
- `assertForeignSaleHead(resultId)` 는 A9 와 같다.
- 호출은 TC-017 둘과 018·019 의 몸체 첫 줄뿐이다. TC-028·029 와 task7 의 다른 TC 는 부르지 않는다.

**`render-in-context.ts` 추가분**
- `readSaleInContext(kind, { locale, country, salesOpen, resultId }, read)` 는 문맥을 고르고(`useCreator` 또는 `useOtherBrowser(resultId, 'none')`) `sale-screens` 를 동적 import 한 뒤 `renderStreamDocument(await resultPageElement({ locale, country, salesOpen, store, id }))` 로 그려 `read(document, html)` 을 부르고 닫는다. `html` 까지 넘기는 이유는 TC-019 가 진입 문구 글을 HTML 에서 세기 때문이다.
- `followInContext(kind, input)` 는 같은 문맥을 고른 뒤 `followLuckDeepEntryForTest(input)` 를 부른다. `followLuckDeepEntryForTest` 자체는 문맥을 모르므로 부르기 직전에 문맥을 정하는 책임을 여기 둔다.

**`purchase-doubles.ts` 추가분**
- `SaleStateKind = PurchaseKind | 'luck-deep-unconfirmed' | 'luck-deep-refunded'` 를 둔다.
- `seedPurchaseState(kind, resultId): Promise<MemoryPurchaseStore>` 는 기존 네 가지를 `seedPurchases` 에 넘긴다.
- 환불됨은 `refundedPurchase(plus(C, { hours: 1 }), { subjectId: resultId })` 를 넣은 저장소를 건다.
- 결제 확인 대기는 `eximbayPendingRecord({ id: 'pending-' + resultId, product: 'luck-deep', subjectId: resultId })` 를 넣은 메모리 저장소에 `settleEximbayPayment({ purchaseId, paymentId: record.paymentKey }, { store, lookup: createFakePaymentLookup([]), clock: systemClock })` 를 돌린다. 결과가 `rejected` 와 `not_paid` 인 것을 확인한 뒤 `useStore(store)` 로 건다.
- 서버 모듈은 동적 import 로 불러 jsdom 파일이 이 모듈을 읽어도 던지지 않게 한다.

**TC-017 (task6)**
- 본 `it` 는 (결과 P1=rA·P2=rB) × (로캘 ko·en) × (나라 KR·US) × (문맥 둘) 렌더에서 (rB·KR·다른 브라우저)만 뺀다. 첫 줄은 `assertForeignSaleHead(rA)` 다. 이어서 KR 갈래 `followInContext` 모음에 `anchor === 'checkout_section'` 인 (결과·로캘)이 있는지 먼저 단언한다. 그다음 렌더별 단언을 둔다. 진입 정확히 1개·시기 특징 문장 바로 다음·문구(`luckDeepEntryLabel` 과 `ENTRY_LABEL_EXPECTED`)·`→` 와 `·` 없음·`a` 이고 `href === obs.saleSpotHref`·form 과 hidden 과 submit 이 조상·자손에 없음·갈래별 `saleSpot` 과 `buyButtonHref` 와 BUY_BUTTON 수·따라가기 칸이다.
- 별도 `it`(제목에 상류 모순을 적는다)는 (rB·KR·다른 브라우저) × ko·en 이다. 첫 줄은 `assertForeignSaleHead(rA)` 다. 단언은 원문 그대로다. 진입 1개·시기 특징 바로 다음·`timing_block` 안 `timing_text` 다음·문구·`href === obs.saleSpotHref`·rA 와 `href` 가 다름이다. 본 `it` 는 그 렌더를 건너뛰고 이 `it` 는 rA 렌더를 `href` 대조 기준으로만 쓴다.
- 판매 닫힘 영어 렌더의 「진입 요소 없음」 단언은 019 (바)와 겹치므로 본 `it` 에서 지운다(원문 017 에는 없고 019 가 본다).

**TC-019 (task6)**
- rid 는 P1 결과 하나다. 구매 상태 여섯(없음·가·나·다·아·자)을 `seedPurchaseState` 로 만든다. 갈래 둘(KR·US. `ko`. `salesOpen: true`)마다 두 문맥으로 렌더한다. 라(DE)와 마(GB)는 구매 없음 `ko` `salesOpen: true` 이고 바는 구매 없음 `en` `salesOpen: false` 다.
- 단언은 원문 순서다. 상태 확인과 진입이 없어야 하는 렌더와 진입이 있어야 하는 렌더가 먼저다. 다음은 `FOREIGN` 렌더의 진입 수가 BUY_BUTTON 수와 같음이다. 마지막은 `followLuckDeepEntryForTest` 입력마다 `entryCount` 가 `saleSpot === null` 이면 0 이고 아니면 1 인 것이다.
- 첫 줄은 `assertForeignSaleHead(rid)` 다. 진입 문구 글 수는 `html.split(label).length - 1` 로 센다.

**TC-018·028·029 (task7)**
- 018 은 `rA=P1` 과 `rB=P3` 과 `ko` 와 나라 KR·US 다. 첫 줄은 `assertForeignSaleHead(rA)` 다. (결과·나라)마다 GA4 대역을 새로 놓고 진입을 따라가지 않은 렌더의 `checkout_view` 수를 모아 한 줄 출력한다(기준 아님). 다시 대역을 놓고 `followLuckDeepEntryForTest({ locale: 'ko', resultId, country, salesOpen: true })` 를 부른다.
- 018 단언은 원문 순서다. KR 갈래에 `anchor === 'checkout_section'` 인 결과가 1개 이상인지 먼저 본다. `entryHref === saleSpotHref` 이고 US 는 `entryHref === buyButtonHref` 도 참이며 KR 은 `buyButtonHref === null` 이다. `checkout_section` 결과는 `checkout_view` 정확히 1건과 사용자 정의 매개변수 `{ product: 'luck-deep' }` 과 `checkout.productId` 와 `checkout.targetId === resultId` 를 만족한다. 그 밖의 결과는 `checkout_view` 0건이다. `checkout_view`·`result_view`·`result_section_view` 밖 이벤트 이름은 0건이다.
- 028 은 (4)번을 `followLuckDeepEntryForTest({ locale: 'ko', resultId: rid, country: 'KR' })` 로 바꾸고 `observed.opened` 단언 한 줄을 지운다. 나머지 단계와 단언은 그대로다.
- 029 는 `followLuckDeepEntryForTest({ locale: 'ko', resultId: rid, country: 'KR' })` 로 바꾸고 `opened` 와 `product` 단언 둘을 지운 자리에 새 원문 단언을 둔다. `entryCount === 1` 과 `entryHref === saleSpotHref` 와 `saleSpot !== null` 이다. `targetFound` 는 null 이거나 true 다. `checkout` 이 null 이 아니면 `checkoutOpened` true 와 `productId` `'luck-deep'` 과 `error` null 이다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4·5 | integration | `task6-luck-deep-entry.test.ts` 의 TC-017 둘과 TC-019. `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23 --reporter=json --outputFile=/tmp/task20-pr-e2.json` 의 JSON 에서 이름이 `TC-e2-e3-54-23-017`·`019` 로 시작하는 testcase 의 상태가 모두 failed 이고 `failureMessages[0]` 이 `AssertionError` 꼴 | `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 결과에서 이름이 `TC-e2-e3-54-23-017`·`018`·`019`·`028`·`029` 로 시작하는 테스트가 각각 하나 이상 있고 모두 실패하며 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. `TypeError`·`ENOENT`·import 실패·제한 시간 초과로 끝난 테스트가 0개다. TC 별 테스트 수와 첫 실패 메시지 표가 PR 본문에 있다. |
| V1 | 6 | widget | `task7-result-flow.test.tsx` 의 TC-018·028·029 도 같은 JSON 에서 failed 이고 사유가 assertion 이다. 머리를 임시로 걷고 돌린 본문 확인은 6절에 적는다. TC 별 개수와 첫 실패 메시지는 `jq` 로 뽑아 PR 본문 표에 넣는다 | 같음 |
| V2 | 2 | integration | TC-010 이 같은 JSON 에서 passed 다. 출력에 `자식 vitest 파일 N개 통과 M건` 줄이 있다 | `baseline: green` TC-e2-e3-54-23-010·030 의 테스트가 각각 하나 이상 있고 모두 통과한다. TC-010 테스트 출력에 자식 vitest 가 돈 파일 수와 통과 시험 수가 있고 TC-030 테스트가 `googletagmanager.com/gtag/js` `script` 요소 1개를 먼저 단언한다. |
| V2 | 3 | widget | TC-030 이 같은 JSON 에서 passed 다. 본문 첫 `expect` 가 gtag.js `script` 요소 수 1 이다 | 같음 |
| V3 | 6 | integration | base(epic root)와 이 PR 에서 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile=<경로>` 를 돌려 (파일·시험 이름)별 상태 표를 만들어 비교한다. base 는 이미 돌린 `/tmp/task20-base-acc.json`(918건 중 908 통과·10 실패)을 쓴다. 실패 열 개는 TC-017·018·019·022·023·025·026·028·029 와 `TC-epic-20261102-040 ko` 다. 기대하는 PR 결과는 921건(새 시험 TC-010·030·TC-017 별도 `it` 셋 추가)에 통과 910 실패 11 이다. 일곱 TC 시험 밖 모든 시험이 base 와 같은 결과다 | `corepack pnpm test test/acceptance integration_test/acceptance` 를 base(epic root)와 이 PR 에서 돌린 테스트별 통과·실패 표가 PR 본문에 있고 V1·V2 의 일곱 TC 테스트 밖의 모든 테스트가 base 와 같은 결과다. |
| V3 | 6 | widget | 같은 JSON 에서 jsdom 파일(`task7-*`)의 상태를 base 와 대조한다. `task7-events`·`task7-baseline-green` 의 시험은 base 와 같은 결과여야 한다 | 같음 |
| V4 | 1 | static | 뽑는 명령을 두 번 돌려 두 출력(`GOLDEN_SHA256` 줄과 파일 `shasum -a 256`)이 바이트 단위로 같음을 본다. 두 sha256 을 PR 본문에 적는다(`plan-qa-09`) | 골든 `fixed-reference-tests.json` 의 `source_commit` 이 `test/acceptance/e2-e3-54-23/__golden__/axes-keys.json` 의 `source_commit` 과 같고 `constant` 가 빈 글이 아니며 `files` 가 비어 있지 않다. 같은 커밋에서 뽑는 명령을 두 번 돌린 두 출력이 바이트 단위로 같다(`plan-qa-09`. 두 출력의 sha256 을 PR 본문에 적는다). |
| V4 | 2 | integration | TC-010 머리 단언이 `source_commit` 이 `axes-keys.json` 의 `source_commit` 과 같음과 `constant` 가 빈 글이 아님과 `files` 가 비어 있지 않음을 단언한다 | 같음 |
| V5 | 6 | static | 래퍼 전체 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 이 `GATE_VERIFY_RESULT=green` 이다(안에서 `corepack pnpm test --exclude '**/acceptance/**'` 와 `corepack pnpm typecheck` 를 돈다). `rg -n "assertForeignSaleHead" test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 출력이 정의 한 줄과 TC-017 둘·018·019 몸체 첫 줄 네 줄뿐이다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 허용 경로뿐이다 | `corepack pnpm test --exclude '**/acceptance/**'` 와 `corepack pnpm typecheck` 가 종료 코드 0 이다. `FOREIGN_SALE_COUNTRY` 머리 단언 도움 함수를 부르는 곳이 017·018·019 테스트 몸체 첫머리뿐이다(`rg -n "<도움 함수 이름>" test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 출력). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-20.md` 밖의 경로를 내지 않는다. |

V3 의 base 표는 이 문서를 쓰기 전에 base 에서 돌린 결과(`/tmp/task20-base-acc.json`)를 그대로 쓴다. 실패 열 개는 TASK-19 구현 문서 6절의 목록과 글자까지 같다. 새 시험 셋은 base 에 없는 이름이라 「base 와 같은 결과」 대조 대상이 아니고 표에는 「새 시험」으로 따로 적는다.

## 5. 리스크·트레이드오프

- 리스크: TC-010 이 기준 커밋 시험 열여섯 파일을 자식 vitest 로 돈다. 베이스에 모두 있는 것은 이 문서를 쓰며 확인했다(`reference-now.test.ts` 포함). 통과 여부는 batch 2 에서 처음 본다. 한 건이라도 base 에서 실패하면 TC-010 은 red 이고 task 글로 풀지 않는다. S3 테스트 계획을 고칠 상류 결함으로 PR 본문과 멈춘 이유에 적는다(`plan-qa-04`).
- 대응: 자식 프로세스 시간 제한은 파일 안(`vi.setConfig` 와 `spawnSync timeout` 600초)에서 정한다. CIC-0002 병렬 부하에서 흔들리면 기준을 늘리지 않고 S5 가 flaky 로 판정한다(task N절 남은 위험).
- 리스크: task7 세 TC 는 스텁 위에서 기존 머리 단언 `assertProbeAlive` 가 먼저 실패해 본문 assertion 의 모양을 못 본다. 본문에 TypeError 로 끝나는 코드가 있어도 지금 베이스 JSON 에는 드러나지 않고 TASK-7 뒤에 처음 드러난다.
- 대응: batch 6 에서 `beforeEach(() => headers())` 한 줄을 임시로 주석 처리하고(커밋 안 함) `--only` 로 돌려 018·028·029 의 실패가 모두 assertion 임을 확인한 뒤 되돌린다. 6절 `revert-to-red` 칸에 적는다.
- 리스크: 스텁에서 통과해 버리는 하위 단언이 있다. 진입 `href === saleSpotHref` 는 스텁의 두 `null` 이 같아 통과하고 「진입 없어야 하는 렌더」 단언도 스텁의 `entryCount: 0` 에서 통과한다. TC-017·019 는 머리 단언(`saleSpot` 이 `offer_buy_button`)과 「진입이 있어야 하는 렌더」 단언이 있어 시험 전체로는 실패한다.
- 대응: `saleSpotHref !== null` 과 `saleSpot !== null` 같은 선행 단언을 `href` 동치 단언 앞에 둔다(TASK-19 구현 문서 5절 권고). batch 5·6 에서 각 시험의 JSON 실패 사유가 선행 단언인지 확인한다. 시험 전체가 스텁에서 통과하면 그때 상류 결함으로 올린다.
- 리스크: `<html>` 을 `div` 안에 그리는 RTL 렌더(A11)와 `sale-screens` 모듈 안 `vi.mock`(A8)이 task6(node)과 task7(jsdom)에서 처음 같이 쓰인다. 렌더 실패가 `TypeError` 로 나오면 V1 위반이다.
- 대응: batch 4 첫 `--only` 실행의 실패 사유를 먼저 본다. `getSaleContext` 가 「진입점을 거치지 않았다」고 던지면 페이지 모듈이 먼저 올라온 것이니 import 순서를 고친다. `<html>` 경고가 던짐으로 번지면 A11 의 `renderStreamDocument` 대체로 간다.
- 리스크: `seedPurchaseState` 의 결제 확인 대기가 `getReportView` 에서 `unconfirmed` 로 읽히지 않으면 TC-019 상태 확인이 틀려도 원인을 가르기 어렵다.
- 대응: `FOREIGN` 렌더의 BUY_BUTTON 수(구매 없음·아·자는 1 이고 가·나·다는 0)로 상태가 그렇게 읽혔는지 먼저 단언한다(원문). 다가 1 이면 상태 시드를 의심한다.
- 공용 심볼 fan-in: graphify skip 사유는 `.planning/graphify-out/graph.json` 이 없다는 것이다. 대신 단일 디렉터리 Grep 으로 `seedPurchases`·`PurchaseKind` 호출을 셌다. 호출 파일은 `env.test.ts`(네 곳)와 `task6-luck-deep-entry.test.ts`와 `task7-result-flow.test.tsx`와 `task7-baseline-green.test.tsx` 의 넷이고 5 이하다. 이 task 는 두 심볼의 시그니처를 바꾸지 않고 새 export(`seedPurchaseState`·`SaleStateKind`)만 더한다. `render-in-context.ts`(`readInContext` 호출 파일은 task6 하나)와 `task7-support.ts` 도 새 export 만 더한다. caller 0 대조군으로는 호출된다고 아는 `seedPurchases` 를 같은 질의로 셌다.
- 트레이드오프: `keyed` 와 `pressAndSettle` 을 `task7-result-flow.test.tsx` 의 지역 함수와 `task7-support.ts` 에 둘 다 둔다. 「같은 파일의 다른 TC 는 바꾸지 않는다」(2절 범위)를 지키려고 지역 함수를 지우지 않았다. 중복은 TASK-7 이후 정리 후보다.
- 트레이드오프: 골든을 `git grep` 과 `git show` 로 뽑는 코드는 기준 커밋 객체가 이 저장소에 있어야 돈다(지금은 있다). 시험은 git 을 부르지 않고 커밋된 골든만 읽는다.
- 상류 결함 후보(PR 본문에 적는다)는 둘이다. 하나는 TC-017 rB·KR·다른 브라우저 렌더(위 미결 사안)다. 다른 하나는 새 원문 TC-017 의 「rA 와 rB 의 `href` 가 다르다」다. 이것도 (KR·다른 브라우저)에서는 rB 진입이 0개여야 해서 성립하지 않으므로 같은 모순에 딸린 것이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V4(static) 충족 · 뽑는 명령 `corepack pnpm exec vitest run --config test/acceptance/e2-e3-54-23/__golden__/extract/extract-vitest.config.ts test/acceptance/e2-e3-54-23/__golden__/extract/extract-fixed-reference.ts` 를 세 번 돌려 `GOLDEN_SHA256` 줄이 모두 `eab31acfe145207e86693816be13ad0902ca000c5748a2a7e6f43ed988a9454f` 로 같음(두 번 + revert-to-red 뒤 복원 한 번). 머리 `source_commit` 은 `axes-keys.json` 과 같은 `7734b7f6...`, `constant` 는 `COMPUTE_ALL_REFERENCE_NOW_ISO`, `files` 16개(apps/web 8·packages 8). `shasum -a 256` 은 이 환경 권한에서 거부돼 못 쟀고 `writeGolden` 이 파일에 쓴 바이트와 같은 글로 계산한 값으로 대신한다(문서와 다른 곳). 출력 `/tmp` 사본은 `cp` 가 거부돼 만들지 못했고 같은 파일을 세 번 덮어쓴 뒤 해시 줄을 견줬다 | skip: 신규 시험 코드·골든뿐이고 export 한 공용 심볼 변경 없음(`inputs.ts` 의 기존 export 는 읽기만 함) | 해당 없음(뽑는 코드). 대신 뽑기 결과를 읽는 batch 2 TC-010 에서 골든 파일명 하나를 바꿔 red 확인 | 테스트: 미작성 — 골든 뽑는 코드는 `extract-*.ts` 로 시험이 아니다. 골든을 읽는 시험은 batch 2 의 TC-010 이고 안에서 `expect` 로 뽑은 결과(상수 이름 정확히 1개·파일 1개 이상·경로 중복 없음)를 단언한다(V4)<br>테스트 이름: 제목 1개(`골든 뽑기: ...을 쓴다`) 대조, 걸린 것 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2(integration) 충족 · `integration_test/acceptance/e2-e3-54-23/task4-fixed-reference-tests.test.ts` 통과. 출력 `TC-010 자식 vitest 파일 16개 통과 234건 실패 0건`. V4(integration) 충족 · 머리 단언(`source_commit` 이 `axes-keys.json` 과 같음·`constant` 비어 있지 않음·`files` 비어 있지 않음)을 `beforeEach` 에서 부름. 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23 --only <파일>` 가 `GATE_PARTIAL_RESULT=green checks=1` (래퍼는 시험 출력을 숨겨 줄 수는 `corepack pnpm test <파일>` 맨 명령으로 읽음) | skip: 신규 파일만 더함(`support/child-vitest.ts` 의 export 는 이 task 가 처음 만든 심볼이라 caller 없음) | 골든 `files` 의 `thaiZodiacLine.test.ts` 를 `thaiZodiacLineX.test.ts` 로 임시로 바꾸면 `골든 목록에 있는데 이 베이스에 없는 시험 파일` 단언에서 AssertionError 로 red. 되돌리고 뽑는 명령을 다시 돌려 골든 복원(같은 sha256) | 테스트: `integration_test/acceptance/e2-e3-54-23/task4-fixed-reference-tests.test.ts` ← V2·V4 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (기존 시험 회귀 통과를 보는 인수 시험이라 결함 종류 다섯에 안 든다. TC-010 원문이 요구한 단일 시나리오)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V2·V4 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2(widget) 충족 · `test/acceptance/e2-e3-54-23/task7-ga4-script-failure.test.tsx` 통과. 본문 첫 `expect` 가 `countGa4Scripts()` 1(gtag.js `script` 요소 1개)이고 그 뒤에 `fireEvent.error(script)` 를 보낸다. 같은 실행에서 `task7-baseline-green.test.tsx`(027·031·032) 통과(`corepack pnpm test <두 파일>` 맨 명령, 4건 통과 0건 실패). 래퍼 전체 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 이 `GATE_VERIFY_RESULT=green checks=5`. `task7-events`·`task7-result-flow` 를 함께 돌려 022·023·025·026·018·028·029 가 base 와 같이 실패하고 030 은 통과함을 확인 | graphify: skip — 신규 파일과 `task7-support.ts` 의 새 export(`keyed`·`pressAndSettle`)만 더함. 기존 export 의 시그니처 변경 없음. 두 심볼은 이번에 만든 것이라 caller 는 이 batch 의 TC-030 하나(batch 6 에서 `task7-result-flow` 가 쓸 수 있으나 지역 함수를 그대로 둠) | revert-to-red: 첫 `expect` 의 기대 수 `toBe(1)` 을 `toBe(2)` 로 임시로 바꾸면 `AssertionError: gtag.js 불러오기 시도: expected 1 to be 2` 로 red. 되돌린 뒤 green | 테스트: `test/acceptance/e2-e3-54-23/task7-ga4-script-failure.test.tsx` ← V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (불러오기 실패 뒤에도 반응 저장 표시가 동작하는 조건부 렌더 판정)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V2·화면 동작 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(integration) 충족 · `integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts` 의 TC-017 둘이 `corepack pnpm test <파일> --reporter=json` 에서 모두 failed 이고 `failureMessages[0]` 이 AssertionError 다. TypeError·ENOENT·import 실패·시간 초과 0건. 첫 실패 메시지는 파일 머리 단언 `assertEntryLabels` 의 `진입 문구가 화면 명세와 다른 칸: expected [ …(4) ] to deeply equal []` 다(base 와 같은 원인이고 이 task 밖 TASK-6 몫). 이 머리 단언을 임시로 걷으면 `assertForeignSaleHead` 가 `머리: US·ko·판매 열림·구매 없음 렌더의 판매 자리: expected null to be 'offer_buy_button'` 으로 실패한다(BUY_BUTTON 1개 단언은 통과). 머리 둘을 모두 임시로 걷은 본문 실행에서 본 `it` 는 `국내 판매 갈래에서 진입이 결제 구획으로 가는 결과와 로캘의 수: expected 0 to be greater than 0` 이고 별도 `it` 는 `expected [ …(14) ] to deeply equal []` 이며 둘 다 AssertionError 였다. 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 이 `GATE_VERIFY_RESULT=green checks=5`(앞 두 회차는 `apps/web/components/global-launch/__tests__/en-paywall-pages.test.tsx` 가 `Unexpected end of JSON input` 으로 간헐 실패했고 그 파일 단독 `--only` 는 green 이다. 이 batch 는 `apps/**` 를 건드리지 않았다). 디렉토리 전체 실행 `/tmp/task20-b45.json` 은 71건 중 68 통과 3 실패이고 실패 셋은 TC-017 둘과 TC-019 뿐이다 | skip: 시험 지원 모듈에 새 export(`sale-spot.ts` 의 `FOREIGN_SALE_COUNTRY`·`buyButtonsOf`·`assertForeignSaleHead`·`render-in-context.ts` 의 `readSaleInContext`·`followInContext`·`SaleRenderInput`)만 더했고 기존 export 의 시그니처를 바꾸지 않았다. 기존 `readInContext` 는 그대로다 | revert-to-red: 해당 없음(red-first 시험이라 스텁 위 red 가 기대 결과다). 대신 머리 둘을 임시로 걷어 본문 단언이 스텁 위에서 TypeError 없이 AssertionError 로만 끝남을 확인하고 되돌렸다 | 테스트: `integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2 (판매 자리와 진입 노출 판정). 본 `it` 와 상류 모순 별도 `it`(rB·KR·다른 브라우저)이다<br>테스트 이름: 제목 2개 대조. 내부 상수 이름을 쓴 곳 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개. 모두 V1·화면 동작 대응. 본 `it` 는 판매 자리별 진입 위치·문구·목적지를 보고 별도 `it` 는 원문과 어긋난 상류 모순 렌더만 본다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(integration) 충족 · TC-019 가 같은 실행에서 failed 이고 AssertionError 다. 첫 실패 메시지는 TC-017 과 같은 머리 단언 `assertEntryLabels` 의 `expected [ …(4) ] to deeply equal []` 이다. 머리 둘을 임시로 걷은 본문 실행은 `산 결과와 결제할 수 없는 결과의 진입이 명세와 어긋난 렌더: expected [ …(55) ] to deeply equal []` 였고 그 55건 가운데 구매 상태별 BUY_BUTTON 수 단언(구매 없음·가·나·다·아·자)은 0건 실패다. 결제 확인 대기(다)를 `settleEximbayPayment` 의 `not_paid` 로 만들면 `settleFailure` 가 비어 `getReportView` 가 확인 대기로 읽지 않았다(BUY_BUTTON 1개). 그래서 금액이 어긋난 99 USD PAID 결제를 내는 조회 대역으로 `amount_mismatch` 를 내게 고쳤다(구현 문서 3절 「`purchase-doubles.ts` 추가분」과 다른 곳). 같은 디렉토리의 `env.test.ts`(`seedPurchases` 네 곳)는 그대로 통과했다(위 디렉토리 전체 실행에서 TC-017·019 밖 테스트 68건이 모두 passed 이고 base 에서 passed 였던 이름과 같다) | skip: 새 export `seedPurchaseState`·`SaleStateKind` 만 더했고 `seedPurchases`·`PurchaseKind` 는 그대로다 | revert-to-red: 해당 없음(red-first 시험). 임시로 머리 둘을 걷어 본문이 AssertionError 로만 끝남을 확인했다 | 테스트: `integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (구매 상태와 접속 나라와 판매 열림에 따른 진입 노출 판정)<br>테스트 이름: 제목 1개 대조. 내부 상수 이름을 쓴 곳 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개. V1·화면 동작 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1(widget) 충족 · `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx` 의 TC-018·028·029 가 모두 failed 이고 `failureMessages[0]` 이 AssertionError 다(첫 메시지는 셋 모두 기존 머리 `assertProbeAlive` 의 `result_section_view 이벤트 1건이 대역에 잡혀야 한다: expected [] to have a length of 1 but got +0`). TypeError·ReferenceError·ENOENT·시간 초과·import 실패 0건. V3(integration) 충족 · `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile=/tmp/task20-head-acc.json` 이 921건 중 910 통과 11 실패이고 base(`/tmp/task20-base-acc.json`) 918건 중 908 통과 10 실패와 견주면 새 시험 셋(TC-010·030·TC-017 별도 `it`)만 늘었다. 실패 11건은 base 의 10건과 같고 거기에 TC-017 별도 `it` 하나만 더해졌다. 일곱 TC 밖 실패 다섯(TC-022·023·025·026·`TC-epic-20261102-040 ko`)은 base 와 같은 이름과 같은 사유라 일곱 밖 차이는 0건이다. 일곱 TC 표는 이 표 바로 아래 「batch 6 전체 대조」에 있다. V5(static) 충족 · 래퍼 전체 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 이 `GATE_VERIFY_RESULT=green checks=5`. `assertForeignSaleHead` 호출은 `task7-result-flow.test.tsx` 203줄(018 몸체) 한 곳이고 `task6-luck-deep-entry.test.ts` 161·236·267줄(017 둘·019)과 합쳐 몸체 첫머리 네 곳이다(028·029 는 `FOREIGN_SALE_COUNTRY` 를 쓰지 않아 부르지 않았다). 배정과 다르게 간 곳: 018 의 「진입을 따라가지 않은 렌더」는 `mountElement`(RTL 렌더)로 그렸고 jsdom 에서 던지지 않아 `renderStreamDocument` 대체는 쓰지 않았다 | skip: 시험 파일 하나의 TC 세 개만 고쳤고 export 한 공용 심볼의 이름·시그니처 변경 없음(새 import 만 더함. `LuckDeepEntryObservation` 은 읽기만 함) | revert-to-red: 해당 없음(red-first 시험). 대신 기존 머리를 임시로 걷고(`beforeEach(() => headers())` 한 줄과 018 몸체의 `assertForeignSaleHead(rA)`) 돌린 본문 실행에서 018 은 `국내 판매 갈래에서 진입이 결제 구획으로 가는 결과의 수: expected 0 to be greater than 0`, 028 은 `처음 보임 추적이 관찰하는 대상: expected undefined to be defined`, 029 는 `GA4 를 막았을 때 어긋난 곳: expected [ '처음 보임 추적이 대상을 관찰하지 않는다', …(2) ] to deeply equal []` 로 모두 AssertionError 였다. 018 은 `koreanCheckoutResults` 단언도 임시로 걷고 한 번 더 돌려 본문 단언 묶음이 `luck-deep 진입이 어긋난 곳: expected [ 'KR rA: 판매 자리 앵커 주소가 null 이다', …(5) ] to deeply equal []` 로 끝나 TypeError 가 없음을 확인했다. 임시로 걷은 네 곳은 모두 되돌렸고 `TMP-HEAD-OFF` 표지가 파일에 0건이다. 028 은 본문 첫 번째 막힘이 TASK-7 스텁(처음 보임 추적)이라 진입 따라가기 호출에는 닿지 못한다(TASK-7 뒤 처음 드러난다) | 테스트: `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx` ← V1·V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (018 은 진입 목적지와 `checkout_view` 노출 판정, 028·029 는 진입을 따라간 뒤 이벤트·오류 판정)<br>테스트 이름: 제목 3개 대조. 018 만 새 원문 제목(`두 진입이 같은 결제 구획으로 가고 그 구획이 그려지면 checkout_view 가 1건 나간다`)으로 고쳤고 028·029 제목은 그대로다. 내부 상수 이름을 쓴 곳 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개. 모두 V1·화면 동작 대응<br>주석 문체: 직역·의인화·자리 0건 |

### batch 6 전체 대조

- 전체 수치: base `/tmp/task20-base-acc.json` 918건 중 통과 908·실패 10. head `/tmp/task20-head-acc.json` 921건 중 통과 910·실패 11. 늘어난 3건은 새 시험(TC-010·030·TC-017 별도 `it`)이다.
- 일곱 TC 밖 차이: 0건. 실패 다섯(TC-022·023·025·026·`TC-epic-20261102-040 ko`)은 base 와 head 가 같은 이름이다.

| TC | 테스트 수 | 결과 | 첫 실패 메시지 | 실패 종류 |
|---|---|---|---|---|
| 010 | 1 | 통과 | - | - |
| 017 | 2 | 모두 실패 | `진입 문구가 화면 명세와 다른 칸: expected [ …(4) ] to deeply equal []` (머리 `assertEntryLabels`) | AssertionError |
| 018 | 1 | 실패 | `result_section_view 이벤트 1건이 대역에 잡혀야 한다: expected [] to have a length of 1 but got +0` (머리 `assertProbeAlive`) | AssertionError |
| 019 | 1 | 실패 | `진입 문구가 화면 명세와 다른 칸: expected [ …(4) ] to deeply equal []` (머리 `assertEntryLabels`) | AssertionError |
| 028 | 1 | 실패 | 018 과 같음 | AssertionError |
| 029 | 1 | 실패 | 018 과 같음 | AssertionError |
| 030 | 1 | 통과 | - | - |

래퍼 마지막 줄: `GATE_VERIFY_RESULT=green checks=5 sha=554d46bf tree=ba72e63047dbcea6bd1f51d28940d4b7c19e7917 tests=unset`

### 리뷰 반영 (0d18bf86 뒤)

- 자율 리뷰(code-reviewer) 결과 차단 없음. 확인 필요 셋을 고쳤다.
  - TC-028·029 의 `followLuckDeepEntryForTest` 호출에 `salesOpen: true` 를 적었다. 생략 시 기본값이 TASK-21 구현에 달려 시험 밖 가정이 되기 때문이다. 테스트 계획 1절 「따로 적지 않으면 `salesOpen: true`」 와 같은 뜻이다.
  - TC-017 별도 `it`(rB·KR·다른 브라우저)에 본 `it` 와 같은 국내 판매 갈래·따라가기 단언을 걸었다(task 글로 단언을 풀지 않는다). 두 `it` 가 같은 도움 함수 `checkBranchAndFollow` 를 쓴다.
  - `support/child-vitest.ts` 의 자식 vitest 에 `--exclude .worktrees/** --exclude **/node_modules/**` 를 더했다. 위치 인자가 경로 부분 문자열 필터라 메인 체크아웃에서 돌리면 다른 worktree 사본까지 잡히던 것을 막는다.
- 다시 돈 인수 시험 전체 `/tmp/task20-head2-acc.json`: 921건 중 통과 910·실패 11. 실패 이름 집합은 위 「batch 6 전체 대조」와 같다. TC-010·030 통과. 실패 메시지에 TypeError·ReferenceError·ENOENT·시간 초과·import 실패 0건(Grep 으로 확인한 한 건은 통과한 `env:` 시험 이름 안의 글자다).

## N. Notes

- 새 판 TC 제목은 context 원문 제목을 따른다. TC-018 은 「두 진입이 같은 결제 구획으로 가고 그 구획이 그려지면 `checkout_view` 가 1건 나간다」이고 TC-019 는 「결제가 확인된 결과와 결제할 수 없는 결과에는 시기 특징 뒤 진입이 없다」이다. V3 대조는 일곱 TC 밖 시험만 보므로 제목이 바뀌어도 막히지 않는다.
- 골든 뽑기 상세: `git grep -l -e 2026-09-06 -e <constant> <source_commit> -- test integration_test packages apps` 결과에서 시험 파일(`*.test.*`·`*.spec.*`·`__tests__/` 아래 코드 파일)만 남기고 이 에픽 인수 루트(`test/acceptance/e2-e3-54-23/`·`integration_test/acceptance/e2-e3-54-23/`)를 빼 정렬한다. 이 문서를 쓰며 같은 조건으로 돌린 결과는 열여섯 파일(`apps/web` 여덟과 `packages/{axes,engines,match,narrate}` 여덟)이고 모두 지금 베이스에 있다. 정렬이 결정론이라 두 번 뽑은 출력이 바이트 단위로 같다. `constant` 도 `git show <source_commit>:packages/engines/src/index.ts` 에서 값 `"2026-09-06T00:00:00.000Z"` 를 가진 `export const` 이름 하나로 읽고 하나만 나오는지 단언한다.
- 시간 제한: TC-010 은 600초다. TC-017·019·018·028·029 는 기존 파일의 `vi.setConfig({ testTimeout: 300_000 })` 를 그대로 쓴다. TC-030 새 파일도 같은 값을 복사한다.
