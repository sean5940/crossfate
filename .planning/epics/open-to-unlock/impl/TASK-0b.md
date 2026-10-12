<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-0b
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 테스트 계획의 자동 TC 37개를 인수 테스트로 쓰고 스텁 대상으로 assertion 실패를 확인한다

## 판정 요약

- 만드는 것: `integration_test/acceptance/open-to-unlock/` 와 `test/acceptance/open-to-unlock/` 아래에 새 파일 27개를 둔다. 시험 파일이 18개(TC 파일 16개, `env:` 확인 파일 2개)이고 지원 모듈이 9개다. TC 37개는 `it` 39개로 쓴다(TC-open-to-unlock-042 만 셋). 위젯 TC 7개는 jsdom 파일 4개에, 통합 TC 30개는 node 파일 12개에 나뉜다. 스텁 위에서 이 `it` 39개는 모두 assertion 으로 실패하고 기존 `env:` 55개와 이 task 의 `env:` 5개는 통과한다. 기존 파일은 한 줄도 고치지 않는다. batch 는 20개다.
- 지금 판정할 것:
  1. V5 의 비교 기준을 `main` 이 아니라 이 브랜치를 자른 `origin/epic/open-to-unlock` 으로 읽는다(원문: `tasks/TASK-0b.md` 4절 V5). main 대비 diff 에는 이미 머지된 TASK-0a·0c·0d 변경이 섞여 이 task 의 변경만 볼 수 없다. 이 task 구현 문서 경로 `.planning/epics/open-to-unlock/impl/TASK-0b.md` 한 줄은 QA 규칙상 이 task 소유라 허용으로 친다. 새 파일은 커밋 전에는 `git diff --name-only` 에 안 잡히므로 마지막 batch 커밋 뒤에 돌리고 `git status --short` 도 함께 본다.
  2. 페이지·서버 액션·opengraph 를 vitest 에서 부르려고 테스트 계획 공통 규칙에 없는 모듈 대체를 더한다(원문: `context/TASK-0b.md` 2절 공통 규칙 「운영 저장소 대체」 줄은 `getPurchaseStore`·`getReportAccess` 둘만 적었다). 시작 목록은 `next/headers`·`next/cache`·`next/og`·`@/lib/store` 넷이다. 기존 페이지가 요청 범위와 저장된 결과를 요구하는 것으로 읽혀서다. 관측은 계획 그대로이고 입력 환경만 채운다. 이것으로도 안 풀리는 의존은 batch 5·7 워커가 스텁 위 호출의 던짐 사유를 읽어 더한다. 끝내 안 풀리면 경로를 목록에서 빼지 않고 blocked 로 보고한다.
  3. TC-open-to-unlock-016 에 연 상태 대조군을 더한다(원문: `context/TASK-0b.md` 2절 TC-open-to-unlock-016 관측 결과에는 대조군이 없다). 스텁은 원천 모듈을 안 부르므로 「본문 0건」 단언이 우연히 통과한다. task Notes 가 허용한 대로 TC-open-to-unlock-040·041 과 같은 대조군을 먼저 단언해 assertion 실패로 만든다. 계획 관측보다 약해지지 않고 하나 더 강해진다.
  4. TC-open-to-unlock-042 의 (나) 파일 저장소 시드를 `<dir>/store.json` 의 `purchases` 객체에 직접 쓰는 형으로 가정한다(원문: `context/TASK-0b.md` 2절 TC-open-to-unlock-042 전제와 TASK-0d 판정 요약의 미결 사안). 새 시각 칸 이름은 `openedAt`·`refundClaimedAt`·`refundInquiryAt` 으로 둔다. TASK-0a 파일 저장소 스텁 머리 주석이 기존 `Purchase` 객체에 같은 꼴로 더한다고 적은 것을 따랐다. 구현 task 가 이름을 다르게 정하면 시드 함수 하나만 고친다.
  5. V3 의 「두 번째 명령의 실행 파일 목록에 `acceptance` 가 든 경로가 0개」는 이 워커가 직접 못 본다. 허용 명령이 래퍼와 두 vitest 형뿐이라 `--reporter=verbose` 를 못 붙인다. 래퍼의 test 게이트가 같은 `--exclude '**/acceptance/**'` 로 도는 것과 새 경로가 모두 그 글롭에 든다는 것을 근거로 둔다. 목록 자체는 PR 전에 사람이나 오케스트레이터가 한 번 확인한다.
- 남은 위험:
  - 페이지 렌더 환경이 가장 크다. 결과·궁합 페이지와 서버 액션은 구현을 못 읽는 QA 쪽에서 필요한 대체를 다 알 수 없다. TC 여섯 개(001·002·011·016·040·041)가 여기에 걸린다.
  - 관측 로직 대부분이 스텁 위에서는 첫 단언에서 멈춘다. 뒤쪽 단언은 구현 task 가 처음 green 으로 돌릴 때 처음 실행된다. 그때 TC 자체 결함이 드러나면 이 task 의 후속 수정으로 돌려야 한다.
  - 이 task 의 파일은 어떤 `tsconfig` 에도 `eslint` 범위에도 없어 `typecheck`·`lint` 가 타입 오류를 못 잡는다(1절 A5). 고치려면 `tsconfig` 변경이 필요한데 QA 쓰기 범위 밖이다.
  - 파일 저장소 시드 형식은 추정이라 (나) 가 구현 task 에서 거짓 실패할 수 있다.
  - `verify_gate_mapping.py open-to-unlock TASK-0b` 가 `GATE_MAPPING=skipped` 로 끝났다. task 의 V 줄이 `V1 [static]:` 꼴이라 스크립트의 V 정규식이 읽지 못한다. 판정을 안 한 것이라 통과로 세지 않고 4절을 손으로 확인했다. 자세한 내용은 5절 마지막 줄에 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-open-to-unlock-042 (나) 파일 저장소 시드 형식(`store.json` 위치와 새 시각 칸 이름) | 파일 저장소 구현 task(`createFilePurchaseStore` 를 채우는 TASK) | 구현 task 가 `dir` 안 데이터 파일 이름과 `purchases` 새 칸 이름을 확정해 알린다. 다르면 batch 14 의 `seedFileRows` 한 함수를 맞춘다 |
| V3 의 실행 파일 목록 확인(`acceptance` 경로 0개) | 오케스트레이터 또는 사람 | PR 전에 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 를 한 번 돌려 목록에 `acceptance` 가 없는지 본다 |

## 1. 가정·전제

구현 시작 전에 깔고 들어간 가정이다.

