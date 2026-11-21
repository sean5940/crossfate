<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-12
last-reviewed: 2026-11-12
status: draft
epic-key: epic-20261104
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d epic-20261104 TC 가 함께 쓸 픽스처·Key·문구 상수와 GA4·관찰자·공유·네트워크 대역을 QA 지원 모듈에 두고 이 저장소에서 서는지 확인한다

## 판정 요약

- 만드는 것: `integration_test/acceptance/epic-20261104/support/` 일곱 파일(keys·copy·copy-heads·clock·dom·context·fixtures)과 `test/acceptance/epic-20261104/support/` 일곱 파일(ga4·observer·share·network·press·shared·jsdom-sqlite), 환경 확인 시험 둘(`env.test.ts` node, `env.test.tsx` jsdom). 앞 에픽 지원 모듈은 고치지 않고 가져다 쓴다. 쓰기 범위는 두 acceptance 폴더와 이 문서뿐이다.
- 지금 판정할 것:
  1. 결과·초대·궁합·구매 픽스처의 DB 는 test plan 1절 글자(`sqliteD1()`)가 아니라 TASK-0a 가 둔 `fixtureDb()`(`sqliteD1()` 을 `numberedD1` 로 감싼 것)로 잡는다. 구매 시드·초대·잠긴 궁합이 한 DB 를 봐야 하고 구매 저장소의 `?1` 자리표시를 `sqliteD1()` 만으로는 못 묶는다(`apps/web/test-support/epic-20261104/fixtures.ts` 머리 주석). 원문 위치는 `context/TASK-0d.md` 2절 「출생 입력 픽스처」.
  2. 판매가 꺼진 「`ko` + 꺼진 나라」 판은 `ko` 렌더에 `isPaidSaleOpen` false 를 강제해 흉내 낸다. TASK-0a 진입점에 접속 나라 칸이 없고 `fixtureHeadersModule` 은 쿠키 헤더만 낸다. 원문(`context/TASK-0d.md` 2절 「언어·판매 문맥」)의 「접속 나라를 꺼진 나라로 흉내 낸 요청」 과는 다르다.
  3. `env:` 시험을 마지막 batch 에 몰지 않고 모듈마다 같은 batch 에 둔다(batch 1~9). 커밋마다 200줄 안에서 서는지 바로 본다. V1~V5 전체 확인은 batch 9 다.
  4. 범위를 넓혀 jsdom 용 D1 대체 `jsdom-sqlite.ts` 를 더한다. 앞 에픽은 `sqliteD1.ts:25` 의 `new URL(…, import.meta.url)` 가 jsdom 에서 깨져 파일 저장소 샌드박스를 따로 지었다. TASK-0a 진입점은 `numberedD1` 을 정적 import 하므로 jsdom 파일이 진입점을 import 하는 순간 던질 수 있다(TASK-0a 구현 문서 batch 15 기록). 0b·0p·0q 가 같은 우회를 각자 짓지 않게 한 곳에 둔다. 범위 밖이면 batch 9 의 이 파일과 시험만 뺀다.
  5. V3 「문구 기대값 상수가 `context/TASK-0d.md` 4절 글과 글자가 같다」 는 테스트 안 상수가 그 파일에 부분 문자열로 들어 있는지를 파일을 읽어 견주는 것으로 읽는다.
  6. 새 제한 사실 문장(해요체)의 운영 상수 자리가 ADR-0029 6절 export 에 없어 `assertLegalCopy` 가 견주지 않는다. 다섯 칸(`deliveryMethod`·`withdrawalNotice`·`anyoneOpensNotice`·`consentLabel`·`payButton`)과 `RECEIPT_WITHDRAWAL_KO` 만 견준다. 제한 사실 문장은 `restriction_sentence` Key 요소 글을 읽는 TC 몫이다.
  7. `T_OLD`·`T_NEW` 는 호출마다 새 `Date` 를 내는 함수 `T_OLD()`·`T_NEW()` 로 둔다(앞 에픽 `R0()` 관례). `Date` 객체를 공유해 TC 사이에 값이 새는 것을 막는다.
- 남은 위험: (1) 인수 경로는 typecheck·lint 밖이라 지원 모듈의 타입 오류를 게이트가 못 잡는다. (2) jsdom 에서 TASK-0a 진입점 전체 import 가 `sqliteD1` 말고 다른 이유로 막힐 수 있다(실행해 보지 못했다). batch 9 시험이 알려 준다. (3) V3 원문 대조가 `.planning/epics/epic-20261104/context/TASK-0d.md` 를 읽으므로 에픽 종료 뒤 그 파일이 지워지면 이 한 시험이 실패한다(open-to-unlock `support-ux-copy.test.ts` 가 같은 방식). (4) `DELETE_KEY` 가 null 이라 이 Key 를 쓰는 TC 는 레지스트리에 Key 가 더해질 때까지 요소를 못 찾아 실패한다. (5) `verify_gate_mapping.py` 가 `skipped` 를 낸다. task V 줄이 `- [ ] V1 [integration·widget]: …` 꼴이라 스크립트의 V 정규식(`V{n}` 바로 뒤 `:`)이 읽지 못해서다. task 는 고칠 수 없어 V1~V5 의 배정 누락과 게이트 값은 4절 표를 손으로 대조했다. 대조용으로 `[…]` 를 뗀 사본을 `--planning-root` 로 돌린 결과는 반환 보고에 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 카카오 공유 함수 자리 | TASK-5(카카오 버튼을 만들 때 자리가 정해진다) | Source 에 카카오 공유 호출이 없다. 대역을 `window.Kakao`(`init`·`isInitialized`·`Share.sendDefault`·`Share.sendScrap`)에 인자를 기록하는 꼴로 가정했다. TASK-5 가 실제 호출 자리를 확정하면 `share.ts` 의 대역 자리를 맞추고 이 가정을 닫는다 |
| 「이 결과 지우기」(`DeleteReading`) Key `DELETE_KEY` | 디자이너 레지스트리 추가 | `data-ux-key` 가 없어 값을 지어내지 않고 `null` 로 둔다. 레지스트리에 Key 가 더해지면 `keys.ts` 의 `DELETE_KEY` 를 그 값으로 바꾸고 env 시험의 null 단언을 값 단언으로 고친다 |

## 1. 가정·전제

시험 환경 task(`kind: scaffold`, `owner_function: qa`)라 새 화면·뷰가 없다. 컨테이너 대안과 근본 원인 표는 해당 없음이다.

