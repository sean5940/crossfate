<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: global-launch
task-id: TASK-0f
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-0f.md
  - .planning/epics/global-launch/context/TASK-0f.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0f 2026-11-06 S3 재실행 판 ADR-0012~0015 6절의 새 심볼을 타입 기본값 스텁으로 두고 시험 진입점의 globalLaunch 칸을 salesOpen 으로 바꾼다

## 판정 요약

동작을 바꾸지 않는 스캐폴드다. base(`origin/epic/global-launch` `0fce68d9`)는 PR #273 을 담고 있어 V1 은 통과한다(`f8a2b4f6 Merge pull request #273 from sean5940/fix/ko-entry-no-redirect`).

- 만드는 것: ADR 6절 새 심볼 열 개를 타입 기본값 스텁으로 둔다. 판매 판정 칸 `globalLaunch` 를 `salesOpen` 으로 바꾼다(`SaleContext`·`saleContextFor`·시험 진입점 셋·호출부). `EntryRequestInput.globalLaunch` 와 `entryRedirectLocation` 셋째 인자는 그대로 둔다. V5 목록(호출 자리 표와 `config.ts`·`entry-locale.ts` 꼴)은 N절에 있다.
- 지금 판정할 것:
  1. 인수 시험 `integration_test/acceptance/global-launch/start-checkout.test.ts` 가 `saleContextFor({ ... globalLaunch: true })` 를 세 군데(116·156·189행)에서 직접 부른다. 이름이 바뀌면 `salesOpen` 이 undefined 라 `resolveSaleOffer` 가 모든 접속을 국내 KRW 로 판다. 이 세 시험이 base 에서 통과 중이었다면 이 PR 로 실패한다(N.3). V2 가 `apps/web/server/global-launch` 아래 `globalLaunch` 0줄을 요구하므로 호환 별칭(`salesOpen ?? globalLaunch`)을 둘 수 없다. 인수 시험은 QA 몫이라 이 task 가 고치지 않는다. 그래서 V4 의 "base 에 통과하던 테스트가 하나도 실패하지 않는다"는 QA 가 이 세 호출을 한 단어씩 바꾼 뒤에야 선다. 기본 처리는 인수 시험을 건드리지 않고 PR 본문 V4 표에 "TASK-0f 이름 바꾸기로 인한 실패"로 따로 적는 것이다. 사람이 이 PR 에 한 단어 수정 예외를 허용하면 batch 2 포함 파일에 그 파일을 더한다.
  2. base 는 context 5절(옛 로컬 가지)과 다르다. `overseasSales`·`OVERSEAS_SALES`·`overseas_closed`·`checkOverseasSalesReadiness`·이니시스 체크리스트 항목 이름이 ADR 6절에 없는데 base 에 있다. 이 task 명세에도 없으므로 건드리지 않는다(`locale_closed` 만 union 에 더한다). 정리는 TASK-14·15 에 넘긴다.
  3. `checkLaunchReadiness` 둘째 인자는 task 대로 `eximbayOpenedAt` 으로 바꾼다. 그런데 base 의 이 함수는 영어판 켜기 시각을 받아 앞 여섯 항목을 본다. 엑심베이 열기 시각이 아니다. 이름만 ADR 쪽으로 가고 뜻은 TASK-15 가 맞춘다.
  4. `countConfirmedByChannel` 셋째 인자 `window` 는 lint `no-unused-vars` 를 피하려고 본문 첫 줄 `void window;` 로 쓴다. 같은 저장소 `sale-screens.tsx:59` 의 `void input.store;` 와 같은 관습이다.
  5. `KstDayWindow` 는 `count-by-channel.ts` 에서 export 하고 `launch-checklist.ts` 가 `import type` 상대 경로로 가져온다. 타입만이라 런타임 import 가 생기지 않는다.
