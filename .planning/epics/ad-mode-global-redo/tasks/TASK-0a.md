<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: done
epic-key: ad-mode-global-redo
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0061, UXDR-0056]
input-docs:
  - .planning/epics/ad-mode-global-redo/brief.md
  - .planning/epics/ad-mode-global-redo/context/TASK-0a.md
related:
  - .planning/epics/ad-open-global/tasks/TASK-0a.md
supersedes: null
superseded-by: null
evidence: verify-ad-mode-global-redo-TASK-0a-070b7f580120
---

# TASK-0a: ADR-0061 6절 심볼 자리와 시험 대역(광고 동의·prepare 드라이버·새 메시지 칸)

## 1. 목적

인수 시험(TASK-0d)이 import 해서 컴파일되고 assertion 으로 실패할 수 있도록 ADR-0061 6절의 새 심볼과 시험 대역을 먼저 만든다. 화면 동작은 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): ADR-0061 6절 공개 API 시그니처, 2.3 광고 동의를 읽는 자리, 2.4 문구와 까닭 표지, 2.7 시험 대역.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 화면은 그대로다. QA 가 `seedAdConsentForTest`·`setAdConsent`·`fakeRewardedAdDriver(...).prepare/shows`·`uxKeyRedo`·`AD_UNAVAILABLE_REASON_ATTR`·`unavailableText`·새 메시지 칸으로 인수 시험을 쓸 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일 `apps/web/lib/analytics/ad-consent.ts`, `apps/web/lib/analytics/ad-consent-client.ts`: 6절 시그니처 그대로 실제 값으로 만든다(쿠키 읽기·쓰기·구독은 공용 값이라 스텁이 아니다).
  - `apps/web/lib/analytics/events.ts`: `reward_ad_unavailable` 의 `reason` 타입과 `ANALYTICS_EVENT_PARAM_VALUES` 에 `no_consent` 를 더한다(지금 32행 타입, 128행 값).
  - `apps/web/components/analytics/TrackOnFirstView.tsx`: 선택 칸 `enabled`(기본 true)·`onTracked` 를 더한다(2.5). 기존 쓰임은 그대로다.
  - `apps/web/components/ad-unlock/ux-key.ts`: `AdUnlockRedoElement`·`uxKeyRedo`·`AD_UNAVAILABLE_REASON_ATTR`.
  - `apps/web/components/ad-unlock/messages.ts` 와 `apps/web/i18n/ko/adUnlock.json`·`apps/web/i18n/en/adUnlock.json`: 새 칸 일곱(`unavailableUnsupported`·`unavailableNoConsent`·`changeConsent`·`endNotice`·`preparing`·`earlyClose`·`rewatch`)을 brief 4절 문구 표(= context 4절 상수) 그대로 채우고 `unavailableText(messages, reason)` 를 더한다. `unavailable` 값은 이미 빈 재고 문구라 바꾸지 않는다. `failNotFinished` 는 이 task 에서 남긴다(TASK-1 이 지운다).
  - `apps/web/components/ad-unlock/unlock-state.ts`: `UnavailableReason` 타입을 더한다. 리듀서·phase 는 이 task 에서 바꾸지 않는다(TASK-1 몫).
  - `apps/web/components/ad-unlock/rewarded-ad.ts`: `RewardedAdUnavailable`·`PreparedRewardedAd` 타입과 `RewardedAdDriver.prepare` 를 더한다. 옛 `show(input)` 는 이 task 에서 선택 칸으로 남겨 지금 패널이 그대로 돈다. `gptRewardedAdDriver.prepare` 는 `{ kind: 'unavailable', reason: 'unsupported' }` 를 돌려주는 스텁이어도 된다(실제 준비는 TASK-1).
  - `apps/web/test-support/ad-unlock.ts`: `fakeRewardedAdDriver` 에 `prepare` 와 `shows` 를 더한다(2.7 각본 뜻 그대로). `calls` 는 `prepare` 호출마다 한 줄이고 옛 `show(input)` 를 부를 때도 한 줄 쌓는다(지금 패널의 누를 때 요청을 그대로 세게 하는 기본 갈래). `AdUnlockScreenInput.adConsent`(선택), `seedAdConsentForTest`, `resetAdConsentForTest`(ad-consent-client 의 것을 다시 내보내도 된다).
  - 위 파일을 부르는 엔지니어 소유 단위 시험(`apps/web/components/ad-unlock/__tests__/`, `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts`, `apps/web/lib/analytics/__tests__/events-ad-open-global.test.ts`, `apps/web/components/analytics/__tests__/track-on-first-view.test.tsx`)이 깨지면 같은 커밋에서 고친다.
  - `.planning/epics/ad-mode-global-redo/impl/TASK-0a.md`: 구현 문서. 「판정 요약」 에 테스트 계획 N절 엔지니어 확인 요청 2~6의 답을 적는다(context 6절에 이미 확인한 답이 있다).
