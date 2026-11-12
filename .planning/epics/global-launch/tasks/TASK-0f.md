<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-06
last-reviewed: 2026-11-06
status: todo
epic-key: global-launch
task-id: TASK-0f
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0f.md
related:
  - .planning/epics/global-launch/tasks/TASK-0e.md
supersedes: null
superseded-by: null
---

# TASK-0f: 2026-11-06 S3 재실행 판 ADR-0012~0015 6절의 새 심볼을 타입 기본값 스텁으로 두고 시험 진입점의 globalLaunch 칸을 salesOpen 으로 바꾼다

## 1. 목적

- 연결되는 brief 능력 (Capability): S3 재실행(2026-11-06, Q-global-launch-23·24 답)이 ADR-0012~0015 6절에 더하거나 이름을 바꾼 심볼. 판매 스위치 `GLOBAL_SALES`, 스위치 판정의 env 인자, 판매 제안의 `locale_closed` 갈래, 엑심베이 결제 열기 체크리스트와 90일 구간(원문 사본 `context/TASK-0f.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA 가 새 TC(TC-global-launch-007·052·053·054)를 이 스텁 대상으로 써서 컴파일되고 assertion 으로 실패하게 할 수 있다. 시험 진입점은 `salesOpen?` 칸을 받고 지금 동작(판매 판정)은 이 PR 전과 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 새 심볼의 몸체는 타입 기본값이고 기존 심볼의 동작은 바꾸지 않는다.
  - `apps/web/i18n/config.ts`: `SwitchEnv`, `isGlobalSalesOpen(env?)`(false), `GlobalLaunchConfigError`, `assertGlobalLaunchConfig(env?)`(아무것도 하지 않음). `isLocaleEnabled(locale, env?)`·`isGlobalLaunchEnabled(env?)` 는 선택 인자만 받고 몸체는 그대로 둔다(env 를 읽는 판정은 TASK-13).
  - `apps/web/server/global-launch/sale-offer.ts`: `SaleContext.globalLaunch` 를 `salesOpen` 으로, `saleContextFor` 입력 칸도 `salesOpen` 으로 이름만 바꾼다. `resolveSaleOffer` 는 지금처럼 `ctx.salesOpen` 이 false 면 국내 KRW 다(판정 바꾸기는 TASK-14). `SaleOffer` 의 `unavailable` reason 타입에 `'locale_closed'` 를 더한다. `isPaidSaleOpenFor`(false)·`paidEntryOpenForLocale`(false) 스텁.
  - `apps/web/server/global-launch/access-country-source.ts`: 칸 이름만 `salesOpen` 으로. 값은 이 PR 전과 같은 `isGlobalLaunchEnabled()` 를 넘긴다(TASK-14 가 `isGlobalSalesOpen()` 으로 바꾼다).
  - 시험 진입점 `apps/web/components/global-launch/__tests__/sale-screens.tsx`·`locale-screens.tsx`, `apps/web/components/open-step/__tests__/premium-screens.tsx`: `SaleScreenInput`·`CheckoutScreenInput`·`startCheckoutForTest`·`CheckoutFlowScreenInput`·`LocalePageInput` 의 `globalLaunch?` 칸을 `salesOpen?`(기본 true)로 바꾼다. `EntryRequestInput.globalLaunch?` 는 영어판 스위치 칸이라 그대로 둔다(ADR-0014 6절).
  - `apps/web/app/[locale]/result/[id]/page.tsx`·`match/[id]/page.tsx` 와 `saleContext.globalLaunch` 를 읽는 곳: 칸 이름만 바꾼다.
  - `apps/web/scripts/lib/launch-checklist.ts`: `EXIMBAY_OPEN_PREREQUISITES`(빈 배열), `eximbayOpenedAtOf`(null), `ninetyDayWindowOf`(`{ firstDay: '', days: 0 }`) 스텁. `checkLaunchReadiness` 둘째 인자 이름을 `eximbayOpenedAt` 으로. `GlobalLaunchChecklistItem`·`GLOBAL_LAUNCH_CHECKLIST_ITEMS` 값과 판정은 바꾸지 않는다(실제 체크리스트 파일을 읽는 단위 시험이 있다. 항목 바꾸기는 TASK-15).
  - `apps/web/server/purchases/count-by-channel.ts`: `KstDayWindow` 타입, `countConfirmedByChannel` 셋째 선택 인자 `window`(받기만 하고 쓰지 않음), `ChannelCount.purchases[].paidAt` 칸(값은 지금 읽는 행의 저장 문자열 또는 빈 문자열).
  - `apps/web/**/__tests__/` 의 단위 시험 가운데 위 이름 바꾸기로 깨지는 것: 같은 이름으로만 고친다.
  - 이 task 의 구현 문서 N절에 ADR-0012 3절 리스크가 맡긴 목록을 적는다. base 에서 `isPaidSaleOpen`·`shouldOmitPaidOffer`·`paidCheckoutRejection` 을 부르는 곳 전부(파일·줄)와 그 자리가 `SaleContext` 를 만드는 동적 페이지인지 정적 페이지인지(ADR-0012 2절 경계). ADR-0014 N절이 맡긴 main 의 `config.ts`·`entry-locale.ts` 실제 꼴도 적는다.
- 명시적 제외 (non-goals): 새 심볼의 진짜 판정(TASK-13·14·15), `deploy-checklist.md`, 인수 테스트(`test/acceptance/**`·`integration_test/acceptance/**`, QA 몫), `ultra.config.json`, CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 판매 제안·결제 시작·안내 자리·결제 화면의 지금 동작(이름만 바뀌고 값은 같아야 한다), `launch-checklist.test.ts`(실제 체크리스트 파일 아홉 항목), 앞 에픽 인수 테스트.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: epic root `epic/global-launch` 가 main 을 담고 있어야 한다. ADR-0022 구현(main PR #273, `f8a2b4f`)과 ADR-0021 이 정한 정적 페이지 결제 진입 자리가 main 에만 있으면 이 wave 의 task 가 옛 코드 위에서 돈다. 담고 있지 않으면 이 task 는 고치지 않고 `needs_human`(사유: epic root 를 main 에 맞출 것)으로 멈춘다. main 을 epic root 에 머지하는 일은 사람 몫이다.

## 4. 검증 기준

- [ ] V1 [static]: `git fetch origin` 뒤 `git log --oneline --grep "Merge pull request #273" origin/epic/global-launch` 가 한 줄 이상을 낸다(base 가 ADR-0022 구현을 담는다). 내지 않으면 다른 V 를 하지 않고 멈춘다.
- [ ] V2 [static]: `rg -n "export (function|const|class|interface|type) (isGlobalSalesOpen|assertGlobalLaunchConfig|GlobalLaunchConfigError|SwitchEnv|isPaidSaleOpenFor|paidEntryOpenForLocale|EXIMBAY_OPEN_PREREQUISITES|eximbayOpenedAtOf|ninetyDayWindowOf|KstDayWindow)\b" apps/web` 가 열 이름을 모두 낸다. `rg -n "globalLaunch" apps/web/server/global-launch apps/web/components/global-launch/__tests__/sale-screens.tsx apps/web/components/open-step/__tests__/premium-screens.tsx` 가 0 줄이다(`locale-screens.tsx` 의 `EntryRequestInput.globalLaunch` 는 남는다).
- [ ] V3 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다.
- [ ] V4 [integration·widget]: CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)을 base 와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에 통과하던 테스트가 하나도 실패하지 않는다.
- [ ] V5 [static]: 구현 문서 N절에 `isPaidSaleOpen`·`shouldOmitPaidOffer`·`paidCheckoutRejection` 호출 목록(파일·줄·동적/정적)과 main 의 `config.ts`·`entry-locale.ts` 꼴(ADR-0014 N절이 묻는 셋: 지난 판 `enabledLocales()` 의 GLOBAL_LAUNCH 더하기가 있는가, `isGlobalLaunchEnabled` 가 인자를 받는가, `entryRedirectLocation` 이 ko 에 null 인가)이 있다.

## N. Notes

- ADR 6절 시그니처가 정본이다. 사본은 `context/TASK-0f.md` 1~4절이다.
- 이 task 는 동작을 바꾸지 않는다. 이름 바꾸기(`globalLaunch` → `salesOpen`)를 진입 웨이브에 둔 까닭은 QA 가 쓸 새 TC 와 고친 TC 가 `salesOpen` 칸으로 판을 정하기 때문이다(테스트 계획 1절 공통 규칙). 바꾸지 않으면 QA 의 `salesOpen: false` 가 무시돼 TC-global-launch-052 가 엉뚱한 판을 본다.
- `GLOBAL_LAUNCH_CHECKLIST_ITEMS` 를 이 task 에서 바꾸지 않는 까닭: Source 단위 시험이 실제 `deploy-checklist.md` 를 읽어 아홉 항목을 본다. 그 파일은 TASK-15 가 바꾼다. 그래서 TC-global-launch-007 은 상수 단언에서 assertion 으로 red 다(TASK-0e 2절).