- A1: 쓰는 곳은 `integration_test/acceptance/**`·`test/acceptance/**`·이 구현 문서 하나뿐이다. `apps/web/**`·`packages/**`·`scripts/**`·`.github/**`·`vitest.config.ts`·`package.json`·`tsconfig*`·`ultra.config.json` 은 고치지 않는다. 공유 vitest 설정 파일을 만들지 않는다. TASK-0d 가 둔 지원 모듈과 `env:` 시험도 고치지 않고 새 파일만 더한다(`shared.ts` 를 고치지 않으려고 `widget-shared.ts` 를 따로 둔다).
- A2: 읽은 코드는 허용 범위 안이다. TASK-0a 스텁 전부(서버 모듈 16개와 `components/open-step` 8개와 route 1개)는 export 시그니처와 「지금 무엇을 돌려주거나 던지는지」만 봤다. 기존 페이지·opengraph·`actions.ts` 는 import 줄과 export 이름만 봤다. 파일 저장소 시드 모양을 알려고 기존 `apps/web/lib/db/file.ts` 의 데이터 형(`Database`)과 `lib/store.ts`·`lib/db/types.ts` 의 `StoredReading` 모양을 읽었다. 이 에픽이 새로 쓰는 구현 본문은 하나도 열지 않았다. qmd `codebase` 인덱스에는 TASK-0a 스텁이 아직 없어 질의가 0건이었다. 그래서 Glob·Read 로 직접 확인했다.
- A3: 명령은 셋뿐이다. 게이트 전체는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock`(마지막 줄 `GATE_VERIFY_RESULT=green|red`)이다. 인수 경로 전체는 `corepack pnpm test test/acceptance integration_test/acceptance` 이고 파일 하나는 `corepack pnpm exec vitest run <경로>` 다. 모두 파이프·리다이렉트·서브셸 없이 맨 명령으로 부른다. 래퍼의 test 게이트는 `--exclude '**/acceptance/**'` 로 돈다(TASK-0c, `.github/workflows/ci.yml` 48줄과 같은 명령). 그래서 이 task 의 red TC 가 래퍼를 red 로 만들지 않는다.
- A4: 스텁 위 red 의 종류가 정해져 있다. `AssertionError`·`expected … to …` 불일치만 red 로 센다. `TypeError`·`ReferenceError`·`SyntaxError`·`Failed to resolve import`·`Transform failed`·스텁이 던진 예외가 그대로 보이는 실패는 red 로 세지 않고 그 TC 를 고친다. 스텁 객체의 `snapshot` 은 null 이라 `snapshot(id).openedAt` 처럼 곧장 파고들면 TypeError 가 난다. 던질 수 있는 호출은 모두 `settle` 로 감싸 값으로 비교한다. null 을 파고드는 곳은 `found`·`snap` 이 먼저 단언한다(Notes N4).
- A5: `typecheck`·`lint` 는 이 task 의 파일을 보지 않는다. 증거는 셋이다. 루트 `tsconfig.json` 은 `files: []` 에 패키지 넷과 `apps/web` 을 references 로 묶을 뿐이다. `packages/*/tsconfig.json` 의 `include` 는 `src/**/*.ts` 이고 `apps/web/tsconfig.json` 의 `include` 는 `apps/web` 안쪽 `**/*.ts(x)` 라서 루트의 `test/`·`integration_test/` 가 없다. `lint` 는 `apps/web` 안에서 도는 `eslint`(설정 `apps/web/eslint.config.mjs`)라 루트 디렉터리를 못 본다. 그래서 두 게이트를 green 으로 지키는 방법은 두 디렉터리 밖에 아무것도 만들지 않고 설정을 건드리지 않는 것뿐이다. 반대로 타입 오류는 게이트가 못 잡고 vitest(esbuild 가 타입을 지운다)도 못 잡는다. `import type` 으로 가져온 이름과 인자 모양을 스텁 시그니처와 눈으로 맞춘다. TASK-0d 가 같은 결론을 냈다.
- A6: 테스트 이름은 `TC-open-to-unlock-NNN ` 로 시작하고 뒤는 `context/TASK-0b.md` 2절 해당 TC 제목 줄을 그대로 쓴다. 한 TC 는 `it` 하나다. TC-open-to-unlock-042 만 `it` 셋((가) D1 구현·(나) 파일 구현·(가)(나) 일치)이고 셋 다 이름이 `TC-open-to-unlock-042` 로 시작한다. TC-ID 문자열은 `it` 이름 앞머리에만 쓴다. 주석·지원 모듈·메시지에 TC-ID 를 쓰지 않는다. device_manual TC(028·029·030·032·034·039)의 ID 가 한 번이라도 나오면 V1 이 깨진다. `it.skip`·`it.todo`·`it.only`·`describe.skip`·`test.fails` 를 쓰지 않는다. 이름이 TC-ID 로 시작하는 `it` 는 스텁 위에서 하나도 통과하면 안 된다.
- A7: 파일 머리는 환경을 직접 정한다. node 파일은 `// @vitest-environment node` 와 `process.env.TZ = "UTC"` 를 두고 jsdom 파일은 `// @vitest-environment jsdom` 과 classic JSX pragma 두 줄을 둔다. `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없어 시험 파일마다 복사한다. 본보기는 `IT/env.test.ts` 와 `WT/env.test.tsx` 머리다(Notes N2).
- A8: UX Key 와 문구는 `brief.md` 5절에서 옮긴 상수와 먼저 견준다(V4). 견주는 단언이 들어가는 TC 파일은 `report-pages.test.ts`·`report-area.test.tsx`·`open-flow.test.tsx`·`open-states.test.tsx`·`terms-section.test.tsx` 다섯이다. 각 파일은 대조 호출 바로 위에 `// V4 먼저 대조: uxkey: 레지스트리와 UXDR-0002 2절 문구` 한 줄을 둬서 `rg` 결과에 잡히게 한다. `OPEN_STEP_MESSAGES_KO.tocHeading` 은 UXDR-0002 표에 없다. 화면 명세 default 원문의 「`목차` 머리말」 이 정본이라 `'목차'` 로 둔다. 약관 문구는 화면 명세 default 의 요약 문장이 아니라 UXDR-0002 표(약관 절 제목·문장 1·2·3)가 정본이다.
- A9: 환불·지표 출력의 마지막 JSON 줄은 「사유와 같은 시각 값을 담는다」(`context/TASK-0b.md` 2절 TC-open-to-unlock-023)를 이렇게 읽는다. `JSON.parse` 가 되고 직렬화한 문자열에 사유 코드(`opened`·`window_expired`) 또는 한글 사유(`열람함`·`기간 지남`) 중 하나와 사람이 읽는 줄에 나온 `+09:00` 시각 문자열이 든다. JSON 키 이름은 계약에 없어 단언하지 않는다.
- A10: 이 task 는 새 화면을 띄우는 UI task 도 결함 수정 task 도 아니라서 컨테이너 대안 표와 근본 원인 표를 두지 않는다. Gate 1(모호성)은 영향 모듈이 파일 단위로 정해져 있고 V1~V5 가 명령과 단언으로 적혀 있어 통과다. 후보 단일성: 시험 대역 `sqliteD1`·페이지·route 모두 후보가 하나뿐이다.

## 2. 영향 파일

새 파일 27개다. 부모 디렉터리 `integration_test/acceptance/open-to-unlock/`·`integration_test/acceptance/open-to-unlock/support/`·`test/acceptance/open-to-unlock/`·`test/acceptance/open-to-unlock/support/` 는 TASK-0d 가 만들어 둬서 이미 있다(Glob 확인). 아래 표에서 `IT/` 는 `integration_test/acceptance/open-to-unlock/` 이고 `WT/` 는 `test/acceptance/open-to-unlock/` 이다. 읽기 전용 파일은 모두 Read 로 실재와 시그니처를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `IT/support/assert-helpers.ts` | 신규 | `settle`·`found`·`peek`·`snap`·`jsonLine`. 스텁이 던지거나 null 을 돌려줘도 assertion 실패로 끝나게 하는 공용 단언 도우미 | read |
| `IT/support/ux-registry.ts` | 신규 | brief 5.1~5.3 UX Key 와 5.5 UXDR-0002 문구 상수. 구현과 먼저 대조하는 함수 셋(V4) | read |
| `IT/support-ux-registry.test.ts` | 신규 | `env:` 확인 3개. 상수가 `brief.md` 5절 원문과 글자 그대로 같은지 본다 | read |
| `IT/support/store-holder.ts` | 신규 | `getPurchaseStore` 모듈 대체가 시험마다 새 메모리 저장소를 돌려주게 하는 자리 | read |
| `IT/open-report-success.test.ts` | 신규 | TC-open-to-unlock-007·009·010 | read |
| `IT/open-report-failure.test.ts` | 신규 | TC-open-to-unlock-012·017 | read |
| `IT/report-view.test.ts` | 신규 | TC-open-to-unlock-003·004 | read |
| `IT/support/page-env.ts` | 신규 | 페이지 렌더에 쓰는 `next/*` 대체 값과 결과 저장소 대체. `renderToReadableStream` 렌더와 `loadReportSections` 감시 | read, qmd |
| `IT/report-pages.test.ts` | 신규 | TC-open-to-unlock-001·002·011·041 | read |
| `IT/support/guarded-invoker.ts` | 신규 | `OPEN_STEP_GUARDED_ROUTES` 를 `kind` 별로 부르는 호출기와 전체 훑기 | read |
| `IT/guarded-routes.test.ts` | 신규 | TC-open-to-unlock-016·040 | read |
| `IT/support/refund-harness.ts` | 신규 | 구매 하나와 호출 세는 `PaymentCanceller`·고정 시계로 `runRefund` 를 부르는 도우미 | read |
| `IT/refund-run.test.ts` | 신규 | TC-open-to-unlock-018·019·020·021·022 | read |
| `IT/refund-inquiry.test.ts` | 신규 | TC-open-to-unlock-035·036·037·038·043 | read |
| `IT/refund-output.test.ts` | 신규 | TC-open-to-unlock-023 | read |
| `IT/backfill.test.ts` | 신규 | TC-open-to-unlock-024 | read |
| `IT/unopened-rate.test.ts` | 신규 | TC-open-to-unlock-025·026·031 | read |
| `IT/refund-after-open.test.ts` | 신규 | TC-open-to-unlock-033 | read |
| `IT/support/store-rows.ts` | 신규 | TC-open-to-unlock-042 의 구매 행 열 개 남짓과 D1·파일 저장소 시드 함수 | read |
| `IT/support-store-rows.test.ts` | 신규 | `env:` 확인 2개. 시드가 `sqliteD1()` 과 `store.json` 에 들어가는지 본다 | read |
| `IT/support/store-scenario.ts` | 신규 | TC-open-to-unlock-042 의 동작 (1)~(5)를 저장소 하나에 돌려 관측을 데이터로 모으는 실행기 | read |
| `IT/store-conditional-update.test.ts` | 신규 | TC-open-to-unlock-042 | read |
| `WT/support/widget-shared.ts` | 신규 | 위젯 시험이 한 경로로 가져오게 `shared.ts`·`assert-helpers`·`ux-registry` 를 다시 내보냄 | read |
| `WT/report-area.test.tsx` | 신규 | TC-open-to-unlock-005·006 | read |
| `WT/open-flow.test.tsx` | 신규 | TC-open-to-unlock-008·013 | read |
| `WT/open-states.test.tsx` | 신규 | TC-open-to-unlock-014·015 | read |
| `WT/terms-section.test.tsx` | 신규 | TC-open-to-unlock-027 | read |
| `apps/web/server/purchases/purchase-store.ts`<br>`apps/web/server/purchases/memory-purchase-store.ts`<br>`apps/web/server/purchases/d1-purchase-store.ts`<br>`apps/web/server/purchases/file-purchase-store.ts` | 읽기 전용 | 타입과 스텁 동작(`snapshot` 은 null, `markOpened` 는 `not_confirmed`, `claimRefund` 는 `already_refunded`) | read |
| `apps/web/server/time.ts`<br>`apps/web/server/refund/decide-refund.ts`<br>`apps/web/server/refund/run-refund.ts`<br>`apps/web/server/refund/payment-canceller.ts` | 읽기 전용 | `formatKst`·`parseIsoWithOffset`·`parseInquiryAt` 은 빈 값을 돌려주고 `runRefund` 는 늘 `error`·`not_found` 다. `RefundInputError`·`REFUND_WINDOW_MS` 는 실제 구현이다 | read |
| `apps/web/server/open-step/report-view.ts`<br>`apps/web/server/open-step/open-report.ts`<br>`apps/web/server/open-step/report-content.ts`<br>`apps/web/server/open-step/report-content-source.ts`<br>`apps/web/server/open-step/report-access.ts`<br>`apps/web/server/open-step/backfill-opened-at.ts`<br>`apps/web/server/open-step/guarded-routes.ts` | 읽기 전용 | `getReportView` 는 늘 `unchanged` 이고 `openReport` 는 늘 `store_failed` 이며 `loadReport*` 는 빈 값이다. `OPEN_STEP_GUARDED_ROUTES` 는 실제 목록 8건이다 | read |
| `apps/web/server/metrics/unopened-rate.ts` | 읽기 전용 | 계산은 0 을 돌려주고 출력은 빈 배열이다. 두 상수는 실제 값이다 | read |
| `apps/web/components/open-step/ux-key.ts`<br>`apps/web/components/open-step/messages.ts`<br>`apps/web/components/open-step/terms-messages.ts`<br>`apps/web/components/open-step/open-step-state.ts` | 읽기 전용 | `uxKey` 는 `''` 이고 `screenOf` 는 늘 `'01'` 이다. 문구 상수는 모두 빈 문자열이고 리듀서는 받은 상태를 그대로 돌려준다 | read |
| `apps/web/components/open-step/OpenStepReport.tsx`<br>`apps/web/components/open-step/OpenedReport.tsx`<br>`apps/web/components/open-step/ReportArea.tsx`<br>`apps/web/components/open-step/OpenStepTermsSection.tsx` | 읽기 전용 | props 모양과 스텁 렌더(빈 컨테이너 하나, 약관 절은 빈 `section`) | read |
| `apps/web/app/api/open-step/open/route.ts` | 읽기 전용 | `POST` 는 늘 500 과 `{ status: "error", code: "store_failed" }` | read |
| `apps/web/app/[locale]/result/[id]/page.tsx`<br>`apps/web/app/[locale]/match/[id]/page.tsx`<br>`apps/web/app/[locale]/result/[id]/opengraph-image.tsx`<br>`apps/web/app/[locale]/match/[id]/opengraph-image.tsx`<br>`apps/web/app/actions.ts`<br>`apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | 읽기 전용 | 기본 export 이름·`params` 모양과 import 줄만 확인했다(`next/link`·`next/navigation`·`next/og`·`@/lib/store`·`@/lib/ownership`·`@/lib/purchase`). 아직 `getReportView` 를 부르지 않는 기존 렌더다 | read, qmd |
| `apps/web/lib/db/file.ts`<br>`apps/web/lib/store.ts`<br>`apps/web/lib/db/types.ts` | 읽기 전용 | 파일 저장소 데이터 형(`{ readings, matches, purchases }`, 구매 키 `상품:대상`)과 `StoredReading` 모양. 시드와 `getReading` 대체값의 근거 | read |
| `apps/web/lib/__tests__/sqliteD1.ts`<br>`apps/web/migrations/0001_init.sql`<br>`apps/web/migrations/0002_purchase_payment.sql`<br>`apps/web/migrations/0004_purchase_consent.sql` | 읽기 전용 | `purchases` 칸은 `id`·`product_id`·`target_id`·`transaction_id`·`settled`·`paid_at`(not null)·`amount`·`payment_id`·`refunded_at`·`consented_at` 이다. 새 칸 셋은 0005 이관이 더한다 | read |
| `IT/support/*.ts`(TASK-0d 지원 모듈 10개)<br>`WT/support/shared.ts` | 읽기 전용 | `fixtures`·`forbidden`·`times`·`purchase-rows`·`stubs`·`sqlite`·`temp-store`·`web-modules`·`fetch-swap`·`report-source-mock` 의 export 와 사용법 | read |
| `vitest.config.ts`<br>`tsconfig.json`<br>`apps/web/tsconfig.json`<br>`apps/web/eslint.config.mjs`<br>`.github/workflows/ci.yml` | 읽기 전용 | 별칭 `@`→`apps/web`, A5 의 typecheck·lint 범위 증거, CIC-0002 명령 | read |

**손대지 말 것**: `apps/web/**` 전부와 `packages/**` 와 `vitest.config.ts` 와 루트·`apps/web` 의 `package.json`·`pnpm-lock.yaml`·`tsconfig*.json` 과 `.github/**` 와 `ultra.config.json` 이다. TASK-0d 가 둔 `IT/env.test.ts`·`IT/support-*.test.ts`(report·seeds·store·web)·`WT/env.test.tsx` 와 `IT/support/` 의 기존 열 파일과 `WT/support/shared.ts` 도 그대로 둔다. 모자란 도우미는 새 파일로 더한다. `docs/**` 와 다른 TASK 의 `tasks/`·`impl/`·`context/` 도 건드리지 않는다.

## 3. Commit 로드맵

한 batch 는 한 커밋이다. 5파일 이하 200줄 이하이고 줄 수는 시험을 포함한 예상치다. 줄이 넘으면 TC 하나를 다음 batch 로 넘긴다. 표의 `IT/`·`WT/` 는 2절과 같다.

**공통 검증(모든 batch)**
1. 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 의 마지막 줄이 `GATE_VERIFY_RESULT=green` 이다. 출력에 `--- format WARN` 줄이 있으면 이번 변경 밖 파일이 포맷으로 바뀐 것이니 그 파일을 커밋에서 뺀다. 두 디렉터리 밖에는 아무것도 만들지 않았으므로 typecheck·lint 는 자명하게 green 이다(A5).
2. batch 의 시험 파일마다 `corepack pnpm exec vitest run <경로>` 를 맨 명령으로 돌린다. TC 파일은 **exit 1 이 정상**이다(red-first). 종료 코드가 아니라 실패 목록을 읽는다. (a) 이 batch 가 더한 `it` 가 하나도 빠짐없이 FAIL 이다. (b) 사유 줄이 `AssertionError`·`expected … to …` 뿐이다. (c) A4 의 비어설션 사유가 0 이다. (d) 이전 batch 의 TC 파일도 여전히 FAIL 이고 `env:` 시험은 PASS 다. `env:` 확인 파일은 exit 0 이 정상이다.
3. 실패 사유는 batch 마다 6절에 TC 별로 한 줄씩 옮긴다(V2 의 「TC 별 실패 사유 표」 재료).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공용 단언 도우미와 UX 레지스트리 상수 (예상 185줄 3파일) | `IT/support/assert-helpers.ts` `IT/support/ux-registry.ts` `IT/support-ux-registry.test.ts` | 착수 전 기준선: `corepack pnpm test test/acceptance integration_test/acceptance` 의 `Test Files`·`Tests` 줄을 적는다(TASK-0d 끝 기준 6파일 55개 통과). 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/support-ux-registry.test.ts` 가 `env:` 3개 통과(exit 0). 3개는 UX Key 27개(5.1 열한 개·5.2 열한 개·5.3 다섯 개)가 `brief.md` 에 `uxkey:` 줄로 있고 그 수가 같은지, 문구 6칸이 `brief.md` 5.1·5.5 원문에 글자 그대로 있는지, 약관 4칸이 5.5 표에 글자 그대로 있는지다. 200줄을 넘기면 env 시험을 batch 2 로 넘긴다 |
| 2 | 열어보기 서비스 성공 경로: TC-007·009·010 (예상 150줄 2파일) | `IT/support/store-holder.ts` `IT/open-report-success.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/open-report-success.test.ts` → `it` 3개 FAIL(AssertionError). 파일 머리에 server-only·원천·`report-access`·`purchase-store`(holder) 대체 4줄을 둔다(Notes N2) |
| 3 | 열어보기 서비스 실패 경로: TC-012·017 (예상 110줄 1파일) | `IT/open-report-failure.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/open-report-failure.test.ts` → `it` 2개 FAIL. TC-012 은 앞쪽 단언이 스텁과 같은 값이라 통과하므로 뒤의 두 번째 `openReport`·`snap` 단언이 막는다(Notes N1) |
| 4 | 리포트 표시 판정 서비스: TC-003·004 (예상 100줄 1파일) | `IT/report-view.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/report-view.test.ts` → `it` 2개 FAIL. TC-003 은 환불 처리 중 `pre_open` 대조군을 맨 앞에 단언한다 |
| 5 | 결과·궁합 페이지의 열기 전 표시와 페이지 렌더 환경: TC-001·002 (예상 170줄 2파일) | `IT/support/page-env.ts` `IT/report-pages.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/report-pages.test.ts` → `it` 2개 FAIL. 착수 순서는 `settle` 로 감싼 임시 호출로 던짐 사유를 읽어 모듈 대체를 정한 뒤 임시 출력을 지우는 것이다(Notes N5). 실패 사유에 `Failed to resolve`·`Cannot find`·`Transform failed`·`headers` 범위 오류가 있으면 대체를 더한다 |
| 6 | 결과·궁합 페이지의 연 뒤 표시와 여섯 건 렌더: TC-011·041 (예상 90줄 1파일 추가) | `IT/report-pages.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/report-pages.test.ts` → `it` 4개 모두 FAIL. TC-041 은 단언 앞에서 `본문 노출 건수: <n> / 렌더 <m>` 한 줄을 출력한다(실패해도 줄이 남는다) |
| 7 | 보호 경로 렌더 테스트: TC-016·040 (예상 190줄 2파일) | `IT/support/guarded-invoker.ts` `IT/guarded-routes.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/guarded-routes.test.ts` → `it` 2개 FAIL. 대조군을 맨 앞에 단언한다. TC-040 은 `새는 경로 수: <n> / 전체 <m>` 한 줄을 단언 앞에서 출력한다 |
| 8 | 환불 판정과 실행: TC-018·019·020·021·022 (예상 150줄 2파일) | `IT/support/refund-harness.ts` `IT/refund-run.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/refund-run.test.ts` → `it` 5개 FAIL. TC-020 은 `openReport` 를 부르므로 파일 머리에 server-only·원천 대체 2줄을 둔다 |
| 9 | 환불 문의 시각·경합·입력 오류: TC-035·036·037·038·043 (예상 170줄 1파일) | `IT/refund-inquiry.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/refund-inquiry.test.ts` → `it` 5개 FAIL |
| 10 | 환불 결과 출력: TC-023 (예상 70줄 1파일) | `IT/refund-output.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/refund-output.test.ts` → `it` 1개 FAIL |
| 11 | 배포 때 열람 시각 채우기와 채운 기록의 환불 거절: TC-024 (예상 90줄 1파일) | `IT/backfill.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/backfill.test.ts` → `it` 1개 FAIL |
| 12 | 미열람 비율 계산과 경계: TC-025·026 (예상 150줄 1파일) | `IT/unopened-rate.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/unopened-rate.test.ts` → `it` 2개 FAIL. 행 집합을 만든 직후 행 수를 단언한다(025 는 23행) |
| 13 | 월 측정 시각 도구와 열람 뒤 환불 대조: TC-031·033 (예상 130줄 2파일) | `IT/unopened-rate.test.ts` `IT/refund-after-open.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/unopened-rate.test.ts` 는 `it` 3개 FAIL. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/refund-after-open.test.ts` 는 `it` 1개 FAIL |
| 14 | TC-042 구매 행과 저장소 시드 (예상 140줄 2파일) | `IT/support/store-rows.ts` `IT/support-store-rows.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/support-store-rows.test.ts` 가 `env:` 2개 통과(exit 0). 새 칸이 필요한 행은 제외한다. 옛 칸만 쓰는 행이 `sqliteD1()` 에 들어가 `paid_at` 원문이 보존되는지 본다. `seedFileRows` 가 만든 `store.json` 이 `JSON.parse` 되고 `purchases` 키 수가 행 수와 같은지도 본다 |
| 15 | SQL 저장소 조건부 갱신 시나리오와 D1 구현: TC-042 (가) (예상 170줄 2파일) | `IT/support/store-scenario.ts` `IT/store-conditional-update.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/store-conditional-update.test.ts` → `it` 1개 FAIL. 0005 이관이 아직 없어 새 칸을 쓰는 시드가 던지면 `settle` 로 잡아 시드 성공 단언이 실패하게 한다 |
| 16 | 파일 저장소 구현과 두 구현의 일치: TC-042 (나)(일치) (예상 70줄 1파일 추가) | `IT/store-conditional-update.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/store-conditional-update.test.ts` → `it` 3개 모두 FAIL |
| 17 | 위젯 목차·안내 문구: TC-005·006 (예상 110줄 2파일) | `WT/support/widget-shared.ts` `WT/report-area.test.tsx` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run test/acceptance/open-to-unlock/report-area.test.tsx` → `it` 2개 FAIL. 이 batch 는 `openReport` 를 부르지 않는다 |
| 18 | 위젯 열기 흐름과 저장 실패 복구: TC-008·013 (예상 130줄 1파일) | `WT/open-flow.test.tsx` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run test/acceptance/open-to-unlock/open-flow.test.tsx` → `it` 2개 FAIL. jsdom 에서 server-only·원천 대체가 서는지 처음 확인한다. 안 서면 6절에 오류 전문을 적고 blocked 로 보고한다 |
| 19 | 위젯 오프라인과 진행 중 표시: TC-014·015 (예상 130줄 1파일) | `WT/open-states.test.tsx` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run test/acceptance/open-to-unlock/open-states.test.tsx` → `it` 2개 FAIL. 가짜 타이머는 `toFake` 로 타이머 넷만 좁힌다 |
| 20 | 위젯 약관 절과 최종 확인: TC-027 (예상 50줄 1파일) | `WT/terms-section.test.tsx` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` green. `corepack pnpm exec vitest run test/acceptance/open-to-unlock/terms-section.test.tsx` → `it` 1개 FAIL. 이어 최종 확인을 한다. (1) `corepack pnpm test test/acceptance integration_test/acceptance` 맨 명령으로 전체를 돌려 `it` 39개 FAIL·모든 이름이 TC-ID 로 시작·수집 오류 0·사유 전부 assertion 임을 본다. 예상 요약은 `Test Files 16 failed \| 8 passed (24)` 와 `Tests 39 failed \| 60 passed (99)` 이고 다르면 이유를 6절에 적는다. (2) V1: 4절 방법으로 TC-ID 37개 집합을 대조한다. (3) `skip`·`todo`·`only` 검색이 0건이다. (4) V4 `uxkey:`·`UXDR-0002` 검색 결과를 6절에 싣는다. (5) 마지막 커밋 뒤 V5 를 돌린다 |

이 task 의 산출물이 곧 테스트라서 TC batch 는 모두 테스트 파일을 포함한다. 지원 모듈만 있는 batch 는 없다. 지원 모듈 가운데 `env:` 시험이 따로 있는 것은 `ux-registry`·`store-rows` 둘이다. 나머지는 같은 batch 의 TC 파일이 처음 실행한다.

## 4. 검증 매핑

마지막 칸은 `tasks/TASK-0b.md` 4절의 V 문구 전문이다. 문체 훅이 막는 연결어미 뒤 쉼표 두 곳(V1 의 「있고」 뒤와 V2 의 「0건이고」 뒤)만 뺐다. V1 의 파이프는 표 안이라 `\|` 로 적었다. V2 는 환경이 둘(node·jsdom)이라 게이트 행을 둘로 나눴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 20 | static | 마지막 batch 에서 `Grep` 도구로 `TC-open-to-unlock-[0-9]{3}` 를 `-o` 모드로 두 디렉터리에 한 번씩 부르고(원 명령의 파이프는 워커 허용 명령 밖일 수 있어 같은 정규식을 도구로 읽는다) 합집합이 아래 TC 배정표의 37개와 정확히 같은지 본다. 이어 `Grep` 으로 `it(` 줄의 이름이 TC-ID 로 시작하는지 보고 위젯 7개(005·006·008·013·014·015·027)는 `test/acceptance/` 에 나머지 30개는 `integration_test/acceptance/` 에 있는지 본다 | `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock \| sort -u` 출력이 frontmatter `authors` 의 37개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고 widget TC 는 `test/acceptance/`, integration TC 는 `integration_test/acceptance/` 에 있다(테스트 계획 4절의 층 배정과 같다). |
| V2 | 2~16 | integration | 통합 TC 30개를 batch 마다 해당 파일에 쓰고 파일 단위로 스텁 위 FAIL 을 본다. 사유는 assertion 뿐이어야 한다. 전체 실행은 batch 20 에서 한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 스텁 위에서 돌리면 모듈 import·수집·변환 오류가 0건이고 37개 TC 가 모두 실패하며 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. vitest 요약과 TC 별 실패 사유 표가 PR 본문에 있다. |
| V2 | 17~20 | widget | 위젯 TC 7개를 jsdom 파일 4개에 쓰고 같은 방식으로 본다. TC 별 실패 사유 표는 batch 20 의 6절 칸에 완성한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 스텁 위에서 돌리면 모듈 import·수집·변환 오류가 0건이고 37개 TC 가 모두 실패하며 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. vitest 요약과 TC 별 실패 사유 표가 PR 본문에 있다. |
| V3 | 1~20 | static | 매 batch 래퍼를 돌린다(install·test·typecheck·lint·build 다섯이 모두 ok). 래퍼의 test 게이트는 `--exclude '**/acceptance/**'` 로 돌고 새 경로 둘은 모두 그 글롭에 든다. 실행 파일 목록 부분은 판정 요약 5번대로 사람 확인이 남는다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다. |
| V4 | 1·5·6·17·18·19·20 | static | `ux-registry.ts` 의 상수와 대조 함수를 batch 1 에서 만든다. 다섯 TC 파일은 UX Key 를 쓰기 전에 `expectUxKeysMatchRegistry()` 를 부르고 문구를 쓰기 전에 `expectMessagesMatchUxdr()` 를 부른다(약관은 `expectTermsMessagesMatchUxdr()`). 마지막 batch 에서 `Grep` 도구로 `uxkey:\|UXDR-0002` 를 두 디렉터리에 부르고 다섯 파일마다 한 줄 이상 잡히는지 6절에 싣는다 | UX Key 상수(`uxKey(screen, element)` 결과)와 brief.md 5절 레지스트리 Key(`uxkey:` 를 뗀 값), `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO` 각 칸과 UXDR-0002 2절 문구를 먼저 대조하는 단언이 해당 TC 파일마다 있다(`rg -n "uxkey:\|UXDR-0002" test/acceptance integration_test/acceptance` 결과를 PR 본문에 싣는다). |
| V5 | 20 | static | 마지막 batch 커밋 뒤 `git diff --name-only origin/epic/open-to-unlock`(판정 요약 1번 해석)의 출력이 `test/acceptance/` 또는 `integration_test/acceptance/` 로 시작하는 줄과 `.planning/epics/open-to-unlock/impl/TASK-0b.md` 한 줄뿐이다. 같은 시점 `git status --short` 에 두 경로 밖의 미추적 파일이 없는지도 본다 | `git diff --name-only main` 이 `test/acceptance/**`·`integration_test/acceptance/**` 밖의 경로를 담지 않는다. |

### TC 배정표 (V1·V2 대조표이자 워커의 작업 목록)

층은 테스트 계획 4절 배정 그대로다. 「스텁 위 첫 실패」는 그 TC 가 스텁에서 어디서 assertion 으로 실패하는지다. 단언 순서는 Notes N4 의 규칙(대조 → 대조군 → 반환값 → 호출 수 → 기록)을 따른다. UX Key·문구를 쓰는 TC 는 대조 단계가 가장 먼저 실패한다. 스텁 `uxKey` 가 `''` 이고 문구 상수가 모두 `''` 이기 때문이다. 아래 표에서는 대조 단계 뒤에도 막는 단언을 함께 적었다.

| TC | 파일 | 층 | Batch | 스텁 위 첫 실패 단언 |
|---|---|---|---|---|
| 001 | `IT/report-pages.test.ts` | integration | 5 | 대조 `uxKey('01', 'report_area')` 가 `''`. 이어 `getReportView(...).kind` 가 `pre_open` 이어야 하는데 스텁 `unchanged` |
| 002 | `IT/report-pages.test.ts` | integration | 5 | 대조 `screenOf('match-deep')` 가 `'02'` 이어야 하는데 스텁 `'01'`. 이어 kind 가 `pre_open` 이어야 하는데 `unchanged` |
| 003 | `IT/report-view.test.ts` | integration | 4 | 환불 처리 중 구매의 `getReportView` kind 가 `pre_open` 이어야 하는데 스텁 `unchanged`. 이 대조군을 맨 앞에 둔다(결제 확인 전·환불됨·구매 없음의 `unchanged` 셋은 스텁도 같은 값이라 우연히 통과) |
| 004 | `IT/report-view.test.ts` | integration | 4 | `getReportView` kind 가 `pre_open` 이어야 하는데 스텁 `unchanged`. 이어 `loadReportSectionTitles` 가 빈 배열이고 `openReport` 가 `store_failed` |
| 005 | `WT/report-area.test.tsx` | widget | 17 | 대조 `uxKey('01', 'toc_item')` 가 `''`. 이어 `toc_item` 요소를 못 찾음 |
| 006 | `WT/report-area.test.tsx` | widget | 17 | 대조 `OPEN_STEP_MESSAGES_KO.notice` 가 UXDR-0002 문구여야 하는데 `''`. 이어 `pre_open_notice` 요소를 못 찾음 |
| 007 | `IT/open-report-success.test.ts` | integration | 2 | `openReport` 결과가 `{ status: 'opened', sections }` 이어야 하는데 스텁 `{ status: 'error', code: 'store_failed' }`. `POST` 도 200 이어야 하는데 스텁 500 |
| 008 | `WT/open-flow.test.tsx` | widget | 18 | 대조 단계 `''`. 이어 `open_button` 요소를 못 찾음 |
| 009 | `IT/open-report-success.test.ts` | integration | 2 | 첫 `openReport` 가 `opened` 여야 하는데 `store_failed`. `markOpened` 가 `already_opened` 여야 하는데 `not_openable` |
| 010 | `IT/open-report-success.test.ts` | integration | 2 | 두 `openReport` 결과가 모두 `opened` 여야 하는데 `store_failed`. 동시 `markOpened` 가 `opened` 하나와 `already_opened` 하나여야 하는데 둘 다 `not_openable` |
| 011 | `IT/report-pages.test.ts` | integration | 6 | 대조 단계 `''`. 이어 kind 가 `opened` 여야 하는데 `unchanged` |
| 012 | `IT/open-report-failure.test.ts` | integration | 3 | 첫 결과 `store_failed`·500·본문 0건은 스텁도 같아 통과한다. 두 번째 `openReport` 가 `opened` 여야 하는데 `store_failed` 에서 실패하고 `snap` 도 null 스냅샷으로 막힌다 |
| 013 | `WT/open-flow.test.tsx` | widget | 18 | 대조 단계 `''`. 이어 `open_button` 요소를 못 찾음 |
| 014 | `WT/open-states.test.tsx` | widget | 19 | 대조 단계 `''`. 이어 `open_button` 요소를 못 찾음 |
| 015 | `WT/open-states.test.tsx` | widget | 19 | 대조 단계 `''`. 리듀서 `{ phase: 'loading' }` 에 `press` 를 주면 스텁도 상태를 그대로 돌려줘 통과한다. 그래서 렌더 쪽(`open_button`·`open_progress` 요소)이 막는다 |
| 016 | `IT/guarded-routes.test.ts` | integration | 7 | 대조군: 연 상태 구매의 결과·궁합 페이지 HTML 에 픽스처 본문 문장이 모두 보여야 하는데 스텁 렌더는 원천 모듈을 안 불러 0건. 「본문 0건」 단언 자체는 스텁도 통과하므로 대조군이 맨 앞이다 |
| 017 | `IT/open-report-failure.test.ts` | integration | 3 | 잘못된 입력의 코드가 `invalid_input` 이어야 하는데 스텁 `store_failed` |
| 018 | `IT/refund-run.test.ts` | integration | 8 | `outcome` 이 `rejected` 여야 하는데 스텁 `error` |
| 019 | `IT/refund-run.test.ts` | integration | 8 | `outcome` 이 `refunded` 여야 하는데 스텁 `error` |
| 020 | `IT/refund-run.test.ts` | integration | 8 | `outcome` 은 스텁도 `error` 라 통과한다. `code` 가 `cancel_failed` 여야 하는데 스텁 `not_found` |
| 021 | `IT/refund-run.test.ts` | integration | 8 | `outcome` 이 `refunded` 여야 하는데 `error`. `REFUND_WINDOW_MS` 604800000 은 실제 값이라 통과 |
| 022 | `IT/refund-run.test.ts` | integration | 8 | `outcome` 이 `rejected` 여야 하는데 `error` |
| 023 | `IT/refund-output.test.ts` | integration | 10 | `formatRefundOutcome` 줄이 `거절: 열람함` 을 담아야 하는데 스텁 `[]`. `formatKst(…)` 도 `''` |
| 024 | `IT/backfill.test.ts` | integration | 11 | `backfillOpenedAt(D, { store })` 가 `{ updated: 2 }` 여야 하는데 스텁 `{ updated: 0 }` |
| 025 | `IT/unopened-rate.test.ts` | integration | 12 | `denominator` 가 20 이어야 하는데 스텁 0 |
| 026 | `IT/unopened-rate.test.ts` | integration | 12 | M−168시간 행 집합의 `denominator` 가 1 이어야 하는데 스텁 0 |
| 027 | `WT/terms-section.test.tsx` | widget | 20 | 대조 `OPEN_STEP_TERMS_MESSAGES_KO.heading` 이 UXDR-0002 약관 절 제목이어야 하는데 `''`. 이어 `open_terms_heading` 요소를 못 찾음 |
| 031 | `IT/unopened-rate.test.ts` | integration | 13 | `parseIsoWithOffset('2026-12-01T00:00:00+09:00')` 가 `2026-11-30T15:00:00Z` 여야 하는데 스텁 `1970-01-01T00:00:00Z` |
| 033 | `IT/refund-after-open.test.ts` | integration | 13 | 결과가 `{ refundedAfterOpen: 1, claimedWithoutRefund: 2 }` 여야 하는데 스텁 0 과 0 |
| 035 | `IT/refund-inquiry.test.ts` | integration | 9 | `outcome` 이 `refunded` 여야 하는데 스텁 `error` |
| 036 | `IT/refund-inquiry.test.ts` | integration | 9 | `parseInquiryAt('2026-11-02T14:00:00')` 가 `RefundInputError` 를 던져야 하는데 스텁은 `Date(0)` 을 돌려줘 `settle` 결과 `ok` 가 참 |
| 037 | `IT/refund-inquiry.test.ts` | integration | 9 | `outcome` 이 `rejected` 여야 하는데 스텁 `error` |
| 038 | `IT/refund-inquiry.test.ts` | integration | 9 | `outcome` 이 `rejected` 여야 하는데 스텁 `error`. 이어 먼저 선점한 구매의 `markOpened` 가 `refund_in_progress` 여야 하는데 `not_confirmed` |
| 040 | `IT/guarded-routes.test.ts` | integration | 7 | 대조군(연 상태 페이지에 본문이 보임)이 스텁에서 0건. 이어 `m` 이 16 이어야 하는데 호출기가 못 부른 경로가 있으면 `n` 이 0 이 아님 |
| 041 | `IT/report-pages.test.ts` | integration | 6 | 대조군(같은 subjectId 를 연 상태로 렌더하면 본문 문장이 모두 보임)이 스텁에서 0건 |
| 042 | `IT/store-conditional-update.test.ts` | integration | 15·16 | (가) 시드 성공이 거짓(0005 이관이 없어 새 칸을 쓰는 시드가 던짐). 시드가 들어가도 (1) 결과가 `opened` 하나와 `already_opened` 하나여야 하는데 스텁 둘 다 `not_openable`. (나)와 (일치)도 같은 이유로 FAIL |
| 043 | `IT/refund-inquiry.test.ts` | integration | 9 | `outcome` 은 스텁도 `error` 라 통과한다. `code` 가 `not_confirmed` 여야 하는데 스텁 `not_found`. `decideRefund` 가 `RefundInputError` 를 던져야 하는데 스텁은 던지지 않음 |

37개 ID 는 001~027 스물일곱 개와 031·033·035·036·037·038·040·041·042·043 열 개다. 이 집합에서 028·029·030·032·034·039(device_manual)는 빠져 있고 코드에 나와서도 안 된다.

## 5. 리스크·트레이드오프

- 리스크: 페이지·opengraph·서버 액션을 vitest 에서 도는 환경이 불확실하다. 기존 결과·궁합 페이지는 `next/headers` 의 요청 범위와 `@/lib/store` 의 저장된 결과와 `@/lib/ownership`·`@/lib/purchase` 의 클라우드 컨텍스트에 기대는 것으로 읽힌다. 서버 액션은 `revalidatePath`·`redirect` 를 쓰고 opengraph 는 `next/og` 를 쓴다.
- 대응: 시작 대체는 `next/headers`(`cookies()` 빈 값)·`next/cache`(`revalidatePath` 무동작)·`next/og`(`ImageResponse` 를 `Response` 로)·`@/lib/store`(`getReading`·`getMatch` 가 `{ id, input: { date: '1990-05-15' }, createdAt }` 꼴을 돌려줌)이다. 더 필요하면 기존 `apps/web/lib/__tests__/purchase.test.ts` 가 `../db` 를 `vi.mock` 하는 방식을 본보기로 `@/lib/db`·`@opennextjs/cloudflare`·`@/lib/ownership` 를 더한다. 던짐 사유는 batch 5 에서 `settle` 로 읽는다. `OPEN_STEP_GUARDED_ROUTES` 에서 경로를 빼거나 관측을 약하게 바꾸는 쪽으로는 풀지 않는다. 연 상태 대조군이 「렌더되는 환경」의 증거다.
- 리스크: 스텁 위에서는 첫 단언에서 멈추므로 뒤쪽 관측 로직이 한 번도 돌지 않는다. 구현이 채워진 뒤 TC 자체 결함(행 수가 어긋난 픽스처·잘못 쓴 경계)이 처음 드러날 수 있다.
- 대응: 행 집합은 만든 직후 행 수를 단언한다(025 는 23행 031 은 28행씩 033 은 7행). 단언 순서 규칙(Notes N4)으로 스텁이 우연히 통과시키는 단언을 대조군 뒤로 보낸다. 판정 로직이 복잡한 곳(호출기·042 시나리오·시드)은 지원 모듈로 빼서 한 곳에 둔다. 구현 task 가 TC 결함을 발견하면 이 task 의 후속 수정으로 돌린다.
- 리스크: 타입 검사 사각(A5). 잘못된 인자 모양이나 존재하지 않는 export 를 쓰면 실행 때 TypeError 로 드러난다.
- 대응: 스텁 시그니처를 batch 시작 때 다시 열어 본다. 시험 파일은 실제 export 이름만 쓴다. 비어설션 사유가 나오면 A4 에 따라 고친다. 장기 대응(루트 `tsconfig` 에 인수 경로를 넣는 것)은 사람 판단이고 이 task 범위 밖이다.
- 리스크: TC-014 의 가짜 타이머가 RTL `waitFor`·React 스케줄러와 엉킨다. 가짜 타이머를 모든 전역에 걸면 `waitFor` 가 멈춘다.
- 대응: 첫 누름과 오프라인 문구 확인은 실제 타이머로 한다. 자동 재전송이 없는지 보는 구간에서만 `vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval'] })` 를 켠다. `await vi.advanceTimersByTimeAsync(60_000)` 로 시간을 흘린 뒤 `vi.useRealTimers()` 로 되돌리고 다시 누른다.
- 리스크: jsdom 환경에서 `server-only` 대체와 `report-content-source` 대체가 서는지 아직 확인된 적이 없다. TASK-0d 의 jsdom 시험은 `openReport` 를 `import type` 으로만 썼다.
- 대응: batch 18 이 처음 확인한다. 안 서면 오류 전문을 6절에 적고 blocked 로 보고한다. `openReport` 를 쓰지 않는 batch 17 은 영향이 없다.
- 리스크: 스텁이 우연히 통과시키는 단언이 있다(Notes N1). 그 단언만 있는 TC 는 red 가 아니다.
- 대응: 3절 batch 표와 4절 TC 배정표가 TC 마다 스텁 위 첫 실패 단언을 적었다. 워커는 batch 마다 그 TC 가 실제로 그 단언에서 FAIL 하는지 6절에 옮긴다.
- 리스크: batch 가 20개라 래퍼를 20번 돌린다(install·test·typecheck·lint·build).
- 대응: 한 batch 의 책임을 줄이는 쪽이 이 task 의 분할 기준이라 그대로 따른다. 래퍼 자체를 건너뛰지는 않는다.
- 리스크: 주석·이름에 device_manual TC 의 ID 나 계획에 없는 ID 가 들어가 V1 이 깨진다.
- 대응: A6 규칙과 마지막 batch 의 V1 대조가 막는다.
- graphify skip 사유: 변경이 테스트 신규 파일뿐이다(공용 심볼 수정 없음). 이 세션은 graphify MCP 연결이 끊겨 있었고 caller 0 대조군도 해당 없다.
- `verify_gate_mapping.py` 결과: `python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-0b` 를 이 문서를 쓴 직후 돌렸다. 결과는 아래 줄에 적었다.

verify_gate_mapping 실행 결과: `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1 scope=assignment-only`. task 의 V 줄이 `V1 [static]:` 꼴이라 스크립트의 V 항목 정규식이 읽지 못했다(TASK-0a·0d 와 같은 사유). 판정을 안 한 것이므로 통과로 세지 않고 손으로 확인했다. 4절 표에 V1~V5 가 모두 있다. 게이트 칸 값은 V1·V3·V4·V5 가 `static` 이고 V2 가 `integration` 과 `widget` 두 행이다. 다섯 값 밖의 표기와 `out-of-scope`·수동·눈으로 확인 같은 값은 없다. 기계로 받을 수 있는 V 를 사람 확인에 맡긴 행도 없다. V3 의 실행 파일 목록 부분만 허용 명령 밖이라 미결 사안 2행으로 올렸다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.

이 task 에서 칸 채우는 법. `V 대조` 에는 batch 의 TC 별 실패 사유를 한 줄씩 적는다(스텁이 돌려준 값과 기대값).
`revert-to-red` 에는 apps/web 을 고칠 수 없어 구현 변이는 못 한다는 사실을 적는다. 스텁 위 FAIL 이 곧 빨간불이다.
TC 파일을 일부러 틀리게 바꿔 확인한 변이가 있으면 그 결과도 적는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5` (install·test·typecheck·lint·build 모두 ok).<br>V4 이 batch 몫(상수와 대조 함수 셋) 충족 · integration_test/acceptance/open-to-unlock/support-ux-registry.test.ts `env:` 3개 통과(exit 0). 다섯 TC 파일의 호출은 batch 5·6·17·18·19·20 몫이라 아직 satisfied 가 아니다.<br>스텁 위 대조 함수 셋의 실패 사유(임시 점검 `it` 로 확인하고 지움): `expectUxKeysMatchRegistry` → AssertionError `uxKey(01, report_area): expected '' to be 'ux.open_to_unlock.01.report_area'`. `expectMessagesMatchUxdr` → AssertionError `expected { tocHeading: '' … } to deeply equal { tocHeading: '목차' … }`. `expectTermsMessagesMatchUxdr` → AssertionError `expected { heading: '' … } to deeply equal { heading: '유료 리포트 열어보기와 환불' … }`.<br>V1: 이 batch 의 4개 파일에 TC-ID 문자열 0건(Grep). V2·V5 는 이 batch 몫이 아니다.<br>착수 전 기준선: `corepack pnpm test test/acceptance integration_test/acceptance` → `Test Files 6 passed (6)` · `Tests 55 passed (55)`.<br>범위 확장(오케스트레이터 결정): batch 2 표의 `IT/support/store-holder.ts` 를 이번에 함께 만들었다. env 시험이 없어 눈으로 TS 문법만 확인했다. | skip: 기존 export 를 바꾸지 않았다(신규 테스트 지원 파일 4개). apps/web 심볼은 읽기만 했다 | apps/web 을 고칠 수 없어 구현 변이는 못 한다.<br>env 시험 변이: ux-registry.ts 의 `opening` 끝 문자 U+2026 을 점 세 개로 바꾸자 env 시험 2번이 `expected '### 5.5 UXDR-0002: …' to contain '\| 진행 중 표시 \| 여는 중... \|'` 로 FAIL 했다. 나머지 둘은 통과했다. 되돌린 뒤 3개 통과.<br>TC 파일이 아직 없어 스텁 위 FAIL 은 해당 없음. | 테스트: integration_test/acceptance/open-to-unlock/support-ux-registry.test.ts ← V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (결함 종류 대상이 아니라 상수와 brief.md 원문의 글자 일치를 보는 env 확인이다)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V4 대응 (UX Key 27개·화면 문구 여섯 칸·약관 네 칸은 서로 다른 결과)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 이 batch 몫 충족 · integration open-report-success.test.ts `it` 3개 FAIL(AssertionError).<br>007: 기대 `{ status: 'opened', sections }` / 스텁 `{ status: 'error', code: 'store_failed' }`. 009: 첫 `openReport` 기대 `opened` / 스텁 `error`. 010: 동시 `openReport` 기대 `opened` / 스텁 `error`.<br>V3 충족 · 래퍼는 batch 2~20 을 병렬 워커로 돌린 뒤 오케스트레이터가 한 번 돌림(`GATE_VERIFY_RESULT=green checks=5`). 병렬 워커가 동시에 `next build` 를 돌리면 `.next` 에서 부딪혀서 워커는 래퍼를 안 돌렸다 | skip: 신규 테스트 파일. apps/web export 변경 없음 | 구현 변이는 못 한다(apps/web 쓰기 금지).<br>단언 변이: 007·009·010 의 앞 단언을 스텁 값으로 맞추면 뒤의 `snap` null 단언이 막았다. 원복 뒤 같은 사유로 FAIL | 테스트: integration_test/acceptance/open-to-unlock/open-report-success.test.ts ← V2 — 케이스 3개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 3개 대조(계획 TC 제목 줄 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개<br>모킹: server-only·report-content-source·report-access·purchase-store(holder) 넷. 상한 3 초과지만 N2 가 정한 integration 환경이다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 이 batch 몫 충족 · integration open-report-failure.test.ts `it` 2개 FAIL(AssertionError).<br>012: 앞 단언(첫 결과 `store_failed`·500·본문 0건)은 스텁도 같아 통과하고 두 번째 `openReport` 기대 `opened` / 스텁 `error` 에서 막힌다. 017: `claimRefund` 기대 `claimed` / 스텁 `already_refunded`(4절 표가 예상한 `invalid_input` 보다 TC 전제 단언이 먼저 막는다).<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>단언 변이: 012 의 retried 단언을 스텁 값으로 맞추면 `found(afterFailure)` 가 막았다. 017 의 claim·코드 목록을 스텁 값으로 맞추면 마지막 `snap` null 단언이 막았다 | 테스트: integration_test/acceptance/open-to-unlock/open-report-failure.test.ts ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>모킹: batch 2 와 같은 넷(N2 환경)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 이 batch 몫 충족 · integration report-view.test.ts `it` 2개 FAIL(AssertionError).<br>003: 환불 처리 중 대조군 kind 기대 `pre_open` / 스텁 `unchanged`. 004: 열기 전 kind 기대 `pre_open` / 스텁 `unchanged`.<br>004 는 세 배열이 모두 비어도 서로 같으므로 픽스처 제목과도 견주는 단언을 더했다(계획보다 강함).<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>단언 변이: 003 의 대조군만 `unchanged` 로 바꾸자 003 전체가 통과했다. 스텁이 우연히 통과시키는 `unchanged` 셋 때문에 대조군이 유일한 red 원인이라는 증거다(N1 예상대로). 원복 뒤 FAIL | 테스트: integration_test/acceptance/open-to-unlock/report-view.test.ts ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>모킹: batch 2 와 같은 넷(N2 환경)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 이 batch 몫 충족 · integration report-pages.test.ts `it` 2개 FAIL(AssertionError).<br>001·002: `uxKey(01, report_area): expected '' to be 'ux.open_to_unlock.01.report_area'` 에서 V4 대조가 먼저 막는다.<br>V4 이 batch 몫 충족 · 대조 호출 위 `// V4 먼저 대조` 줄.<br>페이지 렌더 환경 확정 목록: server-only·report-content-source·report-access·purchase-store(holder)·`next/headers`·`next/navigation`(importOriginal 위에 훅 셋만)·`next/cache`·`next/og`·`@/lib/db`(`store()` 만 메모리 대역). `next/*` 는 루트에 패키지가 없어 `@/node_modules/next/<이름>.js` 실제 경로로 걸어야 선다. 서버 액션이 `lib/db` 의 `store()` 에 직접 쓰므로 `@/lib/store` 대신 `@/lib/db` 를 대체했다.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>V4 호출을 임시로 뺀 변이: 001 은 `expected 'unchanged' to be 'pre_open'`, 002 는 `screenOf` 의 `expected '01' to be '02'`. kind 검사까지 빼면 `report_area Key` 포함 단언이 막았다. 원복 뒤 같은 사유로 FAIL | 테스트: integration_test/acceptance/open-to-unlock/report-pages.test.ts ← V2, V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 이 batch 몫 충족 · integration report-pages.test.ts `it` 4개 모두 FAIL.<br>011: V4 대조 `''` 에서 막힌다. 041: 연 상태 대조군 `luck-subject-a 연 상태에서 안 보이는 본문 문장: expected [ …(7) ] to deeply equal []`. 단언 앞 측정 줄 `본문 노출 건수: 0 / 렌더 6`.<br>V4 이 batch 몫 충족(011 에서 keys·messages 대조).<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>011 의 V4·kind 단언을 임시로 뺀 변이: `luck-deep section_title 요소 수: expected +0 to be 3` 로 막혔고 TypeError 는 없었다. 원복 뒤 FAIL | 테스트: integration_test/acceptance/open-to-unlock/report-pages.test.ts ← V2, V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개. 011 은 상품 둘을 한 `it` 안에서 돈다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 이 batch 몫 충족 · integration guarded-routes.test.ts `it` 2개 FAIL.<br>016·040: 연 상태 대조군 `expected [ 'luck-deep: 본문 문장 7건이 안 보임', …(1) ] to deeply equal []`. 040 측정 줄 `새는 경로 수: 0 / 전체 16`. 페이지 2·opengraph 2·서버 액션 2·결제 복귀 1·route 1 을 두 상품으로 불러 던짐 없이 응답이 나온다.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>대조군 단언을 임시로 뺀 변이: 두 TC 가 스텁 위에서 PASS 했다. 「본문 0건」이 스텁에서 저절로 통과하므로 대조군이 red 를 만든다는 증거다. 원복 뒤 FAIL | 테스트: integration_test/acceptance/open-to-unlock/guarded-routes.test.ts ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 이 batch 몫 충족 · integration refund-run.test.ts `it` 5개 FAIL(AssertionError).<br>018: `expected 'error' to be 'rejected'`. 019: `expected 'error' to be 'refunded'`. 020: outcome `error` 는 스텁과 같아 통과한 뒤 `expected 'not_found' to be 'cancel_failed'`. 021: `expected 'error' to be 'refunded'`. 022: `expected 'error' to be 'rejected'`.<br>`refundWorld` 는 구매 하나 또는 배열을 받게 N3 시그니처보다 넓혔다.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일과 지원 모듈 1개 | 구현 변이는 못 한다.<br>임시 가짜 구현을 끼워 5개 통과를 먼저 확인한 뒤 변이: 기간 경계 `>` 를 `>=` 로 → 021 만 FAIL. 취소 실패 때 처리 중 표시를 안 풀게 → 020 만 FAIL. 가짜 구현은 지웠고 스텁 위 5개 FAIL 을 다시 확인 | 테스트: integration_test/acceptance/open-to-unlock/refund-run.test.ts ← V2 — 케이스 5개 / 경계값 3·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V2 이 batch 몫 충족 · integration refund-inquiry.test.ts `it` 5개 FAIL(AssertionError).<br>035: `expected 'error' to be 'refunded'`. 036: `오프셋이 없는 문의 시각은 던져야 한다: expected true to be false`. 037·038: `expected 'error' to be 'rejected'`. 043: outcome `error` 는 스텁과 같아 통과한 뒤 `결제 확인 전: expected 'not_found' to be 'not_confirmed'`.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>임시 가짜 구현 위 변이: 선점 때 열람 확인을 빼면 038 만 FAIL. 기간 기준을 문의 시각에서 시계로 바꾸면 035·036 FAIL. 가짜 구현은 지웠고 스텁 위 5개 FAIL 을 다시 확인 | 테스트: integration_test/acceptance/open-to-unlock/refund-inquiry.test.ts ← V2 — 케이스 5개 / 경계값 1·단위 변환 1·판정 순서 2·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V2 이 batch 몫 충족 · integration refund-output.test.ts `it` 1개 FAIL(AssertionError).<br>023: `expected '' to contain '거절: 열람함'`(스텁 `formatRefundOutcome` 이 `[]`).<br>JSON 줄은 A9 대로 사람이 읽는 줄의 `+09:00` 시각 문자열을 모두 담는지 본다.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>임시 가짜 구현 위 변이: 기간 거절 JSON 줄에서 문의 접수 시각을 빼자 FAIL. 가짜 구현은 지웠고 스텁 위 FAIL 을 다시 확인 | 테스트: integration_test/acceptance/open-to-unlock/refund-output.test.ts ← V2 — 케이스 1개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V2 이 batch 몫 충족 · integration backfill.test.ts `it` 1개 FAIL.<br>024: `첫 호출: expected { ok: true, value: { updated: +0 } } to deeply equal { ok: true, value: { updated: 2 } }`.<br>`support/store-rows.ts`(batch 14)를 import 해서 커밋은 batch 14 뒤에 했다.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>임시 참조 구현을 `vi.mock` 으로 걸자 끝까지 통과했다. 채우기 조건 `<` 를 `<=` 로 바꾸자 `{ updated: 3 }` 대 2 로 FAIL. 임시 코드는 지웠다 | 테스트: integration_test/acceptance/open-to-unlock/backfill.test.ts ← V2 — 케이스 1개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건(작성 중 `가르지` 를 `구별하지` 로 고침) |
| 12 | V2 이 batch 몫 충족 · integration unopened-rate.test.ts `it` 2개 FAIL.<br>025: `expected +0 to be 20`. 026: 경계 7개 중 분모 1이어야 할 4개가 스텁 0/0(`expected {…(7)} to deeply equal {…(7)}`).<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>임시 참조 구현 위 변이: 배포 경계 `>`→`>=` 는 026 FAIL. 열람 168시간 정각 `>`→`>=` 는 026 FAIL. 배포 전 행 포함은 025·026 FAIL. 임시 블록은 지웠다 | 테스트: integration_test/acceptance/open-to-unlock/unopened-rate.test.ts ← V2 — 케이스 2개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개. 모킹 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 13 | V2 이 batch 몫 충족 · integration unopened-rate.test.ts 3개 FAIL(031 추가)과 refund-after-open.test.ts 1개 FAIL.<br>031: `expected '1970-01-01T00:00:00.000Z' to be '2026-11-30T15:00:00.000Z'`. 033: 기대 `{ refundedAfterOpen: 1, claimedWithoutRefund: 2 }` / 스텁 0과 0.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>임시 참조 구현 위 변이: 배포 전 행 포함은 031 FAIL(분모 28). 033 에서 배포 앞뒤 구분을 없애면 FAIL. 임시 블록은 지웠다 | 테스트: integration_test/acceptance/open-to-unlock/unopened-rate.test.ts ← V2 — 케이스 1개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트: integration_test/acceptance/open-to-unlock/refund-after-open.test.ts ← V2 — 케이스 1개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개. 모킹 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 14 | V2(지원 모듈 몫) 충족 · integration support-store-rows.test.ts `env:` 2개 통과(exit 0).<br>옛 칸만 쓰는 행 10개가 `sqliteD1()` 에 들어가 `paid_at` 원문이 보존된다. `store.json` 은 JSON 으로 읽히고 `purchases` 키가 10개다.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 지원 파일 | 구현 변이는 해당 없음(지원 모듈).<br>env 시험 변이: h 행 결제 확인을 D+1ms 로 바꾸자 env 1번이 `paid_at` 불일치로 FAIL. 원복 뒤 2개 통과 | 테스트: integration_test/acceptance/open-to-unlock/support-store-rows.test.ts ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(시드가 저장소에 들어가는지 보는 env 확인)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화·자리 0건 |
| 15 | V2 이 batch 몫 충족 · integration store-conditional-update.test.ts (가) `it` 1개 FAIL.<br>042 (가): `시드가 던졌다: Error: table purchases has no column named opened_at: expected false to be true`(0005 이관 없음. SQL 오류 문구는 AssertionError 메시지 안에만 있다).<br>`runStoreScenario` 시그니처는 `(store, countWrites?)` 다(문서의 `(store, ids)` 와 다름. ids 는 `STORE_ROWS` 에서 얻는다).<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>임시 참조 구현(새 칸 셋을 더한 sqliteD1·참조 D1·파일 저장소) 위에서 3개 통과를 확인한 뒤 변이 다섯: `julianday` 를 문자열 비교로·`opened_at is null` 조건 제거·채우기에서 `settled = 1` 제거·claimRefund 쓰기 문장 추가·시각을 `+00:00` 꼴로 저장. 다섯 모두 FAIL. 임시 코드는 지웠다 | 테스트: integration_test/acceptance/open-to-unlock/store-conditional-update.test.ts ← V2 — 케이스 1개 / 경계값 1·단위 변환 1·판정 순서 1·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 16 | V2 이 batch 몫 충족 · 같은 파일 (나)(일치) `it` 2개 FAIL(파일 전체 3개 FAIL).<br>042 (나): `expected [ 'not_openable', 'not_openable' ] to deeply equal [ 'already_opened', 'opened' ]`. 042 일치: (가)와 같은 시드 단언에서 FAIL.<br>일치 시험에 두 구현이 똑같이 아무것도 못 해서 같아지는 거짓 통과를 막는 대조군(`fromD1.concurrentOpen.results` 에 `opened` 가 있다)을 더했다.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>참조 구현 확인은 batch 15 와 같다. 변이 둘(`opened_at is null` 제거·`settled = 1` 제거)에서 (일치)도 FAIL 했다 | 테스트: integration_test/acceptance/open-to-unlock/store-conditional-update.test.ts ← V2 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화·자리 0건 |
| 17 | V2 widget 이 batch 몫 충족 · report-area.test.tsx `it` 2개 FAIL(AssertionError).<br>005·006: `uxKey(01, report_area): expected '' to be 'ux.open_to_unlock.01.report_area'` 에서 V4 대조가 먼저 막는다. V4 를 끈 변이의 본문 사유: 005 `luck-deep 열기 전 toc: expected null not to be null`, 006 `luck-deep report_area: expected null not to be null`.<br>V4 이 batch 몫 충족 · `// V4 먼저 대조` 줄 2곳.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>임시 가짜 구현 위에서 두 TC 통과를 확인한 뒤 변이: toc 를 `ul` 로 → 005 FAIL. 안내 문구를 버튼 뒤로 → 006 FAIL. 임시 코드는 지웠다 | 테스트: test/acceptance/open-to-unlock/report-area.test.tsx ← V2, V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: report-area.test.tsx:62 '리포트 자리' 는 계획 TC 제목 원문이라 그대로 뒀다. 그 밖 0건 |
| 18 | V2 widget 이 batch 몫 충족 · open-flow.test.tsx `it` 2개 FAIL(AssertionError).<br>008·013: V4 대조 `''` 에서 막힌다. V4 를 끈 변이의 본문 사유: `open_button: expected null not to be null`.<br>jsdom 에서 server-only·원천 대체가 선다(임시 probe 로 원천 섹션 3개 확인. server-only 대체 줄만 빼면 수집 오류). probe 는 지웠다.<br>V4 이 batch 몫 충족 · 줄 2곳.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>임시 가짜 구현 위 변이: 초점 이동을 끄자 008 만 FAIL. 임시 코드는 지웠다 | 테스트: test/acceptance/open-to-unlock/open-flow.test.tsx ← V2, V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: open-flow.test.tsx:85 '리포트 자리' 는 계획 TC 제목 원문. 그 밖 0건 |
| 19 | V2 widget 이 batch 몫 충족 · open-states.test.tsx `it` 2개 FAIL(AssertionError).<br>014·015: V4 대조 `''` 에서 막힌다. 015 의 리듀서 단언은 스텁도 통과하므로 `open_button`·`open_progress` 요소 단언이 앞에서 막는다.<br>V4 이 batch 몫 충족 · 줄 2곳.<br>V3 충족 · batch 2 행과 같은 래퍼 1회 | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>임시 가짜 구현 위에서 두 TC 통과(가짜 타이머 구간이 `waitFor` 와 엉키지 않음). `aria-busy` 를 뺀 변이에서 015 만 FAIL. 임시 코드는 지웠다 | 테스트: test/acceptance/open-to-unlock/open-states.test.tsx ← V2, V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화·자리 0건 |
| 20 | V2 widget 이 batch 몫 충족 · terms-section.test.tsx `it` 1개 FAIL(AssertionError) — 027: V4 대조 `''` 에서 막힌다. 본문 사유는 `open_terms: expected null not to be null`.<br>최종 확인(오케스트레이터): (1) `corepack pnpm test test/acceptance integration_test/acceptance` → `Test Files 16 failed \| 8 passed (24)` · `Tests 39 failed \| 60 passed (99)`. JSON 리포트로 실패 39건이 모두 이름이 TC-ID 로 시작하고 사유가 모두 `AssertionError` 이며 파일 단위 수집 오류 0건임을 확인했다. 통과 60건은 모두 `env:` 다. (2) V1: 두 디렉터리의 TC-ID 고유값이 37개(통합 30·위젯 7)이고 `authors` 와 같다. device_manual ID 0건. (3) `.skip`·`.todo`·`.only`·`.fails` 0건. (4) V4: `uxkey:\|UXDR-0002` 검색에서 TC 파일 다섯(report-pages·report-area·open-flow·open-states·terms-section)마다 `// V4 먼저 대조` 줄이 잡힌다. (5) V5: batch 20 커밋 뒤 `git diff --name-only origin/epic/open-to-unlock` 은 두 acceptance 디렉터리의 파일 27개와 이 구현 문서 한 줄뿐이고 `git status --short` 는 비었다.<br>리뷰 반영: TC-014 의 가짜 타이머를 첫 누름 전에 켜고 `waitFor` 를 가짜 시계를 10ms 씩 최대 100번 흘리며 찾는 지역 도우미로 바꿨다. 실패 때 `setTimeout` 으로 3초 뒤 재시도하는 임시 가짜 구현에서는 `online` fetch 호출 단언으로 FAIL 하고 재시도 없는 임시 가짜 구현에서는 PASS 했다(임시 코드는 지웠다). `open-flow`·`open-states`·`refund-run` 머리에 `report-access`·`purchase-store` 모듈 대체를 더했다. 반영 뒤 전체 인수 실행은 다시 39건 AssertionError 실패·60건 통과다.<br>V3 충족 · 래퍼 `GATE_VERIFY_RESULT=green checks=5`. 실행 파일 목록은 `corepack pnpm test --exclude '**/acceptance/**' --reporter=json` 으로 보고 744건 통과·`acceptance` 가 든 파일 이름 0개다(판정 요약 5번 미결 사안 해소) | skip: 신규 테스트 파일 | 구현 변이는 못 한다.<br>임시 가짜 구현 위에서 통과만 확인했다. 임시 코드는 지웠다 | 테스트: test/acceptance/open-to-unlock/terms-section.test.tsx ← V2, V4 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

착수 지점: 5bd9103

### N1. 스텁이 지금 무엇을 돌려주는지와 우연히 통과하는 단언

TASK-0a 스텁을 읽은 결과다. 구현 task 가 채우면 이 표는 낡는다.

| 대상 | 스텁 동작 | 스텁도 같은 값이라 통과하는 단언(대조군 뒤에 둔다) |
|---|---|---|
| `getPurchaseStore()`·`createMemoryPurchaseStore`·`createD1PurchaseStore`·`createFilePurchaseStore` | `findBySubject`·`findById` 는 null 이다. `markOpened` 는 `not_openable`/`not_confirmed` 이고 `claimRefund` 는 `already_refunded` 이며 `backfillOpenedAt` 은 `{ updated: 0 }` 이고 `listPurchaseTimes` 는 `[]` 다. 메모리 저장소의 `snapshot` 은 null 이고 `failNext` 는 아무것도 안 한다 | 「기록이 안 바뀌었다」(`snapshot` 전후 null 끼리 같음)와 `cancel` 0회 |
| `getReportView` | 늘 `{ kind: 'unchanged' }` | TC-003 의 `unchanged` 셋 |
| `openReport`·`httpStatusOf`·`POST` | 늘 `store_failed`·500·`{ status: 'error', code: 'store_failed' }` | TC-012 첫 결과와 본문 0건 단언 |
| `loadReportOutline`·`loadReportSectionTitles`·`loadReportSections` | `{ title: '', toc: [] }`·`[]`·`[]`. 호출 수 감시는 0회 | 「`loadReportSections` 호출 0회」 |
| `decideRefund`·`runRefund`·`parseInquiryAt`·`formatRefundOutcome`·`exitCodeOf` | 늘 열람함 거절·늘 `error`/`not_found`·`Date(0)`·`[]`·1 | TC-020·043 의 `outcome: 'error'` 와 `exitCodeOf` 1 |
| `formatKst`·`parseIsoWithOffset` | `''`·`Date(0)` | 없음 |
| `computeUnopenedRate`·`countRefundedAfterOpen`·`format*` | 0/null 결과·`[]`. `MIN_DENOMINATOR`·`UNOPENED_WINDOW_MS`·`REFUND_WINDOW_MS` 는 실제 값 | 상수 단언 |
| `uxKey`·`screenOf`·`OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO` | `''`·늘 `'01'`·모든 칸 `''` | `screenOf('luck-deep')` 가 `'01'` |
| `OpenStepReport`·`OpenedReport`·`ReportArea`·`OpenStepTermsSection` | 빈 컨테이너 하나(`data-ux-key` 값이 `''`)·빈 `section` | `report_area` 만 있는 렌더 |
| `openStepReducer` | 받은 상태를 그대로 돌려줌 | TC-015 의 `loading` 에 `press` 를 줘도 `loading` |
| `OPEN_STEP_GUARDED_ROUTES` | 실제 목록 8건 | TC-016 의 종류별 개수 단언 |
| 기존 페이지·opengraph·서버 액션·결제 복귀 | 기존 렌더 그대로(원천 모듈을 부르지 않음) | 열기 전 구매에서 본문이 없다는 단언 |

### N2. 시험 파일 머리 본보기

node 파일(`IT/` 직속)은 `IT/env.test.ts` 머리를 본뜬다.

```ts
// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
// … 필요한 import (apps/web 은 "@/…" 별칭)

process.env.TZ = "UTC"; // 시각을 만들기 전에 둔다. 지원 모듈은 import 시점에 시간대에 기대지 않는다
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source-mock")).reportContentSourceModule);
// 서버 모듈이 report-access·purchase-store 를 부르는 시험은 아래도 둔다
vi.mock("@/server/open-step/report-access", async () => {
  const { allowAllAccess, reportAccessModule } = await import("./support/stubs");
  return reportAccessModule(allowAllAccess);
});
vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-holder")).holderPurchaseStoreModule);
```

- 위 대체는 파일이 필요한 만큼만 둔다. 환불·지표 파일은 TZ 줄만 있으면 된다. TC-020 이 든 `refund-run.test.ts` 는 server-only·원천 둘을 더한다.
- 구현이 `purchase-store`·`report-access` 모듈에 함수 말고 런타임 export 를 더하면 factory 에서 `importOriginal` 로 펼쳐 함께 돌려준다(`stubs.ts` 머리 주석).
- jsdom 파일(`WT/` 직속)은 `WT/env.test.tsx` 머리를 본뜬다. `// @vitest-environment jsdom` 과 `/** @jsxRuntime classic */` 과 `/** @jsx React.createElement */` 세 줄 뒤에 `import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"` 와 `import { React, … } from "./support/widget-shared"` 를 둔다. `afterEach(cleanup)` 과 `afterEach(() => vi.unstubAllGlobals())` 는 직접 둔다. 루트에 `globals` 가 없다.
- 위젯 파일이 `openReport` 를 쓰면 위 server-only·원천 대체 두 줄을 같이 둔다(상대 경로는 `../../../integration_test/acceptance/open-to-unlock/support/…`).

