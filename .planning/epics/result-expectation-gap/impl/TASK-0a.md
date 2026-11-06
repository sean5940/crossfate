<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: draft
epic-key: result-expectation-gap
task-id: TASK-0a
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0016~0020 6절의 새 모듈을 타입 기본값 스텁으로 두고 반응 표 이관과 시험 진입점 둘을 더하며 ADR N절이 맡긴 Source 대응을 적는다

## 판정 요약

- 만드는 것: 새 모듈 파일 36개와 이관 SQL 1개 그리고 새 단위 테스트 3개. 6절 export 107개를 타입 기본값 몸체로 두고 시험 진입점 `resultPageElement`·`privacyPageElement` 는 `refundPolicyPageElement` 와 같은 방식으로 지금 페이지를 감싸 그대로 그린다. Source 대응 값은 N절에 미리 적었다. worker 가 명령을 다시 돌려 PR 본문 대응표로 옮긴다.
- 지금 판정할 것(task V·brief·ADR 과 다르게 가는 결정과 상류에 올릴 사실):
  1. 운영 `luck-deep` 가격이 `TEST_PAYMENT_MAX_AMOUNT.KRW`(1000)와 같다(`packages/narrate/src/products.ts` 49행). ADR-0018 2절은 "실판매가가 1000 이하이면 이 기준값을 먼저 고친다"고 했다. 이대로면 실결제가 전부 테스트 결제가 되어 전환율이 늘 0 이다. 스텁은 6절대로 1000 을 둔다. PO 결정이 필요하다.
  2. 올해·이달 운세 문장 목록 길이가 3 미만이다. `thisYearLine`(`fortune.ts` 196~203행)은 문자열 하나를 내고 이달 운세 함수가 없다. 올해 1 + 이달 0 = 1 이라 요약 3줄이 안 나온다. task 3절대로 PR 본문 첫머리에 올리고 머지 전에 사람에게 알린다(INDEX N절 상류 확인 요청 1). 스텁 머지는 막지 않는다.
  3. 성격 설명 "특징 문장 목록" 이 Source 에 없다. 가까운 후보인 유형 설명(`TypeName.blurb`+`scene`: `typeNames.ts` 26~39행)은 유형마다 2문장이라 3 미만이다. 다른 후보 `DomainSection.points`(`profile.ts` 255행)는 0~5 이고 worker 가 최소값을 센다. 3 미만이면 ADR-0016 2절대로 CR 로 돌린다.
  4. 켠 로캘이 `ko` 하나뿐이고 `GLOBAL.en` 판이 없다(`apps/web/i18n/config.ts`). 두 진입점도 `ko` 만 받는다(INDEX N절 상류 확인 요청 2).
  5. 6절 시그니처와 다르게 가는 곳 넷. (가) `resultUxKey` 오버로드 세 줄 대신 제네릭 한 줄 `<S extends ResultScreen>(screen: S, element: ElementsByScreen[S])`. 오버로드는 `export function resultUxKey` 가 네 줄이 되어 V1 "정확히 한 줄"을 어긴다. (나) `export type BirthFixtureInput = BirthInput` 별칭. `export type { … } from` 재수출은 V1 정규식에 안 걸린다. (다) ADR 의 `AppLocale` 은 Source 에 없다. `Locale`(`@crossfate/narrate` `locale.ts` 22행)을 `import type { Locale as AppLocale }` 로 받는다. (라) 6절에 export 로 안 적힌 `buildFoldedSections`·`PRIVACY_SLUG` 는 만들지 않는다. 슬러그 `"privacy"` 는 `privacy-page-element.ts` 안 비공개 상수다. `result-reaction-privacy.json` 과 `i18n/<locale>/` 키는 task 2절 제외다.
  6. V4 의 "기존 시험 결과 id" 는 단위 시험에 없다(결과 id 를 만드는 기존 시험은 모두 저장소 대역). 새 시험이 `@/lib/store` 의 `getReading` 을 대체해 고정 id `result-fixture-1` 과 고정 `BirthInput` 을 준다. 의도는 같다.
- 남은 위험: (a) 이관 번호 0006 을 다른 에픽 가지(`origin/epic/fortune-calendar`·`origin/epic/global-launch`)가 먼저 잡았는지 확인하지 못했다(Bash `git ls-tree` 거부). worker 가 batch 10 시작 때 본다. (b) V4 시험의 대체 목록이 길다. (c) `verify_gate_mapping.py` 가 `skipped` 다(task 4절의 `V1 [static]:` 꼴을 스크립트 정규식 `V{n}:` 이 못 읽음). 4.2 표를 손으로 대조했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `luck-deep` 실판매가 1000 = 테스트 결제 상한 1000 | PO (ADR-0018 N절 상류 확인 요청) | 상한을 가격 미만으로 고치거나 가림 방식을 바꿀지 결정한다. 결정 전 스텁은 1000 |
| 올해 1 + 이달 0 문장이라 운세 요약 3줄 불가 | PO·사람 (INDEX N절 상류 확인 요청 1) | 이달 운세 문장 신설 CR 또는 요약 줄 수 변경 CR. PR 본문 첫머리에 적고 머지 전 알린다 |
| 특징 문장 최소 3 미만(유형 설명 2문장) | PO·사람 | 특징 문장 정의를 정하거나 CR 로 돌린다. worker 가 센 최소값을 근거로 올린다 |
| 켠 로캘 `ko` 하나 `GLOBAL.en` 판 없음 | 사람 (INDEX N절 상류 확인 요청 2) | global-launch 머지 순서와 영문 처리방침 판 범위를 확인한다 |

## 1. 가정·전제

- A1: 새 파일만 만들고 기존 파일은 한 줄도 바꾸지 않는다(V6). 결함 수정 task 가 아니라 근본 원인 표는 없다.
- A2: 스텁 값은 TASK-0b 의 TC 가 assertion 으로 실패하게 하는 값이다(task N절). 그럴듯한 값으로 TC 가 우연히 통과하면 안 된다.
- A3: `server-only` 는 `apps/web/package.json` 에 이미 있다. `result-reading-source.ts`·`creator-check.ts`·`request-cookie.ts` 는 6절대로 `import "server-only"` 를 둔다. 시험은 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 로 푼다(`server/open-step/__tests__/report-view.test.ts` 15행 선례). 새 시험은 그 세 모듈을 부르지 않는다.
- A4: 스텁끼리는 `import type` 으로만 엮어 런타임 순환과 `server-only` 전파를 막는다. 런타임 import 는 `route.ts → handle-reaction.ts`·`ResultBody.tsx → 자식 컴포넌트`·`scripts/ops/*.ts → ops-cli.ts` 뿐이다.
- A5: 새 화면을 띄우지 않는다. 결과 페이지는 기존 라우트 그대로이고(컨테이너 대안은 ADR-0016 이 다뤘다) 새 컴포넌트는 빈 fragment 스텁이다.
- A6: `scripts/ops/*.ts` 는 `node` 로 직접 읽히므로 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭·`enum`·매개변수 속성을 쓰지 않는다(`ops-cli.ts` 머리 주석). 스텁은 `runAsEntry(import.meta.url, main)` 으로 종료 코드 1 을 낸다.
- A7: 무인 실행이다. 운영 D1 이관 적용은 하지 않는다.

## 2. 영향 파일

