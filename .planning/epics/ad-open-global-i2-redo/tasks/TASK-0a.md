<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: done
epic-key: ad-open-global-i2-redo
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0062, UXDR-0057]
input-docs:
  - .planning/epics/ad-open-global-i2-redo/brief.md
  - .planning/epics/ad-open-global-i2-redo/context/TASK-0a.md
related:
  - .planning/epics/ad-mode-global-redo/tasks/INDEX.md
supersedes: null
superseded-by: null
evidence: verify-ad-open-global-i2-redo-TASK-0a-28c27edab2b6
---

# TASK-0a: ADR-0062 6절 인터페이스 스텁과 시험 도구 대역

## 1. 목적

ADR-0062 6절의 새 심볼과 바뀐 칸을 지금 Source 자리에 스텁으로 들인다. 시험 도구(`apps/web/test-support/`)의 대역은 실제로 동작하게 만든다. 그러면 TASK-0d 의 인수 시험이 컴파일되고 assertion 으로만 실패한다(red-first). 동작은 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): ADR-0062 6절 공개 API 시그니처와 시험 영향, 테스트 계획 N절 엔지니어 확인 요청 1~8.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 화면은 그대로다. QA 가 새 심볼로 인수 시험을 쓸 수 있고 구현 task 가 채울 자리가 정해진다.

## 2. 범위

