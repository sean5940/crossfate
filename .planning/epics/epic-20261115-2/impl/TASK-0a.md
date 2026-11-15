<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: epic-20261115-2
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261115-2/brief.md
  - .planning/epics/epic-20261115-2/tasks/TASK-0a.md
  - .planning/epics/epic-20261115-2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0034 6절 모듈 스텁, 시험 도움 모듈 둘, UX Key 여덟, Source 확인 대응표

## 판정 요약

- 만드는 것: ADR-0034 6절의 새 모듈 여섯을 시그니처대로 스텁으로 두고(`smoke-lib` 네 export 포함) 시험 도움 모듈 둘(`landing.ts`·`share-capture.ts`)은 몸체까지 짓는다. 공유 부품 다섯 자리에 `data-ux-key` 속성 여덟을 달고 Key 때문에 깨지는 비인수 단위 시험 둘을 고친다. `context/TASK-0a.md` 4절 확인 항목의 결과는 N.2 대응표에 남긴다.
- 지금 판정할 것: task·brief 와 다르게 가는 결정은 없다. 이 문서 안에서 정한 판정은 A1(UI task 아님)·A5(Key 도우미 위치와 시그니처)·A8(V2 게이트를 `unit` 으로 배정) 셋이고 1절에 가정으로 적었다.
- 남은 위험: Source 로 닫지 못한 것이 셋이다. 운영 `cf` 칸의 `botManagement` 유무와 Analytics Engine 보관 기간·SQL API 응답 꼴은 TASK-2 배포 체크리스트로 넘긴다. `cf:preview --var` 는 코드 근거만 있고 실행하지 않았다(대안 `.dev.vars` 는 N.2). V4 의 인수 시험 견주기는 구현 뒤에 채운다. graphify 그래프가 이 worktree 에 없어 fan-in 은 Grep 으로 셌다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1 (UI task 판정): UI task 가 아니다. 바뀌는 것은 `data-ux-key` 속성뿐이고 문구·클래스·동작·DOM 순서가 그대로다. 새 화면·뷰·컨테이너가 없고 화면 명세 01~03 의 요소 자리도 그대로다. 디자인 토큰도 건드리지 않는다. 그래서 시안 대조·시각 게이트·컨테이너 대안 비교를 두지 않는다.
- A2 (batch 분할): batch 는 task 가 권한 셋 대신 여섯이다. 파일 5개 상한 때문이다. 스텁 여덟 파일을 B1~B3 으로 나누고 시험 도움을 B4 에 둔다. Key 는 화면 01·02(B5)와 03(B6)으로 가른다. B6 에 Key 때문에 깨지는 두 시험을 함께 넣어 커밋마다 `corepack pnpm test` 가 초록이다.
- A3 (순서): B4 의 도움 모듈은 B1 의 `ShareMethod`(share-tag.ts)와 `LandingSink`(landing-fetch.ts) 타입을 import 하므로 B1 뒤에 둔다. 나머지 batch 는 서로 기대지 않는다.
- A4 (스텁 몸체): 몸체는 `context/TASK-0a.md` 2.2 그대로이고 상수는 2.1 값이다. 앱 코드가 아직 스텁을 부르지 않아 화면 동작은 바뀌지 않는다. `tagShareUrl`·`stripShareTag` 는 `''` 를 돌려준다(입력 그대로가 아니다). 2.2 가 값을 정하지 않은 곳은 관습대로 둔다. `buildTrafficReport` 는 `from`·`to` 를 args 에서 되돌리고 `total` 은 `bySrc` 여덟 키가 0 이며 `total`·`identified` 가 0 이고 `unknownPercent` 가 `null` 이다. `withLanding(inner)` 은 `(request, env, ctx) => inner(request, env, ctx)` 다.
- A5 (Key 도우미): 경로는 task 가 정하지 않았다. `apps/web/components/share-ux-key.ts` 하나에 `shareUxKey(screen, element)` 를 둔다. `ux.epic_20261115_2.<screen>.<element>` 문자열을 돌려주고 `screen`·`element` 짝은 타입으로 여덟에 한정한다(`shareUxKey<S extends keyof Table>(screen: S, element: Table[S])`). 속성 이름 `data-ux-key` 는 JSX 에 직접 쓴다(`ShareBar.tsx` 175행 `epicUxKey` 호출과 같은 꼴). 모듈은 `"use client"` 없이 문자열만 만들어 서버(`SendLinkBox`)와 클라이언트(`ShareBar`·`LinkActions`)가 함께 쓴다.
- A6 (`captureOutgoingShares` 설계): `win.navigator.share`·`win.navigator.clipboard`·`win.Kakao` 셋의 원래 자기 속성 설명자(`Object.getOwnPropertyDescriptor`)를 먼저 저장하고 `Object.defineProperty` 로 대역을 단다. `restore()` 는 설명자가 없던 속성은 `delete` 하고 있던 속성은 그 설명자로 되돌린다. 시험이 capture 뒤에 `navigator.share` 를 지워도(공유 시트 없는 브라우저 흉내) `restore` 가 저장값 기준이라 맞다. 컴포넌트를 그리기 전에 부른다(`MatchShareBox` 가 마운트 때 `window.Kakao` 와 `navigator.share` 를 한 번 읽는다. `ShareBar.tsx` 133~141행). 수집 규칙은 이렇다. `share({url})` 은 `native`·`[url]`, `clipboard.writeText(글)` 은 `copy`·`[글]`, `sendScrap({requestUrl})` 은 `kakao`·`[requestUrl]` 이다. `sendDefault(옵션)` 은 옵션 객체를 재귀로 훑어 `webUrl`·`mobileWebUrl`·`requestUrl` 키의 문자열을 방문 순서대로 모두 담는다(중복을 합치지 않는다). 대역은 이미 이행된 Promise 를 돌려준다(`sendScrap`·`sendDefault` 는 `undefined`). `jsdom` 에는 `navigator.clipboard`·`navigator.share` 가 없어 `defineProperty` 로 단다. `match-share-box.test.tsx` 25~32행 `override` 가 같은 방식이라 막히지 않는다.
- A7 (`landing.ts` 세부): `landingRequest` 는 `new Request(url, { method, headers })`(기본 GET)를 만든 뒤 `Object.defineProperty(request, 'cf', { value: { ...cf }, enumerable: true })` 로 사본을 붙인다. `htmlResponse` 는 상태가 204·205·304 면 본문 없이 만든다(Response 생성자가 그 상태의 본문을 거부한다). `capturingLandingDataset().points()` 는 빠진 칸을 `[]` 로 채운 사본 배열을 돌려준다.
- A8 (게이트 배정): V2 는 task 에 `[static]` 으로 적혀 있으나 실체가 vitest 단위 시험이라 `unit` 으로 배정한다. 나머지는 task 표기대로 `static` 이다. V3·V4 는 명령 실행 결과를 견주는 확인이라 한 행씩 둔다.
- A9 (import 경로): `apps/web/lib/traffic/*`·`apps/web/server/landing/*` 는 TASK-2 의 `worker.ts` 가 wrangler 번들로 읽는다. 그래서 `@/` 별칭 없이 상대 경로만 쓴다(`lib/geo/entry-gate.ts` 머리 주석과 같은 이유). `server/metrics/traffic-report.ts` 는 ops 스크립트가 Node 로 직접 읽을 모듈이라 상대 `.ts` 확장자 import 와 `import type` 만 쓴다(`ops-cli.ts` 머리 주석). 스텁에서 둘 사이 타입 import 가 필요하면 이 규칙대로 쓴다.
- A10 (스텁 lint): 스텁은 인자를 쓰지 않으므로 파일 머리에 `/* eslint-disable @typescript-eslint/no-unused-vars -- 몸체는 TASK-1·2 가 채우는 스텁 */` 를 둔다(앞 에픽 스텁 `scripts/ops/smoke-marker-check.ts` 1행과 `server/metrics/smoke-run-check.ts` 1행과 같은 꼴).

