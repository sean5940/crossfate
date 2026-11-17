<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: ad-open-global
task-id: TASK-0a
input-docs:
  - .planning/epics/ad-open-global/brief.md
  - .planning/epics/ad-open-global/tasks/TASK-0a.md
  - .planning/epics/ad-open-global/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0037 6절 새 심볼 스텁과 공용 값(모드·갈래 판정·토큰·문구·Key·메모리 저장소·요청 처리기 둘·시험 대역), 확인 항목 기록

## 판정 요약

- 만드는 것: `apps/web/server/ad-unlock/`·`apps/web/components/ad-unlock/`·`apps/web/test-support/ad-unlock.ts`·요청 라우트 둘·SSV 라우트(스텁)·문구 사전 `ko/adUnlock.json`·`en/adUnlock.json` 신규 27개(비인수 시험 파일 한 개 포함)와 `lib/copy/haeyo.ts` 수정 한 곳이다. 화면은 바뀌지 않는다. 광고 열기 요청 API 는 환경값이 없으면 409 `ad_mode_off` 다.
- 지금 판정할 것(ADR·context 가정과 Source 가 달라 다르게 가거나 원문이 모호해 내가 고른 곳):
  1. ADR 2.5 4단계 「canView 거짓이면 403, 결과가 없으면 404」 의 순서. 원문 순서대로 canView → 403 을 먼저 두고 `subjectExists` → 404 를 뒤에 둔다. 실제 `getReportAccess().canView`(`apps/web/server/open-step/report-access.ts:17-24`)는 결과가 없어도 `false` 라 실경로에서는 404 에 닿지 않고 403 이다. 404 는 `access` 와 `subjectExists` 를 대체한 시험에서만 난다. 존재 확인을 앞에 두는 쪽이 낫다고 보면 TASK-0d 와 맞춰 뒤집는다.
  2. `locale` 검사는 「켜진 언어」 를 글자 그대로 `isLocaleEnabled`(`apps/web/i18n/config.ts:90`)로 본다. `ENABLED_LOCALES` 에 en 이 없으면 en 요청은 400 `invalid_input` 이다. en 으로 처리기를 부르는 시험은 `ENABLED_LOCALES=ko,en` 을 켠다.
  3. `getAdUnlockStore` 가 D1·파일을 고르는 기준. ADR 은 「`store()` 위에 얹는다」 지만 `store()`(`apps/web/lib/db/index.ts:34`)는 `Store` 객체만 내고 DB 핸들을 주지 않는다. 앞 에픽 `getDrawStore`(`apps/web/server/omikuji/draw-store.ts:70-75`)와 같이 `d1Binding()` 으로 고르고 파일은 `DATA_DIR` 을 쓴다. 이 task 에서는 메모리 저장소를 내는 스텁이고 TASK-1 이 이 기준으로 채운다.
  4. 문구 사전 위치. 과제 원문대로 `apps/web/i18n/ko/adUnlock.json`·`en/adUnlock.json` 에 평면 키 열한 개를 둔다(평탄화 키 `adUnlock.<칸>`). 앞 에픽들은 아홉 언어 타입을 피하려고 `i18n/` 바로 아래에 `{ko, en}` 한 파일을 뒀다(`sale.json`·`result-reaction.json`). 이 파일은 `i18n/messages.ts` 의 `Messages` 타입에 잇지 않아 같은 문제가 없고 키 짝은 `apps/web/lib/__tests__/messageKeys.test.ts:27-30` 이 지킨다.
  5. context 5절 (마) 가정 정정: 궁합 화면 안내 카드 Key 는 `03` 이 아니라 `ux.epic_20261104.07.guide_card` 다(`apps/web/server/paid-sale/paid-entry.ts:13-14`). TASK-0d·TASK-3 에 영향이 있다.
  6. (다) 의 `seedSubject` 는 Source 에 없다. TASK-0d 가 새로 만들거나 아래 (다) 의 실제 도우미를 쓴다.
  7. S4a 가 적은 `assembleResultBody` 위치 차이(`apps/web/server/result-view/assemble.ts:73`)는 이 task 가 손대지 않는다. TASK-2 가 그 파일을 고친다.
  8. 컴포넌트 스텁 반환 타입은 `JSX.Element | null` 로 넓힌다(ADR 은 `JSX.Element`). TASK-2 가 좁힌다. `JSX` 는 `import type { JSX } from "react"` 로 가져온다.
  9. lead 지시대로 batch 를 넷으로 묶어 batch 당 파일이 5개를 넘는다. 넘치는 파일은 한 줄짜리 스텁이거나 신규 상수 파일이다(3절 머리 문단).
  10. (구현 중 확인, batch 2) 쿠키로 토큰을 이미 가진 브라우저의 `created` 응답도 같은 토큰으로 `Set-Cookie` 를 다시 쓴다(30일을 마지막 요청부터 다시 센다). ADR 2.5 6단계가 `created` 에 `Set-Cookie`(토큰)를 적은 것을 그대로 따랐다. `already_open` 은 쿠키를 쓰지 않는다.
  11. (구현 중 확인, batch 2) 구매 저장소는 쿠키 유무와 상관없이 읽고(확정 구매는 토큰이 필요 없다) 열기 기록 저장소는 쿠키가 있을 때만 읽는다. SSV 라우트 시험은 batch 2 목록에 없어 쓰지 않았다(스텁이고 TASK-1 이 처리기를 채운다).
  12. (진입 가드) 이 문서 frontmatter 는 `status: draft` 로 남아 있다. 무인 모드에서 오케스트레이터가 INDEX 승인 커밋(`sdlc approve: INDEX-ad-open-global`) 뒤에 위임했으므로 승인된 것으로 보고 진행했다. status 전이는 오케스트레이터 몫이라 손대지 않았다.
  13. (구현 중 확인, batch 4) `TestSsvSigner.signedQuery` 는 동기 시그니처라 비동기 WebCrypto `sign` 을 쓸 수 없다. 키 쌍은 WebCrypto 로 만들고 개인 키를 PKCS#8 로 꺼내 동기 `node:crypto` `sign`(`dsaEncoding: "der"`)으로 서명한다. 그래서 「P1363 서명을 DER 로 바꾸는 도우미」 는 두지 않았다. 대역은 시험(node)에서만 돈다.
  14. (구현 중 확인, batch 4, 미해결) 판정 4 의 `apps/web/i18n/ko/adUnlock.json` 이 `scripts/i18n/check-locale.mjs`(`check-locale.test.mjs`)와 부딪힌다. 이 검사는 `apps/web/i18n/ko/` 의 모든 JSON 이 ja·zh-hant·zh-hans·th·vi·id·ar 폴더에도 있기를 요구해 전체 단위 시험이 7건 red 다. 판정 4 가 본 `messageKeys.test.ts` 말고도 키 짝을 보는 시험이 하나 더 있었다. 고칠 길: (가) `check-locale.mjs` 22행 `skip: new Set()` 에 `"adUnlock.json"` 을 넣는다(한 줄, ko↔en 짝과 빈 값은 `messageKeys.test.ts` 가 계속 본다). (나) 앞 에픽처럼 `apps/web/i18n/ad-unlock.json` 한 파일에 `{ko, en}` 을 두고 `KO_KEYED_FILES` 로 옮긴다(ADR 2.8 「`i18n/<locale>/`」 원문과 어긋남). 메인 세션이 (가)로 정했다. `skip` 집합이 원래 이런 예외를 두는 자리이고 ADR 2.8 경로를 그대로 지킨다. 고친 뒤 전체 게이트 래퍼가 `GATE_VERIFY_RESULT=green checks=5 sha=896c744a` 다.