### N3. 새 지원 모듈 설계

모두 `IT/support/` 에 두고 apps/web 의 타입은 `import type` 으로만 가져온다. 예외는 `ux-registry.ts` 가 대조하려고 `uxKey`·`UX_KEY_ATTR`·메시지 상수를 런타임 import 하는 것이다(스텁 모듈이 이미 있어 import 오류는 없다). 페이지·서버 액션·opengraph 는 정적 import 하지 않는다. 수집 오류를 막으려고 `page-env.ts` 의 `renderPage` 와 `guarded-invoker.ts` 가 `settle` 안에서 동적 import 한다.

| 파일 | export | 동작 |
|---|---|---|
| `assert-helpers.ts` | `settle(fn)` | 던짐을 `{ ok: false, error }` 로 반환을 `{ ok: true, value }` 로 감싼다. 비교는 `expect(r.ok, 사유).toBe(true)` 로 한다 |
| | `describeError(error)` | `이름: 메시지` 와 Next 제어 흐름 `digest` 를 문자열로 낸다(`NEXT_REDIRECT`·`NEXT_NOT_FOUND`) |
| | `found(value, what)` | null·undefined 면 `expect(value, what).not.toBeNull()` 로 assertion 실패를 낸다. 아니면 값을 돌려준다 |
| | `peek(store, id)` | 단언 없이 `snapshot` 을 복제해 돌려준다(없으면 null). 「실행 전 snapshot」에 쓴다 |
| | `snap(store, id)` | `found(store.snapshot(id), '구매 기록 ' + id)` |
| | `jsonLine(lines)` | 줄이 있는지 단언한 뒤 마지막 줄을 `JSON.parse` 한다. 파싱 실패도 assertion 실패다 |
| `ux-registry.ts` | `UX_KEY_REGISTRY` | 화면 01·02 의 열한 요소와 화면 03 의 다섯 요소를 `uxkey:ux.open_to_unlock.<NN>.<element>` 문자열로 둔 상수다. 요소 이름이 규칙적이라 배열에서 만들어도 된다 |
| | `UXDR_0002` | `tocHeading`('목차')·`notice`·`openButton`·`opening`('여는 중…' 끝이 U+2026)·`errorServer`·`errorOffline`·약관 제목·문장 1·2·3. 글자는 brief 5.1 과 5.5 에서 복사한다 |
| | `registryKey(screen, element)` | `uxkey:` 를 뗀 값. 시험이 요소를 찾을 때 쓴다 |
| | `expectUxKeysMatchRegistry()` | `uxKey(screen, element)` 22개와 `UX_KEY_ATTR === 'data-ux-key'` 를 상수와 견준다 |
| | `expectMessagesMatchUxdr()`<br>`expectTermsMessagesMatchUxdr()` | `OPEN_STEP_MESSAGES_KO` 여섯 칸과 `OPEN_STEP_TERMS_MESSAGES_KO` 네 칸을 상수와 견준다. 후자는 `getOpenStepTermsMessages('ko')` 와 `('xx')` 도 본다 |
| `store-holder.ts` | `useStore(store)`<br>`holderPurchaseStoreModule` | `vi.mock` factory 가 돌려줄 `{ getPurchaseStore }` 다. 시험의 `beforeEach` 에서 `useStore(새 메모리 저장소)` 로 갈아 끼운다. 비었으면 빈 메모리 저장소를 낸다 |
| `page-env.ts` | `nextHeadersModule`<br>`nextCacheModule`<br>`nextOgModule`<br>`readingStoreModule` | 시작 대체 값이다. `readingStoreModule` 은 `getReading`·`getMatch` 외에 `saveReading`·`saveMatch`·`deleteReading` 도 무동작으로 낸다. `importOriginal` 을 쓰지 않아 실제 `lib/db` 를 안 끌어온다 |
| | `renderToHtmlStream(element)` | `ReactDOMServer.renderToReadableStream` 으로 `allReady` 까지 읽어 HTML 문자열을 낸다(계획 N절 5). `web-modules.ts` 의 `ReactDOMServer` 를 쓴다 |
| | `renderPage(modulePath, product, subjectId)` | 절대 경로로 동적 import 해 `default({ params: Promise.resolve({ locale: 'ko', id: subjectId }) })` 를 await 하고 HTML 로 렌더한다 |
| | `watchLoadReportSections()` | `import * as reportContent` 의 `loadReportSections` 를 `vi.spyOn` 으로 감싸 `{ calls(), restore() }` 를 낸다. `afterEach` 에서 `vi.restoreAllMocks()` 를 부른다 |
| | `missingBody(html, report)` | `buildForbiddenSentences([report])` 의 문장 가운데 HTML 원문에도 `htmlToText` 결과에도 없는 것의 목록이다. 대조군의 「본문이 모두 보인다」에 쓴다 |
| `guarded-invoker.ts` | `invokeGuarded(route, product, subjectId)` | `kind` 별 호출 규칙은 TC-016 전제 그대로다. 반환은 `{ invoked, text, status }` 다. `invoked` 는 동적 import 성공과 export 가 함수임을 뜻한다. 호출이 던진 것은 `describeError` 문자열을 `text` 에 담는다(던졌다는 이유로 새는 경로로 세지 않는다) |
| | `sweepGuarded(products)` | 목록 전체를 상품별로 불러 `{ name, module, leaked, loadCalls, invoked }` 행을 모은다. `leaked` 는 `leakedFragments(text)` 다 |
| `refund-harness.ts` | `refundWorld(purchase, opts?)` | 메모리 저장소와 `countingCanceller` 와 `run(inquiryAt, now)` 를 묶어 `{ store, calls, run }` 을 낸다. `opts.cancelResult` 로 취소 실패를 주입한다 |
| `store-rows.ts` | `STORE_ROWS`<br>`seedD1Rows(d1, opts?)`<br>`seedFileRows(dir)` | TC-024 의 여섯 구매(a·b·c·d·e·h)와 열기 전 구매 넷(p1~p4)과 (f)·(g)다. D1 은 `insertPurchaseRow` 로 넣고 파일은 `<dir>/store.json` 에 `{ readings: {}, matches: {}, purchases: { "상품:대상": {…} } }` 로 쓴다 |
| `store-scenario.ts` | `runStoreScenario(store, ids)` | 동작 (1)~(5)를 순서대로 돌려 관측을 순수 데이터로 모은다. 단계마다 `settle` 로 감싸 던짐은 `thrown` 배열에 담는다. 날짜는 ISO 문자열로 바꾼다 |
| `WT/support/widget-shared.ts` | 재내보냄 | `./shared`·`assert-helpers`·`ux-registry` |