- 남은 위험: 위 1 의 인수 시험 실패 세 건. 이름 바꾸기가 열일곱 파일에 걸쳐 한 batch 에 묶인다(쪼개면 중간 commit 이 타입 검사에서 깨진다). 인수 시험 경로는 `typecheck`·`lint` 범위 밖이라 인수 시험 쪽 누락은 게이트가 못 잡는다.
- 게이트 배정 검사: `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(형식 밖)를 냈다. task 의 V 줄이 `V1 [static]:` 꼴이라 스크립트 정규식(`V1:`)이 읽지 못한다. 판정을 한 것이 아니므로 통과로 세지 않고 손으로 확인했다. V1~V5 가 모두 4절 표에 있고 게이트 값은 `static`·`integration`·`widget` 뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 인수 시험 `start-checkout.test.ts` 116·156·189행의 `saleContextFor({ globalLaunch })` 가 이름 바꾸기 뒤 무시되어 base 대비 실패 3건이 생길 수 있음 | QA(인수 시험 수정) 또는 사람(이 PR 에 한 단어 수정 예외를 허용할지) | QA 가 세 호출의 키를 `salesOpen` 으로 바꾸는 후속 또는 사람의 예외 허용. 정해지기 전에는 PR 본문 V4 표에 원인과 함께 적는다 |
| base 의 `overseasSales`·`OVERSEAS_SALES`·`overseas_closed` 가 ADR-0012 6절 `SaleContext`(칸 하나 `salesOpen`)와 공존함 | TASK-14 | `salesOpen` 판정으로 합쳐 `overseasSales` 를 없앨지 TASK-14 가 정한다. 이 task 는 두 칸을 그대로 둔다 |
| base 의 체크리스트 항목 이름(`이니시스 해외카드 특약 승인`·`해외 결제 켜기 배포`)과 `checkOverseasSalesReadiness` 가 ADR-0015 6절(`엑심베이 가맹 승인과 운영 채널 키`·`엑심베이 결제 열기`)과 다름 | TASK-15 | 항목 이름과 판정을 ADR 에 맞출지 TASK-15 가 정한다. `EXIMBAY_OPEN_PREREQUISITES` 는 빈 배열 스텁이다 |

## 1. 가정·전제

- A1: epic root 가 main 의 ADR-0022 구현을 담고 있다. `git log --oneline --grep "Merge pull request #273" origin/epic/global-launch` 가 `f8a2b4f6` 한 줄을 낸다. V1 통과이므로 멈추지 않는다.
- A2: 새 심볼의 몸체는 타입 기본값이다. 기존 심볼의 동작은 바꾸지 않는다. `isLocaleEnabled(locale, env?)`·`isGlobalLaunchEnabled(env?)` 는 선택 인자를 받기만 하고 몸체는 그대로 둔다(`void env;`). env 를 읽는 판정은 TASK-13 이다.
- A3: 이름 바꾸기는 값을 보존한다. 시험 진입점은 `salesOpen` 기본 true 이고 `GLOBAL_LAUNCH` 환경값을 켜는 줄도 지금처럼 `salesOpen !== false` 일 때 켠다(`sale-screens.tsx:60`·`locale-screens.tsx:72`). 이 켜기 조건을 다시 정하는 일은 TASK-14 몫이다.
- A4: `access-country-source.ts` 는 이 PR 전과 같은 `isGlobalLaunchEnabled()` 값을 `salesOpen` 칸에 넘긴다. TASK-14 가 `isGlobalSalesOpen()` 으로 바꾼다.
- A5: `server/paid-sale/paid-sale-gate.ts` 의 `globalLaunch` 매개변수 이름은 바꾸지 않는다. V2 의 0줄 검사 범위 밖이고 호출 방식 전환은 TASK-14 가 한다. 호출부는 `saleContext.salesOpen` 을 위치 인자로 넘긴다.
- A6: `SaleOffer` 의 `unavailable` reason 은 `SaleUnavailableReason` 타입 별칭(`sale-offer.ts:25`)에 있다. 여기에 `"locale_closed"` 를 더한다. reason 을 철저 분기하는 곳은 없다(`.reason` 사용처를 확인했다). 타입 오류가 나지 않는다.
- A7: 새 화면을 띄우는 task 도 결함 수정 task 도 아니라서 컨테이너 대안 표와 근본 원인 표는 두지 않는다.
- A8: 인수 시험(`test/acceptance/**`·`integration_test/acceptance/**`)과 `deploy-checklist.md`·`ultra.config.json`·CI workflow 는 건드리지 않는다.

## 2. 영향 파일

모든 경로를 Read 또는 Grep 으로 실재 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/config.ts` | 수정 | `SwitchEnv` 타입과 `isGlobalSalesOpen(env?)`(false)·`GlobalLaunchConfigError`·`assertGlobalLaunchConfig(env?)`(아무것도 안 함) 신설. `isLocaleEnabled`(57행)·`isGlobalLaunchEnabled`(47행)는 선택 인자 `env?` 만 받고 몸체 유지 | read, qmd |
| `apps/web/server/global-launch/sale-offer.ts` | 수정 | batch 1: `SaleUnavailableReason`(25행)에 `"locale_closed"` 추가와 `isPaidSaleOpenFor`(false)·`paidEntryOpenForLocale`(false) 스텁. batch 2: `SaleContext.globalLaunch`(13행)·`saleContextFor` 입력(70행)과 대입(77행)·`resolveSaleOffer`(95행)·주석(15행)을 `salesOpen` 으로 | read, qmd |
| `apps/web/server/global-launch/access-country-source.ts` | 수정 | 22행 칸 이름을 `salesOpen` 으로. 값은 `isGlobalLaunchEnabled()` 그대로 | read, qmd |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | 211행 `saleContext.globalLaunch` 와 240행 `unknownAccessOffer` 의 같은 칸을 `salesOpen` 으로 | read, qmd |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 127행 `saleContext.globalLaunch` 를 `salesOpen` 으로 | read, qmd |
| `apps/web/components/global-launch/__tests__/sale-screens.tsx` | 수정 | 6행 주석·`SaleScreenInput`(33)·`applySaleInput`(60·64)·`startCheckoutForTest`(95·103)·`CheckoutFlowScreenInput`(129)·`checkoutFlowScreenElement` 전달(143·155)의 `globalLaunch` 를 `salesOpen` 으로 | read, qmd |
| `apps/web/components/global-launch/__tests__/locale-screens.tsx` | 수정 | `LocalePageInput`(67)·`localePageElement`(72·79·81·83·85·87)의 `globalLaunch` 를 `salesOpen` 으로. `EntryRequestInput`(173)과 `entryResponseForTest`(182)는 그대로 | read, qmd |
| `apps/web/components/open-step/__tests__/premium-screens.tsx` | 수정 | `CheckoutScreenInput`(38)·`checkoutScreenElement` 안 `saleContextFor` 입력(77)과 칸 주석(37)의 `globalLaunch` 를 `salesOpen` 으로 | read, qmd |
| `apps/web/scripts/lib/launch-checklist.ts` | 수정 | `EXIMBAY_OPEN_PREREQUISITES`(빈 배열)·`eximbayOpenedAtOf`(null)·`ninetyDayWindowOf`(`{ firstDay: "", days: 0 }`) 스텁과 `checkLaunchReadiness`(107행) 둘째 인자 이름 `eximbayOpenedAt`. `GLOBAL_LAUNCH_CHECKLIST_ITEMS`·`GlobalLaunchChecklistItem`·판정은 불변 | read, qmd |
| `apps/web/server/purchases/count-by-channel.ts` | 수정 | `KstDayWindow` export 와 `countConfirmedByChannel` 셋째 선택 인자 `window?`(미사용)와 `ChannelCount.purchases[].paidAt`(select 에 `paid_at` 추가 후 저장 문자열 그대로) | read, qmd |
| `apps/web/server/global-launch/__tests__/sale-offer.test.ts` | 수정 | 31·34·74~80·96·142·148·216~218·239~243행의 `globalLaunch` 를 `salesOpen` 으로(변수·`$` 제목 포함. V2 0줄 검사 대상) | read, qmd |
| `apps/web/server/global-launch/__tests__/unlock-checkout.test.ts` | 수정 | 36·58·71·96·111·124·139·152·164·177·190·195·208·220행 `saleContextFor` 칸 이름 | read, qmd |
| `apps/web/server/global-launch/__tests__/start-checkout.test.ts` | 수정 | 23·24·54·117·122행과 113행 시험 제목 문구 | read, qmd |
| `apps/web/server/global-launch/__tests__/match-cta-price.test.ts` | 수정 | 18·21·44~47·80·81행 | read, qmd |
| `apps/web/components/premium/__tests__/sale-checkout-form.test.tsx` | 수정 | 54행 `saleContextFor` 칸 이름 | read, qmd |
| `apps/web/app/__tests__/unlock-report-en-sale.test.ts` | 수정 | 113행 `saleContextFor` 칸 이름(`salesOpen: input.globalLaunch`). 환경값 `GLOBAL_LAUNCH` 를 켜는 helper 이름은 그대로 | read, qmd |
| `apps/web/components/global-launch/__tests__/offer-area-pages.test.tsx` | 수정 | 115·140·166행에서 진입점에 넘기는 키만 `salesOpen: globalLaunch` 로 | read, qmd |
| `apps/web/components/global-launch/__tests__/en-paywall-pages.test.tsx` | 수정 | 82행 `page.render` 에 넘기는 키만 | read, qmd |
| `apps/web/components/global-launch/__tests__/usd-reference-pages.test.tsx` | 수정 | 81행 `page.render` 에 넘기는 키만 | read, qmd |
| `apps/web/components/global-launch/__tests__/en-paywall-buyer-fields.test.tsx` | 수정 | 120·184행 `resultPageElement` 에 넘기는 키 | read, qmd |

**손대지 말 것**:

- `apps/web/server/paid-sale/paid-sale-gate.ts` 와 `__tests__/paid-sale-gate.test.ts`(`globalLaunch` 매개변수 이름 유지 A5)
- `apps/web/app/actions.ts:129`(`isGlobalLaunchEnabled()` 위치 인자)
- `apps/web/i18n/entry-locale.ts`(`entryRedirectLocation` 셋째 인자)
- `locale-screens.tsx` 의 `EntryRequestInput.globalLaunch`
- `apps/web/scripts/lib/launch-checklist.test.ts`: 실제 `deploy-checklist.md` 를 읽는 단위 시험이라 항목 이름을 바꾸지 않는다. `checkLaunchReadiness` 호출은 위치 인자라 인자 이름 바꾸기에 영향이 없다.
- `apps/web/server/purchases/__tests__/count-by-channel.test.ts`: `id`·`count`·`refunded` 만 단언하므로 `paidAt` 추가에 깨지지 않는다.
- `apps/web/lib/__tests__/enabledLocales.test.ts`: `isLocaleEnabled("en")` 를 한 인자로만 부르므로 선택 인자 추가에 영향이 없다.
- 인수 시험 전부와 `deploy-checklist.md`·`ultra.config.json`·CI workflow
- `overseasSales`·`OVERSEAS_SALES`·`overseas_closed`·`checkOverseasSalesReadiness`: base 에만 있는 심볼로 TASK-14·15 소관이다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | ADR 6절 새 심볼을 타입 기본값 스텁으로 둔다(동작 불변) | `apps/web/i18n/config.ts` `apps/web/server/global-launch/sale-offer.ts` `apps/web/server/purchases/count-by-channel.ts` `apps/web/scripts/lib/launch-checklist.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` |
| 2 | 판매 판정 칸 `globalLaunch` 를 `salesOpen` 으로 바꾼다(운영 호출부·시험 진입점·단위 시험. 값 불변) | `apps/web/server/global-launch/sale-offer.ts` `apps/web/server/global-launch/access-country-source.ts` `apps/web/app/[locale]/result/[id]/page.tsx` `apps/web/app/[locale]/match/[id]/page.tsx` `apps/web/components/global-launch/__tests__/sale-screens.tsx` `apps/web/components/global-launch/__tests__/locale-screens.tsx` `apps/web/components/open-step/__tests__/premium-screens.tsx` `apps/web/server/global-launch/__tests__/sale-offer.test.ts` `apps/web/server/global-launch/__tests__/unlock-checkout.test.ts` `apps/web/server/global-launch/__tests__/start-checkout.test.ts` `apps/web/server/global-launch/__tests__/match-cta-price.test.ts` `apps/web/components/premium/__tests__/sale-checkout-form.test.tsx` `apps/web/app/__tests__/unlock-report-en-sale.test.ts` `apps/web/components/global-launch/__tests__/offer-area-pages.test.tsx` `apps/web/components/global-launch/__tests__/en-paywall-pages.test.tsx` `apps/web/components/global-launch/__tests__/usd-reference-pages.test.tsx` `apps/web/components/global-launch/__tests__/en-paywall-buyer-fields.test.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` |

batch 1 상세(파일 4개 순수 추가):

- `config.ts`: `export type SwitchEnv = Readonly<Record<string, string | undefined>>;`. `isGlobalSalesOpen(env?: SwitchEnv): boolean { void env; return false; }`. `GlobalLaunchConfigError`(`EnabledLocalesError` 와 같은 모양으로 `name` 지정). `assertGlobalLaunchConfig(env?: SwitchEnv): void { void env; }`. `isLocaleEnabled(locale, env?)`·`isGlobalLaunchEnabled(env?)` 는 `void env;` 한 줄만 더하고 몸체(`process.env.GLOBAL_LAUNCH`·`enabledLocales()`)는 그대로 둔다. `process.env.GLOBAL_LAUNCH` 는 글자 그대로 둔다(Next 가 빌드 때 값을 치환한다. 156행 주석). 두 함수 위 주석에 "env 를 읽는 판정은 TASK-13"이라고 한 줄 적는다.
- `sale-offer.ts`: `SaleUnavailableReason` 에 `"locale_closed"`. `isPaidSaleOpenFor(ctx: SaleContext, product: PremiumProduct): boolean { void ctx; void product; return false; }`. `paidEntryOpenForLocale(locale: AppLocale, salesOpen: boolean): boolean { void locale; void salesOpen; return false; }`. 이 batch 는 `SaleContext` 칸 이름을 건드리지 않는다.
- `count-by-channel.ts`: `export interface KstDayWindow { firstDay: string; days: number }`. 시그니처 `(db, channel, window?: KstDayWindow)` 와 본문 첫 줄 `void window;`. select 에 `paid_at` 을 더하고 `ChannelRow.paid_at: string`. `purchases` 항목에 `paidAt: row.paid_at`. `purchases.paid_at` 은 `text not null` 이라(`migrations/0001_init.sql:44` `0006_fortune_calendar.sql:19`) 빈 값 분기를 두지 않는다. 정렬 `order by julianday(paid_at), id` 는 그대로 둔다.
- `launch-checklist.ts`: `import type { KstDayWindow } from "../../server/purchases/count-by-channel";`. 이 파일이 이미 `../../server/time` 을 상대 경로로 가져오는 것과 같은 방식이고 `import type` 이라 런타임에 `@/` 별칭을 끌어오지 않는다. `export const EXIMBAY_OPEN_PREREQUISITES: readonly GlobalLaunchChecklistItem[] = [];`. `eximbayOpenedAtOf(items: readonly ChecklistItem[]): Date | null { void items; return null; }`. `ninetyDayWindowOf(eximbayOpenedAt: Date): KstDayWindow { void eximbayOpenedAt; return { firstDay: "", days: 0 }; }`. `checkLaunchReadiness(items, eximbayOpenedAt)` 로 인자 이름만 바꾸고 `readinessOf(REQUIRED_BEFORE_LAUNCH, items, eximbayOpenedAt)` 로 전달한다.
- 새 테스트 파일은 두지 않는다. 이 batch 는 경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정을 새로 쓰거나 고치지 않는다. 몸체가 전부 타입 기본값이고 `paidAt` 은 NOT NULL 열을 그대로 옮긴다. 새 심볼의 실제 판정은 QA 의 TC-global-launch-007·052·053·054 가 TASK-13·14·15 에서 받는다.

batch 2 상세(파일 17개 기계적 이름 바꾸기):

- 한 commit 으로 묶는 예외다. 쪼개면 중간 commit 에서 시험 진입점과 호출부가 서로 다른 칸 이름을 써서 `typecheck` 와 단위 시험이 깨진다. 모든 변경이 `globalLaunch` 를 `salesOpen` 으로 바꾸는 한 단어 치환이고 줄 수는 합쳐 150줄 안팎이다.
- V2 0줄 검사 범위(`apps/web/server/global-launch` 전체 `__tests__` 포함 `sale-screens.tsx` `premium-screens.tsx`)는 변수명·제목·주석까지 모두 바꾼다. `it.each` 의 `$globalLaunch` 제목 보간은 `$salesOpen` 으로 바꾸고 객체 키와 구조 분해 이름도 같이 바꾼다.
- 범위 밖 시험(`offer-area-pages`·`en-paywall-pages`·`usd-reference-pages`·`en-paywall-buyer-fields`·`unlock-report-en-sale`·`sale-checkout-form`)은 진입점과 `saleContextFor` 에 넘기는 키만 바꾼다. 환경값 `GLOBAL_LAUNCH` 를 켜는 데 쓰는 helper 지역 변수 `globalLaunch` 는 두어 diff 를 줄인다. 예: `page.render({ locale, country, id, salesOpen: globalLaunch })`.
- `sale-offer.ts` 주석(15행)은 "영어판 스위치(`globalLaunch`)가 켜졌을 때만 뜻이 있다"를 "판매 스위치(`salesOpen`)가 켜졌을 때만 뜻이 있다"로 고친다. `resolveSaleOffer` 는 `!ctx.salesOpen` 이면 국내 KRW 로 지금과 같이 판다.
- `access-country-source.ts` 는 `salesOpen: isGlobalLaunchEnabled()` 로 둔다.
- batch 끝에서 Grep 으로 `globalLaunch` 를 `apps/web/server/global-launch` `sale-screens.tsx` `premium-screens.tsx` 에 돌려 0줄을 확인한다. `locale-screens.tsx` 에는 `EntryRequestInput` 의 173·182행 두 줄만 남는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `git fetch origin` 뒤 `git log --oneline --grep "Merge pull request #273" origin/epic/global-launch`. 이 문서를 쓸 때 `f8a2b4f6` 한 줄을 확인했다. batch 1 착수 때 한 번 더 돌린다 | `git fetch origin` 뒤 `git log --oneline --grep "Merge pull request #273" origin/epic/global-launch` 가 한 줄 이상을 낸다(base 가 ADR-0022 구현을 담는다). 내지 않으면 다른 V 를 하지 않고 멈춘다. |
| V2 | 1 | static | V 문구의 첫 `rg` 명령이 열 이름(`isGlobalSalesOpen` `assertGlobalLaunchConfig` `GlobalLaunchConfigError` `SwitchEnv` `isPaidSaleOpenFor` `paidEntryOpenForLocale` `EXIMBAY_OPEN_PREREQUISITES` `eximbayOpenedAtOf` `ninetyDayWindowOf` `KstDayWindow`)을 모두 낸다 | `rg -n "export (function\|const\|class\|interface\|type) (isGlobalSalesOpen\|assertGlobalLaunchConfig\|GlobalLaunchConfigError\|SwitchEnv\|isPaidSaleOpenFor\|paidEntryOpenForLocale\|EXIMBAY_OPEN_PREREQUISITES\|eximbayOpenedAtOf\|ninetyDayWindowOf\|KstDayWindow)\b" apps/web` 가 열 이름을 모두 낸다. `rg -n "globalLaunch" apps/web/server/global-launch apps/web/components/global-launch/__tests__/sale-screens.tsx apps/web/components/open-step/__tests__/premium-screens.tsx` 가 0 줄이다(`locale-screens.tsx` 의 `EntryRequestInput.globalLaunch` 는 남는다). |
| V2 | 2 | static | V 문구의 둘째 `rg` 명령이 0줄이다. `locale-screens.tsx` 의 `EntryRequestInput.globalLaunch` 는 남는다 | `rg -n "export (function\|const\|class\|interface\|type) (isGlobalSalesOpen\|assertGlobalLaunchConfig\|GlobalLaunchConfigError\|SwitchEnv\|isPaidSaleOpenFor\|paidEntryOpenForLocale\|EXIMBAY_OPEN_PREREQUISITES\|eximbayOpenedAtOf\|ninetyDayWindowOf\|KstDayWindow)\b" apps/web` 가 열 이름을 모두 낸다. `rg -n "globalLaunch" apps/web/server/global-launch apps/web/components/global-launch/__tests__/sale-screens.tsx apps/web/components/open-step/__tests__/premium-screens.tsx` 가 0 줄이다(`locale-screens.tsx` 의 `EntryRequestInput.globalLaunch` 는 남는다). |
| V3 | 1 | static | 게이트 래퍼 한 줄이 CIC-0001 다섯 명령(install·test(acceptance 제외)·typecheck·lint·build)을 순서대로 돌려 종료 0 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline` `corepack pnpm test --exclude '**/acceptance/**'` `corepack pnpm typecheck` `corepack pnpm --filter @crossfate/web lint` `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. |
| V3 | 2 | static | 같은 래퍼. batch 2 는 시험 파일 열둘의 타입 오류(초과 속성)를 `typecheck` 가 걸러 낸다 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline` `corepack pnpm test --exclude '**/acceptance/**'` `corepack pnpm typecheck` `corepack pnpm --filter @crossfate/web lint` `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. |
| V4 | 2 | integration | base 사본(임시 worktree)과 이 PR 에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌려 파일 단위 통과/실패 표를 PR 본문에 적는다. 이름 바꾸기로 바뀌는 것은 `integration_test/acceptance/global-launch/start-checkout.test.ts` 세 시험이다(N.3) | CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)을 base 와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에 통과하던 테스트가 하나도 실패하지 않는다. |
| V4 | 2 | widget | 같은 명령의 `test/acceptance/**`(jsdom) 결과. 이 경로에는 `globalLaunch` 키를 넘기는 호출이 없어(N.3) 이름 바꾸기 영향이 없어야 한다 | CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)을 base 와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에 통과하던 테스트가 하나도 실패하지 않는다. |
| V5 | 1 | static | 이 문서 N절(N.1·N.2)을 읽어 `isPaidSaleOpen`·`shouldOmitPaidOffer`·`paidCheckoutRejection` 호출 목록과 `config.ts`·`entry-locale.ts` 꼴 셋이 있는지 대조한다. 문서 자체가 산출물이다 | 구현 문서 N절에 `isPaidSaleOpen`·`shouldOmitPaidOffer`·`paidCheckoutRejection` 호출 목록(파일·줄·동적/정적)과 main 의 `config.ts`·`entry-locale.ts` 꼴(ADR-0014 N절이 묻는 셋: 지난 판 `enabledLocales()` 의 GLOBAL_LAUNCH 더하기가 있는가 `isGlobalLaunchEnabled` 가 인자를 받는가 `entryRedirectLocation` 이 ko 에 null 인가)이 있다. |

V4 의 판정 원칙: V4 는 이 PR 이 base 의 통과를 깼는지 본다. 깬 것이 N.3 의 세 시험뿐이고 원인이 칸 이름 하나임을 PR 본문 표에 적는다. 그 세 시험이 base 에서도 실패했다면 영향이 없다. base 에서 먼저 돌려 확인한다.

## 5. 리스크·트레이드오프

- 리스크: 이름 바꾸기 누락. 운영 코드와 단위 시험은 `apps/web/tsconfig.json`(`**/*.ts`·`**/*.tsx`)이 시험 파일까지 포함하므로 `typecheck` 가 초과 속성으로 잡는다. 인수 시험 경로는 tsconfig 밖이라 타입이 안 잡히고 런타임에 undefined 로 조용히 어긋난다(N.3).
  - 대응: batch 2 마지막에 Grep 으로 `globalLaunch` 를 apps/web 전체에 돌려 남은 줄을 N.3 의 허용 목록과 대조한다. 허용 목록은 `locale-screens.tsx` 의 `EntryRequestInput`·`entry-locale.ts`·`paid-sale-gate.ts` 와 그 시험·`actions.ts` 의 위치 인자·지역 변수 이름만 남은 시험이다.
- 리스크: 공용 심볼 fan-in. `saleContextFor` 와 `SaleContext` 의 호출처가 다섯을 넘는다. Grep 으로 센 값은 다음과 같다. `saleContextFor` 운영 호출 1(`access-country-source.ts:19`). 시험 진입점 3곳(`sale-screens.tsx:61·100` `premium-screens.tsx:74`). 단위 시험 파일 6개(`sale-offer` `unlock-checkout` `start-checkout` `match-cta-price` `sale-checkout-form` `unlock-report-en-sale`). 인수 시험 파일 1개(`start-checkout.test.ts` 세 호출). `SaleContext` 타입을 받는 `start-checkout.ts:30` 과 `unlock-checkout.ts:43` 은 칸 이름을 직접 읽지 않고 `resolveSaleOffer` 에만 넘긴다. `.globalLaunch` 를 직접 읽는 곳은 결과 페이지 2곳(211·240행)과 궁합 페이지 1곳(127행)이다.
  - 대응: 호환 별칭 없이 한 batch 에서 모두 바꾼다. 칸 하나의 이름 바꾸기이고 `typecheck` 가 누락을 막는다. graphify skip 사유: 이 worktree 에서 graphify MCP 가 막혀 Grep 으로 호출처를 직접 세었다. 대조군으로 `paidCheckoutRejection` 을 같은 방식으로 세어 운영 호출 1곳과 시험 1파일을 얻었고 N.1 의 목록과 일치한다.
  - 같은 방식으로 센 나머지: `countConfirmedByChannel` 호출처는 단위 시험 1파일과 인수 시험 1파일이다. `checkLaunchReadiness` 호출처는 단위 시험뿐이다. `paidAt` 칸의 소비자는 없다.
- 리스크: `checkLaunchReadiness` 둘째 인자 이름이 뜻과 어긋난다(판정 요약 3). 대응은 이름만 바꾸고 판정과 JSDoc 은 건드리지 않는 것이다. TASK-15 가 함수를 ADR 대로 다시 정의한다.
- 리스크: `isLocaleEnabled`·`isGlobalLaunchEnabled` 의 `void env;` 는 선택 인자를 받고도 읽지 않는다. 후속 task 가 스텁을 동작으로 오해할 수 있다. 대응은 batch 1 상세의 "TASK-13 이 읽는다" 주석 한 줄이다.
- 트레이드오프: batch 2 는 파일 17개를 한 commit 에 담아 5개 상한을 넘는다. 쪼개고 중간 commit 마다 호환 별칭을 두는 쪽은 V2 가 막는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit 사유)`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다. 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static `git log --grep "Merge pull request #273" origin/epic/global-launch` 가 `f8a2b4f6` 를 냄<br>V2 첫 `rg`(열 이름 export)는 코드 반영, 게이트 미실행(batch 2 와 함께 확인) · satisfied: not-yet<br>V3 미충족 · static 게이트 래퍼 `GATE_VERIFY_RESULT=red` (test 1건 실패: `scripts/ops/count-purchases-by-channel.test.mjs:75`, 이유는 N 아래 scope 충돌) · typecheck·lint·build·install 은 통과<br>V5 해당 없음(batch 1 이 N절을 건드리지 않음) | skip: 이 worktree 에서 graphify MCP 가 훅으로 막혔다(`isGlobalLaunchEnabled` 호출 시도). 선택 인자만 더해 기존 호출은 호환이고 typecheck 통과로 갈음 | 해당 없음(새 테스트 없는 스텁 batch) | 새 테스트 없음(몸체가 타입 기본값이고 판정을 새로 쓰지 않음)<br>scope 충돌: `ChannelCount.purchases[].paidAt` 을 더하면(값이 저장 문자열이든 빈 문자열이든) batch 밖 `scripts/ops/count-purchases-by-channel.mjs`(90행 매핑)와 `.test.mjs`(55~58행 기대값)의 `toEqual` 이 깨진다. 본 문서 5절은 `paidAt` 소비자가 없다고 적었으나 이 `.mjs` 사본이 있다<br>주석 문체: 직역·의인화·자리 0건 |
| 1 후속(메인) | V3 충족 · static 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`(커밋 40920250 직전 트리) | 해당 없음 | 해당 없음 | 위 scope 충돌을 메인이 선택지 (a)로 풀었다. `scripts/ops/count-purchases-by-channel.mjs` 매핑에 `paidAt: ""` 를 더하고 `.test.mjs` 기대값 두 줄에 같은 칸을 더해 TS 함수와 끝 JSON 의 꼴을 맞췄다. `paidAt` 값은 3절 상세의 `row.paid_at` 대신 task 2절이 허용한 빈 문자열로 뒀다(SQL 을 바꾸지 않아 동작 불변을 더 좁게 지킨다)<br>테스트: 기존 `scripts/ops/count-purchases-by-channel.test.mjs` 의 기대값만 고침(새 테스트 없음)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · static Grep `globalLaunch` 가 `apps/web/server/global-launch` 와 `sale-screens.tsx`·`premium-screens.tsx` 에서 0줄. `locale-screens.tsx` 는 `EntryRequestInput` 173·182행만 남음<br>V3 충족 · static `gate_verify.sh --base origin/epic/global-launch` 가 `GATE_VERIFY_RESULT=green checks=5`<br>V4 미충족 · integration `gate_verify.sh --only integration_test/acceptance/global-launch/start-checkout.test.ts` 가 red(5건 중 3건 실패, 판정 요약 1·N.3 예측과 같음: `saleContextFor({ globalLaunch })` 가 무시되어 `ready` 1000원이 나옴). base 와의 비교는 안 돌림(임시 worktree 에서 러너를 직접 부를 수 없음). 인수 시험은 QA 몫이라 고치지 않음 · satisfied: not-yet<br>V4 widget(`test/acceptance/**`) 미실행 — 이 batch 에서 래퍼로 따로 돌리지 않음 | skip: `.planning/graphify-out/graph.json` 이 이 worktree 에 없다(`get_neighbors` 가 graph.json not found). Grep 으로 호출처를 센 값은 5절과 같다. 호환 별칭 없이 한 batch 에서 모두 바꿨고 `typecheck` 가 초과 속성 누락을 막는다 | 해당 없음(이름 바꾸기만, 판정을 새로 쓰지 않음) | 새 테스트 없음(값·동작 불변의 이름 바꾸기이고 기존 단위 시험의 키 이름만 바꿈)<br>테스트: 키 이름만 고친 기존 시험 열 파일 — `apps/web/server/global-launch/__tests__/sale-offer.test.ts` `unlock-checkout.test.ts` `start-checkout.test.ts` `match-cta-price.test.ts`, `apps/web/components/premium/__tests__/sale-checkout-form.test.tsx`, `apps/web/app/__tests__/unlock-report-en-sale.test.ts`, `apps/web/components/global-launch/__tests__/offer-area-pages.test.tsx` `en-paywall-pages.test.tsx` `usd-reference-pages.test.tsx` `en-paywall-buyer-fields.test.tsx`. 결함 종류: 칸 이름 바꾸기 추종(단언 기대값은 그대로)<br>주석 문체: 직역·의인화·자리 0건 |

V4 base 비교(메인, 커밋 df2bc6eb 기준): base 는 `git worktree add --detach .worktrees/wt-global-launch-TASK-0f-base origin/epic/global-launch`(0fce68d9)에 설치한 뒤 같은 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 으로 돌렸다.

| 판 | 전체 | 통과 | 실패 | 실패 testcase |
|---|---|---|---|---|
| base 0fce68d9 | 821 | 820 | 1 | TC-epic-20261102-040 ko 처리방침 GA4 절 밖 본문 골든 |
| 이 PR df2bc6eb | 821 | 817 | 4 | 위 1건 + TC-global-launch-020 EU·영국 결제 시작 거절 + TC-global-launch-033 엑심베이 키 없는 설정의 국내 채널 결제 시작 + TC-global-launch-033 해외 결제 스위치가 꺼진 해외 접속 |

- 새로 깨진 세 건은 모두 `integration_test/acceptance/global-launch/start-checkout.test.ts` 다. 116·156·189행이 `saleContextFor` 에 옛 칸 이름 `globalLaunch: true` 를 넘겨 `salesOpen` 이 undefined 가 되고 판매 제안이 국내 KRW 로 떨어진다.
- 결정 기록(시험 수정 요청): 이 시험은 QA 소유이고 이 task 가 의도해 바꾼 칸 이름(ADR-0012 6절 `SaleContext.salesOpen`, context `TASK-0f.md` 2절 원문 "지난 판의 globalLaunch 칸을 이 이름으로 바꾼다")의 옛 이름을 쓴다. 구현은 ADR 대로 두고 호환 별칭은 V2(0줄)가 막는다. 그래서 구현을 고치지 않고 시험 수정을 요청한다.
- 탐침 결과: 세 줄의 `globalLaunch: true` 만 `salesOpen: true` 로 바꾸면 `corepack pnpm test integration_test/acceptance/global-launch/start-checkout.test.ts` 가 5건 모두 통과한다. 탐침은 Edit 로 되돌렸고 커밋하지 않았다.
- 리뷰가 더 짚은 곳: `integration_test/acceptance/global-launch/checkout-price.test.ts:69·80·82` 와 `eximbay-settle.test.ts:148` 도 시험 진입점에 옛 칸 `globalLaunch: false` 를 넘긴다. 이 칸은 이제 무시돼 `salesOpen` 기본값 true 로 돈다. KR·ko 접속이라 판매 제안이 같아 지금은 통과하지만 시험이 뜻한 판(판매 스위치 꺼짐)을 보지 않으므로 같은 시험 수정 요청에 넣는다.
- `paidAt` 의 빈 문자열은 자리만 잡은 값이다. 저장된 결제 시각을 읽기 전에는 ops 스크립트 출력의 `paidAt` 을 집계에 쓰지 않는다.
- base 부터 실패한 TC-epic-20261102-040 은 이 PR 이 건드린 파일과 무관하다(처리방침 골든).

- 결정 기록 (2026-11-06, 하네스): `integration_test/acceptance/global-launch/start-checkout.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-16(PR #402)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-16 -->

## N. Notes

### N.1 `isPaidSaleOpen`·`shouldOmitPaidOffer`·`paidCheckoutRejection` 호출 목록 (V5, ADR-0012 3절 리스크)

base `0fce68d9` 에서 `apps/web` 을 Grep 한 전수다. 정의는 `apps/web/server/paid-sale/paid-sale-gate.ts` 한 파일이다. 동적/정적은 ADR-0012 2절 경계를 따른다. 동적은 요청마다 접속 나라를 읽는 곳이고 정적은 빌드나 ISR 로 그리는 곳이다.

| 구분 | 파일:줄 | 심볼 | 내용 | 동적/정적 |
|---|---|---|---|---|
| 정의 | `server/paid-sale/paid-sale-gate.ts:9` | `isPaidSaleOpen(locale, globalLaunch = false)` | ko 는 늘 true 이고 en 은 `globalLaunch` 일 때만 true | 해당 없음 |
| 정의 | `server/paid-sale/paid-sale-gate.ts:16` | `shouldOmitPaidOffer(locale, purchased, globalLaunch = false)` | `!purchased && !isPaidSaleOpen(...)` | 해당 없음 |
| 정의 | `server/paid-sale/paid-sale-gate.ts:20` | `paidCheckoutRejection(locale, globalLaunch = false)` | 닫힌 언어면 `{ error: "paid_locale_closed" }` | 해당 없음 |
| 정의 안 호출 | `server/paid-sale/paid-sale-gate.ts:17`·`:24` | `isPaidSaleOpen` | 위 두 함수가 부른다 | 해당 없음 |
| 운영 호출 | `app/[locale]/result/[id]/page.tsx:211` (import `:15`) | `shouldOmitPaidOffer(locale, purchased, saleContext.globalLaunch)` | `saleContext` 는 같은 파일 `:203` 의 `getSaleContext(reportLocale)` 가 만든다 | 동적. `getSaleContext` 가 `headers()` 로 접속 나라를 읽고(`access-country-source.ts:15`) 이 페이지에 `dynamic`·`generateStaticParams` 선언이 없다 |
| 운영 호출 | `app/[locale]/match/[id]/page.tsx:127` (import `:66`) | `shouldOmitPaidOffer(locale, purchase !== null, saleContext.globalLaunch)` | `saleContext` 는 `:124` 의 `getSaleContext(reportLocale)` | 동적. 위와 같은 근거 |
| 운영 호출 | `app/actions.ts:129` (import `:23`) | `paidCheckoutRejection(formData.get("locale"), isGlobalLaunchEnabled())` | 서버 액션 `unlockReport` 맨 앞. 여기서는 `SaleContext` 를 만들지 않고 환경 스위치만 넘긴다. 뒤 `:172~182` 에서 `getSaleContext(locale)` 를 불러 판매 제안을 정한다 | 동적(요청마다 도는 서버 액션). 이 호출은 `SaleContext` 없이 스위치 값만 쓴다 |
| 주석만 | `server/result-view/assemble.ts:18` | `shouldOmitPaidOffer` | 주석 언급 | 해당 없음 |
| 시험 | `server/paid-sale/__tests__/paid-sale-gate.test.ts` 4~6(import)·11~14·18~27·33~36·41·46~48·52~56·62~76행 | 세 함수 | 단위 시험. 위치 인자 `globalLaunch` 로 부른다 | 해당 없음 |

- 정적 페이지 호출은 0건이다. base 에는 ADR-0021·0023 이 말한 정적 페이지 결제 진입 자리가 위 세 함수를 부르는 곳이 없다. `[locale]/page.tsx:31` 은 `force-dynamic` 이다. `generateStaticParams` 를 가진 페이지(`[locale]/layout.tsx:19` `type/[slug]:43` `guides` `system` `compare`)에서는 이 세 함수와 `getSaleContext` 를 부르지 않는다. `getSaleContext` 호출은 위 두 페이지와 `actions.ts:172` 뿐이다.
- `SaleContext` 를 만드는 자리는 동적 페이지 둘(결과·궁합)과 서버 액션 한 곳(`actions.ts:172~182`)이다. TASK-14 가 바꿀 대상은 이 세 자리와 `actions.ts:129` 의 스위치 직접 읽기다. `actions.ts:129` 는 `SaleContext` 가 없으므로 `paidEntryOpenForLocale(locale, isGlobalSalesOpen())` 쪽이 후보다. 최종 판단은 TASK-14 가 한다.

### N.2 main 의 `config.ts`·`entry-locale.ts` 꼴 (V5, ADR-0014 N절이 묻는 셋)

base 가 main 을 합친 뒤의 실제 파일이다.

| 질문 | 답 | 근거 |
|---|---|---|
| 지난 판 `enabledLocales()` 가 `GLOBAL_LAUNCH=on` 이면 en 을 더하는가 | 더한다. `ENABLED_LOCALES` 파싱 결과에 en 이 없고 `GLOBAL_LAUNCH` 가 `"on"` 이면 en 을 끼워 넣는다 | `apps/web/i18n/config.ts:158~163`(`launch` 판정 `:160` 더하기 `:161~162`) 주석 `:155` |
| `isGlobalLaunchEnabled` 가 인자를 받는가 | 받지 않는다. `(): boolean` 이고 `process.env.GLOBAL_LAUNCH === "on"` 만 본다. `isLocaleEnabled(locale)` 도 인자가 하나다 | `apps/web/i18n/config.ts:47~49`·`:57~61` |
| `entryRedirectLocation` 이 ko 에 null 인가 | null 이다. 한국어로 고른 접속은 이동하지 않는다(ADR-0022). 셋째 인자 `globalLaunch: boolean` 은 영어판 스위치 값이고 꺼져 있으면 null | `apps/web/i18n/entry-locale.ts:44~62`(ko 는 `:58~59` 스위치 꺼짐은 `:49`) |

- 관련 사실: `localePath(locale, path)` 는 `GLOBAL_LAUNCH` 가 켜지면 ko 에도 `/ko` 접두어를 붙인다(`config.ts:67~71`). `entryRedirectLocation` 이 ko 를 이동시키지 않아도 문서 주소는 `/ko…` 를 낸다. 접두어 없는 한국어 주소는 `next.config` 가 쓰는 기본 언어 rewrite(`defaultLocaleRewrites` `config.ts:94`)가 `/ko` 아래로 돌린다.
- context 5절과 달라진 곳: 첫째 `entryRedirectLocation` 이 ko 에 `/ko…` 를 내지 않고 null 이다(PR #273 `f8a2b4f6` 반영). 둘째 `enabledLocales`·`isGlobalLaunchEnabled`·`isLocaleEnabled` 는 5절과 같다. 셋째 5절에 없는 base 심볼이 있다. `SaleContext.overseasSales`·`OVERSEAS_SALES_ENV`·`isOverseasSalesEnabled`(`sale-offer.ts:18·32·38`)와 `SaleUnavailableReason` 의 `overseas_closed`(`:25`)와 `OVERSEAS_PRICE_KRW`(`:52`)와 `launch-checklist.ts` 의 이름이 바뀐 체크리스트 항목(`이니시스 해외카드 특약 승인` `해외 결제 켜기 배포`)과 `checkOverseasSalesReadiness`(`:115`)다. 2026-11-01 사용자 결정(해외 결제를 KG이니시스 원화로)이 base 에 들어 있고 ADR 6절(2026-11-06 판)에는 없다. 이 task 는 이 심볼들을 건드리지 않는다.

### N.3 이름 바꾸기 영향 범위

`globalLaunch` 문자열을 쓰는 곳 전수(base Grep)다. 대문자 `GLOBAL_LAUNCH`·`isGlobalLaunchEnabled`·`globalLaunchOnConfig`·`globalLaunchMigrationFile` 은 다른 이름이다.

**고치는 곳(batch 2)**: 2절 표의 17파일.

**그대로 두는 곳**:

- `apps/web/i18n/entry-locale.ts:47·49` `entryRedirectLocation(url, acceptLanguage, globalLaunch)` 셋째 인자: 영어판 스위치(ADR-0014 6절 `EntryRequestInput.globalLaunch`)
- `apps/web/components/global-launch/__tests__/locale-screens.tsx:173·182` `EntryRequestInput.globalLaunch`
- `apps/web/server/paid-sale/paid-sale-gate.ts` 매개변수와 그 시험(A5)

**인수 시험이 `globalLaunch:` 를 이름 바뀔 심볼에 넘기는 곳(고치지 않음. QA 몫)**:

| 파일:줄 | 넘기는 대상 | 이름이 바뀐 뒤 | 결과 영향 |
|---|---|---|---|
| `integration_test/acceptance/global-launch/start-checkout.test.ts:116` | `saleContextFor({ country, locale, globalLaunch: true })` (EU·영국 304조합 시험) | `salesOpen` 이 undefined 라 `resolveSaleOffer` 가 모두 국내 KRW 로 판다 | `offer.kind !== "unavailable"` 불일치로 실패 예상 |
| `integration_test/acceptance/global-launch/start-checkout.test.ts:156` | `saleContextFor({ country, locale, globalLaunch: true, overseasSales: true })` (엑심베이 키 없는 환경의 해외 접속 US·null 영어 등) | 위와 같음 | 해외 갈래가 `OVERSEAS_PRICE_KRW` 를 기대하는데 국내 1000원이 나와 실패 예상 |
| `integration_test/acceptance/global-launch/start-checkout.test.ts:189` | `saleContextFor({ country, locale, globalLaunch: true, overseasSales: false })` | 위와 같음 | `sale_unavailable` 을 기대하는데 국내 판매로 `ready` 가 나와 실패 예상 |
| `integration_test/acceptance/global-launch/checkout-price.test.ts:69·80·82` | `checkoutScreenElement`·`startCheckoutForTest` 에 `globalLaunch: false`(국내 기준 화면) | 칸이 무시되어 기본 true 가 된다 | 접속이 KR·ko 라 `access: "kr"` 은 어느 쪽이든 국내 KRW 로 같다. 영향 없음 |
| `integration_test/acceptance/global-launch/eximbay-settle.test.ts:148` | `startCheckoutForTest(... country: "KR", locale: "ko", globalLaunch: false)` | 위와 같음 | KR·ko 라 국내 KRW 로 같다. 영향 없음 |
| `integration_test/acceptance/global-launch/entry-routing.test.ts:65` | `entryResponseForTest({ ... globalLaunch: false })` | 이름 유지(`EntryRequestInput`) | 영향 없음 |

- `test/acceptance/**` 에는 `globalLaunch:` 키를 진입점에 넘기는 호출이 없다. `globalLaunchOnConfig` 를 `vi.mock` 하는 줄만 있고 이는 다른 이름이다.
- `integration_test/acceptance/result-expectation-gap/support/english-context.ts:21·26·32` 의 `globalLaunch` 는 설정 대체 옵션(`isGlobalLaunchEnabled` 를 true 로 바꾸는 플래그)이고 진입점 칸과 무관하다.
- 인수 시험이 `globalLaunch` 키 없이 진입점을 부르는 곳은 기본값이 그대로 true 라 달라지지 않는다.

결론: 이 PR 이 base 대비 통과를 바꿀 수 있는 인수 시험은 `start-checkout.test.ts` 의 세 시험(116행을 담은 EU·영국 시험 하나, 156행의 033 해외 결제 시험, 189행의 033 해외 결제 꺼짐 시험)뿐이다. 이 세 시험이 base 에서 통과한다는 확인은 이 문서가 못 했다(게이트를 돌리지 않는다). 워커가 V4 에서 base 와 비교해 확정한다.
