<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-0a
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR 6절 공개 API 를 실제 배치에 스텁으로 두고 타입 기본값을 돌려준다

## 판정 요약

- 만드는 것: ADR-0001·0002·0003 6절의 공개 API 를 설계 사본 3절이 정한 경로에 스텁으로 둔다. 새 파일 25개에 든 심볼 79개와 재내보냄 4개가 대상이다. 새 프로덕션 파일 28개와 새 테스트 1개(`guarded-routes.test.ts`)만 더하고 기존 파일은 한 줄도 고치지 않는다. 스텁은 반환 타입의 안전한 기본값만 돌려준다. `OPEN_STEP_GUARDED_ROUTES` 만 실제 목록(8건)이다. ADR 가정과 Source 의 차이는 Notes 의 「PR 대응표 초안」에 적고 PR 본문으로 옮긴다.
- 지금 판정할 것:
  1. 개발 의존성 4종(`jsdom`·`@testing-library/react`·`@testing-library/dom`·`server-only`)을 이번 실행에서 더하지 않는다. task V5 와 다르게 가는 결정이다(원문: `tasks/TASK-0a.md` 2절 「개발 의존성」 줄, 3절 「외부 자원·결정」 첫 두 줄, 4절 V5). 의존성 추가 승인 기록이 없다. 무인 게이트가 `pnpm add` 를 막는다. lockfile 커밋은 200줄 가드에 걸린다. V5 는 미충족으로 두고 미결 사안 1행으로 올린다.
  2. `import 'server-only'` 두 줄은 패키지 없이도 둔다. 근거는 셋이다. typecheck 는 `apps/web/tsconfig.json` 에 `noUncheckedSideEffectImports` 가 없어 통과한다. lint 는 `eslint-config-next` 가 `import/no-unresolved` 를 켜지 않아 통과한다. `next build` 는 Next 가 자체 사본으로 별칭을 건다(`apps/web/node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md` 584-604줄과 `next/dist/build/create-compiler-aliases.js` 218-229줄). Turbopack 경로는 실행으로 확인하지 못했다. batch 4 의 `build` 가 이 줄 때문에 깨지면 그 줄만 빼고 미결로 올린다. vitest 는 이 패키지 없이 두 모듈을 풀지 못한다. TASK-0b·0d 가 실행하기 전에 풀어야 할 조건이다.
  3. 환불 스크립트 대응은 ADR-0002 를 따른다. 기존 위치 인자(결제 아이디)는 유지하고 `--inquiry-at` 만 필수로 더한다. ADR 의 `--purchase <id>` 는 더하지 않는다. 종료 코드는 0 환불·2 거절·1 입력 오류 또는 취소 실패 또는 저장 실패다. 기존 3(외부 호출 실패)과 4(부분 완료)는 TASK-5 가 없앤다. 4 가 하던 안내는 구매 id 와 복구 SQL 출력 줄로 옮긴다. 근거는 `context/TASK-0a.md` 4절이 이 대응을 TASK-0a 에 맡겼고 ADR-0002 2절 「종료 코드」와 3절 리스크 표가 같은 방향이기 때문이다.
  4. 메시지 사전 위치는 4절 권고를 따른다. `openStep.*` 는 `apps/web/i18n/<locale>/ui.json` 의 새 객체 `openStep` 이다. `openStepTerms.*` 는 `apps/web/i18n/legal/KR.ko.json` 의 `slug: "refund"` 문서 객체 안 `openStepTerms` 필드다. 한국어 `ui.json` 이 타입 기준본이라 `openStep` 키를 더하면 다른 8개 언어 `ui.json` 도 같은 키를 가져야 typecheck 가 통과한다. TASK-3 이 9개 파일을 함께 고친다.
  5. `PurchaseRecord.paymentKey`·`amount` 는 ADR 타입이 null 을 받지 않는다. 그런데 `purchases.payment_id`·`amount` 는 무료 기간 기록에서 null 이다. 읽을 때 `''`·`0` 으로 바꾼다(`coalesce`). 그 행들은 `paymentConfirmedAt` 이 null 이라 `unchanged` 로만 쓰인다.
  6. 보호 경로 목록은 ADR 이 말한 8건이다. `apps/web/app` 에서 `findUnlockedPurchase|isUnlocked|findPurchase` 를 쓰는 곳을 모두 찾았다. ADR 목록 밖에서 본문이나 잠금 판정을 다루는 서버 액션·route 는 없었다. 결제 웹훅 POST 와 `actions.ts` 의 나머지 서버 액션 4개는 구매도 본문도 읽지 않아 뺐다(근거는 Notes).
  7. 스텁 기본값은 실수로 연결돼도 환불이나 열람이 일어나지 않는 쪽으로 고른다. `decideRefund` 는 열람함 거절을 돌려준다. `getReportAccess().canView` 는 false 다. `getPaymentCanceller().cancel` 은 실패를 돌려준다. `markOpened` 는 `not_confirmed` 다. 시그니처 주석이 식까지 정한 상수 `REFUND_WINDOW_MS`·`UNOPENED_WINDOW_MS` 는 실제 값을 둔다. 안 쓰는 인자가 lint 경고를 만들지 않도록 스텁 파일 머리에 `eslint-disable @typescript-eslint/no-unused-vars` 지시문을 두고 구현 task 가 지운다.
- 남은 위험:
  - V5 미충족이다. TASK-0b·0d 는 의존성 커밋이 얹히기 전에는 `@testing-library/react` 타입이 없어 타입 검사를 못 한다. `server-only` 가 없어 `report-content*` 를 import 하는 vitest 도 실행하지 못한다.
  - `ReportContentSource.report(product, subjectId)` 에 locale 인자가 없다. 기존 리포트 빌더(`buildLuckReport`·`buildMatchReport`)는 locale 을 받는다. 켜진 언어가 `ko` 하나뿐이라(`apps/web/i18n/config.ts`) `DEFAULT_LOCALE` 고정으로 간다. 다른 언어를 켜기 전에 ADR-0001 6절 시그니처를 고쳐야 한다.
  - 파일 저장소의 동기 갱신과 `lib/db/file.ts` 의 비동기 전체 파일 쓰기가 겹치면 갱신이 사라질 수 있다(TASK-1). `sqliteD1()` 의 `run()` 은 SELECT 행을 돌려주지 않아 `listPurchaseTimes` 시험에 대역 수정이 필요하다(TASK-1). 운영자 터미널의 D1 은 wrangler CLI 라 `bind` 가 없다(TASK-5·6). 자세한 내용은 5절에 있다.
  - 기존 환불 정책 문장과 새 약관 절이 어긋난다(미결 사안 2행).
  - `verify_gate_mapping.py open-to-unlock TASK-0a` 가 `GATE_MAPPING=skipped` 로 끝났다(`skipped_format=1`). task 의 V 줄이 `V1 [static]:` 꼴이라 스크립트의 V 항목 정규식이 읽지 못한다. 판정을 안 한 것이므로 통과로 세지 않는다. 손으로 확인했다. 4절 표에 V1~V6 이 모두 있다. 게이트 칸 값은 여섯 행 모두 `static` 이고 허용된 다섯 값 안에 있다. `out-of-scope`·수동·눈으로 확인 같은 값은 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V5 개발 의존성 4종과 `pnpm-lock.yaml` 이 없다. 승인 기록도 없다 | 사람(의존성 추가 승인과 lockfile 커밋). 무인 게이트가 `pnpm add` 와 200줄 넘는 커밋을 막는다 | 승인 뒤 `corepack pnpm add -D -w jsdom @testing-library/react @testing-library/dom` 과 `corepack pnpm --filter @crossfate/web add -D server-only` 로 의존성 커밋을 이 브랜치에 얹는다. 승인 위치를 PR 본문에 적는다. `server-only` 만 급하면 대안으로 `vitest.config.ts` 의 `resolve.alias` 에 `server-only` 를 빈 모듈로 잇는 한 줄을 사람이 택할 수 있다(Next 문서의 jest `moduleNameMapper` 와 같은 방식). TASK-0b·0d 는 이 커밋 뒤에 착수한다 |
| 기존 환불 정책의 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 절이 새 약관 절과 어긋난다 | PO·약관 문장 결정자 | `apps/web/i18n/legal/KR.ko.json` 599-601줄은 "결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다"라고 적는다. 607줄은 "결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다"라고 적는다. 새 절(UX-open-to-unlock-03)은 열어보기를 누르는 때 제공이 시작되고 열기 전에는 168시간 이내 전액 환불이라고 적는다. 같은 페이지에서 두 문장이 맞서므로 TASK-7 착수 전에 기존 절을 같이 고칠지 정한다. 이 task 는 약관을 건드리지 않는다 |

## 1. 가정·전제

