<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: draft
epic-key: result-expectation-gap
task-id: TASK-0d
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 결과 읽기 픽스처·브라우저 문맥·저장소 대체·반응 다리·HTML 도우미를 QA 경로의 지원 모듈로 두고 테스트 실행 환경을 확인한다

## 판정 요약

- 만드는 것: 지원 모듈 7개(node 쪽 5개 jsdom 쪽 2개)와 환경 확인 테스트 2개. 모두 `integration_test/acceptance/result-expectation-gap/**`·`test/acceptance/result-expectation-gap/**` 안의 새 파일이다. 앞 에픽(open-to-unlock) 지원 모듈은 import 만 하고 고치지 않는다.
- 지금 판정할 것(task V·테스트 계획과 다르게 가거나 근거 없이 정한 곳):
  1. V1 (c) 의 "`failNext` 가 다음 호출 하나만 throw" 를 반응 메모리 저장소에서 단언하지 않는다. TASK-0a 스텁의 `createMemoryReactionStore().failNext` 는 빈 함수(`() => {}`)라 스텁 위에서 green 이 못 된다. 같은 확인을 이미 구현된 구매 메모리 저장소(`failNext('findById')`)로 한다. 반응 저장소 쪽은 "대체가 넘긴 저장소를 그대로 낸다"와 "`failNext` 가 함수다"까지만 본다. 반응 저장소의 한 번 실패는 구현 task 가 채운 뒤 TC-015·017 이 본다.
  2. 브라우저 문맥의 창작자 Cookie 헤더를 `creatorCookieHeader([id])` 가 아니라 지원 모듈이 직접 계산한다. 방식은 앞 에픽 `sessions.ts` 와 같다(`own_<id>=base64url(HMAC-SHA256(id, 시험 열쇠))` 를 `; ` 로 잇는다). 스텁의 `creatorCookieHeader` 는 `""` 라 (나)·(다)를 만들 수 없어 V1 (b) 가 스텁 위에서 서지 않기 때문이다. 실제 함수와 같은 값인지는 구현 뒤 TASK-0b 가 TC 에서 견준다.
  3. 반응 다리의 `hold()` 는 응답만 미루고 처리기는 요청이 닿는 순간 부른다(테스트 계획 1절 "응답을 미룬다"의 글자 그대로 읽음). 요청 수는 닿은 순간 세므로 TC-014 의 "응답 전 k1 요청 수 1" 이 성립한다. 처리기를 release 뒤에 부르는 뜻이었다면 정정이 필요하다.
  4. 다리의 기본 처리기·상태 코드 함수·창작자 판정은 `handleReactionRequest`·`httpStatusOfReaction`·`getCreatorCheck` 를 호출 시점에 동적 import 해 얻는다. 정적 import 면 구현이 `server-only` 를 끌어와 지원 모듈만 불러도 깨질 수 있다. 환경 확인은 처리기 대역을 주입해 이 길을 타지 않는다.
- 남은 위험: (a) jsdom 환경에서 `node:crypto` 를 쓰는 브라우저 문맥 도우미를 쓸 수 있는지 앞 에픽이 확인한 적이 없다(앞 에픽 `shared.ts` 머리 주석은 `sessions.ts` 를 node 전용이라 뺌). batch 3 의 환경 확인 케이스가 이를 직접 본다. 안 되면 widget 쪽에서만 쿠키 헤더를 문자열로 받게 하고 `shared.ts` 에서 뺀다. (b) 구현이 채워지면 `SELECTION_FIXTURE_INPUTS` 가 32개 이상이 되어 `READINGS` 만들기가 느려질 수 있다(지금은 빈 목록). 목록을 한 번만 만들어 쓰는 캐시를 둔다. (c) TC-007 은 결과 id 에서 open-to-unlock 가짜 리포트로 가는 `report-content-source` 대응이 필요한데 이 task 범위 목록에 없다. TASK-0b 가 그 대응을 직접 둔다(Notes). (d) 래퍼 `gate_verify.sh` 는 인수 테스트 경로를 돌리지 않으므로 V1 은 batch 마다 맨 명령으로 따로 돌린다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 반응 메모리 저장소 `failNext` 한 번 실패 단언을 이 task 에서 뺌 | 구현 task(TASK-1 이후) | 구현이 `failNext` 를 채운 뒤 TC-015·017 이 확인한다. 지금은 구매 저장소로 같은 도우미 성질만 본다 |
| 창작자 Cookie 헤더를 지원 모듈이 직접 계산 | TASK-0b 작성자 | 구현된 `creatorCookieHeader([id])` 와 값이 같은지 TC 한 곳에서 견준다 |

## 1. 가정·전제

