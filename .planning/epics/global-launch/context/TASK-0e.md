# TASK-0e 정본 사본

TASK-0e 워커가 읽는 설계 원문 사본이다. 워커는 Product 저장소를 읽지 못한다. 원문과 다르면 원문이 이긴다. 사본마다 원본 경로와 S4a 입력 매니페스트의 `git_blob` 을 적었다. 테스트 계획 원본은 Product `epics/global-launch/test-plan.md`(git_blob `9f5bd88ad4745a11f03224078e72ec9722f38c1f`)다.

## 1. 테스트 계획 1절 공통 규칙 가운데 바뀐 줄

```
- 스위치: CI job 환경에 켜진 언어 `ENABLED_LOCALES`, 영어판 스위치 `GLOBAL_LAUNCH`, 판매 스위치 `GLOBAL_SALES`, `ALLOW_TEST_COUNTRY` 가 없다(ADR-0015 7절). 그래서 자동 TC 는 환경 값에 기대지 않는다. 판매 스위치는 시험 진입점(`SaleScreenInput`·`CheckoutScreenInput`·`LocalePageInput`·`CheckoutFlowScreenInput`)과 `startCheckoutForTest`·`saleContextFor` 의 `salesOpen` 인자로 정한다(ADR-0012·0014 6절. 기본 true 는 엑심베이 결제를 연 판, `salesOpen: false` 는 지금 운영 판인 ADR-0021 판정). 영어판 스위치는 첫 진입 이동에만 쓰이고 `entryResponseForTest` 의 `globalLaunch` 칸(기본 true)과 `entryRedirectLocation` 의 셋째 인자로 정한다. 스위치 판정 함수(`isLocaleEnabled`·`isGlobalLaunchEnabled`·`isGlobalSalesOpen`·`assertGlobalLaunchConfig`)는 env 객체를 인자로 넘겨 부른다(TC-global-launch-053). `localePageElement` 는 en 을 늘 켜진 언어로 렌더한다(ADR-0014 6절). `getSaleContext` 를 지나는 경로를 부르는 TC 는 `vi.mock` 으로 `access-country-source` 를 대체한다. 그래도 env 를 바꿔야 하면 `vi.stubEnv` 로 정하고 `afterEach` 에서 되돌리며 CI job 환경에는 넣지 않는다.
- 한국어 화면의 대조값: "이 에픽 전 배포본의 로케일 ko 화면" 은 같은 진입점을 `salesOpen: false` 로 렌더하거나 부른 값이다. ADR-0012 2절이 판매 스위치를 끄면 ADR-0021 판정이고 그 판정의 ko 는 접속 나라와 상관없이 이 에픽 전과 같은 국내 채널·KRW·이 에픽 전 가격이라고 정했다. 그 대조값과 견주는 TC 는 테스트 머리에서 `salesOpen: false`·locale `ko` 의 결과가 국내 채널·KRW·`domesticPriceKrw(product)` 인지 먼저 단언한다. `salesOpen: false` 의 en 은 유료 자리가 없어(`locale_closed`) 대조값으로 쓰지 않는다.
```

N절(2026-11-06 줄 요지): 시험 진입점의 `globalLaunch?` 칸이 `salesOpen?` 으로 바뀐 것을 1절 공통 규칙과 TC-global-launch-009·015·032·033·040, 5절에 옮겼다. `entryResponseForTest` 의 `globalLaunch` 는 영어판 스위치 칸이라 그대로 쓴다(TC-global-launch-026). 지난 판 1절의 파일 머리 단언(`isLocaleEnabled('en')`)은 걷고 env 인자로 부르는 TC-global-launch-053 이 본다.

## 2. 결제 통화 그대로 환불 문장(TC-029)

원본: Product `epics/global-launch/ux/screens/UX-global-launch-05.md` 3절 표(git_blob `dc02b2f68f61f415a3b4e4b54c2ba1c44b7b6694`)

| 자리 | 문구 |
|---|---|
| 결제 통화 그대로 환불 문장 | Refunds are made in the currency and amount you paid. If you paid in US dollars, you get back the same US dollar amount you paid. If you paid in Korean won, you get back the same Korean won amount. If your card company converted the charge into another currency, the refund on your statement can differ slightly because of the exchange rate. |

