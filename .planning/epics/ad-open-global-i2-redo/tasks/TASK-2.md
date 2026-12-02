<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: todo
epic-key: ad-open-global-i2-redo
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-ad-open-global-i2-redo-001, REQ-ad-open-global-i2-redo-002, REQ-ad-open-global-i2-redo-003, UX-ad-open-global-i2-redo-01]
tested-by: [TC-ad-open-global-i2-redo-001, TC-ad-open-global-i2-redo-002, TC-ad-open-global-i2-redo-003, TC-ad-open-global-i2-redo-004, TC-ad-open-global-i2-redo-008]
decided-by: [ADR-0062, UXDR-0057]
input-docs:
  - .planning/epics/ad-open-global-i2-redo/brief.md
  - .planning/epics/ad-open-global-i2-redo/context/TASK-2.md
  - .planning/epics/ad-open-global-i2-redo/context/TASK-0a.md
  - .planning/epics/ad-open-global-i2-redo/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 동의 배너 광고 줄·광고 동의 규칙·지역·GPC·아동 판정·Google 동의 메시지·GPT 개인정보 설정

## 1. 목적

규제 지역 밖에서는 배너 광고 줄로 광고 동의를 받고 동의한 브라우저만 광고를 준비한다. 규제 지역은 Google 인증 동의 메시지로 맞춤 여부를 정한다. 광고 요청 전에 지역·GPC·아동 여부로 GPT 개인정보 설정을 건다(ADR-0062 2.2~2.6, UXDR-0057).

- 연결되는 brief 능력 (Capability): REQ-001·002·003, UX-01, AC-001·002·003 과 AC-006 의 배너·패널 쪽.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 방문자는 분석과 광고 쿠키를 따로 고른다. 고르지 않거나 거절하면 광고가 불리지 않는다. 유럽권 방문자는 Google 메시지로 동의를 고른다. 캘리포니아·퀘벡·GPC·만 14세 미만 결과의 광고는 맞춤형이 꺼진 채 요청된다.

## 2. 범위

자리는 `context/TASK-0a.md` 3절 표다.

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/ad-unlock/privacy.ts` 본구현: `resolveAdRegion`, `adGeoFromRequest`(`cf.regionCode` 다음 `cf-region-code` 헤더, 나라는 지금 `apps/web/lib/geo/` 판정), `gpcFromHeaders`(`Sec-GPC: 1`), `ageOnKstDay`·`childTreatmentFor`(KST 날짜), `adPrivacySettings`(2.6 규칙).
  - `apps/web/lib/ad-unlock/consent-message.ts` 본구현: 스크립트 한 번 넣기(모듈 단일 약속값), TCF `addEventListener` 읽기, `personalizedFromTcData`(목적 1·3·4 와 공급사 755), 5초 시간 초과는 비맞춤형, `onerror` 는 `unavailable`, `reopenConsentMessage`.
  - `apps/web/lib/analytics/consent-reopen.ts` 본구현: `reopenConsentChoices`(규제 지역 밖 `openConsentBanner()`, 규제 지역은 메시지 다시 열기), `useAdRegion`(`ConsentProvider` 문맥). 바닥 「쿠키 설정」 과 형제 에픽 대체 안내 「동의 바꾸기」 를 이 함수로 바꾼다.
  - `apps/web/components/analytics/ConsentBanner.tsx`·`ConsentProvider.tsx`·`messages.ts`: 광고 줄(UX-01 1·3·4절, `context/TASK-0a.md` 4·5절 Key·문구), `aria-pressed`, `data-sdlc-ad-consent`, 두 줄을 다 고르면 닫힘, `setAdConsent` 의 `persisted: false` 는 고르지 않음, 문구 칸 ko·en.
  - 루트 레이아웃 `apps/web/app/[locale]/layout.tsx`: 두 동의 쿠키를 함께 읽고 `monetizationConfig` 판정·지역·GPC 를 정해 `ConsentProvider` 에 넘긴다. 이 계산을 서버 함수 하나로 두고 `apps/web/test-support/consent.ts` 의 `consentRootElement` 가 그 함수를 부르게 바꾼다(이름과 인자는 그대로).
  - 광고 패널 `apps/web/components/ad-unlock/RewardUnlockPanel.tsx` 와 패널을 만드는 서버 컴포넌트: 규제 지역 밖 `granted` 만 준비, `denied`·`null` 은 `no_consent`, `subscribeAdConsent` 로 같은 페이지에서 준비, 규제 지역은 `loadConsentMessage` 뒤 준비, 서버가 정한 `adPrivacy`(지역·GPC·아동)와 브라우저 GPC 를 OR 해 `adPrivacySettings` 를 계산하고 `prepare` 에 넘긴다. 생년월일은 패널로 넘기지 않는다.
  - `apps/web/components/ad-unlock/rewarded-ad.ts`: `prepare` 가 받은 `privacy` 로 `googletag.pubads().setPrivacySettings(privacy)` 를 슬롯 정의·`display` 보다 먼저 부른다. 「늘 `nonPersonalizedAds: true`」 를 지운다.
  - `apps/web/test-support/ad-unlock.ts`: `adUnlockScreenElement` 가 `region`·`gpc`·`nowMs` 를 받아 서버 컴포넌트와 같은 판정(지역·아동)을 거쳐 패널에 넘긴다. 비우면 기본값(`other`, GPC 거짓, 아동 거짓).
  - 이 task 가 바꾼 동작 때문에 깨지는 엔지니어 소유 단위 시험(`apps/web/**/__tests__/`)과 새 순수 함수 단위 시험.
- 명시적 제외 (non-goals): 모드 판정·SSV 대조·처리방침 광고 절·결과 화면 문구(TASK-1). 인수 시험 파일(QA 소유). Google 메시지 게시와 실제 계정(운영자, `ops-check.md`). 미국 주 메시지(ADR-0062 2.11 3번).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 분석 동의 쿠키와 `data-sdlc-consent="accept"`, `ux.epic_20261102.05.*` Key, 결제 모드·켜기 준비가 빈 광고 모드의 배너(분석 줄 하나), GA4 는 분석 동의에만 따름, 형제 에픽 대체 안내의 까닭별 문구와 `reward_ad_unavailable` 페이지 보기마다 한 번, `fakeRewardedAdDriver` 의 `calls`·`shows` 꼴.

## 3. 의존성

- 선행 task: TASK-1(바뀐 `MonetizationConfig` 꼴과 `ad-no-ssv` 판정을 import 해 배너·패널이 광고 설정 여부를 정한다. TC-008 이 그 판정에 기댄다).
- 외부 자원·결정: 없음. 기본 갈래(구현 문서 「판정 요약」 에 적는다):
  - OpenNext 경유 내부 요청에서는 `cf` 가 Worker 자리 값이라(`apps/web/lib/geo/access-country-relay.ts`) `cf.regionCode` 를 믿을 수 없다. 지금 나라 판정처럼 relay 머리로 주를 옮길 수 있으면 그 머리를 쓰고, 없으면 `cf-region-code` 헤더, 그것도 없으면 주를 모름으로 둔다. US·CA 의 주 모름은 `rdp` 다(ADR-0062 2.3, 3절 Risks 셋째 행).
  - 형제 에픽 대체 안내의 「동의 바꾸기」 가 이미 `openConsentBanner()` 를 직접 부르면 `reopenConsentChoices` 로 바꾼다. 규제 지역 밖에서는 같은 동작이라 그 에픽 단언은 그대로다(테스트 계획 5절 배너 항목).
  - TASK-0a 가 `showAdRow`·`privacy`·패널 칸을 선택으로 뒀으면 그대로 둔다. QA 소유 시험을 깨면서 필수로 바꾸지 않는다(ADR-0062 6절 시험 영향).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/ad-open-global-i2-redo` 가 green 이다(TC-001·002·003·004·008).
