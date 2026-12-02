<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: draft
epic-key: ad-open-global-i2-redo
task-id: TASK-0a
input-docs:
  - .planning/epics/ad-open-global-i2-redo/brief.md
  - .planning/epics/ad-open-global-i2-redo/tasks/TASK-0a.md
  - .planning/epics/ad-open-global-i2-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0062 6절 인터페이스 스텁과 시험 도구 대역

## 판정 요약

- 만드는 것: ADR-0062 6절의 새 심볼·칸을 지금 Source 자리에 스텁으로 들이고 시험 대역(`apps/web/test-support/`)은 실제로 동작하게 만든다. 화면과 판정 동작은 그대로다.
- 지금 판정할 것:
  - 6절이 필수로 적은 칸 넷(`ConsentBanner.showAdRow`, `prepare` 의 `privacy`, 패널 `adPrivacy`·`networkCode`)을 모두 선택 칸으로 두었다. task 3절 기본 갈래다. 근거는 인수 시험이 이 칸 없이 직접 부르는 자리다: `test/acceptance/ad-open-global/task2-panel.test.tsx:73`·`task3-offer.test.tsx:198`·`test/acceptance/ad-mode-global-redo/support/panel.ts:78`(패널), `test/acceptance/ad-open-global/env.test.tsx:70`·`tc004-005-ready-early.test.tsx:61`·`integration_test/acceptance/ad-mode-global-redo/tc008-pay-mode.test.ts:66`(prepare). `ConsentProvider` 의 새 칸 셋도 `test/acceptance/epic-20261102/support/consent-render.ts:29` 가 없이 부르므로 선택이다. 운영 화면은 `RewardCard`·`RewardUnlockScreen` 이 패널 두 칸을 늘 채운다.
  - 6절 자리가 Source 와 다른 곳은 `context/TASK-0a.md` 3절 오른쪽 자리를 썼다(`server/ad-unlock/mode.ts`, `components/ad-unlock/rewarded-ad.ts`, `components/analytics/ConsentBanner.tsx`). 6절이 「`d1/`」 로 적은 이관 파일은 TASK-1 몫이라 만들지 않았다.
  - V5 는 바뀐 파일이 모두 `apps/web/` 아래라고 적었지만 V6 이 요구하는 이 구현 문서(`.planning/…/impl/TASK-0a.md`)가 함께 들어간다. 막힌 경로(`test/acceptance/`·`integration_test/acceptance/`·`apps/web/migrations/`·`.github/`) 파일은 0개다.
  - 패널에 넘길 기본값을 `lib/ad-unlock/privacy.ts` 의 `DEFAULT_AD_PRIVACY_CONTEXT`(`{ region: 'other', gpc: false, childTreatment: false }`)로 한 곳에 두었다. 6절에 없는 이름이다.
  - `seedAdUnitMismatchForTest(kstDay, count, store?)` 는 셋째 인자로 저장소를 받는다(빼면 `getAdUnlockStore()`). 저장소의 `countAdUnitMismatch` 를 `count` 번 부르는 것이 대역의 동작이고 지금 세 구현은 스텁이라 읽기는 TASK-1 이 세기를 채운 뒤에 맞는다.
- 남은 위험: 확인 요청 2 의 문구 칸 이름은 이 task 가 정한 이름이다(타입만 있고 값은 TASK-2 가 채운다). TASK-0d 가 다른 이름을 쓰면 TASK-2 와 어긋난다.

테스트 계획 N절 확인 요청 답(`context/TASK-0a.md` 6절):