- 남은 위험: `createTestSsvSigner` 쿼리 꼴이 실제 Google SSV 꼴과 다를 수 있다((가) 확인 못함). V5 는 상시 검사 스크립트 없이 `grep -c` 한 줄로만 센다. graphify 그래프가 없어 fan-in 은 Grep 으로 대신했다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| GPT 웹 보상형 슬롯의 SSV `custom_data` 싣는 API 와 콜백 쿼리 칸 이름이 ADR 가정(context 4절 S4a 주의 쿼리 꼴)과 같은지 확인하지 못했다 | TASK-1(서명 확인 구현)과 스위치를 켜기 전 운영 점검(ADR-0037 2.11) | 네트워크 권한이 있는 세션에서 Ad Manager 도움말 9116812 와 GPT 참조를 보고 다르면 `createTestSsvSigner` 와 `parseSsvQuery` 를 같은 꼴로 맞춘다 |

## 1. 가정·전제

- A1: 이 task 는 스텁과 공용 값만 둔다. 인수 시험·env 시험(TASK-0d), 이관·D1/파일 저장소·SSV 서명 확인(TASK-1), GPT 드라이버·브라우저 흐름·컴포넌트·`assemble.ts`·`ResultBody`·`events.ts`(TASK-2), 결과·궁합·결제 라우트와 `page-state.ts`·`adUnlockScreenElement`(TASK-3)는 건드리지 않는다. 심볼별 상태는 N절 표가 정본이다.
- A2: 새 화면을 띄우지 않는 task 라 컨테이너 대안 검토와 디자인 명세 표는 없다. 컴포넌트는 `null` 스텁이라 결과·궁합·결제 화면 렌더는 그대로다(TC-ad-open-global-001).
- A3: 기존 `Store`·`PurchaseStore`·`ReactionStore`·`DrawStore` 인터페이스와 `ANALYTICS_EVENT_PARAMS` 는 건드리지 않는다(ADR 2.10).
- A4: 메모리 저장소 `grant` 는 D1 batch(ADR 2.3)와 같은 결과를 낸다. 판정 순서는 N절 「메모리 저장소 판정」 이고 TASK-1 SQL 이 이 순서에 맞춘다.
- A5: 요청 ID·토큰·`grantId` 는 Web Crypto 로만 만든다(`AGENTS.md` Worker 경로 규칙). 시각은 `deps.clock` 에서만 읽고 신규 코드에서 `new Date()` 를 부르지 않는다.
- A6: `apps/web/lib/copy/haeyo.ts` 는 평 node 로도 읽힌다(`apps/web/scripts/qa/haeyo-check.ts`, `apps/web/scripts/ops/alias-hook.mjs`). 거기서 import 하는 `components/ad-unlock/messages.ts` 는 React·Next·`server-only` 를 import 하지 않고 `@/` 별칭과 JSON 과 `import type` 만 쓴다.
- A7: 시험은 `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts` 한 파일에 batch 마다 쌓는다. 파일 머리에 `// @vitest-environment node`, `vi.mock("server-only", () => ({}))`(`apps/web/server/omikuji/__tests__/omikuji.test.ts:48` 꼴), `vi.setConfig({ testTimeout: 60_000 })`(`apps/web/lib/copy/__tests__/haeyo.test.ts:12` 꼴)를 둔다.

## 2. 영향 파일

