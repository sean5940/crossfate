<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: draft
epic-key: result-expectation-gap
task-id: TASK-0b
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 테스트 계획의 자동 TC 32개를 인수 테스트로 쓰고 바꾸기 전 유료 안내 자리 골든을 뽑아 스텁 대상으로 assertion 실패하는지 확인한다

## 판정 요약

- 만드는 것: 인수 테스트 파일 21개(node 15개 · jsdom 6개)와 도우미 파일 4개와 골든 여섯 파일(`__golden__/paid-slot.<상태>.<locale>.html`). TC 32개를 모두 `it` 이름 앞머리 TC-ID 로 쓰고 TASK-0a 스텁 위에서 assertion 실패로만 red 가 되게 한다. 골든은 이 base 의 실제 결과 페이지를 세 구매 상태 × `ko`·`en` 으로 렌더해 뽑는다. 뽑는 코드 전문은 3.1 절에 있다.
- 지금 판정할 것(task V·테스트 계획과 다르게 가거나 근거 없이 정한 곳):
  1. 골든 조각의 정의가 테스트 계획 TC-008 문장("`ux.open_to_unlock.01.` Key 요소를 모두 담는 가장 작은 공통 조상의 `outerHTML`")과 다르다. 이 base 의 `Paywall` 은 형제 둘(`section#paywall` 과 고정 구매 바)을 내는 fragment 이고 연 구매 때는 `ReportArea` 뒤에 `PurchaseReceipt` 형제가 붙는다. 공통 조상 하나의 `outerHTML` 에는 이 형제들이 빠져서 새 `01.paid_slot` 의 자식 HTML 과 견줄 때 영구 불일치가 난다. 그래서 골든은 "리포트 자리 시작 요소부터 그 뒤 첫 `details`(계산 근거) 형제 직전까지 연속 형제들의 `outerHTML` 이음"으로 한다. 시작 요소는 사지 않음이 `section#paywall` 이고 열기 전·연 구매가 `[data-ux-key="ux.open_to_unlock.01.report_area"]` 다.
  2. 이 base 는 `en` 이 꺼져 있다(`apps/web/i18n/config.ts` 의 `LOCALE_SETTINGS.en.enabled` 가 false). `resultPageElement("en", …)` 안의 `withI18nProvider` 는 켜지 않은 로캘이면 던진다. 그래서 시험 파일 머리의 `vi.hoisted(() => { process.env.NEXT_PUBLIC_PREVIEW_LOCALES = "en"; })` 로 검수용 미리보기를 켠다(`config.ts` 41행이 import 때 읽는다). `en` 결과 페이지가 실제로 그려지는지는 확인하지 못했다. batch 2 첫 단계에서 던지면 이 task 는 blocked 다.
  3. `luck-deep` 실판매가가 1000 이라(`packages/narrate/src/products.ts`. TASK-0a 판정 요약 1과 같은 사실) TC-020·022 의 선행 단언 "`LUCK_DEEP_AMOUNT` 는 1000 보다 크다"가 구현 뒤에도 실패한다. 상수 `LUCK_DEEP_AMOUNT` 는 코드에 없어 `products("ko")["luck-deep"].price` 로 읽는다. PO 가 상한이나 가격을 바꾸기 전까지 두 TC 는 red 로 남는다.
  4. 골든은 `READINGS` 가 빈 스텁에서도 뽑아야 하므로 `r-reg-` 결과가 아니라 고정 결과 id `golden-result` 와 고정 입력(생년월일 `1990-05-15` · 성별 `female` · 닉네임 `시험`)으로 뽑는다. 성별이 있어야 사지 않음 조각에 결제 진입이 나온다. 결과 id 는 골든 안에서 `__RESULT_ID__` 로 바꿔 두고 TC-008 이 R_MAIN id 로 되돌려 견준다.
  5. `support/**` 를 고치지 않으므로 페이지 렌더 도우미 · r-reg 리포트 원천 대응(TASK-0d Notes 가 넘긴 일) · 머리 단언 묶음은 `support/` 밖의 새 파일 세 개(`page-render.ts` · `report-source-ids.ts` · `head-checks.ts`)에 둔다.
- 남은 위험: (a) TC-002 는 이달 운세 문장이 Source 에 없어 TASK-5 뒤에도 red 로 남을 수 있다(task N절 3). (b) 입력 목록이 빈 스텁에서 순회 TC 가 빈 순회로 통과하지 않게 선행 단언을 둔다(1절 A4). (c) 골든은 창작자 문맥으로 뽑는다. 소유 쿠키에 따라 `Paywall` 결제자 이름 칸 초기값이 달라지기 때문이다. (d) 연 구매 영수증 날짜가 TZ 에 기대는지 모른다. `TZ=UTC` 와 `TZ=Asia/Seoul` 로 두 번 뽑아 바이트를 견준다. (e) `typecheck`·`lint` 는 이 test 경로를 보지 않아 타입 오류를 못 잡는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `luck-deep` 실판매가 1000 이 테스트 결제 상한 1000 과 같아 TC-020·022 가 구현 뒤에도 red | PO (ADR-0018 N절 상류 확인 요청) | 상한을 가격 미만으로 고치거나 가림 방식을 바꾼다. 결정 전에는 두 TC 가 red 로 남는다 |
| `en` 로캘이 꺼져 있고 미리보기 환경변수로 그려지는지 미확인 | batch 2 워커 확인 뒤 사람 | 던지면 이 task 를 blocked 로 두고 `en` 을 켜는 task 나 TC 변경을 상류에 올린다 |
| 골든 조각 정의가 테스트 계획 TC-008 문장과 다름(연속 형제 이음) | 사람(테스트 계획 소유) | 이 정의를 받거나 테스트 계획을 고친다 |
| TC-002 가 이달 운세 문장 부재로 TASK-5 뒤에도 red | 사람 (INDEX N절 상류 확인 요청 1) | 이달 운세 신설 CR 이나 요약 줄 수 변경 CR |

## 1. 가정·전제