- A1: 이 task 는 새 파일만 더한다. 기존 파일은 한 줄도 고치지 않는다(V3). 마이그레이션·메시지 사전 JSON·약관 페이지·배포 체크리스트는 이 task 의 일이 아니다(task 2절 non-goals).
- A2: 심볼 이름·인자 이름·개수·반환 타입은 `context/TASK-0a.md` 3절 원문 그대로다(V1). 시그니처를 실제 배치에서 그대로 둘 수 없는 곳은 찾지 못했다. task 3절 마지막 글머리의 blocked 조건에 해당하는 항목이 없다(근거는 5절 첫 리스크).
- A3: 디렉터리는 ADR 경로 그대로 새로 만든다. `apps/web/server/`·`apps/web/components/open-step/`·`apps/web/scripts/ops/` 는 2026-10-12 현재 없다. 새 모듈 안에서 다른 디렉터리를 부를 때는 `@/server/...` 처럼 `@/` 별칭을 쓴다. 같은 디렉터리 안은 `./` 상대 경로를 쓴다. 확장자는 붙이지 않는다(AGENTS.md 패키지 경계와 `docs/conventions.md` 4절).
- A4: 스텁 몸체는 기본값만 돌려준다. throw 하지 않는다(task N절). throw 하면 TASK-0b 의 red-first 가 assertion 실패가 아니라 오류로 잡힌다. `async` 메서드는 기본값으로 `resolve` 한다.
- A5: 새 화면·뷰를 띄우는 task 에 해당하는 컨테이너 대안은 UXDR-0001 이 정했다(`brief.md` 5.4). 새 페이지나 대화 상자 없이 기존 결과·궁합 페이지의 리포트 자리 안에서 상태가 바뀐다. 이 task 는 컴포넌트 스텁만 두고 그 결정을 바꾸지 않는다. React 컴포넌트 스텁은 빈 `report_area` 컨테이너(`<div data-ux-key=… />`)만 낸다. `OpenStepTermsSection` 은 빈 `<section />` 이다.
- A6: React 19 타입(`@types/react` 19.2.18)에는 전역 `JSX` 네임스페이스가 없다. 컴포넌트 파일은 `import type { JSX } from "react";` 를 두고 반환 타입을 `JSX.Element` 로 적는다(ADR 시그니처 그대로). `JSX` 가 `React.JSX` 로 풀리는지는 batch 11 의 typecheck 가 확인한다.
- A7: ADR 6절이 `export default async function Page`·`Image` 로 적은 네 기본 export 는 기존 파일에 이미 있다. 실제 이름은 `ResultPage`·`MatchPage`·`OgImage`·`MatchOgImage` 다. V3 가 이 파일들을 건드리지 못하게 막으므로 이름을 맞추려고 고치지 않는다. V1 대조표에서 `Page`·`Image` 를 이 네 이름(기본 export)으로 읽는다. `GuardedRoute.exportName` 은 기본 export 를 `default` 로 적는다.
- A8: 접근 규칙은 바꾸지 않는다(2026-10-11 사람 결정). `getReportAccess().canView` 의 실제 판정은 구현 task 가 채운다. 이 task 는 PR 대응표에 그 규칙만 적는다.
- A9: 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 63977d6` 로만 돈다. 테스트 러너·tsc·eslint 를 직접 부르거나 감싸지 않는다. 래퍼 단계는 `ultra.config.json` 의 `gates` 와 같다. `corepack pnpm install --frozen-lockfile --prefer-offline` 다음에 `corepack pnpm test --exclude '**/acceptance/**'` `corepack pnpm typecheck` `corepack pnpm --filter @crossfate/web lint` `corepack pnpm build` 순서다. task V2 의 명령 순서와 같다.
- A10: 후보 단일성은 확인했다. 환불 스크립트 진입점 후보는 `scripts/ops/refund.mjs` 하나다(`refund-run.mjs`·`refund-rules.mjs`·`refund-adapters.mjs` 는 본체와 어댑터다). 결함 수정 task 가 아니라서 근본 원인 표는 뺐다.

## 2. 영향 파일

모든 파일이 신규다. 경로는 설계 사본 3절이 정한 것이다. 새로 만드는 디렉터리는 `apps/web/server/`(하위 `purchases/` `open-step/` `refund/` `metrics/`)와 `apps/web/components/open-step/` 와 `apps/web/scripts/ops/` 와 `apps/web/app/api/open-step/open/` 이다. 2026-10-12 에 `ls` 와 Glob 으로 없음을 확인했다. 부모인 `apps/web/components/` 와 `apps/web/app/api/` 는 실재한다. 출처는 모두 `read` 다(task 와 설계 사본 3절을 읽어 정했다).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/time.ts` | 신규 | `Clock`·`systemClock`·`IsoOffsetError`·`parseIsoWithOffset`·`formatKst` | read |
| `apps/web/server/refund/payment-canceller.ts` | 신규 | 결제 취소 포트와 `getPaymentCanceller` | read |
| `apps/web/server/purchases/purchase-store.ts` | 신규 | 구매 기록 포트 타입 전부와 `getPurchaseStore`. 머리 주석에 칸 대응(V6) | read |
| `apps/web/server/purchases/d1-purchase-store.ts` | 신규 | `createD1PurchaseStore` 스텁 | read |
| `apps/web/server/purchases/file-purchase-store.ts` | 신규 | `createFilePurchaseStore` 스텁 | read |
| `apps/web/server/purchases/memory-purchase-store.ts` | 신규 | `MemoryPurchaseStore`·`createMemoryPurchaseStore` 스텁 | read |
| `apps/web/server/open-step/report-content-source.ts` | 신규 | 리포트 내용 포트와 `getReportContentSource`. `import 'server-only'` | read |
| `apps/web/server/open-step/report-content.ts` | 신규 | `loadReportOutline`·`loadReportSectionTitles`·`loadReportSections` 와 타입 재내보냄. `import 'server-only'` | read |
| `apps/web/server/open-step/report-access.ts` | 신규 | `ReportAccess`·`getReportAccess` | read |
| `apps/web/server/open-step/report-view.ts` | 신규 | `ReportView`·`ReportViewDeps`·`getReportView` | read |
| `apps/web/server/open-step/open-report.ts` | 신규 | `OpenReportResult` 계열과 `openReport`·`httpStatusOf` | read |
| `apps/web/app/api/open-step/open/route.ts` | 신규 | `POST` 스텁. 응답은 `{ status: 'error', code: 'store_failed' }` 500 | read |
| `apps/web/server/open-step/guarded-routes.ts` | 신규 | `GuardedRoute` 와 실제 목록 `OPEN_STEP_GUARDED_ROUTES` 8건 | read |
| `apps/web/server/open-step/guarded-routes.test.ts` | 신규 | V4: 종류별 개수·module 실재·exportName 선언 | read |
| `apps/web/server/refund/decide-refund.ts` | 신규 | `REFUND_WINDOW_MS`·`RefundDecision`·`RefundInputError`·`decideRefund` | read |
| `apps/web/server/refund/run-refund.ts` | 신규 | `RefundRunResult`·`RefundDeps`·`runRefund`·`parseInquiryAt`·`formatRefundOutcome`·`exitCodeOf` 와 `formatKst` 재내보냄 | read |
| `apps/web/server/metrics/unopened-rate.ts` | 신규 | 대조 상수·결과 타입·계산 함수 둘·출력 함수 둘 | read |
| `apps/web/server/open-step/backfill-opened-at.ts` | 신규 | `backfillOpenedAt` | read |
| `apps/web/scripts/ops/backfill-opened-at.ts` | 신규 | 인자를 읽지 않고 종료 코드 1 로 끝나는 진입점 | read |
| `apps/web/scripts/ops/unopened-rate.ts` | 신규 | 위와 같은 진입점 | read |
| `apps/web/scripts/ops/refunded-after-open.ts` | 신규 | 위와 같은 진입점 | read |
| `apps/web/components/open-step/ux-key.ts` | 신규 | UX Key 타입과 `uxKey`·`UX_KEY_ATTR`·`screenOf` | read |
| `apps/web/components/open-step/open-step-state.ts` | 신규 | 상태·이벤트 타입과 `openStepReducer` | read |
| `apps/web/components/open-step/messages.ts` | 신규 | `OpenStepMessages`·`OPEN_STEP_MESSAGES_KO`·`getOpenStepMessages` | read |
| `apps/web/components/open-step/terms-messages.ts` | 신규 | `OpenStepTermsMessages`·`OPEN_STEP_TERMS_MESSAGES_KO`·`getOpenStepTermsMessages` | read |
| `apps/web/components/open-step/OpenStepReport.tsx` | 신규 | `'use client'` 컴포넌트 스텁 | read |
| `apps/web/components/open-step/OpenedReport.tsx` | 신규 | 컴포넌트 스텁 | read |
| `apps/web/components/open-step/ReportArea.tsx` | 신규 | 컴포넌트 스텁 | read |
| `apps/web/components/open-step/OpenStepTermsSection.tsx` | 신규 | 컴포넌트 스텁 | read |

**손대지 말 것**: 아래는 이 task 에서 읽기만 한다. 고치면 V3 가 깨지거나 기존 동작이 바뀐다.

- `apps/web/lib/**` 전부(`db/{types,d1,file,index}.ts`·`purchase.ts`·`unlock.ts`·`payment/**`·`__tests__/sqliteD1.ts` 포함). 새 저장소 구현이 필요로 하는 변경은 TASK-1 몫이다. `lib/db/index.ts` 가 D1 바인딩을 내보내는 일이 그렇다. `file.ts` 가 데이터 폴더를 내보내는 일도 그렇다. `sqliteD1.ts` 가 SELECT 행을 돌려주게 하는 일도 그렇다.
- `apps/web/app/[locale]/**`·`apps/web/app/actions.ts`·`apps/web/app/api/payment/**`(연결은 TASK-4·5)와 `scripts/ops/refund*.mjs`
- `apps/web/migrations/**`(0005 는 TASK-1)와 `apps/web/i18n/**` JSON(TASK-3·7)
- `package.json`·`apps/web/package.json`·`pnpm-lock.yaml`(미결 사안 1행)과 `vitest.config.ts`·`ultra.config.json`
- 기존 `apps/web/lib/__tests__/unlockGate.test.ts` 는 `apps/web/app` 아래 소스 글자에서 `findPurchase` 를 찾는다. 새 `route.ts` 는 이 단어를 주석에도 쓰지 않는다.

## 3. Commit 로드맵

프로덕션 파일 5개 이하와 추가·삭제 합 200줄 이하(`.planning/` 와 `*.test.ts` 는 세지 않는다)로 책임별로 나눴다. 줄 수는 주석을 포함한 예상치다. 앞 batch 가 뒤 batch 의 import 대상을 먼저 두도록 의존 순서로 놓았다. 모든 batch 의 마지막에 래퍼를 1회 돌려 5단계가 green 이어야 다음으로 간다. batch 1 에 들어가기 전에 래퍼를 한 번 돌려 기준선(vitest 통과 수와 lint 경고 수)을 6절에 적는다. V2 의 "통과 수가 줄지 않았다"를 비교하기 위해서다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시각·결제 취소 포트 (예상 70줄 2파일) | `apps/web/server/time.ts` `apps/web/server/refund/payment-canceller.ts` | 래퍼 green. V1 Grep: `Clock` `systemClock` `IsoOffsetError` `parseIsoWithOffset` `formatKst` `PaymentCanceller` `getPaymentCanceller` |
| 2 | 구매 기록 포트와 칸 대응 (예상 140줄 1파일) | `apps/web/server/purchases/purchase-store.ts` | 래퍼 green. V1 Grep 7개 심볼. V6: 머리 주석에 `PurchaseRecord` 열 10개(`id` `product` `subjectId` `amount` `paymentKey` `paymentConfirmedAt` `openedAt` `refundedAt` `refundInquiryAt` `refundClaimedAt`)가 각각 대응 칸이나 식과 함께 한 줄씩 있는지 Grep 10회 |
| 3 | 저장소 세 구현 스텁 (예상 95줄 3파일) | `apps/web/server/purchases/d1-purchase-store.ts` `apps/web/server/purchases/file-purchase-store.ts` `apps/web/server/purchases/memory-purchase-store.ts` | 래퍼 green(세 스텁이 `PurchaseStore` 여덟 메서드를 모두 채웠는지는 typecheck 가 본다). V1 Grep 4개 심볼 |
| 4 | 리포트 내용·접근 포트 (예상 100줄 3파일) | `apps/web/server/open-step/report-content-source.ts` `apps/web/server/open-step/report-content.ts` `apps/web/server/open-step/report-access.ts` | 래퍼 green. 특히 `build` 가 `import 'server-only'` 를 푸는지 본다(판정 요약 2번). 깨지면 두 모듈의 그 줄만 빼고 6절과 PR 본문에 "server-only 줄 보류"로 적는다. V1 Grep 9개 심볼 |
| 5 | 리포트 보기·열기 서비스와 열어보기 route (예상 120줄 3파일) | `apps/web/server/open-step/report-view.ts` `apps/web/server/open-step/open-report.ts` `apps/web/app/api/open-step/open/route.ts` | 래퍼 green. `build` 출력에 `/api/open-step/open` 이 새 route 로 잡히는지 본다. `unlockGate.test.ts` 가 계속 통과하는지 본다(route 에 `findPurchase` 단어 없음). V1 Grep 9개 심볼 |
| 6 | 보호 경로 목록과 목록 시험 (예상 110줄 1파일과 시험 1) | `apps/web/server/open-step/guarded-routes.ts` `apps/web/server/open-step/guarded-routes.test.ts` | 래퍼 green. vitest 요약의 파일 수와 통과 수가 기준선보다 늘었는지 본다. V4: 시험 3개(종류별 개수·module 실재·exportName 선언)가 통과하고 Notes 「보호 경로 근거」를 PR 본문 자료로 확정한다. V1 Grep 2개 심볼 |
| 7 | 환불 판정·실행 스텁 (예상 125줄 2파일) | `apps/web/server/refund/decide-refund.ts` `apps/web/server/refund/run-refund.ts` | 래퍼 green. V1 Grep 10개 심볼(`formatKst` 재내보냄 포함) |
| 8 | 대조 계산과 열람 시각 채우기 스텁 (예상 105줄 2파일) | `apps/web/server/metrics/unopened-rate.ts` `apps/web/server/open-step/backfill-opened-at.ts` | 래퍼 green. V1 Grep 9개 심볼. `computeUnopenedRate` 세 인자와 `countRefundedAfterOpen` 두 인자와 결과 타입의 `deployedAt` 이 3절 원문과 같은지 줄 단위로 대조 |
| 9 | 운영 스크립트 진입점 (예상 60줄 3파일) | `apps/web/scripts/ops/backfill-opened-at.ts` `apps/web/scripts/ops/unopened-rate.ts` `apps/web/scripts/ops/refunded-after-open.ts` | 래퍼 green. 타입·lint·build 가 새 `scripts/` 폴더를 문제 삼지 않는지 본다 |
| 10 | 컴포넌트 순수 모듈 (예상 145줄 4파일) | `apps/web/components/open-step/ux-key.ts` `apps/web/components/open-step/open-step-state.ts` `apps/web/components/open-step/messages.ts` `apps/web/components/open-step/terms-messages.ts` | 래퍼 green. V1 Grep 14개 심볼. 서버 전용 모듈의 타입은 반드시 `import type` 으로만 가져온다. 클라이언트 번들에 `server-only` 가 딸려 오지 않게 하기 위해서다 |
| 11 | 컴포넌트 tsx 스텁과 최종 대조 (예상 100줄 4파일) | `apps/web/components/open-step/OpenStepReport.tsx` `apps/web/components/open-step/OpenedReport.tsx` `apps/web/components/open-step/ReportArea.tsx` `apps/web/components/open-step/OpenStepTermsSection.tsx` | 래퍼 green. V1 Grep 8개 심볼 뒤에 Notes 「심볼 대조표」 전체를 한 번 더 돌려 빠진 심볼 0개를 확인한다. V3: `git diff --stat main` 에 금지 경로 5종 0건. V2: 최종 vitest 통과 수를 기준선과 비교 |

