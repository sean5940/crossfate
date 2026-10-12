<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-0d
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-0d.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 테스트가 함께 쓸 실행 환경 확인과 픽스처·지원 모듈을 QA 경로 안에 둔다

## 판정 요약

- 만드는 것: `integration_test/acceptance/open-to-unlock/` 와 `test/acceptance/open-to-unlock/` 아래에 새 파일 17개를 둔다. 지원 모듈이 11개다. 픽스처 리포트·본문 문장 금지 목록·기준 시각 C·구매 시드·결제 취소와 접근 스텁·`sqliteD1()` 감싸기·임시 저장소·`fetch` 바꿔 끼우기·apps/web 의 React 가져오기·jsdom 쪽 재내보냄이다. `env:` 접두 시험 파일은 6개다. 시험 29개 안팎이 V1~V2 를 확인한다. 기존 파일은 한 줄도 고치지 않는다. batch 는 8개다.
- 지금 판정할 것:
  1. V4 의 비교 기준을 `main` 이 아니라 이 브랜치를 자른 `origin/epic/open-to-unlock` 으로 읽는다(원문: `tasks/TASK-0d.md` 4절 V4). main 대비 diff 에는 이미 머지된 TASK-0a 등 에픽 변경이 섞여 이 task 의 변경만 볼 수 없다. 이 task 구현 문서 경로 `.planning/epics/open-to-unlock/impl/TASK-0d.md` 한 줄은 QA 규칙상 이 task 소유라 허용으로 친다. 새 파일은 커밋 전에는 `git diff --name-only <ref>` 에 안 잡히므로 마지막 batch 커밋 뒤에 돌린다.
  2. V1 (b) 의 `vi.mock('server-only', () => ({}))` 문구가 루트 시험 파일에서는 안 먹을 가능성이 높다(원문: `tasks/TASK-0d.md` 4절 V1 (b)와 `context/TASK-0b.md` 2절 실행 환경의 `server-only` 줄). 루트 `node_modules` 에는 `server-only` 가 없고 apps/web 에만 있다. vitest 는 못 푼 이름의 대체를 그 이름 그대로 등록하고 대상 모듈은 푼 절대 경로로 찾아 키가 어긋난다(근거는 5절). batch 1 이 문구 그대로 먼저 시험한다. 실패하면 `vi.mock('@/node_modules/server-only/index.js', () => ({}))` 로 바꾼다. V 의 뜻은 그대로이고 첫 인자만 다르다. 바뀐 형은 지원 모듈 머리 주석과 6절이 TASK-0b 에 알린다. 두 형이 모두 실패하면 이 task 는 blocked 다. 루트 의존성이나 vitest 설정이 필요해 QA 쓰기 범위 밖이기 때문이다.
  3. 목록에 없던 지원 모듈 `web-modules.ts` 를 더한다(원문: `tasks/TASK-0d.md` 2절 영향 모듈 목록). 루트에서 `react`·`react-dom` 을 풀 수 없어 `.tsx` 시험이 JSX 를 쓰지 못하고 `react-dom/server` 로 페이지 HTML 도 못 만든다. 이 모듈이 apps/web 의 사본을 `createRequire` 로 빌려 `React` 와 `renderToHtml` 을 낸다. 루트 `package.json` 에 의존성을 더하거나 `vitest.config.ts` 에 별칭을 두는 쪽이 더 단순하다. 둘 다 QA 쓰기 범위 밖이라 택하지 않았다.
  4. V1 (e) 에 숫자 자리표시 `?1`·`?2` 확인을 더하고 새 칸 대신 기존 칸 `refunded_at` 으로 확인한다. `migrations` 는 0004 까지라 `opened_at` 이 아직 없다. ADR-0001 의 SQL 은 `?NNN` 꼴이다. `node:sqlite` 가 이 꼴에 위치 인자를 묶는지는 TASK-0a 가 미확인으로 남겼다. 안 되면 TC-open-to-unlock-042 가 통째로 막혀 이 task 가 먼저 알려야 한다. 안 될 때는 batch 6 의 감싼 D1 이 `?NNN` 을 `?` 로 펼치는 어댑터를 넣는다.
  5. V2 시험은 `env.test.ts` 한 파일에 몰지 않고 `support-*.test.ts` 로 나눈다(`tasks/TASK-0d.md` 2절은 env 시험 두 파일만 적었다). 한 파일이 다루는 축이 셋을 넘으면 나눈다는 `test-conventions.md` 기준을 따랐다. 금지 목록 검색에는 JSON 이스케이프 꼴을 더하고 픽스처 문장 일부에 `"`·`&`·`'` 를 넣는다. 이스케이프로 문자열이 달라져 놓치는 경우를 이 지원 모듈이 막는지 보려는 것이다. 시계 도우미는 task 목록에 없어 만들지 않는다.
- 남은 위험:
  - 환경 사실 세 가지는 vitest·vite 소스를 읽어 세운 추정이다. 루트에서 `react`·`server-only` 를 풀지 못한다는 것과 classic JSX 변환과 `vi.mock` 키 어긋남이다. 무인 워커는 임의 코드 실행이 막혀 계획 단계에서 vitest 를 돌려 보지 못했다. 첫 실행은 batch 1(node)과 batch 8(jsdom)이다.
  - 루트 `test/`·`integration_test/` 는 어떤 `tsconfig` 에도 들어 있지 않다. 게이트의 `typecheck`·`lint` 가 이 task 의 코드를 보지 않아 타입 오류는 실행에서 걸릴 때만 드러난다. 고치려면 `tsconfig` 변경이 필요해 QA 쓰기 범위 밖이다.
  - `jsdom` 30.1.2 와 `vitest` 3.2.7 조합은 TASK-0a 의 의존성 커밋이 정한 판이고 batch 8 이 처음 돌린다. 이 조합이 안 서면 의존성을 바꿔야 해서 blocked 다.
  - `verify_gate_mapping.py open-to-unlock TASK-0d` 가 `GATE_MAPPING=skipped`(`skipped_format=1`)로 끝났다. task 의 V 줄 꼴(`V1 [integration·widget]:`)을 스크립트가 읽지 못해서다. 판정을 안 한 것이라 통과로 세지 않고 4절을 손으로 확인했다. 사유는 5절 마지막 줄에 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 로컬 파일 저장소(`createFilePurchaseStore`)에 시험 행을 넣는 수단이 정해지지 않았다 | TASK-1 (파일 저장소 구현 task) | 데이터 파일 형식이 구현 파일 `lib/db/file.ts` 안에 있어 QA 가 못 읽는다. `PurchaseStore` 포트에도 행을 만드는 메서드가 없다. TASK-1 이 시드 수단(공개 메서드 또는 `dir` 안 파일 형식 문서화)을 정하면 TASK-0b 가 TC-open-to-unlock-042 (나)를 쓴다. 필요하면 후속 batch 로 `temp-store.ts` 에 시드 도우미를 더한다 |

## 1. 가정·전제

- A1: 쓰는 곳은 `test/acceptance/**`·`integration_test/acceptance/**`·이 구현 문서 하나뿐이다. `apps/web/**`·`packages/**`·`vitest.config.ts`·`package.json`·`tsconfig*`·`.github/**` 는 고치지 않는다. 루트 `test/` 와 `integration_test/` 는 2026-10-12 현재 없고 이 task 가 만든다.
- A2: 읽은 코드는 허용 범위 안이다. TASK-0a 스텁 7개(`purchase-store.ts`·`report-content-source.ts`·`report-content.ts`·`report-access.ts`·`payment-canceller.ts`·`memory-purchase-store.ts`·`file-purchase-store.ts`)와 시험 대역 `sqliteD1.ts`와 `migrations/0001~0004` 와 루트·apps/web `package.json` 과 루트 `tsconfig.json` 이다. 구현 코드는 열지 않았다. 설정 파일 `vitest.config.ts`·`tsconfig.base.json`·`apps/web/tsconfig.json`·`.gitignore` 와 `node_modules` 안의 vite·vitest 소스(모듈 풀이 규칙 확인용)도 읽었다. `sqliteD1` 사용처는 qmd 스니펫으로만 봤다.
- A3: 환경 사실이다. 코드를 돌리지 못한 채 읽어서 세웠고 batch 1·8 이 확인한다.
  - 루트 `node_modules` 에는 `jsdom`·`@testing-library/*`·`vitest`·`playwright`·`sharp`·`typescript` 만 있다. `react`·`react-dom`·`server-only`·`next` 는 `apps/web/node_modules` 에만 있다. 루트 시험 파일이 이것들을 이름으로 import 하면 풀리지 않는다.
  - `@testing-library/react` 와 apps/web 은 같은 `react@19.2.8` 한 벌을 쓴다(`node_modules/.pnpm` 에 react 판이 하나뿐이다). 그래서 apps/web 에서 빌린 `React` 로 만든 요소를 RTL 이 그려도 인스턴스가 갈리지 않는다.
  - vite 는 `.tsx` 마다 가장 가까운 `tsconfig` 의 `jsx` 를 esbuild 에 넘긴다(`vite/dist/node/chunks/config.js` 6061~6110줄). `apps/web/tsconfig.json` 은 `react-jsx` 라 apps/web 컴포넌트는 automatic 으로 변환된다. 루트 시험 파일에서 가장 가까운 `tsconfig` 는 `jsx` 가 없는 루트 `tsconfig.json` 이라 classic(`React.createElement`)이다. 그래서 시험 파일 머리에 `/** @jsxRuntime classic */` 과 `/** @jsx React.createElement */` 를 두어 설정에 기대지 않게 한다. `React` 는 `web-modules.ts` 에서 가져온다.
  - RTL 은 전역 `afterEach` 가 있어야 자동 cleanup 을 건다. 루트에 vitest 설정이 없어 `globals` 가 꺼져 있다. 시험 파일이 `afterEach(cleanup)` 을 직접 둔다.
  - 인수 경로 선택은 경로 이름으로 한다(`acceptance` 디렉터리). 루트 `vitest run` 의 `include` 는 `**/*.{test,spec}.?(c|m)[jt]s?(x)` 라서 지원 모듈은 파일 이름에 `.test.` 를 넣지 않아야 시험으로 돌지 않는다.