### N4. 단언 순서와 도우미 쓰는 법

1. 순서는 (1) V4 대조(UX Key·문구를 쓰는 TC 만) → (2) 대조군(있는 TC 만) → (3) 행동의 반환값·상태 → (4) 호출 수(`cancel`·`fetch`·`markOpened`·`loadReportSections`) → (5) 기록(`snap`)이다. 기록 확인을 뒤에 두는 까닭은 스텁의 `snapshot` 이 null 이라 앞에 두면 모든 TC 가 「기록 없음」 하나로 보이기 때문이다.
2. 던질 수 있는 호출은 `settle` 로 감싸 `ok` 부터 단언한다(`parseInquiryAt`·`decideRefund`·`runRefund`·페이지 렌더·서버 액션·route). 던져야 하는 TC(036·043)는 `settle` 결과가 `ok: false` 이고 `error` 가 `RefundInputError` 이며 `code` 가 기대값인지 본다.
3. DOM 은 `found(container.querySelector('[data-ux-key="' + registryKey('01', 'open_button') + '"]'), 'open_button')` 꼴로 찾는다. 요소가 없으면 assertion 실패다. `fireEvent` 에 null 을 넘기지 않는다.
4. 「실행 전 snapshot」은 `peek` 으로 복제해 두고(전후 비교는 `toEqual`) 단언은 뒤에서 한다.
5. 측정 줄은 `console.info` 로 단언 앞에서 낸다(TC-040 의 `새는 경로 수: <n> / 전체 <m>` 과 TC-041 의 `본문 노출 건수: <n> / 렌더 <m>`).
6. 시계는 `{ now: () => 시각 }` 객체다. TC-009 는 변수 하나를 옮기고 TC-010 은 부를 때마다 1밀리초 늘리는 시계다. 메모리 저장소 위에 끼우는 감싸기(TC-038)는 객체 전개로 `claimRefund` 만 바꾼다. 저장소가 `this` 를 쓰면 `Proxy` 로 위임한다.