테스트를 받는 batch 는 6 하나다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작) 가운데 어느 것도 새로 쓰거나 고치지 않는다. 판정은 구현 task 몫이고 이 task 는 형태만 둔다. `guarded-routes.test.ts` 는 V4 가 요구한 정적 검사다. 소스 글자와 파일 실재를 읽어 세는 시험이고 batch 6 의 포함 파일에 들어 있다.

## 4. 검증 매핑

task 의 V 는 모두 `[static]` 으로 적혀 있다. 소스 글자와 명령 종료 코드와 diff 를 기계로 세는 검사라 `static` 하나를 배정했다. 사람 눈 확인으로 갈음한 V 는 없다. 표 칸 안의 파이프는 `\|` 로 이스케이프했다. 마지막 칸은 task 의 V 문구 그대로다. 문체 훅이 막는 연결어미 뒤 쉼표 세 곳(V4 한 곳과 V6 두 곳)만 뺐다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~11 | static | batch 마다 그 batch 의 심볼을 Notes 「심볼 대조표」 행 기준으로 Grep(V1 정규식 그대로)해서 표의 파일에 한 줄 이상 나오는지 본다. 인자 이름·개수·반환 타입은 3절 원문 줄과 나란히 놓고 비교한다. 특히 `computeUnopenedRate` 세 인자와 `countRefundedAfterOpen` 두 인자와 두 결과 타입의 `deployedAt` 과 `formatRefundAfterOpen` 을 본다. 기존 파일의 심볼 7개(`unlockReport` `confirmPayment` `GET` 과 기본 export 4개)는 batch 1 에서 한 번 대조한다. 마지막 batch 11 에서 전체를 돌려 빠진 심볼 0개를 확인한다 | `context/TASK-0a.md` 3절 심볼마다 `rg -n "export (async )?(function\|const\|type\|interface\|class\|default\|\{)[^\n]*\b<심볼>\b" apps/web` 출력이 그 절의 경로(또는 PR 대응표가 적은 경로)에서 한 줄 이상 나오고, 빠진 심볼 0개라는 표가 PR 본문에 있다. 인자 이름·개수·반환 타입은 3절 원문과 같다(특히 `computeUnopenedRate` 세 인자, `countRefundedAfterOpen` 두 인자, `UnopenedRateResult`·`RefundAfterOpenResult` 의 `deployedAt`, `formatRefundAfterOpen`). |
| V2 | 1~11 | static | batch 시작 전에 기준선 1회 돌린다. 매 batch 끝에 1회 돌린다. 마지막 batch 에서 최종 1회 돌린다. 명령은 `gate_verify.sh --base 63977d6` 이고 5단계(install·test·typecheck·lint·build)가 모두 green 이며 `GATE_VERIFY_RESULT=green` 이어야 한다. 기준선과 최종의 vitest 통과 수와 lint 경고 수를 6절에 옮기고 PR 본문에 적는다. 래퍼 출력에 요약 줄이 안 보이면 "확인 못 함"으로 적는다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 기존 테스트 수가 줄지 않았다(머지 전후 vitest 요약 줄의 통과 수를 PR 본문에 적는다). |
| V3 | 11 | static | `git diff --stat main` 출력에서 `apps/web/app/[locale]/` `apps/web/app/actions.ts` `apps/web/app/api/payment/` `apps/web/lib/` `scripts/ops/refund` 로 시작하는 경로가 0건인지 센다. 이 브랜치의 main 대비 diff 에는 에픽 계획 커밋의 `.planning/` 파일이 섞여 있으니 그것은 무시한다. 새 `apps/web/app/api/open-step/open/route.ts` 는 금지 경로가 아니다 | `git diff --stat main` 에 `apps/web/app/[locale]/**`·`apps/web/app/actions.ts`·`apps/web/app/api/payment/**`·`apps/web/lib/**`·`scripts/ops/refund*.mjs` 가 없다(기존 동작 무변경). |
| V4 | 5·6 | static | `guarded-routes.test.ts` 의 세 시험이 통과한다. 시험 1은 종류마다 필요한 개수를 채웠는지 본다(`page` 2 이상과 `opengraph` 2 이상과 `server_action` 2 이상에 `unlock-report`·`confirm-payment` 와 `payment_return` 1 에 `payment-return` 과 `route_handler` 1 이상). 시험 2는 모든 항목의 `module` 파일이 저장소에 있는지 본다. 시험 3은 모든 `module` 원문에 `exportName` 의 export 선언이 있는지 본다. 실패 메시지는 항목의 `name` 과 `module` 을 적는다. PR 본문에는 Notes 「보호 경로 근거」의 Grep 출력(파일:줄)과 추가로 찾은 서버 액션·route 0건과 뺀 후보 2건의 사유를 옮긴다 | 새 비인수 단위 테스트 `apps/web/server/open-step/guarded-routes.test.ts` 가 `OPEN_STEP_GUARDED_ROUTES` 에 `kind` 별로 `page` 2·`opengraph` 2·`server_action` 2 이상(`name` `unlock-report`·`confirm-payment` 포함)·`payment_return` 1(`name` `payment-return`)·`route_handler` 1 이상이 있고 항목마다 `module` 파일이 저장소에 있으며 그 파일 원문에 `exportName` 의 export 선언이 있음을 확인하고 통과한다. 목록에 더한 다른 서버 액션·route 와 그 근거(`rg -n "findUnlockedPurchase\|isUnlocked\|findPurchase" apps/web/app` 출력)가 PR 본문에 있다. |
| V5 | 사람 몫(의존성 커밋) | static | 이 실행에서는 충족하지 못한다. 사람이 승인한 뒤 의존성 커밋을 얹으면 `corepack pnpm install --frozen-lockfile --prefer-offline` 종료 코드 0 과 `pnpm-lock.yaml` 의 네 패키지 고정 판을 확인한다. PR 본문에는 미충족 사실과 사람이 얹는 명령을 적고 승인 위치를 적을 자리를 비워 둔다 | `jsdom`·`@testing-library/react`·`@testing-library/dom`·`server-only` 가 `pnpm-lock.yaml` 에 고정 판으로 있고 `corepack pnpm install --frozen-lockfile --prefer-offline` 가 종료 코드 0 이다. 사람의 의존성 추가 승인 위치(PR 댓글 등)가 PR 본문에 있다. |
| V6 | 2 (Notes 대응표 포함) | static | batch 2 에서 `purchase-store.ts` 머리 주석의 열 10개를 Grep 으로 확인한다. PR 본문 대응표에는 Notes 「PR 대응표 초안」 행마다 정한 값을 옮긴다. 4절 권고와 다르게 정한 행은 이유를 적었다(`paymentKey`·`amount` 의 null 매핑과 환불 스크립트 인자·종료 코드와 기본 export 이름과 테스트 도구). `unlockReport` 필드와 결제 확인 모듈은 `context/TASK-0b.md` 4절과 차이가 없다 | `apps/web/server/purchases/purchase-store.ts` 머리 주석에 `PurchaseRecord` 열 칸(`id`·`product`·`subjectId`·`amount`·`paymentKey`·`paymentConfirmedAt`·`openedAt`·`refundedAt`·`refundInquiryAt`·`refundClaimedAt`)마다 대응하는 `purchases` 칸이나 계산식이 있고 PR 본문 대응표에 `context/TASK-0a.md` 4절의 행마다 정한 값이 있다. 4절 표의 권고와 다르게 정한 행은 이유를 적고 `unlockReport` 필드·결제 확인 모듈이 `context/TASK-0b.md` 4절과 다르면 그 차이를 적는다. |

V5 는 task 가 범위 밖이라고 적은 V 가 아니라서 `out-of-scope` 로 빼지 않았다. 이 실행에서 충족하지 못한다는 사실은 판정 요약 「지금 판정할 것」 1번과 미결 사안 1행에 올렸다.

## 5. 리스크·트레이드오프

- 리스크: 시그니처를 실제 배치에서 그대로 둘 수 없는 곳이 있는가(task 3절 마지막 글머리의 blocked 조건). 후보 네 곳을 확인했다.
  - 파일 구현의 `await` 없는 조건부 갱신은 동기 파일 읽기·쓰기(`readFileSync`·`writeFileSync`)로 낼 수 있다.
  - `getPurchaseStore()` 가 `store()` 가 고른 D1 바인딩을 얻는 길은 `lib/db/index.ts` 가 `d1Binding` 을 내보내면 열린다. TASK-1 이 고친다.
  - `paymentKey`·`amount` 의 null 은 `coalesce` 로 풀린다.
  - 운영자 터미널의 D1 은 `createD1PurchaseStore(db: D1Database)` 가 받는 포트(`prepare`·`bind`·`first`·`run`)를 wrangler CLI 위에 구현하면 된다.
  - 네 곳 모두 심볼 이름·인자·반환 꼴을 바꾸게 하지 않는다.