- A4: 시험은 TASK-0a 스텁의 동작을 단언하지 않는다. 구현 task 가 스텁을 채워도 이 시험이 깨지면 안 된다. 스텁이든 구현이든 같은 것만 단언한다. export 존재와 타입 모양과 이 task 가 만든 지원 모듈의 동작이다.
- A5: 지원 모듈은 apps/web 에서 `import type` 만 가져온다(런타임 import 없음). 예외는 `sqlite.ts`(시험 대역 `sqliteD1`)와 `temp-store.ts`(`createFilePurchaseStore`)다. 그래서 `server-only` 대체가 걸리기 전에 지원 모듈이 `server-only` 모듈을 끌어오지 않는다.
- A6: 지원 모듈은 import 시점에 로컬 시간대에 기대는 코드를 쓰지 않는다. 시각은 오프셋이 붙은 ISO 문자열이나 밀리초 연산만 쓴다. TASK-0b 시험 파일이 `process.env.TZ = 'UTC'` 를 import 보다 늦게 실행하기 때문이다.
- A7: 실제 모듈은 `integration_test/.../support/` 한 곳에 둔다. `test/.../support/shared.ts` 가 위젯 시험용으로 다시 내보낸다. 같은 코드를 두 벌 두지 않는다.
- A8: 이 task 는 UI task 도 결함 수정 task 도 아니어서 컨테이너 대안 표와 근본 원인 표를 두지 않는다. Gate 1(모호성)은 영향 모듈이 파일 단위로 정해져 있고 V1~V4 가 명령과 단언으로 적혀 있어 통과다.
- A9: 명령은 둘이다. 게이트 전체는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock`(마지막 줄 `GATE_VERIFY_RESULT=green|red`)이다. 인수 경로는 `corepack pnpm test test/acceptance integration_test/acceptance` 를 감싸지 않은 맨 명령으로 부른다. 지금은 파일이 없어 "No test files found" 로 exit 1 이 정상이다. 테스트 러너를 직접 부르지 않고 파이프·리다이렉트·서브셸도 쓰지 않는다.

## 2. 영향 파일

새 파일 17개다. 부모 디렉터리 `test/` 와 `integration_test/` 는 없고 이 task 가 만든다(루트 `ls` 로 없음을 확인했다). 읽기 전용 파일은 모두 `Read` 로 실재와 시그니처를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/open-to-unlock/support/fixtures.ts` | 신규 | `ReportContent` 픽스처. luck-deep 3섹션·match-deep 4섹션·상품마다 subjectId 셋 | read |
| `integration_test/acceptance/open-to-unlock/support/report-source-mock.ts` | 신규 | `report-content-source` 모듈을 대신할 값과 `vi.mock` 사용법 | read |
| `integration_test/acceptance/open-to-unlock/support/forbidden.ts` | 신규 | 본문 문장 금지 목록 만들기와 양쪽(원문·HTML 텍스트) 검색 | read |
| `integration_test/acceptance/open-to-unlock/support/times.ts` | 신규 | 기준 시각 C 와 시간 더하기 | read |
| `integration_test/acceptance/open-to-unlock/support/purchase-rows.ts` | 신규 | `PurchaseRecord` 시드와 `PurchaseTimes` 행(배포 시각 D 앞뒤 포함) | read |
| `integration_test/acceptance/open-to-unlock/support/stubs.ts` | 신규 | 호출을 세는 `PaymentCanceller`·언제나 허용하거나 거부하는 `ReportAccess` | read |
| `integration_test/acceptance/open-to-unlock/support/sqlite.ts` | 신규 | `sqliteD1()` 감싸기(쓰기 문장 기록)와 `purchases` 행 직접 넣기·읽기 | read, qmd |
| `integration_test/acceptance/open-to-unlock/support/temp-store.ts` | 신규 | 임시 디렉터리 파일 저장소 만들기와 지우기 | read |
| `integration_test/acceptance/open-to-unlock/support/web-modules.ts` | 신규 | apps/web 의 `react`·`react-dom/server` 를 루트 시험에서 쓰게 함 | read |
| `integration_test/acceptance/open-to-unlock/support/fetch-swap.ts` | 신규 | 전역 `fetch` 바꿔 끼우기(reject·풀기 전까지 대기·`openReport` 응답·외부 호스트 차단) | read |
| `test/acceptance/open-to-unlock/support/shared.ts` | 신규 | 위젯 시험이 한 경로로 가져오게 위 모듈을 다시 내보냄 | read |
| `integration_test/acceptance/open-to-unlock/env.test.ts` | 신규 | node 환경 확인: TZ·`server-only`·원천 대체·SQLite 방언 | read |
| `integration_test/acceptance/open-to-unlock/support-report.test.ts` | 신규 | 픽스처·금지 목록 확인(V2) | read |
| `integration_test/acceptance/open-to-unlock/support-seeds.test.ts` | 신규 | 기준 시각 C·구매 시드·스텁 확인(V2) | read |
| `integration_test/acceptance/open-to-unlock/support-store.test.ts` | 신규 | 감싼 D1·행 넣기·임시 저장소 확인 | read |
| `integration_test/acceptance/open-to-unlock/support-web.test.ts` | 신규 | `react-dom/server` 가져오기·`fetch` 도우미 확인 | read |
| `test/acceptance/open-to-unlock/env.test.tsx` | 신규 | jsdom 환경 확인: RTL 렌더·cleanup·공유 모듈·`fetch` 바꿔 끼우기 | read |
| `apps/web/server/purchases/purchase-store.ts` | 읽기 전용 | `PurchaseRecord`·`PurchaseTimes`·`PremiumProduct` 타입 확인 | read |
| `apps/web/server/open-step/report-content-source.ts` | 읽기 전용 | `ReportContent`·`ReportContentSource` 타입과 `import 'server-only'` 확인 | read |
| `apps/web/server/open-step/report-content.ts` | 읽기 전용 | V1 (b)의 import 대상. 스텁은 `server-only` 와 `./report-content-source` 를 import 한다 | read |
| `apps/web/server/open-step/report-access.ts` | 읽기 전용 | `ReportAccess` 타입 | read |
| `apps/web/server/refund/payment-canceller.ts` | 읽기 전용 | `PaymentCanceller` 타입 | read |
| `apps/web/server/purchases/file-purchase-store.ts` | 읽기 전용 | `createFilePurchaseStore(dir)` 시그니처 | read |
| `apps/web/server/purchases/memory-purchase-store.ts` | 읽기 전용 | `createMemoryPurchaseStore(seed)` 시그니처(이 task 는 부르지 않는다) | read |
| `apps/web/lib/__tests__/sqliteD1.ts` | 읽기 전용 | 시험 대역. `first()` 는 `get()` 결과를 내고 `run()` 은 `results: []` 와 `changes` 만 낸다 | qmd, read |
| `apps/web/migrations/0001_init.sql` `0002_purchase_payment.sql` `0003_purchase_payment_unique.sql` `0004_purchase_consent.sql` | 읽기 전용 | `purchases` 칸은 `id`·`product_id`·`target_id`·`settled`·`paid_at`·`amount`·`payment_id`·`refunded_at`·`consented_at` 이다. `product_id`+`target_id` 짝과 `payment_id` 는 유일하다 | read |

**손대지 말 것**: `apps/web/**` 전부와 `packages/**` 와 `vitest.config.ts` 와 루트·apps/web `package.json` 과 `pnpm-lock.yaml` 과 `tsconfig*.json` 과 `.github/workflows/ci.yml` 과 `ultra.config.json` 이다. `docs/**` 도 건드리지 않는다(테스트 위치 줄에 인수 경로를 적는 일은 이 task 쓰기 범위 밖이다). 다른 TASK 의 `tasks/`·`impl/`·`context/` 와 이 task 의 `tasks/TASK-0d.md` 본문도 박제라 고치지 않는다.

## 3. Commit 로드맵