- A1: `apps/web/**` · `packages/**` · CI · `vitest.config.ts` · `support/**` 를 고치지 않는다(V5). 구현 코드 본문을 오라클로 쓰지 않고 TASK-0a 스텁의 export 이름·타입과 ADR 시그니처(`context/TASK-0a.md` 2절)만 본다. 시험 안에서 구현 전부터 있던 모듈 `@/lib/db/d1` · `@/lib/db/file` · `@/lib/legal` · `@crossfate/narrate` 의 `products` 를 부르는 것은 오라클이 아니라 시험 도구다.
- A2: 모든 TC 이름은 `it("TC-result-expectation-gap-0NN 제목", …)` 꼴이고 제목은 테스트 계획 제목줄을 글자대로 쓴다. 파일 머리에 `// @vitest-environment node` 나 `jsdom` 을 둔다. JSX 를 쓰는 jsdom 파일은 TASK-0d 의 `env.test.tsx` 와 같이 classic 변환 pragma 두 줄과 `React` 가져오기를 둔다.
- A3: red-first 규칙은 다섯이다. (1) 요소 찾기는 `queryAllBy*` 나 `findAllByKey` 와 `expect(길이)` 로 하고 `getBy*`·`findBy*` 를 쓰지 않는다(Testing Library 가 던지는 오류는 `AssertionError` 가 아니다). (2) `waitFor` 콜백 안에는 `expect` 만 둔다. (3) 던질 수 있는 호출은 open-to-unlock 의 `settle` · `describeError` · `found`(`assert-helpers.ts`)로 감싸 `expect(결과.ok).toBe(true)` 로 단언한다. (4) 골든과 JSON 은 읽기 전에 `existsSync` 를 `expect` 한다. (5) `skip` · `todo` · `only` 를 쓰지 않는다.
- A4: 순회 TC 의 선행 단언이다. `READINGS` 를 도는 TC(002 · 009 · 013 · 023 · 025 · 026)와 `R_MAIN` 을 쓰는 TC 는 맨 처음 `expectFixturesReady()`(head-checks.ts)를 부른다. 이 함수는 `READINGS.length >= 32`(ADR-0019 계약)와 `R_MAIN` · `R_SECOND` · `k1` · `k2` 가 null 이 아님을 단언한다. 스텁에서는 입력 목록이 비어 여기서 assertion 실패가 난다.
- A5: 공통 머리 단언(`expectKeysMatchRegistry()` · `expectLayoutMessages(locale)` · `expectReactionMessages(locale)`)은 TC 본문 맨 앞에서 부른다. 파일 머리에서 최상위 `expect` 를 부르면 수집 오류가 되어 assertion 실패가 아니게 된다.
- A6: `vi.mock` 은 호이스팅 때문에 도우미가 대신 걸 수 없다. 각 파일이 `page-render.ts` 머리 주석의 줄을 복사한다(4.3 절). `server-only` 는 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 로 푼다.
- A7: 시간대를 정하지 않는다. 시각은 오프셋이 붙은 ISO 문자열로 만든다.
- A8: 새 화면을 띄우지 않으므로 컨테이너 대안 검토 대상이 아니다. 결함 수정 task 도 아니다.
- A9: 무인 실행이라 판정 요약 1~5 는 가장 관습적인 쪽으로 정했다.

## 2. 영향 파일

신규 파일뿐이다. `test/acceptance/result-expectation-gap/` · `integration_test/acceptance/result-expectation-gap/` · `support/` · `env.test.*` 는 이미 있고(TASK-0d. Glob 으로 확인) `__golden__/` 만 새로 만든다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/result-expectation-gap/page-render.ts` | 신규 | 결과 페이지 렌더 도우미(성별이 있는 `@/lib/db` 대체 · 컨텍스트별 쿠키 맞추기 · `resultPageElement` 렌더 · 조각 정규화) | read |
| `integration_test/acceptance/result-expectation-gap/report-source-ids.ts` | 신규 | `r-reg-*` 결과 id 에서 open-to-unlock 가짜 리포트로 가는 `report-content-source` 대응과 금지 목록 | read |
| `integration_test/acceptance/result-expectation-gap/head-checks.ts` | 신규 | Key 레지스트리 상수 29개와 `expectKeysMatchRegistry` · `expectLayoutMessages` · `expectReactionMessages` · `expectFixturesReady` | read |
| `integration_test/acceptance/result-expectation-gap/ops-conversion-rows.ts` | 신규 | TC-020·022 가 쓰는 `sqliteD1()` 결과·구매 픽스처 만들기 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html` | 신규 | TC-008 골든 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.locked.ko.html` | 신규 | TC-008 골든 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.opened.ko.html` | 신규 | TC-008 골든 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.en.html` | 신규 | TC-008 골든 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.locked.en.html` | 신규 | TC-008 골든 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.opened.en.html` | 신규 | TC-008 골든 | read |
| `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` | 신규 | TC-008 과 골든 모양 `env:` 확인 | read |
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts` | 신규 | TC-001·003 | read |
| `integration_test/acceptance/result-expectation-gap/page-content.test.ts` | 신규 | TC-002·009 | read |
| `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts` | 신규 | TC-006·007 | read |
| `integration_test/acceptance/result-expectation-gap/page-creator-only.test.ts` | 신규 | TC-028·033 | read |
| `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` | 신규 | TC-035 | read |
| `test/acceptance/result-expectation-gap/folded-sections.test.tsx` | 신규 | TC-004·005 | read |
| `test/acceptance/result-expectation-gap/loading-indicator.test.tsx` | 신규 | TC-023 | read |
| `test/acceptance/result-expectation-gap/reaction-save.test.tsx` | 신규 | TC-010·011 | read |
| `test/acceptance/result-expectation-gap/reaction-pending-error.test.tsx` | 신규 | TC-014·015 | read |
| `test/acceptance/result-expectation-gap/reaction-offline-clear.test.tsx` | 신규 | TC-016·017 | read |
| `test/acceptance/result-expectation-gap/reaction-reopen.test.tsx` | 신규 | TC-034 | read |
| `integration_test/acceptance/result-expectation-gap/reaction-store.test.ts` | 신규 | TC-012 | read |
| `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts` | 신규 | TC-013·027 | read |
| `integration_test/acceptance/result-expectation-gap/reaction-delete.test.ts` | 신규 | TC-018 | read |
| `integration_test/acceptance/result-expectation-gap/ops-reaction-tally.test.ts` | 신규 | TC-019 | read |
| `integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts` | 신규 | TC-020·021 | read |
| `integration_test/acceptance/result-expectation-gap/ops-conversion-before.test.ts` | 신규 | TC-022 | read |
| `test/acceptance/result-expectation-gap/selection-golden.test.ts` | 신규 | TC-024·026 (node 환경) | read |
| `integration_test/acceptance/result-expectation-gap/korean-style.test.ts` | 신규 | TC-025 | read |
| `integration_test/acceptance/result-expectation-gap/privacy-item.test.ts` | 신규 | TC-029 | read |
| `.planning/epics/result-expectation-gap/impl/TASK-0b.md` | 신규(이 문서) | 승인 뒤 6절만 워커가 채운다 | read |

읽는 파일(고치지 않는다): `apps/web/app/[locale]/result/[id]/page.tsx` · `apps/web/components/Paywall.tsx` · `apps/web/components/open-step/refund-policy-page.tsx` · `apps/web/i18n/config.ts` · `apps/web/lib/db/{d1,file,types}.ts` · `apps/web/lib/__tests__/sqliteD1.ts` · TASK-0a 스텁(export 이름·타입만) · open-to-unlock 지원 `integration_test/acceptance/open-to-unlock/support/*` · TASK-0d 지원 `support/*`.

**손대지 말 것**: `support/**` 전부와 `env.test.ts(x)`(TASK-0d). open-to-unlock 인수 테스트와 지원 모듈(import 만 한다). `apps/web/**` · `packages/**` · `.github/**` · `vitest.config.ts` · `package.json`. `apps/web/server/results/__fixtures__/selection-base.json`(TASK-1 이 만든다. TC-024·026 은 읽기만 한다).

## 3. Commit 로드맵