- 대응: blocked 로 돌리지 않는다. 위 항목이 필요로 하는 변경은 해당 구현 task 의 영향 파일에 올린다.
- 리스크: `ReportContentSource.report` 에 locale 인자가 없다. 열기 전 목차와 열어보기 본문의 언어를 한 곳에서 정할 수 없다.
- 대응: 켜진 언어가 `ko` 뿐이다(`apps/web/i18n/config.ts` 의 `LOCALE_SETTINGS`). 구현은 `DEFAULT_LOCALE` 로 고정한다. 다른 언어를 켜기 전에 ADR-0001 6절을 고쳐야 한다는 점을 PR 본문에 적는다.
- 리스크: 파일 저장소의 읽기·판정·쓰기를 동기 호출로 한 번에 내면 충돌할 수 있다. `lib/db/file.ts` 의 `recordPurchase`·`markPurchaseRefunded` 는 비동기로 `load` 한 뒤 파일 전체를 `save` 한다(`exclusive` 큐). 그 사이에 동기 갱신이 끼면 방금 쓴 `openedAt` 이 이전 스냅샷에 덮일 수 있다. 로컬 `next dev` 에서 결제 확인과 열어보기가 거의 동시에 올 때만 난다.
- 대응: TASK-1 이 같은 큐를 공유하거나 `file.ts` 쪽도 같은 방식으로 맞춘다. 같은 통합 시험을 `sqliteD1()` 위 D1 구현과 임시 디렉터리 위 파일 구현에 모두 돌리는 ADR-0001 리스크 표의 감시책을 그대로 쓴다.
- 리스크: 시험 대역 `sqliteD1()` 의 `run()` 은 `results: []` 만 돌려준다(`apps/web/lib/__tests__/sqliteD1.ts` 39-43줄). 여러 행을 읽는 `listPurchaseTimes` 를 `run().results` 로 시험할 수 없다. 실제 D1 의 `run()` 은 SELECT 행을 돌려준다.
- 대응: TASK-1 이 대역의 `run()` 이 행을 돌려주게 고친다. `lib/__tests__` 는 이 task 의 금지 경로다. 대안은 `first()` 로 `json_group_array` 한 행을 읽는 방식이다.
- 리스크: 운영자 터미널에서 `getPurchaseStore()` 는 D1 바인딩을 얻지 못한다. `getCloudflareContext` 가 던지고 파일 저장소로 물러선다(`lib/db/index.ts` 23-30줄). 운영 스크립트는 wrangler CLI(`scripts/ops/refund-adapters.mjs` 116-145줄의 `createWranglerD1`)로 D1 에 닿는다. 이 CLI 는 `--command` 문자열 하나만 받아서 `bind` 가 없다. 스크립트의 PurchaseStore 는 값을 SQL 문자열에 직접 넣는 어댑터 위에 얹어야 한다.
- 대응: TASK-5·6 이 어댑터와 값 이스케이프를 정한다. ISO 시각과 id 만 받는다는 입력 검증을 함께 둔다. 이 task 의 스텁 진입점 3개는 import 가 없다.
- 리스크: `.ts` 운영 스크립트를 Node 로 바로 돌리려면 상대 import 에 확장자가 필요하다. 이 프로젝트는 확장자를 붙이지 않는다(AGENTS.md). 이 환경의 Node 는 v22.19.0 이라 `.ts` 를 바로 실행한다(22.18 부터 기본).
- 대응: TASK-6 이 실행 도구(의존성 승인 필요)를 쓸지 확장자 규칙의 예외를 둘지 정한다. 이 task 의 스텁은 import 가 없어 Node 로 바로 돈다.
- 리스크: 개발 어댑터(`PAYMENT_MODE=dev`)는 구매 기록을 `settled = 0` 으로 남긴다(`lib/purchase.ts` 117-135줄). ADR 은 `settled` 가 1 이 아닌 행을 `unchanged` 로 보낸다. 로컬과 프리뷰 연기 테스트(81/81 조건)는 개발 어댑터를 쓰므로 열어보기 화면이 뜨지 않는다.
- 대응: TASK-4·8 이 연기 테스트에서 열어보기 화면을 볼 방법을 정한다. 실결제 흐름을 쓸지 시험용 행을 넣을지가 후보다. 이 task 는 사실만 기록한다.
- 리스크: 새 `file-purchase-store.ts` 가 `node:fs` 를 쓰게 된다. AGENTS.md 와 `docs/conventions.md` 4절은 `lib/db/file.ts` 만 예외로 적는다. 이 task 의 스텁은 `node:fs` 를 import 하지 않는다.
- 대응: TASK-1 이 파일 구현을 채울 때 두 문서의 예외 문장에 이 파일을 더한다. `wrangler.jsonc` 에 `nodejs_compat` 가 켜져 있어 번들에 실려도 Workers 에서는 그 함수를 부르지 않는다.
- 리스크: 이 task 의 스텁 route handler 가 TASK-7 의 약관 절 선배포(ADR-0003 배포 순서 2)에 함께 나간다.
- 대응: 스텁은 `{ status: 'error', code: 'store_failed' }` 500 만 내고 본문도 저장소도 건드리지 않는다. 열어보기를 켜지 않는다(task N절). `import 'server-only'` 줄이 번들에 영향을 주지 않는지는 batch 4 의 `build` 가 본다.
- graphify skip 사유: 이 세션에서 graphify MCP 연결이 끊겨 있다. 영향 파일 29개가 모두 신규라 기존 export 를 수정하지 않으므로 공용 심볼 fan-in 검사 대상이 없다. caller 0 대조군도 해당 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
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
| 1 | V1 충족 · static (V1 정규식 Grep): `time.ts` 의 `Clock`(10줄)·`systemClock`(14)·`IsoOffsetError`(17)·`parseIsoWithOffset`(28)·`formatKst`(33)와 `payment-canceller.ts` 의 `PaymentCanceller`(8)·`getPaymentCanceller`(12)가 모두 한 줄 이상 나온다. 기존 파일 7개는 인자 꼴만 대조했다(`unlockReport` actions.ts:134, `confirmPayment` :167, 결제 복귀 `GET` route.ts:19, 기본 export `ResultPage` page.tsx:55·`MatchPage` :48·`OgImage` :28·`MatchOgImage` :33)<br>V2 충족(명령 부분) · static `gate_verify.sh --base 63977d6`. 지시대로 batch 4 를 마친 뒤 한 번만 돌려 batch 1~4 가 함께 덮였다. install·test·typecheck·lint·build 5단계 ok, `GATE_VERIFY_RESULT=green checks=5`. 기준선(batch 1 전)을 따로 안 돌렸고 래퍼가 vitest 통과 수·lint 경고 수를 내지 않아 통과 수 비교는 확인 못 함 | MCP 끊김. 신규 파일만이라 fan-in 없음 | 해당 없음 — 판정 로직이 없는 스텁이라 되돌려서 빨개질 테스트가 없다 | 테스트: 미작성 — 기본값을 돌려주는 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 대응하는 V 줄도 없다(V1·V2 는 static)<br>테스트 이름: 제목 0개 대조, 새 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static (V1 정규식 Grep): `purchase-store.ts` 의 `PremiumProduct`(27줄)·`PurchaseRecord`(29)·`MarkOpenedResult`(42)·`ClaimRefundResult`(46)·`PurchaseTimes`(48)·`PurchaseStore`(56)·`getPurchaseStore`(73)가 모두 한 줄 이상 나온다. `PurchaseStore` 메서드 여덟 개(`findBySubject` `findById` `markOpened` `claimRefund` `completeRefund` `releaseRefundClaim` `backfillOpenedAt` `listPurchaseTimes`)의 인자 이름·개수·반환 타입을 3절 원문과 나란히 대조했다<br>V6(머리 주석 부분) 충족 · static: `^ \*\s+<열>\s+<- ` Grep 한 번에 10줄이 나왔다(10~19줄 `id` `product` `subjectId` `amount` `paymentKey` `paymentConfirmedAt` `openedAt` `refundedAt` `refundInquiryAt` `refundClaimedAt`). 줄마다 대응하는 `purchases` 칸이나 식이 붙어 있다. PR 본문 대응표는 Notes 초안을 옮기는 일이라 이 batch 몫이 아니다<br>V2 충족(명령 부분) · batch 1 행과 같은 한 번의 래퍼 실행(`GATE_VERIFY_RESULT=green checks=5`) | MCP 끊김. 신규 파일만이라 fan-in 없음 | 해당 없음 — 판정 로직이 없는 스텁이라 되돌려서 빨개질 테스트가 없다. `getPurchaseStore` 는 고정 기본값 객체만 낸다 | 테스트: 미작성 — 기본값을 돌려주는 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 대응하는 V 줄도 없다(V1·V6 은 static)<br>테스트 이름: 제목 0개 대조, 새 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static (V1 정규식 Grep): `d1-purchase-store.ts` 의 `createD1PurchaseStore`(14줄), `file-purchase-store.ts` 의 `createFilePurchaseStore`(12), `memory-purchase-store.ts` 의 `MemoryPurchaseStore`(12)·`createMemoryPurchaseStore`(17)가 모두 한 줄 이상 나온다. `D1Database` 는 `@/lib/db/d1` 에서 `import type` 으로 가져왔다. 세 스텁이 `PurchaseStore` 여덟 메서드를 모두 채웠는지는 typecheck 가 봤고 통과했다<br>V2 충족(명령 부분) · batch 1 행과 같은 한 번의 래퍼 실행(`GATE_VERIFY_RESULT=green checks=5`) | MCP 끊김. 신규 파일만이라 fan-in 없음 | 해당 없음 — 판정 로직이 없는 스텁이라 되돌려서 빨개질 테스트가 없다 | 테스트: 미작성 — 기본값을 돌려주는 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 대응하는 V 줄도 없다(V1 은 static)<br>테스트 이름: 제목 0개 대조, 새 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static (V1 정규식 Grep): `report-content-source.ts` 의 `ReportSection`(14줄)·`ReportContent`(19)·`ReportContentSource`(24)·`getReportContentSource`(29), `report-content.ts` 의 `loadReportOutline`(19)·`loadReportSectionTitles`(23)·`loadReportSections`(27)와 타입 재내보냄 세 개(17줄 한 줄), `report-access.ts` 의 `ReportAccess`(11)·`getReportAccess`(15)가 모두 한 줄 이상 나온다<br>V2 충족(명령 부분) · static `gate_verify.sh --base 63977d6` 최종 실행(주석 문구만 고친 뒤 다시 돌린 결과): 5단계 ok, `GATE_VERIFY_RESULT=green checks=5 sha=e64404c tree=cbc3ca077163a7a72327c68121b185bc213e4a8b tests=unset`. `build` 가 통과했으나 `report-content*.ts` 는 아직 어느 route·page 도 import 하지 않아 `import "server-only"` 를 번들러가 푸는지는 이 실행이 시험하지 못했다. batch 5 의 route·`report-view.ts` 가 이 모듈에 닿을 때 확인한다. 이 줄은 아직 지우지 않았다 | MCP 끊김. 신규 파일만이라 fan-in 없음 | 해당 없음 — 판정 로직이 없는 스텁이라 되돌려서 빨개질 테스트가 없다. `canView` 는 늘 false, `report` 는 늘 null 이다 | 테스트: 미작성 — 기본값을 돌려주는 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 대응하는 V 줄도 없다(V1 은 static)<br>테스트 이름: 제목 0개 대조, 새 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · static (V1 정규식 Grep): `report-view.ts` 의 `ReportView`(15줄)·`ReportViewDeps`(20)·`getReportView`(24), `open-report.ts` 의 `OpenReportErrorCode`(18)·`OpenReportResult`(20)·`OpenReportDeps`(24)·`openReport`(30)·`httpStatusOf`(38), `route.ts` 의 `POST`(10)가 모두 한 줄 이상 나온다. 인자 이름·개수·반환 타입을 3절 원문 줄과 나란히 대조했다(`getReportView(product, subjectId, deps?)` `openReport(input, request, deps?)` `httpStatusOf` 의 상태 코드 여섯 값 `200 \| 400 \| 403 \| 404 \| 409 \| 500` 포함)<br>V2 충족(명령 부분) · static `gate_verify.sh --base 63977d6`: batch 5~8 파일을 모두 만든 뒤 한 번 돌렸다(변이 왕복은 batch 6 행). 최종 `GATE_VERIFY_RESULT=green checks=5 sha=e215742 tree=c271f355dd209281c30607f6541a24fa62b1b2df tests=unset`. `unlockGate.test.ts` 는 통과했다(route 와 주석에 `findPurchase` 낱말 없음). 래퍼가 성공 때는 build 출력을 내지 않아 `/api/open-step/open` 이 route 목록에 잡히는지는 눈으로 확인하지 못했다. build 단계 통과로만 안다<br>server-only 줄: `report-view.ts`·`open-report.ts` 는 `./report-content` 를 `import type` 으로만 가져오고 route 는 import 가 없다. 그래서 build 는 이번에도 `report-content*.ts` 의 `import "server-only"` 를 풀지 못했다. 줄은 지우지 않았고 "server-only 줄 보류"도 아니다 | MCP 끊김. 신규 파일만이라 fan-in 없음 | 해당 없음 — 판정 로직이 없는 스텁이라 되돌려서 빨개질 테스트가 없다. `openReport` 는 늘 `store_failed` 이고 `httpStatusOf` 는 늘 500 이다 | 테스트: 미작성 — 기본값을 돌려주는 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 대응하는 V 줄도 없다(V1·V2 는 static)<br>테스트 이름: 제목 0개 대조, 새 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · static (V1 정규식 Grep): `guarded-routes.ts` 의 `GuardedRoute`(17줄)·`OPEN_STEP_GUARDED_ROUTES`(25)가 한 줄 이상 나온다. `GuardedRoute` 필드 다섯 개와 `kind` 다섯 값을 3절 241줄과 대조했고 목록 8건의 `name`·`kind`·`path`·`module`·`exportName` 을 N절 「보호 경로 근거」 표와 한 칸씩 맞췄다<br>V4 충족 · unit `apps/web/server/open-step/guarded-routes.test.ts`: 시험 3개(종류별 개수·module 실재·exportName 선언)가 래퍼 test 단계에서 통과한다. 변이 상태의 red 실행이 `Tests 3 failed \| 741 passed (744)` 를 냈다. 새 시험 3건만 빠진 값이라 원복한 green 은 59파일 744건이다. 기준선 58파일 741건(AGENTS.md 2026-10-11)에서 파일 +1 건 +3 이고 줄지 않았다. green 실행은 요약 줄을 내지 않아 744 통과는 이 계산으로만 안다. PR 본문에 옮길 Grep 출력과 뺀 후보 2건 사유는 N절 「보호 경로 근거」를 그대로 확정한다. 시험 1 은 종류별 최소 개수를 모두 `이상` 으로 봤다(`payment_return` 도 1 이상). V4 원문이 그 종류만 `이상` 없이 "1" 로 적어 두 해석이 가능하지만 목록이 늘어도 깨지지 않는 쪽을 골랐다<br>V2 충족(명령 부분) · batch 5 행과 같은 래퍼 실행 | MCP 끊김. 신규 파일만이라 fan-in 없음 | 변이 세 곳을 한 번에 넣고 래퍼를 돌렸다: (1) `payment-return` 항목 블록 삭제 (2) `open-step-open` 의 `module` 을 `.../open/routeX.ts` 로 (3) `confirm-payment` 의 `exportName` 을 `confirmPaymentX` 로. 판별자는 Grep 한 번(패턴 `routeX\.ts\|confirmPaymentX\|name: "payment-return"`, 대상 `guarded-routes.ts`)이고 결과가 66줄(`confirmPaymentX`)과 72줄(`routeX.ts`) 2건이며 `payment-return` 은 0건이었다. 결과: test 단계 red `Test Files 1 failed \| 58 passed (59)` `Tests 3 failed \| 741 passed (744)`. 이 파일의 시험이 셋뿐이라 셋 모두 빨개졌다. 출력에 시험 3 의 `confirm-payment (apps/web/app/actions.ts) 의 confirmPaymentX` 와 `open-step-open (apps/web/app/api/open-step/open/routeX.ts) 의 POST` 가 찍혔고 시험 2 는 `expect(missing).toEqual([])` 에서 실패했다. 시험 1 의 실패 줄은 래퍼가 끝 40줄만 보여 줘서 잘렸다. 원복은 Write 로 원문을 다시 썼고 Grep 으로 변이 값 0건과 `name:` 8건을 확인했다. 래퍼 재실행이 green 이고 `tree=4292dee723971761e522661bd54164cd038bc5aa` 가 변이 전 첫 green 과 같아 원복이 글자 단위로 같다. `git stash`·`git checkout` 은 쓰지 않았다 | 테스트: apps/web/server/open-step/guarded-routes.test.ts ← V4 — 케이스 3개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (종류별 최소 개수 비교가 경계값 1개다. 나머지 둘은 V4 가 직접 요구한 정적 검사라 다섯 종류 밖이고 V4 때문에 남겼다)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음 (`module`·`exportName` 은 ADR-0001 6절 `GuardedRoute` 의 필드 이름이라 제목에 그대로 썼다)<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V4 대응. 첫 시험은 개수·필수 이름 셋·서버 액션 `path === module` 단언을 한 결과(목록이 형태 요건을 채운다)로 묶었다. 대체한 협력자 0개(실제 파일을 읽는다)<br>주석 문체: 직역·의인화·자리 0건 (`자리표시` 는 `[locale]` 같은 경로 자리표시를 가리키는 말이라 센 대상에서 뺐다) |
| 7 | V1 충족 · static (V1 정규식 Grep): `decide-refund.ts` 의 `REFUND_WINDOW_MS`(13줄)·`RefundDecision`(15)·`RefundInputError`(21)·`decideRefund`(37), `run-refund.ts` 의 `RefundRunResult`(17)·`RefundDeps`(27)·`runRefund`(33)·`parseInquiryAt`(38)·`formatRefundOutcome`(43)·`exitCodeOf`(47)와 재내보냄 `formatKst`(52, `export { formatKst } from "@/server/time"`)가 모두 한 줄 이상 나온다. 인자 이름·개수·반환 타입과 `RefundDecision` 세 변형·`RefundInputError` 코드 여섯 값·`RefundRunResult` 오류 코드 합집합을 3절 원문과 나란히 대조했다. 3절 원문은 재내보냄 경로를 `'../time'` 으로 적었으나 프로젝트 규칙(다른 디렉터리는 `@/` 별칭)에 따라 `@/server/time` 으로 썼다. 같은 모듈이다<br>V2 충족(명령 부분) · batch 5 행과 같은 래퍼 실행(`GATE_VERIFY_RESULT=green checks=5`) | MCP 끊김. 신규 파일만이라 fan-in 없음 | 해당 없음 — 판정 로직이 없는 스텁이라 되돌려서 빨개질 테스트가 없다. `decideRefund` 는 늘 열람함 거절이고 `exitCodeOf` 는 늘 1 이다 | 테스트: 미작성 — 기본값을 돌려주는 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. `REFUND_WINDOW_MS` 는 168시간을 ms 로 쓴 값이라 단위 변환 꼴이지만 이 상수를 지목하는 V 줄이 없다(V1·V2 는 static). 값을 경계로 묻는 시험은 구현 task 몫이다<br>테스트 이름: 제목 0개 대조, 새 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족 · static (V1 정규식 Grep): `unopened-rate.ts` 의 `UNOPENED_WINDOW_MS`(14줄)·`MIN_DENOMINATOR`(17)·`UnopenedRateResult`(23)·`computeUnopenedRate`(33)·`RefundAfterOpenResult`(41)·`countRefundedAfterOpen`(48)·`formatUnopenedRate`(53)·`formatRefundAfterOpen`(58), `backfill-opened-at.ts` 의 `backfillOpenedAt`(12)가 모두 한 줄 이상 나온다. 3절 원문 줄과 나란히 대조했다. `computeUnopenedRate`(33~36줄)는 인자 `rows: readonly PurchaseTimes[]`·`measuredAt: Date`·`deployedAt: Date` 세 개에 반환 `UnopenedRateResult` 로 367줄과 같다. `countRefundedAfterOpen`(48줄)은 인자 `rows`·`deployedAt` 두 개에 반환 `RefundAfterOpenResult` 로 369줄과 같다. `UnopenedRateResult`(24~29줄)는 `deployedAt`·`measuredAt`·`denominator`·`unopened`·`ratePercent`·`verdict` 여섯 필드로 366줄과 같고 `RefundAfterOpenResult`(42~44줄)는 `deployedAt`·`refundedAfterOpen`·`claimedWithoutRefund` 로 368줄과 같다. `formatUnopenedRate`·`formatRefundAfterOpen` 은 370·371줄과 같다. `backfillOpenedAt(deployedAt, deps: { store })` 는 361줄과 같다<br>V2 충족(명령 부분) · static `gate_verify.sh --base 63977d6` 최종 실행: 5단계 ok, `GATE_VERIFY_RESULT=green checks=5 sha=e215742 tree=c271f355dd209281c30607f6541a24fa62b1b2df tests=unset`. 주석 문구만 고친 뒤 다시 돌린 결과다. 래퍼가 vitest 통과 수·lint 경고 수를 내지 않아 lint 경고 수 비교는 확인 못 함 | MCP 끊김. 신규 파일만이라 fan-in 없음 | 해당 없음 — 판정 로직이 없는 스텁이라 되돌려서 빨개질 테스트가 없다. 두 계산 함수는 센 것이 없는 결과를 돌려주고 출력 함수는 `[]` 를 돌려준다 | 테스트: 미작성 — 기본값을 돌려주는 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. `UNOPENED_WINDOW_MS`·`MIN_DENOMINATOR` 는 경계 상수 꼴이지만 이 상수를 지목하는 V 줄이 없다(V1·V2 는 static). 계산의 경계(분모 20, 3/19 반올림)를 묻는 시험은 구현 task 몫이다<br>테스트 이름: 제목 0개 대조, 새 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 충족 · static (Grep): 진입점 셋은 심볼 대조표에 행이 없어 이름 대조 대상이 아니다. 로드맵 검증 칸의 꼴을 Grep 한 번으로 대조했다. `^import ` 는 세 파일 모두 0건이다. `export function main` 이 세 파일 8줄에 있고 `process.exitCode = main();` 이 13줄에 있다. 안내 한 줄은 `console.error` 로 내고 `1` 을 돌려준다. 인자는 읽지 않는다<br>V2 충족(명령 부분) · static `gate_verify.sh --base 63977d6`: 지시대로 batch 9~11 을 모두 만든 뒤 한 번만 돌려 세 batch 가 함께 덮였다. 새 `apps/web/scripts/` 폴더를 typecheck(`tsconfig` 의 `**/*.ts` 에 든다)·lint·build 가 문제 삼지 않았다. 최종 줄은 batch 11 행에 있다 | MCP 끊김. 신규 파일만이라 fan-in 없음 | 해당 없음 — 판정 로직이 없는 스텁이라 되돌려서 빨개질 테스트가 없다. `main` 은 늘 `1` 을 돌려준다 | 테스트: 미작성 — 안내 한 줄과 종료 코드 1 만 내는 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 대응하는 V 줄도 없다(V1·V2 는 static)<br>테스트 이름: 제목 0개 대조, 새 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 충족 · static (V1 정규식 Grep): `ux-key.ts` 의 `OpenStepScreen`(13줄)·`OpenStepElement`(15)·`uxKey`(28)·`UX_KEY_ATTR`(32)·`screenOf`(34), `open-step-state.ts` 의 `OpenStepState`(13)·`OpenStepEvent`(20)·`openStepReducer`(26), `messages.ts` 의 `OpenStepMessages`(10)·`OPEN_STEP_MESSAGES_KO`(19)·`getOpenStepMessages`(29), `terms-messages.ts` 의 `OpenStepTermsMessages`(10)·`OPEN_STEP_TERMS_MESSAGES_KO`(17)·`getOpenStepTermsMessages`(25) 열네 개가 모두 한 줄 이상 나온다. 3절 원문과 나란히 대조했다. `OpenStepElement` 유니온 값 열한 개와 `OpenStepScreen` 값 둘과 `OpenStepState` 변형 다섯과 `OpenStepEvent` 변형 넷과 `OpenStepMessages` 여섯 칸과 `OpenStepTermsMessages` 네 칸의 이름이 모두 같다. `UX_KEY_ATTR` 는 `"data-ux-key"` 다. 서버 전용 모듈의 타입은 `import type` 으로만 가져왔다(`^import ` Grep 에서 batch 10 파일의 `@/server/...` 줄이 모두 `import type` 이다)<br>V2 충족(명령 부분) · batch 9 행과 같은 한 번의 래퍼 실행 | MCP 끊김. 신규 파일만이라 fan-in 없음 | 해당 없음 — 판정 로직이 없는 스텁이라 되돌려서 빨개질 테스트가 없다. `openStepReducer` 는 받은 상태를 그대로 돌려주고 문구 칸은 모두 `""` 다 | 테스트: 미작성 — 기본값을 돌려주는 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. `openStepReducer` 는 화면 동작 판정 꼴이지만 이 전이를 지목하는 V 줄이 없다(V1·V2 는 static). 전이를 묻는 시험은 구현 task 몫이다<br>테스트 이름: 제목 0개 대조, 새 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (첫 작성의 `ux-key.ts` 주석 `가르게` 한 곳을 `돌려주게` 로 고쳤다) |
| 11 | V1 충족 · static (V1 정규식 Grep): `OpenStepReport.tsx` 의 `OpenStepReportProps`(18줄)·`OpenStepReport`(27), `OpenedReport.tsx` 의 `OpenedReportProps`(15)·`OpenedReport`(22), `ReportArea.tsx` 의 `ReportAreaProps`(15)·`ReportArea`(20), `OpenStepTermsSection.tsx` 의 `OpenStepTermsSectionProps`(14)·`OpenStepTermsSection`(18) 여덟 개가 모두 한 줄 이상 나온다. Props 필드 이름·개수·타입을 3절 원문과 나란히 대조했다. `import type { JSX } from "react"` 는 typecheck 가 통과해 `React.JSX` 로 풀린다(A6 확인). 컴포넌트 셋은 빈 `report_area` 컨테이너를 그리고 약관 절은 빈 `<section />` 을 그린다. `@/server/...` 줄은 모두 `import type` 이라 클라이언트 번들에 `server-only` 가 딸려 오지 않는다<br>심볼 대조표 전체(V1) 충족 · static: 새 파일 심볼 79개와 재내보냄 4개와 기존 파일 심볼 7개 90건을 Grep 으로 다시 돌렸다. 빠진 심볼 0개다. 재내보냄은 `report-content.ts:17` 한 줄의 타입 셋(`ReportSection` `ReportContent` `ReportContentSource`)과 `run-refund.ts:52` 의 `formatKst` 다. 기존 7개는 `unlockReport` actions.ts:134·`confirmPayment` :167·`GET` route.ts:19·`ResultPage` page.tsx:55·`MatchPage` :48·`OgImage` :28·`MatchOgImage` :33 이다<br>V2 충족(명령 부분) · static `gate_verify.sh --base 63977d6`: 5단계 ok. 최종 `GATE_VERIFY_RESULT=green checks=5 sha=8344ec3 tree=24bcac0b3dc51e8675757b8e05364758dd249ba7 tests=unset` (첫 실행 뒤 `ux-key.ts` 주석 한 줄을 고치고 다시 돌린 결과이고 6절 기록 전 상태다). 래퍼가 vitest 통과 수와 lint 경고 수를 내지 않아 기준선 대비 비교는 확인 못 함<br>V3 충족 · static (메인 확인): 워커 Bash 권한에서 `git diff --stat main` 이 거부돼 메인이 batch 11 커밋(d3bc5bd) 뒤 `git diff --stat refs/remotes/origin/main` 을 돌렸다. 앱 쪽 변경은 새 파일 29개(`apps/web/server/**` `apps/web/components/open-step/**` `apps/web/scripts/ops/*.ts` `apps/web/app/api/open-step/open/route.ts`)뿐이고 금지 경로 5종(`apps/web/app/[locale]/` `apps/web/app/actions.ts` `apps/web/app/api/payment/` `apps/web/lib/` `scripts/ops/refund*`)은 0건이다. 나머지는 `.planning/` 파일이다<br>V2 최종 (메인 확인): d3bc5bd 에서 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=d3bc5bd`. 같은 커밋에서 `corepack pnpm test --exclude '**/acceptance/**'` 요약이 59파일 744건 통과(기준선 63977d6 은 58파일 741건)이고 lint 는 오류 0 경고 2(기준선과 같은 두 경고)다 | MCP 끊김. 신규 파일만이라 fan-in 없음 | 해당 없음 — 판정 로직이 없는 스텁이라 되돌려서 빨개질 테스트가 없다. 컴포넌트 셋은 늘 같은 빈 컨테이너를 그린다 | 테스트: 미작성 — 빈 컨테이너를 그리는 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 대응하는 V 줄도 없다(V1~V3 는 static). 렌더 시험은 구현 task 몫이다<br>테스트 이름: 제목 0개 대조, 새 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

착수 지점: 63977d6

### 보호 경로 근거 (V4, PR 본문으로 옮긴다)

`apps/web/app` 에서 `findUnlockedPurchase|isUnlocked|findPurchase` 를 쓰는 곳이다(2026-10-12 작업 트리 63977d6).

| 파일:줄 | 쓰는 방식 | 목록의 `name` |
|---|---|---|
| `apps/web/app/[locale]/result/[id]/page.tsx:41,71` | `findUnlockedPurchase("luck-deep", id)` 로 `unlocked` 를 정한다. 160줄에서 `unlocked` 면 `LuckReportView` 아니면 `Paywall` | `result-page` |
| `apps/web/app/[locale]/match/[id]/page.tsx:37,76` | `findUnlockedPurchase("match-deep", id)`. 129줄에서 `!purchase` 면 잠긴 화면과 `Paywall` 이고 아니면 본문 | `match-page` |
| `apps/web/app/[locale]/match/[id]/opengraph-image.tsx:11,87` | `isUnlocked("match-deep", id)` 로 점수와 등급을 보일지 `??` 로 가릴지 정한다 | `match-opengraph` |
| `apps/web/app/actions.ts:14,145` | `unlockReport` 가 `unlockCore` 의 `isUnlocked` 의존으로 넘긴다. 반환은 `{ error }` `{ checkout }` `{}` 뿐이다 | `unlock-report` |

위 Grep 에는 안 잡히지만 목록에 넣은 항목이 넷 있다.

- `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`: 구매를 읽지 않는 공유 이미지다. ADR 이 "결과·궁합 두 opengraph"로 정했고 앞으로 본문을 낼 길을 막아야 해서 넣었다.
- `apps/web/app/actions.ts` 의 `confirmPayment`: `paymentAdapter().confirm` 을 부르고 반환은 `FormState` 다.
- `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` 의 `GET`: 303 이동이나 404 만 내고 응답 본문이 없다.
- 새 `apps/web/app/api/open-step/open/route.ts` 의 `POST`.

ADR 목록 밖에서 본문이나 잠금 판정을 다루는 서버 액션·route 를 더 찾았는가. 0건이다. 확인한 범위는 다음과 같다.

- `"use server"` 는 `apps/web/app/actions.ts` 한 파일뿐이다(Glob 으로 `app` 아래 파일 25개를 확인했고 `components` 에는 서버 액션이 없다).
- 그 파일의 나머지 액션 `createReading` `pickGender` `deleteMyReading` `createMatch` 는 구매 기록도 리포트 본문도 읽지 않는다.
- route handler 는 `app/api/payment/return/...`(목록에 있음)과 `app/api/payment/webhook/route.ts` 둘뿐이다.

뺀 후보와 사유는 둘이다.

- `apps/web/app/api/payment/webhook/route.ts` 의 `POST`: 응답이 상태 코드만 있는 빈 본문(`new Response(null, { status })`)이다. 구매 기록을 쓰기만 한다(`processWebhookRequest`). 잠금 판정도 본문도 다루지 않는다. ADR-0001 2절 마지막 부연대로 렌더 테스트가 목록의 항목마다 `exportName` 을 불러 본문 누출을 본다. 웹훅은 서명 검증이 먼저라 열어보기 입력으로 부를 수 없고 새어 나갈 본문도 없어서 목록에 넣을 이유가 없다.
- `apps/web/app/[locale]/legal/[slug]/page.tsx`: 약관 페이지라 리포트도 구매도 읽지 않는다. TASK-7 이 `OpenStepTermsSection` 을 둔다.

목록 8건의 값이다. `guarded-routes.ts` 에 이 값 그대로 둔다. `path` 는 `[locale]`·`[id]` 자리표시가 든 틀이고 서버 액션은 `module` 과 같은 값이다.

| name | kind | path | module | exportName |
|---|---|---|---|---|
| `result-page` | `page` | `/[locale]/result/[id]` | `apps/web/app/[locale]/result/[id]/page.tsx` | `default` |
| `match-page` | `page` | `/[locale]/match/[id]` | `apps/web/app/[locale]/match/[id]/page.tsx` | `default` |
| `result-opengraph` | `opengraph` | `/[locale]/result/[id]/opengraph-image` | `apps/web/app/[locale]/result/[id]/opengraph-image.tsx` | `default` |
| `match-opengraph` | `opengraph` | `/[locale]/match/[id]/opengraph-image` | `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` | `default` |
| `unlock-report` | `server_action` | `apps/web/app/actions.ts` | `apps/web/app/actions.ts` | `unlockReport` |
| `confirm-payment` | `server_action` | `apps/web/app/actions.ts` | `apps/web/app/actions.ts` | `confirmPayment` |
| `payment-return` | `payment_return` | `/api/payment/return/[locale]/[productId]/[targetId]` | `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | `GET` |
| `open-step-open` | `route_handler` | `/api/open-step/open` | `apps/web/app/api/open-step/open/route.ts` | `POST` |

