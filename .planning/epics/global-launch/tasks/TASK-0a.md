<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0012, ADR-0013, ADR-0014, ADR-0015]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-6.md
  - .planning/epics/global-launch/context/TASK-11.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-0a-ae28bea98d8c
---

# TASK-0a: ADR-0012~0015 6절의 새 심볼과 시험 진입점을 타입 기본값 스텁으로 두고 ADR N절이 TASK-0a 에 맡긴 Source 대응을 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 ADR-0012·0013·0014·0015 6절 공개 API 시그니처 전부(원문 사본: ADR-0012·0013 은 `context/TASK-0a.md`, ADR-0014 는 `context/TASK-6.md`, ADR-0015 는 `context/TASK-11.md`). 이 에픽 진입 웨이브의 인터페이스 스텁이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0b)가 테스트 계획의 자동 TC 45개를 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다(모듈이 없어 import 로 깨지지 않는다). 구현 task 1~11 이 심볼 이름·인자·반환 꼴을 바꾸지 않고 몸체만 채운다. ADR N절이 TASK-0a 에 맡긴 Source 사실이 한 표에 모인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 모듈(스텁): `apps/web/lib/geo/sale-region.ts`, `apps/web/lib/geo/access-country.ts`, `apps/web/server/global-launch/{sale-offer,access-country-source,start-checkout}.ts`, `apps/web/components/global-launch/` 아래 ADR-0012·0013·0014 6절 파일 전부, `apps/web/server/payment/{channel,portone-config,checkout-params,payment-lookup,settle-eximbay}.ts`, `apps/web/server/purchases/count-by-channel.ts`, `apps/web/i18n/{entry-locale,message-keys}.ts`, `apps/web/i18n/legal/{editions,refund-contact}.ts`, `apps/web/scripts/lib/launch-checklist.ts`.
  - 기존 모듈에 시그니처만 더함: `apps/web/i18n/config.ts`(`AppLocale`·`isGlobalLaunchEnabled`·`enabledLocales`·`isLocaleEnabled`), `apps/web/server/purchases/purchase-store.ts`(새 타입·메서드 선언과 세 구현의 `throw new Error('not implemented')` 몸체), `apps/web/server/open-step/report-view.ts`(`unconfirmed` 갈래 타입), ADR-0014 6절의 끝 선택 인자 `locale?`(원천·읽기 함수, `openReport`, `OpenStepReportProps`), ADR-0004 `CheckoutOpenStepBlockProps` 선택 prop 셋, ADR-0003 `OpenStepTermsSectionProps.children`, ADR-0001 `FormState.rejectCode?`, `PurchaseRecord` 새 칸.
  - 스텁 값 규칙: 함수는 타입 기본값(빈 문자열·0·`null`·빈 배열·`'unknown'`·`{ kind: 'unavailable', … }` 가 아닌 가장 단순한 값)을 돌려준다. 값이 시그니처에 정해진 상수(`USD_PRICE_MINOR = 199`, `ACCESS_COUNTRY_HEADER`, `TEST_COUNTRY_HEADER`, `COMMON_ENGLISH_LEGAL_EDITION = 'GLOBAL.en'`, `TEST_PORTONE_CONFIG`·`TEST_PORTONE_CONFIG_NO_EXIMBAY`, `GLOBAL_LAUNCH_PURCHASE_COLUMNS`, `GLOBAL_LAUNCH_CHECKLIST_ITEMS`, `ENTRY_REDIRECT_HEADERS`)는 그 값을 둔다. 나라 목록 상수와 문구 상수(`EU_*`, `SALE_MESSAGES_*`, `*_MESSAGES_EN`, `UNCONFIRMED_MESSAGES_*`, `COMMON_ENGLISH_LEGAL_MESSAGES`)는 빈 배열·빈 문자열로 둔다. 구현 task 가 채운다.
  - 시험 진입점(`apps/web/components/global-launch/__tests__/sale-screens.tsx`·`locale-screens.tsx`, `apps/web/server/purchases/__tests__/eximbay-fixtures.ts`): 시그니처대로 export 하고 몸체는 운영 route 가 지금 렌더하는 페이지 컴포넌트를 그대로 렌더하게 둔다. `SaleContext` 를 페이지에 넘기는 자리는 비워 두고(구현 task 9·10 이 채운다) 주석으로 표시한다. `entryResponseForTest` 는 지금 Worker 진입점의 막는 나라 판정만 돌리고 나머지는 `'pass'` 를 낸다. 픽스처 함수는 시그니처의 값을 그대로 만든다(`eximbayPendingRecord`·`createFakePaymentLookup` 는 테스트 도움이라 스텁이 아니라 실제 값을 낸다).
  - 이관 파일은 만들지 않는다(TASK-2). 사전(JSON) 값은 바꾸지 않는다.
  - Source 대응 기록: `context/TASK-0a.md` 4절 표의 행마다 epic root 에서 확인한 값과 검색 명령·출력을 PR 본문 대응표에 적는다. ADR 가정과 다른 행은 권고 처리와 함께 적는다.