한 batch 는 5파일 이하 200줄 이하다. 줄 수는 시험을 포함한 예상치다. 모든 batch 의 검증은 `corepack pnpm test test/acceptance integration_test/acceptance` 맨 명령이 exit 0 이고 새 `env:` 시험이 모두 통과하는 것이다. 이 명령을 줄여 부르지 않는다. 게이트 전체(래퍼)는 batch 1 시작 전 기준선 1회와 batch 8 끝 최종 1회만 돌린다. 이 task 의 파일은 게이트의 typecheck·lint·build 범위 밖이라 중간에 돌려도 얻는 것이 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | node 환경 사실 확인: TZ·`server-only`·SQLite 방언 (예상 75줄 1파일) | `integration_test/acceptance/open-to-unlock/env.test.ts` | 착수 전에 기준선을 적는다. 래퍼 1회와 V3 맨 명령 1회의 `Test Files`·`Tests` 줄이다. 이어 V1 명령을 돌린다. 새 시험 파일 `env.test.ts` 의 5개가 통과해야 한다(TZ·`server-only`·`update returning`·`?NNN`·`julianday`). `server-only` 가 실패하면 판정 요약 2번의 대체 형으로 바꿔 다시 돌린다. `?NNN` 이 실패하면 5절 대응을 6절에 적고 batch 6 에 어댑터를 넣는다 |
| 2 | 리포트 픽스처와 원천 모듈 대체 (예상 150줄 4파일) | `.../support/fixtures.ts` `.../support/report-source-mock.ts` `.../env.test.ts` `.../support-report.test.ts` | V1 명령. 새 시험 파일 `support-report.test.ts`(섹션 수·문장 둘 이상·문장 유일성)와 `env.test.ts` 의 원천 대체 시험이 통과한다. V1 (c)와 V2 앞 둘을 만족한다 |
| 3 | 본문 문장 금지 목록 (예상 95줄 2파일) | `.../support/forbidden.ts` `.../support-report.test.ts` | V1 명령. `support-report.test.ts` 에 금지 목록 시험 3개가 통과한다(조각 길이와 개수·제목 제외·이스케이프 검색). V2 의 금지 목록 항목을 만족한다 |
| 4 | 기준 시각 C·구매 시드 (예상 170줄 3파일) | `.../support/times.ts` `.../support/purchase-rows.ts` `.../support-seeds.test.ts` | V1 명령. 새 시험 파일 `support-seeds.test.ts` 4개가 통과한다(C·`plus` 단위 변환·`PurchaseRecord` 시드·배포 시각 앞뒤 행의 밀리초 경계). 170줄을 넘기면 `PurchaseTimes` 쪽을 batch 5 로 넘긴다 |
| 5 | 결제 취소·접근 스텁 (예상 55줄 2파일) | `.../support/stubs.ts` `.../support-seeds.test.ts` | V1 명령. `support-seeds.test.ts` 에 스텁 시험 2개가 통과한다 |
| 6 | 저장소 시험 도구: 감싼 D1·행 넣기·임시 저장소 (예상 155줄 3파일) | `.../support/sqlite.ts` `.../support/temp-store.ts` `.../support-store.test.ts` | V1 명령. 새 시험 파일 `support-store.test.ts` 3개가 통과한다(쓰기 문장만 기록·`paid_at` 원문 보존·임시 디렉터리 만들기와 지우기). `?NNN` 이 batch 1 에서 실패했으면 어댑터 시험 1개를 더한다 |
| 7 | react·fetch 도구 (예상 145줄 3파일) | `.../support/web-modules.ts` `.../support/fetch-swap.ts` `.../support-web.test.ts` | V1 명령. 새 시험 파일 `support-web.test.ts` 5개가 통과한다(`react-dom/server` HTML·reject·대기 후 풀기·`openReport` 응답·외부 호스트 차단) |
| 8 | jsdom 환경 확인과 위젯 쪽 재내보냄 (예상 75줄 2파일)과 최종 확인 | `test/acceptance/open-to-unlock/support/shared.ts` `test/acceptance/open-to-unlock/env.test.tsx` | V1 명령. 두 환경이 모두 통과해야 하고 V1 (d)를 만족한다. 새 시험 파일 `env.test.tsx` 4개가 통과한다. 이어 V3 맨 명령으로 파일 수와 통과 수가 기준선과 같고 출력에 `acceptance/` 경로가 없는지 본다. 래퍼 최종 1회를 돌린다. 마지막 커밋 뒤 V4 를 돌린다 |

테스트를 받는 batch 는 8개 전부다. 이 task 의 지원 모듈이 결함 종류 중 단위 변환(`plus` 의 일·시·분·초에서 밀리초로)과 경계값(배포 시각 정확히 D 와 D+1ms·10자 조각 길이)과 null·빈값(없는 subjectId 는 null)을 새로 쓴다. 그래서 해당 batch 의 검증 칸에 새 시험 파일을 적었고 같은 batch 포함 파일에도 넣었다.

## 4. 검증 매핑

마지막 칸은 `tasks/TASK-0d.md` 4절의 V 문구 전문이다. 문체 훅이 막는 연결어미 뒤 쉼표 한 곳(V1 (e)의 "돌려주고," 뒤)만 뺐다. V1 은 환경이 둘(node·jsdom)이라 게이트 행을 둘로 나눴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1·2 | integration | `integration_test/acceptance/open-to-unlock/env.test.ts`. (a) `process.env.TZ` 를 `Asia/Seoul` 로 두면 `getTimezoneOffset()` 이 -540 이고 `UTC` 로 두면 0 이다. (b) `server-only` 대체 뒤 `await import('@/server/open-step/report-content')` 가 던지지 않고 `loadReportSections` 가 함수다. (c) `report-content-source` 를 `vi.mock` 으로 `reportContentSourceModule` 로 바꾼 뒤 `getReportContentSource().report('luck-deep', <표준 subjectId>)` 가 `fixtureReport` 와 같고 `'no-such-subject'` 에는 null 이다. (e) `sqliteD1()` 에 `purchases` 행을 넣고 `update … where id = ?1 … returning refunded_at` 이 바뀐 값을 돌려주며 같은 문장을 다시 부르면 null 이다(익명 `?` 꼴과 `?1`·`?2` 꼴 둘 다). `julianday('2026-12-02T09:30:00+09:00') < julianday('2026-12-02T01:00:00Z')` 가 1 이다. 명령은 `corepack pnpm test test/acceptance integration_test/acceptance` 다. 시험 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않는다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) node 파일에서 `process.env.TZ = 'UTC'` 뒤 `new Date(2026, 0, 1).getTimezoneOffset()` 이 0, (b) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/open-step/report-content.ts` 를 import 할 수 있다, (c) `vi.mock` 으로 `apps/web/server/open-step/report-content-source` 를 지원 모듈의 픽스처 원천으로 대체한 뒤 그 모듈을 import 하면 `getReportContentSource().report('luck-deep', <픽스처 subjectId>)` 가 픽스처 `ReportContent` 를, 없는 subjectId 에는 null 을 돌려준다, (d) jsdom 파일에서 `@testing-library/react` 로 `<div data-ux-key="x" />` 를 렌더하고 `[data-ux-key="x"]` 로 찾는다, (e) 기존 `sqliteD1()` 로 migrations 를 적용한 표에서 `update … where … returning` 한 문장이 바뀐 행을 돌려주고 `julianday('2026-12-02T09:30:00+09:00') < julianday('2026-12-02T01:00:00Z')` 가 참이다(TC-open-to-unlock-042 (6) 의 전제). |
| V1 | 8 | widget | `test/acceptance/open-to-unlock/env.test.tsx`(머리 `// @vitest-environment jsdom`과 classic JSX pragma). (d) `render(<div data-ux-key="x" />)` 뒤 `container.querySelector('[data-ux-key="x"]')` 가 `HTMLDivElement` 다. 같은 파일에 `cleanup` 뒤 요소가 문서에서 사라지는 시험과 `shared.ts` 로 픽스처를 읽는 시험을 둔다. 명령은 같다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) node 파일에서 `process.env.TZ = 'UTC'` 뒤 `new Date(2026, 0, 1).getTimezoneOffset()` 이 0, (b) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/open-step/report-content.ts` 를 import 할 수 있다, (c) `vi.mock` 으로 `apps/web/server/open-step/report-content-source` 를 지원 모듈의 픽스처 원천으로 대체한 뒤 그 모듈을 import 하면 `getReportContentSource().report('luck-deep', <픽스처 subjectId>)` 가 픽스처 `ReportContent` 를, 없는 subjectId 에는 null 을 돌려준다, (d) jsdom 파일에서 `@testing-library/react` 로 `<div data-ux-key="x" />` 를 렌더하고 `[data-ux-key="x"]` 로 찾는다, (e) 기존 `sqliteD1()` 로 migrations 를 적용한 표에서 `update … where … returning` 한 문장이 바뀐 행을 돌려주고 `julianday('2026-12-02T09:30:00+09:00') < julianday('2026-12-02T01:00:00Z')` 가 참이다(TC-open-to-unlock-042 (6) 의 전제). |
| V2 | 2·3·4 | integration | `support-report.test.ts`: 표준 subjectId 의 섹션 수가 luck-deep 3·match-deep 4 이고 상품마다 subjectId 셋의 섹션 수가 모두 다르다. 섹션마다 `splitSentences(body)` 가 서로 다른 문장 둘 이상이고 전체 문장이 리포트 안에서 유일하다. 금지 목록은 비어 있지 않고 모든 조각이 10자 이상이며 개수가 문장 수와 같다(10자 거르기에서 빠진 문장이 없다). 섹션 제목과 리포트 제목은 금지 목록에 들지 않고 어떤 조각도 제목의 부분 문자열이 아니다. `support-seeds.test.ts`: `C.toISOString()` 이 `'2026-11-02T01:00:00.000Z'` 다. 명령은 같다 | 지원 모듈 확인 테스트(`env:` 접두)가 픽스처의 섹션 수(luck-deep 3·match-deep 4), 섹션마다 문장 둘 이상, 금지 목록의 모든 조각이 10자 이상이며 비어 있지 않음, 섹션 제목이 금지 목록에 들지 않음, 기준 시각 C 의 `toISOString()` 이 `2026-11-02T01:00:00.000Z` 임을 단언하고 통과한다. |
| V3 | 8 | static | 기준선(batch 1 전)과 최종(batch 8 뒤)에 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 를 맨 명령으로 돌린다. 최종 출력이 exit 0 이고 `Test Files`·`Tests` 줄이 기준선과 같으며 출력 어디에도 `acceptance/` 경로가 없다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. |
| V4 | 8 | static | 마지막 batch 커밋 뒤 `git diff --name-only origin/epic/open-to-unlock`(판정 요약 1번 해석)의 출력이 `test/acceptance/` 또는 `integration_test/acceptance/` 로 시작하는 줄과 `.planning/epics/open-to-unlock/impl/TASK-0d.md` 한 줄뿐이다. 다른 줄이 있으면 통과로 세지 않고 그 경로를 보고한다. 같은 시점 `git status --short` 에 이 두 경로 밖의 미추적 파일이 없는지도 본다. 새 파일은 `git diff` 에 안 잡히기 때문이다 | `git diff --name-only main` 이 `test/acceptance/**`·`integration_test/acceptance/**` 밖의 경로를 담지 않는다. |

