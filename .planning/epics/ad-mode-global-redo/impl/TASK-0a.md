<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: done
epic-key: ad-mode-global-redo
task-id: TASK-0a
input-docs:
  - .planning/epics/ad-mode-global-redo/brief.md
  - .planning/epics/ad-mode-global-redo/tasks/TASK-0a.md
  - .planning/epics/ad-mode-global-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0061 6절 심볼 자리와 시험 대역

## 판정 요약

- 만드는 것: 광고 동의 모듈 둘(`ad-consent.ts`·`ad-consent-client.ts`), 새 문구 일곱 칸과 `unavailableText`, `uxKeyRedo`·`AD_UNAVAILABLE_REASON_ATTR`, 드라이버 `prepare` 자리, 시험 대역(`prepare`·`shows`·`seedAdConsentForTest`·`adConsent` 입력). 화면 동작은 그대로다.
- 지금 판정할 것:
  - `RewardedAdDriver.show(input)` 를 선택 칸으로 바꾸면서 패널이 그것을 바로 부를 수 없게 됐다. 패널에 `showRequestedAd` 를 두어 `show` 가 있으면 지금처럼 부르고 없으면 `prepare` 뒤 `show()` 한다. 지금 패널의 실제 드라이버는 둘 다 `show` 가 있어 동작이 같다. TASK-1 이 이 함수를 지운다.
  - `gptRewardedAdDriver` 의 타입은 `RewardedAdDriver & Required<Pick<RewardedAdDriver, "show">>` 다. 옛 `show` 를 부르는 단위 시험(`rewarded-ad.test.ts`)을 이 task 에서 고치지 않으려는 일시 꼴이다. 6절은 `RewardedAdDriver` 라 TASK-1 이 좁힌다. `prepare` 는 `unsupported` 를 내는 스텁이다(task 범위 허용).
  - 가짜 드라이버의 옛 `show(input)` 는 「요청하고 바로 띄우기」로 본다. `calls` 에 한 줄 쌓고 결과가 `unavailable` 이 아니면 `shows` 도 하나 센다. 준비된 광고의 `show()` 는 부를 때마다 `shows` 를 센다(「한 번만」 위반을 시험이 셀 수 있게).
  - `adUnlockScreenElement` 는 렌더 전에 `seedAdConsentForTest(input.adConsent ?? null)` 를 부른다. ADR-0061 2.7 「넣지 않으면 쿠키 없음(null)」 을 글자 그대로 따랐다. 그래서 먼저 `seedAdConsentForTest` 로 쿠키를 쓰고 `adConsent` 없이 이 함수를 부르면 쿠키가 지워진다. document 가 없는 node 환경에서는 아무것도 하지 않는다.
  - 문구 표(context 4절)의 `watchButton`·`retry`·`failNotConfirmed`·`unavailable` ko·en 값은 지금 json 값과 같아 바꾼 것이 없다.
- 테스트 계획 N절 엔지니어 확인 요청 답(context 6절을 Source 에서 다시 확인함):
  - 확인 요청 2: 있다. `apps/web/server/ad-unlock/memory-store.ts` 에 `listRequestRows`·`listUnlockRows`·`listRewardCounts` 가 있다.
  - 확인 요청 3: `getAdConsent` 는 `document.cookie` 를 `readAdConsent` 로 읽으므로 `seedAdConsentForTest` 가 쓴 쿠키를 그대로 읽는다. `apps/web/lib/analytics/__tests__/ad-consent.test.ts` 가 이 성질을 단언한다. 패널의 `adConsent` 기본값 연결은 TASK-1 몫이다.
  - 확인 요청 4: 낸다. `openConsentBanner(returnFocusTo?)` 가 `window` 에 `analytics-consent-open`(`ANALYTICS_CONSENT_OPEN_EVENT`)을 dispatch 한다(`apps/web/lib/analytics/consent-client.ts`).
  - 확인 요청 5: 쿠키 인자가 없다. `resultPageElement`·`matchPageElement`·`checkoutPageElement` 모두 쿠키를 받지 않는다. 그래서 TC-008 흉내 (3) 은 HTML 비교만 남는다.
  - 확인 요청 6: 그렇다. `RewardUnlockPanel.tsx` 가 `./rewarded-ad` 의 `gptRewardedAdDriver` 를 import 하고 `props.driver ?? gptRewardedAdDriver` 로 쓴다. `vi.mock` 자리는 `components/ad-unlock/rewarded-ad` 다.