- 명시적 제외 (non-goals):
  - 패널 동작(마운트 때 준비, 새 상태 그리기, 동의 구독)과 리듀서 전이 — TASK-1.
  - `failNotFinished`·옛 `show(input)` 지우기 — TASK-1.
  - `test/acceptance/`·`integration_test/acceptance/` 아래 파일 — QA 소유(TASK-0d). 이 task 는 그 경로를 고치지 않는다.
  - `.github/workflows/ci.yml`, 결제 화면 코드, 서버 API·D1.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - 앞 에픽 인수 시험(`test/acceptance/ad-open-global/`, `integration_test/acceptance/ad-open-global/`)이 쓰는 `fakeRewardedAdDriver(script).show`·`calls`·`AdUnlockMessages.failNotFinished`. 이 task 뒤에도 앞 에픽 인수 시험의 통과 집합이 줄지 않아야 한다.
  - `TrackOnFirstView` 의 기존 쓰임(ADR-0027 문턱 0.5, 인스턴스마다 한 번).
  - 해요체 검사 출처(`listKoreanScreenSentences`)가 `AD_UNLOCK_MESSAGES_KO` 를 쓴다. 새 ko 문장 일곱이 출처에 든다. 문장 끝맺음이 해요체라 통과해야 한다.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: ADR-0061 6절(context/TASK-0a.md 2절 사본), brief 4절 UX 문구 표.

## 4. 검증 기준

- [ ] V1: `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 가 green 이다. 게이트는 CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이다. 둘째 명령이 인수 시험을 CI 필수 체크에서 빼는 꼴(`--exclude-tags acceptance` 의 vitest 꼴)이다(plan-infra-07). `.github/workflows/ci.yml` 49행이 그 명령 그대로이고 `git diff --name-only epic/ad-mode-global-redo...HEAD -- .github` 가 비어 있다.
- [ ] V2: 6절 심볼이 그 경로에서 export 된다. 각 줄이 1건 이상이다: `git grep -nE "export (function|const|type) (readAdConsent|adConsentCookieString|AD_CONSENT_COOKIE|AD_CONSENT_EVENT|AdConsent)\b" -- apps/web/lib/analytics/ad-consent.ts`, `git grep -nE "export function (getAdConsent|setAdConsent|subscribeAdConsent|resetAdConsentForTest)\b" -- apps/web/lib/analytics/ad-consent-client.ts`, `git grep -nE "uxKeyRedo|AD_UNAVAILABLE_REASON_ATTR|AdUnlockRedoElement" -- apps/web/components/ad-unlock/ux-key.ts`, `git grep -nE "unavailableText|endNotice|earlyClose|unavailableNoConsent" -- apps/web/components/ad-unlock/messages.ts`, `git grep -nE "PreparedRewardedAd|prepare\(" -- apps/web/components/ad-unlock/rewarded-ad.ts`, `git grep -nE "seedAdConsentForTest|shows" -- apps/web/test-support/ad-unlock.ts`, `git grep -n "no_consent" -- apps/web/lib/analytics/events.ts`, `git grep -nE "enabled\?|onTracked\?" -- apps/web/components/analytics/TrackOnFirstView.tsx`.
- [ ] V3: 새 문구가 brief 와 글자까지 같다. `apps/web/i18n/ko/adUnlock.json`·`apps/web/i18n/en/adUnlock.json` 의 일곱 새 칸 값이 context/TASK-0a.md 4절 상수와 같음을 단위 시험(예: `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts` 또는 새 단위 시험)이 단언하고 V1 게이트에서 green 이다. 해요체 검사 시험도 green 이다.
- [ ] V4: 앞 에픽 인수 시험 통과 집합이 줄지 않는다. `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global` 를 이 task 브랜치와 `epic/ad-mode-global-redo` 에서 각각 돌려 실패한 시험 이름 목록이 같다(브랜치 쪽 실패가 기준 쪽 실패의 부분집합). 결과를 impl 문서에 적는다.
- [ ] V5: 변경 범위. `git diff --name-only epic/ad-mode-global-redo...HEAD` 의 모든 경로가 `apps/web/lib/analytics/`, `apps/web/components/analytics/`, `apps/web/components/ad-unlock/`, `apps/web/i18n/`, `apps/web/test-support/`, `apps/web/server/ad-unlock/__tests__/`, `.planning/epics/ad-mode-global-redo/impl/` 아래다. `test/`·`integration_test/` 로 시작하는 경로가 0개다.
- [ ] V6: `.planning/epics/ad-mode-global-redo/impl/TASK-0a.md` 「판정 요약」 에 테스트 계획 N절 확인 요청 2~6의 답이 한 줄씩 있다(`git grep -nE "확인 요청 [2-6]" -- .planning/epics/ad-mode-global-redo/impl/TASK-0a.md` 가 5건).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md
- 기본 갈래(멈추지 않는다): 6절 시그니처와 지금 Source 이름이 어긋나면(예: 메시지 json 의 칸 이름) 지금 Source 이름을 따르지 말고 6절 이름을 쓴다. 6절에 없는 내부 이름은 지금 Source 를 따른다. 근거 ADR-0061 6절 머리 「적지 않은 심볼은 ADR-0037 6절 그대로」. 판정 요약에 적는다.
- 기본 갈래: `fakeRewardedAdDriver` 의 각본이 배열이면 `prepare` 호출마다 차례로 쓰고 끝 값을 되풀이한다(지금 `show` 의 순환 규칙과 같다, `ad-unlock.test.ts` 850행 시험). 근거 ADR-0061 2.7.
- 기본 갈래: 옛 `show(input)` 와 `prepare` 가 같은 각본 줄을 나눠 쓴다. 이 task 동안 패널은 옛 `show` 만 부르므로 각본 소비는 지금과 같다. 근거 ADR-0061 2.7, 이 task 의 「화면 동작은 바꾸지 않는다」.
- 남은 위험: 인수 시험 파일(루트 `test/`·`integration_test/`)은 `tsconfig` 참조 밖이라 CIC-0001 `typecheck` 가 보지 않는다. 6절 이름과 다르게 export 하면 TASK-0d 시험이 런타임 import 오류로 red 가 되고 red-first 판정(assertion 실패)이 깨진다. V2 가 이름을 본다.