### N5. 페이지 렌더 환경 발견 절차 (batch 5)

1. `report-pages.test.ts` 에 시작 대체(`next/headers`·`next/cache`·`next/og`·`@/lib/store`)를 `vi.mock` 으로 두고 `renderPage` 를 `settle` 로 부르는 임시 단언을 쓴다.
2. 실패 사유를 읽는다. 요청 범위 오류면 `next/headers` 쪽을 본다. `Failed to resolve import` 나 클라우드 컨텍스트 오류면 `@/lib/db`·`@opennextjs/cloudflare`·`@/lib/ownership` 대체를 더한다. 기존 페이지가 `notFound()` 를 부르면 `@/lib/store` 대체의 반환이 모자란 것이다.
3. 페이지가 스텁 위에서 던지지 않고 HTML 을 내는 상태가 되면(기존 잠금 렌더) TC-001·002 본문을 쓴다. 이 상태의 HTML 에는 `report_area` Key 가 없다. 그 부재가 곧 스텁 위 assertion 실패다.
4. 확정한 `vi.mock` 목록은 `report-pages.test.ts` 머리 주석에 이유와 함께 한 줄씩 적고 6절 batch 5 칸에도 옮긴다. `guarded-routes.test.ts` 와 batch 7 이 같은 목록을 복사해 쓴다.
5. `renderToReadableStream` 도 던지거나 비면 테스트 계획 N절 5 대로 스트리밍 렌더만 쓴다. `renderToString` 으로 되돌리지 않는다.