- A1: 새 파일만 만든다. `apps/web/**`·`packages/**`·`vitest.config.ts`·`package.json`·앞 에픽 지원 모듈은 한 줄도 바꾸지 않는다(V3). 구현 코드 본문은 읽지 않고 TASK-0a 스텁의 export 시그니처만 쓴다.
- A2: 지원 모듈 파일 이름에 `.test.` 를 넣지 않는다. 환경 확인 테스트는 `env.test.ts`(`// @vitest-environment node`)와 `env.test.tsx`(`// @vitest-environment jsdom`)이고 테스트 이름은 `env:` 로 시작하며 TC-ID 를 쓰지 않는다.
- A3: 환경 확인은 스텁 위에서 green 이다. 스텁 몸체에 기대는 단언(`READINGS` 길이, `pickReactionItems` 결과, 리듀서 동작)은 하지 않는다. 주입 가능한 인자(입력 목록·만들기 함수·고르기 함수·처리기 대역)를 넘겨 지원 모듈 자체의 동작만 본다.
- A4: 모듈 대체(`vi.mock`)는 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 앞 에픽 방식을 따라 지원 모듈은 "모듈 값을 내는 보관 모듈"과 "갈아 끼우는 함수"를 내고 시험 파일이 머리에 `vi.mock` 줄을 복사한다. 줄은 각 지원 모듈 머리 주석에 적는다. `server-only` 는 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 로 푼다(앞 에픽 `env.test.ts` 25행 선례).
- A5: 대체 대상 경로는 TASK-0a 스텁이 정한 것이다. 읽기 원천은 `@/server/result-view/result-reading-source` 이고 쿠키는 `@/server/result-view/request-cookie` 이며 반응 저장소는 `@/server/reactions/reaction-store`(`getReactionStore`)이고 구매 저장소는 `@/server/purchases/purchase-store`(`getPurchaseStore`, 앞 에픽 `store-holder.ts` 재사용)다.
- A6: 새 화면을 띄우지 않는다(UI 명세 표 없음). 컨테이너 대안 검토 대상이 아니다.
- A7: 시각은 오프셋이 붙은 ISO 문자열로 만들고 `TZ` 를 정하지 않는다(테스트 계획 1절).
- A8: 무인 실행이라 판정 요약 1~4 는 가장 관습적인 쪽으로 정했다.

## 2. 영향 파일