`guarded-routes.ts` 머리 주석에는 뺀 후보 두 건의 사유와 약관 환불 정책 페이지의 slug(`refund`, 주소 `/legal/refund`)를 남긴다. 4절 표가 맡긴 값이다.

`guarded-routes.test.ts` 설계다. 시험 제목은 결과만 쓴다.

- 저장소 뿌리는 `fileURLToPath(new URL("../../../../", import.meta.url))` 로 잡는다. `apps/web/server/open-step/` 에서 뿌리까지 네 칸이다.
- 시험 1 "보호 경로 목록은 종류마다 필요한 개수를 채운다": 종류별 개수를 세고 `unlock-report`·`confirm-payment`·`payment-return` 이름을 확인한다. 서버 액션 항목은 `path === module` 도 함께 본다. 목록이 비면 이 시험이 먼저 실패해서 아래 두 시험이 빈 목록에서 거짓 통과하지 않는다.
- 시험 2 "보호 경로 목록의 모든 module 파일이 저장소에 있다": `readFileSync` 가 던지지 않아야 한다. 실패 메시지에 `name` 과 `module` 을 적는다.
- 시험 3 "보호 경로 목록의 모든 module 원문에 exportName 의 export 선언이 있다": `default` 는 `/^export\s+default\b/m` 로 본다. 그 밖의 이름은 `new RegExp("^export\\s+(async\\s+)?(function|const|class)\\s+" + exportName + "\\b", "m")` 로 본다.