- A1: 구현 코드(apps/web 운영 컴포넌트·서버 모듈 본문)는 읽지 않았다. 읽은 것은 TASK-0a 시험 진입점(`test-support/epic-20261104/fixtures.ts`·export 목록·`__tests__/epic-20261104-forms.test.ts` 의 모듈 대체 줄), `birth-flow.ts`(시험 진입점), `legal-editions.ts`·`checkout-messages.ts` 의 값 상수, `gtag-probe.ts`, `lib/__tests__/{sqliteD1,numberedD1}.ts` 시험 대역, 앞 에픽 지원 모듈과 `env.test.ts(x)` 다. GA4 대역의 이벤트 세기 경로를 보려고 `lib/analytics/client.ts` 의 `trackEvent`·`trackEventThen` 도 읽었다.
- A2: 지원 모듈 파일 이름에 `.test.` 를 넣지 않는다. apps/web 서버 모듈은 정적 import 하지 않고 함수 안에서 동적 import 한다(`server-only` 대체 줄은 시험 파일 머리에만 걸리므로). 타입은 `import type` 만 쓴다. `new URL(…, import.meta.url)` 를 쓰지 않고 경로는 `dirname(fileURLToPath(import.meta.url))` 로 푼다(jsdom 에서 `open-to-unlock/support/page-env.ts` 가 이 방식으로 선다).
- A3: `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 시험 파일 머리에 N절 2번의 줄을 복사한다. `@/lib/db` 대체 값은 진입점 전체가 아니라 `@/test-support/epic-20261104/fixtures` 에서 가져온다. 진입점 전체는 `forms.ts` 가 페이지를 거쳐 `@/lib/db` 를 import 하므로 factory 안에서 순환한다(TASK-0a 의 forms 시험이 같은 이유로 `fixtures` 를 쓴다).
- A4: 결과를 만든 브라우저는 `@/server/result-view/request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 소유 쿠키(`own_<id>=…`)를 내는 문맥이다. 다른 브라우저는 쿠키 없음(null)·다른 결과 쿠키·변조 쿠키 셋이다. 서명은 앞 에픽 `result-expectation-gap/support/browser-context.ts` 가 시험 열쇠로 계산한다. 초대의 owner·guest 문맥은 TC 가 `invitePageElement(locale, id, { creatorResultIds })` 로 만든다.
- A5: 영어 켬은 `@/i18n/config` 모듈 대체(앞 에픽 `english-context.ts` 의 `englishConfigModule`)로 `enabledLocales`·`isEnabledLocale`·`isLocaleEnabled` 를 ko·en 켬으로 바꾼다. 환경 값(`ENABLED_LOCALES`·`GLOBAL_LAUNCH`)은 건드리지 않는다(test plan 4절). 판매 여부는 `module-holders.ts` 의 `useSaleOpen`·`paidSaleGateModuleOf` 로 정한다.
- A6: Key 정본은 brief 5.2~5.8 레지스트리 표에서 `uxkey:` 를 뗀 값이다. 이 에픽 Key 는 52개다(화면 02·03·04·05·06·07 순서로 6·11·7·2·11·15). 기존 Key 22개는 test plan 1절 「Key 표기」 값이고 산 결과 자리 Key 셋은 TASK-0a 가 확인한 `ux.open_to_unlock.01.*` 값이다. 구현 Key 상수를 import 하지 않는다.
- A7: 출생지는 앞 에픽 관례대로 `Seoul`·`Busan` 을 장소 이름 칸(`placeName`)에 담는다(`BirthFixtureInput` 이 출생지를 이 칸 하나로만 받는다). P1 `1990-05-17` 남 `08:30` `별빛테스트` / P2 `1985-11-03` 여 시각 없음 닉네임 없음 / P3 `2001-02-03` 성별 없음 `23:40` `QA두번째`.
- A8: 누름·키보드 도우미는 `@testing-library/react` 가 내보내는 `fireEvent`(`@testing-library/dom` 의 것을 `act` 로 감싼 것)로 쓴다. `@testing-library/user-event` 가 lockfile 에 없고 처리기가 상태를 바꿔 그려질 때까지 기다리게 하려는 것이다.
- A9: GA4 차단 판 셋은 epic-20261102 `ga4-failure.test.tsx` 의 `installBlocking` 을 옮긴다. (가) `gtag` 없음 (나) 콜백을 안 부름(`callbackDelayMs: null`) (다) 부를 때마다 던짐. `installGtagProbe` 는 고치지 않는다.
- A10: 앞 에픽 지원 모듈은 import 해 다시 내보내기만 한다.

## 2. 영향 파일