신규 파일의 상위 디렉터리와 참조 파일은 Read·Grep 으로 실재를 확인했다. 새 디렉터리 여섯 개(`server/result-view`·`server/reactions`·`server/results`·`components/result-layout`·`components/reactions`·`app/api/result-reactions`). 기존 `server/metrics`와 `scripts/ops` 파일 이름과는 겹치지 않는다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/result-view/result-reading-source.ts` | 신규 | 결과 읽기 타입과 `getResultReadingSource` | read |
| `apps/web/server/result-view/result-reading.ts` | 신규 | `buildResultReading` | read |
| `apps/web/server/result-view/fortune-summary.ts` | 신규 | 운세 요약 | read |
| `apps/web/server/result-view/reaction-items.ts` | 신규 | 반응 항목 고르기 | read |
| `apps/web/server/result-view/creator-check.ts` | 신규 | 창작자 판정 | read |
| `apps/web/server/result-view/request-cookie.ts` | 신규 | 요청 쿠키 헤더 | read |
| `apps/web/server/result-view/assemble.ts` | 신규 | 본문 조립 | read |
| `apps/web/components/result-layout/ux-key.ts` | 신규 | Key 타입과 `resultUxKey` | read |
| `apps/web/components/result-layout/messages.ts` | 신규 | 레이아웃 문구 | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 신규 | 서버 컴포넌트 스텁 | read |
| `apps/web/components/result-layout/FoldedSectionList.tsx` | 신규 | 클라이언트 스텁 | read |
| `apps/web/components/result-layout/ResultLoadingIndicator.tsx` | 신규 | 클라이언트 스텁 | read |
| `apps/web/components/result-layout/result-page-element.ts` | 신규 | 시험 진입점 | qmd, read |
| `apps/web/server/reactions/reaction-store.ts` | 신규 | 저장소 포트 | read |
| `apps/web/server/reactions/d1-reaction-store.ts` | 신규 | D1 구현 스텁 | read |
| `apps/web/server/reactions/file-reaction-store.ts` | 신규 | 파일 구현 스텁 | read |
| `apps/web/server/reactions/memory-reaction-store.ts` | 신규 | 메모리 구현 스텁 | read |
| `apps/web/server/reactions/handle-reaction.ts` | 신규 | 요청 처리 | read |
| `apps/web/app/api/result-reactions/route.ts` | 신규 | `POST` 스텁 | read |
| `apps/web/components/reactions/reaction-state.ts` | 신규 | 상태 리듀서 | read |
| `apps/web/components/reactions/messages.ts` | 신규 | 반응 문구 | read |
| `apps/web/components/reactions/ReactionList.tsx` | 신규 | 클라이언트 스텁 | read |
| `apps/web/components/reactions/privacy-messages.ts` | 신규 | 처리방침 항목 문구 | read |
| `apps/web/components/reactions/ReactionPrivacyItem.tsx` | 신규 | 표시 컴포넌트 스텁 | read |
| `apps/web/components/reactions/privacy-page-element.ts` | 신규 | 시험 진입점 | qmd, read |
| `apps/web/server/metrics/period.ts` | 신규 | 기간 | read |
| `apps/web/server/metrics/reaction-tally.ts` | 신규 | 반응 집계 | read |
| `apps/web/server/metrics/conversion-source.ts` | 신규 | 전환 대조 읽기 포트 | read |
| `apps/web/server/metrics/test-payment.ts` | 신규 | 테스트 결제 판정 | read |
| `apps/web/server/metrics/conversion.ts` | 신규 | 전환 대조 | read |
| `apps/web/scripts/ops/reaction-tally.ts` | 신규 | 종료 코드 1 스텁 | read |
| `apps/web/scripts/ops/conversion-rate.ts` | 신규 | 종료 코드 1 스텁 | read |
| `apps/web/scripts/ops/dump-selection.ts` | 신규 | 종료 코드 1 스텁 | read |
| `apps/web/server/results/selection-snapshot.ts` | 신규 | 골든 뽑기 타입과 상수 | read |
| `apps/web/server/results/style-rules.ts` | 신규 | 문체 규칙 | read |
| `apps/web/server/results/korean-sentences.ts` | 신규 | 한국어 사전 나열 | read |
| `apps/web/migrations/0006_result_reactions.sql` | 신규 | ADR-0020 6절 SQL | read |
| `apps/web/lib/__tests__/resultReactionsMigration.test.ts` | 신규 | V2 단위 시험 | read |
| `apps/web/components/result-layout/__tests__/result-page-element.test.ts` | 신규 | V4 결과 페이지 동치 | read |
| `apps/web/components/reactions/__tests__/privacy-page-element.test.ts` | 신규 | V4 처리방침 동치 | read |
| `.planning/epics/result-expectation-gap/impl/TASK-0a.md` | 신규(이 문서) | 승인 뒤 6절과 N절 대응표 확정만 덧붙인다 | read |

참조만 하는 파일: `components/open-step/refund-policy-page.tsx`(`withI18nProvider` 27행 `legalPageElement` 36~39행 `refundPolicyPageElement` 41행). `components/open-step/__tests__/premium-screens.test.ts`(렌더 동치 선례 80행). `lib/__tests__/sqliteD1.ts`(`sqliteD1` 66행 `sqliteD1UpTo` 74행 `tableColumns` 85행)와 `sqliteD1UpTo.test.ts`(배치 선례). `scripts/ops/ops-cli.ts`(`runAsEntry` 148행). `server/time.ts`(`Clock` 8행).

**손대지 말 것**: `apps/web/app/[locale]/result/[id]/page.tsx`·`loading.tsx`. `apps/web/app/[locale]/legal/[slug]/page.tsx`. `apps/web/app/actions.ts`. `apps/web/lib/db/**`. `apps/web/lib/ownership.ts`. `packages/**`. `apps/web/i18n/**`. 이관 0001~0005. 기존 시험 전부. `test/acceptance/**`·`integration_test/acceptance/**`·`.github/**`·`ultra.config.json`·`package.json`. `refund-policy-page.tsx` 는 import 만 한다.

## 3. Commit 로드맵

한 batch 는 1 책임 1 commit 이고 파일은 5개 이하다. 의존 순서(읽기 어댑터 → 저장소 포트 → 문구·키 → 계산 → API → 컴포넌트 → 집계 → 골든 → 이관 → 진입점)로 쌓아 batch 마다 `corepack pnpm typecheck` 가 통과한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 읽기 어댑터 스텁 | `apps/web/server/results/selection-snapshot.ts`, `apps/web/server/result-view/result-reading-source.ts`, `apps/web/server/result-view/result-reading.ts`, `apps/web/server/result-view/creator-check.ts`, `apps/web/server/result-view/request-cookie.ts` | typecheck. `selection-snapshot.ts` 를 여기 두는 까닭은 `result-reading.ts` 가 `BirthFixtureInput` 을 `import type` 하기 때문이다 |
| 2 | 반응 저장소 스텁 | `apps/web/server/reactions/reaction-store.ts`, `apps/web/server/reactions/d1-reaction-store.ts`, `apps/web/server/reactions/file-reaction-store.ts`, `apps/web/server/reactions/memory-reaction-store.ts` | typecheck |
| 3 | 문구·키·반응 상태 스텁 | `apps/web/components/result-layout/ux-key.ts`, `apps/web/components/result-layout/messages.ts`, `apps/web/components/reactions/messages.ts`, `apps/web/components/reactions/reaction-state.ts`, `apps/web/components/reactions/privacy-messages.ts` | typecheck |
| 4 | 결과 본문 계산 스텁 | `apps/web/server/result-view/fortune-summary.ts`, `apps/web/server/result-view/reaction-items.ts`, `apps/web/server/result-view/assemble.ts` | typecheck |
| 5 | 반응 API 스텁 | `apps/web/server/reactions/handle-reaction.ts`, `apps/web/app/api/result-reactions/route.ts` | typecheck |
| 6 | 컴포넌트 스텁 | `apps/web/components/result-layout/ResultBody.tsx`, `apps/web/components/result-layout/FoldedSectionList.tsx`, `apps/web/components/result-layout/ResultLoadingIndicator.tsx`, `apps/web/components/reactions/ReactionList.tsx`, `apps/web/components/reactions/ReactionPrivacyItem.tsx` | typecheck 와 `corepack pnpm --filter @crossfate/web lint` 오류 0 |
| 7 | 운영 집계 스텁 | `apps/web/server/metrics/period.ts`, `apps/web/server/metrics/reaction-tally.ts`, `apps/web/server/metrics/conversion-source.ts`, `apps/web/server/metrics/test-payment.ts`, `apps/web/server/metrics/conversion.ts` | typecheck |
| 8 | 골든·문체 스텁과 골든 뽑기 스크립트 | `apps/web/server/results/style-rules.ts`, `apps/web/server/results/korean-sentences.ts`, `apps/web/scripts/ops/dump-selection.ts` | typecheck. `node apps/web/scripts/ops/dump-selection.ts` 종료 코드 1 |
| 9 | 운영 집계 스크립트 스텁 | `apps/web/scripts/ops/reaction-tally.ts`, `apps/web/scripts/ops/conversion-rate.ts` | typecheck. 두 스크립트 `node` 실행 종료 코드 1 |
| 10 | 반응 표 이관과 V2 시험 | `apps/web/migrations/0006_result_reactions.sql`, `apps/web/lib/__tests__/resultReactionsMigration.test.ts` | `corepack pnpm exec vitest run apps/web/lib/__tests__/resultReactionsMigration.test.ts apps/web/lib/__tests__/sqliteD1UpTo.test.ts` |
| 11 | 시험 진입점 둘과 V4 시험 | `apps/web/components/result-layout/result-page-element.ts`, `apps/web/components/reactions/privacy-page-element.ts`, `apps/web/components/result-layout/__tests__/result-page-element.test.ts`, `apps/web/components/reactions/__tests__/privacy-page-element.test.ts` | 두 시험 파일 vitest. 결과 페이지·약관 라우트 `git diff` 0줄 |
| 12 | Source 대응 확정과 전체 게이트 | `.planning/epics/result-expectation-gap/impl/TASK-0a.md`(6절 기록과 N절 확정만) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` |

스텁 몸체 규칙: 함수는 반환 타입의 빈 값(`[]`·`{}`·`null`·`false`·`""`·`0`)을, `Promise` 반환은 `Promise.resolve(빈 값)` 을, 컴포넌트는 `<></>` 를 낸다. 쓰지 않는 인자는 `_` 접두어를 붙인다. 파일 머리 주석에 "TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-00xx 6절)" 한 줄을 적는다. 값은 4.1 표가 정한다. 따로 적을 몸체는 다음과 같다.

- `buildResultReading(_input, locale, _ref)` → 빈 `ResultReading`(`resultId: ""`·`locale`·`typeBlock` 세 칸 `""`·나머지 배열 `[]`). `assembleResultBody(input)` → `{ fortuneSummary: { title: "", lines: [] }, typeBlock: input.reading.typeBlock, reactions: null, sections: [] }`.
- `resultUxKey(screen, element)` → `` `ux.result_expectation_gap.${screen}.${element}` ``(시험이 Key 를 찾는 데 쓴다).
- 저장소 구현 넷 → `listReactions: {}`·`saveReaction: { resultId, itemKey, value, reactedAt: now }`·`clearReaction: { removed: false }`·`listReactionRows: []`. 메모리 판은 `snapshot: () => []`와 `failNext: () => {}` 를 더한다.
- `POST` → `handleReactionRequest(request)` 결과를 `Response.json(result, { status: httpStatusOfReaction(result) })` 로 낸다.
- `ratePercent` 는 공용 모듈에 없어 새로 만든다(`server/metrics/unopened-rate.ts` 57행이 같은 식을 인라인으로 쓸 뿐 export 하지 않는다).
- 소스 생성 함수 셋 → `{ listPersonalResults: async () => [], listLuckDeepPurchases: async () => [] }`. `computeConversion(_, _, period)` → `{ period, results: 0, convertedResults: 0, ratePercent: null, orphanPaid: 0 }`.
- `SELECTION_REFERENCE_TIME` 은 기존 결과 시험의 고정 날짜(`narrate.test.ts` 60행 `FIXED_NOW = 2026-09-06T00:00:00Z`)와 같은 날이다.
- 세 ops 스크립트 → `main = async () => ({ exitCode: 1, lines: ["아직 구현되지 않았다 (TASK-0a 스텁)"] })` 와 `runAsEntry(import.meta.url, main)`.

시험 진입점 설계(근거: open-to-unlock 의 `refundPolicyPageElement`, `apps/web/components/open-step/refund-policy-page.tsx` 41행):

- `resultPageElement(locale, resultId)`: `import ResultPage from "@/app/[locale]/result/[id]/page"`(기본 export 이름 `ResultPage`, page.tsx 60행)와 `withI18nProvider`(refund-policy-page.tsx 27행)를 쓴다. 몸체 `const page = await ResultPage({ params: Promise.resolve({ locale, id: resultId }) }); return withI18nProvider(locale, page);` 는 `legalPageElement`(36~39행)와 구조가 같다. 켜지 않은 로캘이면 `withI18nProvider` 가 던진다.
- `privacyPageElement(locale)`: `LegalPage`(`@/app/[locale]/legal/[slug]/page`)를 `slug: "privacy"` 로 불러 같은 방식으로 감싼다. `"privacy"` 는 `lib/legal.ts` 154행 `LEGAL_SLUGS` 두 번째 값이다.
- 두 파일은 `.ts` 라 JSX 구문 없이 `withI18nProvider` 가 만든 요소를 돌려준다(`import type { JSX } from "react"`). 라우트 파일은 import 만 된다.

V4 시험(`result-page-element.test.ts`): `vi.mock` 으로 `server-only`·`next/headers`·`next/navigation`(`notFound` 는 던짐)·`@/app/actions`(페이지와 자식이 쓰는 서버 액션 이름 전부를 빈 async 함수로. 이름은 worker 가 `app/actions.ts` export 에서 확인)·`@/lib/store`(`getReading` → 고정 `StoredReading`)·`@/lib/ownership`(`isOwner` → `false`)·`@/lib/purchase`(`findUnlockedPurchase` → `null`, `paymentAdapter` → `{ live: false }`)·`@/server/open-step/report-view`(`getReportView` → `{ kind: "unchanged" }`)를 대체한다. `computeAll` 이 `new Date()` 를 기본값으로 쓰므로(`packages/engines/src/index.ts` 60행) `vi.useFakeTimers({ toFake: ["Date"] })` 와 `vi.setSystemTime(new Date("2026-09-06T00:00:00Z"))` 로 고정한다. 단언 둘. 첫째, `resultPageElement("ko", "result-fixture-1")` 렌더가 `ResultPage` 를 같은 인자로 직접 렌더한 HTML 과 같다. 둘째, HTML 이 비어 있지 않고 `ux.result_expectation_gap.01.result_body` 가 없다(지금 페이지를 그린다는 증거. 빈 요소를 내는 진입점이 통과하는 동어반복을 막는다). 대체가 3개를 넘는 사유(페이지 전체를 감싸는 진입점)는 시험 머리 주석에 한 줄 적는다.

`privacy-page-element.test.ts`: `vi.mock("next/headers", () => ({ headers: async () => new Headers() }))` 한 줄이면 된다(`premium-screens.test.ts` 24행 선례). `privacyPageElement("ko")` 렌더가 `LegalPage({ params: Promise.resolve({ locale: "ko", slug: "privacy" }) })` 직접 렌더와 같다. slug 는 글자로 적어 진입점 상수와 같이 틀리지 않게 한다.

V2 시험(`resultReactionsMigration.test.ts`): `sqliteD1()` 의 `tableColumns(db)["result_reactions"]` 가 `["result_id", "item_key", "value", "reacted_at"]` 이고 `RESULT_REACTION_COLUMNS` 와 같다. `pragma_index_list('result_reactions')` 에 `result_reactions_reacted_idx` 가 있다. `sqliteD1UpTo(N - 1)` 에는 `result_reactions` 가 없다. `N` 은 `_result_reactions.sql` 접미 파일의 앞 숫자다(기본 6 이라 `sqliteD1UpTo(5)`). 이관 파일에 ADR 원문 두 문장이 있는지 `toContain` 으로도 본다.

이관 파일(ADR-0020 6절 원문, 문장마다 한 줄):

```sql
create table result_reactions (result_id text not null, item_key text not null, value text not null check (value in ('yes', 'no')), reacted_at text not null, primary key (result_id, item_key));
create index result_reactions_reacted_idx on result_reactions (reacted_at);
```

번호: `apps/web/migrations/` 마지막은 `0005_open_step_columns.sql`(`ls` 확인)이라 0006 이다. batch 10 시작 때 `git fetch origin` 뒤 `git ls-tree --name-only` 로 `origin/main`·`origin/epic/fortune-calendar`·`origin/epic/global-launch` 의 `apps/web/migrations/` 를 본다. 0006 이 있으면 다음 번호를 쓰고 PR 본문에 적는다. `sqliteD1()` 은 폴더의 `.sql` 전부를 적용하고 `sqliteD1UpTo(n)` 은 파일 이름 앞 숫자가 `n` 이하인 것만 적용한다(`sqliteD1.ts` 28~39행 74~79행).

## 4. 검증 매핑

### 4.1 6절 export 대조표 (V1, PR 본문으로 옮긴다. 107개)

종류: fn 함수. const 상수. if interface. ty type. 값은 스텁이 정해진 값을 가질 때만 `=` 뒤에 적는다. 이름이 겹칠 수 있는 후보(`Period`·`ReactionList` 등)는 만들기 전에 rg 로 0건임을 먼저 본다.

| 파일(apps/web/ 아래) | export (종류. 스텁 값) |
|---|---|
| server/result-view/result-reading-source.ts | SentenceSource·ReadingSentence·ReadingSection·ReadingCustomSection·ResultReading·ResultReadingSource (if) / getResultReadingSource (fn. reading → null) |
| server/result-view/result-reading.ts | buildResultReading (fn. 빈 ResultReading) |
| server/result-view/fortune-summary.ts | FORTUNE_SUMMARY_LINES (const = 3) / pickFortuneSummary (fn = `{ lines: [], short: false }`) |
| server/result-view/reaction-items.ts | REACTION_ITEMS_MIN (const = 3) / REACTION_ITEMS_MAX (const = 4) / ITEM_KEY_PATTERN (const = `/^[a-z0-9_]+:[A-Za-z0-9_-]+:[0-9]{1,3}$/`) / ReactionItem (if) / itemKeyOf (fn = `""`) / pickReactionItems (fn = `[]`) |
| server/result-view/creator-check.ts | CreatorCheck (if) / getCreatorCheck (fn. isCreator → false) / creatorCookieHeader (fn = `""`) |
| server/result-view/request-cookie.ts | readRequestCookieHeader (fn = null) |
| server/result-view/assemble.ts | PERSONALITY_SECTION_ID (const = `"personality"`) / FoldedSectionModel (ty) / ResultBodyModel (if) / assembleResultBody (fn. 3절 몸체) |
| components/result-layout/ux-key.ts | ResultScreen·ResultElement01·ResultElement02·ResultElement03 (ty) / resultUxKey (fn. 문자열 생성. 제네릭 한 줄) / RESULT_BODY_CHUNK_ELEMENTS (const = `['ux.result_expectation_gap.01.fortune_summary','ux.result_expectation_gap.01.paid_slot','ux.result_expectation_gap.01.type_block','ux.result_expectation_gap.03.reaction_list']`) |
| components/result-layout/messages.ts | ResultLayoutMessages (if) / RESULT_LAYOUT_MESSAGES_KO·RESULT_LAYOUT_MESSAGES_EN (const = 세 칸 `""`) / getResultLayoutMessages (fn. 빈 값 객체) |
| components/result-layout/ResultBody.tsx | ResultBodyProps (if) / ResultBody (fn = `<></>`) |
| components/result-layout/FoldedSectionList.tsx | FoldedSectionProps·FoldedSectionListProps (if) / FoldedSectionList (fn = `<></>`) |
| components/result-layout/ResultLoadingIndicator.tsx | ResultLoadingIndicatorProps (if) / ResultLoadingIndicator (fn = `<></>`) |
| components/result-layout/result-page-element.ts | resultPageElement (fn. 몸체 있음) |
| server/reactions/reaction-store.ts | ReactionValue (ty) / RESULT_REACTION_COLUMNS (const = `['result_id','item_key','value','reacted_at']`) / ReactionRecord·ReactionStore (if) / getReactionStore (fn. 빈 값 저장소) |
| server/reactions/d1-reaction-store.ts | createD1ReactionStore (fn. 빈 값 저장소) |
| server/reactions/file-reaction-store.ts | createFileReactionStore (fn. 빈 값 저장소) |
| server/reactions/memory-reaction-store.ts | MemoryReactionStore (if) / createMemoryReactionStore (fn. 빈 값 저장소) |
| server/reactions/handle-reaction.ts | ReactionRequest·ReactionErrorCode·ReactionResult (ty) / ReactionDeps (if) / parseReactionRequest (fn = null) / handleReactionRequest (fn = `{ status: 'error', code: 'invalid_input' }`) / httpStatusOfReaction (fn = 400) / RESULT_REACTIONS_ENDPOINT (const = `'/api/result-reactions'`) |
| app/api/result-reactions/route.ts | POST (fn) |
| components/reactions/reaction-state.ts | ReactionPhase·ReactionItemEvent (ty) / ReactionItemState (if) / reactionItemReducer (fn. state 그대로) / requestFor (fn = `'save'`) |
| components/reactions/messages.ts | ReactionMessages (if) / REACTION_MESSAGES_KO·REACTION_MESSAGES_EN (const = 8칸 `""`) / getReactionMessages (fn. 빈 값 객체) |
| components/reactions/ReactionList.tsx | ReactionListProps (if) / ReactionList (fn = `<></>`) |
| components/reactions/privacy-messages.ts | ReactionPrivacyMessages (if) / REACTION_PRIVACY_MESSAGES (const = `{}` Record 형 단언) / getReactionPrivacyMessages (fn. 빈 값 객체) |
| components/reactions/ReactionPrivacyItem.tsx | ReactionPrivacyItemProps (if) / ReactionPrivacyItem (fn = `<></>`) |
| components/reactions/privacy-page-element.ts | privacyPageElement (fn. 몸체 있음) |
| server/metrics/period.ts | Period (if) / parsePeriod (fn = 두 인자 `new Date`) / inPeriod (fn = false) / ratePercent (fn = null) |
| server/metrics/reaction-tally.ts | ReactionTallyRow·ReactionTallyResult (if) / tallyReactions (fn = `{ period, rows: [] }`) / formatReactionTally (fn = `[]`) |
| server/metrics/conversion-source.ts | CONVERSION_READ_COLUMNS (const = `{ results: ['id','created_at'], purchases: ['id','product_id','target_id','settled','refunded_at','amount','currency'] }`) / PersonalResultRow·LuckDeepPurchaseRow·ConversionSource (if) / getConversionSource·createD1ConversionSource·createFileConversionSource (fn. 빈 목록 소스) |
| server/metrics/test-payment.ts | TEST_PAYMENT_MAX_AMOUNT (const = `{ KRW: 1000 }`) / isTestPayment (fn = false) |
| server/metrics/conversion.ts | ConversionResult (if) / computeConversion (fn. 영 값) / formatConversion (fn = `[]`) |
| server/results/selection-snapshot.ts | BirthFixtureInput (ty = `BirthInput` 별칭) / SelectionSnapshot (if) / SELECTION_REFERENCE_TIME (const = `new Date("2026-09-06T12:00:00+09:00")`) / dumpSelection (fn. 빈 스냅샷) / SELECTION_FIXTURE_INPUTS (const = `[]`) |
| server/results/style-rules.ts | StyleRule·StyleViolation (if) / STYLE_RULES_KO (const = `[]`) / findStyleViolations (fn = `[]`) |
| server/results/korean-sentences.ts | listKoreanResultSentences (fn = `[]`) |

export 가 아니라 만들지 않는 6절 항목: `selection-base.json`(골든은 뽑는 task 몫)·`result-reaction-privacy.json`·`i18n/<locale>/` 키·`page.tsx`·`loading.tsx`·`legal/[slug]/page.tsx` 동작. `Store.deleteResult` 는 실제 이름 `deleteReading` 그대로 둔다.

### 4.2 V1~V6 매핑

V 문구는 task 4절 원문 그대로다(표 안 파이프만 `\|` 로 막았다). 같은 V 의 둘째 행은 문구를 "V{n} 와 같음" 으로 줄였다. 원문 쉼표가 있는 행에는 style-exempt 표시를 달았다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~9, 11, 12 | static | 4.1 표의 이름마다 같은 rg 결과가 1줄이다. batch 12 에서 루프로 돌려 1줄이 아닌 이름 0개와 export 수 107 을 PR 본문에 적는다 | `context/TASK-0a.md` 2절 6절 원문의 export 마다 `rg -n "export (async )?(function\|const\|interface\|type) <이름>" apps/web` 결과가 정확히 한 줄이고, 그 목록과 6절 원문 대조표(파일·이름·종류·값이 정해진 상수의 값)가 PR 본문에 있다. 빠진 export 가 0개다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 10 | static | 이관 파일 두 문장이 ADR-0020 6절 원문과 글자가 같다. 시험이 `toContain` 으로 확인하고 worker 가 `diff` 로도 한 번 대조한다 | `apps/web/migrations/0006_result_reactions.sql`(또는 V 본문에 적은 다음 번호)의 SQL 이 ADR-0020 6절 두 문장과 글자가 같다. 새 비인수 단위 테스트가 `sqliteD1()` 에서 `pragma table_info(result_reactions)` 칸 넷과 `pragma index_list(result_reactions)` 의 `result_reactions_reacted_idx` 를, `sqliteD1UpTo(5)` 에서 `result_reactions` 가 없음을 확인하고 통과한다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 10 | unit | `apps/web/lib/__tests__/resultReactionsMigration.test.ts`: `sqliteD1()` 에서 칸 넷과 색인 `result_reactions_reacted_idx`. `sqliteD1UpTo(5)` 에는 `result_reactions` 가 없다 | V2 문구와 같음(위 행 원문) |
| V3 | 12 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 래퍼 하나가 gates 다섯을 순서대로 돌린다. 머지 전 vitest 통과 수는 batch 1 시작 전에 `corepack pnpm exec vitest run --exclude '.worktrees/**' --exclude '**/node_modules/**' --exclude '**/acceptance/**'` 로 기록해 batch 12 와 견준다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약의 통과 수가 줄지 않았다(PR 본문에 적는다). <!-- style-exempt: task V 원문 인용 --> |
| V4 | 11 | integration | `result-page-element.test.ts` 와 `privacy-page-element.test.ts`: 진입점 렌더 HTML 이 `ResultPage`·`LegalPage`(slug privacy) 직접 렌더 HTML 과 같고 `01.result_body` Key 는 없다 | 새 비인수 단위 테스트가 `resultPageElement('ko', <기존 시험 결과 id>)` 를 `react-dom/server` 로 렌더한 HTML 과 지금 결과 페이지 기본 export 를 같은 인자로 직접 렌더한 HTML 이 같고, `privacyPageElement('ko')` 가 지금 개인정보처리방침 페이지 HTML 과 같음을 확인하고 통과한다. 결과 페이지·약관 라우트 파일의 diff 가 0줄이다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 11, 12 | static | `git diff --stat origin/epic/result-expectation-gap...HEAD -- 'apps/web/app/[locale]/result' 'apps/web/app/[locale]/legal'` 출력이 비어 있다 | V4 문구와 같음(위 행 원문) |
| V5 | 12 | static | N절 사전 조사 표의 항목마다 worker 가 검색 명령을 다시 돌려 값·행·출력을 확정해 PR 본문 대응표로 옮긴다. 3절과 다른 행에는 이유를 적는다. 네 최소값·목록은 숫자·목록으로 적는다 | PR 본문 대응표에 2절 Source 대응 기록의 항목마다 정한 값·근거 파일과 행·검색 명령과 출력이 있다. 올해·이달 운세 문장 목록 길이의 최소값, 특징 문장 수의 최소값, 켠 로캘 목록, 개인정보처리방침 판 목록은 숫자·목록으로 적는다. `context/TASK-0a.md` 3절 표와 다르게 정한 행은 이유를 적는다. <!-- style-exempt: task V 원문 인용 --> |
| V6 | 12 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 2절 표 경로만 담고 `test/acceptance/`·`integration_test/acceptance/`·`.github/` 접두어는 0건이다. Product 쓰기 0개 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 2절 대상 경로·새 단위 테스트·이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-0a.md` 밖의 경로를 담지 않는다. `test/acceptance/**`·`integration_test/acceptance/**`·`.github/**` 가 목록에 없고 세션이 Product 저장소에 쓴 파일이 0개다. <!-- style-exempt: task V 원문 인용 --> |

## 5. 리스크·트레이드오프

- V1 정규식: 같은 이름이 `apps/web` 다른 곳에 있으면 rg 가 두 줄이 된다. 대응: batch 마다 만들기 전에 이름들을 rg 로 돌려 0건을 본다. 겹치면 멈추고 판정 요약으로 돌린다.
- fan-in: 기존 export 를 고치지 않아 수정 파일이 0건이다. graphify skip 사유: 워크트리에서 graphify MCP 가 hook 으로 막혀 있고 변경이 신규 파일뿐이다.
- `server-only` 전파: `'use client'` 컴포넌트가 세 모듈을 런타임 import 하면 빌드가 깨진다. 대응: A4 의 `import type`. `corepack pnpm build` 가 batch 12 에서 잡는다.
- V4 시험의 대체 목록이 길다. 대응: 모듈 단위 `vi.mock`. 날짜는 `vi.setSystemTime` 으로 고정한다.
- 이관 번호 충돌: batch 10 시작 때 확인하고 시험은 번호를 파일 이름에서 읽는다. CI 는 번호 충돌을 보지 않고 S4b 리뷰가 본다(ADR-0020 7절). 표 추가뿐이라 옛 코드와 함께 선다.
- 트레이드오프: `resultUxKey` 제네릭 한 줄은 V1 "정확히 한 줄"을 우선한 것이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족(batch 1 export 중복 0 확인) · static gate_verify.sh green(5개 게이트). V1 전수 대조는 batch 12 | skip: 신규 파일뿐이라 기존 export 변경 없음, 워크트리에서 graphify MCP 차단 | 해당 없음(스텁 신규) | 테스트: 미작성. 스텁은 타입 기본값만 있고 판정 로직이 없다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 부분 충족(export 중복 0) · static gate_verify.sh green | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 저장소 스텁은 빈 값만 낸다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 부분 충족(`resultUxKey` 제네릭 한 줄, export 중복 0) · static gate_verify.sh green | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 문구는 빈 값, `resultUxKey` 는 문자열 이음뿐이라 TASK-0b 가 쓴다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 부분 충족(export 중복 0) · static gate_verify.sh green | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 판정 몸체는 구현 task 가 채운다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 부분 충족(`POST` 외 route export 없음) · static gate_verify.sh green(batch 1~5 합쳐 한 번 실행) | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 스텁 몸체뿐<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 부분 충족(컴포넌트 export 중복 0) · static gate_verify.sh green(batch 6~9 합쳐 한 번 실행, lint 오류 0) | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 빈 fragment 스텁뿐이다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 부분 충족(export 중복 0). `TEST_PAYMENT_MAX_AMOUNT` 1000 · `CONVERSION_READ_COLUMNS` 값 그대로 · static gate_verify.sh green | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 판정 몸체는 구현 task 가 채운다<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 부분 충족(export 중복 0) · static gate_verify.sh green. dump-selection 스텁은 종료 코드 1을 내도록 작성했으나 `node` 직접 실행은 권한상 돌리지 못했다 | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 스텁뿐이다<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 부분 충족(export 중복 0) · static gate_verify.sh green. 두 스크립트의 `node` 직접 실행은 돌리지 못했다 | skip: 신규 파일뿐 | 해당 없음 | 테스트: 미작성. 스텁뿐이다<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V2 충족 · unit apps/web/lib/__tests__/resultReactionsMigration.test.ts (칸 넷·색인·앞 번호 DB 에 표 없음·ADR 두 문장 toContain), gate_verify.sh green(5개 게이트). 번호 확인: `git ls-tree` 가 Bash 권한으로 거부돼 다른 가지의 0006 사용 여부는 못 봤고 0006 으로 갔다(현재 가지 migrations 마지막은 0005) | skip: 신규 파일뿐 | 안 돌림 — 새 표를 만드는 신규 이관이라 되돌릴 대상 로직이 없다 | 테스트: apps/web/lib/__tests__/resultReactionsMigration.test.ts ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (표 모양 확인이라 종류 밖, V2 가 직접 요구)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V4 충족 · integration apps/web/components/result-layout/__tests__/result-page-element.test.ts, apps/web/components/reactions/__tests__/privacy-page-element.test.ts (진입점 HTML = 페이지 직접 렌더 HTML, `01.result_body` Key 없음). 두 라우트 파일은 수정 0줄. gate_verify.sh green | skip: 신규 파일뿐 | 안 돌림 — 진입점이 페이지를 감싸는 신규 코드 | 테스트: result-page-element.test.ts, privacy-page-element.test.ts ← V4 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4 (진입점이 페이지를 그대로 그리는지 판정)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V4 대응<br>모킹: 결과 페이지 시험은 서버 의존 8개(next/headers·next/navigation·@/app/actions·@/lib/store·@/lib/ownership·@/lib/purchase·report-view·server-only)를 고정값으로 대체 — 페이지 전체를 감싸는 진입점이라 떼어낼 분기가 없고 상한 예외로 둔다. 처리방침 시험은 next/headers 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V1 충족 · static: 「PR 본문용 표」 V1 표에서 107개 이름이 이 task 파일 안에서 모두 1줄, 빠진 export 0. 이름만 보는 apps/web 전체 검색은 기존 라우트 두 곳 때문에 `POST` 가 3줄이라 글자 그대로는 1줄이 아니다(Next 라우트 규약이고 6절이 이름을 정했다). V5 충족 · static: 같은 절 V5 표에 항목 전부와 최소값(올해 1, 이달 0, 특징 후보 A 2·후보 B 5)·켠 로캘 `ko`·처리방침 12판을 적었다. 3 미만 값이 있어 상류 확인 요청으로 올렸다. V3 충족 · static gate_verify.sh green(5개 게이트, 설치·test·typecheck·lint·build). V6: 이번 batch 는 impl 문서 한 파일만 바꿨다 | skip: 문서만 바꿈 | 해당 없음(문서) | 테스트: 미작성. 문서만 바꿔 판정 로직이 없다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

### Source 대응 사전 조사 (V5 표의 출발점. worker 가 명령을 다시 돌려 확정한다)

기준 HEAD `8ab3c08`(= `origin/epic/result-expectation-gap`). 아래는 이 세션이 파일을 읽어 확인한 값이고 "worker 확인"은 끝까지 세지 못한 항목이다.

| 항목 | 이 세션이 본 값 | 근거(파일:행) |
|---|---|---|
| 결과 페이지 기본 export·인자 | `ResultPage`, `params: Promise<{ locale: string; id: string }>` | `apps/web/app/[locale]/result/[id]/page.tsx` 52·60행 |
| `ResultReading` 칸을 꺼낼 곳 | `computeAll`(67행) → `crossRead`(68행) → `buildProfile`(69행. `packages/narrate/src/profile.ts` 160행). 이름·그림 `Profile.typeName`·`typeArt`(profile.ts 77~82행). 올해 문장 `thisYearLine`(`fortune.ts` 196~203행). 구획 `Profile.sections`(profile.ts 233~266행) | 같은 파일들 |
| 출처 자리 `system`·`verdict`·`slot` | 기존 출력에 세 칸이 없다. 후보: `AxisNarrative.verdict`(축 id)와 `Evidence.system`(profile.ts 41~61행). 문장 순번은 `side.points.slice(0, 2)`(251행)와 `domainCopy().points`(`domainCopy.ts` 28·33~36행)의 배열 인덱스. 어댑터가 붙이는 것이 성립하는지는 구현 task 가 판단하고 안 되면 ADR-0016 을 먼저 고친다 | profile.ts, domainCopy.ts |
| 올해 문장 목록 길이 최소값 | 1 (`thisYearLine` 반환이 문자열 하나) | `fortune.ts` 196~203행. `locales/ko/fortune.json` 101행 |
| 이달 문장 목록 길이 최소값 | 0 (이달 운세를 내는 함수 없음). 올해+이달 합 최대 1 이라 3 미만 | context 3절의 검색 0건. worker 가 `rg -n "이달\|이번 달\|thisMonth\|monthLine" packages` 출력을 첨부 |
| 32 유형 특징 문장 수 최소값 | 정의 A(`blurb`+`scene`)는 유형마다 2 이므로 최소 2. 정의 B(`DomainSection.points`)는 0~5 이고 worker 확인 | `typeNames.ts` 26~39행. `locales/ko/types.json`. `profile.ts` 255행 |
| 특징 문장이 시각을 읽지 않는가 | 유형·영역 문장은 `cross.verdicts`(입력 생년월일시)로만 정해진다. `now` 는 `computeAll` 의 올해 운세(`saju.raw.currentYear`)에만 쓰인다. worker 가 `now` 가 흐르는 필드를 읽어 확정한다 | `packages/engines/src/index.ts` 60행. `fortune.ts` 197행 |
| `system`·`verdict` 값과 키 대응표 | `system` 은 `SystemId`(`@crossfate/engines`). `verdict` 는 축 id(`AxisVerdict.axis.id`). worker 가 `SystemId`·`AXES` id 전부를 나열해 `^[a-z0-9_]+$`·`^[A-Za-z0-9_-]+$` 적합 여부를 적는다 | `packages/engines`, `packages/axes` (worker 확인) |
| 소유 쿠키를 주는 곳 | `grantOwnership` 호출 `apps/web/app/actions.ts` 76행(결과를 만들 때)과 207행(`partner.id`). 97행은 함수를 넘기는 곳이라 호출 여부를 worker 가 확인한다. 쿠키 `own_<id>`·HMAC-SHA256 base64url·`sameSite: "lax"` | `actions.ts` 76·97·207행. `lib/ownership.ts` 47~57행 |
| 헤더 문자열로 서명을 검증할 길 | 가능. `sign`·`secret` 이 비공개라 구현 task 가 `ownership.ts` 에 헤더를 받는 검증 함수를 더해야 한다(이 task 는 고치지 않는다). blocked 사유 아님 | `ownership.ts` 18·34~44·60~65행 |
| 결과 행을 지우는 길 전부 | ① `Store.deleteReading(id): Promise<boolean>`(`lib/db/types.ts` 54행. D1 `d1.ts` 115~125행은 `matches`·`readings` batch 삭제. 파일 `file.ts` 101~112행). 호출 `lib/store.ts` 31행 → `actions.ts` 128행. ② `purgeExpired`(`types.ts` 91행. `retention.ts` 24행. D1 `d1.ts` 243행 `delete from readings where created_at < ?`. 파일 `file.ts` 194행). 호출 `apps/web/worker.ts` 34행. ③ 운영 절차: `delete from readings` 는 `d1.ts` 두 곳뿐이고 손으로 지우는 SQL 절차 문서는 없음 | 위 파일:행 |
| 결과를 지울 때 구매 행도 지우는가 | 지우지 않는다. `purchases` 는 `paid_at` 이 5년 전보다 앞선 것만 `purgeExpired` 가 따로 지운다. `orphanPaid` 가 0 이 아닐 수 있다 | `d1.ts` 115~125·235~247행. `retention.ts` 22행 |
| 결과 표·만든 시각 칸·저장 메서드 | 표 `readings`(`id`·`nickname`·`input`·`created_at`). 저장 `Store.saveReading`. 궁합은 `matches` 가 따로라 `readings` 는 개인 결과뿐 | `lib/db/d1.ts` 94~105행 |
| `purchases.amount`·`currency`·가격 상수·`Clock` | `amount` 단위는 원. `currency` 칸 없음(0001·0002 검색 0건)이라 `LuckDeepPurchaseRow.currency` 는 늘 `'KRW'`. 가격 비공개 `PRICES["luck-deep"]` = 1000(`products(locale)["luck-deep"].price`)이고 `TEST_PAYMENT_MAX_AMOUNT.KRW` 와 충돌. `Clock` 은 `interface Clock { now(): Date }` | `lib/db/types.ts` 39행. `products.ts` 46~59행. `server/time.ts` 8~12행 |
| 지금 본문 구획 순서·빈 구획 | 머리(`CROSSFATE` p·`h1`) → `ProfileHero` → (시각 없음 안내) → `StatBoard` → `SeenVsReal` → 영역 A·C·D·B → `LifeFlow` → `LuckFlow` → 올해 칸 → 구획 E → 조심할 것 → `LuckyPanel` → 리포트 자리 → `GenderPick` → 계산 근거 `details` → `ShareBar` → 궁합 초대 → `DeleteReading`(owner). 빈 구획은 조건부 렌더로 이미 안 그린다 | `page.tsx` 97~251행 |
| 머리·페이지 끝 요소 | 머리 2개(`p` CROSSFATE·`h1`). 끝: `ShareBar`·궁합 초대 `Link`+안내 `p`·`DeleteReading`(owner) | `page.tsx` 103~109·235~250행 |
| 지금 `loading.tsx` 꼴 | `<LoadingScreen variant="reading" />` 만 반환(6줄). 유형 이름·그림 없음 | `app/[locale]/result/[id]/loading.tsx` |
| 켠 로캘 | `["ko"]` 1개. 디렉터리 9개(ar·en·id·ja·ko·th·vi·zh-hans·zh-hant) 중 `enabled: true` 는 `ko` 뿐 | `i18n/config.ts` 33~49행 |
| 처리방침이 있는 약관 판 | 12판: KR.ko, JP.ja, TW.zh-hant, HK.zh-hant, TH.th, VN.vi, ID.id, MY.en, SG.en, PH.en, AE.ar, EG.ar. `live` 는 KR.ko 하나(나머지 draft). `GLOBAL.en` 없음 | `lib/legal.ts` 171~184행. `i18n/legal/*.json` |
| `PRIVACY_SLUG` 값 | 상수 없음. 값 `"privacy"` 는 `LEGAL_SLUGS` 두 번째 | `lib/legal.ts` 154행 |
| KR.ko 조항 자리·번호 꼴 | 섹션 14개. 1 처리하는 개인정보 항목 / 2 처리 목적과 근거 / 3 만 14세 미만 아동 / 4 결과 주소와 공개 범위 / 5 보유 기간과 파기. 화면은 `{i + 1}. {heading}`(번호만). 끼울 자리는 4 뒤 5 앞이고 뒤 번호는 렌더가 하나씩 민다. 나머지 11판은 worker 가 각 JSON `heading` 으로 확인 | `KR.ko.json` 209~330행. `legal/[slug]/page.tsx` 84~86행 |
| 개정일·「이전 판」 방식 | 개정일은 문서 `updatedAt`(KR.ko 처리방침 `2026-10-23`). 이전 판은 `previous: LegalVersion[]`(최신순)이고 KR.ko 처리방침은 `2026-10-09`·`2026-09-25` 두 개다. 새 개정은 지금 판 글을 `previous` 맨 앞에 더하고 `updatedAt` 을 D 의 KST 날짜로 바꾼다 | `KR.ko.json` 212·338~590행. `lib/legal.ts` 122~148행 |
| 결과 문장 사전 파일 자리 | `packages/narrate/src/locales/ko/*.json`(axes·basis·domains·fortune·luckReport·match·matchReport·names·products·profile·types). 영어는 `locales/en/` 같은 이름. 다시 쓰기 대상은 `axes`·`basis`·`domains`·`fortune`·`profile`·`types`·`names`. 제외는 `luckReport`·`match`·`matchReport`·`products`. 축 서술 코드 `copy/` 는 worker 확인 | `packages/narrate/src/locales/`. `packs.ts` |
| 기존 결과 시험 고정 날짜 | `FIXED_NOW = new Date("2026-09-06T00:00:00Z")` | `narrate.test.ts` 60행 |
| `docs/conventions.md` 7절 규칙 꼴 | 「사용자 노출 문구 규약」 마크다운 표(표면·금지어·지키는 테스트) 6행: 체계 이야기·궁합·축별 전문 용어·FAQ·AI 투·연결어미 뒤 쉼표. `StyleRule.source` 는 표의 행 전체를 인용한다 | `docs/conventions.md` 112행 이하 |
| Source ADR-0003·0005 와 ADR-0016 이 어긋나는 문장 | worker 확인(`docs/adr/0003-*.md`, `docs/adr/0005-*.md`). 이 세션은 읽지 않았다. 예상 충돌점은 영역 순서를 정한 0005 와 "성격 설명이 첫 구획"인 ADR-0016 | `docs/adr/` |

context 3절과 다르게 정한 행은 없다. 새로 확인한 것은 소유 쿠키 호출 위치·구매 행 미삭제·`PRIVACY_SLUG` 부재·번호 꼴·luck-deep 가격이다.

PR 본문 첫머리에 올릴 사실은 판정 요약 1~4 번과 "결과를 지워도 `purchases` 행이 남아 `orphanPaid` 가 의미를 가진다"이다. 스텁 작성 주의: `'use client'` 는 `FoldedSectionList.tsx`·`ResultLoadingIndicator.tsx`·`ReactionList.tsx` 맨 위에 둔다. `route.ts` 는 `POST` 외 export 를 두지 않는다. 미사용 props 는 `_props` 로 받는다.

## PR 본문용 표

batch 12 에서 위 사전 조사를 파일을 다시 읽고 검색해 확정한 값이다. 기준은 이 작업트리의 HEAD(= `origin/epic/result-expectation-gap` 위에 batch 1~11 을 얹은 것)다. 아래 두 표와 첫머리 굵은 줄을 PR 본문에 그대로 옮긴다. <!-- style-exempt: 조사 결과 표 -->

### 상류 확인 요청 (PR 본문 첫머리)

- **이달 운세 문장이 Source 에 없다.** `packages/` 에서 `이달|이번 달|thisMonth|monthLine|monthly` 를 `*.ts`·`*.json` 에서 찾으면 영어 사전 `locales/en/axes.json` 93행 "monthly fixed costs" 한 건뿐이고 운세와 무관하다. 올해 운세 문장은 `thisYearLine`(`fortune.ts` 196~199행)이 내는 문자열 하나다. 올해 최소 1 + 이달 0 = 합 **1** 이라 ADR-0016 의 운세 요약 3줄이 나올 수 없다(`short: true` 로만 나온다). PRD N절대로 CR 로 돌린다. <!-- style-exempt: 조사 결과 표 -->
- **"특징 문장 목록"이 Source 에 없고 후보에 따라 3 미만이 된다.** 후보 A(유형 설명 `blurb`+`scene`, `typeNames.ts` 26~39행, `locales/ko/types.json`)는 32유형 모두 2문장이라 최소 **2**(3 미만 유형 32개 전부)다. 후보 B(`DomainSection.points`, `profile.ts` 255행)는 영역·방향 10칸이 모두 정확히 5문장이고 `slice(0, 5)` 와 합집합 때문에 최소 **5** 다. 3 미만 유형이 있는 쪽은 후보 A 뿐이다. 어느 쪽을 "특징 문장"으로 할지 사람이 정해야 한다. 정하지 않으면 ADR-0016 2절대로 CR 로 돌린다. <!-- style-exempt: 조사 결과 표 -->
- **특징 문장의 시각 의존.** 후보 A 는 시각에 따라 바뀐다. 유형 열쇠의 마지막 칸(시기 `만기`/`조기`)이 영역 E 평균에서 나오고 E2·E3 규칙이 올해 십신(`saju.ts` 187~215행)과 수비학 개인 연도(`numerology.ts` 62~73행)를 읽기 때문이다. 후보 B 는 영역 A 가 `now` 를 읽지 않아 시각과 무관하다(`numerology.ts` 64·68·72·73행의 `personalYear` 는 E2 규칙 안이다). <!-- style-exempt: 조사 결과 표 -->
- **켠 로캘은 `ko` 하나다.** 처리방침 판 12개 중 `live` 는 KR.ko 하나이고 `GLOBAL.en` 판이 없다. 영문 처리방침 판 범위를 사람이 확인해야 한다(INDEX N절 상류 확인 요청 2).
- **`luck-deep` 실판매가 1000 = `TEST_PAYMENT_MAX_AMOUNT.KRW` 1000.** 이대로면 실결제가 모두 테스트 결제로 걸러져 전환율이 0 이 된다(ADR-0018 2절의 "실판매가가 1000 이하이면 이 기준값을 먼저 고친다").
- **결과를 지워도 `purchases` 행이 남는다.** `orphanPaid` 가 0 이 아닐 수 있다.
- **ADR-0016 이 Source ADR-0003·0005 와 어긋나는 문장이 있다.** V5 표 아래 「어긋나는 문장」 절.

### V1 export 대조표 (6절 원문 export 107개)

종류는 function / const / interface / type 이다. 값은 값이 정해진 상수만 적는다. 검색은 Grep(path=`apps/web`, glob `*.{ts,tsx}`)에 `export (async )?(function|const|interface|type) <이름>\b` 를 107개 이름의 묶음으로 한 번 돌려 이름마다 줄 수를 셌다. 출력은 109줄이었고 이름 107개 중 106개가 1줄이다.

| 파일(apps/web/ 아래) | 이름 | 종류 | 값 | 검색 줄 수 |
|---|---|---|---|---|
| server/result-view/result-reading-source.ts | SentenceSource | interface | | 1 |
| server/result-view/result-reading-source.ts | ReadingSentence | interface | | 1 |
| server/result-view/result-reading-source.ts | ReadingSection | interface | | 1 |
| server/result-view/result-reading-source.ts | ReadingCustomSection | interface | | 1 |
| server/result-view/result-reading-source.ts | ResultReading | interface | | 1 |
| server/result-view/result-reading-source.ts | ResultReadingSource | interface | | 1 |
| server/result-view/result-reading-source.ts | getResultReadingSource | function | | 1 |
| server/result-view/result-reading.ts | buildResultReading | function | | 1 |
| server/result-view/fortune-summary.ts | FORTUNE_SUMMARY_LINES | const | 3 | 1 |
| server/result-view/fortune-summary.ts | pickFortuneSummary | function | | 1 |
| server/result-view/reaction-items.ts | REACTION_ITEMS_MIN | const | 3 | 1 |
| server/result-view/reaction-items.ts | REACTION_ITEMS_MAX | const | 4 | 1 |
| server/result-view/reaction-items.ts | ITEM_KEY_PATTERN | const | `/^[a-z0-9_]+:[A-Za-z0-9_-]+:[0-9]{1,3}$/` | 1 |
| server/result-view/reaction-items.ts | ReactionItem | interface | | 1 |
| server/result-view/reaction-items.ts | itemKeyOf | function | | 1 |
| server/result-view/reaction-items.ts | pickReactionItems | function | | 1 |
| server/result-view/creator-check.ts | CreatorCheck | interface | | 1 |
| server/result-view/creator-check.ts | getCreatorCheck | function | | 1 |
| server/result-view/creator-check.ts | creatorCookieHeader | function | | 1 |
| server/result-view/request-cookie.ts | readRequestCookieHeader | function | | 1 |
| server/result-view/assemble.ts | PERSONALITY_SECTION_ID | const | `"personality"` | 1 |
| server/result-view/assemble.ts | FoldedSectionModel | type | | 1 |
| server/result-view/assemble.ts | ResultBodyModel | interface | | 1 |
| server/result-view/assemble.ts | assembleResultBody | function | | 1 |
| components/result-layout/ux-key.ts | ResultScreen | type | | 1 |
| components/result-layout/ux-key.ts | ResultElement01 | type | | 1 |
| components/result-layout/ux-key.ts | ResultElement02 | type | | 1 |
| components/result-layout/ux-key.ts | ResultElement03 | type | | 1 |
| components/result-layout/ux-key.ts | resultUxKey | function | | 1 |
| components/result-layout/ux-key.ts | RESULT_BODY_CHUNK_ELEMENTS | const | `['ux.result_expectation_gap.01.fortune_summary','ux.result_expectation_gap.01.paid_slot','ux.result_expectation_gap.01.type_block','ux.result_expectation_gap.03.reaction_list']` | 1 | <!-- style-exempt: 조사 결과 표 -->
| components/result-layout/messages.ts | ResultLayoutMessages | interface | | 1 |
| components/result-layout/messages.ts | RESULT_LAYOUT_MESSAGES_KO | const | 세 칸 `""` (구현 task 가 `'올해와 이달의 운세'`·`'성격 설명'`·`'결과를 불러오고 있어요'` 로 채운다) | 1 |
| components/result-layout/messages.ts | RESULT_LAYOUT_MESSAGES_EN | const | 세 칸 `""` (구현 task 가 `'Your year and month ahead'`·`'Personality'`·`'Loading your result'` 로 채운다) | 1 |
| components/result-layout/messages.ts | getResultLayoutMessages | function | | 1 |
| components/result-layout/ResultBody.tsx | ResultBodyProps | interface | | 1 |
| components/result-layout/ResultBody.tsx | ResultBody | function | | 1 |
| components/result-layout/FoldedSectionList.tsx | FoldedSectionProps | interface | | 1 |
| components/result-layout/FoldedSectionList.tsx | FoldedSectionListProps | interface | | 1 |
| components/result-layout/FoldedSectionList.tsx | FoldedSectionList | function | | 1 |
| components/result-layout/ResultLoadingIndicator.tsx | ResultLoadingIndicatorProps | interface | | 1 |
| components/result-layout/ResultLoadingIndicator.tsx | ResultLoadingIndicator | function | | 1 |
| components/result-layout/result-page-element.ts | resultPageElement | function | | 1 |
| server/reactions/reaction-store.ts | ReactionValue | type | | 1 |
| server/reactions/reaction-store.ts | RESULT_REACTION_COLUMNS | const | `['result_id','item_key','value','reacted_at']` | 1 | <!-- style-exempt: 조사 결과 표 -->
| server/reactions/reaction-store.ts | ReactionRecord | interface | | 1 |
| server/reactions/reaction-store.ts | ReactionStore | interface | | 1 |
| server/reactions/reaction-store.ts | getReactionStore | function | | 1 |
| server/reactions/d1-reaction-store.ts | createD1ReactionStore | function | | 1 |
| server/reactions/file-reaction-store.ts | createFileReactionStore | function | | 1 |
| server/reactions/memory-reaction-store.ts | MemoryReactionStore | interface | | 1 |
| server/reactions/memory-reaction-store.ts | createMemoryReactionStore | function | | 1 |
| server/reactions/handle-reaction.ts | ReactionRequest | type | | 1 |
| server/reactions/handle-reaction.ts | ReactionErrorCode | type | | 1 |
| server/reactions/handle-reaction.ts | ReactionResult | type | | 1 |
| server/reactions/handle-reaction.ts | ReactionDeps | interface | | 1 |
| server/reactions/handle-reaction.ts | parseReactionRequest | function | | 1 |
| server/reactions/handle-reaction.ts | handleReactionRequest | function | | 1 |
| server/reactions/handle-reaction.ts | httpStatusOfReaction | function | | 1 |
| server/reactions/handle-reaction.ts | RESULT_REACTIONS_ENDPOINT | const | `'/api/result-reactions'` | 1 |
| app/api/result-reactions/route.ts | POST | function | | 3 (아래 별도 표) |
| components/reactions/reaction-state.ts | ReactionPhase | type | | 1 |
| components/reactions/reaction-state.ts | ReactionItemState | interface | | 1 |
| components/reactions/reaction-state.ts | ReactionItemEvent | type | | 1 |
| components/reactions/reaction-state.ts | reactionItemReducer | function | | 1 |
| components/reactions/reaction-state.ts | requestFor | function | | 1 |
| components/reactions/messages.ts | ReactionMessages | interface | | 1 |
| components/reactions/messages.ts | REACTION_MESSAGES_KO | const | 8칸 `""` (UX-03 3절 표 ko 값으로 구현 task 가 채운다) | 1 |
| components/reactions/messages.ts | REACTION_MESSAGES_EN | const | 8칸 `""` (같은 표 en 값) | 1 |
| components/reactions/messages.ts | getReactionMessages | function | | 1 |
| components/reactions/ReactionList.tsx | ReactionListProps | interface | | 1 |
| components/reactions/ReactionList.tsx | ReactionList | function | | 1 |
| components/reactions/privacy-messages.ts | ReactionPrivacyMessages | interface | | 1 |
| components/reactions/privacy-messages.ts | REACTION_PRIVACY_MESSAGES | const | `{}` 를 `Readonly<Record<AppLocale, ReactionPrivacyMessages>>` 로 단언 | 1 |
| components/reactions/privacy-messages.ts | getReactionPrivacyMessages | function | | 1 |
| components/reactions/ReactionPrivacyItem.tsx | ReactionPrivacyItemProps | interface | | 1 |
| components/reactions/ReactionPrivacyItem.tsx | ReactionPrivacyItem | function | | 1 |
| components/reactions/privacy-page-element.ts | privacyPageElement | function | | 1 |
| server/metrics/period.ts | Period | interface | | 1 |
| server/metrics/period.ts | parsePeriod | function | | 1 |
| server/metrics/period.ts | inPeriod | function | | 1 |
| server/metrics/period.ts | ratePercent | function | | 1 |
| server/metrics/reaction-tally.ts | ReactionTallyRow | interface | | 1 |
| server/metrics/reaction-tally.ts | ReactionTallyResult | interface | | 1 |
| server/metrics/reaction-tally.ts | tallyReactions | function | | 1 |
| server/metrics/reaction-tally.ts | formatReactionTally | function | | 1 |
| server/metrics/conversion-source.ts | CONVERSION_READ_COLUMNS | const | `{ results: ['id','created_at'], purchases: ['id','product_id','target_id','settled','refunded_at','amount','currency'] }` | 1 | <!-- style-exempt: 조사 결과 표 -->
| server/metrics/conversion-source.ts | PersonalResultRow | interface | | 1 |
| server/metrics/conversion-source.ts | LuckDeepPurchaseRow | interface | | 1 |
| server/metrics/conversion-source.ts | ConversionSource | interface | | 1 |
| server/metrics/conversion-source.ts | getConversionSource | function | | 1 |
| server/metrics/conversion-source.ts | createD1ConversionSource | function | | 1 |
| server/metrics/conversion-source.ts | createFileConversionSource | function | | 1 |
| server/metrics/test-payment.ts | TEST_PAYMENT_MAX_AMOUNT | const | `{ KRW: 1000 }` | 1 |
| server/metrics/test-payment.ts | isTestPayment | function | | 1 |
| server/metrics/conversion.ts | ConversionResult | interface | | 1 |
| server/metrics/conversion.ts | computeConversion | function | | 1 |
| server/metrics/conversion.ts | formatConversion | function | | 1 |
| server/results/selection-snapshot.ts | BirthFixtureInput | type | `BirthInput` 별칭 | 1 |
| server/results/selection-snapshot.ts | SelectionSnapshot | interface | | 1 |
| server/results/selection-snapshot.ts | SELECTION_REFERENCE_TIME | const | `new Date("2026-09-06T12:00:00+09:00")` | 1 |
| server/results/selection-snapshot.ts | dumpSelection | function | | 1 |
| server/results/selection-snapshot.ts | SELECTION_FIXTURE_INPUTS | const | `[]` | 1 |
| server/results/style-rules.ts | StyleRule | interface | | 1 |
| server/results/style-rules.ts | STYLE_RULES_KO | const | `[]` | 1 |
| server/results/style-rules.ts | StyleViolation | interface | | 1 |
| server/results/style-rules.ts | findStyleViolations | function | | 1 |
| server/results/korean-sentences.ts | listKoreanResultSentences | function | | 1 |

- export 총수: **107**. 파일 36개이고 `route.ts` 의 `POST` 까지 센다. `page.tsx`·`loading.tsx` 의 `export default` 는 6절이 이름 있는 export 로 적지 않아 107 밖이다.
- 검색 줄 수가 1 이 아닌 이름: **`POST` 하나(3줄)**.

| 이름 | 줄 | 위치 | 판단 |
|---|---|---|---|
| POST | 1 | `app/api/result-reactions/route.ts:4` | 이 task 가 더한 것 |
| POST | 2 | `app/api/payment/webhook/route.ts:16` | 기존 라우트 |
| POST | 3 | `app/api/open-step/open/route.ts:12` | 기존 라우트 |

- `POST` 설명: Next 라우트 파일은 HTTP 메서드 이름으로만 export 할 수 있고 6절이 `POST` 를 이름으로 못박았다. 그래서 이름만 보는 검색은 라우트 파일마다 한 줄씩 늘어난다. `route.ts` 경로까지 넣어 검색하면 1줄이다. 이 task 가 만든 파일만 보면 107개 이름이 모두 정확히 1줄이다.
- 빠진 export: **0개**. 6절 원문 `export` 줄(context 71~439행)을 하나씩 이름으로 풀어 위 표와 대조했다.
- 6절과 시그니처가 다른 곳은 셋이다(판정 요약 5번과 같다). 몸체가 아니라 모양이 다르다. (가) `resultUxKey` 는 오버로드 세 줄 대신 제네릭 한 줄이다. 오버로드면 `export function resultUxKey` 가 3줄이 되어 정확히 한 줄 규칙을 어긴다. (나) `BirthFixtureInput` 은 `unknown` 이 아니라 `BirthInput` 별칭이다. 6절 주석이 "기존 타입으로 바꿔 다시 내보낸다"고 했다. (다) 6절의 `AppLocale` 은 Source 에 없어 `Locale`(`@crossfate/narrate`)을 `import type { Locale as AppLocale }` 로 받는다. 이 밖에 스텁이 6절 export 와 어긋난 곳은 없다. `PRIVACY_SLUG` 는 6절에 export 로 적히지 않아 만들지 않았다. <!-- style-exempt: 조사 결과 표 -->

### V5 Source 대응표

기준은 파일을 다시 읽고 Grep 으로 확인한 값이다. Bash 의 rg/grep 재귀는 막혀 Grep 도구를 썼다. 행 번호는 이 작업트리 기준이다. 마지막 칸은 `context/TASK-0a.md` 3절 표와 견준 결과다. <!-- style-exempt: 조사 결과 표 -->

| 항목 | 정한 값 | 근거 파일:행 | 검색 방법과 결과 요지 | context 3절과 다르면 이유 |
|---|---|---|---|---|
| 결과 페이지 기본 export | `ResultPage`, `params: Promise<{ locale: string; id: string }>` | `app/[locale]/result/[id]/page.tsx:60` | 파일 읽기 | 같다 | <!-- style-exempt: 조사 결과 표 -->
| 결과 계산·문장 고르기에서 `ResultReading` 칸 | `resultId` = 주소 `id`(63행). `locale` = `params`. `typeBlock.name` = `profile.typeName`. `typeBlock.imageSrc` = `profile.typeArt`(`profile.ts:77~82`)를 `hasTypeArt`·`shareArtSrc` 로 푼 경로. `imageAlt` = 유형 이름. `yearFortune` = `[thisYearLine(readings, locale)]` 한 문장(`fortune.ts:196~199`). `monthFortune` = `[]`. `personality.features` = 후보 B 기준 영역 A 의 `points` 5개. `personality.others` = 영역 A 의 `headline`·`copy`·`nuance`. `sections` = 영역 C·D·B 풀이(97~99행 순서)와 인생 흐름·열 해 흐름·올해 칸·영역 E·조심할 것·행운 패널·교차 비교 `custom` | `page.tsx:67~72`(`computeAll`→`crossRead`→`buildProfile`), `profile.ts:160`(`buildProfile`), `profile.ts:233~266`(`sections`) | `page.tsx` 와 `profile.ts` 를 읽어 칸마다 꺼낼 변수를 찾았다. `typeBlock`·`yearFortune`·`sections` 는 출력에서 바로 나온다. `personality.features` 의 정의는 이 PR 이 정하지 못해 후보 A·B 를 상류 확인 요청에 올렸다 | 3절은 "특징 문장 목록의 자리를 확정하지 못했다"고 했다. 후보 둘을 확정해 올렸다 | <!-- style-exempt: 조사 결과 표 -->
| 출처 `system`·`verdict`·`slot` | 영역 점(`points`)은 두 갈래다. 소축 갈래는 `system` 칸이 없다(소축 판정은 네 체계의 합산이라 체계 하나가 낸 문장이 아니다). `verdict` = 축 id(`A1`~`E3`)이고 `slot` = `side.points` 배열 인덱스(0 또는 1)다. 대축 갈래는 `verdict` = 영역 id(`A`~`E`)이고 `slot` = `domainCopy().points` 인덱스(0~4)다. `system` 값은 어댑터가 고정 이름(예: `axis`·`domain`)을 쓴다. 유형 문장은 `system` = `type32`, `verdict` = 유형 이름, `slot` = 0(blurb)·1(scene) | `profile.ts:245~255`(`fromAxes`: `book[v.axis.id].positive/negative.points.slice(0,2)`), `domainCopy.ts:33~36`, `typeNames.ts:26~39` | `buildProfile` 출력 `DomainSection.points` 는 `string[]` 이라 출처를 버린다. 어댑터가 문장 글을 `book`·`domainCopy` 의 배열과 맞춰 역추적하면 성립한다. 중복 제거(`Set`) 때문에 인덱스는 원래 배열의 것이다. `profile.ts` 에 출처를 노출하는 쪽이 낫다면 구현 task 가 판단한다. 안 되면 ADR-0016 을 먼저 고친다 | 3절은 "후보만 있다"고 했다. 성립하는 방법을 정했다 | <!-- style-exempt: 조사 결과 표 -->
| 올해 운세 문장 목록 길이 최소값 | **1** | `fortune.ts:196~199`, `locales/ko/fortune.json:101` | `thisYearLine` 이 문자열 하나를 낸다. 틀은 `"{year}년에는 {headline} {body}"` | 같다 | <!-- style-exempt: 조사 결과 표 -->
| 이달 운세 문장 목록 길이 최소값 | **0** | Grep `이달\|이번 달\|thisMonth\|monthLine\|monthly` (`packages/**/*.{ts,json}`) | 결과 1건(`locales/en/axes.json:93` 의 "monthly fixed costs", 운세와 무관). 이달 운세를 내는 함수가 없다. 올해+이달 합의 최대가 1 이라 **3 미만** | 같다. 상류 확인 요청 1 |
| 32유형 특징 문장 수 최소값 | 후보 A(`blurb`+`scene`) 최소 **2**, 후보 B(영역 A `points`) 최소 **5** | `typeNames.ts:26~39`, `locales/ko/types.json`, `locales/ko/domains.json:8~130`, `profile.ts:255` | `types.json` 에서 `"blurb"\|"scene"` 이 64건 = 32유형×2. `domains.json` 에서 `"points"` 가 10건(5 영역×2 방향)이고 줄 번호로 세면 열 칸 모두 5문장. 후보 B 는 `[...new Set([...fromAxes, ...copy.points])].slice(0, 5)` 에서 `copy.points` 5개가 서로 달라 합집합이 늘 5 이상이고 잘라서 정확히 5 | 3절은 "수를 센다"고만 했다. 값을 셌고 후보 A 는 3 미만이라 상류로 올린다 | <!-- style-exempt: 조사 결과 표 -->
| 특징 문장의 시각 의존 | 후보 A **의존한다**, 후보 B **의존하지 않는다** | `engines/src/index.ts:60`, `axes/src/rules/saju.ts:187~215`, `axes/src/rules/numerology.ts:62~73`, `narrate/src/profile.ts:172~176` | `computeAll(input, now)` 의 `now` 가 올해 십신(`currentYear`)과 수비학 개인 연도에 닿는 규칙은 E2·E3 뿐이다(`saju.ts` E2 187·196, E3 210. `numerology.ts` E2 64~73). 이 값이 영역 E 평균→유형 열쇠의 시기 칸(176행)→유형 이름·설명을 바꾼다. 영역 A~D 의 규칙은 `now` 를 읽지 않는다 | 3절에 없던 확인이다. 후보 A 를 고르면 `SELECTION_REFERENCE_TIME` 고정이 골든에 필수다 |
| `system` 값과 ITEM_KEY_PATTERN | `SystemId` 4개 `saju`·`thai`·`western`·`numerology` 모두 `^[a-z0-9_]+$` 적합. 어댑터 고정 이름 `axis`·`domain`·`type32` 도 적합 | `engines/src/types.ts:9` | `SystemId` 정의를 읽었다 | 3절에 없던 대응표 |
| `verdict` 값과 ITEM_KEY_PATTERN | 축 id 19개 `A1~A4`·`B1~B4`·`C1~C4`·`D1~D4`·`E1~E3` 모두 `^[A-Za-z0-9_-]+$` 적합. 영역 id `A`~`E` 적합. **유형 열쇠는 한글(`발산-순환-속전-확장-만기`)이라 부적합**이다. 어댑터가 유형 32개를 영문 고정 이름(예: `bright-falcon`)으로 옮겨야 한다 | `axes/src/definitions.ts:17~56`, `typeNames.ts:43~` | `definitions.ts` 의 축 id 를 읽어 개수를 셌다(A4+B4+C4+D4+E3 = 19). 유형 열쇠는 `typeNames.ts` 의 `TYPE_ART` 키가 한글이다. 그림 파일 이름(`bright-falcon.webp` 등)이 영문 소문자·하이픈이라 verdict 칸에 쓸 수 있다 | 3절에 없던 대응표. ADR-0016 이 말한 "고정 이름"이 필요한 곳은 유형 열쇠 하나다 | <!-- style-exempt: 조사 결과 표 -->
| 소유 쿠키 발급처 전부 | ① `app/actions.ts:76` `grantOwnership(reading.id)`(결과 만들 때). ② `app/actions.ts:207` `grantOwnership(partner.id)`(궁합 상대 결과). ③ `app/actions.ts:97` 은 호출이 아니라 `addGenderReading` 의 의존으로 함수를 넘기는 곳이다. 실제 호출은 `lib/genderPick.ts:76`(성별을 더해 새 결과를 만들 때)이다. 발급 함수 정의는 `lib/ownership.ts:47` | Grep `grantOwnership` (`apps/web/**/*.{ts,tsx}`) | 정의 1, 호출 3(actions 76·207, genderPick 76), 넘기는 곳 1(actions 97), 시험 대역 `genderPick.test.ts` | 3절은 발급처를 적지 않았다. 97행이 호출이 아님을 확인했다 | <!-- style-exempt: 조사 결과 표 -->
| 쿠키 서명과 헤더 문자열 검증 길 | 쿠키 이름 `own_<id>`(`ownership.ts:18`), 값 HMAC-SHA256(`34~44`) base64url, `sameSite: "lax"`(53행). `sign`·`secret` 은 export 되지 않고 `isOwner`(60행)는 `cookies()` 를 읽는다. 헤더 문자열로 검증하려면 구현 task 가 `ownership.ts` 에 헤더를 받는 검증 함수를 더해야 한다. 막힘 사유는 아니다 | `lib/ownership.ts:18~67` | `export` 줄 검색: `grantOwnership`·`isOwner`·`revokeOwnership` 셋뿐 | 같다 | <!-- style-exempt: 조사 결과 표 -->
| 결과 행을 지우는 길 전부 | ① `Store.deleteReading(id): Promise<boolean>`(`lib/db/types.ts:54`). D1 `d1.ts:115~125`(`matches` 지우기와 `readings` 지우기를 `db.batch` 로 묶음), 파일 `file.ts:101`. 호출은 `lib/store.ts:31` → `app/actions.ts:128`. ② `purgeExpired`(`types.ts:91`, `retention.ts:24`). D1 `d1.ts:235~247`(`matches` 지우기와 `delete from readings where created_at < ?` 243행), 파일 `file.ts:194`. 호출은 `worker.ts:34`. 보관 기간 `READING_RETENTION_YEARS = 3`(`retention.ts:14`). ③ 운영 절차: 손으로 지우는 SQL 절차 문서 없음 | Grep `deleteReading\|purgeExpired\|delete from (readings\|matches)` | `delete from readings` 는 `d1.ts` 122·243행 두 곳뿐이다. `docs/architecture.md` 는 `deleteReading` 을 99·147행에서 이름으로만 언급하고 SQL 절차는 없다. 반응 지우기는 ①②에 모두 걸어야 한다 | 3절은 두 길만 적었다. 운영 절차는 없음을 검색으로 확인했다 | <!-- style-exempt: 조사 결과 표 -->
| 결과 표·만든 시각 칸·저장 메서드 | 표 `readings`(`id`·`nickname`·`input`·`created_at`), 저장 `Store.saveReading`(`d1.ts:98`). 궁합은 `matches` 가 따로다 | `lib/db/d1.ts:98~108` | `insert into readings (id, nickname, input, created_at)` 읽기 | 같다 | <!-- style-exempt: 조사 결과 표 -->
| 결과 지울 때 구매 행 처리 | 지우지 않는다. `purchases` 는 `PURCHASE_RETENTION_YEARS = 5`(`retention.ts:15`) 보다 앞선 것만 `purgeExpired` 가 따로 지운다. 결과가 지워진 뒤 구매 행이 남을 수 있어 `orphanPaid` 가 의미를 가진다 | `d1.ts:115~125`, `d1.ts:235~247`, `retention.ts:14~15` | `deleteReading` 의 `batch` 안에 `purchases` 문장이 없음을 읽어 확인 | 3절에 없던 확인 | <!-- style-exempt: 조사 결과 표 -->
| `purchases.amount` 단위·`currency` 칸 | `amount` 는 `integer` 이고 `number \| null`(`types.ts:36`, `d1.ts:55`)이다. 단위는 통화의 최소 단위 정수다. 이 작업트리의 이관 0001~0005 에는 `currency` 칸이 없다(Grep `currency` 0건, `amount` 는 `0002:4` 뿐). `origin/main` 의 `0007_purchase_currency_channel.sql` 이 `currency text not null default 'KRW'` 를 더하고 옛 기록은 'KRW' 로 읽힌다. `amount` 가 `null` 이면 `LuckDeepPurchaseRow.amount`(`number`)로 옮길 수 없다. 읽기 어댑터가 `null` 구매를 빼거나 0 으로 읽어야 한다 | `lib/db/types.ts:36`, `d1.ts:55`, `migrations/0002_purchase_payment.sql:4`, `git show origin/main:apps/web/migrations/0007_purchase_currency_channel.sql` | Grep `amount\|currency` (`apps/web/migrations`) 와 `git show` | 3절은 "currency 칸 없음, 늘 KRW" 였다. 상류(main)에는 칸이 있어 머지 뒤에는 실제 칸을 읽을 수 있다. 어느 쪽이든 이 PR 의 스텁 값은 같다 | <!-- style-exempt: 조사 결과 표 -->
| `luck-deep` 가격 상수 이름·값 | 비공개 `PRICES["luck-deep"]` = **1000**(`products.ts:49`)이고 `products(locale)["luck-deep"].price`(57행)로만 나온다. `TEST_PAYMENT_MAX_AMOUNT.KRW` 1000 과 같다 | `packages/narrate/src/products.ts:28·37·49·57` | Grep `luck-deep\|price` | 3절과 같다. 상류 확인 요청 | <!-- style-exempt: 조사 결과 표 -->
| 기존 `Clock` 꼴 | `interface Clock { now(): Date }` 와 `systemClock: Clock = { now: () => new Date() }` | `server/time.ts:8~12` | 파일 읽기. `parseIsoWithOffset`·`formatKst` 도 같은 파일(36·64행) | 같다 | <!-- style-exempt: 조사 결과 표 -->
| 본문 구획 순서·제목·빈 구획 | 머리(`p` CROSSFATE·`h1`) → `ProfileHero` → (시각 없음 안내) → `StatBoard` → `SeenVsReal` → 영역 A·C·D·B(`DomainSectionView`) → `LifeFlow` → `LuckFlow` → 올해 칸 → 영역 E → 조심할 것 → `LuckyPanel` → 리포트 자리(`ReportArea`·`PurchaseReceipt` 또는 `Paywall`/`LuckReportView`) → `GenderPick` → 계산 근거 `details` → `ShareBar` → 궁합 초대 → `DeleteReading`(owner). 빈 구획은 조건부 렌더(`timing &&`·`cautions.length > 0`·`!stored.input.time`·`reportView.kind`·`view`)라 이미 그리지 않는다 | `page.tsx:97~250` | 파일 읽기 | 같다 | <!-- style-exempt: 조사 결과 표 -->
| 머리·페이지 끝 요소 | 머리 2개: `p` CROSSFATE(104행)·`h1`(107행). 끝: `ShareBar`(235행)·궁합 초대 `Link`+안내 `p`(237~247행)·`DeleteReading`(250행, owner) | `page.tsx:103~109·235~250` | 파일 읽기 | 같다 | <!-- style-exempt: 조사 결과 표 -->
| `loading.tsx` 꼴 | `<LoadingScreen variant="reading" />` 만 반환(6줄). 유형 이름·그림 없음 | `app/[locale]/result/[id]/loading.tsx:4~6` | 파일 읽기 | 같다 |
| 켠 로캘 목록 | **`["ko"]`**(1개). 디렉터리 9개(`ko`·`en`·`ja`·`zh-hant`·`zh-hans`·`th`·`vi`·`id`·`ar`) 중 `enabled: true` 는 `ko`(25행)뿐이고 나머지 8개는 `false` | `i18n/config.ts:25~33·46` | Grep `enabled:\|ENABLED_LOCALES` | 같다 |
| 개인정보처리방침 판 목록 | **12판**: KR.ko(`live`)·JP.ja·TW.zh-hant·HK.zh-hant·TH.th·VN.vi·ID.id·MY.en·SG.en·PH.en·AE.ar·EG.ar(나머지 11판 `draft`). `GLOBAL.en` 판 없음. 12판 모두 `privacy` 문서를 가졌다 | `lib/legal.ts:171~184` | `legal.ts` 읽기와 Grep `"slug"` (`i18n/legal/*.*.json`: 12개 파일 모두 `privacy` 슬러그) | 같다 |
| `PRIVACY_SLUG` 값 | 상수 없음. 값은 `"privacy"` 이고 `LEGAL_SLUGS` 의 두 번째다 | `lib/legal.ts:154` | `["terms", "privacy", "refund", "commerce"] as const` | 같다 | <!-- style-exempt: 조사 결과 표 -->
| 판마다 수집 항목·보관/파기 조항 자리와 번호 꼴 | 아래 판별 표. 번호 꼴은 열두 판 모두 화면이 `{i + 1}. {heading}` 로 순번만 붙인다(`legal/[slug]/page.tsx:85`). 처리방침 제목에 `제N조` 같은 글이 없어 `clauseNumberPrefix` 는 열두 판 모두 없다 | `i18n/legal/*.*.json` 의 privacy `heading`, `app/[locale]/legal/[slug]/page.tsx:85` | Grep `"(heading\|updatedAt)"` 로 판마다 privacy 절의 제목 순서를 세어 위치를 적었다 | 3절은 KR.ko 한 판만 적었다. 열두 판을 모두 읽었다 |
| 개정일·이전 판 방식 | 개정일은 문서 `updatedAt` 문자열이다. KR.ko 처리방침은 `2026-10-23`(`KR.ko.json:212`)이고 나머지 11판은 모두 `2026-09-25` 다. 이전 판은 `previous: LegalVersion[]`(최신순, `legal.ts:128~145`)이고 KR.ko 처리방침만 `2026-10-09`(342행)·`2026-09-25`(468행) 두 개를 가졌다. KR.ko 의 `previous` 는 이용약관 104행·처리방침 339행·환불 651행에 있다. 나머지 11판 `previous` 는 0건이다. 새 개정은 지금 판 글을 `previous` 맨 앞에 더하고 `updatedAt` 을 바꾼다 | `lib/legal.ts:122~148`, `KR.ko.json:212·339·342·468` | Grep `"slug"\|"previous"` | 같다 |
| 결과 문장 사전 파일 자리 | `packages/narrate/src/locales/ko/` 와 `locales/en/` 가 각각 `axes`·`basis`·`domains`·`fortune`·`luckReport`·`match`·`matchReport`·`names`·`products`·`profile`·`types` 11개 JSON 이다(Glob 확인). 다시 쓰기 대상은 `axes`·`basis`·`domains`·`fortune`·`profile`·`types`·`names`이고 제외는 `luckReport`·`match`·`matchReport`·`products` 다. `copy/index.ts` 는 `locales/<locale>/axes.json` 을 읽는 불러오기 코드(`copyBook`, 12행)라 문장 파일이 아니다 | `packages/narrate/src/locales/{ko,en}/`, `packages/narrate/src/copy/index.ts:12` | Glob `packages/narrate/src/{copy,locales/*}/*` | 같다. `copy/` 는 문장 파일이 아님을 확인했다 | <!-- style-exempt: 조사 결과 표 -->
| 기존 결과 시험 고정 날짜 | `FIXED_NOW = new Date("2026-09-06T00:00:00Z")` | `packages/narrate/src/__tests__/narrate.test.ts:60` | Grep `FIXED_NOW =` | 같다 |
| `docs/conventions.md` 7절 규칙 목록 꼴 | `## 7. 글로벌 컨벤션과의 차이`(112행) 아래 `### 사용자 노출 문구 규약`(120행)의 마크다운 표(표면·금지어·지키는 테스트) 6행이다(126~133행). 개인 결과 유형 한 줄·영역 문단 / 궁합 총평 / 축별 서술문 전문 용어 / 자주 묻는 질문 / 결과 겉면 AI 투 / 결과 겉면 연결어미 뒤 쉼표. 표 아래에 조사·호칭·문장 규칙이 글머리 목록으로 이어진다(137행~). `StyleRule.source` 는 표의 행 전체를 인용한다 | `docs/conventions.md:112~133` | 파일 읽기 | 같다 |
| Source ADR-0003·0005 와 ADR-0016 이 어긋나는 문장 | 아래 「어긋나는 문장」 5개 | `docs/adr/0003-cross-comparison-in-fold.md`, `docs/adr/0005-domain-order.md`, `context/TASK-0a.md` 2.1절 | 두 ADR 전문을 읽고 ADR-0016 2절 원문과 대조 | 3절은 "예상 충돌점"이었고 이제 확정 |

#### 처리방침 판별 수집 항목·보관/파기 조항 자리

순번은 화면의 `{i + 1}.` 과 같다. 수집 항목은 개인정보 항목을 적는 조항이고 보관·파기는 보관 기간과 삭제를 적는 조항이다. 일본어·중국어 제목은 한자 문자를 문서에 섞지 않으려고 한국어 뜻풀이로 적었다. 원문은 `i18n/legal/<나라>.<언어>.json` 의 privacy `heading` 이다. <!-- style-exempt: 조사 결과 표 -->

| 판 | 조항 수 | 수집 항목(순번. 제목) | 보관·파기(순번. 제목) | 결과 주소·공개 범위 순번 | 개정일 |
|---|---|---|---|---|---|
| KR.ko | 14 | 1. 처리하는 개인정보 항목 | 5. 보유 기간과 파기 | 4 | 2026-10-23 |
| JP.ja | 17 | 2. (취득하는 정보) | 7. (보존 기간과 삭제) | 5 | 2026-09-25 |
| TW.zh-hant | 14 | 2. (수집하는 개인정보 종류) | 9. (보존 기간과 삭제) | 6 | 2026-09-25 |
| HK.zh-hant | 16 | 2. (보유하는 개인정보 종류) | 7. (보유 기간)과 8. (자료 삭제) | 6 | 2026-09-25 |
| TH.th | 16 | 2. ข้อมูลส่วนบุคคลที่เราเก็บ | 7. ระยะเวลาการเก็บรักษา | 6 | 2026-09-25 |
| VN.vi | 16 | 2. Dữ liệu cá nhân chúng tôi xử lý | 10. Thời gian xử lý và lưu trữ | 9 | 2026-09-25 |
| ID.id | 15 | 2. Data pribadi yang kami proses | 7. Jangka waktu penyimpanan dan penghapusan | 6 | 2026-09-25 |
| MY.en | 18 | 2. Personal data we process | 10. How long we keep it | 6 | 2026-09-25 |
| SG.en | 17 | 2. Personal data we collect | 7. How long we keep it | 5 | 2026-09-25 |
| PH.en | 16 | 2. Personal information we collect | 8. How long we keep it | 6 | 2026-09-25 |
| AE.ar | 18 | 2. البيانات التي نعالجها | 9. مدة الاحتفاظ والحذف | 6 | 2026-09-25 |
| EG.ar | 18 | 2. البيانات التي نعالجها | 9. مدة الاحتفاظ والحذف | 6 | 2026-09-25 |

- KR.ko 에서 반응 안내 항목을 끼울 자리는 4(결과 주소와 공개 범위) 뒤 5(보유 기간과 파기) 앞이다. 끼운 뒤의 번호는 렌더가 하나씩 민다.
- 나머지 열한 판은 「결과 주소·공개 범위」 조항과 「보관·파기」 조항 사이에 다른 조항이 끼어 있는 판이 많다. 맞닿은 판은 KR.ko 뿐이다. 구현 task 가 판마다 위치를 따로 정한다.
- MY.en 은 맨 끝(18번)에 Bahasa Malaysia 요약 조항이 있다. 구현 task 가 이 조항에도 반응 안내를 둘지 정한다.

#### ADR-0016 과 Source ADR-0003·0005 가 어긋나는 문장

1. ADR-0003 2절 부연은 "개인 결과는 영역마다 결론 한 줄과 문단 하나와 짚어줄 점을 앞에 세우고 축별 판단은 접는다"이다. ADR-0016 2절은 접힌 구획 목록이 영역 풀이 구획을 모두 담고 처음에는 모두 접힌다(영역 A 의 성격 설명만 첫 구획으로 따로 둔다). 영역 풀이 본문이 접힘 안으로 들어가므로 ADR-0003 의 "앞에 세운다"와 어긋난다. ADR-0003 이 접은 것은 영역 안의 축별 판단(`DomainSection.tsx` 의 `details`)이었다.
2. ADR-0016 2절은 "지금 따로 접혀 있던 교차 비교 구획(Source ADR-0003)도 같은 접힘 모양의 한 구획이 된다"고 한다. 지금 화면에 교차 비교 구획 하나는 없다. 교차 비교는 영역마다 `details` 로 흩어져 있고 페이지 단독으로 접힌 것은 「계산 근거」 `details` 하나(체계 요약, `page.tsx:212~233`)다. "교차 비교 구획"이 계산 근거 `details` 인지 영역별 `details` 인지 정해야 한다.
3. ADR-0005 2절은 영역 순서를 성격 → 애정 → 직업 → 재물 → 시기로 두고 첫째인 성격은 영역 A(성향) 풀이다. ADR-0016 은 첫 구획을 새로 만드는 "성격 설명"(특징 문장과 그 밖의 성격 설명 문장)으로 두고 "그 뒤는 지금 결과 화면의 구획 순서·제목 그대로"라고 했다. 지금 화면의 첫 영역 구획이 이미 성향(A)이라 영역 A 풀이를 성격 설명으로 바꾸는 것인지 둘 다 두는 것인지 문장만으로 정해지지 않는다. 6절 `ResultReading.sections` 주석("성격 설명을 뺀 나머지 구획")은 바꾸는 쪽으로 읽힌다. 이 표의 `ResultReading` 칸은 영역 A 를 성격 설명으로 옮기는 것으로 적었다.
4. ADR-0005 2절 부연은 시기 영역을 "인생 흐름 뒤"에 놓는 것이다(`page.tsx:131~143`). ADR-0016 은 올해·이달 운세를 접힘 밖 `fortune_summary` 로 올리면서 "올해·이달 운세 구획"이 접힌 구획에도 남는다고 했다. 지금 화면에 이달 운세 구획은 없고 올해 칸(`t.thisYear`, 134~141행)만 있다.
5. 읽기 함정: ADR-0016 이 쓰는 "ADR-0005 `yearFortuneLine`" 은 fortune-calendar 에픽의 ADR-0005 이고 Source `docs/adr/0005-domain-order.md` 와 다른 문서다. Source ADR 은 0001~0005 다섯 편뿐이라(`docs/adr/` Glob) ADR-0016~0020 은 이 에픽의 것이다. <!-- style-exempt: 조사 결과 표 -->