### 심볼 대조표 (V1)

V1 정규식은 `export (async )?(function|const|type|interface|class|default|\{)[^\n]*\b<심볼>\b` 이다. batch 마다 자기 행을 Grep 으로 대조하고 batch 11 에서 전체를 한 번 더 돌린다. 새 파일의 심볼 79개와 재내보냄 4개(`report-content.ts` 의 타입 세 개와 `run-refund.ts` 의 `formatKst`)와 기존 파일의 심볼 7개(`unlockReport` `confirmPayment` `GET` 과 기본 export 4개)를 합쳐 90건을 본다. 「스텁 기본값」 칸은 값을 정하는 곳이고 타입과 인터페이스는 값이 없다. 날짜 기본값은 `new Date(0)` 이고 배열은 `[]` 문자열은 `""` 숫자는 `0` 이다.

| 파일 | batch | 심볼 | 스텁 기본값 |
|---|---|---|---|
| `apps/web/server/time.ts` | 1 | `Clock` `systemClock` `IsoOffsetError` `parseIsoWithOffset` `formatKst` | `systemClock` 은 실제 `{ now: () => new Date() }` 다. `IsoOffsetError` 는 `raw` 를 담는 실제 클래스다. `parseIsoWithOffset` 은 `new Date(0)` 을 돌려준다. `formatKst` 는 `""` 를 돌려준다 |
| `apps/web/server/refund/payment-canceller.ts` | 1 | `PaymentCanceller` `getPaymentCanceller` | `cancel` 은 `{ ok: false, message: "" }` |
| `apps/web/server/purchases/purchase-store.ts` | 2 | `PremiumProduct` `PurchaseRecord` `MarkOpenedResult` `PurchaseStore` `getPurchaseStore` `ClaimRefundResult` `PurchaseTimes` | `getPurchaseStore` 는 기본 구현 객체를 돌려준다. `findBySubject`·`findById` 는 null. `markOpened` 는 `{ result: "not_openable", reason: "not_confirmed" }`. `claimRefund` 는 `"already_refunded"`. `completeRefund`·`releaseRefundClaim` 은 undefined. `backfillOpenedAt` 은 `{ updated: 0 }`. `listPurchaseTimes` 는 `[]` |
| `apps/web/server/purchases/d1-purchase-store.ts` | 3 | `createD1PurchaseStore` | 위 기본 구현 객체와 같은 값이다. 파일마다 직접 둔다. 공용 헬퍼 파일을 새로 만들지 않는다 |
| `apps/web/server/purchases/file-purchase-store.ts` | 3 | `createFilePurchaseStore` | 같다 |
| `apps/web/server/purchases/memory-purchase-store.ts` | 3 | `MemoryPurchaseStore` `createMemoryPurchaseStore` | 같다. 더해서 `snapshot` 은 null 이고 `failNext` 는 아무것도 안 한다 |
| `apps/web/server/open-step/report-content-source.ts` | 4 | `ReportSection` `ReportContent` `ReportContentSource` `getReportContentSource` | `report` 는 null. 머리에 `import 'server-only'` |
| `apps/web/server/open-step/report-content.ts` | 4 | `loadReportOutline` `loadReportSectionTitles` `loadReportSections` 와 재내보냄 `ReportSection` `ReportContent` `ReportContentSource` | `{ title: "", toc: [] }` 와 `[]` 와 `[]`. 머리에 `import 'server-only'`. 앱 파일 가운데 `./report-content-source` 를 import 하는 곳은 이 모듈뿐이다 |
| `apps/web/server/open-step/report-access.ts` | 4 | `ReportAccess` `getReportAccess` | `canView` 는 false |
| `apps/web/server/open-step/report-view.ts` | 5 | `ReportView` `ReportViewDeps` `getReportView` | `{ kind: "unchanged" }` |
| `apps/web/server/open-step/open-report.ts` | 5 | `OpenReportErrorCode` `OpenReportResult` `OpenReportDeps` `openReport` `httpStatusOf` | `openReport` 는 `{ status: "error", code: "store_failed" }`. `httpStatusOf` 는 `500` |
| `apps/web/app/api/open-step/open/route.ts` | 5 | `POST` | `Response.json({ status: "error", code: "store_failed" }, { status: 500 })`. 요청 본문도 저장소도 읽지 않는다 |
| `apps/web/server/open-step/guarded-routes.ts` | 6 | `GuardedRoute` `OPEN_STEP_GUARDED_ROUTES` | 위 8건(실제 목록) |
| `apps/web/server/refund/decide-refund.ts` | 7 | `REFUND_WINDOW_MS` `RefundDecision` `RefundInputError` `decideRefund` | `REFUND_WINDOW_MS = 168 * 60 * 60 * 1000`. `RefundInputError` 는 `constructor(code, message = code)` 실제 클래스. `decideRefund` 는 `{ kind: "reject", reason: "opened", openedAt: new Date(0) }` |
| `apps/web/server/refund/run-refund.ts` | 7 | `RefundRunResult` `RefundDeps` `runRefund` `parseInquiryAt` `formatRefundOutcome` `exitCodeOf` 와 재내보냄 `formatKst` | `runRefund` 는 `{ outcome: "error", purchaseId: args.purchaseId, code: "not_found", message: "" }`. `parseInquiryAt` 은 `new Date(0)`. `formatRefundOutcome` 은 `[]`. `exitCodeOf` 는 `1` |
| `apps/web/server/metrics/unopened-rate.ts` | 8 | `UNOPENED_WINDOW_MS` `MIN_DENOMINATOR` `UnopenedRateResult` `computeUnopenedRate` `RefundAfterOpenResult` `countRefundedAfterOpen` `formatUnopenedRate` `formatRefundAfterOpen` | `UNOPENED_WINDOW_MS = 168 * 60 * 60 * 1000` 과 `MIN_DENOMINATOR = 20`. `computeUnopenedRate(rows, measuredAt, deployedAt)` 는 `{ deployedAt, measuredAt, denominator: 0, unopened: 0, ratePercent: null, verdict: "not_judged" }`. `countRefundedAfterOpen(rows, deployedAt)` 는 `{ deployedAt, refundedAfterOpen: 0, claimedWithoutRefund: 0 }`. 출력 함수 둘은 `[]` |
| `apps/web/server/open-step/backfill-opened-at.ts` | 8 | `backfillOpenedAt` | `{ updated: 0 }` |
| `apps/web/components/open-step/ux-key.ts` | 10 | `OpenStepScreen` `OpenStepElement` `uxKey` `UX_KEY_ATTR` `screenOf` | `UX_KEY_ATTR = "data-ux-key"`. `uxKey` 는 `""`. `screenOf` 는 `"01"` |
| `apps/web/components/open-step/open-step-state.ts` | 10 | `OpenStepState` `OpenStepEvent` `openStepReducer` | 받은 `state` 를 그대로 돌려준다 |
| `apps/web/components/open-step/messages.ts` | 10 | `OpenStepMessages` `OPEN_STEP_MESSAGES_KO` `getOpenStepMessages` | 여섯 칸 모두 `""` 다(문구는 TASK-3). `getOpenStepMessages` 는 `OPEN_STEP_MESSAGES_KO` 를 돌려준다 |
| `apps/web/components/open-step/terms-messages.ts` | 10 | `OpenStepTermsMessages` `OPEN_STEP_TERMS_MESSAGES_KO` `getOpenStepTermsMessages` | 네 칸 모두 `""` 다(문구는 TASK-7). 함수는 `OPEN_STEP_TERMS_MESSAGES_KO` 를 돌려준다 |
| `apps/web/components/open-step/OpenStepReport.tsx` | 11 | `OpenStepReportProps` `OpenStepReport` | `'use client'`. 빈 `report_area` 컨테이너 `<div data-ux-key={uxKey(screenOf(props.product), "report_area")} />` |
| `apps/web/components/open-step/OpenedReport.tsx` | 11 | `OpenedReportProps` `OpenedReport` | 같은 빈 컨테이너 |
| `apps/web/components/open-step/ReportArea.tsx` | 11 | `ReportAreaProps` `ReportArea` | 같은 빈 컨테이너(`props.view.product`) |
| `apps/web/components/open-step/OpenStepTermsSection.tsx` | 11 | `OpenStepTermsSectionProps` `OpenStepTermsSection` | 빈 `<section />` |
| `apps/web/app/actions.ts` (기존 변경 없음) | 1 | `unlockReport` `confirmPayment` | 시그니처만 대조한다(134-159줄과 167-187줄) |
| `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` (기존) | 1 | `GET` | 시그니처만 대조한다(19-42줄) |
| 기존 기본 export 4개 | 1 | `Page`·`Image` 는 실제로 `ResultPage`(result `page.tsx:55`) `MatchPage`(match `page.tsx:48`) `OgImage`(result `opengraph-image.tsx:28`) `MatchOgImage`(match `opengraph-image.tsx:33`) | 인자 `{ params: Promise<{ locale: string; id: string }> }` 가 일치한다(`page.tsx` 의 `type Params`) |