### N6. TC-open-to-unlock-042 시드와 동작

- 행(설계 사본의 TC 본문 그대로): 배포 시각 D = C + 30일이다. (a) luck-deep 결제 확인 C·`amount` 100. (b) match-deep 결제 확인 D − 1시간·`amount` 9900. (c) 결제 확인 전(`settled` 0). (d) 결제 확인 C·`openedAt` C + 1시간. (e) 결제 확인 D + 1분. (h) 결제 확인 정확히 D. p1~p4 는 luck-deep 결제 확인 D + 1일이다. (가) 에만 (f) 상품 칸이 `luck-deep`·`match-deep` 밖인 행이 더 있고 (6) 용으로 따로 된 DB 에 (g) `paid_at` = `2026-12-02T09:30:00+09:00` 인 행 하나가 든다. 결제 아이디(`payment_id`)와 (`product_id`, `target_id`) 짝은 행마다 달라야 한다(유일 제약).
- 동작 기준 시각 T 는 D + 2일이다. (1) p1 에 `Promise.all` 로 `markOpened` 둘. (2) p2 `claimRefund` 뒤 `markOpened` 뒤 `claimRefund`. (3) p3 `markOpened` 뒤 `claimRefund`. (4) `backfillOpenedAt(D)` 두 번. (5) p2 `completeRefund` 와 p4 `claimRefund` → `releaseRefundClaim` → `markOpened`.
- (가): 감싼 D1(`createRecordingD1().db`)로 `createD1PurchaseStore` 를 만든다. 시드는 `raw` 로 넣어 `writes` 에 섞이지 않게 한다. 추가 관측은 `markOpened`·`claimRefund`·`backfillOpenedAt` 호출마다 `writes` 가 정확히 1 늘어나는 것이다. 새로 쓴 시각 문자열은 `select opened_at, refund_claimed_at, refunded_at, refund_inquiry_at from purchases` 로 읽어 `new Date(value).toISOString() === value` 인지 본다. (f)·(g)와 단계 (6)은 (가) 만 본다. (6)은 따로 만든 `createRecordingD1()` 에 (g) 하나만 넣고 `backfillOpenedAt(D')`(D' = `2026-12-02T01:00:00Z`)가 `{ updated: 1 }` 이고 `opened_at` 이 D' 의 `toISOString()` 인지 본다.
- (나): `createTempFileStore()` 의 `dir` 에 `seedFileRows(dir)` 로 시드하고 같은 동작과 관측을 돌린다. 행 키는 `상품:대상` 이고 값은 기존 `Purchase` 모양(`id`·`productId`·`targetId`·`transactionId`·`paidAt`·`settled`·`amount`·`paymentId`·`refundedAt`·`consentedAt`)에 `openedAt`·`refundClaimedAt`·`refundInquiryAt` 을 더한 것이다. `dispose()` 는 `afterEach` 에서 부른다.
- (일치): 같은 시나리오 데이터를 두 구현에서 모아 `toEqual` 로 견준다. (f)·(g)·원문 문자열 확인은 뺀다.
- 세 `it` 모두 스텁에서 FAIL 해야 한다. 시드 단계는 `settle` 로 감싸 `ok` 를 단언한다. 시나리오가 모은 `thrown` 이 비어 있는지 단언한 뒤 관측을 견준다.

### N7. V2 읽는 법과 PR 표

- 기본 reporter 출력의 `FAIL <파일> > <TC-ID …>` 줄과 바로 아래 `AssertionError`·`expected …` 줄이 TC 별 실패 사유다. `console.info` 로 낸 측정 줄은 `stdout` 블록에 나온다. 이 줄들을 6절 batch 6·7 칸에 옮긴다.
- PR 본문 표는 TC 와 파일과 실패 사유(스텁 값과 기대값) 세 칸이다. 37행이며 042 는 세 `it` 를 한 행에 묶는다.
- 예상 요약(batch 20)은 `Test Files 16 failed | 8 passed (24)` 와 `Tests 39 failed | 60 passed (99)` 다. 통과 60은 TASK-0d 의 55와 이 task 의 `env:` 5(레지스트리 3·시드 2)다.