한 batch 는 1 책임 1 commit 이다. 파일은 5개 이하로 두고 추가분이 200줄을 넘으면 TC 하나씩 batch 로 나눈다. 모든 batch 의 검증은 두 명령이다. (가) `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap`. (나) `corepack pnpm exec vitest run test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 를 맨 명령으로 돌려 그 batch 의 TC 가 4.2 표대로 `AssertionError` 로만 실패하고 수집·변환 오류가 0이며 `env:` 와 TASK-0d 테스트는 통과함을 본다(실패가 정상).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 페이지 렌더·리포트 원천·머리 단언 도우미 | `page-render.ts` · `report-source-ids.ts` · `head-checks.ts` (모두 `integration_test/acceptance/result-expectation-gap/`) | (가). 도우미뿐이라 테스트가 없다. 임시 확인 파일 하나로 import 와 `resultPageElement("ko", "golden-result")` 렌더가 던지지 않는지 본 뒤 지운다 |
| 2 | `ko` 골든 세 파일과 뽑기 확인 | `__golden__/paid-slot.{unpurchased,locked,opened}.ko.html` | 3.1 절차. 시작할 때 `en` 렌더 가능 여부를 먼저 본다(안 되면 blocked 보고). `TZ=UTC` 와 `TZ=Asia/Seoul` 로 두 번 뽑아 바이트가 같다. (가) |
| 3 | `en` 골든 세 파일과 TC-008 | `__golden__/paid-slot.{unpurchased,locked,opened}.en.html` · `paid-slot-golden.test.ts` | (가) · (나)(TC-008 은 red 이고 `env:` 골든 모양은 통과). V3 의 `git diff --stat` 출력이 비어 있다 |
| 4 | 본문 배치와 접힘 처음 상태 | `page-order.test.ts` (TC-001·003) | (가) · (나) |
| 5 | 운세 요약 줄과 반응 항목 구성 | `page-content.test.ts` (TC-002·009) | (가) · (나) |
| 6 | 유료 안내 자리 위치와 열기 전 누출 | `page-paid-slot.test.ts` (TC-006·007) | (가) · (나) |
| 7 | 다른 브라우저 응답과 재열기 상태 | `page-creator-only.test.ts` (TC-028·033) | (가) · (나) |
| 8 | 접힘 밖 덩어리 수 | `page-chunks.test.ts` (TC-035) | (가) · (나) |
| 9 | 접힘 조작과 불러오는 중 표시(widget) | `folded-sections.test.tsx` (TC-004·005) · `loading-indicator.test.tsx` (TC-023) | (가) · (나) |
| 10 | 반응 저장과 덮어쓰기(widget) | `reaction-save.test.tsx` (TC-010·011) | (가) · (나) |
| 11 | 반응 진행 중 표시와 서버 오류(widget) | `reaction-pending-error.test.tsx` (TC-014·015) | (가) · (나) |
| 12 | 오프라인과 취소 실패(widget) | `reaction-offline-clear.test.tsx` (TC-016·017) | (가) · (나) |
| 13 | 지운 뒤 다시 열기(widget) | `reaction-reopen.test.tsx` (TC-034) | (가) · (나) |
| 14 | 저장소 세 구현 동치 | `reaction-store.test.ts` (TC-012) | (가) · (나) |
| 15 | 항목 키 대응과 다른 브라우저 요청 거부 | `reaction-api.test.ts` (TC-013·027) | (가) · (나) |
| 16 | 결과 지우기와 반응 연동 | `reaction-delete.test.ts` (TC-018) | (가) · (나) |
| 17 | 반응 집계 | `ops-reaction-tally.test.ts` (TC-019) | (가) · (나) |
| 18 | 전환 대조와 결과당 한 번 | `ops-conversion-rows.ts` · `ops-conversion.test.ts` (TC-020·021) | (가) · (나) |
| 19 | 화면 변경 전 기간 같은 정의 | `ops-conversion-before.test.ts` (TC-022) | (가) · (나) |
| 20 | 판정·출처 자리 골든 | `selection-golden.test.ts` (TC-024·026) | (가) · (나) |
| 21 | 한국어 문체 규칙 | `korean-style.test.ts` (TC-025) | (가) · (나) |
| 22 | 처리방침 반응 기록 항목 | `privacy-item.test.ts` (TC-029) | (가) · (나) |
| 23 | 전체 대조 | `.planning/epics/result-expectation-gap/impl/TASK-0b.md` 6절 기록만 | 4.1 절 V1·V2·V4·V5 명령 전부. 요약과 TC 별 결과·사유 표를 PR 본문용으로 6절에 옮긴다 |

제품 코드를 새로 쓰거나 고치지 않는다. batch 4~22 의 검증 칸에 적은 테스트 파일이 곧 그 batch 의 포함 파일이다.

### 3.1 골든 뽑기(batch 2·3)

**방식.** 임시 vitest 파일 `test/acceptance/result-expectation-gap/golden-extract.tmp.test.ts`(node 환경)를 만들어 한 번 돌리고 `git add` 뒤 `git rm -f` 로 지운다. 환경변수로 켜지는 영구 파일은 `skip` 이 생겨서 쓰지 않는다. 각 골든 머리 주석이 이 절을 가리킨다.

**뽑는 코드 전문.**

```ts
// @vitest-environment node
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { it, vi } from "vitest";
vi.hoisted(() => { process.env.NEXT_PUBLIC_PREVIEW_LOCALES = "en"; });
// page-render.ts 머리 주석의 vi.mock 줄을 그대로 복사한다
import { GOLDEN_RESULT_ID, normalizeSlotHtml, renderResultHtml, useRenderContext } from "../../../integration_test/acceptance/result-expectation-gap/page-render";
import { creatorContext } from "../../../integration_test/acceptance/result-expectation-gap/support/browser-context";
import { purchaseStoreFor, useStore } from "../../../integration_test/acceptance/result-expectation-gap/support/store-swap";

const STATES = ["unpurchased", "locked", "opened"] as const;
const SELECTOR = {
  unpurchased: "section#paywall",
  locked: '[data-ux-key="ux.open_to_unlock.01.report_area"]',
  opened: '[data-ux-key="ux.open_to_unlock.01.report_area"]',
} as const;
const PURCHASE = { unpurchased: "none", locked: "before-open", opened: "opened" } as const;

