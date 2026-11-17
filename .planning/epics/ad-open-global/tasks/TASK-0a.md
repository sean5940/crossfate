<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: ad-open-global
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0037, UXDR-0030]
input-docs:
  - .planning/epics/ad-open-global/brief.md
  - .planning/epics/ad-open-global/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0037 6절 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 모드·갈래 판정·토큰·문구·Key·메모리 저장소·요청 처리기 둘·시험 대역은 실제로 채우며, ADR-0037 N절 확인 항목을 Source 에서 확인해 적는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 이 저장소는 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)가 QA 소유라 인수 테스트는 이 task 가 아니라 TASK-0d(QA)가 쓴다(INDEX N절). 이 task 는 스텁과 공용 값만 둔다.

- 연결되는 brief 능력 (Capability): REQ-ad-open-global-001~007 의 인터페이스(ADR-0037 6절), 모드 스위치(2.1), 갈래 판정 순수 함수(2.2), 토큰(2.3), 요청 API 두 처리기(2.5), 문구·Key(2.8, UX-ad-open-global-01·02 3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 결과·궁합·결제 화면은 바꾸지 않고, 광고 열기 요청 API 는 결제 모드(환경값 없음)에서 409 `ad_mode_off` 다. TASK-0d 와 세 구현 task 는 6절 심볼을 import 해 컴파일할 수 있고, 시험 머리 단언이 견줄 공용 값과 widget TC 의 가짜 서버가 부르는 처리기 둘·메모리 저장소가 실제 값으로 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 심볼별 상태(실제 값·스텁)와 채울 task 는 `context/TASK-0a.md` 4절 표가 정본이다. 시그니처 원문은 같은 파일 3절이다.
  - 실제로 채운다(`plan-qa-07`: 여러 task 의 TC 가 함께 쓰는 값):
    - `apps/web/server/ad-unlock/mode.ts`·`slot.ts`·`token.ts` 전부, `store.ts` 의 상수·타입, `memory-store.ts` 전부(ADR 2.3 판정과 같은 결과, `failNext`).
    - `apps/web/server/ad-unlock/handlers.ts` 의 상수·타입·`jsonNoStore`·`handleAdRequest`·`handleAdRequestStatus`(2.5 순서). 두 요청 라우트 `apps/web/app/api/ad-unlock/requests/route.ts`·`requests/[requestId]/route.ts`.
    - `apps/web/components/ad-unlock/ux-key.ts`·`messages.ts` 전부. 문구 값은 `brief.md` 4.1·4.2 「보이는 문구 절 원문」 표와 글자까지 같다. 메시지 사전 `apps/web/i18n/ko/`·`apps/web/i18n/en/` 의 `adUnlock.*` 키, `apps/web/lib/copy/haeyo.ts` 의 `listKoreanScreenSentences` 출처에 `AD_UNLOCK_MESSAGES_KO`.
    - `rewarded-ad.ts`·`unlock-client.ts` 의 상수·타입·`FRESH_GRANT_KEY`·`rememberFreshGrant`·`takeFreshGrant`, `unlock-state.ts` 의 `INITIAL_REWARD_UNLOCK`.
    - 시험 대역 `apps/web/test-support/ad-unlock.ts` 의 `createTestSsvSigner`(쿼리 꼴은 `context/TASK-0a.md` 4절 S4a 주)·`fakeRewardedAdDriver`·`adModeEnv`·`GPT_SCRIPT_SELECTOR`·`seedAdUnlockForTest`.
  - 스텁(타입 기본값, 컴포넌트는 `null`): `d1-store.ts`·`file-store.ts`(throw), `getAdUnlockStore`(메모리 저장소를 낸다), `ssv.ts` 함수, `handleSsvCallback`(500 `store_failed`)과 SSV 라우트, `page-state.ts`, `loadGpt`·`gptRewardedAdDriver`(`unsupported`), `postAdRequest`·`getAdRequestStatus`·`waitForGrant`, `rewardUnlockReducer`·`retryPlan`, 컴포넌트 다섯, `adUnlockScreenElement`(빈 `<div />`).
  - 비인수 필수 게이트 시험 `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts`: `ad unlock messages match spec`·`monetization config defaults to pay` 두 `it`. `ad unlock der to p1363` 은 TASK-1 이 같은 파일에 더한다. CIC-0001 둘째 명령에서 돈다.
  - 해요체 출처 목록이나 문구를 글자로 견주는 비인수 시험(`apps/web/**/__tests__/`)이 있으면 같은 PR 에서 `adUnlock.*` 항목만 더한다(ADR 2.10). 인수 시험 쪽은 TASK-0d 가 맞춘다.
- 명시적 제외 (non-goals): 인수 테스트·env 시험(TASK-0d, QA 소유 경로). 이관·D1/파일 저장소·SSV 서명 확인·SSV 처리기(TASK-1). GPT 드라이버·브라우저 흐름·컴포넌트·`assemble.ts`·`ResultBody`·`events.ts`(TASK-2). 결과·궁합·결제 화면 라우트와 `checkout-page.tsx`·`page-state.ts`·`adUnlockScreenElement`(TASK-3). `ultra.config.json`·CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과·궁합·결제 화면 렌더(이 task 는 고치지 않는다, TC-ad-open-global-001 이 본다), 기존 `Store`·`PurchaseStore`·`ReactionStore`·`DrawStore` 인터페이스, `ANALYTICS_EVENT_PARAMS`(이 task 는 고치지 않는다), 기존 해요체 검사 대상 문장, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0037 6절과 N절 「Source 를 읽지 못해 가정으로 둔 것」, 테스트 계획 N절 엔지니어 확인 요청. S4a 가 이미 본 값과 남은 확인 항목은 `context/TASK-0a.md` 5절이다. 확인한 값은 `impl/TASK-0a.md` 와 PR 본문에 적는다(이 task 는 Product ADR 을 쓰지 못한다). TASK-0d 와 구현 task 가 이 기록을 읽는다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/ad-open-global -- test/acceptance integration_test/acceptance` 출력이 비어 있다).
- [ ] V2 [unit]: `corepack pnpm test apps/web/server/ad-unlock` 에서 `ad unlock messages match spec`·`monetization config defaults to pay` 가 통과하고 건너뜀이 0 이다. 같은 파일에 공용 값 단언을 함께 둔다: `AD_UNLOCK_MESSAGES_KO`·`AD_UNLOCK_MESSAGES_EN` 의 열한 칸이 `brief.md` 4.1·4.2 문구 표와 같고, `unlockedNoteText(AD_UNLOCK_MESSAGES_KO, new Date('2026-12-31T03:00:00.000Z'), 'ko')` 가 `이 브라우저에서 광고로 연 상세 풀이예요. 2026년 12월 31일까지 광고 없이 볼 수 있어요.`, en 이 `… until December 31, 2026.` 이며, `monetizationConfig(adModeEnv('ad'))` 가 `{ mode: 'ad', unitPath: '/1234567/crossfate_test_rewarded' }` 이고 `adModeEnv('unset')`·`adModeEnv('pay')`·단위 경로 없는 `{ MONETIZATION_MODE: 'ad' }` 가 모두 `pay` 다.
- [ ] V3 [unit]: 같은 파일에서 `resolveMonetizationSlot` 의 네 갈래(확정 구매 → `unchanged`, 환불된 구매·광고 모드 → `ad_offer`, 유효한 기록·결제 모드 → `ad_unlocked`, 만료 기록·결제 모드 → `unchanged`)와 `createMemoryAdUnlockStore` 의 `grant`(처음 `granted`, 같은 요청 둘째 `duplicate`, 같은 `transactionId` 다른 요청 `duplicate`, 61분 뒤 `expired_request`, 없는 요청 `unknown_request`, `granted` 때만 열기 행·건수 행이 늘어난다)를 단언한다. `handleAdRequest` 가 결제 모드에서 409 `ad_mode_off`·`setCookie: null`, 광고 모드에서 200 `created`·`HEX32_PATTERN` 에 맞는 `requestId`·`ad_unlock_token=` 으로 시작하는 `setCookie` 를 내고, `createTestSsvSigner().signedQuery(...)` 의 끝 두 칸이 `signature`·`key_id` 인지도 본다.
- [ ] V4: ADR-0037 6절 새 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 `context/TASK-0a.md` 4절 표 차례로 한 줄씩 적는다.
- [ ] V5: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 (가)~(차) 각각의 답이 한 줄씩 있다. 무인 권한으로 볼 수 없는 항목((가)의 Google 문서 등)은 「확인 못함」 과 막힌 명령·까닭을 적은 줄이면 충족이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- lite 규칙(TASK-0a 가 인수 테스트를 함께 쓴다)과 이 저장소의 소유 규칙이 어긋나 인수 테스트는 TASK-0d 가 쓴다(INDEX N절 「lite 에서 바꾼 것」). 이 task 의 `authors` 는 비었다.
- 요청 처리기 둘을 이 task 가 채우는 까닭: TASK-2 의 widget TC(004·007·009)가 쓰는 가짜 서버가 `handleAdRequest`·`handleAdRequestStatus` 를 메모리 저장소로 부르고, TASK-1·TASK-3 의 integration TC 도 같은 처리기로 요청을 만든다. 한 구현 task 에 두면 다른 두 task 가 그 task 에 매여 TASK-0m 뒤 사슬이 셋이 된다. 처리기와 메모리 저장소만으로 green 이 되는 인수 TC 는 없다(서명 확인·화면·D1 이 있어야 한다).
- V5 를 「확인 못함」 으로도 닫게 한 까닭: omikuji-draw TASK-0a 는 운영 응답 헤더 실측을 V 로 걸어 무인 권한(`curl` 거부)에서 `runtime_unavailable` 로 멈췄다. 이 task 의 Google 문서·운영 응답 확인은 스위치를 켜기 전 운영 점검(ADR 2.11)이 다시 본다.
- 남은 위험: `createTestSsvSigner` 의 쿼리 꼴이 실제 Google SSV 꼴과 다르면 TASK-1 이 대역과 함께 맞춘다(같은 엔지니어 소유 파일이다).