지금 Source 값(`support/keys.ts` 의 `SPEC_EN.legal.refundSameCurrency` 와 `apps/web/i18n/legal/global-en-clauses.json`): `Refunds are made in the currency and amount you paid. If you paid in US dollars, you get back the same US dollar amount you paid.`

```
### TC-global-launch-029 en 환불 정책은 국내와 같은 기준 두 문장과 결제 통화 그대로 환불 문장을 영어로 담는다
verifies: AC-global-launch-020; oracle: integration

- 전제: 스위치 켬. `apps/web/i18n/legal/global-en-clauses.json` 을 `JSON.parse` 로 읽는다.
- 동작: `localePageElement({ page: 'refund', locale: 'en', country: 'US' })` 를 렌더한다.
- 관측 결과: 읽은 값이 `COMMON_ENGLISH_LEGAL_MESSAGES` 와 엄격히 같다. `ux.global_launch.05.legal_body` 안에 `ux.open_to_unlock.03.clause_open_start`·`.clause_refund_window`·`ux.global_launch.05.refund_same_currency` 가 있고 글이 각각 `openTerms.clauseOpenStart`·`openTerms.clauseRefundWindow`·`refundSameCurrency` 와 같다. 뜻 확인으로 `clauseOpenStart` 글이 `/open/i` 와 `/change of mind/i` 에, `clauseRefundWindow` 글이 `/KST/`·`/7/`·`/full refund/i` 에, `refundSameCurrency` 글이 `/currency/i` 와 `/(US\$|USD|dollar)/i` 에 맞는다. `refund_same_currency` 는 문서 순서에서 `ux.open_to_unlock.03.clause_toc_preview` 뒤다(ADR-0014 2절). 세 글의 한글 글자 수가 0 이다.
```

지금 시험 구조: `legal-en.test.ts` 의 `afterEach(() => expectHeads({ hangulCount, isLocaleEnabled, keys: true, specEn: "legal" }))` 가 같은 파일 TC-027·028·029 모두에 걸리고, `support/keys.ts` 의 `expectLegalSpecMatches` 가 `COMMON_ENGLISH_LEGAL_MESSAGES` 전체를 `SPEC_EN.legal` 과 `toEqual` 로 견준다. 그래서 `refundSameCurrency` 만 바꾸면 027·028 도 red 가 된다(앞 task 의 TC 라 래칫 `regression`).

## 3. TC-global-launch-007(다시 씀)

```
### TC-global-launch-007 배포 준비 판정은 모델 검수·운영자 훑어봄이 엑심베이 결제를 연 시각보다 앞서 확인됨일 때만 ready 다
verifies: AC-global-launch-006; oracle: integration

- 전제: 엑심베이 결제를 연 시각 E = `2026-11-20T09:00:00+09:00`. 체크리스트 마크다운 픽스처 여섯. (a) `EXIMBAY_OPEN_PREREQUISITES` 일곱 항목이 모두 `확인됨` 이고 확인 시각이 E 이전, `영어판 켜기 배포` 가 `확인됨`·`2026-11-01T21:52:00+09:00`, `엑심베이 결제 열기` 가 `확인됨`·E (b) (a) 에서 `모델 검수` 확인 시각만 E (c) (a) 에서 `운영자 훑어봄` 상태만 `미확인` (d) (a) 에서 `영어판 켜기 배포` 상태만 `미확인` (e) (a) 에서 `판매 스위치 끈 코드 배포` 행 이름만 지난 판 이름 `스위치 끈 코드 배포` (f) (a) 에서 `엑심베이 결제 열기` 상태만 `미확인`.
- 동작: 각 픽스처에 `parseLaunchChecklist` 를 부르고 `eximbayOpenedAtOf(items)` 와 `checkLaunchReadiness(items, E)` 를 부른다. 실행기 시간대를 `TZ=UTC` 로 둔다.
- 관측 결과: `GLOBAL_LAUNCH_CHECKLIST_ITEMS` 가 ADR-0015 6절의 열 항목을 그 순서로 담고, `EXIMBAY_OPEN_PREREQUISITES` 가 `이관 적용`·`판매 스위치 끈 코드 배포`·`검증 배포 확인`·`엑심베이 가맹 승인과 운영 채널 키`·`모델 검수`·`운영자 훑어봄`·`공통 영어 약관 운영자 확인` 일곱을 그 순서로 담으며 `영어판 켜기 배포` 를 담지 않는다. (a) 는 `eximbayOpenedAtOf` 가 E 와 같은 시각이고 `{ ready: true }` 다. (b) 는 `ready: false` 이고 `blocking` 에 `모델 검수` 가 있다(같은 시각은 앞서지 않는다). (c) 는 `ready: false` 이고 `blocking` 에 `운영자 훑어봄` 이 있다. (d) 는 `{ ready: true }` 다(영어판을 켠 기록은 문턱이 아니다, PRD N절 Q-global-launch-23 줄). (e) 는 그 행이 `판매 스위치 끈 코드 배포` 로 읽히고 `{ ready: true }` 다. (f) 는 `eximbayOpenedAtOf` 가 null 이다.
```