1. 루트 레이아웃이 요청에서 `adReady`·`adRegion` 을 만드는 함수는 지금 없다(`app/[locale]/layout.tsx:79` 가 `initialConsent`·`measurementId`·`siteOrigin`·`locale` 만 넘긴다). 시험의 「배너 렌더」 는 새 `apps/web/test-support/consent.ts` 의 `consentRootElement({ env, geo, adConsent, analyticsConsent, locale, children? })` 를 쓴다. 이 함수가 `monetizationConfig(env).mode === 'ad'` 와 `resolveAdRegion(geo)` 로 두 값을 계산해 `ConsentProvider` 에 넘기고 측정 ID `G-TEST1234`(`TEST_MEASUREMENT_ID`)를 넘긴다.
2. 배너 광고 줄 칸: `apps/web/components/analytics/messages.ts` 의 `ConsentMessages`(`getConsentMessages` 가 낸다)에 `adRegionLabel`·`analyticsNote`·`adNote`·`adAccept`·`adReject`. 분석 허용·허용 안 함·처리방침 링크는 지금 칸 `accept`·`reject`·`privacyLink` 를 그대로 쓴다. 처리방침 광고 절 칸: GA4 절 선례(`i18n/privacy-ga4.json` 의 `privacyGa4.*`)를 따라 `apps/web/i18n/privacy-ad.json` 의 로케일별 `privacyAd.*` 이고 칸 이름은 `apps/web/components/legal/PrivacyAdSection.tsx` 의 `PrivacyAdMessages`(`editionDate`·`editionNote`·`sectionTitle`·`vendorHeading`·`vendorBody`·`purposeHeading`·`purposeBody`·`consentChangeHeading`·`consentChangeBody`·`reopenButton`·`regionHeading`·`regionBody`·`ageHeading`·`ageBody`·`interpretationNote`)다. context 가 적은 `i18n/<locale>/` 아래가 아니라 선례 파일 자리다. `privacy-ad.json` 은 아직 없는 파일이고 이 이름은 계획값이다. TASK-2 가 이 자리에 만들어 값을 채운다. 칸 이름(`PrivacyAdMessages`)은 지금 Source 에 있다.
3. `apps/web/components/legal/privacy-page-element.ts` 의 `privacyPageElement(locale)`.
4. 앞 에픽 인수 시험(`integration_test/acceptance/ad-open-global/`)과 `apps/web/server/ad-unlock/__tests__/` 에 이 세 결과를 만드는 전용 시드 함수는 없다. 조립 재료: 결과는 `integration_test/acceptance/ad-open-global/support/helpers.ts` 의 `seedSubject({ product, birth?, name?, place? })`(성별은 늘 `female`). 성별 없는 결과는 `apps/web/test-support/locale-flows.ts` 의 `createFreeResultForTest({ birthDate, locale })`(`gender` 를 빼면 성별 없음). 결제 확인 전 기록은 `PurchaseRecord` 의 `paymentConfirmedAt: null`(결제 키 있음), 무료 기간 기록은 `paymentConfirmedAt: null`·`amount: 0`·`paymentKey: ""`(`server/purchases/purchase-store.ts` 머리 주석)이고 `createMemoryPurchaseStore([record])` 로 만들어 `adUnlockScreenElement({ stores: { purchases } })` 에 넘긴다. 기록 꼴 선례는 `apps/web/server/ad-unlock/__tests__/page-state.test.ts` 의 `purchaseRecord(overrides)`.
5. 예. `fakeRewardedAdDriver().privacy` 는 `prepare` 마다 원소 하나를 남긴다. 입력에 `privacy` 가 없으면 `{ nonPersonalizedAds: true, restrictDataProcessing: false }` 다.
6. 예. `installFakeTcfApi({ silent: true })` 는 `window.__tcfapi` 를 심되 어떤 명령에도 콜백을 부르지 않는다. `{ personalized }` 는 `addEventListener`·`getTCData` 에 `tcloaded` 를 한 번(동기) 보낸다. 정리 함수는 심기 전 값을 되돌린다.
7. `adUnlockScreenElement` 는 `region`·`gpc`·`nowMs`·`opsCheckCookie` 를 받기만 하고 아직 쓰지 않는다(`adConsent` 는 앞 에픽대로 쿠키를 심는다). 지역·아동 판정을 거쳐 패널에 넘기는 연결은 TASK-2 몫이고 그 전까지 패널은 `DEFAULT_AD_PRIVACY_CONTEXT` 를 받는다. 생년월일 출처: 결과 페이지(`app/[locale]/result/[id]/page.tsx:105`)가 `@/lib/store` 의 `getReading(id)` 로 읽은 결과의 `input.date` 다. 궁합은 `getMatch` 의 두 결과다. 앞 에픽 인수 시험에서는 `subjectDbModule` 이 `@/lib/db` 저장소를 바꾸고 `seedSubject` 의 `birth`(기본 `PII_BIRTH`)가 그 값이다.
8. `signedQuery` 는 이미 `adUnit` 을 받는다(기본 `TEST_UNIT_PATH` = `TEST_SSV_AD_UNIT`). `badSignatureQuery` 에 선택 칸 `adUnit` 을 더했다. 이름은 그대로다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (커밋 1) | V1 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green`(task 모드: 관련 단위 시험·typecheck·lint)<br>V2 충족 · 5개 `git grep` 이 5·10·7·3·1줄(macOS git grep 의 `-E` 는 `\b` 를 못 읽어 0줄이 나온다. 같은 식을 `-P` 로 셌다)<br>V3 충족 · unit `apps/web/test-support/__tests__/ad-unlock-doubles.test.ts`(`--only` 래퍼 green)<br>V4 충족 · 앞 에픽 인수 시험 4경로 76건 중 실패 0(base 실패 수보다 늘 수 없다)<br>V5 충족 · 막힌 경로 파일 0개<br>V6 충족 · 위 답 1~8 | 미실행(무인 경로 `aic-graphify rebuild --if-stale` 만 허용) | 구현 전 같은 시험을 돌려 11건 red 확인(`is not a function`) | 테스트: `apps/web/test-support/__tests__/ad-unlock-doubles.test.ts` 15건<br>테스트 이름: SSV 서명 대역 2 · adModeEnv 4 · fakeRewardedAdDriver 1 · installFakeTcfApi 4 · mode.ts 꼴 판정 2 · consentRootElement 1 · seedAdUnitMismatchForTest 1<br>케이스 판단: V3 이 든 항목마다 한 건 이상, 경계(200·201자, 빈 값)와 정리 함수 되돌림을 더했다<br>주석 문체: 한국어 평서문 |

## N. Notes

- 깨진 엔지니어 소유 코드 준비 줄: `apps/web/test-support/omikuji.ts` 의 키 배열에 `as const` 를 붙였다(`adModeEnv` 반환 타입이 `MonetizationEnv` 가 되면서 문자열 색인이 타입 오류가 났다).
- 같은 파일의 `stubMonetizationMode` 가 심는 키에 `AD_SSV_AD_UNIT` 을 더했다. `adModeEnv('ad')` 가 이 값을 넣게 됐으므로 TASK-1 이 판정에 이 값을 요구해도 광고 모드 시험이 결제 모드로 떨어지지 않는다(리뷰 지적).
- 세 저장소의 `countAdUnitMismatch`·`readAdUnitMismatchCount` 는 스텁이라 `seedAdUnitMismatchForTest` 로 넣은 건수를 아직 읽지 못한다. 세 구현에서 건수가 느는지 보는 시험은 TASK-1 이 이어받는다.
- `monetizationConfig` 의 기본 인자와 `getMonetizationConfig` 는 `process.env as MonetizationEnv` 로 넘긴다. `ProcessEnv` 가 네 칸을 이름으로 갖지 않아 약한 타입 검사(TS2559)에 걸렸다.