신규 파일의 상위 디렉터리는 모두 새 디렉터리다(`result-expectation-gap` 하위. 아직 없음을 Glob 으로 확인). 참조 파일은 Read 로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/result-expectation-gap/support/html-reading.ts` | 신규 | `JSDOM` 으로 읽은 HTML 에서 `[data-ux-key]` 찾기와 문서 순서·숨김 판정과 텍스트·속성 값 모으기 | read |
| `integration_test/acceptance/result-expectation-gap/support/copy.ts` | 신규 | Key 머리 상수와 문구 값 목록(테스트 계획 1절 원문)과 상수 견주기 | read |
| `integration_test/acceptance/result-expectation-gap/support/reading-fixture.ts` | 신규 | 결과 읽기 원천 만들기·보관 모듈과 `R_MAIN`·`R_SECOND`·`k1`·`k2` 고르기 | read |
| `integration_test/acceptance/result-expectation-gap/support/browser-context.ts` | 신규 | 요청 쿠키 보관 모듈과 창작자·다른 브라우저 문맥 (가)(나)(다) | read |
| `integration_test/acceptance/result-expectation-gap/support/store-swap.ts` | 신규 | 반응 저장소 보관 모듈과 구매 상태 셋 seed와 `listReactions` 감시 | read |
| `integration_test/acceptance/result-expectation-gap/env.test.ts` | 신규 | node 환경 확인 테스트 | read |
| `test/acceptance/result-expectation-gap/support/reaction-bridge.ts` | 신규 | 반응 다리 `reactionBridge`와 기록하는 `Clock` | read |
| `test/acceptance/result-expectation-gap/support/shared.ts` | 신규 | jsdom 시험이 한 경로로 가져다 쓰는 다시 내보내기 | read |
| `test/acceptance/result-expectation-gap/env.test.tsx` | 신규 | jsdom 환경 확인 테스트 | read |
| `.planning/epics/result-expectation-gap/impl/TASK-0d.md` | 신규(이 문서) | 승인 뒤 6절만 워커가 채운다 | read |

참조만 하는 파일(고치지 않는다):

- 앞 에픽 node 지원: `integration_test/acceptance/open-to-unlock/support/dom-reading.ts`(`parseHtml`·`findByKey`·`findAllByKey`·`visibleStrings`·`phrasesIn`), `forbidden.ts`(`FORBIDDEN_SENTENCES`·`leakedFragments`), `purchase-rows.ts`(`makePurchaseRecord`·`preOpenPurchase`·`openedPurchase`), `store-holder.ts`(`useStore`·`holderPurchaseStoreModule`), `sessions.ts`(`ownerCookieName`·`ownerCookieValue`·`OWNER_SECRET_FOR_TESTS`), `fetch-swap.ts`(`stubFetch`), `times.ts`(`C`·`plus`), `web-modules.ts`(`React`·`renderToHtml`).
- 앞 에픽 jsdom 지원: `test/acceptance/open-to-unlock/support/shared.ts`(다시 내보내기 선례), 같은 폴더 `env.test.tsx`와 `integration_test/acceptance/open-to-unlock/env.test.ts`(환경 확인 모양 선례).
- 스텁(시그니처만): `apps/web/server/result-view/{result-reading-source,result-reading,creator-check,request-cookie,reaction-items}.ts`, `apps/web/server/reactions/{reaction-store,memory-reaction-store,handle-reaction}.ts`, `apps/web/server/results/selection-snapshot.ts`, `apps/web/server/purchases/{purchase-store,memory-purchase-store}.ts`, `apps/web/server/time.ts`(`Clock`).

**손대지 말 것**: `apps/web/**`, `packages/**`, `vitest.config.ts`, `package.json`, `.github/**`, 앞 에픽 `open-to-unlock` 지원 모듈과 테스트 전부(import 만 한다), 다른 에픽 경로, `test/acceptance/result-expectation-gap/__golden__/`(TASK-0b 몫).

## 3. Commit 로드맵

한 batch 는 1 책임 1 commit 이고 파일 5개 이하다. 게이트 확인은 래퍼 한 줄로 돌린다. 인수 테스트 경로는 래퍼가 돌리지 않으므로 V1 명령을 맨 명령으로 따로 돌린다(서브셸·파이프·리다이렉트 없이).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | HTML 읽기·문구 상수 도우미 | `integration_test/acceptance/result-expectation-gap/support/html-reading.ts`, `integration_test/acceptance/result-expectation-gap/support/copy.ts`, `integration_test/acceptance/result-expectation-gap/env.test.ts` | `corepack pnpm test integration_test/acceptance/result-expectation-gap`(V1 (e)와 상수 견주기), `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` |
| 2 | 읽기 픽스처·브라우저 문맥·저장소 대체 | `integration_test/acceptance/result-expectation-gap/support/reading-fixture.ts`, `integration_test/acceptance/result-expectation-gap/support/browser-context.ts`, `integration_test/acceptance/result-expectation-gap/support/store-swap.ts`, `integration_test/acceptance/result-expectation-gap/env.test.ts` | `corepack pnpm test integration_test/acceptance/result-expectation-gap`(V1 (a)(b)(c)), 래퍼 |
| 3 | 반응 다리와 jsdom 환경 확인 | `test/acceptance/result-expectation-gap/support/reaction-bridge.ts`, `test/acceptance/result-expectation-gap/support/shared.ts`, `test/acceptance/result-expectation-gap/env.test.tsx` | `corepack pnpm test test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap`(V1 전체), `corepack pnpm test test/acceptance integration_test/acceptance`(앞 에픽 `env:` 가 그대로 통과), 래퍼(V2), `git diff --name-only origin/epic/result-expectation-gap...HEAD`(V3) |

경계는 책임이다. batch 1 은 스텁에 기대지 않는 순수 도우미(HTML·문구)이고 batch 2 는 `vi.mock` 보관 모듈과 문맥·seed이며 batch 3 은 jsdom 쪽 다리와 재내보내기다. batch 2 의 `env.test.ts` 는 batch 1 이 만든 파일에 케이스를 더하는 수정이다.

### 파일별 설계

**html-reading.ts**

- 앞 에픽 `dom-reading.ts` 의 `parseHtml`·`findByKey`·`findAllByKey`·`visibleStrings`·`phrasesIn` 을 이름 그대로 다시 내보낸다(복제 금지).
- `isBefore(a, b): boolean` — `(a.compareDocumentPosition(b) & 4) !== 0`. node 환경에는 전역 `Node` 가 없어 `DOCUMENT_POSITION_FOLLOWING` 값 4 를 상수로 둔다.
- `isHidden(el): boolean` — 그 요소나 조상에 `hidden` 속성이 있으면 참이다(`el.closest("[hidden]") !== null`).
- `childKeys(el): string[]` — 직계 자식 요소의 `data-ux-key` 값이다(없으면 `""`). TC-001·035 가 직계 자식 차례를 본다.
- `textsByKey(root, key): string[]` 는 해당 요소 `textContent` 목록을 낸다. `attributeValues(root, attr): string[]` 는 문서 안 모든 요소의 속성 값 목록을 낸다.
- `countByKeyPrefix(root, prefix): number` — `[data-ux-key^="..."]` 요소 수(TC-028·023 의 "03.* Key 요소 0개").

**copy.ts**

- `UX_KEY_PREFIX = "ux.result_expectation_gap."` 이고 `uxKey("01.paid_slot")` 이 머리를 붙인다. 테스트가 `resultUxKey` 와 레지스트리 문자열을 견주는 상수 한쪽이다.
- 테스트 계획 1절 문구 값 목록을 글자 그대로 담는 상수는 다음과 같다. `LAYOUT_KO`(`올해와 이달의 운세`·`성격 설명`·`결과를 불러오고 있어요`), `LAYOUT_EN`(`Your year and month ahead`·`Personality`·`Loading your result`), `REACTION_KO`(heading `이 특징이 나와 맞나요?` yes `맞다` no `아니다` saved `저장됨` clearHint `같은 답을 다시 누르면 저장한 답을 지워요` processing `처리하는 중…` errorServer `처리하지 못했어요. 다시 눌러 주세요.` errorOffline `인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요.`), `REACTION_EN_PARTIAL`(yes `That's me` no `Not me` 만), `PRIVACY_KO`(heading `결과 반응 기록` 접두 `모으는 항목:`·`쓰는 목적:`·`보관 기간:`). 필드 이름은 구현의 `ResultLayoutMessages`·`ReactionMessages` 필드와 같게 둔다.
- `diffCopy(expected, actual): string[]` — 키 순서대로 다른 항목을 `<키>: 기대 "<a>" 실제 "<b>"` 문자열로 낸다. 실제에 키가 없으면 실제 칸을 `(없음)` 으로 적는다. 같으면 빈 배열이다. TC 파일이 머리에서 `expect(diffCopy(LAYOUT_KO, RESULT_LAYOUT_MESSAGES_KO)).toEqual([])` 꼴로 쓴다.

**reading-fixture.ts**

- `readingIdOf(inputId) = "r-reg-" + inputId`.
- `createReadingSource({ inputs = SELECTION_FIXTURE_INPUTS, build }): ResultReadingSource` — `reading(id, locale)` 은 `r-reg-` 로 시작하는 id 의 입력이 목록에 있으면 `build(input, locale, SELECTION_REFERENCE_TIME)` 의 결과를 내고 없으면 `null` 을 낸다. `build` 기본값은 호출 시점에 동적 import 한 `buildResultReading` 이다(대체하지 않는다).
- 보관: `useReadingSource(source)` 와 `readingSourceModule = { getResultReadingSource }`. 한 번도 갈아 끼우지 않았으면 `createReadingSource({})` 를 한 번 만들어 쓴다. 머리 주석에 `vi.mock("@/server/result-view/result-reading-source", async () => (await import("./support/reading-fixture")).readingSourceModule)` 줄을 적는다.
- `loadReadings(locales = ["ko", "en"])` — 입력마다 로캘별 읽기 목록 `{ inputId, id, readings: Record<locale, ResultReading> }[]` 를 낸다. 결과를 캐시한다. 스텁 동안 빈 배열이다.
- `pickRepresentatives(entries, pick = pickReactionItems)` — `entries` 는 `{ id, reading }` 목록(`ko` 읽기)이다. `R_MAIN` 은 반응 항목이 4개인 첫 결과이고 없으면 3개인 첫 결과다. `R_SECOND` 는 그다음 결과다. `k1`·`k2` 는 `R_MAIN` 반응 항목의 첫째·둘째 `itemKey` 다. 해당이 없으면 각 값은 `null` 이다. `pick` 주입으로 스텁에 기대지 않는다.

**browser-context.ts**

- 앞 에픽 `sessions.ts` 의 `ownerCookieName`·`ownerCookieValue`·`OWNER_SECRET_FOR_TESTS` 를 import 해 쓴다(시험 열쇠 방식 그대로).
- `creatorCookieHeaderFor(ids): string` — 결과 id 마다 `own_<id>=<HMAC>` 를 `; ` 로 이은 값이다. 형식은 앞 에픽 `cookieHeaderOf` 와 같다.
- `tamperLastChar(header): string` — 마지막 글자 하나만 다른 글자로 바꾼다(`A` 면 `B` 아니면 `A`). base64url 문자라 유효 꼴이 유지된다.
- `type BrowserContext = { name: "creator" | "none" | "other-result" | "tampered"; cookie: string | null }`. `creatorContext(resultId)` 와 `otherBrowserContexts(resultId)` 가 있다. 후자는 (가) `none`(null) (나) `other-result`(`creatorCookieHeaderFor(["r-other"])`) (다) `tampered`(`tamperLastChar(창작자 값)`)를 낸다.
- 보관: `useBrowserContext(ctx)` 와 `requestCookieModule = { readRequestCookieHeader: async () => 현재 ctx.cookie }`. 머리 주석에 `vi.mock("@/server/result-view/request-cookie", ...)` 줄을 적는다. 갈아 끼우지 않았으면 null 이다.
- `useOwnerSecret()` 와 `restoreOwnerSecret()` 은 `process.env.OWNER_SECRET` 을 시험 열쇠로 두고 처음 값으로 되돌린다. `getCreatorCheck` 는 대체하지 않으므로 실제 검증이 이 열쇠로 돈다. 앞 에픽 `sessions.ts` 의 `useSession` 방식을 따른다.

**store-swap.ts**

- 반응 저장소 보관: `useReactionStore(store)` 와 `reactionStoreModule(original)` 이 있다. 후자는 `{ ...original, getReactionStore: () => 현재 저장소 }` 를 낸다. `original` 은 `vi.mock` factory 의 `importOriginal()` 결과다(`RESULT_REACTION_COLUMNS` 등 다른 런타임 export 를 보존). 갈아 끼우지 않았으면 빈 `createMemoryReactionStore()` 를 낸다. 머리 주석에 `vi.mock("@/server/reactions/reaction-store", async (importOriginal) => (await import("./support/store-swap")).reactionStoreModule(await importOriginal()))` 줄을 적는다.
- `spyListReactions(store)` 는 `vi.spyOn(store, "listReactions")` 를 돌려준다(호출 수는 시험이 읽는다).
- 구매 상태 셋은 `type PurchaseState = "none" | "before-open" | "opened"` 다. `purchaseStoreFor(state, resultId)` 가 `createMemoryPurchaseStore` 를 만든다. `none` 은 빈 목록이다. `before-open` 은 `preOpenPurchase({ subjectId: resultId })` 로 결제 확인 있음·열람 시각 null 이다. `opened` 는 `openedPurchase(plus(C, { hours: 1 }), { subjectId: resultId })` 다. 상품은 `luck-deep`.
- 구매 저장소 보관은 앞 에픽 `store-holder.ts` 의 `useStore`·`holderPurchaseStoreModule` 을 다시 내보낸다(복제 금지).
- 리포트 섹션 본문 금지 목록(`FORBIDDEN_SENTENCES`·`leakedFragments`)을 다시 내보낸다.

**reaction-bridge.ts** (jsdom)

- `createRecordingClock(): { clock: Clock; calls: Date[] }` — `now()` 가 부를 때마다 실제 시각 `new Date()` 를 내고 `calls` 에 쌓는다.
- `createReactionBridge(options)` 의 options 는 `store`(필수) `cookie: () => string | null`(필수 그 TC 의 문맥 Cookie) `handler`·`statusOf`·`creators`·`readings`(모두 선택이고 기본은 호출 시점에 동적 import 한 `handleReactionRequest`·`httpStatusOfReaction`·`getCreatorCheck()`·`getResultReadingSource()`) `clock`(선택이고 기본은 기록 Clock)이다.
- 반환은 `{ install(), uninstall(), hold(), release(), offline(), online(), received, handled, clock, clockCalls, bodies }` 다.
  - `install()` 이 `vi.stubGlobal("fetch", bridgeFetch)` 를 한다. `uninstall()` 은 `vi.unstubAllGlobals()` 와 `navigator.onLine` 복구까지 한다.
  - bridgeFetch(url, init) 는 `new Request("http://localhost" + url, { method, headers: { ...init.headers, cookie }, body })` 를 만들어 처리기에 `(request, { store, clock, creators, readings })` 를 넘기고 `new Response(JSON.stringify(result), { status: statusOf(result) })` 를 돌려준다. `cookie` 가 null 이면 cookie 헤더를 달지 않는다.
  - `received[itemKey]` 는 요청 본문의 `itemKey` 마다 다리에 닿은 수다(오프라인으로 막힌 요청도 센다). `handled[itemKey]` 는 처리기를 부른 수다. `bodies` 는 닿은 본문 목록이다.
  - `hold()` 가 켜진 동안 처리기는 요청이 닿는 즉시 부르되 응답은 `release()` 까지 미룬다(판정 요약 3). `release()` 는 미룬 응답을 모두 푼다.
  - `offline()` 은 처리기를 부르지 않고 `TypeError("Failed to fetch")` 로 reject 하며 `navigator.onLine` 을 false 로 둔다(`Object.defineProperty(navigator, "onLine", { configurable: true, get })`). `online()` 은 둘을 되돌린다.

**shared.ts** (jsdom)

- 앞 에픽 `test/acceptance/open-to-unlock/support/shared.ts` 와 같은 방식으로 node 쪽 지원 모듈(`html-reading`·`copy`·`reading-fixture`·`browser-context`·`store-swap`)과 `reaction-bridge` 를 다시 내보낸다. 앞 에픽 `web-modules.ts` 의 `React`·`renderToHtml` 과 `fetch-swap.ts` 의 `stubFetch`·`stubFetchOffline` 도 함께 내보낸다. 이름이 겹치면 `export *` 가 모호해지므로 겹치는 이름은 명시 이름 재수출로 한쪽만 고른다. 코드는 한 곳에만 둔다.
- `browser-context.ts` 의 `node:crypto` 가 jsdom 환경에서 서는지는 batch 3 환경 확인이 본다. 안 서면 widget 쪽 재수출에서 `browser-context` 를 빼고 TC 가 쿠키 문자열을 직접 받게 한다(판정 요약 남은 위험 a).

### 환경 확인 테스트 케이스

모든 이름은 `env:` 로 시작하고 한국어로 쓴다. 스텁 몸체에 기대지 않는다.

`integration_test/acceptance/result-expectation-gap/env.test.ts` (`// @vitest-environment node` 머리에 `server-only` 대체 줄과 `result-reading-source`·`request-cookie`·`reaction-store`·`purchase-store` 대체 줄)

- batch 1 — (e) HTML:
  - `env: node 파일에서 HTML 문자열을 JSDOM 으로 읽어 [data-ux-key="x"] 를 찾는다`(앞 에픽 케이스와 같은 모양이지만 `findByKey` 로 한다)
  - `env: 문서 순서 판정은 앞 요소는 참이고 뒤 요소는 거짓이다`(`<div><p data-ux-key="a"/><p data-ux-key="b"/></div>`)
  - `env: 숨김 판정은 조상에 hidden 이 있는 요소만 참이다`
  - `env: 텍스트와 속성 값 모으기가 같은 키 요소 여럿을 문서 순서로 낸다`
  - `env: diffCopy 는 같은 값이면 빈 배열이고 다른 값과 없는 키는 항목으로 낸다`
- batch 2 — (a)(b)(c):
  - (a) `env: 읽기 원천을 대체하면 모르는 id 에 null 을 내고 만들기 함수를 부르지 않는다`와 `env: 읽기 원천을 대체하면 픽스처 id 에 만들기 함수를 입력·로캘·기준 시각으로 부른다`. 입력 목록과 `vi.fn` 만들기 함수를 `createReadingSource` 에 직접 넘기고 `getResultReadingSource()` 를 거쳐 호출 감시를 본다.
  - (b) `env: 요청 쿠키 대체가 문맥마다 다른 값을 낸다`와 `env: 다른 브라우저 문맥 셋은 서로 다르고 (다)는 창작자 값과 끝 글자 하나만 다르다`
  - (c) `env: 반응 저장소 대체는 넘긴 메모리 저장소를 그대로 내고 failNext 가 함수다`와 `env: 구매 저장소 failNext 는 다음 호출 하나만 던진다`(판정 요약 1)와 `env: 구매 상태 셋이 사지 않음·열기 전·연 구매를 가른다`(`findBySubject` 결과가 null 이거나 `openedAt` null 이거나 `openedAt` 있음)
  - `env: 대표 결과 고르기는 반응 항목 4개인 첫 결과를 R_MAIN 으로 고르고 없으면 3개인 첫 결과로 물러난다`(손으로 만든 읽기 목록과 `pick` 대역을 쓴다. 빈 목록이면 전부 null)

`test/acceptance/result-expectation-gap/env.test.tsx` (`// @vitest-environment jsdom` 과 `/** @jsxRuntime classic */`·`/** @jsx React.createElement */` 머리와 `afterEach(cleanup)` 와 `afterEach(() => { bridge.uninstall(); })`)

- batch 3 — (d):
  - `env: hold 동안 응답이 미뤄지고 release 뒤 풀린다`(처리기 대역 `vi.fn` 이 `{ status: "saved", ... }` 를 내고 `statusOf` 대역이 200 을 낸다. 응답 settle 플래그가 hold 중에는 거짓이고 처리기 호출은 1이며 release 뒤에는 참이고 본문이 같다)
  - `env: 다리가 Request 를 http://localhost 주소와 그 문맥 Cookie 헤더와 본문으로 만들어 처리기에 넘긴다`
  - `env: offline 이면 처리기 호출이 0 이고 TypeError 로 reject 하며 navigator.onLine 이 false 다`
  - `env: online 으로 돌리면 navigator.onLine 이 true 이고 요청이 다시 처리기에 닿는다`
  - `env: 항목 키마다 닿은 수와 처리한 수를 따로 센다`
  - `env: 기록하는 Clock 은 부를 때마다 실제 시각을 내고 호출을 쌓는다`
  - `env: jsdom 에서 창작자 Cookie 헤더를 만들 수 있다`(판정 요약 남은 위험 a. 값이 `own_r-x=` 로 시작하는지만 본다)
  - `env: jsdom 에서 renderToHtml 로 만든 HTML 을 html-reading 으로 읽는다`

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | integration | `integration_test/acceptance/result-expectation-gap/env.test.ts` 의 케이스 (a)(b)(c)(e). 입력 목록·만들기 함수·고르기 함수를 주입해 스텁에 기대지 않는다. (c) 의 `failNext` 한 번 실패는 구매 저장소로 본다(판정 요약 1) | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 이 에픽 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `result-reading-source` 모듈 대체 뒤 `getResultReadingSource().reading('r-unknown', 'ko')` 가 null 이고 픽스처 id 에는 `buildResultReading` 을 부른다(호출 감시), (b) `readRequestCookieHeader` 대체가 문맥마다 다른 값을 내고 (가)·(나)·(다) 세 값이 서로 다르며 (다)가 창작자 값과 끝 글자 하나만 다르다, (c) `getReactionStore` 대체가 넘긴 메모리 저장소를 내고 `failNext` 가 다음 호출 하나만 throw 한다, (d) 반응 다리에 처리기 대역을 넣었을 때 `hold()` 동안 응답이 미뤄지고 `release()` 뒤 풀리며 `offline()` 이면 처리기 호출 0회·`TypeError` reject·`navigator.onLine` false 다, (e) node 파일에서 HTML 문자열을 `JSDOM` 으로 읽어 `[data-ux-key="x"]` 를 찾고 문서 순서·숨김 판정이 손으로 짠 조각에서 맞다. <!-- style-exempt: task V 원문 인용 --> |
| V1 | 3 | widget | `test/acceptance/result-expectation-gap/env.test.tsx` 의 케이스 (d)와 jsdom 쪽 확인. 처리기·상태 코드 대역을 주입하고 `navigator.onLine` 을 `defineProperty` 로 바꾼다 | V1 문구와 같음(위 행 원문) |
| V2 | 3 | static | 새 파일 전부가 `**/acceptance/**` 아래라 제외 실행 목록에 들지 않는다. 래퍼 한 줄(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap`)이 `corepack pnpm test --exclude '**/acceptance/**'` 를 포함해 종료 코드 0 이다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. |
| V3 | 3 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 출력의 경로가 `test/acceptance/result-expectation-gap/` 와 `integration_test/acceptance/result-expectation-gap/` 접두어이거나 `.planning/epics/result-expectation-gap/impl/TASK-0d.md` 뿐이다. 앞 에픽 `env:` 테스트는 같은 `corepack pnpm test test/acceptance integration_test/acceptance` 실행에서 이름 그대로 통과한다 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `test/acceptance/result-expectation-gap/**`·`integration_test/acceptance/result-expectation-gap/**` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-0d.md` 밖의 경로를 담지 않는다. 앞 에픽 `env:` 테스트가 이름 그대로 남아 통과한다. |

## 5. 리스크·트레이드오프

- 스텁 위 green 유지: 구현이 채워진 뒤에도 환경 확인이 깨지면 안 된다. 대응은 주입 인자로 구현 몸체를 건너뛰는 것이다. 구현 task 가 `failNext` 를 채워도 판정 요약 1 의 대체 단언은 그대로 선다.
- `server-only` 전파: 지원 모듈이 `reading-fixture.ts` 에서 `buildResultReading` 을 `reaction-bridge.ts` 에서 `handleReactionRequest` 를 정적으로 부르면 구현이 `server-only` 를 끌어온다. 대응은 동적 import 로 기본값만 늦게 얻는 것이다. 이를 쓰는 TC 파일 머리가 `server-only` 대체 줄을 둔다.
- 모듈 대체 경로 어긋남: 구현이 대체 대상 모듈을 옮기면 `vi.mock` 이 비껴간다. 대응: 경로는 TASK-0a 스텁 위치 그대로이며 ADR-0016·0017 6절이 고정했다. 환경 확인의 (a)(c)가 대체가 닿는지 `getResultReadingSource`·`getReactionStore` 호출로 확인한다.
- 앞 에픽 지원 모듈 결합: 앞 에픽이 이름을 바꾸면 import 가 깨진다. 대응은 다시 내보내기와 import 를 이름 그대로 쓰는 것이다. 앞 에픽 `env:` 테스트가 같은 실행에서 함께 돈다.
- `READINGS` 비용: 입력 32개 이상이 `ko`·`en` 로 `buildResultReading` 을 돈다. 대응은 모듈 안 캐시다.
- fan-in: 기존 export 를 고치지 않아 수정 파일이 0건이다. graphify skip 사유: 워크트리에서 graphify MCP 가 막혀 있고 변경이 신규 파일뿐이다.
- 트레이드오프: 다리가 `hold()` 에서 처리기를 먼저 부르는 쪽을 골랐다. 반대(release 뒤 부르기)는 TC-010 의 "hold 동안 저장소 비어 있음" 같은 단언을 쓸 수 있지만 문구가 "응답을 미룬다"라 글자 그대로 따랐다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(e) 충족 · integration integration_test/acceptance/result-expectation-gap/env.test.ts (맨 명령 5건 통과). 래퍼 green. V2·V3 은 batch 3 에서 대조 | skip: 신규 파일뿐이고 기존 export 를 바꾸지 않음. 워크트리에서 graphify MCP 가 막혀 있음 | 안 돌림: 스텁 위 환경 확인이라 되돌릴 구현 변경이 없음 | 테스트: integration_test/acceptance/result-expectation-gap/env.test.ts ← V1(e) — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 4 (환경 확인이라 결함 종류는 가장 가까운 것으로 대응)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V 대응. 계획 밖으로 더했던 uxKey 머리 확인 케이스 1개는 자명해 삭제<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(a) 충족 · integration integration_test/acceptance/result-expectation-gap/env.test.ts<br>V1(b) 충족 · 같은 파일<br>V1(c) 충족(재조정: failNext 한 번 실패 단언은 구매 저장소로 대체, 반응 저장소는 넘긴 저장소 그대로 내기와 failNext 가 함수인지까지. 사유: 스텁 failNext 가 빈 몸체) · 같은 파일. 맨 명령 16건 통과, 래퍼 green | skip: 신규 파일뿐이고 기존 export 를 바꾸지 않음. 워크트리에서 graphify MCP 가 막혀 있음 | 안 돌림: 스텁 위 환경 확인이라 되돌릴 구현 변경이 없음 | 테스트: integration_test/acceptance/result-expectation-gap/env.test.ts ← V1(a)(b)(c) — 이번 batch 추가 케이스 11개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 6 (환경 확인이라 가장 가까운 종류로 적음)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개. 계획에는 한 개로 적힌 대표 결과 고르기를 시나리오 셋(4개 우선·3개 물러남·빈 목록)으로 나눔. 계획 밖으로 OWNER_SECRET 되돌리기 케이스 1개 더함<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(d) 충족 · widget test/acceptance/result-expectation-gap/env.test.tsx (이 에픽 맨 명령 24건 통과)<br>V2 충족 · static 래퍼 GATE_VERIFY_RESULT=green (새 파일 전부 `**/acceptance/**` 아래)<br>V3 충족 · static git diff --name-only 가 접두어 두 개와 이 구현 문서뿐<br>V1 앞 에픽 `env:` 이름 그대로 통과 · 맨 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 는 222건 통과 3건 실패. 실패 3건(open-to-unlock support-ux-copy·consent-record·support-ux-registry)은 open-to-unlock brief.md 원문과 대조하다 어긋난 것으로 이 task 파일과 무관하며 앞 에픽 `env:` 중 이름이 같은 케이스 외 실패는 이 task 가 만들지 않음 | skip: 신규 파일뿐이고 기존 export 를 바꾸지 않음. 워크트리에서 graphify MCP 가 막혀 있음 | 안 돌림: 스텁 위 환경 확인이라 되돌릴 구현 변경이 없음 | 테스트: test/acceptance/result-expectation-gap/env.test.tsx ← V1(d) — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 8 (환경 확인이라 가장 가까운 종류로 적음)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 에픽 TC 파일이 `vi.mock` 으로 갈아 끼우는 줄(복사용)은 각 지원 모듈 머리 주석이 정본이다.
- TC-007·035 가 쓰는 "결과 id → open-to-unlock 가짜 리포트" `report-content-source` 대응은 이 task 범위 목록에 없다. TASK-0b 가 `FORBIDDEN_SENTENCES` 와 함께 직접 둔다.
- 스텁 동안 `SELECTION_FIXTURE_INPUTS` 가 비어 `READINGS` 가 빈 목록이다. `env:` 테스트는 그 목록 길이를 단언하지 않는다.
- 공유 vitest 설정 파일은 두지 않는다. 환경은 파일 머리 주석과 `vi.mock` 으로 정한다(테스트 계획 4절).