- [ ] V2: 앞 에픽과 이 에픽 인수 시험 전체 `corepack pnpm test test/acceptance integration_test/acceptance` 가 green 이다(TASK-1 의 TC-005·006·007·009 와 앞 에픽 시험, TC-ad-mode-global-redo-008 포함).
- [ ] V3: 엔지니어 단위 시험 `apps/web/lib/ad-unlock/__tests__/privacy.test.ts` 가 `REGULATED_COUNTRIES` 30개(EU 27·IS·LI·NO)와 GB·CH 를 `regulated` 로, US-CA·CA-QC·US 주 모름·CA 주 모름을 `rdp` 로, 나라 모름을 `other` 로 보고 `adPrivacySettings` 의 여덟 조합(지역 셋 × 아동 × GPC 대표값)을 본다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --only apps/web/lib/ad-unlock/__tests__/privacy.test.ts` 가 green 이다.
- [ ] V4: `apps/web/components/ad-unlock/rewarded-ad.ts` 에서 `setPrivacySettings` 호출이 슬롯 정의(`defineOutOfPageSlot`)보다 앞 줄에 있고 `git grep -n "nonPersonalizedAds: true" -- apps/web/components/ad-unlock/rewarded-ad.ts` 가 0줄이다.
- [ ] V5: `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 가 green 이다(설치·단위 시험·typecheck·lint·`corepack pnpm build`).
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 위반 가운데 이 task 가 바꾼 파일(`git diff --name-only epic/ad-open-global-i2-redo...HEAD -- apps/web` 목록)에 든 것이 0건이다. 배너 버튼이 주 행동 색 토큰(`bg-primary`)을 쓰지 않는다: `git grep -n "bg-primary" -- apps/web/components/analytics/ConsentBanner.tsx` 가 0줄이다.
- [ ] V7: 범위. `git diff --name-only epic/ad-open-global-i2-redo...HEAD` 에 `test/acceptance/`·`integration_test/acceptance/`·`.github/`·`apps/web/migrations/` 아래 파일이 0개다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 화면 확인: 배너는 폭 390 에서 화면 높이 25% 아래, 폭 1280 에서 최대 폭 640 한 단이다(UX-01 1절). 워커가 화면 batch 를 끝낼 때 `ui-quality.md` 5절 순서로 본다.
- 남은 위험: 동의 메시지 스크립트 주소 꼴(`/i/<networkCode>?ers=1`)은 가정이다. 시험은 요소만 세므로 틀려도 green 이고 운영 점검 7번이 잡는다(ADR-0062 2.4·N절).