6절 경로가 지금 Source 와 다르면 `context/TASK-0a.md` 3절 표의 오른쪽 자리를 쓴다(ADR-0062 N절). 이름(심볼·칸)은 6절 그대로다.

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/ad-unlock/mode.ts`: `MonetizationModeValue`·`MonetizationEnv` 타입, `AD_OPS_CHECK_COOKIE`, `isValidSsvAdUnit`(꼴 `/^[A-Za-z0-9_./-]{1,200}$/`, 실제 동작), `networkCodeFromUnitPath`(첫 조각, 실제 동작), `monetizationConfig(env, opsCheckCookie?)` 의 둘째 인자 자리. 판정 규칙과 `MonetizationConfig` 꼴은 바꾸지 않는다(TASK-1 몫).
  - 새 `apps/web/lib/ad-unlock/privacy.ts`: 6절 타입·`REGULATED_COUNTRIES`(EU 27·IS·LI·NO·GB·CH 실제 목록). 함수는 스텁이다: `resolveAdRegion` → `'other'`, `adGeoFromRequest` → `{ country: null, subdivision: null }`, `gpcFromHeaders` → `false`, `childTreatmentFor` → `false`, `ageOnKstDay` → `0`, `adPrivacySettings` → `{ nonPersonalizedAds: true, restrictDataProcessing: false }`(지금 드라이버 동작과 같은 값).
  - 새 `apps/web/lib/ad-unlock/consent-message.ts`('use client'): `CONSENT_MESSAGE_SCRIPT_SELECTOR`(예: `script[data-consent-message]`)·`TCF_DECISION_TIMEOUT_MS = 5000`·`ConsentMessageDecision`·`TcfData` 타입은 실제 값. `loadConsentMessage` → `{ status: 'unavailable' }`, `personalizedFromTcData` → `false`, `reopenConsentMessage` → 아무것도 안 함, `resetConsentMessageForTest` 는 모듈 상태를 실제로 지운다.
  - 새 `apps/web/lib/analytics/consent-reopen.ts`('use client'): `reopenConsentChoices` → 지금 `openConsentBanner()` 를 부른다, `useAdRegion` → `'other'`.
  - `apps/web/components/analytics/ConsentBanner.tsx`·`ConsentProvider.tsx`: 선택 속성 `showAdRow?`(기본 false)와 `initialAdConsent?`·`adRegion?`·`adReady?` 자리만 더한다. 그리는 것은 그대로다.
  - `apps/web/components/ad-unlock/rewarded-ad.ts`: `prepare` 입력에 `privacy?: GptPrivacySettings` 자리. 아직 쓰지 않는다.
  - `apps/web/components/ad-unlock/RewardUnlockPanel.tsx`: `adPrivacy`·`networkCode` 칸. 패널을 만드는 서버 컴포넌트와 `adUnlockScreenElement` 가 기본값(`{ region: 'other', gpc: false, childTreatment: false }`, `networkCodeFromUnitPath` 값)을 채운다. 패널 동작은 그대로다.
  - `apps/web/server/ad-unlock/store.ts` 와 구현 셋(`memory-store.ts`·`d1-store.ts`·`file-store.ts`): `AD_UNIT_MISMATCH_COUNT_COLUMNS`(실제 값), `countAdUnitMismatch` → 아무것도 안 함, `readAdUnitMismatchCount` → 0.
  - 새 `apps/web/components/legal/PrivacyAdSection.tsx`: 빈 `section` 하나를 돌려주는 스텁(Key 없음). 처리방침 페이지에는 아직 끼우지 않는다.
  - `apps/web/i18n/legal/editions.ts`: `PRIVACY_AD_EDITION_DATE`(`YYYY-MM-DD` 꼴의 자리값. 이 PR 날짜로 둔다).
  - `apps/web/test-support/ad-unlock.ts`(대역은 실제 동작):
    - `TEST_SSV_AD_UNIT` = `createTestSsvSigner` 의 `signedQuery` 기본 `adUnit` 값(지금 `TEST_UNIT_PATH`).
    - `adModeEnv` 문맥 여섯(`'pay'`·`'ad'`·`'unset'`·`'ad-no-unit'`·`'ad-no-ssv'`·`'ad-check'`). `'ad'` 는 `AD_SSV_AD_UNIT = TEST_SSV_AD_UNIT` 를 함께 넣는다. `'ad-check'` 는 `MONETIZATION_MODE: 'ad_check'` 와 두 광고 값, 32자 이상 시험 키를 넣는다.
    - `AdUnlockScreenInput` 에 `region?`·`gpc?`·`nowMs?`·`opsCheckCookie?` 와 `mode` 의 새 문맥 값. 받아 두기만 하고 패널 연결은 TASK-2 몫이다.
    - `fakeRewardedAdDriver().privacy`: `prepare` 마다 원소 하나를 남긴다. 입력에 `privacy` 가 없으면 지금 드라이버 값 `{ nonPersonalizedAds: true, restrictDataProcessing: false }` 를 남긴다. `calls`·`shows` 꼴은 그대로다.
    - `badSignatureQuery` 에 선택 칸 `adUnit`.
    - `installFakeTcfApi({ personalized } | { silent: true })`: `window.__tcfapi` 를 심는다. `personalized` 는 `addEventListener` 콜백에 `eventStatus: 'tcloaded'`, `gdprApplies: true`, 목적 1·3·4 와 공급사 755 동의 여부를 그 값으로 보낸다. `silent` 는 응답을 보내지 않는다. 정리 함수를 돌려준다.
    - `seedAdUnitMismatchForTest(kstDay, count)`: 시험 저장소에 그날 건수를 넣는다.
  - 새 `apps/web/test-support/consent.ts`: `consentRootElement({ env, geo, adConsent, analyticsConsent, locale })`(테스트 계획 1절 「배너 렌더」 꼴, `context/TASK-0a.md` 6절 답 1).
  - 이 task 가 바꾼 타입 때문에 깨지는 엔지니어 소유 단위 시험(`apps/web/**/__tests__/`)의 준비 줄.
- 명시적 제외 (non-goals): 판정·동의·대조·화면 동작(TASK-1·TASK-2), 인수 시험(`test/acceptance/`·`integration_test/acceptance/`, QA 소유라 TASK-0d), D1 마이그레이션 파일(TASK-1), 문구 칸 값 채우기(TASK-1·TASK-2), `ultra.config.json`·CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결제 모드 화면 전부, 앞 에픽 광고 흐름(`fakeRewardedAdDriver` 의 `calls`·`shows` 꼴, `SsvResponse` 꼴), `data-sdlc-consent="accept"`, `ux.epic_20261102.05.*` Key.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: 없음. 기본 갈래(구현 문서 「판정 요약」 에 적는다):
  - 6절이 필수로 적은 칸(`ConsentBanner.showAdRow`, `prepare` 의 `privacy`, 패널 `adPrivacy`·`networkCode`)을 필수로 두면 QA 소유 시험 파일의 타입 검사가 깨지는 경우가 있다. `git grep` 으로 그 심볼을 직접 부르는 `test/acceptance/`·`integration_test/acceptance/` 파일이 있으면 그 칸은 선택(기본값 있음)으로 두고 판정 요약에 적는다. 동작은 6절과 같다(ADR-0062 6절 시험 영향, 테스트 계획 5절 배너 항목).
  - 지금 `ConsentProvider` 가 배너를 안에서 그리므로 `ConsentBanner` 의 다른 기존 props(`messages`·`privacyHref`·`onChoose`)는 그대로 두고 `showAdRow` 만 더한다(ADR-0062 N절 「다르면 지금 자리를 그 값으로 읽는다」).

## 4. 검증 기준

- [ ] V1: `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 가 green 이다. 게이트의 시험 명령은 ADR-0062 7절 CIC-0001 의 `corepack pnpm test --exclude '**/acceptance/**'` 꼴이라 인수 시험을 CI 필수 체크와 게이트에서 뺀다(plan-infra-07). 이 task 뒤 인수 시험이 red 여도 게이트는 막히지 않는다.
- [ ] V2: 6절 새 심볼이 모두 export 된다. `git grep -nE "export (const|function|type) (AD_OPS_CHECK_COOKIE|isValidSsvAdUnit|networkCodeFromUnitPath|MonetizationEnv|MonetizationModeValue)\b" -- apps/web/server/ad-unlock/mode.ts` 가 5줄, `git grep -nE "export (const|function|type) (REGULATED_COUNTRIES|resolveAdRegion|adGeoFromRequest|gpcFromHeaders|childTreatmentFor|ageOnKstDay|AdRegion|AdPrivacyContext|GptPrivacySettings|adPrivacySettings)\b" -- apps/web/lib/ad-unlock/privacy.ts` 가 10줄, `git grep -nE "export (const|function|type) (CONSENT_MESSAGE_SCRIPT_SELECTOR|TCF_DECISION_TIMEOUT_MS|ConsentMessageDecision|loadConsentMessage|personalizedFromTcData|reopenConsentMessage|resetConsentMessageForTest)\b" -- apps/web/lib/ad-unlock/consent-message.ts` 가 7줄, `git grep -nE "export (const|function) (TEST_SSV_AD_UNIT|installFakeTcfApi|seedAdUnitMismatchForTest)\b" -- apps/web/test-support/ad-unlock.ts` 가 3줄, `git grep -nE "export const AD_UNIT_MISMATCH_COUNT_COLUMNS" -- apps/web/server/ad-unlock/store.ts` 가 1줄이다.
- [ ] V3: 대역이 실제로 동작한다. 이 task 가 더하는 엔지니어 소유 단위 시험 `apps/web/test-support/__tests__/ad-unlock-doubles.test.ts` 가 다음을 본다: `TEST_SSV_AD_UNIT` 이 `signedQuery({ customData, transactionId })` 의 `ad_unit` 값과 같다. `adModeEnv('ad').AD_SSV_AD_UNIT === TEST_SSV_AD_UNIT` 이고 `'ad-no-unit'`·`'ad-no-ssv'` 는 각 값이 비었다. `fakeRewardedAdDriver()` 로 `prepare` 를 두 번 부르면 `privacy.length === calls.length === 2` 다. `installFakeTcfApi({ silent: true })` 는 콜백을 부르지 않고 `{ personalized: true }` 는 `tcloaded` 를 한 번 보낸다. `isValidSsvAdUnit`·`networkCodeFromUnitPath` 가 꼴대로 답한다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --only apps/web/test-support/__tests__/ad-unlock-doubles.test.ts` 가 green 이다.
- [ ] V4: 앞 에픽 인수 시험이 그대로다. `corepack pnpm test test/acceptance/ad-open-global test/acceptance/ad-mode-global-redo integration_test/acceptance/ad-open-global integration_test/acceptance/ad-mode-global-redo` 의 실패 수가 `epic/ad-open-global-i2-redo` 머리에서 같은 명령의 실패 수보다 늘지 않는다(이 task 는 동작을 바꾸지 않는다).
- [ ] V5: 범위. `git diff --name-only epic/ad-open-global-i2-redo...HEAD` 의 파일이 모두 `apps/web/` 아래이고 `test/acceptance/`·`integration_test/acceptance/`·`apps/web/migrations/`·`.github/` 아래 파일이 0개다.
- [ ] V6: 구현 문서 `impl/TASK-0a.md` 「판정 요약」 에 테스트 계획 N절 확인 요청 1~8 의 답이 한 줄씩 있고(`context/TASK-0a.md` 6절), 답 2 의 문구 칸 이름과 답 4 의 기록 시드 이름, 답 7 의 생년월일 출처가 실제 Source 이름이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 남은 위험: 테스트 계획 N절 확인 요청 답이 TASK-0d 의 시험 꼴을 정한다. 답이 틀리면 TASK-0d 가 `spec_gap` 이 아니라 판정 요약의 이름을 따라 쓰고 틀린 곳을 적는다.