## 2. 영향 파일

신규 파일은 상위 디렉터리 실재를 확인했다(`apps/web/lib`·`apps/web/server`·`apps/web/server/metrics`·`apps/web/scripts/ops`·`apps/web/test-support/__tests__`). `apps/web/lib/traffic/` 와 `apps/web/server/landing/` 는 새 디렉터리다(Glob 으로 없음을 확인했다). 수정 파일은 전부 Read 로 내용을 확인했다. export 수는 `context/TASK-0a.md` 2절 시그니처를 센 값이며 V1 의 Grep 확인점이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/traffic/share-tag.ts` | 신규 | 6절 스텁. export 7(`ShareMethod`·`ShareCampaign`·`SHARE_UTM_MEDIUM`·`SHARE_UTM_KEYS`·`shareCampaignOf`·`tagShareUrl`·`stripShareTag`) | read |
| `apps/web/lib/traffic/landing-classify.ts` | 신규 | 6절 스텁. export 19(상수·타입 12 + 함수 7). 2.1 상수 값 그대로 | read |
| `apps/web/server/landing/decide.ts` | 신규 | 6절 스텁. export 5(`LANDING_SKIP_HEADERS`·`LANDING_CRAWLER_UA_PATTERN`·`LandingSkipReason`·`isVerifiedBot`·`landingDecision`) | read |
| `apps/web/server/landing/landing-fetch.ts` | 신규 | 6절 스텁. export 10(상수 셋·`LandingMode`·`landingModeOf`·`LandingSink`·`LandingDeps`·`recordLanding`·`FetchHandler`·`withLanding`) | read |
| `apps/web/server/metrics/traffic-report.ts` | 신규 | 6절 스텁. export 22(상수 6·타입과 인터페이스 10·클래스 1·함수 5) | read |
| `apps/web/scripts/ops/traffic-report.ts` | 신규 | CLI 진입점 스텁. `main` 이 `{ exitCode: 1, lines: [] }` 를 돌려주고 `runAsEntry(import.meta.url, main)` 을 부른다. `smoke-marker-check.ts` 와 같은 꼴 | read |
| `scripts/smoke-lib.mjs` | 수정 | 254행 「연기 테스트 표지」 절 뒤에 `LANDING_SKIP_HEADER`·`landingSkipHeaders`·`smokeContextOptions`·`newSmokeContext` 추가. 기존 export 몸체는 그대로 | read |
| `scripts/smoke-lib.d.mts` | 수정 | 위 네 export 의 `export declare` 타입 추가 | read |
| `apps/web/test-support/landing.ts` | 신규 | 시험 도움. export 4. 몸체까지 | read |
| `apps/web/test-support/share-capture.ts` | 신규 | 시험 도움. export 1(`captureOutgoingShares`). 몸체까지 | read |
| `apps/web/test-support/__tests__/landing.test.ts` | 신규 | V2: `landing.ts` 시험(node 환경) | read |
| `apps/web/test-support/__tests__/share-capture.test.ts` | 신규 | V2: `share-capture.ts` 시험(jsdom 환경) | read |
| `apps/web/components/share-ux-key.ts` | 신규 | Key 도우미 `shareUxKey`(A5) | read |
| `apps/web/components/__tests__/share-ux-key.test.ts` | 신규 | Key 문자열 계약. keys.md 2절 여덟 문자열을 `it.each` 로 고정한다(구현에서 만들지 않고 원문을 옮긴다) | read |
| `apps/web/components/ShareBar.tsx` | 수정 | `ShareBar` 바깥 `div`(61행)에 `01.share_box`. 버튼 둘(67·75행)에 `01.share_button`·`01.copy_button`. `MatchShareBox` 의 `<a>`(182행)에 `02.share_url`. import 한 줄 추가 | read |
| `apps/web/components/invite/SendLinkBox.tsx` | 수정 | 주소 `<p>`(15행)에 `02.invite_url` | read |
| `apps/web/components/fortune-calendar/LinkActions.tsx` | 수정 | 버튼 둘(51·58행)에 `03.share_button`·`03.copy_button`. `<button>` 요소에 단다(`aria-live` span 이 아니다) | read |
| `apps/web/components/fortune-calendar/GroupInviteLink.tsx` | 수정 | 바깥 `div`(20행)에 `03.invite_box` | read |
| `apps/web/components/fortune-calendar/GroupArea.tsx` | 수정 | 113행 `LINK_BOX_CLASS` 상자에 `03.invite_box`. import 한 줄 추가 | read |
| `apps/web/components/fortune-calendar/__tests__/group-ux-keys.test.tsx` | 수정 | 70~79행 `expectKeysInTables` 가 이 에픽 Key 를 빼고 견주게 한다(N.3) | read |
| `apps/web/components/fortune-calendar/__tests__/group-display-pieces.test.tsx` | 수정 | 29~32행 `keyNames` 가 이 에픽 Key 를 빼게 한다(N.3). 54·63행 단언은 그대로 | read |
| `.planning/epics/epic-20261115-2/impl/TASK-0a.md` | 수정 | 워커가 6절 자가검증 기록을 채우고 N.4 에 V4 견주기를 적는다(이 문서) | read |

**손대지 말 것**: `scripts/smoke.mjs`. `scripts/smoke-lib.mjs` 의 기존 export 몸체. `scripts/smoke-lib.test.mjs`와 `scripts/smoke-marker-wiring.test.mjs`(smoke.mjs 에서 `browser.newContext(` 가 정확히 1곳이라는 단언이 있어 smoke-lib 쪽에도 그 호출을 만들지 않는다). `apps/web/worker.ts`·`apps/web/wrangler.jsonc`·`apps/web/lib/hostPolicy.ts`. `apps/web/components/InviteLink.tsx`(이 task 는 Key 를 달지 않는다). `match-share-box.test.tsx`(그대로 통과한다). `integration_test/**`·`test/acceptance/**`·`.github/**`·`package.json`·`ultra.config.json`. 공유 링크가 지금 내보내는 값(복사·공유·카카오 호출의 인자).

## 3. Commit 로드맵

스텁 batch 는 판정 로직이 없어 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰지 않는다. 시험은 B4(도움 모듈 몸체)와 B5·B6(Key 계약과 깨지는 시험 고침)에만 있다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공용 순수 모듈 스텁: 표지·착지 분류·착지 판정·착지 기록 | `apps/web/lib/traffic/share-tag.ts` `apps/web/lib/traffic/landing-classify.ts` `apps/web/server/landing/decide.ts` `apps/web/server/landing/landing-fetch.ts` | `corepack pnpm typecheck` 와 `corepack pnpm --filter @crossfate/web lint`. V1 Grep(파일마다 export 마다 정확히 한 곳. 7·19·5·10개). 두 디렉터리에 `@/` 가 없음을 Grep 으로 확인(A9). 2.1 상수·2.2 몸체 대조표를 PR 본문에 둔다 |
| 2 | 보고 모듈 스텁과 ops CLI 스텁 | `apps/web/server/metrics/traffic-report.ts` `apps/web/scripts/ops/traffic-report.ts` | typecheck·lint. V1 Grep(22개). `node apps/web/scripts/ops/traffic-report.ts` 종료 코드 1 확인. 타입 import 가 필요하면 `import type` 과 상대 `.ts` 경로 |
| 3 | 연기 테스트 도우미 스텁 `smoke-lib` 네 export | `scripts/smoke-lib.mjs` `scripts/smoke-lib.d.mts` | `corepack pnpm test scripts/` 가 기존 단언 그대로 통과. typecheck. V1 Grep(4개. `.mjs` 와 `.d.mts` 모두). 스텁 몸체는 `landingSkipHeaders` → `{}` / `smokeContextOptions` → `{ extraHTTPHeaders: {} }` / `newSmokeContext` → `Promise.resolve(undefined)` |
| 4 | 시험 도움 모듈 둘과 그 단위 시험 | `apps/web/test-support/landing.ts` `apps/web/test-support/share-capture.ts` `apps/web/test-support/__tests__/landing.test.ts` `apps/web/test-support/__tests__/share-capture.test.ts` | `corepack pnpm test apps/web/test-support` 통과. 케이스는 V2 문구 그대로다. 점 둘 순서. `throwingLandingDataset().writeDataPoint` throw. `cf` 칸과 헤더 보존. `htmlResponse()` 200·`text/html; charset=utf-8`. jsdom 에서 clipboard·share·`sendScrap`·`sendDefault` 호출을 method·urls 로 모음. `restore()` 뒤 원래 값(없던 것은 지움). capture 뒤 `navigator.share` 를 지운 다음 restore. 파일 머리에 `// @vitest-environment jsdom`(share-capture). `landing.test.ts` 는 기본 node |
| 5 | UX Key 화면 01·02: 도우미와 계약 시험, 결과 공유 상자·궁합 주소·초대 주소 | `apps/web/components/share-ux-key.ts` `apps/web/components/__tests__/share-ux-key.test.ts` `apps/web/components/ShareBar.tsx` `apps/web/components/invite/SendLinkBox.tsx` | `corepack pnpm test apps/web/components` 통과(`match-share-box.test.tsx`·`result-page-element.test.ts` 포함). V4 Grep 으로 `01.share_box`·`01.share_button`·`01.copy_button`·`02.share_url`·`02.invite_url` 다섯이 해당 파일에서 하나씩 |
| 6 | UX Key 화면 03: 그룹 초대 상자와 버튼 그리고 깨지는 단위 시험 둘 | `apps/web/components/fortune-calendar/LinkActions.tsx` `apps/web/components/fortune-calendar/GroupInviteLink.tsx` `apps/web/components/fortune-calendar/GroupArea.tsx` `apps/web/components/fortune-calendar/__tests__/group-ux-keys.test.tsx` `apps/web/components/fortune-calendar/__tests__/group-display-pieces.test.tsx` | `corepack pnpm test apps/web/components/fortune-calendar` 통과(통과 수 불변). 시험을 고치기 전에 두 시험이 새 Key 로 실패함을 먼저 본다. V4 Grep 으로 `03.invite_box`(두 자리)·`03.share_button`·`03.copy_button` 확인. 끝나면 CIC-0001 다섯 명령을 순서대로 돌린다(V3) |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1·2·3 | static | 파일마다 `export (async )?(function\|const\|interface\|type\|class) <이름>` Grep 이 정확히 한 곳(share-tag 7·landing-classify 19·decide 5·landing-fetch 10·traffic-report 22·smoke-lib 4). 2.1 상수 값과 2.2 스텁 몸체 대조표(파일·이름·종류·값)를 PR 본문에 둔다 | `context/TASK-0a.md` 2절의 export 마다 Grep(`export (async )?(function\|const\|interface\|type\|class) <이름>`)이 그 파일에서 정확히 한 곳을 찾는다. 2.1 상수 값이 원문과 같고 스텁 몸체가 2.2 와 같다는 6절 대조표(파일·이름·종류·값)가 PR 본문에 있다. 빠진 export 가 0개다. |
| V2 | 4 | unit | `landing.test.ts` 는 `capturingLandingDataset` 점 둘 순서·`throwingLandingDataset` throw·`landingRequest({url, cf})` 의 `cf` 와 헤더·`htmlResponse()` 상태와 `content-type` 을 본다. `share-capture.test.ts`(jsdom)는 세 대역 호출을 method·urls 로 모으는지와 `restore()` 복원을 본다. 명령은 `corepack pnpm test apps/web/test-support` | 새 비인수 단위 시험이 `capturingLandingDataset` 이 쓴 점 둘을 차례로 돌려주고, `throwingLandingDataset().writeDataPoint` 가 던지며, `landingRequest({ url, cf })` 의 `cf` 칸과 헤더가 남고, `htmlResponse()` 가 200·`text/html; charset=utf-8` 이고, jsdom 에서 `captureOutgoingShares` 가 클립보드·`navigator.share`·`Kakao.Share.sendScrap`·`sendDefault` 호출을 method·urls 로 하나씩 모으고 `restore()` 뒤 원래 값으로 돌아감을 확인하며 `corepack pnpm test apps/web/test-support` 로 통과한다. <!-- style-exempt: V2 원문 인용 --> |
| V3 | 6(최종) | static | 명령 다섯을 이 순서로 종료 코드 0 으로 돌린다. install·`corepack pnpm test --exclude '**/acceptance/**'`(ci.yml 49행과 같은 글자)·typecheck·lint·build 순이다. 시작 전 베이스라인 통과 수를 적어 두고 batch 6 뒤 vitest 요약과 견준다 | CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 인수 테스트는 필수 체크에서 빠진다: 둘째 명령이 `.github/workflows/ci.yml` CIC-0001 job 의 테스트 명령과 같은 `--exclude '**/acceptance/**'` 꼴이다(lite 의 인수 테스트 제외, plan-infra-07). 머지 전후 vitest 요약의 통과 수가 줄지 않았다(고친 단위 시험 둘은 같은 수로 통과). |
| V4 | 5·6 | static | Grep `ux.epic_20261115_2` 와 `shareUxKey(` 로 다섯 파일에서 Key 여덟을 keys.md 자리마다 하나씩 확인한다. 인수 시험 `corepack pnpm test test/acceptance integration_test/acceptance` 를 epic root 와 이 브랜치에서 각각 돌려 N.4 표를 채운다(구현 뒤) | Key 여덟이 Grep `ux.epic_20261115_2` 로 `apps/web/components/ShareBar.tsx`·`apps/web/components/invite/SendLinkBox.tsx`·`apps/web/components/fortune-calendar/{GroupInviteLink,GroupArea,LinkActions}.tsx`(또는 그 도우미 호출)에서 keys.md 2절 자리마다 하나씩 찾아진다. `corepack pnpm test test/acceptance integration_test/acceptance` 를 epic root 와 이 브랜치에서 각각 돌려 결과를 견준 표(새로 실패한 TC-ID 와 실패 단언 한 줄)가 PR 본문과 `impl/TASK-0a.md` 에 있다. 새 실패가 0 이면 「없음」 으로 적는다. |
| V5 | 6(문서) | static | 이 문서 N.2 표가 4절 항목 23행을 모두 가지고 항목마다 값과 근거 파일·행이 있다. 갈라진 main 커밋 sha 행(`4ef657cb`)이 있다. PR 본문에 같은 표를 옮긴다 | PR 본문 대응표에 `context/TASK-0a.md` 4절 항목마다 정한 값·근거 파일과 행이 있다. epic root 가 갈라진 main 커밋 sha 가 있다. |
| V6 | 6(최종) | static | `git diff --name-only origin/epic/epic-20261115-2...HEAD` 의 경로가 2절 표 안에 든다. 금지 경로(`integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·`apps/web/worker.ts`·`apps/web/wrangler.jsonc`·`package.json`)가 목록에 0건이다 | `git diff --name-only origin/epic/epic-20261115-2...HEAD` 가 2절 대상 경로·새 단위 시험·`.planning/epics/epic-20261115-2/impl/TASK-0a.md` 밖의 경로를 담지 않는다. `integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·`apps/web/worker.ts`·`apps/web/wrangler.jsonc`·`package.json` 이 목록에 없다. |

## 5. 리스크·트레이드오프

- 리스크 1 (앞 에픽 인수 TC red): 새 Key 가 Key 목록을 모아 견주는 인수 도우미를 깰 수 있다(`integration_test/acceptance/fortune-calendar/support/{render,b07-page,b15-dom}.ts`). `test/acceptance/open-to-unlock/support/current-version.ts` 99~108행은 `ux.open_to_unlock.03.` 접두만 거른다. 인수 시험은 게이트 밖이라 N.4 견주기로 목록만 TASK-0d 에 넘긴다. base 부터 red 인 시험(open-to-unlock brief 대조 2건)은 두 쪽 결과가 같아 견주기에서 자연히 빠진다.
- 리스크 2 (fan-in): graphify skip 사유는 `.planning/graphify-out/graph.json` 이 이 worktree 에 없기 때문이다(`graphify explain` 이 파일 없음으로 종료했다). 대신 JSX 사용처를 Grep 으로 셌다. `ShareBar` 1(`app/[locale]/result/[id]/page.tsx` 342행). `SendLinkBox` 1(`app/[locale]/invite/[id]/page.tsx` 118행). `GroupInviteLink` 2(`GroupPeerList.tsx` 32행과 `group/[id]/page.tsx` 133행). `LinkActions` 2(`GroupInviteLink.tsx` 27행과 `GroupArea.tsx` 120행). 모두 5 이하이고 시그니처를 바꾸지 않는 속성 추가라 호환 전략이 필요 없다.
- 리스크 3 (같은 파일을 다른 task 가 고친다): TASK-1 이 `ShareBar.tsx`·`LinkActions.tsx`·`InviteLink.tsx` 의 공유·복사 몸체를 고친다. 이 task 가 먼저 머지되고 Key 줄만 건드리므로 충돌 면이 작다. TASK-1 은 Key 속성 줄을 지우지 않는다(N절에 인계를 적었다).
- 리스크 4 (스텁 기본값): `tagShareUrl` 이 `''` 를 돌려주는 것은 TASK-0d 의 red-first 를 세우려는 의도다. 앱 코드가 아직 스텁을 부르지 않아 공유 링크 동작은 그대로다.
- 리스크 5 (Worker 번들): `lib/traffic` 과 `server/landing` 에 `@/` 별칭이 섞이면 TASK-2 의 wrangler 번들이 풀지 못한다. B1 검증에서 두 디렉터리의 `@/` 를 Grep 한다.
- 리스크 6 (`restore` 정확성): 속성이 prototype 에 있는 실제 브라우저와 없는 jsdom 이 다르다. 저장 대상을 own 설명자로 한정하면 둘 다 맞다. V2 시험이 capture 전 부재와 capture 전 존재와 capture 뒤 삭제 세 경우를 본다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(1절 네 파일분) 충족 · static Grep: share-tag 7·landing-classify 19·decide 5·landing-fetch 10 export 가 파일마다 한 곳씩. `lib/traffic`·`server/landing` 에 `@/` import 0건. 상수 값은 context 2.1 원문, 스텁 몸체는 2.2 와 같다(`tagShareUrl`·`stripShareTag` `''`, `withLanding` 은 `inner` 를 그대로 부름). 게이트 `gate_verify.sh --base origin/epic/epic-20261115-2`: typecheck·lint·build ok. test 는 `scripts/smoke-marker-wiring.test.mjs`(5초 한도 초과, 단독 재실행에도 8.5초로 실패)와 `result-row-writers.test.ts`(병렬 부하에서만 초과, 단독 통과) 둘이 시간 초과로 실패했다. 둘 다 이번 변경 파일을 읽지 않는 기존 시험이다 | skip: `.planning/graphify-out/graph.json` 이 이 worktree 에 없고 graphify MCP 가 막혀 있다. 새 파일의 신규 export 뿐이고 기존 심볼을 바꾸지 않아 caller 는 0 | 해당 없음: 스텁이라 판정 로직이 없다 | 테스트: 미작성 — 스텁은 몸체가 없어 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰지 않는다. 몸체는 TASK-1·2 가 채우고 TASK-0d 의 인수 시험이 red 로 시작한다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(traffic-report 분) 충족 · static Grep: `server/metrics/traffic-report.ts` export 22개가 한 곳씩. 상수·`PUBLISHER_HOSTS` 는 context 2.1 원문, 스텁 몸체는 2.2 와 같다(`buildTrafficReport` 는 `from`·`to` 를 되돌리고 `bySrc` 여덟 키 0·`unknownPercent` null). ops 스크립트는 `smoke-marker-check.ts` 와 같은 꼴(`main` 이 `{ exitCode: 1, lines: [] }`). `node apps/web/scripts/ops/traffic-report.ts` 종료 코드는 이 워커 환경이 `node` 실행을 막아 직접 돌려 보지 못했다(미확인). typecheck·lint·build 는 마지막 전체 게이트에서 돈다 | skip: graph.json 없음. 새 파일의 신규 export 뿐이라 caller 0 | 해당 없음: 스텁이라 판정 로직이 없다 | 테스트: 미작성 — 스텁은 몸체가 없어 결함 종류 다섯을 새로 쓰지 않는다. 몸체는 TASK-2 가 채운다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(smoke-lib 분) 충족 · static Grep: `scripts/smoke-lib.mjs` 와 `scripts/smoke-lib.d.mts` 에 네 export(`LANDING_SKIP_HEADER`·`landingSkipHeaders`·`smokeContextOptions`·`newSmokeContext`)가 한 곳씩. 스텁 몸체는 2.2 와 같다(`{}`·`{ extraHTTPHeaders: {} }`·`Promise.resolve(undefined)`). 기존 export 몸체와 `scripts/smoke.mjs` 는 건드리지 않았다. 게이트 `gate_verify.sh --only scripts/smoke-lib.test.mjs` GATE_PARTIAL_RESULT=green(기존 단언 그대로 통과). typecheck·lint·build 는 마지막 전체 게이트에서 돈다 | skip: graph.json 없음. 기존 심볼을 바꾸지 않은 신규 export 뿐이라 caller 0 | 해당 없음: 스텁이라 판정 로직이 없다 | 테스트: 미작성 — 스텁은 몸체가 없어 결함 종류 다섯을 새로 쓰지 않는다. 기존 `scripts/smoke-lib.test.mjs` 는 고치지 않고 그대로 통과했다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · unit `apps/web/test-support/__tests__/landing.test.ts`(node)·`apps/web/test-support/__tests__/share-capture.test.ts`(jsdom). `--only` 두 파일 GATE_PARTIAL_RESULT=green(12건). jsdom 에서 `navigator.share`·`navigator.clipboard`·`window.Kakao` 는 `Object.defineProperty` 로 달 수 있었다(막히지 않음). 마지막 전체 게이트 `gate_verify.sh --base origin/epic/epic-20261115-2` GATE_VERIFY_RESULT=green(install·test·typecheck·lint·build 다섯 모두 ok). 1·2배치 기록에 적은 시간 초과 둘(`smoke-marker-wiring`·`result-row-writers`)은 이 회차에 통과했다. 같은 파일이 뒤 회차에는 통과해 부하에 따라 흔들리는 기존 시험으로 본다. 직접 원인을 가르지는 못했다 | skip: graph.json 없음. 새 파일의 신규 export 뿐이고 기존 심볼을 바꾸지 않아 caller 0 | 도움 모듈에 틀린 코드 여섯을 한 번에 넣고 돌렸다. 12건 중 8건이 red, 나머지 4건(native·copy·sendScrap·204)은 해당 변이가 없어 green. 점 순서 뒤집기 → 「점을 둘 쓰면…」 red / 던지지 않게 바꿈 → 「점을 쓰면 던진다」 red / `cf` 를 안 달게 바꿈 → 「cf 칸과 헤더…」 red / 기본 content-type 에서 charset 을 뺌 → 「아무것도 넘기지 않으면…」 red / `restore` 가 아무것도 안 되돌림 → 없던 속성·있던 속성·지운 뒤 restore 세 시험 red / `sendDefault` 중복 합침 → 「방문 순서대로 모두」 red. 변이를 되돌린 뒤 green 으로 확인했다 | 테스트: `landing.test.ts`·`share-capture.test.ts` ← V2 — 케이스 12개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 7(나간 공유 호출을 모으는 동작 판정)<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V2·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V4(화면 01·02 다섯) 충족 · static Grep `shareUxKey(`: `ShareBar.tsx` 62행 `01.share_box`(바깥 `div`)·70행 `01.share_button`·79행 `01.copy_button`·187행 `02.share_url`(`MatchShareBox` 의 `<a>`), `SendLinkBox.tsx` 16행 `02.invite_url`(주소 `<p>`). 자리마다 하나씩이다. 바꾼 파일은 `components/share-ux-key.ts`(신규)·`components/__tests__/share-ux-key.test.ts`(신규)·`ShareBar.tsx`·`invite/SendLinkBox.tsx` 이고 속성과 import 한 줄씩만 더했다(문구·클래스·공유·복사 몸체 그대로). unit `share-ux-key.test.ts` 와 기존 `match-share-box.test.tsx`·`result-layout/__tests__/result-page-element.test.ts` 를 `gate_verify.sh --only` 세 파일로 돌려 GATE_PARTIAL_RESULT=green. typecheck·lint·build 는 B6 뒤 전체 게이트에서 돈다. 인수 시험 견주기(V4 뒷부분)는 이 워커가 돌리지 않았다(인수 경로는 게이트 래퍼 밖이고 직접 러너 호출이 금지라 N.4 는 오케스트레이터 몫) | skip: graph.json 없음·graphify MCP 막힘. 새 파일의 신규 export `shareUxKey` 뿐이고 기존 컴포넌트 props·시그니처는 그대로라 기존 caller 영향 0 | `shareUxKey` 의 접두를 `ux.epic_20261115.` 로 틀리게 바꾸고 `--only share-ux-key.test.ts` → 8건 모두 red. 되돌린 뒤 green | 테스트: `components/__tests__/share-ux-key.test.ts` ← V4 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(keys.md Key 문자열 계약. 구현 문서 2절이 정한 시험이고 결함 종류 다섯에는 들지 않는다)<br>테스트 이름: 제목 1개(it.each 8행) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V4 대응. 기대값은 keys.md 원문을 옮겨 구현과 상수를 나누지 않는다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V4(화면 03 넷) 충족 · static Grep `shareUxKey(`: `LinkActions.tsx` 55행 `03.share_button`·63행 `03.copy_button`(두 `<button>`), `GroupInviteLink.tsx` 22행 `03.invite_box`(바깥 `div`), `GroupArea.tsx` 114행 `03.invite_box`(`LINK_BOX_CLASS` 상자). B5 다섯과 합쳐 Key 여덟이 keys.md 2절 자리마다 하나씩이다(`invite_box` 는 두 상자). 바꾼 파일은 이 셋과 시험 둘이고 속성과 import 한 줄씩만 더했다. 시험을 고치기 전 `--only` 두 파일이 새 Key 로 5건 red 였다(`group-ux-keys` 의 표 밖 Key 와 도달 확인, `group-display-pieces` 54·63행). N.3 대로 이 에픽 접두만 거르게 고쳐 24건 green 이다(통과 수 그대로). V3 충족 · static `gate_verify.sh --base origin/epic/epic-20261115-2`(`--only` 없음) GATE_VERIFY_RESULT=green checks=5: install·`test --exclude '**/acceptance/**'`·typecheck·lint·build 다섯 ok, format WARN 없음. 래퍼가 `tests=unset` 이라 통과 수를 세지 못해 머지 전후 통과 수 견주기는 미확인. V4 뒷부분 인수 시험 견주기(N.4)와 V5·V6 의 PR 본문 옮기기는 이 워커가 하지 않았다(인수 경로 직접 실행 금지, PR 은 오케스트레이터 몫) | skip: graph.json 없음·graphify MCP 막힘. 컴포넌트 props·시그니처를 바꾸지 않은 속성 추가뿐이라 caller 영향 0(5절 Grep fan-in 은 모두 5 이하) | `GroupInviteLink.tsx` 의 `fcKeyAttr("07", "invite_link_label")` 을 표에 없는 `invite_link_labelx` 로 임시로 바꾸고 `--only` 두 파일 → 4건 red(표 밖 Key·63행 목록 등). 걸러 낸 접두 밖 Key 는 여전히 잡는다. 되돌린 뒤 전체 게이트 green | 테스트: 신규 없음. 기존 `group-ux-keys.test.tsx`·`group-display-pieces.test.tsx` 의 Key 모으기 도움 함수만 이 에픽 접두를 거르게 고쳤다(단언은 그대로)<br>테스트 이름: 제목 0개 바꿈, 새 주석 2줄 대조, 걸린 것 없음<br>케이스 판단: 케이스 수 그대로, 추가·삭제·합침 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

스텁 기본값은 TASK-0d 의 TC 를 assertion 으로 실패시키는 자리다. 몸체로 채우지 않는다. 인계: TASK-1·2 는 B5·B6 가 단 `data-ux-key` 줄을 유지한다.

### N.1 기존 꼴 조사(구현자가 바로 쓸 값)

| 대상 | 위치와 꼴 |
|---|---|
| ops CLI 꼴 | `apps/web/scripts/ops/ops-cli.ts` 148~154행 `runAsEntry(moduleUrl, main: (argv: string[]) => Promise<OpsResult>)`. `OpsResult` 는 33~36행 `{ exitCode: 0 \| 1 \| 2; lines: string[] }` 다. 직접 실행 때만 돌고 `process.exitCode` 를 정한다. 제약은 상대 import 에 `.ts` 확장자·`@/` 별칭 금지·`enum` 과 매개변수 속성 금지(8~11행)다 |
| 예시 ops 스크립트 | `apps/web/scripts/ops/smoke-marker-check.ts` 전체 18줄. 1행 eslint-disable. 11~12행 `import { runAsEntry } from "./ops-cli.ts"` 와 `import type { OpsResult } from "./ops-cli.ts"`. 14~16행 `export async function main(argv: string[]): Promise<OpsResult> { return { exitCode: 1, lines: [] }; }`. 18행 `runAsEntry(import.meta.url, main);`. `traffic-report.ts` 는 이 파일을 그대로 본뜬다 |
| 기존 Key 도우미 | `apps/web/components/checkout/ux-key.ts` 2~4행 `epicUxKey(screen: "03" \| "04" \| "05" \| "07", element)` 가 `ux.epic_20261104.<screen>.<element>` 문자열을 돌려준다. 사용 예는 `ShareBar.tsx` 175행 `data-ux-key={epicUxKey("07", "share_box")}`. `apps/web/components/forms/PrivacySummary.tsx` 18행 `formUxKey(screen, name)` 도 같은 꼴이다 |
| 속성 펼침 도우미 | `apps/web/components/fortune-calendar/ux-key.ts` 13~20행 `fcKey`·`fcKeyAttr(screen, element)` 가 `{ "data-ux-key": "ux.fortune_calendar.<screen>.<element>" }` 를 돌려준다. 사용 예는 `GroupInviteLink.tsx` 21·24행 `{...fcKeyAttr("07", "invite_link_label")}` |
| 속성 이름 | `data-ux-key`. 상수 `UX_KEY_ATTR` 는 `apps/web/components/open-step/ux-key.ts` 44행 |
| `scripts/smoke-lib.mjs` 꼴 | 평문 JS 이고 함수마다 JSDoc(`@param`·`@returns`)이 있다. 「연기 테스트 표지(ADR-0031 6절)」 절이 254행에 시작하고 `smokeBrowserContextOptions` 가 317~319행이다. 새 export 는 이 절 뒤에 둔다. 상수는 `export const X = "..."`(258·259행) |
| `scripts/smoke-lib.d.mts` 꼴 | `export declare function f(...): T;` 와 `export declare const C: string;`. 새 선언은 149행 `finishSmokeRun` 뒤에 둔다 |
| `ShareMethod` import | `share-capture.ts` 는 `import type { ShareMethod } from "@/lib/traffic/share-tag";` 를 쓴다. `@/` 는 `vitest.config.ts` 10~13행 alias 와 `apps/web/tsconfig.json` `paths` 가 풀고 기존 `test-support/smoke-marker.ts` 6~8행이 같은 방식으로 쓴다. `lib/traffic` 안에서는 `@/` 를 쓰지 않는다(A9) |
| jsdom 환경 켜기 | 파일 맨 위 `// @vitest-environment jsdom`(예: `group-ux-keys.test.tsx` 1행). 주소가 필요하면 다음 줄 `// @vitest-environment-options {"url": "https://crossfate.app/"}`(`match-share-box.test.tsx` 1~2행). node 시험은 `// @vitest-environment node`(`test-support/__tests__/smoke-marker.test.ts` 1행). 루트 vitest 에 globals 가 없어 `afterEach(cleanup)` 을 직접 부른다 |
| 속성 대체와 되돌림 꼴 | `match-share-box.test.tsx` 23~37행 `override(target, name, value)` 와 `restores` 배열. own 설명자를 저장하고 없던 것은 `delete` 한다. `captureOutgoingShares` 의 `restore` 가 같은 규칙을 모듈로 옮긴 것이다 |
| Key 달 요소의 정확한 행 | `ShareBar.tsx` 61(바깥 `div`)·67(공유 `button`)·75(복사 `button`)·182(`MatchShareBox` 의 `<a href={url}>`). `SendLinkBox.tsx` 15(`<p className={LINK_LINE_CLASS}>{url}</p>`). `LinkActions.tsx` 51(공유 `button`)·58(복사 `button`). `GroupInviteLink.tsx` 20(바깥 `div`). `GroupArea.tsx` 113(`<div className={LINK_BOX_CLASS}>`. 그 안 120행이 `LinkActions`) |
| 시험 도움 모듈 위치 | `apps/web/test-support/`(루트 파일과 `__tests__/`). 운영 코드는 import 하지 않는다 |

### N.2 `context/TASK-0a.md` 4절 확인 항목 대응표(epic root `cabb0c26` 기준)

| 확인 항목 | epic root 에서 다시 본 값 | 근거 파일·행 | 넘길 곳 |
|---|---|---|---|
| epic root 가 갈라진 main 커밋 | `4ef657cb`(전체 `4ef657cbdebe8f708939f708b201a9f13733f846` PR #573 병합). `git merge-base origin/epic/epic-20261115-2 origin/main` 이 같은 값이고 `git log --first-parent origin/epic/epic-20261115-2` 의 둘째 줄이다. 첫 줄 `cabb0c26` 은 sdlc approve 커밋이다. 지금 `origin/main` 최신도 `4ef657cb` 다 | git 명령 출력 | TASK-0d 골든이 이 커밋에서 뽑는다 |
| `worker.ts` 경로와 처리기 부르는 꼴 | `apps/web/worker.ts`. 15행 `import { default as handler } from "./.open-next/worker.js"`. 28행 `decideEntryWithRelay`. 30행 `await handler.fetch(decision.request, env, ctx)`. 32행 `noindexOffProduction(request.url, response)`. `scheduled` 는 35~38행이다. tsconfig 가 이 파일을 제외한다(`apps/web/tsconfig.json` 34행) | `apps/web/worker.ts` | TASK-2 가 30행의 `handler.fetch` 를 `withLanding` 으로 감싼다 |
| 운영 호스트 판정 함수 | 비공개 `PRODUCTION_HOSTS = new Set(["crossfate.app", "www.crossfate.app"])`(9행)와 `noindexOffProduction`(11행)뿐이다. 판정만 하는 export 가 없다 | `apps/web/lib/hostPolicy.ts` 9·11행 | TASK-2 가 `isProductionHost` 류 export 를 더한다 |
| 한국어 rewrite 위치와 `decideEntryWithRelay` 가 `decision.request` URL 을 바꾸는 경우 | 바꾸는 경우는 없다. `forward` 요청은 `withAccessCountryHeader` 가 `new Request(request, { headers })`(33행)로 만들고 `decideEntryWithRelay` 가 `new Request(decision.request, { headers })`(104행)로 다시 만든다. 바뀌는 것은 접속 나라와 서명 헤더뿐이고 URL 은 그대로다. URL 이 달라지는 길은 `respond` 쪽 307 하나다. 전환이 켜진 상태에서 문서 요청의 첫 마디가 로캘이 아니고 Accept-Language 가 ko 가 아닐 때 `Location` 이 `/{로캘}{경로}{search}` 가 된다(쿼리의 utm 이 남는다). 이 응답은 Next 처리기를 거치지 않아 `handler.fetch` 를 감싼 착지 기록에 잡히지 않는다. 한국어 rewrite 는 `worker.ts` 가 아니라 `next.config.ts` `rewrites()` 의 `afterFiles: defaultLocaleRewrites()` 다. 처리기가 받는 URL 은 접두어 없는 한국어 경로(`/match/..`)와 접두어 있는 경로(`/en/match/..`)가 섞여 온다 | `apps/web/lib/geo/entry-gate.ts` 49~73·83~105행. `apps/web/lib/geo/access-country.ts` 21~34행. `apps/web/i18n/entry-locale.ts` 45~64행(58~61행 ko 는 이동하지 않는다). `apps/web/next.config.ts` 23~24행 | TASK-2 의 `pathGroupOf` 가 두 꼴을 다 받아야 한다 |
| `wrangler.jsonc` 경로와 환경 타입 | `apps/web/wrangler.jsonc`(`main: "worker.ts"` 5행). `env.dev` 묶음이 58~59행에 있고 `d1_databases` 가 따로 있다(62행). `cloudflare-env.d.ts` 는 없다(Glob 0건). Worker env 타입은 `EntryGateEnv`(`lib/geo/entry-gate.ts` 18~22행)다 | 위 파일 | TASK-2 가 `analytics_engine_datasets` 를 최상위와 `env.dev` 에 각각 더하고 `EntryGateEnv` 쪽 타입을 맞춘다 |
| 운영 요청 `cf` 칸의 `botManagement`·`verifiedBotCategory` | 알 수 없다(요금제에 달렸고 Source 에 근거가 없다). User-Agent 목록은 늘 돈다 | 근거 파일 없음 | TASK-2 배포 체크리스트에 운영 요청 하나의 `cf` 칸 이름을 적는 항목 |
| 공유 부품 경로 | `ShareBar`·`MatchShareBox`·`matchShareUrl` 은 모두 `apps/web/components/ShareBar.tsx`(24·123·224행)에 있다. `InviteLink` 는 `apps/web/components/InviteLink.tsx`(11행)이고 감싸는 `SendLinkBox` 는 `apps/web/components/invite/SendLinkBox.tsx`(11행)다. `LinkActions` 는 `apps/web/components/fortune-calendar/LinkActions.tsx`(22행)다. 6절의 `components/share/`·`components/invite/InviteLink.tsx` 는 없다. 파일을 옮기지 않는다 | 각 파일 | 6절과 다른 경로는 이 표가 정본 |
| 그룹 초대 상자 두 자리 | `GroupInviteLink`(07)가 `LinkActions` 를 쓴다(`GroupInviteLink.tsx` 27행). 사용처는 `GroupPeerList.tsx` 32행과 `app/[locale]/group/[id]/page.tsx` 133행이다. 결과 화면 그룹 자리는 `GroupArea.tsx` 113~121행이 `GroupInviteLink` 없이 같은 상자를 직접 그리고 `LinkActions`(120행)를 쓴다(05). `invite_box` 는 두 상자에 다 단다 | 위 파일·행 | B6 |
| 지금 공유 실패 처리 | `navigator.share` 가 없으면 `copy()` 로 대신하고 `share` 가 던지면(취소 포함) 아무것도 하지 않는다. `ShareBar.tsx` 44~58행·`InviteLink.tsx` 33~43행·`LinkActions.tsx` 37~47행이 같다. `MatchShareBox` 는 `navigator.share` 가 있을 때만 「다른 앱으로」 버튼을 그려(208행) 복사로 대신하는 길이 없다 | 위 파일·행 | TASK-1 이 이 흐름에 수단 표지를 단다 |
| 결과 공유 상자의 카카오 버튼 | 없다. `ShareBar` 는 「공유」·「링크 복사」 두 버튼뿐이다 | `ShareBar.tsx` 66~82행 | - |
| 카카오 호출 인자 꼴 | `window.Kakao.Share.sendScrap({ requestUrl: fullUrl })` 이다. 앱 전체에 `sendDefault` 호출이 없다(Grep 0건). `captureOutgoingShares` 는 둘 다 대역으로 바꾼다 | `ShareBar.tsx` 100~103·158~161행 | A6 |
| 보이는 주소 요소 | 궁합은 `MatchShareBox` 의 `<a href={url}>{fullUrl}</a>`(182~187행)이고 Key 가 없어 `02.share_url` 을 단다. 초대는 `SendLinkBox` 의 `<p className={LINK_LINE_CLASS}>{url}</p>`(15행)이고 Key 가 없어 `02.invite_url` 을 단다 | 위 파일·행 | B5 |
| 지원 언어 상수 이름 | `LOCALES`(`packages/narrate/src/locale.ts` 8행. `Locale` 타입은 20행) | 같은 파일 | TASK-2 의 `pathGroupOf` 가 로캘 접두를 뗄 때 쓴다 |
| 공유 링크를 글자로 견주는 앞 에픽 시험 | 인수 `test/acceptance/epic-20261104/task5-match-share.test.tsx` TC-epic-20261104-029(124행 시작)는 140행에서 `expectPlainMatchUrl`(112~115행이 `?`·`utm_` 를 막는다)로 복사 주소를 견준다. 146행 카카오는 `toContain(url)` 이라 표지가 붙어도 통과한다. `task6-events.test.tsx` TC-epic-20261104-045(446행)는 511행 `toContain('/match/<id>')` 라 통과한다. 비인수 단위 `apps/web/components/__tests__/match-share-box.test.tsx` 63행(복사 `toEqual`)과 78행(`sendScrap` `toEqual`)은 글자로 견준다 | 위 파일·행 | 029 는 TASK-0d 가 고친다. 단위 시험 둘은 TASK-1 이 고친다(지금은 스텁이라 통과한다) |
| UX Key 를 다는 데 걸리는 앞 시험 | 비인수 단위는 `group-ux-keys.test.tsx` 70~79행과 `group-display-pieces.test.tsx` 54·63행이다(N.3). 인수는 Key 를 모으는 도우미가 `integration_test/acceptance/fortune-calendar/support/` 의 10개 파일에 있다(`data-ux-key` 언급 합계 40곳. `render.ts` 6곳·`b07-page.ts` 4곳·`b15-dom.ts` 2곳 등). `test/acceptance/open-to-unlock/support/current-version.ts` 99~108행은 `ux.open_to_unlock.03.` 접두만 거른다. 어느 TC 가 red 가 되는지는 구현 뒤 N.4 에서 | 위 파일·행 | N.4(구현 뒤 채움) |
| ADR-0031 구현이 main 에 있는지 | 있다. `smoke-lib.mjs` 258·259행 헤더 상수와 317행 `smokeBrowserContextOptions` 가 있다. `scripts/smoke.mjs` 69~79행 `newMarkedContext` 가 70행 `browser.newContext({ ...options, ...smokeBrowserContextOptions(markerToken, smokeRunId) })` 한 곳에서 문맥을 만들고 `context.route` 로 다른 origin 요청의 표지 헤더를 뺀다. 51~54행 `fetchGlobal` 이 `smokeMarkerHeaders` 를 싣는다 | `scripts/smoke.mjs`·`scripts/smoke-lib.mjs` | TASK-2 |
| `smoke.mjs` 문맥 만들기 자리 | `newMarkedContext` 하나(69행). 호출은 108행(`{ locale: "ko-KR" }`)·399행·749행·968행이다. 6절 `newSmokeContext(browser, extra)` 는 헤더만 받아 `locale` 을 어떻게 옮길지는 TASK-2 가 정한다 | `scripts/smoke.mjs` | TASK-2 |
| 기존 연기 테스트 시험 | `scripts/smoke-lib.test.mjs` 322~325행(`smokeBrowserContextOptions` 를 `toEqual` 로 견준다). `scripts/smoke-marker-wiring.test.mjs` 39행(`browser.newContext(` 가 정확히 1곳이고 smoke.mjs 만 읽는다). 인수 `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts` 38행 TC-scripts-smoke-mjs-db-003(44·46행) | 위 파일·행 | 이 task 는 건드리지 않는다 |
| `cf:preview` 에서 `--var` 가 먹는지 | 코드로는 전달된다. 실행하지 않아 실제 동작은 미확인이다. 근거: `apps/web/package.json` 11행 `cf:preview` 는 `opennextjs-cloudflare preview --local-upstream localhost:8787` 을 부른다. `@opennextjs/cloudflare` 1.20.6 의 `dist/cli/index.js` 15행이 `unknown-options-as-args` 를 켜고 `commands/utils/utils.js` 128~144행 `getWranglerArgs` 가 알 수 없는 인자를 wrangler 인자에 이어 붙인다. `commands/preview.js` 28행이 `runWrangler(["dev", ...args.wranglerArgs])` 를 부른다. `wrangler` 4.139.0 의 `dev` 명령이 `--var` 를 받고(`wrangler-dist/cli.js` 185706행) 값은 `KEY:VALUE` 꼴이다(212750~212755행). 길은 `corepack pnpm cf:preview --var LANDING_MODE:capture` 다. 확인된 대안은 `apps/web/.dev.vars` 에 `LANDING_MODE=capture` 한 줄을 두는 것이다(wrangler 가 `.dev.vars` 를 읽는다. `cli.js` 185309행. `AGENTS.md` 검증 절이 같은 파일에 `PAYMENT_MODE` 를 둔다) | 위 파일·행 | TASK-2 연기 절차에 두 길을 적고 실제로 한 번 돌려 확정 |
| 운영 스크립트 실행 길 | `node apps/web/scripts/ops/<이름>.ts [인자]` 로 돈다. Node 22.18 이상은 그대로 돌고 22.6 이상 22.18 미만은 `node --experimental-strip-types apps/web/scripts/ops/<이름>.ts` 로 부른다. 저장소 Node 는 `.nvmrc` 22.23.4 라 앞의 꼴이다. 별칭이 필요한 스크립트는 `alias-hook.mjs` 를 쓴다(`seo-english-smoke.ts` 가 등록한다). `apps/web/package.json` 에 `ops:` 로 시작하는 항목은 없다 | `apps/web/scripts/ops/backfill-opened-at.ts` 5~7행. `ops-cli.ts` 8~11행. `alias-hook.mjs` 1~4행 | TASK-2 가 `traffic-report` 사용 줄을 스크립트 머리 주석에 적는다 |
| Analytics Engine 보관 기간·SQL API 응답 꼴 | 미확인이다. 네트워크를 쓰지 않았다. `wrangler-dist/cli.js` 에서 `sample_interval`·`SQL API`·`Analytics Engine` 근처 보관 설명을 찾았으나 나오지 않았다(`SQL API` 는 R2 SQL 오류 문구 한 곳뿐이다). `~/.ai-config/references/infra/cloudflare-workers.md` 에도 언급이 없다. `@cloudflare/workers-types` 는 `apps/web/node_modules/@cloudflare/` 아래에서 찾지 못했다 | 근거 없음 | TASK-2 `deploy-checklist.md` 에 「보관 기간 확인」과 「SQL API 응답 한 건으로 `parseLandingRows` 칸 대조」 항목 |
| main 의 CIC-0002 리포트 단계 | 있다. `.github/workflows/ci.yml` 85~86행 `acceptance test` 단계가 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 을 돌리고 88~95행 `upload acceptance report` 가 `if: always()` 로 artifact `ultra-acceptance-report`(`retention-days: 14`)를 올린다. job 환경(31~32행·66~67행)에는 `COREPACK_ENABLE_DOWNLOAD_PROMPT` 하나뿐이라 `CLOUDFLARE_*`·`LANDING_MODE`·`GA4_MEASUREMENT_ID`·`ENABLED_LOCALES`·`TZ` 가 없다. CIC-0001 49행이 `--exclude '**/acceptance/**'` 다 | `.github/workflows/ci.yml` | 이 에픽은 workflow 를 바꾸지 않는다 |
| 배포 체크리스트 경로 | `.planning/epics/epic-20261115-2/deploy-checklist.md`(ADR 2.6 가정). 아직 없다 | - | TASK-2 가 만든다 |
| (추가) main 에 6절 이름이 이미 있는지 | 6절 파일 여섯과 `apps/web/lib/traffic/`·`apps/web/server/landing/` 가 모두 없다(Glob). `smoke-lib.mjs` 의 기존 export 목록에 `LANDING_SKIP_HEADER` 류가 없다 | Glob 과 `smoke-lib.mjs` export Grep | B1~B3 이 새로 만든다 |

### N.3 Key 로 깨지는 비인수 단위 시험 둘의 최소 변경안

**깨지는 까닭**: B6 이 `GroupArea`(만든 뒤 화면)·`GroupInviteLink`·`GroupPeerList`(혼자인 그룹)에 `ux.epic_20261115_2.03.*` 속성을 더하면 아래 단언이 새 속성도 센다.

- `group-ux-keys.test.tsx` 70~79행 `expectKeysInTables`: `PREFIX`(`ux.fortune_calendar.`)로 시작하지 않는 Key 는 `screen`·`name` 이 `undefined` 라 모두 `outside` 에 들어가 `expect(outside).toEqual([])` 가 실패한다. 영향 시험은 「만든 뒤 화면」(119~125행)과 「동료 목록」(186~193행의 혼자일 때와 `GroupInviteLink`)이다.
- `group-display-pieces.test.tsx` 54·63행: `keyNames` 가 접두 치환만 하므로 `["member_list_heading","solo_notice","invite_link_label","invite_link"]` 와 `["invite_link_label","invite_link"]` 사이에 `ux.epic_20261115_2.03.invite_box`·`...share_button`·`...copy_button` 이 끼어 `toEqual` 이 실패한다.

**고침**(다른 단언은 그대로):

1. `group-ux-keys.test.tsx`: 66행 `PREFIX` 아래에 `const EPIC_KEY_PREFIX = "ux.epic_20261115_2.";` 를 더하고 71행 `keys` 계산의 `.map(...)` 뒤에 `.filter((key) => !key.startsWith(EPIC_KEY_PREFIX))` 를 잇는다. 그 위에 한 줄 주석을 둔다. 이 에픽의 공유 Key 는 05·07 표 밖이라 여기서 빼고 값은 `share-ux-key.test.ts` 와 인수 시험이 본다는 내용이다. `keys` 가 걸러진 배열이라 78행 `seen` 채우기와 `keys.length > 0` 단언도 그대로 맞다(걸러도 다른 Key 가 남는다).
2. `group-display-pieces.test.tsx`: 29~32행 `keyNames` 의 `.map(...)` 앞에 `.filter((el) => !(el.getAttribute("data-ux-key") ?? "").startsWith("ux.epic_20261115_2."))` 를 잇는다. `byKey` 는 정확한 값을 찾아 영향이 없다.
3. 실패에서 통과로 가는 확인: B6 에서 컴포넌트 속성 줄을 먼저 더해 두 시험이 실패하는 것을 보고 위 두 줄을 더해 통과시킨다. 시험 통과 수는 그대로다.

### N.4 V4 인수 시험 견주기

epic root(`cabb0c26`)와 이 브랜치 B6 뒤(`6bd07510`)에서 각각 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 을 돌려 실패 testcase 이름으로 견줬다. epic root 쪽은 별도 detached worktree(`wt-epic-20261115-2-TASK-0a-base`)에서 돌렸다.

**두 쪽 모두 실패(base 부터 red, 이번 변경과 무관)**: TC-epic-20261104-034, TC-result-expectation-gap-035, TC-scripts-smoke-mjs-db-005·006·007·008.

**이 브랜치에서만 실패한 TC**:

| TC-ID | 시험 파일 | epic root | 이 브랜치 | 실패한 단언 한 줄 |
|---|---|---|---|---|
| TC-fortune-calendar-025 | `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` | 통과 | 실패 | 파일 스냅숏 「이 에픽 전 렌더와 같다」 mismatched |
| TC-fortune-calendar-050 | `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` 95행 `toMatchFileSnapshot` | 통과 | 실패 | 파일 스냅숏 mismatched. 받은 HTML 의 차이는 `MatchShareBox` 주소 `<a>` 에 붙은 `data-ux-key="ux.epic_20261115_2.02.share_url"` 하나 |
| TC-fortune-calendar-051 | `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` 322행 | 통과 | 실패 | 「한국어가 아닌 렌더의 어긋난 점: expected [ …(32) ] to deeply equal []」 |
| TC-seo-geo-aeo-010 | `test/acceptance/seo-geo-aeo/golden-private.test.ts` | 통과 | 실패 | 스냅숏 「한국어 개인 결과·궁합·초대 페이지 HTML 이 이 에픽 전과 같고… 1」 mismatched |

넷 모두 단독 재실행(`-t` 로 그 TC 만)에서도 실패했다. TC-050 의 diff 에서 바뀐 글자는 새 Key 속성뿐임을 눈으로 확인했다. 이 브랜치가 렌더를 바꾼 곳은 공유 부품 다섯의 `data-ux-key` 속성뿐이고(새 스텁 모듈은 앱 코드가 아직 부르지 않는다) 넷 모두 결과·궁합·그룹 화면의 HTML 이나 Key 목록을 통째로 견주는 시험이라 원인은 새 Key 속성이다. QA 소유 경로라 고치지 않고 TASK-0d 에 넘긴다.

**흔들림으로 판정한 것**: TC-epic-20261104-027(`test/acceptance/epic-20261104/task2-forms-golden.test.tsx` 261행 「expected { …(2) } to deeply equal { display: …, crashed: false }」)은 전체 실행에서 한 번 실패했지만 단독 재실행에서 통과했다(17건 중 10건 통과·7건 건너뜀). 받은 사람 초대 폼 시험이라 이번 Key 자리(`SendLinkBox` 의 주소 `<p>`)와 화면이 다르다. 새 실패로 세지 않는다.