ADR-0015 6절의 열 항목 순서: `영어판 켜기 배포`·`이관 적용`·`판매 스위치 끈 코드 배포`·`검증 배포 확인`·`엑심베이 가맹 승인과 운영 채널 키`·`모델 검수`·`운영자 훑어봄`·`공통 영어 약관 운영자 확인`·`엑심베이 결제 열기`·`90일 해외 결제 건수`.

## 4. 새 TC 셋

```
### TC-global-launch-052 판매 스위치를 끈 판(지금 운영)에서는 어느 접속에도 엑심베이 결제가 열리지 않는다
verifies: AC-global-launch-006; oracle: integration

- 전제: 경우마다 새 메모리 저장소. 판매 스위치 끔(`salesOpen: false`). 결과 페이지는 결제 기록이 없는 픽스처다.
- 동작: country `KR`·`US`·`SG`·`DE`·`GB`·`'XX'`·`null` × locale `en`·`ko` × luck-deep·match-deep 마다 `resolveSaleOffer(saleContextFor({ country, locale, salesOpen: false }), product)` 와 `startCheckoutForTest({ …, country, locale, salesOpen: false }, store)` 를 부르고, `resultPageElement({ locale, country, id, salesOpen: false })` 와 `checkoutScreenElement`(`country`, `salesOpen: false`)를 렌더한다. `paidEntryOpenForLocale` 을 (`en`, false)·(`ko`, false)·(`en`, true)·(`ko`, true) 로 부른다.
- 관측 결과: en 의 판매 제안은 모두 `{ kind: 'unavailable', reason: 'locale_closed' }` 이고 결제 시작은 모두 `{ status: 'rejected', code: 'sale_unavailable' }` 이며 저장소 행이 0 이다. en 결과 페이지에는 `ux.global_launch.02.offer_area` 와 `eu_unavailable_notice` 가 없고 en 결제 화면에는 `ux.global_launch.04.price`·`ux.global_launch.04.eu_unavailable_notice`·`ux.open_to_unlock.04.pay_button` 이 없으며 두 화면의 `payButtonCount` 가 0 이다(ADR-0012 2절, UXDR-0018 모양). ko 의 판매 제안은 나라와 상관없이(DE·GB 포함) `kind: 'sell'`·국내 채널·`'KRW'`·`domesticPriceKrw(product)` 이고 결제 시작은 모두 `ready` 이며 `checkout.channelKey` 가 `TEST_PORTONE_CONFIG.channelKeys.domestic`, 저장소 행이 `payChannel: 'domestic'`·`currency: 'KRW'` 다. 모든 경우를 통틀어 `payChannel: 'eximbay'` 행과 엑심베이 시험 키 결제 요청이 0 이다. `paidEntryOpenForLocale` 은 차례로 false·true·true·true 다. 이 판에서 엑심베이 결제가 열리지 않으므로 엑심베이 채널 결제를 연 시각은 판매 스위치를 켠 배포의 시각 하나다(ADR-0015 2절 6).

### TC-global-launch-053 판매 스위치는 영어판 스위치와 영어가 켜졌을 때만 열리고 틀린 조합은 빌드 검사가 던진다
verifies: AC-global-launch-006; oracle: integration

- 전제: 없음. env 는 객체로 넘기고 `process.env` 를 바꾸지 않는다.
- 동작: L = `{ ENABLED_LOCALES: 'ko,en' }`. `isLocaleEnabled('en', {})`·`isLocaleEnabled('en', L)`·`isLocaleEnabled('ko', {})` 를 부른다. `isGlobalLaunchEnabled` 를 `{ ...L, GLOBAL_LAUNCH: 'on' }`·`{ ENABLED_LOCALES: 'ko', GLOBAL_LAUNCH: 'on' }`·`L` 로, `isGlobalSalesOpen` 을 `{ ...L, GLOBAL_LAUNCH: 'on', GLOBAL_SALES: 'on' }`·`{ ...L, GLOBAL_SALES: 'on' }`·`{ ...L, GLOBAL_LAUNCH: 'on' }`·`{ ...L, GLOBAL_LAUNCH: 'on', GLOBAL_SALES: 'off' }` 로 부른다. `assertGlobalLaunchConfig` 를 `{}`·`{ ...L, GLOBAL_LAUNCH: 'on' }`·`{ ...L, GLOBAL_LAUNCH: 'on', GLOBAL_SALES: 'on' }`·`{ ENABLED_LOCALES: 'ko', GLOBAL_LAUNCH: 'on' }`·`{ ...L, GLOBAL_SALES: 'on' }` 로 부른다.
- 관측 결과: `isLocaleEnabled` 는 차례로 false·true·true 다(ADR-0021 기본 켜진 언어 `ko`). `isGlobalLaunchEnabled` 는 true·false·false, `isGlobalSalesOpen` 은 true·false·false·false 이고 둘 다 던지지 않는다. `assertGlobalLaunchConfig` 는 앞 셋에서 던지지 않고 뒤 둘에서 `GlobalLaunchConfigError` 를 던진다. 영어판 스위치만 켠 지금 운영 환경 값(`{ ...L, GLOBAL_LAUNCH: 'on' }`)에서 판매 스위치는 꺼짐으로 읽혀 엑심베이 결제가 열리지 않는다(ADR-0014 2절 스위치 둘).

### TC-global-launch-054 90일 구간은 엑심베이 결제를 연 시각의 KST 날짜부터 90일이고 그 구간 밖 결제를 세지 않는다
verifies: AC-global-launch-025; oracle: integration

- 전제: `TZ=UTC`. 기존 시험 대역 `sqliteD1()` 위에 이관 `<다음 번호>_purchase_currency_channel.sql` 까지 적용한다(TC-global-launch-018 과 같다). D1 저장소로 엑심베이 구매 다섯을 만들고 차례로 결제 확인 시각 `2026-11-19T23:59:59+09:00`·`2026-11-20T00:00:00+09:00`·`2027-02-17T23:59:59+09:00`·`2027-02-18T00:00:00+09:00`·`2026-12-01T12:00:00+09:00` 로 결제 확인한다. 같은 구간 안 시각 `2026-12-01T12:00:00+09:00` 으로 결제 확인한 국내 구매 하나와 결제 확인 전 엑심베이 구매 하나를 둔다.
- 동작: `ninetyDayWindowOf(new Date('2026-11-20T09:00:00+09:00'))`·`ninetyDayWindowOf(new Date('2026-11-19T15:30:00Z'))`·`ninetyDayWindowOf(new Date('2026-11-20T14:59:59Z'))` 를 부른다. `countConfirmedByChannel(db, 'eximbay', { firstDay: '2026-11-20', days: 90 })` 와 창 없이 `countConfirmedByChannel(db, 'eximbay')` 를 부른다.
- 관측 결과: 세 구간 모두 `{ firstDay: '2026-11-20', days: 90 }` 이다(UTC 15:30 은 KST 다음 날 00:30, UTC 14:59:59 는 KST 같은 날 23:59:59). 창이 있는 셈은 `count: 3` 이고 `purchases` 의 `paidAt` 이 둘째·셋째·다섯째 구매의 시각이다(첫날 00:00 KST 를 넣고 91일째 00:00 KST 를 뺀다, 2027-02-17 이 90일째 날). 국내 구매와 결제 확인 전 구매는 들지 않는다. 창 없는 셈은 `count: 5` 다.
```