it.each(["ko", "en"] as const)("골든 뽑기 %s", async (locale) => {
  const sha = execSync("git rev-parse HEAD").toString().trim();
  const mainBase = execSync("git merge-base origin/main origin/epic/result-expectation-gap").toString().trim();
  for (const state of STATES) {
    useStore(purchaseStoreFor(PURCHASE[state], GOLDEN_RESULT_ID));
    useRenderContext(creatorContext(GOLDEN_RESULT_ID), GOLDEN_RESULT_ID);
    const doc = new JSDOM(await renderResultHtml(locale, GOLDEN_RESULT_ID)).window.document;
    const start = doc.querySelector(SELECTOR[state]);
    if (!start) throw new Error(`시작 요소 없음 ${state} ${locale}`);
    const parts: string[] = [];
    for (let el: Element | null = start; el && el.tagName !== "DETAILS"; el = el.nextElementSibling) parts.push(el.outerHTML);
    const body = normalizeSlotHtml(parts.join(""), GOLDEN_RESULT_ID);
    const head = `<!--\n뽑은 커밋 sha: ${sha}\nepic root 가 갈라진 main 커밋: ${mainBase}\n선택자: ${SELECTOR[state]} 부터 그 뒤 첫 DETAILS 형제 직전까지 연속 형제 outerHTML 이음\n결과 id: ${GOLDEN_RESULT_ID} (골든 안에서는 __RESULT_ID__)\n상태: ${state} 로캘: ${locale}\n뽑는 코드: .planning/epics/result-expectation-gap/impl/TASK-0b.md 3.1\n-->\n`;
    mkdirSync("test/acceptance/result-expectation-gap/__golden__", { recursive: true });
    writeFileSync(`test/acceptance/result-expectation-gap/__golden__/paid-slot.${state}.${locale}.html`, head + body + "\n");
  }
}, 120_000);
```

**규칙.**

1. 뽑기 직전 HEAD 는 base `896659e` 위에 batch 1 커밋만 얹은 상태다. 결과 페이지 몸체는 바뀌지 않았다.
2. `normalizeSlotHtml(html, id)` 는 결과 id 를 `__RESULT_ID__` 로 바꾸고 `paid_checkout_entry` 속성 하나를 지우고 React `useId` 꼴을 `__ID__` 로 바꾼다. TC-008 이 같은 함수를 쓴다.
3. `TZ=UTC` 와 `TZ=Asia/Seoul` 로 각각 돌려 여섯 파일이 바이트까지 같을 때만 채택한다. 다르면 영수증 날짜가 TZ 에 기대는 것이므로 상류에 올린다.
4. 뽑은 뒤 확인한다. 여섯 파일이 비지 않았다. `locked` 와 `opened` 조각에 `ux.open_to_unlock.01.` Key 가 하나 이상 있다. `unpurchased` 조각에 `<form` 이 있다(정확한 요소는 `CheckoutForm` 을 읽고 batch 2 에서 정한다).

## 4. 검증 매핑

### 4.1 V 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 23 | static | `rg -o --no-filename "TC-result-expectation-gap-[0-9]{3}" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap \| sort -u` 가 frontmatter `authors` 의 32개 ID 와 같다(030·031·032 는 없다). 같은 두 경로에서 `rg -n "(it\|test)\(\s*[\"'\`]TC-result-expectation-gap-"` 로 센 줄이 TC 수와 맞고 TC-ID 가 이름 앞머리 밖에 있는 줄이 0건이다. widget·골든 TC(004·005·008·010·011·014·015·016·017·023·024·026·034)는 `test/acceptance/` 아래이고 나머지는 `integration_test/acceptance/` 아래다 | `rg -o --no-filename "TC-result-expectation-gap-[0-9]{3}" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap | sort -u` 가 frontmatter `authors` 의 32개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고, oracle 이 widget·golden 인 TC 는 `test/acceptance/`, integration 인 TC 는 `integration_test/acceptance/` 아래다(테스트 계획 2·3절 oracle 과 같다). <!-- style-exempt: task V 원문 인용 --> |
| V2 | 4~8, 14~22 | integration | node 환경 TC 22개(001·002·003·006·007·008·009·012·013·018·019·020·021·022·024·025·026·027·028·029·033·035)를 4.2 표의 맨 명령으로 돌려 TC 마다 첫 실패 단언과 사유를 표로 옮긴다. 수집·변환 오류 0 · skip 0 · `ENOENT`·`SyntaxError`·SQL 오류 0 이다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 에서 돌리면 모듈 import·수집·변환 오류가 0건이고 skip 이 0건이다. 32개 TC 가 모두 실패하고 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. `ENOENT`·`SyntaxError`·SQL 오류로 끝나는 것은 assertion 실패가 아니다. 승인된 테스트 계획은 `baseline: green` 을 단 TC 가 없으므로 처음부터 green 인 TC 를 이 task 에서 예외로 풀지 않는다. 대조군 단언으로 assertion 실패가 되게 고칠 수 없는 TC 가 있으면 그 TC 와 통과 까닭을 PR 본문에 적고 S3 테스트 계획을 고칠 상류 결함으로 돌려 이 task 를 blocked 로 둔다. 앞 에픽 인수 TC 는 기준 커밋과 이 PR 에서 결과가 같다. vitest 요약과 TC 별 결과·사유 표가 PR 본문에 있다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 9~13 | widget | jsdom TC 10개(004·005·010·011·014·015·016·017·023·034)를 같은 맨 명령으로 돌려 표에 옮긴다. 앞 에픽 인수 TC 와 `env:` 테스트의 결과는 기준 커밋(`896659e`)과 같다. 기준 커밋에서 이미 실패하는 open-to-unlock 3건(`support-ux-copy` · `consent-record` · `support-ux-registry`. TASK-0d 6절 기록)이 같은 3건인지 대조한다 | V2 문구와 같음(위 행 원문) <!-- style-exempt: task V 원문 인용 --> |
| V3 | 2·3 | integration | `paid-slot-golden.test.ts` 의 TC-008(여섯 경우와 한 글자 바꾼 사본 대조)과 `env:` 케이스 하나("골든 여섯 파일이 있고 비지 않았다. 머리 주석에 sha · 갈라진 main 커밋 · 선택자 · 결과 id 가 있다. `locked`·`opened` 조각에 `ux.open_to_unlock.01.` Key 가 하나 이상 있고 `unpurchased` 조각에 `<form` 이 있다") | `__golden__/paid-slot.<상태>.<locale>.html` 여섯 파일이 있고 머리 주석에 뽑은 커밋 sha·epic root 가 갈라진 main 커밋·선택자·결과 id 가 있다. 여섯 파일이 비지 않았고 열기 전·연 구매 조각에 `ux.open_to_unlock.01.` Key 가 하나 이상, 사지 않음 조각에 기존 결제 진입 요소가 있다. 결과 페이지 몸체가 이 PR base 에서 main 과 같음을 `git diff --stat <갈라진 main 커밋> origin/epic/result-expectation-gap -- 'apps/web/app/[locale]/result/[id]/page.tsx'` 가 비어 있는 것으로 보인다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 3 | static | `git diff --stat f5662a4058d7f2c23a48933848804d98dc6cd92d origin/epic/result-expectation-gap -- 'apps/web/app/[locale]/result/[id]/page.tsx'` 출력이 비어 있다. 갈라진 main 커밋은 `git merge-base origin/main origin/epic/result-expectation-gap` 로 다시 구한다(이 문서를 쓸 때 값은 `f5662a4`. 출력 0줄 확인) | V3 문구와 같음(위 행 원문) <!-- style-exempt: task V 원문 인용 --> |
| V4 | 23 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 하나가 다섯 게이트를 순서대로 돈다. 따로 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 출력의 파일 목록에서 `acceptance` 가 든 경로 0개를 센다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다. <!-- style-exempt: task V 원문 인용 --> |
| V5 | 23 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 의 경로가 `test/acceptance/result-expectation-gap/` 나 `integration_test/acceptance/result-expectation-gap/` 접두어(단 `support/` 0건)이거나 `.planning/epics/result-expectation-gap/impl/TASK-0b.md` 뿐이다. `git status --porcelain` 에 임시 파일 `golden-extract.tmp.test.ts` 가 없다. Product 저장소에 쓴 파일이 0개다 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `test/acceptance/result-expectation-gap/**`·`integration_test/acceptance/result-expectation-gap/**`(지원 모듈 `support/**` 제외)와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-0b.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다. <!-- style-exempt: task V 원문 인용 --> |

### 4.2 TC 별 red 확인표

스텁 위에서 첫 실패 단언과 우연 통과 방지책이다. "선행"은 A4 의 `expectFixturesReady()` 다. 맨 명령은 3절 (나)와 같다.

| TC | 파일 (batch) | 스텁에서 첫 실패 | 우연 통과 방지·대조군 |
|---|---|---|---|
| 001 | page-order (4) | 선행 | `01.result_body` 가 하나라는 `expect(길이).toBe(1)` 을 먼저 둔다. 로캘별 렌더는 `settle` 로 감싼다 |
| 002 | page-content (5) | 선행 | 결과별 줄 수 3 단언이 빈 순회로 통과하지 않게 선행을 둔다. `pickFortuneSummary` 손 입력 (가)(나)(다)는 스텁이 `{lines: [], short: false}` 라 (가) 에서 실패한다 |
| 003 | page-order (4) | 선행 | `aria-expanded="false"` 목록이 빈 배열로 통과하지 않게 `02.section_toggle` 개수를 `assembleResultBody` 의 `sections.length` 와 견주고 1 이상도 단언한다 |
| 004 | folded-sections (9) | `queryAllByRole("button")` 길이 3 | 스텁 `<></>` 라 0 이다. 처음 "세 본문이 보이지 않음"은 요소가 없어도 통과하므로 본문 요소 존재 단언을 먼저 둔다 |
| 005 | folded-sections (9) | 같음 | 네트워크 호출 0 단언은 단독으로 통과하므로 B 본문이 보인다는 단언을 앞에 둔다 |
| 006 | page-paid-slot (6) | 선행 | `01.paid_checkout_entry` 가 정확히 하나라는 단언과 골든 파일 `existsSync` 단언을 둔다 |
| 007 | page-paid-slot (6) | 선행 | 금지 목록 0건 단언은 빈 목록에서 통과하므로 `R_SECOND` 대조(본문에 금지 문자열이 보임)와 `FORBIDDEN_SENTENCES.length > 0` 단언을 앞에 둔다 |
| 008 | paid-slot-golden (3) | `01.paid_slot` 요소 수 1 (base 페이지에는 이 Key 가 없다) | 골든 `existsSync` 와 한 글자 바꾼 사본 불일치 단언은 단독으로 통과하므로 `paid_slot` 존재 단언을 먼저 둔다 |
| 009 | page-content (5) | 선행 | `pickReactionItems` 손 입력 길이 3 이 3개여야 하나 스텁 `[]` 라 실패한다 |
| 010 | reaction-save (10) | 선행 | 응답 전 `aria-pressed="false"` 는 단독으로 통과하므로 버튼 존재 단언을 먼저 둔다 |
| 011 | reaction-save (10) | 선행 | 같음 |
| 012 | reaction-store (14) | 저장 뒤 `listReactionRows()` 길이 1 (스텁 `[]`) | D1 은 이관 0006 이 있어 표가 있으므로 `pragma` 와 제약 단언은 통과한다. 저장 단언을 `pragma` 단언보다 앞에 둔다 |
| 013 | reaction-api (15) | 선행 | 저장 응답 200 `saved` 를 기대한다(스텁은 400 `invalid_input`) |
| 014 | reaction-pending-error (11) | 선행 | `aria-busy` 단언 앞에 버튼 존재 단언을 둔다. 리듀서 대조는 스텁(state 그대로)과 같은 값이 나올 수 있으므로 `phase: 'idle'` 입력이 `loading` 으로 가는 단언을 함께 둔다 |
| 015 | reaction-pending-error (11) | 선행 | 스텁 `failNext` 가 빈 몸체라 500 이 안 난다. 버튼 존재 단언을 먼저 둔다 |
| 016 | reaction-offline-clear (12) | 선행 | 처리기 호출 0 단언은 단독으로 통과하므로 버튼 존재 단언을 먼저 둔다 |
| 017 | reaction-offline-clear (12) | 선행 | seed 1건 그대로 단언은 단독으로 통과하므로 눌린 버튼(`aria-pressed="true"`) 단언을 먼저 둔다 |
| 018 | reaction-delete (16) | 저장 직후 `listReactionRows()` 길이 3 (스텁 `[]`) | 지운 뒤 `listReactions(X)` 가 `{}` 인 단언은 스텁도 통과하므로 저장 직후 단언과 Y 값·시각 보존 단언이 막는다 |
| 019 | ops-reaction-tally (17) | 저장 뒤 `listReactionRows()` 길이 | `parsePeriod(E, S)` 이 throw 해야 하나 스텁은 던지지 않으므로 이쪽도 실패한다 |
| 020 | ops-conversion (18) | `LUCK_DEEP_AMOUNT > 1000` (현재 가격 1000) | 가격 문제가 풀려도 `isTestPayment` 첫 케이스 `true` 에서 스텁 `false` 로 실패한다 |
| 021 | ops-conversion (18) | `computeConversion` 의 `results` 1 (스텁 0) | 둘째 호출 `ratePercent` null 은 스텁도 통과하므로 첫 호출 단언이 먼저다 |
| 022 | ops-conversion-before (19) | 가격 선행 단언 | `result_reactions` 부재 단언(`sqliteD1UpTo(5)`)은 base 에서 통과하므로 `results` 10 단언이 막는다 |
| 023 | loading-indicator (9) | `01.loading_indicator` 요소 수 1 (base `loading.tsx` 는 `LoadingScreen`) | `Loading.length` 0 은 단독으로 통과한다 |
| 024 | selection-golden (20) | `existsSync(selection-base.json)` | `SELECTION_FIXTURE_INPUTS` 길이 32 이상 단언도 선행으로 둔다 |
| 025 | korean-style (21) | `STYLE_RULES_KO.length > 0` | `listKoreanResultSentences()` 가 빈 배열이어서 "위반 글 수 0"이 통과하지 않게 목록 길이 단언을 둔다 |
| 026 | selection-golden (20) | 024 와 같음 | 같음 |
| 027 | reaction-api (15) | 403 `forbidden` (스텁 400) | `saveReaction` 호출 0회 단언은 통과하므로 대조군(창작자 200 `saved`)이 막는다 |
| 028 | page-creator-only (7) | 선행. 창작자 렌더에 `03.reaction_list` 있음 | 다른 브라우저의 "03.* 0개 · `aria-pressed` 0개"는 통과하므로 창작자 대조군을 맨 앞에 둔다 |
| 029 | privacy-item (22) | `result-reaction-privacy.json` 의 `existsSync` | `04.reaction_privacy_item` 정확히 하나 단언도 base 페이지에서 0 이라 실패한다 |
| 033 | page-creator-only (7) | 선행 | 대조(`listReactions` throw) 경우의 "오류 없이 렌더"는 base 페이지도 통과하므로 `k1` 눌림 단언이 막는다 |
| 034 | reaction-reopen (13) | 선행 | 서버 렌더 `aria-pressed="false"` 는 통과하므로 첫 클릭 뒤 `03.reaction_saved` 존재 단언을 먼저 둔다 |
| 035 | page-chunks (8) | `01.result_body` 수 1 | 덩어리 수 5 이하는 값 0 으로 통과하므로 (1) 창작자 4 · 다른 브라우저 3 단언을 먼저 둔다. 스텁은 `RESULT_BODY_CHUNK_ELEMENTS` 를 이미 내므로 그 상수 단언은 통과하고 `result_body` 없음이 첫 실패다 |

끝내 assertion 실패로 못 바꾼 TC 는 없다. 워커가 `AssertionError` 가 아닌 사유로 끝난 TC 를 발견하면 대조군을 더하고 끝내 못 바꾸면 PR 본문에 적고 blocked 로 둔다.

### 4.3 도우미와 머리 복사 블록

쓰는 export 이름은 Grep 으로 확인한 실제 이름이다. `html-reading`(`parseHtml` · `findByKey` · `findAllByKey` · `isBefore` · `isHidden` · `childKeys` · `textsByKey` · `attributeValues` · `countByKeyPrefix`) · `copy`(`LAYOUT_KO` · `LAYOUT_EN` · `REACTION_KO` · `PRIVACY_KO` · `diffCopy`) · `reading-fixture`(`createReadingSource` · `useReadingSource` · `readingSourceModule` · `loadReadings` · `pickRepresentatives`) · `browser-context`(`creatorCookieHeaderFor` · `creatorContext` · `otherBrowserContexts` · `useBrowserContext` · `requestCookieModule` · `useOwnerSecret`) · `store-swap`(`useReactionStore` · `reactionStoreModule` · `spyListReactions` · `purchaseStoreFor` · `useStore` · `holderPurchaseStoreModule` · `FORBIDDEN_SENTENCES`) · `reaction-bridge`(`createReactionBridge`) · open-to-unlock 의 `registryKey` · `settle` · `describeError` · `found` · `renderToHtmlStream` · `libDbModule` · `nextHeadersSessionModule` · `useSession` · `sessionP` · `fixtureReport` · `FIXTURE_SUBJECTS`. 워커는 import 전에 각 파일의 `export` 줄을 한 번 더 확인한다.

새 도우미 세 파일의 역할이다.

- `page-render.ts`: `GOLDEN_RESULT_ID` (`"golden-result"`) · `pageLibDbModule`(page-env 의 `libDbModule` 을 펼치고 `store().getReading` 만 `{ id, nickname: "시험", input: { date: "1990-05-15", gender: "female" }, createdAt: "2026-09-06T00:00:00.000Z" }` 로 바꾼 값) · `sessionForContext(ctx)`(`BrowserContext.cookie` 문자열을 `name=value; ` 로 쪼개 `BrowserSession` 으로 만든다) · `useRenderContext(ctx, resultId)`(`useBrowserContext(ctx)` 와 `useSession(sessionForContext(ctx))` 와 `useOwnerSecret()`) · `renderResultHtml(locale, id)`(`renderToHtmlStream(await resultPageElement(locale, id))`) · `normalizeSlotHtml(html, id)`. 머리 주석에 복사용 `vi.mock` 줄 전부와 `vi.hoisted` 미리보기 줄을 둔다. next 모듈은 `@/node_modules/next/…` 실제 경로로 건다(open-to-unlock 선례).
- `report-source-ids.ts`: `reportContentSourceModule`(어느 결과 id 든 `fixtureReport("luck-deep", FIXTURE_SUBJECTS["luck-deep"][0])` 를 낸다)과 `LUCK_DEEP_FORBIDDEN`(그 리포트 본문 금지 문장 목록. `buildForbiddenSentences` 재사용).
- `head-checks.ts`: `RESULT_UX_REGISTRY`(brief.md 5.1~5.4 의 `uxkey:` 값 29개를 `uxkey:` 만 떼고 글자 그대로 둔다) · `expectKeysMatchRegistry()`(각 `resultUxKey(screen, element)` 가 레지스트리 항목과 같고 개수가 29이며 `RESULT_BODY_CHUNK_ELEMENTS` 넷이 레지스트리에 있다) · `expectLayoutMessages(locale)` · `expectReactionMessages(locale)`(`diffCopy` 결과가 `[]`) · `expectFixturesReady()`.

머리 복사 블록(정본은 `page-render.ts` 주석)은 `vi.hoisted` 미리보기 · `server-only` · `result-reading-source` · `request-cookie` · `reaction-store` · `purchase-store` · `report-content-source` · `@/node_modules/next/{headers,navigation,cache,og}.js` · `@/lib/db` 순서다. 위젯 파일은 서버 줄 일부만 복사한다. 모든 파일이 `vi.setConfig({ testTimeout: 60_000 })` 를 둔다.

### 4.4 TC 본문 설계 요지

전제·동작·관측은 테스트 계획 글자대로 옮긴다. 아래는 계획에 없는 도구 선택만 적는다.

- 페이지 TC(001·003·006·007·028·033·035): `useStore(purchaseStoreFor(상태, id))` · `useReactionStore(createMemoryReactionStore(seed))` · `useRenderContext(ctx, id)` · `useReadingSource(createReadingSource({}))` 순으로 맞추고 `renderResultHtml` 의 HTML 을 `parseHtml` 로 읽는다. 다른 브라우저 문맥은 `otherBrowserContexts(id)` 셋을 모두 돈다.
- TC-008: `findByKey(doc, "ux.result_expectation_gap.01.paid_slot")` 의 `innerHTML` 에 `normalizeSlotHtml(html, R_MAIN)` 을 적용한 값과 골든 본문(머리 `<!-- … -->` 를 떼고 `__RESULT_ID__` 를 R_MAIN 으로 바꾼 것)을 견준다. 여섯 골든의 `existsSync` 를 먼저 단언한다.
- widget TC(010·011·014~017·034): `createReactionBridge({ store, cookie: () => creatorCookieHeaderFor([R_MAIN]) })` 를 `install()` 하고 `afterEach` 에서 `uninstall()` 과 `cleanup` 을 부른다. `ReactionList` 의 `items` 는 `loadReadings(["ko"])` 의 `R_MAIN` 읽기에서 `pickReactionItems` 로 만든다.
- TC-012: 세 구현에 같은 단언 함수를 한 `it` 안에서 차례로 돌린다(`it.each` 를 쓰지 않는다).
- TC-018: D1 은 `sqliteD1()` 위의 `d1Store(db)` 와 `createD1ReactionStore(db)` 를 쓴다. 파일은 `mkdtempSync` 디렉터리로 `process.chdir` 한 뒤 `vi.resetModules()` 하고 `await import("@/lib/db/file")` 의 `fileStore()` 와 `DATA_DIR` 을 얻어 `createFileReactionStore(DATA_DIR)` 를 만든다. 끝나면 cwd 를 되돌리고 임시 디렉터리를 지운다. 결과 지우기 메서드는 `deleteReading` 이다.
- TC-019~022: 이관 번호는 `apps/web/migrations/*_result_reactions.sql` 파일 이름 앞 숫자를 `readdirSync` 로 읽어 `N − 1` 을 `sqliteD1UpTo` 에 쓴다. 결과 행은 `insert into readings (id, nickname, input, created_at)` SQL 로 `created_at` 을 지정해 넣고(`saveReading` 은 지금 시각만 쓴다) 구매는 `d1Store(db).recordPurchase(…)` 와 `markPurchaseRefunded` 로 만든다. TC-021 은 행을 바로 만든다.
- TC-029: `ko` 는 `cf-ipcountry: KR` 헤더로 `en` 은 `lib/legal` 에 `en` 판이 있는 국가 코드(MY · SG · PH)로 `next/headers` 대체의 헤더를 바꿔 렌더한다. `result-reaction-privacy.json` 은 `readFileSync` 전에 `existsSync` 를 단언한다.

## 5. 리스크·트레이드오프

- 스텁 위 우연 통과: 4.2 표가 TC 마다 정했다. 워커가 실행에서 확인하고 어긋난 TC 는 표에 덧붙인다.
- `en` 미리보기 환경변수: `config.ts` 가 import 때 읽으므로 `vi.hoisted` 가 아니면 늦다. `apps/web/i18n/en/` 가 페이지 키를 모두 가졌는지 확인하지 못했다. batch 2 첫 단계에서 던지면 blocked 다.
- 골든 취약성: `useId` 값 · 속성 순서 · 영수증 날짜에 기댈 수 있다. 정규화 함수와 두 TZ 바이트 비교로 막는다. 구현이 `PurchaseReceipt` 를 `paid_slot` 밖에 두면 `opened` 골든이 영구 불일치한다(판정 요약 1).
- 임시 추출 파일은 커밋하지 않는다(V5 가 `git status` 로 확인). 추출 코드가 `git merge-base` 를 부르므로 두 원격 가지가 fetch 되어 있어야 한다.
- `fileStore` 의 `process.cwd()` 의존: vitest 3 기본 풀은 `forks` 라 `process.chdir` 가 된다. 풀이 `threads` 이면 TC-018 의 파일 부분이 실패한다.
- 지원 모듈이 모자라면 `support/**` 를 고치지 않고 PR 본문에 적는다.
- fan-in: 기존 export 를 고치지 않고 신규 파일뿐이다. graphify skip 사유: 워크트리에서 graphify MCP 가 hook 으로 막혀 있다.
- 트레이드오프: TC-008 골든을 공통 조상 `outerHTML` 대신 연속 형제 이음으로 했다. 공통 조상은 `Paywall` 의 형제 둘과 영수증을 담지 못한다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 매핑 V 없음(도우미). `resultPageElement("ko"·"en", "golden-result")` 렌더가 던지지 않음을 임시 골든 뽑기 파일로 확인 · gate_verify.sh 다섯 게이트 green | skip: 신규 파일뿐이고 기존 export 변경 없음 | 해당 없음(도우미, 판정 변경 없음) | 테스트: 미작성 — 도우미 3개뿐이라 판정 없음. head-checks 의 단언 함수는 batch 3 의 TC-008 이 부른다.<br>테스트 이름: 제목 0개 대조, 해당 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건. 참고: V 근거로 brief.md 5.1~5.4 의 `uxkey:` 줄만 Grep 으로 읽어 레지스트리 29개를 옮김(문서 4.3 이 지정한 원천) |
| 2 | 매핑 V3(2·3 integration)의 골든 여섯 파일 중 `ko` 세 파일 생성. 실제 렌더 HTML 확인: 크기 사지 않음 9573 · 열기 전 5100 · 연 구매 4955 바이트, 열기 전·연 구매 조각에 `ux.open_to_unlock.01.` Key 있음, 사지 않음 조각에 `<form` 있음. 두 시간대(UTC·Asia/Seoul) 렌더가 모든 상태·로캘에서 바이트까지 같음(같지 않으면 던지게 함). gate_verify.sh green | skip: 신규 파일(골든 HTML)뿐 | 해당 없음(골든 생성) | 테스트: 미작성 — 골든 파일만. 모양 확인은 batch 3 의 `env:` 케이스가 맡음.<br>테스트 이름: 제목 0개 대조, 해당 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건. 골든 뽑은 코드는 3.1 절과 같되 (가) 모킹 줄 상대 경로를 임시 파일 위치(`test/acceptance/...`) 기준으로 바꿈 (나) 시간대 두 번 렌더 비교를 추가하고 (다) 이 base 는 batch 1 이 커밋되지 않은 채로 뽑아 머리 주석 sha 가 base `896659e` 임. 임시 파일은 `git add` 뒤 `git rm -f` 로 지움 |
| 3 | V3(integration) 충족: `en` 세 파일 생성(사지 않음 9547 · 열기 전 5132 · 연 구매 4987 바이트, Key·`<form` 확인). `NEXT_PUBLIC_PREVIEW_LOCALES=en` 을 `vi.hoisted` 로 켜면 `en` 렌더가 던지지 않음. V3 static: `git diff --stat f5662a4 origin/epic/result-expectation-gap -- 'apps/web/app/[locale]/result/[id]/page.tsx'` 출력 0줄. gate_verify.sh green. TC-008 은 red: `01.paid_slot` 요소 수 0 이 기대 1 과 달라 AssertionError(공통 머리 단언은 스텁 문구가 비어 그보다 먼저 `expectLayoutMessages` 에서 실패하며 머리 단언을 잠시 빼고 확인) | skip: 신규 테스트·골든 파일뿐 | 해당 없음(신규 테스트라 revert 대상 구현 없음. red 확인은 스텁 base 에서 직접 수행) | 테스트: test/acceptance/result-expectation-gap/paid-slot-golden.test.ts ← V3 — 케이스 2개(`env:` 골든 모양 1 · TC-008 1) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. TC-008 은 여섯 경우를 한 `it` 안에서 돌고 렌더 대상 id 는 `R_MAIN` 이 있으면 R_MAIN 없으면 골든 id(스텁 동안)<br>모킹: 앞 에픽 지원 모듈의 서버 모듈 대체 11줄은 페이지 렌더 전체를 돌리려는 환경 대체(합계 3 초과). 판정을 뽑을 수 없는 렌더 오라클이라 상한 예외로 둠(대체 각각이 렌더의 유일한 입력)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2(integration) 충족: TC-001·003 이 스텁 위에서 AssertionError 로 실패(머리 단언 `expectLayoutMessages` 의 문구가 빈 값). gate_verify.sh green | skip: 신규 테스트 파일뿐이고 기존 export 변경 없음 | 해당 없음(신규 테스트라 되돌릴 구현이 없다. 스텁 위 red 확인으로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/page-order.test.ts ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: TC-result-expectation-gap-001 · TC-result-expectation-gap-003 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2(integration) 충족: TC-002·009 가 머리 단언에서 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/page-content.test.ts ← V2 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>테스트 이름: TC-result-expectation-gap-002 · TC-result-expectation-gap-009 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2(integration) 충족: TC-006·007 이 머리 단언에서 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts ← V2 — 케이스 2개 / 화면 동작 2<br>테스트 이름: TC-result-expectation-gap-006 · TC-result-expectation-gap-007 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>모킹: 앞 에픽 지원 모듈의 서버 모듈 대체 11줄은 페이지 렌더 전체를 돌리는 환경 대체(batch 3 와 같은 상한 예외)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2(integration) 충족: TC-028·033 이 머리 단언에서 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/page-creator-only.test.ts ← V2 — 케이스 2개 / 화면 동작 2<br>테스트 이름: TC-result-expectation-gap-028 · TC-result-expectation-gap-033 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>모킹: batch 6 과 같은 렌더 환경 대체(상한 예외)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2(integration) 충족: TC-035 가 머리 단언에서 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/page-chunks.test.ts ← V2 — 케이스 1개 / 경계값 1(덩어리 5개 이하)<br>테스트 이름: TC-result-expectation-gap-035 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>모킹: batch 6 과 같은 렌더 환경 대체(상한 예외)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V2(widget) 충족: TC-004 는 제목 버튼 수 0 이 기대 3 과 달라 실패, TC-005 는 B 본문 요소 존재가 false 라 실패, TC-023 은 머리 단언에서 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: test/acceptance/result-expectation-gap/folded-sections.test.tsx, test/acceptance/result-expectation-gap/loading-indicator.test.tsx ← V2 — 케이스 3개 / 화면 동작 3<br>테스트 이름: TC-result-expectation-gap-004 · TC-result-expectation-gap-005 · TC-result-expectation-gap-023 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V2(widget) 충족: TC-010·011 이 문구 머리 단언(반응 문구 값이 빈 값)에서 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: test/acceptance/result-expectation-gap/reaction-save.test.tsx ← V2 — 케이스 2개 / 화면 동작 2<br>테스트 이름: TC-result-expectation-gap-010 · TC-result-expectation-gap-011 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>모킹: 반응 다리(fetch 대체) 1개 ← V2<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V2(widget) 충족: TC-014·015 가 문구 머리 단언에서 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: test/acceptance/result-expectation-gap/reaction-pending-error.test.tsx ← V2 — 케이스 2개 / 화면 동작 2<br>테스트 이름: TC-result-expectation-gap-014 · TC-result-expectation-gap-015 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>모킹: 반응 다리(fetch 대체) 1개 ← V2<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V2(widget) 충족: TC-016·017 이 문구 머리 단언에서 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: test/acceptance/result-expectation-gap/reaction-offline-clear.test.tsx ← V2 — 케이스 2개 / 화면 동작 2<br>테스트 이름: TC-result-expectation-gap-016 · TC-result-expectation-gap-017 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>모킹: 반응 다리(fetch 대체) 1개 ← V2<br>주석 문체: 직역·의인화·자리 0건 |
| 13 | V2(widget) 충족: TC-034 가 문구 머리 단언에서 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: test/acceptance/result-expectation-gap/reaction-reopen.test.tsx ← V2 — 케이스 1개 / 화면 동작 1<br>테스트 이름: TC-result-expectation-gap-034 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>모킹: 반응 다리와 페이지 렌더 환경 대체(상한 예외)<br>주석 문체: 직역·의인화·자리 0건 |
| 14 | V2(integration) 충족: TC-012 가 메모리 구현의 저장 뒤 행 목록이 빈 값이라 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/reaction-store.test.ts ← V2 — 케이스 1개 / 판정 순서 1(덮어쓰기)<br>테스트 이름: TC-result-expectation-gap-012 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 15 | V2(integration) 충족: TC-013·027 이 READINGS 길이 0 이 기대 32 이상과 달라 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/reaction-api.test.ts ← V2 — 케이스 2개 / 판정 순서 2(창작자 판정이 저장소보다 앞)<br>테스트 이름: TC-result-expectation-gap-013 · TC-result-expectation-gap-027 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 16 | V2(integration) 충족: TC-018 이 D1 지우기 전 행 수 0 이 기대 3 과 달라 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/reaction-delete.test.ts ← V2 — 케이스 1개 / 경계값 1(다른 결과 기록 보존)<br>테스트 이름: TC-result-expectation-gap-018 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 17 | V2(integration) 충족: TC-019 가 저장 뒤 전체 행 수 0 이 기대 8 과 달라 AssertionError 로 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/ops-reaction-tally.test.ts ← V2 — 케이스 1개 / 경계값 1(기간 시작 포함·끝 제외)<br>테스트 이름: TC-result-expectation-gap-019 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 18 | V2(integration) 충족: TC-020 은 luck-deep 실판매가 1000 이 기대 1000 초과와 달라 실패(판정 요약 3 의 미결 사안), TC-021 은 results 0 이 기대 1 과 달라 실패 | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts, integration_test/acceptance/result-expectation-gap/ops-conversion-rows.ts(도우미) ← V2 — 케이스 2개 / 경계값 1(테스트 결제 1000)·null 빈값 1(결과 0이면 비율 null)<br>테스트 이름: TC-result-expectation-gap-020 · TC-result-expectation-gap-021 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 19 | V2(integration) 충족: TC-022 가 luck-deep 실판매가 1000 이 기대 1000 초과와 달라 AssertionError 로 실패(미결 사안과 같은 원인) | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/ops-conversion-before.test.ts ← V2 — 케이스 1개 / 경계값 1(이관 앞 번호 db 에서 같은 수)<br>테스트 이름: TC-result-expectation-gap-022 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 20 | V2(integration) 충족: TC-024·026 이 골든 `selection-base.json` 의 `existsSync` 단언(false 가 기대 true 와 다름)에서 AssertionError 로 먼저 실패. ENOENT·JSON 파싱 오류 없음. git 을 부르지 않음. gate_verify.sh green | skip: 신규 테스트 파일뿐이고 기존 export 변경 없음 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음. 골든은 TASK-1 이 만든다) | 테스트: test/acceptance/result-expectation-gap/selection-golden.test.ts ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 2(고른 판정·출처 자리가 같은가)·null 빈값 0·화면 동작 0<br>테스트 이름: TC-result-expectation-gap-024 · TC-result-expectation-gap-026 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>모킹: `server-only` 대체 1개 ← V2<br>주석 문체: 직역·의인화·자리 0건 |
| 21 | V2(integration) 충족: TC-025 가 `STYLE_RULES_KO` 길이 0 이 기대 0 초과와 달라 AssertionError 로 실패. gate_verify.sh green | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/korean-style.test.ts ← V2 — 케이스 1개 / 경계값 1(위반 글 0건, 빈 규칙·빈 목록이면 실패)<br>테스트 이름: TC-result-expectation-gap-025 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>모킹: `server-only` 대체 1개 ← V2<br>주석 문체: 직역·의인화·자리 0건 |
| 22 | V2(integration) 충족: TC-029 가 `result-reaction-privacy.json` 의 `existsSync` 단언에서 AssertionError 로 먼저 실패. 이 base 에는 `en` 의 live 약관 판이 없고 JSON·문구 상수가 비어 있어 이후 렌더 단언은 스텁 위에서 직접 돌려 보지 못했다(구현 뒤 첫 실행에서 확인 필요). gate_verify.sh green | skip: 신규 테스트 파일뿐 | 해당 없음(신규 테스트, 스텁 위 red 로 갈음) | 테스트: integration_test/acceptance/result-expectation-gap/privacy-item.test.ts ← V2 — 케이스 1개 / 화면 동작 1<br>테스트 이름: TC-result-expectation-gap-029 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>모킹: `next/headers` 대체(접속 나라 헤더) 1개 ← V2, `server-only` 대체 1개 ← V2<br>주석 문체: 직역·의인화·자리 0건 |
| 23 | V1 충족: 두 디렉터리 TC-ID 집합이 task authors 32개와 같다(빠짐 0, 남음 0. `test/` 13개 · `integration_test/` 19개). V2 충족: `vitest run test/acceptance integration_test/acceptance` 수집·변환 오류 0, skip·todo 0, 실패 35건 = result-expectation-gap 32 TC 전부 AssertionError + 앞 에픽 open-to-unlock 3건(기준과 같은 3건). V4 충족: `GATE_VERIFY_RESULT=green checks=5`, 단위 테스트 실행 파일 중 acceptance 경로 0개(1260건 통과). V5 충족: 변경 경로가 허용 경로뿐이고 `support/**`·`apps/web/**`·`packages/**` 0건, 임시 추출 파일 없음. TC 별 결과·사유 표는 아래 줄 | skip: 신규 파일뿐 | 해당 없음(전체 대조) | 테스트: 미작성 — 전체 대조 batch 라 판정 변경 없음.<br>테스트 이름: 제목 0개 대조, 해당 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- device_manual TC 030·031·032 는 쓰지 않는다(TASK-9 체크리스트가 서명 근거를 맡는다).
- 이 문서가 확인하지 못한 것은 셋이다. `en` 결과 페이지의 실제 렌더 가능 여부. 연 구매 조각의 TZ 의존. `CheckoutForm` 결제 진입 요소의 정확한 모양. 셋 다 batch 2 의 첫 렌더에서 닫힌다.
- 코드에 없는 이름: `LUCK_DEEP_AMOUNT` 는 `products("ko")["luck-deep"].price` 로 `deleteResult` 는 `deleteReading` 으로 생성 함수는 `d1Store(db)` · `fileStore()` 로 읽는다. 테스트 이름 제목은 테스트 계획 글자를 유지한다.
- 기준 커밋에서 이미 실패하는 앞 에픽 인수 테스트 3건(TASK-0d 6절 기록)은 이 task 와 무관하며 결과가 같아야 한다.