3절에 있으나 이 task 가 두지 않는 것은 다섯이다. `apps/web/migrations/0005_open_step_columns.sql`(TASK-1). `apps/web/app/[locale]/legal/[slug]/page.tsx` 의 `OpenStepTermsSection` 배치(TASK-7). 메시지 사전 JSON 키 `openStep.*`·`openStepTerms.*`(TASK-3·7). `.planning/epics/open-to-unlock/deploy-checklist.md`(TASK-8). 페이지와 opengraph 의 `getReportView` 연결(TASK-4).

스텁 파일 공통 규칙이다.

- 파일 첫머리 `/** */` 에 이 파일이 무엇이고 왜 스텁인지 한국어 "~다" 체로 적는다.
- 안 쓰는 인자가 있는 파일에는 `/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */` 를 둔다. ESLint 9 가 안 쓰는 지시문을 경고로 알려 주므로 구현 뒤 지우는 것을 잊지 않는다.
- `apps/web/app` 아래 파일의 주석에는 `findPurchase` 라는 낱말을 쓰지 않는다.
- 운영 스크립트 진입점은 `export function main(): number` 가 안내 한 줄을 `console.error` 로 내고 `1` 을 돌려준다. 파일 끝에서 `process.exitCode = main();` 을 한다. 모듈이어야 `isolatedModules` 를 통과한다.

### PR 대응표 초안 (V6, PR 본문으로 옮긴다)

`context/TASK-0a.md` 4절의 행마다 Source 에서 다시 확인한 값이다. 확인 날짜는 2026-10-12 이고 작업 트리는 63977d6 이다. `context/TASK-0b.md` 4절(`unlockReport` 필드와 결제 확인 모듈)과의 차이는 없다.