새 파일만 만든다(두 폴더가 이 에픽에 처음 생긴다). 아래 「손대지 말 것」의 재사용 대상은 모두 Read 로 실재를 확인했다. 경로 머리 `I/` = `integration_test/acceptance/epic-20261104/`, `W/` = `test/acceptance/epic-20261104/`.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/epic-20261104/support/keys.ts` | 신규 | 이 에픽 Key 52개·기존 Key 22개·산 결과 자리 Key 셋·`DELETE_KEY`(null) | read |
| `integration_test/acceptance/epic-20261104/support/copy.ts` | 신규 | `context/TASK-0d.md` 4절 글을 옮긴 문구 상수와 원문 읽기 | read |
| `integration_test/acceptance/epic-20261104/support/copy-heads.ts` | 신규 | 운영 상수별 머리 단언 넷 | read |
| `integration_test/acceptance/epic-20261104/support/clock.ts` | 신규 | `T_OLD()`·`T_NEW()`와 `Date` 만 바꾸는 시계 | read |
| `integration_test/acceptance/epic-20261104/support/dom.ts` | 신규 | 「바로 다음 요소」·「접힌 영역」 판정과 스트리밍 렌더 문서 | read |
| `integration_test/acceptance/epic-20261104/support/context.ts` | 신규 | 브라우저·영어 켬·판매 열림/꺼짐 문맥과 되돌리기 | read |
| `integration_test/acceptance/epic-20261104/support/fixtures.ts` | 신규 | P1~P3, 결과·초대·잠긴 궁합·산 결과·연 궁합 만들기 | read |
| `integration_test/acceptance/epic-20261104/env.test.ts` | 신규 | node 환경 확인 시험(V1 a·b·c·d·f, V3). 이름은 `env:` 로 시작하고 TC-ID 없음 | read |
| `test/acceptance/epic-20261104/support/ga4.ts` | 신규 | GA4 대역 설치·이벤트 세기·매개변수 거르기·머리 단언·차단 판 | read |
| `test/acceptance/epic-20261104/support/observer.ts` | 신규 | `IntersectionObserver` 대역 다시 내보내기와 `threshold` 목록 | read |
| `test/acceptance/epic-20261104/support/share.ts` | 신규 | 클립보드·카카오 자리·`navigator.share` 대역 | read |
| `test/acceptance/epic-20261104/support/network.ts` | 신규 | `fetch`·XHR `open`·`sendBeacon`·`EventSource` 기록과 실패 대역 | read |
| `test/acceptance/epic-20261104/support/press.ts` | 신규 | 누름·Enter·Space·Tab·focus 도우미 | read |
| `test/acceptance/epic-20261104/support/shared.ts` | 신규 | jsdom TC 가 한 경로로 가져오는 모음(`context.ts` 제외) | read |
| `test/acceptance/epic-20261104/support/jsdom-sqlite.ts` | 신규 | `@/lib/__tests__/sqliteD1` 의 jsdom 용 대체 모듈 값 | read |
| `test/acceptance/epic-20261104/env.test.tsx` | 신규 | jsdom 환경 확인 시험(V1 e, V2). 이름은 `env:` 로 시작하고 TC-ID 없음 | read |
| `.planning/epics/epic-20261104/impl/TASK-0d.md` | 수정(6절 기록만) | 워커가 batch 마다 6절 표를 채운다 | read |

**손대지 말 것**(import 만 한다): `integration_test/acceptance/{epic-20261102,e2-e3-54-23,global-launch,result-expectation-gap,open-to-unlock}/support/**` 와 그 에픽들의 `env.test.ts(x)`, `test/acceptance/{epic-20261102,e2-e3-54-23}/support/**`, `test/acceptance/epic-20261102/ga4-failure.test.tsx`, `apps/web/lib/analytics/__tests__/gtag-probe.ts`, `apps/web/lib/__tests__/{sqliteD1,numberedD1}.ts`, `apps/web/test-support/epic-20261104.ts` 와 `epic-20261104/*.ts`, `apps/web/**`, `packages/**`, `vitest.config.ts`·`package.json`·`.github/**`. 건드리면 회귀 나는 것은 CIC-0001 이 인수 시험 경로를 돌리지 않는 것과 앞 에픽 인수 시험·`env:` 시험이 green 인 것이다.

## 3. Commit 로드맵

모든 batch 의 검증은 그 batch 가 더한 시험 파일을 포함해 `corepack pnpm test <경로>` 로 돌린 결과다(`I/` 만 있으면 `integration_test/acceptance/epic-20261104`, `W/` 만 있으면 `test/acceptance/epic-20261104`).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | Key 상수 | `I/support/keys.ts`, `I/env.test.ts` | Key 시험 green(52개·화면별 6/11/7/2/11/15·중복 0·기존 22개와 안 겹침·`DELETE_KEY` null) |
| 2 | 문구 상수와 머리 단언 | `I/support/copy.ts`, `I/support/copy-heads.ts`, `I/env.test.ts` | 빈 문자열 0 과 모든 상수가 `context/TASK-0d.md` 에 부분 문자열로 존재. 머리 단언 함수는 부르지 않는다 |
| 3 | 시각·DOM 도우미 | `I/support/clock.ts`, `I/support/dom.ts`, `I/env.test.ts` | `T_OLD < HAEYO_EDITION_LIVE_AT < T_NEW`, `Date` 만 가짜 시계 아래 `setTimeout` 10ms, 바로 다음 요소, 접힌 영역, `JSDOM` Key 찾기. 판정(경계값 `T_OLD` 중간 시각, 판정 순서 접힌 영역)을 같은 batch 시험이 받는다 |
| 4 | 문맥 모듈 | `I/support/context.ts`, `I/env.test.ts` | 파일 머리에 `vi.mock` 줄을 더한다. `readRequestCookieHeader`·`enabledLocales`·`isPaidSaleOpen` 대체와 되돌림 |
| 5 | 픽스처 모듈 | `I/support/fixtures.ts`, `I/env.test.ts` | `server-only` 대체 뒤 `assemble`·진입점 import, P1 결과 → 초대 → P2 값 잠긴 궁합 `outcome.ok` true·`created` 1, 산 결과·연 궁합 시드 |
| 6 | GA4 대역(jsdom) | `W/support/ga4.ts`, `W/env.test.tsx` | 머리 단언 1건·매개변수 거르기·차단 판 셋 |
| 7 | 관찰자·공유·네트워크 대역(jsdom) | `W/support/observer.ts`, `W/support/share.ts`, `W/support/network.ts`, `W/env.test.tsx` | 관찰자 `fire` 한 번과 `threshold`, `fetch('/x')` 1건, 클립보드 reject, 카카오 자리 기록, `navigator.share` 두기/지우기, 되돌린 뒤 전역 복원 |
| 8 | 누름·키보드 도우미(jsdom) | `W/support/press.ts`, `W/env.test.tsx` | RTL 로 그린 버튼에 누름·Enter 가 처리되고 focus 가 간다 |
| 9 | 모음과 jsdom D1 대체, 전체 확인 | `W/support/shared.ts`, `W/support/jsdom-sqlite.ts`, `W/env.test.tsx` | 두 경로를 함께 돌린 `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104`(V1·V2·V3), `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104`(V4), `git diff --name-only origin/epic/epic-20261104...HEAD`(V5) |

결함 종류 다섯 중 새로 쓰는 판정이 지원 모듈 안에 있으면 그 판정을 부르는 `env:` 시험이 같은 batch 포함 파일에 들어 있다. 이 task 의 산출이 시험 지원 코드라 `env:` 시험이 곧 그 단위 시험이다. 별도 `unit` 파일은 두지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3, 4, 5 | integration | `I/env.test.ts` 의 `env:` 시험: (a) `server-only` 대체 뒤 `@/server/result-view/assemble`·`@/test-support/epic-20261104` 를 동적 import 해 `assembleResultBody`·`seedInviteForTest` 가 함수 (b) 결과를 만든 브라우저에서 `readRequestCookieHeader()` 가 `own_<id>=` 로 시작하고 다른 브라우저에서 null 이며 `enabledLocales()` 가 `en` 을 담고 `useSaleOpen` 으로 `isPaidSaleOpen` 이 true/false 가 되고 `resetEpicContext()` 뒤 원래 판정(ko true, en false) (c) `new JSDOM(html).window.document` 에서 `[data-ux-key="x"]` (d) `Date` 만 가짜 시계 아래 `setTimeout(…, 10)` 이 끝나고 `Date.now()` 가 기준 시각 (f) `createLockedMatch()` 가 P1 결과 → 초대 → P2 값 `submitInviteFormForTest({ store: 'ok' })` 로 `outcome.ok` true·`created` 1 | `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/result-view/assemble` 과 `apps/web/test-support/epic-20261104` 를 import 할 수 있다, (b) `readRequestCookieHeader()`·`enabledLocales()`·`isPaidSaleOpen` 을 `vi.mock` 으로 바꾸고 되돌릴 수 있다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) `vi.useFakeTimers({ toFake: ['Date'] })` 아래에서 `setTimeout(…, 10)` 이 실제로 끝난다, (e) jsdom 파일에서 `@testing-library/react` 로 버튼을 렌더하고 `fireEvent` 누름·Enter 가 처리된다, (f) P1 결과로 초대를 만들고 P2 값으로 잠긴 궁합을 만드는 픽스처 도우미가 `outcome.ok` true·`created` 1 을 낸다. |
| V1 | 8 | widget | `W/env.test.tsx` 의 `env:` 시험 (e): `@testing-library/react` 로 `<button onClick>` 을 렌더하고 `press` 가 처리기를 1회 돌려 글이 바뀌며 `pressEnter` 가 keydown·click·keyup 을 보내 한 번 더 처리하고 `focusOn` 뒤 `document.activeElement` 가 그 버튼 | `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/result-view/assemble` 과 `apps/web/test-support/epic-20261104` 를 import 할 수 있다, (b) `readRequestCookieHeader()`·`enabledLocales()`·`isPaidSaleOpen` 을 `vi.mock` 으로 바꾸고 되돌릴 수 있다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) `vi.useFakeTimers({ toFake: ['Date'] })` 아래에서 `setTimeout(…, 10)` 이 실제로 끝난다, (e) jsdom 파일에서 `@testing-library/react` 로 버튼을 렌더하고 `fireEvent` 누름·Enter 가 처리된다, (f) P1 결과로 초대를 만들고 P2 값으로 잠긴 궁합을 만드는 픽스처 도우미가 `outcome.ok` true·`created` 1 을 낸다. |
| V2 | 6, 7 | widget | `W/env.test.tsx` 의 `env:` 시험: 관찰자 대역에 `fire(target, { isIntersecting: true, intersectionRatio: 0.6 })` → 콜백 1회와 기록된 `threshold` 반환, `fetch('/x')` 직접 호출 1건 기록, GA4 머리 단언이 `trackEvent('result_section_open', { section: 'love' })` 1건을 세고 대역이 없으면 0건인 반대 짝, 클립보드 reject 판에서 `writeText` 가 reject 하고 기본 판에서는 resolve | 지원 모듈 확인 테스트(`env:` 접두)가 관찰자 대역에 `fire(target, { isIntersecting: true, intersectionRatio: 0.6 })` 를 주면 콜백이 한 번 불리고 기록된 `threshold` 를 돌려주며, 네트워크 대역이 `fetch('/x')` 직접 호출을 1건으로 기록하고, GA4 대역 머리 단언이 `result_section_open` 1건을 세며, 클립보드 대역이 reject 판에서 reject 하는 것을 단언하고 통과한다(대역이 늘 아무것도 하지 않아 거짓 통과하는 일을 막는다). <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1, 2, 3 | static | `corepack pnpm test integration_test/acceptance/epic-20261104` 안의 `env:` 시험 이름: 「Key 값에 중복이 없다」(52 + 22 + 3 이 모두 다른 문자열)·「문구 상수에 빈 문자열이 없다」·「문구 상수가 `context/TASK-0d.md` 4절 글에 그대로 들어 있다」·「`T_OLD < HAEYO_EDITION_LIVE_AT < T_NEW`」. 검사는 batch 1·2·3 에서 이 task 가 만든다 | Key 상수에 중복이 0, 문구 기대값 상수에 빈 문자열이 0 이고 `context/TASK-0d.md` 4절 글과 글자가 같은 것을 `env:` 테스트가 단언한다. `T_OLD < Date.parse(HAEYO_EDITION_LIVE_AT) < T_NEW` 를 단언한다. |
| V4 | 9 | static | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 출력의 실행 파일 목록에서 `epic-20261104` 를 grep 해 0줄이고 종료 코드 0. 게이트 `gate_verify.sh --base origin/epic/epic-20261104` 의 `GATE_VERIFY_RESULT=green`. 새 검사 파일은 만들지 않는다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. |
| V5 | 9 | static | `git diff --name-only origin/epic/epic-20261104...HEAD` 의 각 줄이 `test/acceptance/epic-20261104/`·`integration_test/acceptance/epic-20261104/` 로 시작하거나 `.planning/epics/epic-20261104/impl/TASK-0d.md` 인지 검사(그 밖의 줄 0). 새 검사 파일은 만들지 않는다 | `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `test/acceptance/epic-20261104/**`·`integration_test/acceptance/epic-20261104/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다. |

## 5. 리스크·트레이드오프

- 리스크 1: TASK-0a 진입점이 스텁인 동안 `lockedMatchPageElement` 같은 렌더 함수는 빈 Fragment 를 낸다. 대응: env 시험은 스텁에서도 green 인 것만 단언한다(DB 에 쓴 결과·초대·궁합 수, 모듈 대체 값, 함수 존재). 렌더 결과 모양과 문구 머리 단언은 env 에서 부르지 않는다.
- 리스크 2: `jsdom-sqlite.ts` 는 실행해 보지 못했다. 대응: batch 9 시험을 두 단으로 둔다. 먼저 `@/test-support/epic-20261104/fixtures` 만 import 해 `fixtureDb()` 가 열리고 `readings` 표가 비는지 본다. 그다음 진입점 전체 import 를 본다. 둘째가 sqlite 아닌 이유로 막히면 원인을 Notes 에 적고 blocker 로 올린다. 첫째까지 막히면 `jsdom-sqlite.ts` 와 그 시험을 빼고 TC 가 파일 저장소 샌드박스(앞 에픽 `ga4-privacy.test.tsx` 방식)를 쓰게 한다.
- 리스크 3: node 전용 import 가 jsdom 쪽 `shared.ts` 에 섞이면 jsdom 파일이 import 하는 순간 던진다. 대응: A2 의 동적 import 규칙과 batch 9 의 `shared.ts` import 시험으로 잡는다. `context.ts` 는 모음에서 뺀다.
- 리스크 4: 대역이 전역을 바꾸므로 복구가 빠지면 TC 사이로 샌다. 대응: 모든 대역에 `restore()` 와 파일 단위 `reset…()` 을 두고 env 시험 `afterEach` 가 부른다. 복구 뒤 `fetch`·`XMLHttpRequest.prototype.open`·`navigator.clipboard`·`IntersectionObserver` 가 원래 값인지 단언한다.
- 리스크 5: `.nvmrc` 가 22.23.4 인데 로컬 Node 판이 다르면 구매 시드의 `?1` 자리표시가 다르게 동작할 수 있다. 대응: DB 는 항상 `fixtureDb()`(`numberedD1`)로 연다. 판 차이로 실패하면 원인으로 기록하고 시험을 고치지 않는다.
- 트레이드오프: 문구 상수를 한 모듈에 두면 0b·0p·0q 가 같은 값을 쓴다. 대신 한 상수가 틀리면 여러 TC 가 함께 틀린다. 그래서 상수가 원문 파일에 들어 있는지를 env 시험이 먼저 막는다.
- graphify skip 사유: 영향 파일이 모두 신규 시험 지원 파일이고 export 를 바꾸는 기존 파일이 없다(공용 심볼 수정 없음). 앞 에픽 지원 모듈과 TASK-0a 진입점은 import 만 하며 caller 수를 바꾸지 않는다. QA 쓰기 범위 밖 코드를 읽지 않는 규칙에 따라 구현 파일의 fan-in 질의도 하지 않았다.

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
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 일부 충족 · static `env.test.ts` 의 「Key 값 일흔일곱이 모두 다른 문자열이다」(중복 0, 52+22+3). 나머지 V3(문구·시각)는 batch 2·3. V1 은 batch 3~5. 게이트 `gate_verify.sh --only integration_test/acceptance/epic-20261104/env.test.ts` green | skip: 신규 시험 지원 파일뿐이고 기존 export 를 바꾸지 않음. `byKey`·`allByKey` 는 앞 에픽 지원 모듈에서 다시 내보내기만 함 | 일부러 `03.guide_price` 를 `03.guide_card` 로 바꿔 중복을 넣자 「쉰둘이 모두 다르고」·「일흔일곱」 2건이 빨개졌고 되돌려 원상 | 테스트: `integration_test/acceptance/epic-20261104/env.test.ts` ← V3 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(`DELETE_KEY` null)·화면 동작 0. 나머지 5건은 지원 모듈이 서는지 보는 `env:` 확인(이 task 산출이 시험 지원 코드라 이 시험이 곧 단위 시험)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V 대응(결함 종류는 위 비고)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 일부 충족 · static `env.test.ts` 의 「문구 상수를 평탄화한 문자열은 예순여덟이고 빈 문자열이 없다」·「문구 상수가 context/TASK-0d.md 4절 글에 그대로 들어 있다」(한글이 든 글은 백틱으로 감싼 꼴, 영어는 부분 문자열). 시각 단언은 batch 3. 머리 단언 넷(`copy-heads.ts`)은 부르지 않고 함수로 불러와지는지만 봄. 게이트 `gate_verify.sh --only integration_test/acceptance/epic-20261104/env.test.ts` green | skip: 신규 시험 지원 파일뿐이고 기존 export 를 바꾸지 않음 | `typeLink` 를 「유형 풀이 보기!」 로 바꾸자 원문 일치 시험과 「한 문장을 지우면」 시험이 빨개졌고 되돌려 원상. 「한 문장을 지우면」 시험이 원문 대조가 늘 비어 있어 거짓 통과하는 일을 상시 막는다 | 테스트: `integration_test/acceptance/epic-20261104/env.test.ts` ← V3 — 케이스 7개(이번 batch 추가분) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(빈 문자열 0)·화면 동작 0. 나머지는 원문 일치·두 상수 동일·헬퍼 동작 확인(지원 모듈이 서는지 보는 `env:` 시험)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V3 또는 지원 모듈 확인 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 충족(시각 부분) · static `env.test.ts` 「T_OLD < HAEYO_EDITION_LIVE_AT < T_NEW 이고 T_OLD 는 첫 판 시각보다 뒤다」. V1 (c)(d) 충족 · integration 같은 파일의 「renderStreamDocument 로 읽은 문서에서 data-ux-key 가 x 인 요소를 찾는다」(JSDOM)·「Date 만 가짜로 바꾼 시계 아래에서 setTimeout 10ms 가 실제로 끝나고 Date.now 는 기준 시각이다」. V1 (a)(b)(f) 는 batch 4·5. 게이트 `gate_verify.sh --only integration_test/acceptance/epic-20261104/env.test.ts` green(31건 중 이번 batch 18건) | skip: 신규 시험 지원 파일뿐이고 기존 export 를 바꾸지 않음. `clock.ts` 가 읽는 `CHECKOUT_LEGAL_EDITIONS`·`HAEYO_EDITION_LIVE_AT` 은 읽기만 함 | `T_NEW` 를 +60_000 에서 -60_000 으로, `isInClosedNoticeFold` 의 `=== "false"` 를 `!== "true"` 로 바꾸자 「T_NEW 는 1분 뒤」·순서 시험·「aria-expanded 가 없으면」 3건이 빨개졌고 되돌려 원상 | 테스트: `integration_test/acceptance/epic-20261104/env.test.ts` ← V1(c)(d)·V3 — 케이스 18개(이번 batch 추가분) / 경계값 4(T_OLD 순서·가운데·T_NEW 1분·마지막 요소 null)·단위 변환 0·판정 순서 11(접힌 영역 규칙 9·바로 다음 요소 1·토글 자신 예외 1)·null 빈값 0·화면 동작 0. 나머지 3건은 시계·JSDOM 확인(`Date` 복원·타이머 실제 동작·새 Date 반환)<br>테스트 이름: 제목 18개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 18개 = 케이스 18개. 접힌 영역 케이스는 규칙마다 결과가 달라 나눈 채 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 (b) 충족 · integration `env.test.ts` 「결과를 만든 브라우저에서 readRequestCookieHeader 는 그 결과의 own_ 쿠키로 시작한다」·「쿠키 없는 다른 브라우저에서 … null」·「영어 켬 모듈 대체 아래 enabledLocales 는 en 을 담고 원래 모듈은 담지 않는다」·「useSalesOpenKo …」·「useSalesOff('en') …」·「useSalesOff('ko-foreign') …」·「resetEpicContext 뒤 isPaidSaleOpen 은 원래 판정으로 돌아가 ko 는 true 이고 en 은 false 다」. V1 (a)(f) 는 batch 5. 게이트 `gate_verify.sh --only integration_test/acceptance/epic-20261104/env.test.ts` green(44건 중 이번 batch 13건) | skip: 신규 시험 지원 파일뿐이고 기존 export 를 바꾸지 않음. 앞 에픽 `browser-context`·`english-context`·`module-holders` 는 다시 내보내기만 함 | `resetEpicContext` 에서 `restoreOwnerSecret()`·`resetModuleHolders()` 를 빼자 「resetEpicContext 뒤 isPaidSaleOpen …」이 `[false, false]` 로 빨개졌다. 같은 변이에서 열쇠 복원 시험은 앞 시험이 남긴 값을 「원래 값」 으로 읽어 통과했으므로 `not.toBe(OWNER_SECRET_FOR_TESTS)` 단언을 더하고 되돌려 green | 테스트: `integration_test/acceptance/epic-20261104/env.test.ts` ← V1(b) — 케이스 13개(이번 batch 추가분) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3(쿠키 없음 null·reset 뒤 null·reset 뒤 원래 판정)·화면 동작 0. 나머지 10건은 모듈 대체·머리 단언이 걸리고 풀리는지 보는 `env:` 확인(이 task 산출이 시험 지원 코드라 이 시험이 곧 단위 시험)<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V1(b) 대응. 머리 단언은 통과 쌍과 어긋난 문맥에서 실패하는 반대 쌍을 함께 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 (a)(f) 충족 · integration `env.test.ts` 「server-only 를 대체하면 assemble 과 시험 진입점을 불러오고 assembleResultBody·seedInviteForTest 가 함수로 나온다」·「P1 결과로 초대를 만들고 P2 값을 제출하면 잠긴 궁합 하나가 생기고 …」(`createLockedMatch` 가 `outcome.ok` true·`created` 1 을 단언한 뒤 matches 행 1 을 따로 센다). 산 결과·연 궁합 시드는 구매 저장소로 되읽어 확인. 게이트 `gate_verify.sh --only integration_test/acceptance/epic-20261104/env.test.ts` green(58건 중 이번 batch 14건) | skip: 신규 시험 지원 파일뿐이고 기존 export 를 바꾸지 않음. 진입점·앞 에픽 지원 모듈은 가져다 쓰기만 함 | `resetFixtureWorld` 에서 `resetFixtureDb()` 를 빼자 「resetFixtureWorld 를 부르면 …표가 비고」가 `[9, 3]` 으로 빨개졌고 되돌려 원상 | 테스트: `integration_test/acceptance/epic-20261104/env.test.ts` ← V1(a)(f) — 케이스 14개(이번 batch 추가분) / 경계값 3(`matchIdFromPath` 쿼리·해시, 끝 슬래시, 빈 칸)·단위 변환 0·판정 순서 0·null 빈값 4(열람 시각 null 시드, P2 시각 없음, P3 성별 없음, 초대 값의 출생지 제외)·화면 동작 0. 나머지 7건은 모듈 불러오기·시드 되읽기·초기화 확인(`env:` 확인이 곧 단위 시험)<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V1 대응. `matchIdFromPath` 셋은 입력이 달라 결과가 달라 나눈 채 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 일부 충족(GA4 부분) · widget `test/acceptance/epic-20261104/env.test.tsx` 「trackEvent 로 result_section_open 을 보내면 대역이 그 한 건을 이벤트로 센다」·「머리 단언은 대역이 result_section_open 한 건을 잡으면 통과한다」·「대역을 거둔 뒤 보낸 … 쌓이지 않는다」(대역 없으면 0건인 반대 짝). 관찰자·네트워크·클립보드 부분은 batch 7. 게이트 `gate_verify.sh --only test/acceptance/epic-20261104/env.test.tsx` green(9건) | skip: 신규 시험 지원 파일뿐이고 기존 export 를 바꾸지 않음. `installGtagProbe`·`trackEvent` 는 가져다 쓰기만 함 | `eventCalls` 가 늘 빈 배열을 내게 하자(대역 무력화) 머리 단언과 「매개변수에서 기본 칸 여섯을 빼면」 등 4건이 빨개졌고 되돌려 원상 | 테스트: `test/acceptance/epic-20261104/env.test.tsx` ← V2 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(대역 없음 0건·`config` 호출 제외)·화면 동작 0. 나머지는 사용자 정의 매개변수 거르기·차단 판 셋·콜백 유무 대조 확인(`env:` 확인이 곧 단위 시험)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V2 대응. 콜백 안 부름 판과 기본 판은 같은 조작에 결과가 달라 나눈 채 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 충족 · widget `test/acceptance/epic-20261104/env.test.tsx` 「관찰 중인 대상에 isIntersecting 참과 비율 0.6 으로 fire 하면 콜백이 한 번 불리고 인자가 그대로다」·「threshold 를 배열로 주거나 안 준 관찰자도 … 기록된 threshold」·「fetch('/x') 를 직접 부르면 fetch 한 건이 기록되고 …」·「클립보드 reject 판에서 writeText 는 reject 하고 …」·「되돌리면 fetch·XMLHttpRequest open 이 원래 함수이고 sendBeacon·EventSource 는 다시 없다」·「공유 대역을 모두 되돌리면 …」. batch 6 의 GA4 머리 단언과 합쳐 V2 전부. 게이트 `gate_verify.sh --only test/acceptance/epic-20261104/env.test.tsx` green(29건 중 이번 batch 20건) | skip: 신규 시험 지원 파일뿐이고 기존 export 를 바꾸지 않음. 관찰자 대역은 앞 에픽 `intersection-observer` 를 다시 내보내기만 함 | 클립보드 `rejectNext` 가 큐를 보지 않게(`queued.length > 99`) 하고 `fetch` 대역의 `requests.push` 를 빼자 「클립보드 reject 판 …」·「실패 판에서 fetch …」 등 4건이 빨개졌고 되돌려 원상(batch 6 의 `eventCalls` 무력화와 함께 V2 대역 거짓 통과 방지 확인) | 테스트: `test/acceptance/epic-20261104/env.test.tsx` ← V2 — 케이스 20개(이번 batch 추가분) / 경계값 0·단위 변환 0·판정 순서 1(`rejectNext` 는 첫 호출만 reject 하고 다음은 resolve)·null 빈값 3(threshold 안 줌 undefined·복원 뒤 전역 없음·`navigator.share` 끄면 undefined)·화면 동작 0. 나머지 16건은 대역이 기록·실패·복원을 하는지 보는 `env:` 확인(이 task 산출이 시험 지원 코드라 이 시험이 곧 단위 시험)<br>테스트 이름: 제목 20개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 20개 = 케이스 20개, 모두 V2 대응. 실패 판은 기록 판과 같은 조작에 결과가 달라 나눈 채 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 (e) 충족 · widget `test/acceptance/epic-20261104/env.test.tsx` 「press 로 단추를 누르면 처리기가 한 번 돌고 바뀐 글이 그려진다」·「pressEnter 는 keydown, click, keyup 순으로 보내 처리기가 한 번 돈다」·「focusOn 뒤 document.activeElement 는 그 단추다」. 게이트 `gate_verify.sh --only test/acceptance/epic-20261104/env.test.tsx` green(36건 중 이번 batch 7건) | skip: 신규 시험 지원 파일뿐이고 기존 export 를 바꾸지 않음. `pressKey`·`pressTab`·`tabStops` 는 앞 에픽 모듈을 다시 내보내기만 함 | `pressEnter` 가 Space 로 누르게 바꾸자 「pressEnter 는 keydown, click, keyup 순」이 `['keydown','keyup','click']` 으로 빨개졌고 되돌려 원상 | 테스트: `test/acceptance/epic-20261104/env.test.tsx` ← V1(e) — 케이스 7개(이번 batch 추가분) / 경계값 0·단위 변환 0·판정 순서 2(Enter 의 click 시점·Space 의 click 시점)·null 빈값 0·화면 동작 5(누름 처리·비활성 단추 두 건·focus·Tab 이동). 렌더 결과 모양은 단언하지 않고 처리기 호출과 포커스만 봄<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V1(e) 대응. 비활성 단추 두 건은 조작(클릭·Enter)이 달라 나눈 채 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 충족 · integration `integration_test/acceptance/epic-20261104/env.test.ts`(58건)와 widget `test/acceptance/epic-20261104/env.test.tsx`(43건)가 두 파일 함께 green(`--only` 두 개, `GATE_PARTIAL_RESULT=green files=2`). V2 충족 · batch 6·7. V3 충족 · batch 1·2·3. V4 충족 · static 게이트 `gate_verify.sh --base origin/epic/epic-20261104` 의 `GATE_VERIFY_RESULT=green checks=5`(`pnpm test --exclude '**/acceptance/**'`·typecheck·lint·build). 새 파일이 모두 `acceptance` 경로라 그 제외 명령에 안 든다. V5 충족 · static `git status --short` 가 `integration_test/acceptance/epic-20261104/`·`test/acceptance/epic-20261104/`·`.planning/epics/epic-20261104/impl/TASK-0d.md` 셋뿐(미커밋이라 `git diff --name-only origin/epic/epic-20261104...HEAD` 는 커밋 뒤 메인이 다시 확인) | skip: 신규 시험 지원 파일뿐이고 기존 export 를 바꾸지 않음. `shared.ts` 는 다시 내보내기만 함 | `vi.mock("@/lib/__tests__/sqliteD1", …)` 줄이 빠진 첫 실행에서 jsdom 파일 7건이 `TypeError: The URL must be of scheme file`(`sqliteD1.ts:25`, `numberedD1.ts` 경유)로 빨개졌고 줄을 더하자 43건 모두 green. 원본 `sqliteD1` 이 jsdom 에서 던지는 것과 `jsdom-sqlite.ts` 가 그것을 푸는 것을 한 번에 확인 | 테스트: `test/acceptance/epic-20261104/env.test.tsx` ← V1(e)·V2 — 케이스 7개(이번 batch 추가분) / 경계값 1(`sqliteD1UpTo(0)` 은 표 없음)·단위 변환 0·판정 순서 0·null 빈값 1(fixtures 직후 readings 행 0)·화면 동작 0. 나머지 5건은 모음 이름·진입점 불러오기·jsdom 에서 잠긴 궁합 만들기 확인<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V1·V2 의 환경 전제 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | 리뷰 권고 셋을 고쳤다. (1) GA4 기본 칸 거르기를 직접 단언하는 widget 시험 「기본 칸 여섯과 사용자 칸이 섞인 호출에서 customParams 는 사용자 칸만 남긴다」를 더했다(이전에는 `GA4_DEFAULT_PARAMS` 를 비워도 통과했다). (2) V3 문구 대조를 상수별 자리까지 보게 「자리가 헷갈리기 쉬운 문구 상수는 원문에서 자기 이름표 바로 뒤에 있다」를 더했다(제공 방법 luck-deep·match-deep 처럼 두 상수를 맞바꾸면 실패한다). (3) 결과를 만든 브라우저 머리 단언 `assertCreatorBrowserHead(resultId)` 를 `context.ts` 에 두고 운영 소유 확인으로 판정하게 했다. 통과 짝과 쿠키 없음·변조 쿠키 실패 짝을 시험한다. `keys.ts` 머리 주석의 「레지스트리와 대조하지 못했다」 를 brief 52줄 대조 결과로 고쳤다. 두 경로 함께 104건 green(`env.test.ts` 60·`env.test.tsx` 44) | skip: 신규 시험 지원 파일뿐 | 세 시험은 짝을 이룬 실패 경우를 함께 단언하거나 맞바꾼 상수에서 이름표 짝이 깨지는 꼴이라 구성상 빨개진다. 따로 변이를 돌리지는 않았다 | 테스트: `integration_test/acceptance/epic-20261104/env.test.ts` ← V1(b)·V3 — 케이스 2개 추가 / `test/acceptance/epic-20261104/env.test.tsx` ← V2 — 케이스 1개 추가<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

### 1. 파일별 export 목록 (워커가 이 이름으로 만든다)

**I/support/keys.ts** — 구현 상수를 import 하지 않는다.
- `EPIC_KEY_PREFIX = "ux.epic_20261104."`, `EPIC_KEY_NAMES`(`as const`, `NN.element` 52개), `EPIC_KEYS`, `epicKey(name)`.
  - 02: birth_form, privacy_summary, privacy_policy_link, birth_field, privacy_notice, submit_button
  - 03: result_title, type_link, guide_card, guide_price, guide_button, section_group, section_group_heading, next_actions, match_button, sticky_buy_bar, sticky_buy_button
  - 04: checkout_block, product_info, product_name, price, preview_card, preview_desc, loading_indicator
  - 05: withdrawal_label, withdrawal_text
  - 06: invite_form, form_title, privacy_summary, privacy_policy_link, birth_field, privacy_notice, submit_button, send_link_box, send_link_share, send_link_copy, loading_indicator
  - 07: type_cards, type_cards_heading, locked_score, locked_score_note, guide_card, guide_price, guide_button, share_box, share_title, share_kakao, share_copy, share_native, sticky_buy_bar, sticky_buy_button, loading_indicator
- 기존 Key 22개 이름 상수(값은 test plan 1절 「Key 표기」): `RESULT_BODY_KEY`·`TYPE_BLOCK_KEY`·`TYPE_IMAGE_KEY`·`TYPE_NAME_KEY`·`FORTUNE_SUMMARY_KEY`·`PAID_SLOT_KEY`·`RESULT_LOADING_KEY`(`ux.result_expectation_gap.01.*`), `SECTION_LIST_KEY`·`SECTION_TOGGLE_KEY`·`SECTION_BODY_KEY`(`…02.*`), `REACTION_LIST_KEY`(`…03.reaction_list`), `TIMING_BLOCK_KEY`(`ux.e2_e3_54_23.01.timing_block`), `NOTICE_FOLD_KEY`·`NOTICE_TOGGLE_KEY`·`REFUND_LINK_KEY`·`RESTRICTION_SENTENCE_KEY`(`ux.epic_20261102.04.*`), `DELIVERY_METHOD_KEY`·`WITHDRAWAL_NOTICE_KEY`·`ANYONE_OPENS_CHECKOUT_KEY`·`CONSENT_CHECKBOX_KEY`·`CONSENT_LABEL_KEY`·`PAY_BUTTON_KEY`(`ux.open_to_unlock.04.*`), 배열 `EXISTING_KEYS`.
- `TOC_KEY = "ux.open_to_unlock.01.toc"`, `ANYONE_OPENS_KEY = "ux.open_to_unlock.01.anyone_opens_notice"`, `OPEN_BUTTON_KEY = "ux.open_to_unlock.01.open_button"`, `DELETE_KEY: null`(주석에 레지스트리 추가 대기 명시), `allKeyValues()`(null 아닌 값 77개). `byKey`·`allByKey` 는 `epic-20261102/support/keys` 에서 다시 내보낸다.

**I/support/copy.ts** — 값은 `context/TASK-0d.md` 4절 글자 그대로(템플릿 `{닉네임}`·`{nickname}` 도 원문 꼴).
- `RESULT_COPY = { ko, en }`(묶음 소제목 셋 `sectionGroups: { self, timing, more }`·제목 꼴·유형 풀이 링크·안내 카드 가격/버튼·고정 구매 막대 버튼/상품 줄(ko)·다음 행동 주 버튼·불러오는 중. en 은 원문 영어 일곱), `CHECKOUT_COPY`(상품 이름·가격·미리보기 설명/제목·불러오는 중·미성년자 안내·제한 사실 문장·동의 칸·접힘 단추 둘·접힘 소제목 셋·제공 방법 `luckDeep`/`matchDeep`·청약철회 안내·누구나 열기 `luckDeep` 만·환불 정책 링크·결제 버튼·이용약관 링크), `RECEIPT_COPY`(제공 방법 문장·청약철회 칸 이름·청약철회 칸 문장. 마지막은 결제 화면 청약철회 안내와 같은 글을 따로 적어 env 시험이 같은지 본다), `INVITE_COPY`, `BIRTH_COPY`, `MATCH_COPY = { ko, en }`.
- match-deep 누구나 열기 문장은 원문이 「지금 문장에서 끝만 바꾼다」 라 상수를 두지 않는다.
- `ALL_COPY`, `flattenCopyStrings(value)`(앞 에픽 `copy.ts` 와 같은 동작), `COPY_SPEC_PATH = ".planning/epics/epic-20261104/context/TASK-0d.md"`, `readCopySpec()`(`readFileSync`. 경로는 `dirname(fileURLToPath(import.meta.url))` 에서 저장소 루트로 올라가 푼다).

**I/support/copy-heads.ts** — 모두 `async`. 어긋난 칸을 `칸: 기대 / 실제` 로 모아 `expect(mismatches, 라벨).toEqual([])` 한 번에 단언한다(앞 에픽 `assertCopyEqualsAdrConstants` 꼴). 운영 모듈은 함수 안에서 동적 import 한다.
- `assertResultCopy()`: `getResultSectionGroupMessages('ko'|'en')` 대 `RESULT_COPY.*.sectionGroups`.
- `assertGuideCardCopy()`: `getGuideCardMessages('ko'|'en').buttonLabel` 대 안내 카드 버튼 글.
- `assertInviteCopy()`: `getInviteFormMessages('ko')` 의 `titleGuest`·`titleOwner`·`submit`·`loading` 대 `INVITE_COPY`.
- `assertLegalCopy()`: `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['luck-deep']` 다섯 칸 대 `CHECKOUT_COPY`. `['match-deep']` 는 `deliveryMethod`·`withdrawalNotice`·`consentLabel`·`payButton` 만 같은 방식. `RECEIPT_WITHDRAWAL_KO` 대 영수증 청약철회 칸 문장. match-deep `anyoneOpensNotice` 는 끝이 `요.` 이고 `LEGAL_NOTICE_PAIRS_KO` 의 (`match-deep`, `anyoneOpensNotice`) 행이 있어 그 `before` 가 `OPEN_STEP_CHECKOUT_MESSAGES_KO.anyoneOpensNotice` 와 같고 `keep` 구절이 새 문장에 모두 든다(행이 없으면 실패). 스텁에서 실패하는 것이 정상이다. 제한 사실 문장과 `RECEIPT_DELIVERY_METHOD_KO` 는 견주지 않는다(판정 요약 6번).

**I/support/clock.ts** — `T_OLD(): Date`(`CHECKOUT_LEGAL_EDITIONS[0].liveAt` 과 `Date.parse(HAEYO_EDITION_LIVE_AT)` 의 중간), `T_NEW(): Date`(`Date.parse(HAEYO_EDITION_LIVE_AT) + 60_000`), `useFakeDate(at)`·`restoreClock()`(`vi.useFakeTimers({ toFake: ['Date'] })` + `vi.setSystemTime`. `e2-e3-54-23/support/fixtures.ts` 에서 다시 내보낸다). `TZ` 를 정하지 않는다.

**I/support/dom.ts** — `nextElementAfter`(`e2-e3-54-23/support/dom-order` 다시 내보내기), `renderStreamDocument`·`StreamDocument`(`epic-20261102/support/tc-helpers` 다시 내보내기), `isInFoldedRegion(element)`. 규칙은 test plan 「접힌 영역」이다. 조상 중에 `hidden` 속성·`aria-hidden="true"`·`open` 없는 `details` 의 `summary` 밖 자손(요소가 `summary` 자신이면 아니다)이 있거나 `NOTICE_FOLD_KEY` 요소 안이면서 `NOTICE_TOGGLE_KEY` 밖이고 토글의 `aria-expanded` 가 `"false"` 면 참이다. `aria-expanded` 가 없으면 넷째 규칙은 적용하지 않는다(본문이 `hidden` 이나 `details` 로 닫혀 있으면 앞 세 꼴이 잡는다). 앞 에픽 `isInFoldedArea` 는 그대로 두고 이 함수가 넷째를 더한다.

**I/support/context.ts** — 다시 내보내기: `requestCookieModule`(`browser-context`), `englishConfigModule`(`english-context`), `paidSaleGateModuleOf`·`useSaleOpen`(`module-holders`).
- `useCreatorBrowser(resultId)`(`useBrowserContext(creatorContext(resultId))` + `useOwnerSecret()`), `useOtherBrowser(resultId, kind = 'none')`(`'none' | 'other-result' | 'tampered'`), `useSalesOpenKo()`(`useSaleOpen(true)`, `'ko'` 반환), `useSalesOff(kind)`(`'en' | 'ko-foreign'`. `useSaleOpen(false)` 를 걸고 렌더할 로캘을 반환), `resetEpicContext()`(`restoreOwnerSecret()` + `useBrowserContext(null)` + `resetModuleHolders()`).
- 머리 단언 `assertSalesOpenHead()`(`isPaidSaleOpen('ko')` true)와 `assertSalesOffHead(kind)`(`enabledLocales()` 가 `en` 을 담고 해당 로캘에서 false). 함수 안에서 동적 import 한다. TC 는 시험 몸체 첫머리에서 부른다(파일 머리·`beforeAll` 에 두지 않는다. 다른 TC 가 함께 빨개지지 않게 한 앞 에픽 규칙).

**I/support/fixtures.ts** — apps/web 모듈은 함수 안에서 `await import("@/test-support/epic-20261104")` 로 가져온다. 머리 주석에 N절 2번 `vi.mock` 줄 전체를 둔다.
- `P1`·`P2`·`P3`(`BirthFixtureInput`, `import type`), `P1_VALUES`·`P2_VALUES`·`P3_VALUES`(폼 칸 name 값. `toFormValues(person)` 이 `submitBirthForm` 의 칸 옮김과 같은 규칙으로 만든다: `date`, `time` 또는 `unknownTime: "on"`, `gender`, `placeName`, `nickname`).
- `resetFixtureWorld()`(`resetFixtureDb()` + `setFixtureCookieHeader("")` + `resetEpicContext()`), `createResult(person, locale = 'ko')`(`submitBirthForm`. 결과 아이디가 비지 않음을 먼저 단언), `matchIdFromPath(path)`(쿼리·해시를 떼고 마지막 비지 않은 칸. 비면 던진다).
- `createLockedMatch(opts?)`: P1 결과 → `seedInviteForTest(locale, resultId)` → `submitInviteFormForTest({ locale, inviteId, values: P2_VALUES, store: 'ok' })`. `outcome.ok === true` 와 `created === 1` 을 먼저 단언한 뒤 `{ resultId, inviteId, matchId, matchPath }` 를 낸다.
- `seedBoughtResult(resultId, openedAt: Date | null)`: `seedPurchaseForTest('luck-deep', …, { confirmed: true, openedAt })` 뒤 `fixturePurchaseStoreModule.getPurchaseStore().findBySubject` 로 되읽어 결제 확인 시각과 `openedAt` 을 단언한다. `seedOpenedMatch(matchId, openedAt)` 는 `match-deep` 으로 같은 꼴.

**W/support/ga4.ts** — `MEASUREMENT_ID = "G-TEST1234"`, `installGa4()`(`resetAnalyticsForTest()` + `installGtagProbe({ consent: 'granted', measurementId, callbackDelayMs: 0 })`), `eventCalls(probe)`(`command === 'event'` 만), `customParams(call)`(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type` 을 뺀 객체), `assertGa4HeadAlive()`(`trackEvent('result_section_open', { section: 'love' })` 1건 확인 뒤 `restore()` 와 `resetAnalyticsForTest()`), `installGa4Blocked(kind)`(`'no-gtag' | 'no-callback' | 'throws'`, A9). `trackEvent` 는 `@/lib/analytics/client` 에서 정적 import 한다(앞 에픽 jsdom 시험과 같다).

**W/support/observer.ts** — `e2-e3-54-23/support/intersection-observer` 의 `installIntersectionObserverStub`·`resetIntersectionObserverStub`·타입을 다시 내보내고 `thresholdsOf(stub)`(인스턴스마다 기록된 `threshold`)를 더한다.

**W/support/share.ts**
- `installClipboardStub()`: `{ writes, rejectNext(error?), rejectAlways(error?), restore() }`. `navigator.clipboard` 를 `Object.defineProperty` 로 놓고 `restore` 가 원래 서술자(없었으면 삭제)로 돌린다. 받은 글을 `writes` 에 쌓고 reject 가 걸려 있으면 `Promise.reject` 를 낸다.
- `installKakaoStub()`: `{ calls: { method: 'init' | 'isInitialized' | 'sendDefault' | 'sendScrap'; args: unknown[] }[], restore() }`. `window.Kakao = { init, isInitialized, Share: { sendDefault, sendScrap } }`(미결 사안 1).
- `setNativeShare(on, options?)`: 켜면 `navigator.share` 가 받은 인자를 `shared` 에 기록하는 함수이고 끄면 `undefined` 다. 있다/없다는 `typeof navigator.share` 로 가른다. 반환 `{ shared, restore() }`. `resetShareStubs()` 가 셋을 모두 걷는다.

**W/support/network.ts** — `installNetworkRecorder(mode = 'record')`(`'record' | 'fail'`): 반환 `{ requests: { kind: 'fetch' | 'xhr' | 'beacon' | 'eventsource'; url: string; method?: string }[], restore() }`. `fetch`(기록 후 `record` 면 빈 `Response`, `fail` 이면 `TypeError` reject), `XMLHttpRequest.prototype.open`(기록 후 `fail` 이면 throw), `navigator.sendBeacon`(jsdom 에 없어 정의. `fail` 이면 false), `EventSource`(없어 정의. 생성자가 기록하고 `fail` 이면 `onerror` 를 마이크로태스크로 부른다). 실제 네트워크에 닿지 않는다. `resetNetworkRecorder()` 가 겹쳐 놓은 대역까지 걷는다. 위치 이동 기록 대역은 `checkout-flow` 의 `installLocationRecorder`·`resetLocationRecorder` 를 `shared.ts` 에서 다시 내보내고 새로 만들지 않는다.

**W/support/press.ts** — `press(el)`(`act` 안 `fireEvent.click`), `pressEnter(el)`·`pressSpace(el)`(`epic-20261102/support/keyboard.ts` 의 `pressKey` 위임), `focusOn(el)`(`act` 안 `el.focus()`), `pressTab`·`tabStops` 다시 내보내기.

**W/support/shared.ts** — `ga4`·`observer`·`share`·`network`·`press` 전부와 `I/support/{keys,copy,clock,dom,fixtures}`, `installLocationRecorder`·`resetLocationRecorder`·`createEventLog`(`checkout-flow`), `found`(`open-to-unlock/support/assert-helpers`), `React`·`renderToHtml`(`open-to-unlock/support/web-modules`). `I/support/{context,copy-heads}` 는 뺀다.

**W/support/jsdom-sqlite.ts** — `sqliteD1ModuleForJsdom = { sqliteD1, sqliteD1UpTo, tableColumns }`. `apps/web/lib/__tests__/sqliteD1.ts` 와 같은 일을 하되 이관 폴더를 `resolve(dirname(fileURLToPath(import.meta.url)), "../../../../apps/web/migrations")` 로 푼다. `node:sqlite` 는 `createRequire(import.meta.url)("node:sqlite")` 로 연다. 원본을 import 하지 않는다(원본은 모듈 로드 때 던진다).

### 2. 시험 파일 머리에 복사하는 줄

상대 경로는 `integration_test/acceptance/epic-20261104/` 바로 아래 시험 파일 기준이다(jsdom 파일은 `./support/…` 로 같은 모양). next 는 apps/web 에만 깔려 있어 루트 시험 파일에서는 `@/node_modules/…` 꼴로 건다(`open-to-unlock/support/page-env.ts` 머리 주석).

```
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("./support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.setConfig({ testTimeout: 60_000 });
```

jsdom 파일(batch 9)은 한 줄을 더한다: `vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/jsdom-sqlite")).sqliteD1ModuleForJsdom);`. `afterAll` 에서 `vi.doUnmock("@/i18n/config"); vi.resetModules();` 로 대체를 푼다(`english-context.ts` 머리 주석). 줄의 모듈 경로가 맞는지는 env 시험이 실제로 대체되는지로 확인한다: batch 4 는 대체한 `enabledLocales` 가 `en` 을 담는지, batch 5 는 `fixtureDb()` 에 쓴 결과가 읽히는지 본다.

### 3. env 시험 요지 (이름은 모두 `env:` 로 시작, TC-ID 없음)

- node `env.test.ts`(머리 `// @vitest-environment node`): batch 1 Key 개수·형식·중복·`DELETE_KEY` null. batch 2 문구 상수 빈 문자열 0·원문 부분 문자열 일치(어긋난 상수 이름을 모아 보임)·영수증 청약철회 문장과 결제 화면 청약철회 안내가 같은 글. batch 3 `T_OLD < live < T_NEW`·호출마다 새 `Date`·가짜 `Date` 아래 실제 타이머·복원·`nextElementAfter` 넷·`isInFoldedRegion` 참/거짓 각각. batch 4 소유 쿠키·다른 브라우저 셋·`resetEpicContext()` 뒤 원상·`enabledLocales()` 대체 값 대 `vi.importActual` 값·판매 열림/꺼짐과 되돌림·머리 단언이 어긋난 문맥에서 실패. batch 5 함수 import·P1 결과 `readings` 행 1·잠긴 궁합 `outcome.ok`/`created` 1/`matches` 행 1·`matchIdFromPath` 경계·구매 시드 상태·`resetFixtureWorld()` 뒤 빈 표.
- jsdom `env.test.tsx`(머리 `// @vitest-environment jsdom` + 환경 옵션 `{"url": "https://crossfate.app/"}` + classic JSX pragma 두 줄 + `afterEach(cleanup)`): batch 6 머리 단언·`customParams`·`config` 호출 제외·대역이 없으면 0건·차단 판 셋. batch 7 관찰자 `fire` 1회와 `threshold`·네트워크 네 종류 각 1건과 `fail` 판·복구 뒤 원래 함수·클립보드 resolve/reject/restore·카카오 인자 기록·`navigator.share` 있음/없음. batch 8 `press`·`pressEnter`·`pressSpace`·`focusOn`·비활성 단추는 Enter 가 처리기를 안 부름. batch 9 `shared.ts` export 정의·`jsdom-sqlite` 를 건 채 `fixtures` import 와 `readings` 행 0·진입점 전체 import 에서 `lockedMatchPageElement` 가 함수.

### 4. 워커 주의

- 앞 에픽 지원 모듈과 `apps/web/**` 를 고치고 싶어지면 멈추고 이유를 적어 blocker 로 올린다. 쓰기 범위 밖이다.
- 렌더 결과나 문구 머리 단언을 `env:` 에서 부르지 않는다. 스텁에서 실패하고 구현 뒤 달라질 수 있다.
- revert-to-red 는 그 batch 의 판별 시험이 대역을 일부러 깨뜨렸을 때(예: `restore` 를 비움, `isInFoldedRegion` 의 `hidden` 분기 제거) 실패하는지 본다.
- 지금 `T_OLD()` 는 첫 판 `liveAt`(`1970-01-01T00:00:00+09:00`, TASK-0a 임시값)과 `2026-12-31T23:00:00+09:00` 의 중간(약 1998년)이다. 첫 판의 실제 `liveAt` 은 TASK-0a 가 못 찾은 미결이다. 함수가 호출 때 두 값을 읽으므로 값이 바뀌어도 맞는다.