- 명시적 제외 (non-goals): 어떤 렌더·응답·저장 동작도 바꾸지 않는다. 사전 JSON·약관 JSON·이관 SQL·`worker.ts`·`next.config.ts`·`wrangler.jsonc`·`.github/**`·테스트 파일(`*.test.*`)·`test/acceptance/**`·`integration_test/acceptance/**`·`package.json` 의존성. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, epic root 의 인수 테스트(open-to-unlock 등) 전부, `corepack pnpm build`. 끝 선택 인자·선택 prop 은 기본값이 이 에픽 전 동작이어야 한다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 심볼 이름·인자·반환 꼴을 그대로 둘 수 없는 Source 사정이 나오면 그 심볼을 적고 이 task 를 blocked 로 두어 S3 ADR 로 돌린다. 디렉터리만 다른 것은 실제 배치로 옮기고 대응표에 적는다(ADR-0012 6절 머리).

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다).
- [ ] V2 [static]: ADR-0012~0015 6절(원문 사본은 1절)의 export 이름마다 `rg -n "export (type|interface|const|function|async function) <이름>\b" apps/web` 가 한 줄 이상을 낸 표가 PR 본문에 있고 빠진 이름이 0개다. 정해진 상수 아홉(`USD_PRICE_MINOR`·`ACCESS_COUNTRY_HEADER`·`TEST_COUNTRY_HEADER`·`COMMON_ENGLISH_LEGAL_EDITION`·`TEST_PORTONE_CONFIG`·`TEST_PORTONE_CONFIG_NO_EXIMBAY`·`GLOBAL_LAUNCH_PURCHASE_COLUMNS`·`GLOBAL_LAUNCH_CHECKLIST_ITEMS`·`ENTRY_REDIRECT_HEADERS`)의 값이 ADR 6절과 같다.
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다(open-to-unlock 회귀 보존, 테스트 계획 5절).
- [ ] V4 [static]: PR 본문 대응표에 `context/TASK-0a.md` 4절 행마다 확인한 값과 검색 명령·출력이 있다(Worker 진입점과 막는 나라 판정, 로케일 없는 경로의 지금 처리(rewrite 인지 이동인지), 국내 채널 키 환경 값 이름, `settled = 1` 을 쓰는 곳 전부, `amount` 를 원으로 읽는 곳, 결제 키 칸 이름, 마지막 이관 번호, `KR.ko.json` 환불 정책의 문의처 값, 개인정보처리방침 slug, 무료 결과·리포트 문장 원천의 영어 유무, 도시 데이터 언어, 기존 사전 읽기의 ko 대체 유무, `smoke.mjs` 위치와 인자 꼴, 포트원 V2 USD 금액 단위·엑심베이 `customer` 필수 칸·손님 취소 코드). 문의처 값에 한글이 있거나 엑심베이 `customer` 가 손님 입력 없이 채울 수 없는 필수 칸이면 그 행에 적고 이 task 를 blocked 로 둔다(ADR-0013 3절 리스크, PO 질문).
- [ ] V5 [static]: `git diff --name-only origin/epic/global-launch...HEAD` 가 `apps/web/**`(사전·약관 JSON·이관·`worker.ts`·`next.config.ts` 제외)와 이 task 의 구현 문서 `.planning/epics/global-launch/impl/TASK-0a.md` 밖의 경로를 내지 않는다. 세션이 Product 저장소에 쓴 파일이 0개다.

## N. Notes

- 스텁 기본값은 TASK-0b 의 TC 가 assertion 으로 실패하게 하는 값이다. 예: `classifyAccess` 가 늘 `'unknown'` 이면 TC-global-launch-022 의 38개 `eu_uk` 단언에서, `payButtonCount` 가 늘 0 이면 테스트 계획 1절 공통 규칙의 "손으로 만든 조각에서 2" 단언에서 실패한다. `payButtonCount`·`hangulCount`·`visibleText` 는 시험 도우미라 스텁으로 0·빈 문자열을 내도 TC 머리 단언이 실패를 드러낸다.
- 테스트 계획 N절이 baseline green TC 를 두지 않았다. 스텁이 실수로 기대값을 맞히면 TASK-0b red-first 가 `red_first_missing` 으로 막힌다. 그래서 정해진 상수 말고는 기대값을 넣지 않는다.
- ADR N절의 "TASK-0a 가 이 절에 적는다" 는 Product ADR 에 쓰라는 뜻이지만 S4b 는 Product 를 쓰지 못한다. 대응표는 PR 본문과 이 task 의 구현 문서에 남기고 ADR N절로 옮기는 일은 PO·사람 몫이다(INDEX N절 상류 확인 요청 1).