신규 파일의 부모 디렉토리 부재는 `ls` 로 확인했다(`apps/web/server/ad-unlock/`·`apps/web/components/ad-unlock/` 둘 다 없다). 수정하는 기존 파일은 Read 로 실재를 확인했다. 입력 사본에 trace 주입이 없고 graph 도 없어 출처에 `trace`·`seed` 는 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/ad-unlock/mode.ts` | 신규 | `monetizationConfig`·`getMonetizationConfig`·상수·패턴 전부(2.1) | read |
| `apps/web/server/ad-unlock/slot.ts` | 신규 | `resolveMonetizationSlot`·`hasSettledPurchase`·`unlockExpiresAt` 전부(2.2) | read |
| `apps/web/server/ad-unlock/token.ts` | 신규 | 토큰·요청 ID·쿠키 문자열·`readAdUnlockToken`(2.3, `apps/web/server/omikuji/token.ts` 꼴) | read |
| `apps/web/server/ad-unlock/store.ts` | 신규 | 상수·타입 전부. `getAdUnlockStore` 는 메모리 저장소 스텁 | read |
| `apps/web/server/ad-unlock/memory-store.ts` | 신규 | `createMemoryAdUnlockStore`·`failNext`(2.3 판정과 같은 결과) | read, qmd |
| `apps/web/server/ad-unlock/d1-store.ts` | 신규 | `createD1AdUnlockStore` 스텁(throw) | read |
| `apps/web/server/ad-unlock/file-store.ts` | 신규 | `createFileAdUnlockStore` 스텁(throw) | read |
| `apps/web/server/ad-unlock/ssv.ts` | 신규 | 상수·타입은 실제이고 함수는 스텁(키 출처는 빈 목록) | read |
| `apps/web/server/ad-unlock/handlers.ts` | 신규 | 상수·타입·`jsonNoStore`·`handleAdRequest`·`handleAdRequestStatus` 실제. `handleSsvCallback` 스텁(500 `store_failed`) | read, qmd |
| `apps/web/server/ad-unlock/page-state.ts` | 신규 | `loadMonetizationSlot`(`unchanged`)·`loadAdOpenedDetail`(빈 view) 스텁. `import "server-only"` | read |
| `apps/web/app/api/ad-unlock/requests/route.ts` | 신규 | `POST` 가 `jsonNoStore(await handleAdRequest(request))` | read, qmd |
| `apps/web/app/api/ad-unlock/requests/[requestId]/route.ts` | 신규 | `GET` 이 `params` Promise 를 `await` 해 `handleAdRequestStatus` 호출 | read |
| `apps/web/app/api/ad-unlock/ssv/route.ts` | 신규 | `GET` 이 스텁 `handleSsvCallback` 을 감싼다 | read |
| `apps/web/components/ad-unlock/ux-key.ts` | 신규 | `uxKeyAd` 와 타입 둘 | read |
| `apps/web/components/ad-unlock/messages.ts` | 신규 | `AdUnlockMessages`·`AD_UNLOCK_MESSAGES_KO`·`_EN`·`getAdUnlockMessages`·`formatUnlockUntil`·`unlockedNoteText` | read |
| `apps/web/i18n/ko/adUnlock.json` | 신규 | ko 열한 칸(평면 키) | read |
| `apps/web/i18n/en/adUnlock.json` | 신규 | en 열한 칸(ko 와 같은 키) | read |
| `apps/web/lib/copy/haeyo.ts` | 수정 | `listKoreanScreenSentences` 출처에 `AD_UNLOCK_MESSAGES_KO` 한 곳을 더한다(import 한 줄과 `collect` 한 줄) | read, qmd |
| `apps/web/components/ad-unlock/rewarded-ad.ts` | 신규 | 상수·타입 실제. `loadGpt`·`gptRewardedAdDriver` 스텁 | read |
| `apps/web/components/ad-unlock/unlock-client.ts` | 신규 | 상수·타입·`FRESH_GRANT_KEY`·`rememberFreshGrant`·`takeFreshGrant` 실제. fetch 함수 셋 스텁(`apps/web/components/omikuji/draw-client.ts:63-96` 꼴) | read, qmd |
| `apps/web/components/ad-unlock/unlock-state.ts` | 신규 | 타입·`INITIAL_REWARD_UNLOCK` 실제. 리듀서·`retryPlan` 스텁 | read |
| `apps/web/components/ad-unlock/RewardUnlockPanel.tsx` | 신규 | props 타입과 `null` 스텁(`'use client'`) | read |
| `apps/web/components/ad-unlock/RewardCard.tsx` | 신규 | props 타입과 `null` 스텁 | read |
| `apps/web/components/ad-unlock/RewardUnlockScreen.tsx` | 신규 | props 타입과 `null` 스텁 | read |
| `apps/web/components/ad-unlock/AdOpenedDetail.tsx` | 신규 | props 타입과 `null` 스텁 | read |
| `apps/web/components/ad-unlock/AdGrantTracker.tsx` | 신규 | props 타입과 `null` 스텁(`'use client'`) | read |
| `apps/web/test-support/ad-unlock.ts` | 신규 | `createTestSsvSigner`·`fakeRewardedAdDriver`·`adModeEnv`·`GPT_SCRIPT_SELECTOR`·`seedAdUnlockForTest` 실제. `adUnlockScreenElement` 스텁 | read |
| `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts` | 신규 | V2·V3 단언을 batch 마다 쌓는다 | read |

**손대지 말 것**: `apps/web/lib/analytics/events.ts`(TASK-2), `apps/web/server/result-view/assemble.ts`·`apps/web/components/result-layout/ResultBody.tsx`·`LockedMatchBody.tsx`(TASK-2), 결과·궁합·결제 라우트와 `apps/web/components/checkout/checkout-page.tsx`(TASK-3), `apps/web/migrations/`(TASK-1), `apps/web/i18n/messages.ts`(adUnlock 을 아홉 언어 `Messages` 에 잇지 않는다), 기존 `Store`·`PurchaseStore`·`ReactionStore`·`DrawStore`, `test/acceptance/`·`integration_test/acceptance/`(TASK-0d), `ultra.config.json`·`.github/workflows/`. 기존 해요체 검사 대상 문장과 CIC-0001 다섯 명령은 그대로 green 이어야 한다.

## 3. Commit 로드맵

lead 지시로 batch 를 넷으로 묶었다. batch 안에서 줄 수가 200을 넘으면 워커가 같은 책임 안에서 commit 을 더 나눠도 된다(예: 3번 batch 의 컴포넌트 스텁 다섯 개를 따로 묶는다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 서버 순수 모듈과 메모리 저장소 | `server/ad-unlock/mode.ts`, `slot.ts`, `token.ts`, `store.ts`, `memory-store.ts`, `d1-store.ts`, `file-store.ts`, `__tests__/ad-unlock.test.ts`(신규) | 새 시험: `monetization config defaults to pay`(경계·null 빈값. 환경값은 리터럴 객체), `resolveMonetizationSlot` 네 갈래(판정 순서), `unlockExpiresAt`, 토큰·쿠키 문자열, `store.ts` 상수와 `AD_REWARD_COUNT_COLUMNS`, 메모리 `grant` 다섯 결과와 60분 경계·`requestStatus`·`findActiveUnlock` 경계·purge 셋·`failNext`. `corepack pnpm test apps/web/server/ad-unlock` 과 `corepack pnpm typecheck` |
| 2 | 요청 처리기·라우트와 SSV·page-state 스텁 | `server/ad-unlock/ssv.ts`, `handlers.ts`, `page-state.ts`, `app/api/ad-unlock/requests/route.ts`, `app/api/ad-unlock/requests/[requestId]/route.ts`, `app/api/ad-unlock/ssv/route.ts`, `__tests__/ad-unlock.test.ts`(수정) | 새 시험: `handleAdRequest` 415·400·409 `ad_mode_off`(쿠키 없음. 저장소 호출 0회)·403·404·200 `created`·`already_open`(구매 또는 열기 기록)·500 `store_failed`. `handleAdRequestStatus` 400·`not_found`(토큰 다름·쿠키 없음)·`pending`·`granted`·`expired`·500. `jsonNoStore` 헤더. 요청 라우트 `POST` 가 환경값 없이 409 와 `cache-control: no-store`. 같은 두 명령 |
| 3 | 문구·Key·클라이언트 스텁·해요체 출처 | `components/ad-unlock/ux-key.ts`, `messages.ts`, `rewarded-ad.ts`, `unlock-client.ts`, `unlock-state.ts`, `RewardUnlockPanel.tsx`, `RewardCard.tsx`, `RewardUnlockScreen.tsx`, `AdOpenedDetail.tsx`, `AdGrantTracker.tsx`, `i18n/ko/adUnlock.json`, `i18n/en/adUnlock.json`, `lib/copy/haeyo.ts`, `__tests__/ad-unlock.test.ts`(수정) | 새 시험: `ad unlock messages match spec`(ko·en 열한 칸 글자 대조), `unlockedNoteText` ko·en, `formatUnlockUntil` KST 날짜 경계, `uxKeyAd` 열아홉 Key, `rememberFreshGrant`·`takeFreshGrant`, 시간 상수, `listKoreanScreenSentences` 에 새 출처 열한 줄이 들고 `findFormalEndings` 가 0건. 기존 `messageKeys.test.ts`·`haeyo.test.ts` 도 돌린다 |
| 4 | 시험 대역과 마감 단언 | `test-support/ad-unlock.ts`, `__tests__/ad-unlock.test.ts`(수정) | 새 시험: `adModeEnv` 세 모드와 `monetizationConfig(adModeEnv('ad'))`, `createTestSsvSigner` 끝 두 칸·`keySource`·`badSignatureQuery`, `fakeRewardedAdDriver` 단일·배열·`calls`, `seedAdUnlockForTest`, 6절 모듈 export 존재. 끝으로 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 와 `git diff --stat epic/ad-open-global -- test/acceptance integration_test/acceptance` 빈 출력 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 가 install·test(인수 제외)·typecheck·lint·build 다섯 명령을 모두 돌려 green. `git diff --stat epic/ad-open-global -- test/acceptance integration_test/acceptance` 빈 출력. lint 경고는 기준선(2건)에서 늘지 않는다. 기존 `messageKeys`·`haeyo`·`omikuji` 시험이 새 파일 때문에 깨지지 않는다 | V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/ad-open-global -- test/acceptance integration_test/acceptance` 출력이 비어 있다). |
| V2 | 1, 3, 4 | unit | `ad-unlock.test.ts` 에서 `ad unlock messages match spec`(batch 3)와 `monetization config defaults to pay`(batch 1. 설정 없음·`pay`·단위 경로 없음·형식 틀림이 모두 pay), `unlockedNoteText` ko·en(batch 3), `monetizationConfig(adModeEnv('ad'))` 와 `adModeEnv('unset')`·`('pay')`·`{ MONETIZATION_MODE: 'ad' }`(batch 4). `it.skip` 0 | V2 [unit]: `corepack pnpm test apps/web/server/ad-unlock` 에서 `ad unlock messages match spec`·`monetization config defaults to pay` 가 통과하고 건너뜀이 0 이다. 같은 파일에 공용 값 단언을 함께 둔다: `AD_UNLOCK_MESSAGES_KO`·`AD_UNLOCK_MESSAGES_EN` 의 열한 칸이 `brief.md` 4.1·4.2 문구 표와 같고, `unlockedNoteText(AD_UNLOCK_MESSAGES_KO, new Date('2026-12-31T03:00:00.000Z'), 'ko')` 가 `이 브라우저에서 광고로 연 상세 풀이예요. 2026년 12월 31일까지 광고 없이 볼 수 있어요.`, en 이 `… until December 31, 2026.` 이며, `monetizationConfig(adModeEnv('ad'))` 가 `{ mode: 'ad', unitPath: '/1234567/crossfate_test_rewarded' }` 이고 `adModeEnv('unset')`·`adModeEnv('pay')`·단위 경로 없는 `{ MONETIZATION_MODE: 'ad' }` 가 모두 `pay` 다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1, 2, 4 | unit | `resolveMonetizationSlot` 네 갈래와 메모리 `grant` 여섯 결과(batch 1). `handleAdRequest` 결제 모드 409·`setCookie: null` 과 광고 모드 200 `created`·`HEX32_PATTERN`·`ad_unlock_token=` 시작 쿠키(batch 2). `createTestSsvSigner().signedQuery(...)` 끝 두 칸 `signature`·`key_id`(batch 4) | V3 [unit]: 같은 파일에서 `resolveMonetizationSlot` 의 네 갈래(확정 구매 → `unchanged`, 환불된 구매·광고 모드 → `ad_offer`, 유효한 기록·결제 모드 → `ad_unlocked`, 만료 기록·결제 모드 → `unchanged`)와 `createMemoryAdUnlockStore` 의 `grant`(처음 `granted`, 같은 요청 둘째 `duplicate`, 같은 `transactionId` 다른 요청 `duplicate`, 61분 뒤 `expired_request`, 없는 요청 `unknown_request`, `granted` 때만 열기 행·건수 행이 늘어난다)를 단언한다. `handleAdRequest` 가 결제 모드에서 409 `ad_mode_off`·`setCookie: null`, 광고 모드에서 200 `created`·`HEX32_PATTERN` 에 맞는 `requestId`·`ad_unlock_token=` 으로 시작하는 `setCookie` 를 내고, `createTestSsvSigner().signedQuery(...)` 의 끝 두 칸이 `signature`·`key_id` 인지도 본다. |
| V4 | 4 | unit | `ad-unlock.test.ts` 의 export 존재 `it`: 6절 모듈 스물네 개(server 열 개와 라우트 셋의 `POST`/`GET` 과 components 열 개와 test-support)를 `import * as` 로 읽어 6절 이름이 모두 `undefined` 가 아님을 단언한다. `corepack pnpm typecheck` green. PR 본문 심볼 상태 표는 N절 「심볼 상태 표」 를 옮긴다 | V4: ADR-0037 6절 새 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 `context/TASK-0a.md` 4절 표 차례로 한 줄씩 적는다. |
| V5 | 4 | static | `grep -c '^| ([가-힣]) ' .planning/epics/ad-open-global/impl/TASK-0a.md` 가 10 이다(N절 확인 표가 그 열 줄). PR 본문에도 같은 열 줄을 옮긴다. 상시 검사 스크립트는 없다(남은 위험) | V5: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 (가)~(차) 각각의 답이 한 줄씩 있다. 무인 권한으로 볼 수 없는 항목((가)의 Google 문서 등)은 「확인 못함」 과 막힌 명령·까닭을 적은 줄이면 충족이다. |