`python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-0d` 는 이 문서를 쓴 직후 돌렸다. 결과는 5절 마지막 줄에 적었다.

## 5. 리스크·트레이드오프

- 리스크: 루트 시험에서 `server-only` 대체가 안 먹을 수 있다. 근거는 vitest 소스다. `node_modules/vitest/dist/chunks/execute.B7h3T_Hc.js` 의 `resolvePath`(288~309줄)는 이름이 풀리지 않으면 그 이름 그대로를 키로 쓴다. `mockPath`(378~390줄)는 그 키로 등록한다. `requestWithMock`(412~416줄)은 불러오는 쪽이 푼 절대 경로로 찾는다. 루트 시험 파일에서는 `server-only` 가 안 풀려 키가 `'server-only'` 로 등록된다. 반면 `apps/web/server/open-step/report-content.ts` 가 푸는 경로는 `apps/web/node_modules/server-only` 의 실제 위치다. 둘이 달라 진짜 `server-only` 가 로드되고 "cannot be imported from a Client Component module" 오류가 난다.
- 대응: batch 1 에서 문구 그대로 먼저 시험한다. 이 오류가 나면 `vi.mock('@/node_modules/server-only/index.js', () => ({}))` 로 바꾼다. 별칭 `@` 가 `apps/web` 를 가리키고 vite 가 심볼릭 링크를 실제 경로로 풀어 키가 같아진다. 이것도 같은 오류면 blocked 로 두고 오류 전문을 적는다. 어느 형이 서든 `report-source-mock.ts` 머리 주석에 시험 파일 머리에 복사할 줄을 그대로 적어 TASK-0b 가 쓰게 한다.
- 리스크: `node:sqlite` 가 `?NNN` 자리표시에 위치 인자를 못 묶을 수 있다. Node 가 위치 인자를 묶을 때 이름 있는 자리표시를 건너뛰는 것으로 알고 있다. SQLite 에서 `?1` 은 이름 `?1` 을 가진다. 맞다면 ADR-0001 의 SQL 꼴과 시험 대역 `sqliteD1()` 이 충돌한다. `sqliteD1()` 은 apps/web 안이라 이 task 가 못 고친다.
- 대응: batch 1 의 `?NNN` 시험이 증거다. 실패하면 오류 문구를 6절에 적는다. batch 6 의 `createRecordingD1` 에는 `prepare(sql).bind(a, b)` 의 `?NNN` 을 등장 순서대로 익명 `?` 와 값 배열로 펼치는 어댑터를 넣는다. `?1` 이 두 번 나오면 값도 두 번 넣는다. 기록하는 쓰기 문장은 펼치기 전 원문이다. TC-open-to-unlock-042 (가)는 이 감싼 D1 로 돈다. 감싸지 않은 `sqliteD1()` 을 바로 쓰는 시험(TASK-1 의 자체 시험)은 영향을 받으므로 이 사실을 최종 보고 summary 에 올린다.
- 리스크: 루트 시험의 `.tsx` 변환이 설정에 따라 바뀐다. 지금은 classic 이다.
- 대응: 시험 파일 머리 pragma(`@jsxRuntime classic`·`@jsx React.createElement`)로 고정하고 `React` 는 `web-modules.ts` 에서 import 한다. batch 8 의 JSX 렌더 시험이 이 가정의 증거다.
- 리스크: 루트 `test/`·`integration_test/` 는 `tsc --build` 에도 eslint 에도 안 잡힌다.
- 대응: 지원 모듈 코드를 짧게 두고 모든 모듈을 시험으로 한 번 이상 실행한다. 타입은 `import type` 으로 스텁의 것을 쓴다. 타입 검사까지 하려면 루트 `tsconfig` 변경이 필요하고 그 판단은 사람 몫이다(판정 요약 남은 위험).
- 리스크: 지원 모듈 API 가 TASK-0b 의 실제 TC 에 안 맞을 수 있다. 이 task 는 TC 를 쓰지 않아 사용 방식을 다 알 수 없다.
- 대응: N절 설계 표를 TC-open-to-unlock-001~043 본문(`context/TASK-0b.md`)을 읽고 정했다. TASK-0b 가 모자란 도우미를 발견하면 QA 범위 안에서 같은 디렉터리에 더한다. 이 task 가 만든 모듈은 고치지 않고 더하기만 한다는 가정을 둔다.
- 리스크: `htmlToText` 가 호출마다 `jsdom` 문서를 만들어 느리다. TC-open-to-unlock-016·040 은 경로 열여섯 개 정도를 호출한다.
- 대응: 호출당 수십 밀리초 수준이라 받아들인다. 느려지면 `JSDOM` 을 한 번 만들고 `innerHTML` 만 바꾸는 방식으로 줄인다.
- 리스크: 이스케이프된 문장을 찾는 검색이 약하면 `"`·`&`·`'` 를 넣은 픽스처가 오히려 누출을 놓친다.
- 대응: `support-report.test.ts` 가 "원문만 찾으면 놓치고 HTML 텍스트까지 찾으면 잡는다"를 한 쌍으로 확인한다. JSON 이스케이프 꼴도 같은 방식으로 한 쌍을 둔다.
- graphify skip 사유: 이 worktree 에서는 graphify MCP 를 쓰지 않는다. 영향 파일 17개가 모두 신규이고 기존 export 는 수정하지 않아 공용 심볼 fan-in 검사 대상이 없다. caller 0 대조군도 해당 없다. 후보 단일성: 시험 대역 후보는 `apps/web/lib/__tests__/sqliteD1.ts` 하나뿐이다(qmd 가 정의 파일로 이것 하나만 돌려줬다).
- `verify_gate_mapping.py` 결과: 아래 줄에 적는다.