| 항목 | 4절 권고 | 확인한 Source | 정한 값 | 4절과 다른 점·이유 |
|---|---|---|---|---|
| 새 모듈 디렉터리 | ADR 경로 그대로 새로 만든다 | `apps/web` 아래에 `server/`·`components/open-step/`·`scripts/` 가 없다. 기존 서버 코드는 `apps/web/lib/` 에 있다 | ADR 경로 그대로 | 같다 |
| 구매 기록 칸 | `product`←`product_id`. `subjectId`←`target_id`. `paymentKey`←`payment_id`. `paymentConfirmedAt`←`settled = 1` 인 행의 `paid_at` | `migrations/0001_init.sql`(`product_id` `target_id` `transaction_id` `settled` `paid_at`). `0002_purchase_payment.sql`(`amount` `payment_id` `refunded_at`). `0004_purchase_consent.sql`(`consented_at`). `payment_confirmed_at` 칸은 없다 | `id`←`id`. `product`←`product_id`. `subjectId`←`target_id`. `amount`←`coalesce(amount, 0)`. `paymentKey`←`coalesce(payment_id, '')`. `paymentConfirmedAt`←`settled = 1` 이면 `paid_at` 아니면 null. `openedAt`←`opened_at`. `refundedAt`←`refunded_at`. `refundInquiryAt`←`refund_inquiry_at`. `refundClaimedAt`←`refund_claimed_at`. 뒤 세 칸은 0005 이관이 더한다. 파일 저장소(`.data/store.json` 키 `${productId}:${targetId}`)는 `productId` `targetId` `paymentId` `paidAt`+`settled` 로 같은 대응이다. 새 필드 세 개는 같은 객체에 ISO 문자열로 더한다 | 다르다. `amount`·`paymentKey` 의 null 을 `0`·`''` 로 읽는다. ADR 타입이 null 을 받지 않는데 무료 기간 기록(`settled = 0`)은 두 칸이 null 이다. 그런 행은 `paymentConfirmedAt` 이 null 이라 `unchanged` 로만 쓰인다 |
| 상품 칸 이름 | `product_id` | `0001_init.sql` purchases 표. `lib/db/d1.ts` 48-59줄(`PurchaseRow`). 값은 `ProductId = "match-deep" \| "luck-deep"`(`packages/narrate/src/products.ts:28`) | `product_id`. 채우기의 `product_id in ('luck-deep', 'match-deep')` 와 `listPurchaseTimes` 거르기에 그대로 쓴다 | 같다 |
| 기존 `paid_at` 의 꼴 | 새 칸도 같은 꼴로 쓰고 SQL 비교는 `julianday` | `lib/db/d1.ts:169` 와 `lib/db/file.ts:164` 가 `new Date().toISOString()` 으로 쓴다. 웹훅의 환불 시각도 같은 꼴이다(`lib/payment/webhookOutcome.ts:130`). 포트원 응답의 `paidAt`(`lib/payment/verify.ts`)은 DB 에 쓰지 않는다 | UTC `Z` 꼴에 밀리초가 붙은 ISO 문자열(예 `2026-10-12T03:04:05.678Z`). 새 시각도 `toISOString()` 으로 쓰고 SQL 안 비교는 `julianday(...)` 로 한다 | 같다 |
| SQL 자리표시 | `?NNN` 으로 쓰고 시험은 `sqliteD1()` | 기존 `d1.ts` 는 번호 없는 `?` 만 쓴다(98·132·177줄 등). `sqliteD1` 은 `node:sqlite` 위에 있다(`lib/__tests__/sqliteD1.ts`) | 새 SQL 은 ADR 대로 `?NNN` 이다. 채우기가 `?1` 을 두 번 쓴다 | 같다. 다만 `node:sqlite` 가 `?NNN` 을 받는지는 이 task 에서 실행으로 확인하지 못했다(무인 워커의 임의 코드 실행 금지). TASK-1 의 첫 통합 시험이 확인할 항목이다 |
| 마이그레이션 디렉터리 | `apps/web/migrations/0005_open_step_columns.sql` | 0001~0004 까지 있다. 운영 적용은 `apps/web/package.json` 의 `d1:remote` 이고 사람 몫이다 | 이 task 는 파일을 더하지 않는다 | 같다 |
| 메시지 사전 위치 | `openStep.*` 는 `i18n/<locale>/ui.json`. `openStepTerms.*` 는 `i18n/legal/KR.ko.json` | `apps/web/messages/` 는 없다. 읽기는 `i18n/messages.ts` 가 한다(한국어 JSON 이 타입 기준본이고 빠진 키는 타입 오류). `KR.ko.json` 은 문서 객체 배열이고 `slug: "refund"` 가 592줄에 있다 | `openStep` 은 각 `i18n/<locale>/ui.json` 의 새 객체다. `openStepTerms` 는 `KR.ko.json` 의 `slug: "refund"` 문서 객체 안 필드다. `getOpenStepTermsMessages(locale)` 는 나라를 받지 않으므로 `editionFor(locale)` 의 첫 운영 판을 읽는다 | 같다. 후속 영향이 둘 있다. `openStep` 키를 더하면 다른 8개 언어 `ui.json` 도 같은 키를 가져야 한다(TASK-3). 다른 나라 판을 운영으로 켜서 문구가 나라마다 달라지면 `getOpenStepTermsMessages` 에 나라 인자가 필요하다(ADR 개정) |
| 환불 스크립트 진입점·인자·종료 코드 | 진입점은 `scripts/ops/refund.mjs`. 위치 인자와 종료 코드 대응은 TASK-0a 가 정한다 | `scripts/ops/refund.mjs` 인자는 `<결제 아이디> --reason "<사유>" (--local \| --remote) [--env] [--execute] [--orphan]`(4줄). 종료 코드는 0 정상·1 사용법 오류·2 판정 거절·3 외부 호출 실패·4 부분 완료(22-29줄). `refund-rules.mjs:12` 의 `EXIT`. 본체 `refund-run.mjs`. D1 은 wrangler CLI(`refund-adapters.mjs:116-145`) | 진입점은 `scripts/ops/refund.mjs`. 위치 인자(결제 아이디 `payment_id`)를 유지하고 `--inquiry-at <ISO 8601 + 오프셋>` 만 필수로 더한다. 진입점이 결제 아이디로 구매 행을 찾아 `purchases.id` 를 `runRefund({ purchaseId, inquiryAt })` 에 넘긴다. 종료 코드는 ADR-0002 대로 `exitCodeOf` 가 0 환불·2 거절(열람함 또는 기간 지남)·1 입력 오류 또는 취소 실패 또는 저장 실패다. 기존 3·4 는 TASK-5 가 없앤다. "취소 요청 성공 기록 실패"는 구매 id 와 복구 SQL 을 출력 줄로 남긴다 | 다르다. ADR 6절의 `--purchase <id>`(구매 행 id) 대신 기존 위치 인자를 유지한다. 운영 절차(`refund.mjs` 15-20줄)와 포트원 콘솔이 주는 값이 결제 아이디이기 때문이다. 종료 코드 3·4 폐지는 `refund.mjs` 22-29줄 안내와 `refund.test.mjs`·`refund-run.test.mjs` 의 종료 코드 단언을 TASK-5 가 같이 고쳐야 한다. 이 task 는 `scripts/ops/refund*.mjs` 를 건드리지 않는다 |
| 운영 스크립트 `apps/web/scripts/ops/*.ts` | 경로를 지킨다. 실행 방법은 TASK-6 이 정한다 | 기존 운영 스크립트는 저장소 뿌리 `scripts/ops/*.mjs` 다. Node 는 v22.19.0 이다 | 경로는 `apps/web/scripts/ops/` 그대로다. 스텁 3개는 import 없이 종료 코드 1 이다 | 같다. 상대 import 확장자 문제는 5절에 적었다 |
| 지금 `ReportAccess` 가 따를 기존 접근 규칙 | 구매 기록만으로 본문을 보이고 `isOwner` 는 본문을 가르지 않는다 | 결과 `page.tsx:71,160` 과 궁합 `page.tsx:76,129` 와 궁합 공유 이미지 `opengraph-image.tsx:87` 이 `findUnlockedPurchase` 나 `isUnlocked` 만으로 가른다. `isOwner` 는 결과 `page.tsx:75` 에서 영수증 줄과 성별 받기 구획에 쓰인다(`genderPickView`: 리포트가 있으면 소유자와 상관없이 결제 구획). 궁합 `page.tsx:93` 에서는 지우기 버튼과 영수증에만 쓰인다 | `getReportAccess().canView` 는 그 리포트의 대상(결과이거나 궁합과 두 결과)이 저장소에 있으면 true 다. 쿠키와 소유자와 구매 여부는 보지 않는다. 구매 여부는 `PurchaseStore` 가 404·409 로 가른다. 2026-10-11 사람 결정(ADR-0001 2절)을 그대로 따른다 | 같다. 규칙은 바꾸지 않는다 |
| `unlockReport` 의 `FormData` 필드 | `locale`·`productId`·`targetId`·`consent`(`"on"`) | `apps/web/app/actions.ts` 27-30줄(`locale`). 149-151줄(`productId` `targetId` `consent === "on"`). 157줄 `revalidatePath("/")`. 폼은 `components/premium/CheckoutForm.tsx` 177-179줄(숨은 칸 셋)과 197줄(`name="consent"`). 판정은 `lib/unlock.ts` 의 `unlockCore` | 네 필드 그대로다. 픽스처 구매는 `productId` 가 상품이고 `targetId` 가 subjectId 다. `next/cache` 대체가 필요할 수 있다 | 같다. `context/TASK-0b.md` 4절과 차이가 없다 |
| `confirmPayment` 의 결제 확인 모듈 | `@/lib/purchase` 의 `paymentAdapter().confirm(...)`. 대상 확인은 `@/lib/payment/confirm` 의 `targetExists` | `actions.ts:167-187`(입력 꼴이 ADR 과 같고 `CheckoutForm.tsx:145` 가 같은 객체로 부른다). `lib/purchase.ts:149-184` 의 포트원 어댑터가 `confirmPortonePayment`(`lib/payment/confirm.ts`)를 부른다. 그 안에서 `fetchPayment`(`lib/payment/portoneClient.ts`)가 `fetch` 로 나간다. 개발 어댑터(`purchase.ts:125-134`)는 외부 호출이 없다 | 외부 호출이 `fetch` 밖으로 나가면 TASK-0b 가 `@/lib/purchase` 의 `paymentAdapter` 를 대체한다 | 같다. `context/TASK-0b.md` 4절과 차이가 없다 |
| 환불된 구매의 기존 렌더에 본문이 나가는지 | 안 나가는 것으로 읽힌다. 확인해 적는다 | `lib/purchase.ts:35-38` 의 `findUnlockedPurchase` 는 `refundedAt` 이 있으면 null 이다. 결과 `page.tsx:160` 은 `unlocked` 가 거짓이면 `Paywall` 이다. 궁합 `page.tsx:129` 는 `!purchase` 면 잠긴 화면과 `Paywall` 이다. 궁합 공유 이미지(`:87`)는 `??` 로 가린다. `lib/__tests__/purchase.test.ts` 58-62줄과 71-74줄이 같은 판정을 시험한다 | 환불된 구매는 기존 렌더에서도 본문이 안 나간다. PO 에게 알릴 일이 없다 | 같다. 다만 `Paywall` 의 미리보기(결과 `page.tsx:181-185` 의 첫 챕터 카드와 궁합 `page.tsx:142` 의 첫 축 카드)는 환불이나 미구매에 원래 보인다. 기존 제품 결정이고 이 에픽(PRD 5절)이 바꾸지 않는다 |
| 약관 환불 정책 slug | `guarded-routes.ts` 와 같은 곳에 주석으로 남긴다 | `apps/web/lib/legal.ts:147` 의 `LEGAL_SLUGS`. `i18n/legal/KR.ko.json:592` 의 `slug: "refund"`. 페이지는 `app/[locale]/legal/[slug]/page.tsx`(기본 export `LegalPage`) | `refund`(주소 `/legal/refund`). `guarded-routes.ts` 머리 주석에 남긴다 | 같다. 별도로 기존 환불 정책 문장과 새 절의 충돌을 미결 사안 2행으로 올렸다 |
| 배포 체크리스트 경로 | `.planning/epics/open-to-unlock/deploy-checklist.md` | TASK-8 몫이라 이 task 에서 확인하지 않는다(다른 epic 산출물 격리) | TASK-8 이 정한다 | 해당 없다 |
| 테스트 도구 | `jsdom`·RTL·`server-only` 는 TASK-0a 가 더한다 | 루트 `vitest.config.ts`(별칭 `@` 가 `apps/web`). `vitest ^3.2.4`. `jsdom`·`@testing-library/*`·`server-only` 는 `node_modules` 에 없다. `sqliteD1()` 은 있다(`lib/__tests__/sqliteD1.ts:26`) | 의존성은 이번 실행에서 더하지 않는다(판정 요약 1번). `sqliteD1()` 은 그대로 쓴다 | 다르다. 사람 승인 전이라 V5 를 비워 둔다. 대안과 조치는 미결 사안 1행에 있다 |
| 서버 액션·결제 복귀 경로 | ADR 6절과 같다 | `actions.ts` 의 `unlockReport(_prev, formData)` 와 `confirmPayment(input)`. `api/payment/return/.../route.ts` 의 `GET(request, { params })`(Promise) | 시그니처를 바꾸지 않는다 | 같다 |
| 기본 export 이름(ADR 6절의 `Page`·`Image`) | 4절에 행이 없다 | 실제 이름은 `ResultPage`·`MatchPage`·`OgImage`·`MatchOgImage` 다 | V1 대조표에서 기본 export 로 읽는다. 목록의 `exportName` 은 `default` 다 | 다르다. ADR 의 `Page`·`Image` 는 일반 이름이다. 파일을 고칠 수 없으므로(V3) 이름을 맞추지 않는다 |

### PR 본문에 옮길 것

- 심볼 대조표 결과: 90건 가운데 빠진 심볼 0개(batch 11 의 대조 결과).
- V2: 기준선과 최종의 vitest 통과 수와 lint 경고 수.
- V3: `git diff --stat main` 의 금지 경로 0건.
- V4: 위 「보호 경로 근거」의 Grep 출력과 추가로 찾은 서버 액션·route 0건과 뺀 후보 2건의 사유.
- V5: 미충족과 사람이 얹는 명령과 승인 위치를 적을 자리.
- V6: 위 「PR 대응표 초안」 전체와 `context/TASK-0b.md` 4절과 차이가 없다는 한 줄.
- 판정 요약의 「지금 판정할 것」과 미결 사안 표는 요약하지 않고 옮긴다(`skills/impl-plan/SKILL.md` 절차 4 의 0번). 미결 사안이 2건이라 PR 은 draft 로 보낸다.
- PO 알림: 기존 환불 정책 문장 충돌(미결 사안 2행). 환불된 구매의 기존 렌더에는 본문이 나가지 않으므로 그 건의 알림은 필요 없다.