## 5. 리스크·트레이드오프

- 리스크 1: 메모리 `grant` 판정이 TASK-1 D1 SQL 과 어긋날 수 있다. 대응: N절 「메모리 저장소 판정」 에 순서와 경계를 한 곳에 적었다. TASK-1 이 같은 입력으로 `sqliteD1()`(`apps/web/lib/__tests__/sqliteD1.ts:66`) 시험을 돌려 맞춘다.
- 리스크 2: `getAdUnlockStore` 스텁이 모듈 싱글턴 메모리 저장소라 같은 프로세스의 시험 사이에 상태가 새어 나간다. 대응: 처리기·시험은 `deps.store` 로 저장소를 넘기고 `seedAdUnlockForTest` 도 `store` 를 받는다. TASK-1 이 D1·파일 선택으로 바꾼다.
- 리스크 3: `store.ts` 와 `memory-store.ts` 가 서로 import 한다(순환). 상수를 함수 본문 안에서만 읽으면 안전하다. 앞 에픽 `draw-store.ts` 와 `d1-draw-store.ts` 가 같은 꼴이다.
- 리스크 4: 해요체 출처 목록에 줄을 더해 기존 `haeyo` 시험이 깨질 수 있다. 대응: 새 문구는 모두 해요체(`요.` 로 끝)라 `findFormalEndings` 가 0건이다. batch 3 에서 기존 시험을 함께 돌린다.
- 공용 심볼 fan-in(graphify): graphify skip 사유: `.planning/graphify-out/graph.json` 미존재(`mcp__graphify__get_neighbors` 가 `graph.json not found` 로 응답). 이 task 의 변경은 신규 파일 27개와 `listKoreanScreenSentences` 의 출처 한 줄 추가뿐이고 export 시그니처는 그대로다. Grep 으로 센 참조처는 5개다(`haeyo.ts` 자신, `apps/web/lib/copy/__tests__/haeyo.test.ts`, `apps/web/server/omikuji/__tests__/omikuji.test.ts`, `apps/web/scripts/qa/haeyo-check.ts`, `apps/web/test-support/__tests__/adr-0029-exports.test.ts`). 5 이하라 batch 분할은 필요 없다. 그래프가 없어 대조군은 돌리지 못했다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면 재조정 사유를 적는다.
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 일부 충족(`monetization config defaults to pay`) · unit `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts`. V3 일부 충족(`resolveMonetizationSlot` 네 갈래와 메모리 `grant` 여섯 결과) · 같은 파일 unit. 나머지 V2·V3·V4·V5 는 batch 3·4 몫. 래퍼 `GATE_VERIFY_RESULT=green checks=5` (install·test·typecheck·lint·build) | skip: 이 batch 는 신규 export 만 더하고 기존 심볼을 바꾸지 않는다(`mcp__graphify__get_neighbors` 는 `graph.json not found`, 5절과 같다) | revert-to-red: 메모리 `grant` 의 60분 창 비교 `<` 를 `<=` 로 임시 변경 → `만든 지 정확히 60분이면 확정되고 61분이면 expired_request 이며 아무 행도 늘지 않는다` red(`GATE_PARTIAL_RESULT=red`), 되돌린 뒤 green | - 테스트: apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts ← V2·V3 — 케이스 22개 / 경계값 6·단위 변환 4·판정 순서 8·null 빈값 4·화면 동작 0<br>- 테스트 이름: 제목 22개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 22개 = 케이스 22개, 모두 V·결함 종류 대응. 계획에 있던 `failNext` 단독 케이스는 삭제했다 — 처리기 500 시험(batch 2)이 `failNext` 로 던지게 해 같은 변이를 잡는다<br>- 모킹: 없음(메모리 저장소는 실제 구현체, 환경값은 리터럴 객체)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 일부 충족(`handleAdRequest` 결제 모드 409·`setCookie: null`, 광고 모드 200 `created`·`HEX32_PATTERN`·`ad_unlock_token=` 시작 쿠키) · unit 같은 파일. 계획 batch 2 시험 목록 전부 단언: 415·400·409(저장소·접근 판정 0회)·403·404·200 `created`·`already_open`(구매·열기 기록)·500, 상태 처리기 400·`not_found`·`pending`·`granted`·`expired`·500, `jsonNoStore` 헤더, 요청 라우트 POST 409 와 `cache-control: no-store`. 래퍼 `GATE_VERIFY_RESULT=green checks=5` | graphify skip: 신규 export 만 더하고 기존 심볼은 바꾸지 않는다(`graph.json` 미존재) | revert-to-red: `handleAdRequest` 의 409 조건 `config.mode !== "ad"` 를 항상 거짓으로 임시 변경 → `결제 모드면 409 ad_mode_off …`·`환경값이 없을 때 요청 라우트 POST 는 409 …` 둘 red(`GATE_PARTIAL_RESULT=red`), 되돌린 뒤 green | - 테스트: apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts ← V3 — 케이스 21개 / 경계값 2·단위 변환 0·판정 순서 12·null 빈값 7·화면 동작 0<br>- 테스트 이름: 제목 21개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 21개 = 케이스 21개, 모두 V·결함 종류 대응. 400 은 본문 꼴 일곱 가지를 한 케이스에 돌린다(결과가 모두 400 invalid_input 하나)<br>- 모킹: 접근 판정 `access`·`subjectExists` 둘만 호출 수를 세는 대체 함수다(409·403 이 이 둘을 부르기 전에 끝나는지가 V3 의 유일한 관측점). 저장소 둘은 메모리 구현체, 시계는 고정 시각 객체다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 일부 충족(`ad unlock messages match spec` — ko·en 열한 칸이 brief 4.1·4.2 표 글자와 같고 `getAdUnlockMessages` 도 같은 값, `unlockedNoteText` ko `…2026년 12월 31일까지…`·en `…until December 31, 2026.`) · unit `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts`. 해요체 출처 열한 줄과 합쇼체 0건, `uxKeyAd` 열아홉 Key, 시간 상수, `rememberFreshGrant`·`takeFreshGrant` 도 같은 파일 unit. 기존 `messageKeys.test.ts`·`haeyo.test.ts`·`haeyo-check.test.ts`·`omikuji.test.ts` 함께 green. 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=896c744a files=5`(typecheck·lint·build 는 batch 4 끝 전체 게이트에서 본다). 나머지 V2·V3·V4 는 batch 4 몫 | skip: 신규 export 만 더하고 기존 심볼 `listKoreanScreenSentences` 는 시그니처 그대로 출처 한 줄만 는다(`graph.json` 미존재, 5절과 같다) | revert-to-red: `formatUnlockUntil` 의 `timeZone: "Asia/Seoul"` 을 `"UTC"` 로 임시 변경 → `만료 날짜는 UTC 가 아니라 한국 시각으로 자정을 넘긴 순간부터 다음 날이다` red(`GATE_PARTIAL_RESULT=red`, 받은 값 `2026년 12월 31일`), 되돌린 뒤 green | - 테스트: apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts ← V2 — 케이스 8개 / 경계값 1·단위 변환 3·판정 순서 0·null 빈값 2·화면 동작 0, V2 원문 지정 문구 대조 2(문구 표 글자 대조와 해요체 출처 — 결함 종류 밖이지만 V2 가 요구)<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V 대응. `unlockedNoteText` 의 03:00Z 케이스는 시간대 변이를 못 물어(같은 날짜) 경계 케이스를 따로 뒀다<br>- 모킹: 없음(`Storage` 는 Map 으로 만든 메모리 저장소를 인자로 넘긴다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 미충족: 전체 래퍼 `GATE_VERIFY_RESULT=red checks=5 sha=896c744a tree=53e09462749c4bbe3afcc97b6f5268ce460507f2 tests=unset` — install·typecheck·lint·build 는 green, test 만 red(`scripts/i18n/check-locale.test.mjs` 7건: ja·zh-hant·zh-hans·th·vi·id·ar 에 `adUnlock.json: 파일 없음`). 원인은 batch 3 의 `apps/web/i18n/ko/adUnlock.json` 이다. `check-locale.mjs` 22행이 `apps/web/i18n/ko/` 의 모든 JSON 을 여덟 언어 폴더에 요구한다(`skip: new Set()`). batch 범위 밖 파일이라 고치지 않았다. 인수 경로 diff(`git diff --stat origin/epic/ad-open-global -- test/acceptance integration_test/acceptance`)는 빈 출력. V2 충족(`monetizationConfig(adModeEnv('ad'))` 와 unset·pay·단위 경로 없는 ad 가 pay) · unit 같은 파일. V3 충족(`signedQuery` 끝 두 칸 `signature`·`key_id`, DER 서명이 시험 공개 키로 확인됨) · unit 같은 파일. V4 충족(24개 모듈 값 심볼 export 존재 단언 + typecheck green) · unit 같은 파일. V5 는 N절 표 열 줄(이 batch 가 바꾸지 않음). 부분 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=896c744a files=1` | skip: 신규 파일 `test-support/ad-unlock.ts` 만 더한다(`graph.json` 미존재) | revert-to-red 둘: (1) `derSignature` 의 `dsaEncoding: "der"` 를 `"ieee-p1363"` 으로 임시 변경 → `SSV 서명 쿼리는 signature·key_id 로 끝나고 …DER 서명과 맞는다` red. (2) `badSignatureQuery` 의 `^ 0xff` 를 `^ 0x00` 으로 임시 변경 → `틀린 서명 쿼리는 …확인되지 않는다` red. 둘 다 `GATE_PARTIAL_RESULT=red` 뒤 되돌려 green | - 테스트: apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts ← V2·V3·V4 — 케이스 7개 / 경계값 0·단위 변환 2·판정 순서 2·null 빈값 1·화면 동작 0, V4 원문 지정 export 존재 1, seed 1(판정 순서로 셈: `grant` 를 거쳐 `granted` 일 때만 기록)<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응. 가짜 드라이버는 배열과 단일 결과가 다른 분기라 둘로 나눴다<br>- 모킹: 없음(서명 확인은 시험 파일 안 `verifiesWith` 가 node:crypto 로 따로 본다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1 충족: `scripts/i18n/check-locale.mjs` skip 에 `adUnlock.json` 을 넣은 뒤(판정 요약 14) 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5`. V3 보강: 415·400·409 시험이 저장소·구매 기록 메서드 호출 0건까지 단언한다(`countingProxy`). 400 시험은 `ENABLED_LOCALES=ko` 를 걸어 셸·CI 환경값에 기대지 않는다 | skip: 시험 파일만 바뀐다 | revert-to-red: `handleAdRequest` 의 409 판정 앞에 `purchases.findBySubject` 호출을 임시로 넣음 → `결제 모드면 409 ad_mode_off …` red(`expected [ 'findBySubject' ] to deeply equal []`, `GATE_PARTIAL_RESULT=red`), 지운 뒤 green | - 테스트: apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts ← V3 — 기존 케이스 셋(415·400·409) 단언 보강, 새 케이스 0개<br>- 테스트 이름: `결제 모드면 409 …`·`본문이 JSON 이 아니거나 … 저장소를 부르지 않는다`·`결제 모드일 때 요청 라우트 POST …` 로 제목을 단언에 맞췄다<br>- 모킹: 저장소 둘은 메모리 구현체를 호출 이름만 세는 Proxy 로 감쌌다<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

### 확인 항목 (가)~(차) — V5

Source 는 worktree `feat/ad-open-global-TASK-0a`(base `origin/epic/ad-open-global`)에서 읽었다. 경로는 저장소 루트 기준이다.

| 항목 | 답(파일:줄) |
|---|---|
| (가) GPT 웹 보상형 SSV `custom_data` API·콜백 쿼리 칸 이름·`verifier-keys.json` 서명 꼴 | 확인 못함. 무인 권한에서 WebFetch·curl 이 거부돼 Ad Manager 도움말 9116812 와 GPT 참조를 읽지 못했다. ADR 가정(context 4절 S4a 주의 쿼리 꼴)을 따른다. 스위치를 켜기 전 운영 점검(ADR 2.11)이 다시 본다 |
| (나) 운영 응답 CSP 를 정하는 코드 자리 | 코드에 CSP 를 정하는 곳이 없다. `apps/web/next.config.ts` 에 `headers()` 가 없다(리다이렉트 `source:` 44·46행뿐). `apps/web/public/_headers:7-20` 은 Cache-Control 셋뿐이다. `apps/web/worker.ts:15-47` 은 `.open-next/worker.js` 핸들러를 `withLanding` 으로 감쌀 뿐이다. `middleware.*`·`proxy.*` 파일이 없고(Glob) `content-security-policy`·`connect-src`·`script-src` 낱말이 node_modules 밖 어디에도 없다(Grep 0건). 코드가 GPT(`securepubads.g.doubleclick.net`)·광고 도메인을 막는 곳은 없다. 운영 응답 헤더와 Cloudflare 대시보드 규칙은 코드 밖이라 보지 않았다 |
| (다) 결과·궁합 시드 도우미 `seedSubject` 와 페이지 진입점 인자 | `seedSubject` 는 Source 에 없다. 실제 도우미: `saveReading(input: BirthInput, nickname?, marker?)`·`saveMatch(a, b)`(`apps/web/lib/store.ts:16·24`), 결과·궁합·구매·그룹을 한 번에 넣는 `seedFixtures({ store, groups, now?, ownerCookie? })`(`apps/web/scripts/qa/seed-fixtures.ts:57`. 생년월일 `SEED_P1` 32행 `{ date, time, gender, lat, lon, tzOffsetMinutes, place }`, `SEED_P2` 35행), 구매 시드 `seedPurchaseForTest(product, subjectId, { confirmed, openedAt, consentCheckedAt? })`(`apps/web/test-support/epic-20261104/fixtures.ts:88`)와 `fixtureDb()`(17행). 진입점: `resultPageElement(locale, resultId)`(`apps/web/components/result-layout/result-page-element.ts:14`, RootLayout 미포함). `resultPageElement`·`matchPageElement(input: SaleScreenInput & { id })`(`apps/web/components/global-launch/__tests__/sale-screens.tsx:93·99`. `SaleScreenInput` 은 30-43행 `{ locale, country: string 또는 null, salesOpen?, overseasSales?, store? }`, RootLayout 포함 46-48행). `checkoutPageElement({ product, subjectId, locale, now?, phase? })`(`apps/web/test-support/epic-20261104/checkout.ts:30`)는 접속 나라·판매 스위치 인자가 없고 `getSaleContext` 를 시험이 `vi.spyOn`·`vi.mock` 으로 대체해 정한다(같은 파일 111-112행, sale-screens.tsx:54-60) |
| (라) `PurchaseStore` 결과별 조회와 메모리 시드, 산 결과 표지 | `findBySubject(product: PremiumProduct, subjectId: string): Promise<PurchaseRecord 또는 null>`(`apps/web/server/purchases/purchase-store.ts:141`)로 가정과 같다. `createMemoryPurchaseStore(seed: readonly PurchaseRecord[])`(`apps/web/server/purchases/memory-purchase-store.ts:49`), 시험용 레코드 `purchaseRecord(overrides)`(`apps/web/server/purchases/__tests__/support/store-fixtures.ts:24`). 산 결과 `ReportArea` 의 Key 는 `uxKey(screenOf(view.product), "report_area")`(`apps/web/components/open-step/ReportArea.tsx:56`)로 luck-deep `ux.open_to_unlock.01.report_area`, match-deep `ux.open_to_unlock.02.report_area`(`apps/web/components/open-step/ux-key.ts:33-47`) |
| (마) 안내 카드·결제 버튼 Key | 결과 화면은 `ux.epic_20261104.03.guide_card`, 궁합 화면은 `ux.epic_20261104.07.guide_card` 다(`apps/web/server/paid-sale/paid-entry.ts:13-14`. 생성은 `apps/web/components/premium/PurchaseGuideCard.tsx:31` 의 `epicUxKey(screen, "guide_card")`). 가정(궁합도 03)은 틀렸다. 결제 버튼은 `ux.open_to_unlock.04.pay_button` 이 맞다(`apps/web/test-support/__tests__/adr-0029-exports.test.ts:256`) |
| (바) `ReportSection` 의 사람이 보는 제목 칸 | `title`(`apps/web/server/open-step/report-content-source.ts:32-35` 의 `ReportSection { title: string; body: string }`. `loadReportSections` 가 `{ title, body }` 로 옮긴다 `apps/web/server/open-step/report-content.ts:59-66`). 리포트 전체 제목은 `ReportContent.title`(같은 파일 37행) |
| (사) 사이트 공통 틀 요소 | `<header>` 는 없다. 공통 틀은 `apps/web/app/[locale]/layout.tsx:94` 의 `<footer>` 하나이고 그 안에 `/legal/terms`·`/legal/privacy`·`/legal/refund` 링크(103-111행)와 사업자 표시(124행 이후)가 든다. 표지 후보는 `footer` 요소다. 주의: 푸터의 환불 정책 링크 글자(`ui.footer.refund`)가 모든 화면에 있어 「광고 모드 화면에 환불 글자 0」 검사는 `footer` 를 뺀 범위여야 한다. `result-page-element.ts` 와 `checkoutPageElement`(`checkout.ts:44-47` 은 `<main>` 만)는 레이아웃을 감싸지 않아 푸터가 없다. `sale-screens.tsx` 의 `inRootLayout` 은 감싼다 |
| (아) 결과·궁합 존재 확인과 ID 꼴 검사 | 존재 확인은 `targetExists(store, productId, targetId)`(`apps/web/lib/payment/confirm.ts:32-42`)이고 `subjectExists` 기본값은 `(product, id) => targetExists(store(), product, id)`(`store` 는 `apps/web/lib/db/index.ts:34`)로 둔다. ID 꼴을 검사하는 공용 함수는 없다. 결과 ID 는 6바이트 base64url 8자다(`apps/web/lib/db/d1.ts:69`, `apps/web/lib/db/types.ts:111`). 결제 쪽 `PAYMENT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/`(`confirm.ts:29`)가 같은 문자 집합을 넓게 받는다. `handlers.ts` 에 같은 꼴 `SUBJECT_ID_PATTERN` 을 둔다(옛 ID 길이를 좁히지 않는다). `getReportAccess().canView` 는 대상이 없으면 `false`(`report-access.ts:17-24`)라 실경로에서 403 으로 먼저 걸린다(판정 요약 1) |
| (자) 문구 사전 새 이름공간·해요체 출처 시험·이벤트 키 시험 | 사전은 `apps/web/i18n/<locale>/*.json` 파일 이름이 평탄화 키 머리가 된다(`apps/web/i18n/message-keys.ts:20-30`). 아홉 언어 타입은 네 파일이 `Messages` 를 이룰 때만 걸린다(`apps/web/i18n/messages.ts:47-54·76-86`). 새 `ko/adUnlock.json`·`en/adUnlock.json` 은 `messages.ts` 에 잇지 않으면 그 타입에 걸리지 않고 ko↔en 키 짝과 빈 값은 `apps/web/lib/__tests__/messageKeys.test.ts:27-30` 이 본다. 앞 에픽은 `i18n/` 바로 아래 `{ko, en}` 파일과 `KO_KEYED_FILES`(`apps/web/lib/copy/haeyo.ts:94-104`)를 썼다. 해요체 출처는 `listKoreanScreenSentences`(`haeyo.ts:229`)가 `collectOmikuji`(199행)처럼 상수를 `collect` 로 담는다. 이 목록을 글자·개수로 견주는 시험은 없다(`haeyo.test.ts`·`omikuji.test.ts:553-560` 은 자기 출처만 걸러 본다). `ANALYTICS_EVENT_PARAMS`(`apps/web/lib/analytics/events.ts:44-59`) 전체 키 집합을 견주는 시험은 없고 이벤트별 `toEqual` 만 있다(`apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts:95-120`, 인수 `test/acceptance/epic-20261102/ga4-privacy.test.tsx:98·224`) |
| (차) 파일 저장소 디렉터리와 D1·파일 선택 꼴 | 파일은 `DATA_DIR = <cwd>/.data`(`apps/web/lib/db/file.ts:23`)이고 선택은 `d1Binding()`(`apps/web/lib/db/index.ts:23-30`. `getCloudflareContext().env.DB` 가 없으면 null)이다. 따를 꼴은 `getDrawStore`(`apps/web/server/omikuji/draw-store.ts:67-75`. 모듈 `cached` 에 `db ? createD1DrawStore(db) : createFileDrawStore(DATA_DIR)` 를 한 번 만든다)다. 앞 에픽 파일은 `.data/omikuji-draws.json` 이었다. TASK-1 은 새 파일 이름을 정하고 `exclusive`(`file.ts:101`)가 감싸는 `store.json` 은 건드리지 않는다 |

### 심볼 상태 표 — V4 / PR 본문용

`context/TASK-0a.md` 4절 표 차례다. 「실제」 는 이 task 가 값을 채운다.

| 심볼·파일 | 상태 | 채우는 task |
|---|---|---|
| `mode.ts` 전부 | 실제 | - |
| `slot.ts` 전부 | 실제 | - |
| `token.ts` 전부 | 실제 | - |
| `store.ts` 상수·타입 | 실제 | - |
| `store.ts` `getAdUnlockStore` | 스텁(모듈 싱글턴 메모리 저장소) | TASK-1 |
| `memory-store.ts` 전부 | 실제 | - |
| `d1-store.ts`·`file-store.ts` | 스텁(throw `not implemented`) | TASK-1 |
| `ssv.ts` | 상수·타입 실제. `parseSsvQuery`·`verifySsvCallback` 은 null, `derToP1363` 은 throw, `createFetchSsvKeySource` 는 빈 목록 | TASK-1 |
| `handlers.ts` 상수·타입·`jsonNoStore`·`handleAdRequest`·`handleAdRequestStatus` | 실제 | - |
| `handlers.ts` `handleSsvCallback` | 스텁(500 `store_failed`) | TASK-1 |
| 라우트 셋 | 요청 둘은 실제. SSV 는 스텁 처리기를 감쌈 | TASK-1(SSV) |
| `page-state.ts` | 스텁(`unchanged`, 빈 view) | TASK-3 |
| `ux-key.ts`·`messages.ts`, `i18n/{ko,en}/adUnlock.json`, 해요체 출처 | 실제 | - |
| `rewarded-ad.ts` 상수·타입 | 실제 | - |
| `rewarded-ad.ts` `loadGpt`·`gptRewardedAdDriver` | 스텁(`false`, `unavailable`/`unsupported`) | TASK-2 |
| `unlock-client.ts` 상수·`FRESH_GRANT_KEY`·`rememberFreshGrant`·`takeFreshGrant` | 실제 | - |
| `unlock-client.ts` `postAdRequest`·`getAdRequestStatus`·`waitForGrant` | 스텁(`server_failed`, `server_failed`, `not_confirmed`) | TASK-2 |
| `unlock-state.ts` | `INITIAL_REWARD_UNLOCK` 실제. 리듀서는 상태를 그대로 돌려주고 `retryPlan` 은 `new_ad` | TASK-2 |
| 컴포넌트 다섯 | 스텁(`null`) | TASK-2 |
| `assemble.ts`·`ResultBody` 새 선택 칸, `events.ts` 네 이벤트 | 손대지 않음 | TASK-2 |
| 결과·궁합·결제 화면 라우트 | 손대지 않음 | TASK-3 |
| 이관 | 손대지 않음 | TASK-1 |
| `test-support/ad-unlock.ts` `createTestSsvSigner`·`fakeRewardedAdDriver`·`adModeEnv`·`GPT_SCRIPT_SELECTOR` | 실제 | - |
| `test-support/ad-unlock.ts` `seedAdUnlockForTest` | 실제(`createRequest`·`grant` 경유) | - |
| `test-support/ad-unlock.ts` `adUnlockScreenElement` | 스텁(빈 `<div />`) | TASK-3 |
| 비인수 시험 | `messages match spec`·`config defaults to pay` | TASK-1 이 `der to p1363` 을 같은 파일에 더한다 |

### 구현 메모

ADR 2.3·2.5·2.8 과 context 3절 시그니처는 `context/TASK-0a.md` 에 있다. 아래는 그 원문이 정하지 않아 내가 정한 곳이다.

**메모리 저장소 판정(`memory-store.ts`)**
- `grant` 순서: (1) 행 없음이면 `unknown_request`. (2) 행의 `grantedAt` 이 있으면 `duplicate`. (3) `createdAt < now - 60분` 이면 `expired_request`(정확히 60분은 유효이고 61분은 만료). (4) 다른 행이 같은 `transactionId` 를 쓰면 `duplicate`. (5) 그 밖은 행에 `grantedAt`·`transactionId` 를 쓰고 열기 행을 upsert 한다(`unlockedAt = now`, `expiresAt = unlockExpiresAt(now)`, 키 `token+product+subjectId`). 건수 행(`kstDateKey(now)`, `product`, `locale`)을 하나 올리고 `granted` 를 낸다. D1 의 `update … where granted_at is null and 창 안` 과 다시 읽기와 같은 결과다. 이미 확정이면 창이 지나도 `duplicate` 이고 창이 지났으면 `transactionId` 충돌에 닿기 전에 `expired_request` 다. 판정 (1)~(5) 사이에 `await` 를 두지 않는다.
- `requestStatus`: 행 없음이나 토큰 다름은 `not_found`, `grantedAt` 이 있으면 `granted`, 아니면서 `createdAt < now - 60분` 이면 `expired`, 그 밖은 `pending`.
- 경계는 모두 「미만」 이다. `findActiveUnlock` 은 `expiresAt > now`(같으면 null), `purgeRequestsCreatedBefore` 는 `createdAt < cutoff`, `purgeUnlocksExpiredBefore` 는 `expiresAt < cutoff`, `purgeCountsBefore` 는 `kstDay` 문자열이 인자보다 작은 행이다. TASK-1 SQL 도 `<` 로 맞춘다.
- 읽기는 복사본을 낸다(`Date` 복제 포함, `apps/web/server/omikuji/memory-draw-store.ts:17` 꼴). `failNext(method, error?)` 는 메서드마다 대기 오류 하나를 두고 다음 호출이 상태를 건드리기 전에 한 번 던진 뒤 비운다(`memory-draw-store.ts:72-74`).

**처리기(`handlers.ts`)**
- 기본 deps 는 필요할 때만 만든다(`deps.store ?? getAdUnlockStore()`). 415·400·409 는 저장소·구매 저장소·접근 판정을 부르기 전에 끝나야 한다(시험이 deps 를 일부만 넘긴다). 기본값은 `getMonetizationConfig()`·`systemClock`(`apps/web/server/time.ts:12`)·`getReportAccess()`(`report-access.ts:15`)·`getPurchaseStore()`(`purchase-store.ts:175`)다.
- `handleAdRequest`: content-type 은 `;` 앞을 소문자로 비교한다(`apps/web/server/omikuji/handle-draw.ts:67-68` 꼴). 400 은 JSON 파싱 실패·객체 아님·`isPremiumProduct`(`apps/web/server/purchases/purchase-rules.ts:38`) 아님·`isLocaleEnabled` 아님·`SUBJECT_ID_PATTERN` 불일치다. 409 `ad_mode_off` 뒤는 한 `try` 안이다: `access.canView` 거짓 403, `subjectExists` 거짓 404, 쿠키가 있었으면 `findActiveUnlock`, 확정 구매(`hasSettledPurchase(await purchases.findBySubject(product, subjectId))`)나 기록이 있으면 200 `already_open`(`setCookie: null`. 토큰을 새로 만들지 않는다). 아니면 `createRequest(createdAt = clock.now())` 와 24시간 지난 요청 `purgeRequestsCreatedBefore`(실패해도 `console.warn` 만 남기고 응답은 그대로, `handle-draw.ts:129-135` 꼴) 뒤 200 `created` 와 `adUnlockCookieString(token, new URL(request.url).protocol === "https:")` 를 낸다. `try` 안 throw 는 500 `store_failed`·`setCookie: null`.
- `handleAdRequestStatus`: `HEX32_PATTERN` 불일치는 400. 쿠키 토큰이 없으면 저장소를 부르지 않고 200 `not_found`. 그 밖은 `requestStatus` 결과를 200 으로 내고 throw 는 500 `store_failed`.
- `jsonNoStore` 는 `cache-control: no-store`·`content-type: application/json` 을 달고 `setCookie` 가 있으면 `set-cookie` 를 `append` 한다(`handle-draw.ts:138-142` 꼴). 상태 라우트는 `{ params }: { params: Promise<{ requestId: string }> }` 를 `await` 한다(`apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts:51-55` 꼴). `handleSsvCallback` 스텁은 `{ body: { status: "error", code: "store_failed" }, status: 500 }` 를 낸다.

**문구·Key**
- `AdUnlockMessages` 칸과 brief 표 자리: `rewardNotice` 보상 고지, `watchButton` 광고 버튼, `browserNote` 4.2 표 브라우저 한 줄, `checking` 시청 확인 중, `failNotConfirmed`·`failNotFinished`·`failOffline` 실패 세 갈래, `unavailable` 광고 없음, `retry` 다시 시도 버튼, `unlockedNote` 열린 안내(날짜 자리를 `{date}` 로 바꾼 틀), `viewDetail` 4.1 표 상세 보기 버튼이다. ko·en 모두 `brief.md` 4.1(150-176행)·4.2(247-275행)와 글자까지 같다. `getAdUnlockMessages` 는 `locale === "en"` 이면 EN 을 그 밖은 KO 를 같은 객체로 낸다(`apps/web/components/global-launch/sale-messages.ts:19-21` 꼴). `AppLocale` 은 `apps/web/i18n/config.ts:41` 이며 narrate `Locale`(아홉 언어)과 다르다.
- `unlockedNoteText` 는 `messages.unlockedNote.replace("{date}", formatUnlockUntil(expiresAt, locale))` 다. `formatUnlockUntil` 은 `Intl.DateTimeFormat(locale === "en" ? "en-US" : "ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric" })` 로 낸다. `2026-12-31T03:00:00.000Z` 는 12월 31일이고 경계 시험으로 `2026-12-31T15:00:00.000Z`(KST 1월 1일)도 단언한다.
- `uxKeyAd(screen, element)` 는 `` `ux.ad_open_global.${screen}.${element}` `` 한 줄이고 조합을 검사해 던지지 않는다. 열아홉 Key 목록은 `brief.md` 4.1·4.2 UXKEY 표를 시험에 글자로 옮긴다.
- `haeyo.ts` 는 `import { AD_UNLOCK_MESSAGES_KO } from "../../components/ad-unlock/messages";` 를 더하고 `listKoreanScreenSentences` 본문에서 `collect(out, "apps/web/components/ad-unlock/messages.ts", "AD_UNLOCK_MESSAGES_KO", "", AD_UNLOCK_MESSAGES_KO)` 를 부른다. 같은 문장을 json 출처로도 담으면 중복이라 `KO_DIRECTORY_FILES` 에는 더하지 않는다.

**클라이언트 스텁과 시험 대역**
- `takeFreshGrant` 는 읽고 곧바로 지운 뒤 `product`·`subjectId` 가 둘 다 맞을 때만 `true` 다(`apps/web/components/omikuji/draw-client.ts:77-96` 꼴). 시험은 `Storage` 대역을 넘긴다(node 환경이라 `window` 가 없다). `RewardUnlockPanel`·`AdGrantTracker` 파일 첫 줄에 `"use client"` 를 둔다. 컴포넌트 스텁은 `void props; return null;` 꼴이라 lint 경고가 늘지 않는다(기준선 2건).
- `createTestSsvSigner`: WebCrypto ECDSA P-256 키 쌍을 만들고 `exportKey("spki")` 를 base64 로 `keySource.keys()` 가 한 개를 내게 한다. 서명 대상은 context 4절 S4a 주의 꼴이고 `ad_unit` 기본값은 `/1234567/crossfate_test_rewarded`, `timestamp` 기본값은 고정 상수다(`Date.now()` 를 쓰지 않는다). 서명은 판정 요약 13 대로 `node:crypto` `sign`(`dsaEncoding: "der"`)이 DER 로 바로 내고 그 값을 웹 안전 base64(패딩 없음)로 싣고 `&signature=…&key_id=…` 를 끝에 붙인다. `badSignatureQuery` 는 서명 마지막 바이트를 뒤집은 같은 꼴이다.
- `fakeRewardedAdDriver` 는 `show` 마다 `calls` 에 쌓고 배열이면 차례로 쓰다 마지막 값을 반복한다. `adModeEnv('ad')` 는 `MONETIZATION_MODE_ENV`·`AD_REWARDED_UNIT_PATH_ENV` 상수 키로 `{ ad, '/1234567/crossfate_test_rewarded' }` 를 만들고 `pay` 는 `MONETIZATION_MODE` 만, `unset` 은 `{}` 다.
- `seedAdUnlockForTest` 는 `newAdRequestId()` 로 `createRequest({ createdAt: unlockedAt, locale: "ko" })` 를 부른 뒤 `grant({ transactionId: "seed-" + requestId, grantId: crypto.randomUUID(), now: unlockedAt })` 를 부르고 `granted` 가 아니면 던진다. `adUnlockScreenElement` 스텁은 `createElement("div")` 를 돌려준다(`.ts` 파일이라 JSX 문법을 쓰지 않는다).

**함정 요약**
- 순환 import 는 모듈 최상위에서 상수를 읽지 않으면 안전하다. `messages.ts` 에 React·Next·`server-only` 를 import 하지 않는다. `page-state.ts` 를 시험이 import 하므로 시험 파일 머리에서 `server-only` 를 대체한다.
- 라우트 시험은 환경값이 없을 때(결제 모드)만 기본 deps 로 부른다. 광고 모드에서 기본 deps 로 부르면 실제 `getPurchaseStore()`(`.data` 파일)에 닿는다.
- 신규 ko 문구에 합쇼체를 쓰지 않는다. 광고 문구에 「결제」·「환불」·「청약철회」·가격 글자를 넣지 않는다(`brief.md` 4.2 끝 불릿).