verify_gate_mapping 실행 결과: `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1 scope=assignment-only`. task 의 V 줄이 `V1 [integration·widget]:` 꼴이라 스크립트의 V 항목 정규식이 읽지 못했다(TASK-0a 와 같은 사유). 판정을 안 한 것이므로 통과로 세지 않고 손으로 확인했다. 4절 표에 V1~V4 가 모두 있고 게이트 칸은 V1 이 integration 과 widget 두 행이며 V2 가 integration 이고 V3·V4 가 static 이다. `out-of-scope`·수동·눈으로 확인 같은 값은 없다. V4 처럼 기계로 받을 수 있는 V 를 사람 확인에 맡긴 행도 없다.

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
| 1 | V1 (a) 충족 · integration `integration_test/acceptance/open-to-unlock/env.test.ts` (UTC 0분 → Asia/Seoul -540분).<br>V1 (b) 충족 · 같은 파일. 대체 형이 섰다. 원문 형 `vi.mock('server-only', () => ({}))` 은 실패했고 오류 전문은 `Error: This module cannot be imported from a Client Component module. It should only be used from a Server Component.` (`node_modules/.pnpm/server-only@0.0.1/node_modules/server-only/index.js:1:7`). 선 형은 `vi.mock('@/node_modules/server-only/index.js', () => ({}))` 이다. TASK-0b 는 이 형을 복사한다.<br>V1 (e) 일부 충족. 익명 `?` 의 `update … returning` 이 처음에는 바뀐 값 다음에는 null 이고 `julianday` 비교가 1 이다. `?1`·`?2` 꼴은 `sqliteD1()` 단독으로 미충족이다. 오류 문구는 `column index out of range` 이고 `node:sqlite`(SQLite 3.50.4)가 `?NNN`·`$NNN` 에 위치 인자를 묶지 못해서다(객체 `{"?1": …}` 로는 묶인다). 시험은 이 던짐을 고정하는 시험으로 두었다. batch 6 어댑터가 필요하다.<br>V1 (c) batch 2 (d) batch 8 소관. V2·V4 범위 밖. V3 기준선은 `Test Files 59 passed (59)`·`Tests 744 passed (744)` (`corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`).<br>게이트 `corepack pnpm test test/acceptance integration_test/acceptance` → `Test Files 1 passed (1)`·`Tests 5 passed (5)` | skip: worktree 라 graphify MCP 미사용. 신규 파일 1개뿐이라 export 변경이 없고 fan-in 대상이 없다 | 두 곳을 틀리게 바꿔 빨간불을 봤다. TZ 시험의 두 번째 값을 `Asia/Seoul` → `UTC` 로 바꾸니 `expected +0 to be -540` 으로 실패했다. julianday 비교를 `<` → `>` 로 뒤집으니 `expected { earlier: +0 } to deeply equal { earlier: 1 }` 로 실패했다. 둘 다 되돌린 뒤 5개 통과로 돌아왔다. `server-only` 시험은 대체를 원문 형으로 둔 첫 실행이 곧 빨간불이다(위 오류 전문). 되돌리기에 `git stash` 를 쓰지 않았다 | - 테스트: `integration_test/acceptance/open-to-unlock/env.test.ts` ← V1 — 케이스 5개 / 경계값 0·단위 변환 2·판정 순서 0·null 빈값 1·화면 동작 0. 합계 3 이라 둘은 결함 종류에 안 든다. `server-only` 대체와 `?1` 던짐은 V1 (b)·(e) 가 직접 요구한 실행 환경 전제 확인이다<br>- 테스트 이름: 제목 5개 대조, `julianday` 제목이 비교한다 같은 동작 이름뿐이라 결과 문장(앞선 시각이다)으로 고침<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 (c) 충족 · integration `integration_test/acceptance/open-to-unlock/env.test.ts`. `vi.mock('@/server/open-step/report-content-source', …)` 로 바꾼 뒤 `getReportContentSource().report('luck-deep', 'luck-subject-a')` 가 `fixtureReport` 와 같고 `'no-such-subject'` 에는 null 이다. 대체가 안 걸리면 스텁이 null 을 돌려줘 앞 시험이 빨개지므로 이 시험은 대체가 걸렸다는 증거도 된다.<br>V2 일부 충족 · integration `integration_test/acceptance/open-to-unlock/support-report.test.ts`. 표준 subjectId 의 섹션 수는 luck-deep 3·match-deep 4 다. 상품마다 subjectId 셋의 섹션 수가 모두 다르다. 섹션마다 서로 다른 문장이 둘 이상이다. 문장은 여섯 리포트 전체에서 한 번씩만 나온다. 금지 목록 항목은 batch 3 소관이고 기준 시각 C 항목은 batch 4 소관이라 아직 안 돌았다(not-yet).<br>V1 (a)(b)(e) 는 batch 1 기록 그대로다(같은 파일의 5개 시험이 이번에도 통과). V1 (d)·V3·V4 는 batch 8 소관.<br>게이트 `corepack pnpm test test/acceptance integration_test/acceptance` → `Test Files 2 passed (2)`·`Tests 11 passed (11)` | skip: worktree 라 graphify MCP 미사용. 신규 파일 3개(`fixtures.ts`·`report-source-mock.ts`·`support-report.test.ts`)이고 기존 export 변경이 없어 fan-in 대상이 없다. `env.test.ts` 는 시험 파일이라 export 가 없다 | 다섯 곳을 틀리게 바꿔 빨간불을 봤다. (1) `SECTION_COUNTS` 의 `luck-subject-a` 를 3 → 4 로 바꾸니 `expected { luck: 4, match: 4 } to deeply equal { luck: 3, match: 4 }` 와 `expected { luck: 2, match: 3 } to deeply equal { luck: 3, match: 3 }` 로 섹션 수 시험 둘이 실패했다. (2) `fixtureReport` 의 상품·subjectId 짝 검사 한 줄을 지우니 `expected { …(2) } to be null` 로 없는 subjectId 시험이 실패했다(제목만 있는 빈 리포트가 나옴). (3) `fixtureReportContentSource.report` 를 `async () => null` 로 바꾸니 `expected null to deeply equal { Object (title, sections) }` 로 원천 대체 시험이 실패했다. (4) 첫 문장에서 `n번째` 를 빼 섹션끼리 문장이 겹치게 하니 `expected 33 to be 48` 로 유일성 시험이 실패했다. (5) 둘째 문장을 첫 문장과 같게 하고 셋째 문장을 빼니 `expected 1 to be greater than or equal to 2` 와 `expected 21 to be 42` 로 문장 시험 둘이 실패했다. 시험 6개가 모두 한 번 이상 빨개졌고 매번 되돌린 뒤 11개 통과로 돌아왔다. 되돌리기에 `git stash` 를 쓰지 않았다 | - 테스트: `integration_test/acceptance/open-to-unlock/support-report.test.ts` ← V2 — 케이스 4개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 합계 1 이라 셋은 결함 종류에 안 든다. 섹션 수 둘과 문장 유일성은 V2 가 직접 요구한 지원 모듈 약속 확인이다<br>- 테스트: `integration_test/acceptance/open-to-unlock/env.test.ts` 원천 대체 2개 ← V1 (c) — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0. 합계 1 이라 하나는 결함 종류에 안 든다. 가짜 리포트가 그대로 돌아오는지는 V1 (c) 가 직접 요구한 실행 환경 전제 확인이다<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 일부 충족 · integration `integration_test/acceptance/open-to-unlock/support-report.test.ts`. 금지 목록 항목은 이번 batch 에서 채워졌다. 금지 목록은 비어 있지 않고 모든 조각이 10자 이상이며 개수가 본문 문장 수(48)와 같다. 섹션 제목과 리포트 제목은 목록에 들지 않고 어떤 조각도 제목의 부분 문자열이 아니다. 문장이 정확히 10자면 목록에 들고 9자면 빠진다. 기준 시각 C 항목은 batch 4 소관이라 아직 안 돌았다(not-yet).<br>이스케이프 검색 두 쌍도 섰다. HTML 엔티티로 바뀐 셋째 문장은 원문 검색에서는 안 잡히고 `leakedFragments` 에서는 잡힌다. JSON 안에서 따옴표 앞에 역슬래시가 붙은 셋째 문장도 같다.<br>V1 (a)(b)(c)(e) 는 batch 1·2 기록 그대로다(같은 두 파일의 앞선 시험 11개가 이번에도 통과). V1 (d)·V3·V4 는 batch 8 소관.<br>게이트 `corepack pnpm test test/acceptance integration_test/acceptance` → `Test Files 2 passed (2)`·`Tests 16 passed (16)` | skip: worktree 라 graphify MCP 미사용. 신규 파일 `forbidden.ts` 1개이고 기존 export 변경이 없어 fan-in 대상이 없다. `support-report.test.ts` 는 시험 파일이라 export 가 없다 | 여섯 곳을 틀리게 바꿔 빨간불을 봤다. (1) 거르기 기준 10 → 50: 4개 실패. 길이·개수 시험은 `expected 0 to be greater than 0` 이고 10자 경계 시험은 `expected [] to deeply equal [ '나나나나나나나나나.' ]` 이며 검색 시험 둘은 `expected [] to deeply equal [ …(2) ]` 다. (2) `>=` → `>`: 10자 경계 시험만 `expected [] to deeply equal [ '나나나나나나나나나.' ]` 로 실패했다. (3) 기준 10 → 1: 10자 경계 시험만 `expected [ '가가가가가가가가.', '나나나나나나나나나.' ] to deeply equal [ '나나나나나나나나나.' ]` 로 실패했다. 픽스처 문장이 모두 길어 길이·개수 시험은 이 변이를 못 문다. (4) `leakedFragments` 에서 `htmlToText` 검색 빼기: HTML 엔티티 시험만 `expected [ …(2) ] to deeply equal [ …(3) ]`(셋째 문장 누락)로 실패하고 JSON 시험은 초록으로 남았다. (5) JSON 이스케이프 꼴 검색 빼기: JSON 시험만 같은 꼴로 실패하고 HTML 시험은 초록으로 남았다. (6) 섹션 제목을 금지 목록에 넣기: 길이·개수 시험이 `to have a length of 48 but got 69` 로 실패하고 제목 제외 시험도 `titlesInList` 21개가 나와 실패했다. 매번 되돌린 뒤 16개 통과로 돌아왔다. 되돌리기에 `git stash` 를 쓰지 않았다. 원문 검색만 하면 놓치고 `htmlToText` 까지 찾으면 잡는 쌍이 실제로 갈린다(4번에서 HTML 시험만 빨개짐) | - 테스트: `integration_test/acceptance/open-to-unlock/support-report.test.ts` 금지 목록 5개 ← V2 — 케이스 5개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 합계 1 이라 넷은 결함 종류에 안 든다. 길이·개수와 제목 제외는 V2 가 직접 요구한 지원 모듈 약속 확인이고 이스케이프 검색 둘은 5절이 요구한 "원문만 찾으면 놓친다" 쌍이다<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V 대응. 3절이 적은 시험 3개에서 둘 늘었다. 경계 시험은 기준을 1 로 낮춰도 픽스처 문장이 모두 길어 길이 시험이 못 잡아서 더했다. 이스케이프 검색은 HTML 쪽과 JSON 쪽으로 나눴다. 한쪽 검색만 빼면 다른 쪽 시험은 초록으로 남아 결과가 다르다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · integration `integration_test/acceptance/open-to-unlock/support-seeds.test.ts`. `C.toISOString()` 이 `2026-11-02T01:00:00.000Z` 다. batch 2·3 의 `support-report.test.ts` 항목(섹션 수·문장·금지 목록)과 합쳐 V2 의 항목이 모두 섰다.<br>같은 파일의 다른 시험은 `plus` 의 일·시·분·초·밀리초 환산, 서머타임이 끝나는 `America/New_York` 에서 2일이 정확히 48시간인지, `makePurchaseRecord` 기본값과 상품만 바꿨을 때의 표준 subjectId, 변형 시드 다섯의 시각 칸이다.<br>V1 (a)(b)(c)(e) 는 batch 1·2 기록 그대로다(같은 두 파일의 앞선 시험이 이번에도 통과). V1 (d)·V3·V4 는 batch 8 소관이라 아직 안 돌았다(not-yet).<br>`PurchaseTimes` 쪽(`makePurchaseTimes`·`backfilledRow`·`rowsAroundDeploy`)과 배포 시각 앞뒤 행의 밀리초 경계 시험은 3절 batch 4 행의 조건대로 batch 5 로 넘겼다. 처음 쓴 합계가 217줄(times 25·purchase-rows 81·시험 111)이어서 넘기고 나니 176줄이다. batch 5 포함 파일에 `support/purchase-rows.ts` 를 더해야 한다.<br>게이트 `corepack pnpm test test/acceptance integration_test/acceptance` → `Test Files 3 passed (3)`·`Tests 22 passed (22)` | skip: worktree 라 graphify MCP 미사용. 신규 파일 `times.ts`·`purchase-rows.ts` 2개이고 기존 export 변경이 없어 fan-in 대상이 없다. `support-seeds.test.ts` 는 시험 파일이라 export 가 없다 | 다섯 곳을 틀리게 바꿔 빨간불을 봤다. (1) `plus` 의 분 환산 `60_000` → `6_000`: 환산 시험만 `expected '2026-11-03T03:00:22.005Z' to be '2026-11-03T03:03:04.005Z'` 로 실패했다. (2) `plus` 의 일 더하기를 로컬 `setDate` 로 바꿈: 서머타임 시험만 `expected '2026-11-02T13:00:00.000Z' to be '2026-11-02T12:00:00.000Z'` 로 실패했고 환산 시험은 초록으로 남았다. (3) `C` 에서 `+09:00` 을 `Z` 로 바꿈: 시험 4개가 실패했다. C 시험은 `expected '2026-11-02T10:00:00.000Z' to be '2026-11-02T01:00:00.000Z'` 이고 환산 시험·기본 구매 시험·변형 시드 시험도 같이 빨개졌다. (4) `refundedPurchase` 가 `refundedAt` 대신 `refundClaimedAt` 에 넣게 바꿈: 변형 시드 시험만 `refunded` 와 `claimed` 칸이 뒤바뀐 차이로 실패했다. (5) 상품만 바꾼 구매의 표준 subjectId 를 `FIXTURE_SUBJECTS[product][0]` → `FIXTURE_SUBJECTS["luck-deep"][0]` 으로 바꿈: 상품 시험만 `purchase-match-deep-luck-subject-a` 로 실패했다. 시험 6개가 모두 한 번 이상 빨개졌고 (4)와 (5)는 한 번에 적용해 서로 다른 시험이 각자 실패하는 것을 봤다. 매번 되돌린 뒤 22개 통과로 돌아왔다. 되돌리기에 `git stash` 를 쓰지 않았다. D+1ms 를 D 로 바꾸는 변이는 그 시험이 batch 5 로 넘어가 이번에 돌리지 않았다 | - 테스트: `integration_test/acceptance/open-to-unlock/support-seeds.test.ts` ← V2 — 케이스 6개 / 경계값 0·단위 변환 3·판정 순서 0·null 빈값 2·화면 동작 0. 합계 5 라 하나는 결함 종류에 안 든다. 기본 구매 시험은 V2 가 직접 요구하진 않지만 지원 모듈 약속 확인이다. C 와 환산 둘은 오프셋·일·시·분 환산이라 단위 변환이고 상품 시험과 변형 시드 시험은 기본값이 의미를 바꾸는 null·빈값이다<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V 대응. 3절이 적은 시험 4개에서 `PurchaseRecord` 시드 시험이 셋(기본값·상품만 바꿈·변형 시드)으로 나뉘고 서머타임 시험이 늘었으며 밀리초 경계 시험이 빠졌다. 서머타임 시험은 1절 A6 이 요구한 로컬 시간대 비의존을 확인하는 시험이라 더했다. 상품 시험은 기본 구매와 결과가 달라 나눴다. 배포 시각 앞뒤 행의 밀리초 경계 시험은 batch 5 로 넘겼다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | 이 batch 에 새로 매핑된 V 항목은 없다. 4절 표에서 V1 은 batch 1·2·8, V2 는 batch 2·3·4, V3·V4 는 batch 8 이다. 이번에 더한 `PurchaseTimes` 행과 결제 취소·접근 스텁은 TASK-0b 가 쓸 지원 모듈의 약속 확인이다.<br>V2 충족 · integration `integration_test/acceptance/open-to-unlock/support-seeds.test.ts` (batch 4 기록 그대로. 같은 파일의 앞선 시험 6개가 이번에도 통과).<br>V1 (a)(b)(c)(e) 도 batch 1·2 기록 그대로다(같은 두 파일의 시험 16개가 이번에도 통과). V1 (d)·V3·V4 는 batch 8 소관이라 아직 안 돌았다(not-yet).<br>배포 시각 앞뒤 행의 밀리초 경계 시험이 batch 4 에서 넘어와 이번에 섰다. D 는 시험 안에서 `2026-11-01T10:00:00+09:00` 로 두고 네 행을 밀리초까지 맞췄다. 채움 행은 D-3일(`2026-10-29T01:00:00.000Z`)과 D-10일(`2026-10-22T01:00:00.000Z`)에 결제가 확인되고 열람 시각이 D(`2026-11-01T01:00:00.000Z`)이며, 경계 행은 결제 확인이 정확히 D(`2026-11-01T01:00:00.000Z`)와 D+1밀리초(`2026-11-01T01:00:00.001Z`)이고 열람이 null 이다.<br>게이트 `corepack pnpm test test/acceptance integration_test/acceptance` → `Test Files 3 passed (3)`·`Tests 28 passed (28)` | skip: worktree 라 graphify MCP 미사용. `stubs.ts` 신규 1개이고 `purchase-rows.ts` 는 export 를 더하기만 했다(기존 `makePurchaseRecord` 등 시그니처 변경 없음). 이 task 신규 지원 모듈이라 fan-in 대상이 없다. `support-seeds.test.ts` 는 시험 파일이라 export 가 없다 | 일곱 곳을 틀리게 바꿔 빨간불을 봤다. (1) `confirmedJustAfterDeploy` 의 `ms: 1` → `ms: 0` (D+1ms 를 D 로): 경계 행 시험만 실패했고 차이는 `"2026-11-01T01:00:00.001Z"` 가 `"2026-11-01T01:00:00.000Z"` 로 나온 것이다. (2) `backfilledRow` 의 열람 시각을 D → D+1시간: 채움 행 시험만 `"opened": "2026-11-01T02:00:00.000Z"` 로 실패했다(overrides 시험은 열람을 직접 줘서 초록으로 남음). (3) `backfilledRow` 에서 `...overrides` 를 기본값 앞으로 옮김: overrides 시험만 `opened` 가 null 이어야 하는데 `"2026-11-01T01:00:00.000Z"` 로 실패했다. (4) `days: -daysBefore` → `days: daysBefore`: 채움 행 시험이 `"2026-10-22T01:00:00.000Z"` 대신 `"2026-11-11T01:00:00.000Z"` 로, overrides 시험이 `"2026-11-04T01:00:00.000Z"` 로 함께 실패했다. (5) `countingCanceller` 가 `calls.push` 를 안 함: 호출 기록 시험만 `expected [] to deeply equal [ { paymentKey: 'pay-1', …(2) }, …(1) ]` 로 실패했다. (6) `countingCanceller` 가 준 결과를 무시하고 늘 `{ ok: true }`: 결과 시험만 `expected [ { ok: true }, { ok: true } ] to deeply equal [ { ok: true }, …(1) ]` 로 실패했다. (7) `denyAllAccess` 가 true: 접근 시험만 `expected [ true, true ] to deeply equal [ true, false ]` 로 실패했다. (6)과 (7)은 한 번에 적용해 서로 다른 시험이 각자 실패하는 것을 봤다. 새 시험 6개가 모두 한 번 이상 빨개졌고 매번 되돌린 뒤 28개 통과로 돌아왔다. 되돌리기에 `git stash` 를 쓰지 않았다 | - 테스트: `integration_test/acceptance/open-to-unlock/support-seeds.test.ts` PurchaseTimes 3개·스텁 3개 ← V2 범위 밖(지원 모듈 약속 확인) — 케이스 6개 / 경계값 1·단위 변환 1·판정 순서 0·null 빈값 2·화면 동작 0. 합계 4 라 둘은 결함 종류에 안 든다. 채움 행 시험은 일에서 밀리초로의 환산과 부호이고 경계 행 시험은 D 와 D+1ms 의 경계값이다. `backfilledRow` 의 직접 준 값 시험과 `countingCanceller` 의 결과 시험은 기본값과 준 값이 갈리는 null·빈값이다. 호출 기록 시험과 접근 스텁 시험은 결함 종류에는 안 들지만 환불 시험의 "취소 0회" 단언과 접근 거부 시험의 유일한 관측점이라 변이로 빨개지는 것을 확인하고 남겼다<br>- 테스트 이름: 제목 6개 대조, `backfilledRow 에 준 값은 기본 채움 값을 이긴다` 의 `이긴다` 가 의인화여서 → `직접 주면 기본 채움 값 대신 준 값이 행에 들어간다` 로 고침<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 지원 모듈 약속 확인이라 V 직접 대응은 없고 TC-025·026·033 이 쓸 시각 행과 환불·접근 시험이 쓸 스텁이다. 3절이 적은 스텁 시험 2개에서 하나 늘었다. 결과를 안 줄 때 성공이라는 기본값과 호출 기록은 변이가 서로 다른 시험만 빨갛게 해 나눴다. 접근 스텁 둘은 방향이 반대인 쌍이라 한 시험에 뒀다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 (e) 충족 · integration `integration_test/acceptance/open-to-unlock/support-store.test.ts`. batch 1 에서 일부 충족으로 남긴 `?1`·`?2` 꼴을 감싼 D1(`createRecordingD1().db`)로 채웠다. `update purchases set refunded_at = ?1 where id = ?2 and refunded_at is null returning refunded_at` 이 처음에는 바뀐 값을, 같은 문장을 다시 부르면 null 을 돌려준다. `?2` 가 먼저 나오고 같은 `?2` 가 두 번 나오는 문장(`set refunded_at = ?2, consented_at = ?2 where id = ?1`)도 번호대로 값이 묶인다. 감싸지 않은 `sqliteD1()` 은 여전히 `?NNN` 에 던지고 `env.test.ts` 의 던짐 시험은 고치지 않았다.<br>V2 충족 · batch 4 기록 그대로(`support-seeds.test.ts`·`support-report.test.ts` 의 시험이 이번에도 통과). 이 batch 에 새로 매핑된 V 항목은 없다. 쓰기 문장 기록·행 넣기·임시 저장소는 TC-open-to-unlock-042 가 쓸 지원 모듈의 약속 확인이다.<br>V1 (a)(b)(c) 도 batch 1·2 기록 그대로다(`env.test.ts` 7개가 이번에도 통과). V1 (d)·V3·V4 는 batch 8 소관이라 아직 안 돌았다(not-yet).<br>게이트 `corepack pnpm test test/acceptance integration_test/acceptance` → `Test Files 4 passed (4)`·`Tests 37 passed (37)` | skip: worktree 라 graphify MCP 미사용. 신규 파일 `sqlite.ts`·`temp-store.ts` 2개이고 기존 export 변경이 없어 fan-in 대상이 없다. `support-store.test.ts` 는 시험 파일이라 export 가 없다 | 열 곳을 틀리게 바꿔 빨간불을 봤고 다섯 번에 나눠 돌렸다. (1) 펼치기를 빼고 `{ sql, values }` 를 그대로 돌려줌: 4개 실패했고 모두 `column index out of range` 다(`?NNN` 시험 둘과 쓰기 문장 시험 둘). (2) 값을 번호 대신 등장 순서로 묶음(`values[expanded.length]`): 번호가 거꾸로 나오는 시험만 `Provided value cannot be bound to SQLite parameter 3.` 로 실패했고 `?1 ?2` 시험은 초록으로 남았다. (3) 읽기 문장도 `writes` 에 남김: 쓰기 문장 시험만 `select id from purchases where id = ?1` 이 더 든 배열 차이로 실패했다. (4) `dispose` 를 아무것도 안 하는 함수로: dispose 시험만 `expected true to be false` 로 실패했다((3)과 (4)는 한 번에 적용). (5) `batch` 가 빈 배열만 돌려주는 함수: batch 시험만 `expected [] to deeply equal [ …(2) ]` 로 실패했다. (6) `insertPurchaseRow` 가 `+09:00` 문자열을 `toISOString()` 으로 바꿔 넣음: `paid_at` 시험만 `"2026-12-02T00:30:00.000Z"` 가 나와 실패했다. (7) `readPurchaseRow` 가 행이 없으면 `{}` 를 돌려줌: 없는 id 시험만 `expected {} to be null` 로 실패했다((5)(6)(7)은 한 번에 적용해 시험 셋이 각자 실패하는 것을 봤다). (8) 칸 이름 검사를 `/^.+$/` 로 풀음: 칸 이름 시험만 `table purchases has no column named p…` 로 메시지가 달라 실패했다. (9) `isWriteSql` 에서 `update` 를 뺌: 쓰기 문장 시험만 `expected [] to deeply equal [ Array(1) ]` 로 실패했다. (10) 임시 경로를 `/tmp` 로 바꿈: 만들기 시험만 `expected false to be true` 로 실패했다((8)(9)(10)은 한 번에 적용). 새 시험 9개가 모두 한 번 이상 빨개졌고 매번 되돌린 뒤 37개 통과로 돌아왔다. 변이 중에도 afterEach 가 임시 디렉터리를 지워 `/tmp` 에 남은 것이 없다. 되돌리기에 `git stash` 를 쓰지 않았다 | - 테스트: `integration_test/acceptance/open-to-unlock/support-store.test.ts` ← V1 (e) 2개·그 밖은 V 범위 밖(지원 모듈 약속 확인) — 케이스 9개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 1·화면 동작 0. 합계 2 라 일곱은 결함 종류에 안 든다. `?NNN` 시험 둘은 V1 (e) 가 직접 요구한 실행 환경 전제 확인이다. 오프셋 `paid_at` 이 UTC 로 바뀌지 않는지는 시각 표기 변환이라 단위 변환에 넣었고 없는 id 의 null 은 null·빈값이다. 쓰기 문장 기록 둘과 칸 이름 검사와 임시 디렉터리 만들기·지우기는 TC-open-to-unlock-042 (가)(나)가 기대는 도구의 약속이다<br>- 테스트 이름: 제목 9개 대조, 쓰기 문장 기록 제목의 `raw 로 넣은 시드` 가 소스 안 변수 이름 → `감싸지 않은 D1 로 넣은 시드` 로 고침<br>- 케이스 판단: 시나리오 9개 = 케이스 9개. 3절이 적은 시험 3개(쓰기 문장만 기록·`paid_at` 원문 보존·임시 디렉터리 만들기와 지우기)와 어댑터 시험에서 늘고 나뉘었다. 어댑터는 둘로 나눴다(처음 바뀐 값과 다시 부르면 null / 번호가 거꾸로 나오고 반복). 변이 (2)가 뒤 시험만 빨갛게 했다. 쓰기 문장 기록은 직접 부르는 길과 `batch` 길로 나눴다. 변이 (5)가 batch 시험만 빨갛게 했다. 임시 디렉터리는 만들기와 지우기로 나눴고 변이 (4)와 (10)이 각자 하나만 빨갛게 했다. 없는 id 와 칸 이름 검사는 N절 설계가 약속한 동작이라 더했다<br>- 주석 문체: 직역·의인화·자리 0건. 처음 쓴 `sqlite.ts` 머리 주석의 `가른다` 를 `판단한다` 로 고쳤다 |
| 7 | 이 batch 에 새로 매핑된 V 항목은 없다. 4절 표에서 V1 은 batch 1·2·8, V2 는 batch 2·3·4, V3·V4 는 batch 8 이다. 이번에 더한 `web-modules.ts`·`fetch-swap.ts` 는 TASK-0b 가 쓸 지원 모듈의 약속 확인이다.<br>V1 (a)(b)(c)(e) 와 V2 는 앞선 batch 기록 그대로다(같은 네 파일의 시험 37개가 이번에도 통과). V1 (d)·V3·V4 는 batch 8 소관이라 아직 안 돌았다(not-yet).<br>1절 A3 의 환경 사실 하나가 확인됐다. 루트 시험에서 `createRequire(apps/web/package.json)` 로 빌린 `react`·`react-dom/server` 가 풀리고, `useState` 를 쓰는 컴포넌트가 HTML 문자열로 그려진다. RTL 과 같은 react 한 벌이라는 가정은 batch 8 의 JSX 렌더 시험이 확인한다.<br>시험 안에서 만든 가짜 `openReport`·`httpStatusOf` 로만 확인했고 TASK-0a 스텁의 동작은 단언하지 않았다. 외부 호스트 차단은 바꾸기 전 `fetch` 를 가짜로 두고 호출을 세어 확인해 실제 네트워크로 나가지 않는다.<br>게이트 `corepack pnpm test test/acceptance integration_test/acceptance` → `Test Files 5 passed (5)`·`Tests 44 passed (44)` | skip: worktree 라 graphify MCP 미사용. 신규 파일 `web-modules.ts`·`fetch-swap.ts` 2개이고 기존 export 변경이 없어 fan-in 대상이 없다. `support-web.test.ts` 는 시험 파일이라 export 가 없다 | 여덟 곳을 틀리게 바꿔 빨간불을 봤고 네 번에 나눠 돌렸다. (1) `renderToHtml` 이 빈 문자열을 돌려줌: HTML 시험만 `expected '' to be '<p data-ux-key="greeting">초기 이름</p>'` 로 실패했다. (2) `stubFetchOffline` 이 거부하지 않고 응답을 돌려줌: 오프라인 시험만 `promise resolved "Response { status: 200, … }" instead of rejecting` 으로 실패했다. (3) `stubFetchPending` 이 바로 풀림: 대기 시험만 `expected true to be false` 로 실패했다((1)(2)(3)은 한 번에 적용해 서로 다른 시험이 각자 실패하는 것을 봤다). (4) `fetchFromOpenReport` 가 본문 대신 `{}` 를 넘김: 입력 전달 시험만 `expected {} to deeply equal { product: 'luck-deep', …(1) }` 로 실패했다. (5) 상태 코드를 무시하고 `Response.json(result)` 만 돌려줌: 응답 시험만 `expected 200 to be 409` 로 실패했다. (6) 허용 호스트를 `hostname !== "localhost"` 로 좁혀 127.0.0.1 도 막음: 허용 시험만 `TypeError: 외부 주소로는 보내지 않는다: http://127.0.0.1:8787/` 로 실패했다((4)(5)(6)도 한 번에 적용). (7) 허용 판정을 `startsWith("localhost")` 로 느슨하게 바꿈: 차단 시험만 `expected [ 'rejected', 'fulfilled' ] to deeply equal [ 'rejected', 'rejected' ]` 로 실패했고 `localhost.example.com` 이 새는 것을 물었다. (8) 차단 조건을 `if (false)` 로 바꿈: 차단 시험만 `expected [ 'fulfilled', 'fulfilled' ] to deeply equal [ 'rejected', 'rejected' ]` 로 실패했다. 새 시험 7개가 모두 한 번 이상 빨개졌고 매번 되돌린 뒤 44개 통과로 돌아왔다. `stubFetchPending.release` 의 `clone()` 제거와 상대 주소를 `http://localhost` 기준으로 푸는 부분을 틀리게 바꾸는 변이는 돌리지 않았다. 되돌리기에 `git stash` 를 쓰지 않았다 | - 테스트: `integration_test/acceptance/open-to-unlock/support-web.test.ts` ← V 범위 밖(지원 모듈 약속 확인) — 케이스 7개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 합계 1 이라 여섯은 결함 종류에 안 든다. 경계값은 `localhost.example.com` 처럼 `localhost` 로 시작하는 외부 이름을 막는 호스트 일치 경계다. 나머지 여섯은 TC-open-to-unlock-008·013·014·015·016 이 기대는 도구의 약속이다. 각각 위 변이로 다른 시험이 못 잡는 고장을 혼자 잡는 것을 확인하고 남겼다<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개. 지원 모듈 약속 확인이라 V 직접 대응은 없다. 3절이 적은 시험 5개에서 둘 늘었다. `openReport` 응답은 입력 전달과 상태 코드 JSON 응답으로 나눴다. 변이 (4)와 (5)가 각자 하나만 빨갛게 했다. 외부 호스트 차단은 거부와 통과로 나눴다. 거부 시험의 "원래 fetch 호출 0회" 부정 단언에 통과 시험이 양성 대조 짝이고 변이 (6)과 (7)이 각자 하나만 빨갛게 했다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | | | | |

## N. Notes

- 착수 지점: 71d026c

### 지원 모듈 설계 (TASK-0b 가 가져다 쓰는 약속)

모든 지원 모듈은 `integration_test/acceptance/open-to-unlock/support/` 에 있고 위젯 시험은 `test/acceptance/open-to-unlock/support/shared.ts` 로 가져온다. 이름은 구현 때 바꿔도 되지만 책임과 반환 꼴은 유지한다. apps/web 의 타입은 `import type` 으로만 가져온다.

| 파일 | export | 동작 |
|---|---|---|
| `fixtures.ts` | `FIXTURE_SUBJECTS` | 상품별 subjectId 셋이다. 앞이 표준이다. luck-deep 은 `luck-subject-a`(섹션 3)·`luck-subject-b`(2)·`luck-subject-c`(4)다. match-deep 은 `match-subject-a`(4)·`match-subject-b`(3)·`match-subject-c`(5)다 |
| | `MISSING_SUBJECT_ID` | 리포트가 없는 subjectId(`'no-such-subject'`) |
| | `fixtureReport(product, subjectId)` | 새 사본의 `ReportContent` 를 돌려준다. 상품과 subjectId 가 안 맞으면 null 이다. 섹션 제목은 `<subjectId> 섹션 <n> 제목` 이고 본문은 서로 다른 문장 둘이다. 첫 섹션에는 `"서두름" & '느긋함'` 을 담은 셋째 문장을 더한다. 문장은 전체에서 유일하다 |
| | `allFixtureReports()` | 여섯 개 모두 |
| `report-source-mock.ts` | `fixtureReportContentSource`, `reportContentSourceModule` | `ReportContentSource` 와 `vi.mock` 이 돌려줄 모듈 값 `{ getReportContentSource }` 다. 머리 주석에 시험 파일이 복사할 `vi.mock` 두 줄과 `process.env.TZ` 줄을 적는다 |
| `forbidden.ts` | `splitSentences(body)` | `.`·`!`·`?` 뒤 공백이나 줄바꿈으로 나눈 문장(10자 거르기 전) |
| | `buildForbiddenSentences(reports)` | 10자 이상 문장만 중복 없이 모은다 |
| | `FORBIDDEN_SENTENCES` | 픽스처 여섯 개로 만든 목록 |
| | `htmlToText(html)` | `jsdom` 으로 읽은 텍스트다(엔티티가 풀리고 태그가 빠진다) |
| | `leakedFragments(haystack, forbidden?)` | 원문과 `htmlToText` 결과 둘에서 조각 원문과 JSON 이스케이프 꼴을 찾아 새는 조각 배열을 돌려준다. TC 는 `expect(leakedFragments(x)).toEqual([])` 로 쓴다 |
| `times.ts` | `C`, `HOUR_MS`, `DAY_MS`, `plus(base, { days, hours, minutes, seconds, ms })` | `C = new Date('2026-11-02T10:00:00+09:00')` 다. `plus` 는 새 `Date` 를 돌려준다. `C` 자체는 고치지 않는다 |
| `purchase-rows.ts` | `makePurchaseRecord(overrides)` | 기본은 luck-deep·표준 subjectId·`amount` 9900·결제 확인 C·나머지 null 이다. `id` 는 `purchase-<product>-<subjectId>` 다 |
| | `preOpenPurchase` `openedPurchase` `unconfirmedPurchase` `refundedPurchase` `refundClaimedPurchase` | 위 시드의 한 줄 변형이다. 시각 인자 기본값은 C + 1시간이다 |
| | `makePurchaseTimes(overrides)` | 기본은 luck-deep·시각 모두 null 이다 |
| | `backfilledRow(deployedAt, daysBefore, overrides)` | 결제 확인이 D 보다 n일 앞서고 열람이 D 인 행이다(채우기가 남기는 꼴) |
| | `rowsAroundDeploy(deployedAt)` | `backfilledWithin168h`(D-3일)·`backfilledAfter168h`(D-10일)·`confirmedAtDeploy`(정확히 D)·`confirmedJustAfterDeploy`(D+1ms) 네 행을 담은 객체다 |
| `stubs.ts` | `countingCanceller(result?)` | `{ canceller, calls }` 를 돌려준다. `calls` 는 `{ paymentKey, amount, reason }` 배열이다. 기본 결과는 `{ ok: true }` 다 |
| | `allowAllAccess` `denyAllAccess` | `canView` 가 늘 true 이거나 늘 false 다 |
| `sqlite.ts` | `isWriteSql(sql)` | `insert`·`update`·`delete`·`replace`·`create`·`alter`·`drop` 으로 시작하면 true 다 |
| | `createRecordingD1()` | `{ raw, db, writes }` 를 돌려준다. `db` 는 `raw` 를 감싸 `first`·`run` 이 실행될 때 쓰기 문장 원문을 `writes` 에 남긴다. `batch` 도 그대로 지난다. 시드는 `raw` 로 넣어 기록에 섞이지 않게 한다 |
| | `insertPurchaseRow(d1, row)` | 준 칸만 `insert into purchases (…) values (?1, ?2, …)` 로 넣는다. `paid_at` 등은 원문 문자열 그대로 둔다. 칸 이름은 `/^[a-z_]+$/` 만 받는다. 0005 이후 칸(`opened_at` 등)도 같은 방식으로 넣는다 |
| | `readPurchaseRow(d1, id)` | `select * from purchases where id = ?1` 의 첫 행 또는 null 이다 |
| `temp-store.ts` | `createTempFileStore()` | `{ dir, store, dispose }` 를 돌려준다. `dir` 은 `mkdtemp` 한 임시 디렉터리다. `store` 는 `createFilePurchaseStore(dir)` 다. `dispose` 가 디렉터리를 지운다 |
| `web-modules.ts` | `requireFromWeb`, `React`, `ReactDOMServer`, `renderToHtml(element)` | `createRequire(<저장소 루트>/apps/web/package.json)` 로 빌린 모듈이다. `renderToHtml` 은 `renderToStaticMarkup` 을 부른다 |
| `fetch-swap.ts` | `stubFetch(handler)` | 전역 `fetch` 를 `vi.fn` 으로 바꾼다. 되돌리기는 `vi.unstubAllGlobals()` 다 |
| | `stubFetchOffline()` | `TypeError('Failed to fetch')` 로 reject 한다 |
| | `stubFetchPending()` | `{ fn, release(response) }` 를 돌려준다. 풀어 주기 전까지 끝나지 않는다 |
| | `fetchFromOpenReport(openReport, httpStatusOf)` | 본문을 읽어 `openReport(input, request)` 를 부르고 `Response.json(result, { status: httpStatusOf(result) })` 를 돌려주는 handler 다. `deps` 는 TC 가 클로저로 넘긴다 |
| | `stubFetchBlockExternal()` | 호스트가 `localhost`·`127.0.0.1` 이 아니면 reject 하고 막은 주소를 `blocked` 에 남긴다. 나머지는 원래 `fetch` 로 보낸다 |
| `shared.ts`(test 쪽) | 위 모듈의 재내보냄 | `sqlite.ts` 와 `temp-store.ts` 는 뺀다 |

### TASK-0b 가 알아야 할 환경 사실

확인 결과는 6절에 적힌다. 6절과 다르면 6절이 맞다.

- 루트 시험 파일은 `react`·`react-dom`·`server-only` 를 이름으로 import 하지 못한다. `web-modules.ts` 와 `server-only` 대체 형(batch 1 결과)을 쓴다.
- `.tsx` 는 classic JSX 다. 파일 머리에 pragma 두 줄과 `import { React } from './support/shared'` 를 둔다.
- `afterEach(cleanup)` 을 직접 둔다. `@testing-library/user-event` 는 없어서 `fireEvent` 를 쓴다.
- 새 칸(`opened_at` 등)은 TASK-1 의 0005 이관이 들어온 뒤에 생긴다. 그 전에는 `insertPurchaseRow` 에 새 칸을 넣을 수 없다.
- `vi.mock` 은 시험 파일마다 두 줄을 복사한다. 지원 모듈에서 대신 걸면 호이스팅 순서를 보장하지 못한다.