## 5. 관측을 보강한 TC(green 이어야 하는 단언)

```
### TC-global-launch-026 SA·QA·CN 접속의 en 경로 요청은 ko 요청과 같은 차단 응답이다
- 동작: cfCountry `SA`·`QA`·`CN` 마다 `entryResponseForTest({ url: '/en', cfCountry })`·`({ url: '/ko', cfCountry })` 를 부른다. 영어판 스위치를 끈 `({ url: '/ko', cfCountry, globalLaunch: false })` 도 부른다.
- 관측 결과: 아홉 결과 모두 `'pass'` 가 아닌 `Response` 다. 나라마다 en·ko·스위치 끔 세 응답의 상태 코드와 본문 글이 같다(이 에픽 전 차단 응답 그대로, ADR-0014 2절).

### TC-global-launch-035 로케일 없는 첫 화면 경로는 브라우저 언어가 한국어가 아니면 en 으로 보내고 한국어면 이동 없이 lang ko 로 연다
- 동작: `entryResponseForTest({ url: '/', acceptLanguage })` 를 `en-US,en;q=0.9`·`ja-JP,ja;q=0.9`·`ko-KR,ko;q=0.9,en;q=0.8`·`en-US;q=0.5,ko;q=0.9` 로 부른다. 같은 넷으로 `pickEntryLocale` 과 `entryRedirectLocation(new URL('https://x/'), acceptLanguage, true)` 를 부른다. `en-US,en;q=0.9` 로 `/?ref=x` 를 한 번 더 부른다. `localePageElement({ page: 'home', locale: 'ko', country: 'KR' })` 를 렌더한다. 대조로 `entryRedirectLocation(new URL('https://x/'), 'en-US,en;q=0.9', false)` 를 부른다.
- 관측 결과: 앞의 둘은 이동 응답이고 `Location` 이 `/en` 꼴의 첫 화면 경로이며 응답에 `ENTRY_REDIRECT_HEADERS` 의 `Vary: Accept-Language` 와 `Cache-Control: private, no-store` 가 있다. 뒤의 둘은 `'pass'` 다. 렌더한 첫 화면의 `<html lang>` 이 `ko` 다. `pickEntryLocale` 은 차례로 `en`·`en`·`ko`·`ko` 이고 `entryRedirectLocation` 은 차례로 `/en` 꼴·`/en` 꼴·null·null 이다. `/?ref=x` 의 `Location` 은 질의 문자열 `?ref=x` 를 그대로 붙인다. 영어판 스위치를 끈 대조는 null 이다.

### TC-global-launch-041 브라우저 언어가 없는 로케일 없는 경로는 이동 없이 lang ko 로 연다
- 동작: `entryResponseForTest({ url: '/', acceptLanguage: undefined })`·`({ url: '/', acceptLanguage: '' })` 를 부른다. `pickEntryLocale` 을 `null`·`undefined`·`''`·`'   '`·`'en;q=0'` 으로 부르고, 같은 다섯으로 `entryRedirectLocation(new URL('https://x/'), value, true)` 를 부른다. `localePageElement({ page: 'home', locale: 'ko', country: 'KR' })` 를 렌더한다.
- 관측 결과: 두 결과 모두 `'pass'` 다(이동 응답이 아니다, ADR-0022). 렌더한 첫 화면의 `<html lang>` 이 `ko` 다. `pickEntryLocale` 은 모두 `ko` 다. `entryRedirectLocation` 은 모두 null 이다.
```

ADR-0022(git_blob `f39cb17ad8a05ec3c74182c7e2cb8e69890bb39b`) 3절: TC-global-launch-035·041 의 기대값이 「`/ko` 로 이동」에서 「통과」로 바뀌었다(main PR #273 에서 함께 고침). 그래서 base 가 main 을 담으면 위 보강 단언은 이미 green 이다.

## 6. 이름이 바뀐 진입점 칸(TASK-0f 가 Source 쪽을 바꾼다)

`SaleScreenInput.salesOpen?`·`CheckoutScreenInput.salesOpen?`·`startCheckoutForTest` 입력 `salesOpen?`·`CheckoutFlowScreenInput.salesOpen?`·`LocalePageInput.salesOpen?`(모두 기본 true), `saleContextFor({ country, locale, salesOpen })`. `EntryRequestInput.globalLaunch?` 는 그대로다. ADR-0012·0014 6절(git_blob `9870a48`·`563cea9`).