- 남은 위험: 인수 시험은 typecheck 범위 밖이라 6절 이름과 export 가 어긋나도 게이트가 못 잡는다. `ad-unlock.test.ts` 의 export 목록 시험에 새 심볼을 더해 이름을 지킨다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 7964e809·f8f708f7·bed66a7d (분석·문구·드라이버 세 커밋, 게이트는 세 커밋을 합친 트리에서 한 번) | V1 충족: 게이트 래퍼 `GATE_VERIFY_RESULT=green`(task 모드, install·관련 시험·typecheck·lint). 첫 회차는 `events-epic-20261104.test.ts` 허용 값 표(이 task 가 고칠 기존 시험)와 장비 자리 대기 뒤 testing-library `waitFor` 시간 초과 1건으로 red, 앞의 것을 고친 뒤 재실행 green. `.github` 변경 0. V2 충족: 8개 grep 줄 모두 1건 이상. V3 충족: `ad unlock messages match spec` 이 새 칸 일곱 포함 ko·en 전체를 단언하고 해요체 시험(열여덟 칸) green. V4 충족: `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global` 브랜치 68/68 통과, 실패 0건이라 기준 쪽 실패의 부분집합. V5 충족: 바뀐 경로가 모두 허용 디렉토리 아래다. | 미실행(무인 경로, 관계 질의 불필요) | 시험을 먼저 쓰고 구현 전 부분 게이트 red 확인(4파일 10건 실패: 없는 export·없는 칸·`prepare` 없음·`no_consent` 거부·`onTracked` 미호출) | 테스트: `apps/web/lib/analytics/__tests__/ad-consent.test.ts`(새 파일), `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts`, `apps/web/components/analytics/__tests__/track-on-first-view.test.tsx`, `apps/web/lib/analytics/__tests__/events-ad-open-global.test.ts`, `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts`, `apps/web/components/ad-unlock/__tests__/RewardUnlockPanel.test.tsx`<br>테스트 이름: `ad consent cookie read and write`, `seedAdConsentForTest 로 쓴 쿠키를 getAdConsent 가 그대로 읽고 null 이면 지운다`, `seedAdConsentForTest 는 ad-consent 이벤트를 내지 않는다`, `setAdConsent 는 쿠키를 쓰고 구독자에게 새 값을 알리며 구독을 풀면 더 알리지 않는다`, `resetAdConsentForTest 는 남은 구독을 모두 푼다`, `까닭마다 알맞은 못 여는 문구를 고른다`, `새 요소 다섯은 ux.ad_mode_global_redo 꼴 Key 를 받고 까닭 표지 속성 이름은 data-ad-unavailable-reason 이다`, `가짜 광고 드라이버의 prepare 는 각본을 차례로 쓰고 빈 재고·미지원은 준비에서 끝내며 calls 와 shows 를 따로 센다`, `가짜 광고 드라이버의 옛 show 와 prepare 는 같은 각본 줄을 나눠 쓰고 둘 다 calls 에 한 줄씩 쌓는다`, `enabled 를 빼면 보일 때 한 번 보내고 보낸 직후 onTracked 를 부른다`, `enabled 가 false 면 관찰하지 않고 문단만 그리며 true 로 바뀌면 그때 관찰을 시작한다`<br>케이스 판단: 쿠키 값 밖·빈 쿠키·Secure 유무, 각본 배열 끝 값 되풀이, prepare 와 옛 show 의 각본 공유, enabled 전환을 경계로 골랐다<br>주석 문체: 한국어 해요체 아닌 평서문, 기존 파일 주석 꼴을 따랐다 |

## N. Notes

- 첫 게이트 회차의 testing-library `waitFor` 시간 초과는 장비 자리 대기(150초) 뒤 병렬 부하에서 났다. 두 번째 회차에서 같은 관련 시험 묶음이 모두 green 이었다. 시험 이름은 출력이 잘려 확인하지 못했다.
