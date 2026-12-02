# context TASK-0a — ad-open-global-i2-redo

워커가 읽는 정본 사본이다. 워커는 Product 저장소를 읽지 못한다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다. TASK-1·TASK-2 도 이 파일의 2·4·5·6절을 읽는다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0062-ad-switch-consent-regions.md | 2e63e9fd4b1d41cbe58eae45bbf1b07bb9dbd03c |
| decisions/uxdr/0057-consent-ad-item-regions.md | f2f63c87cd8d58ce538c7d5fae10f81438560c85 |
| epics/ad-open-global-i2-redo/test-plan.md | 1147c624a5e81624fd4a7c82b041169f0541d772 |
| epics/ad-open-global-i2-redo/ux/keys.md | 6bc6ccd8ca766b7a0c93b7fb97c3db8eddf06983 |
| epics/ad-open-global-i2-redo/ux/screens/UX-ad-open-global-i2-redo-01.md | e355a63ed9e8efbe2571f356bce352f048a8e7c8 |
| epics/ad-open-global-i2-redo/ux/screens/UX-ad-open-global-i2-redo-02.md | 6bb4e750c7a1b374d04cdb28a3888fadb2978fe7 |
| epics/ad-open-global-i2-redo/ux/screens/UX-ad-open-global-i2-redo-03.md | 38171ed782a395b92fd41a81642ae8b36f473d74 |

## 2. ADR-0062 6절 공개 API 시그니처 (사본, blob 2e63e9fd)

기존 심볼은 ADR-0037·0061 6절 자리 그대로이고 아래는 이 에픽이 더하거나 바꾸는 것이다.

```text
apps/web/lib/ad-unlock/config.ts   (ADR-0037 monetizationConfig 자리)
  export type MonetizationModeValue = 'pay' | 'ad' | 'ad_check'
  export type MonetizationConfig = { mode: 'pay' } | { mode: 'ad'; rewardedUnitPath: string; ssvAdUnit: string }
  export function monetizationConfig(env: MonetizationEnv, opsCheckCookie?: string | null): MonetizationConfig
  export type MonetizationEnv = { MONETIZATION_MODE?: string; AD_REWARDED_UNIT_PATH?: string; AD_SSV_AD_UNIT?: string; AD_OPS_CHECK_KEY?: string }
  export const AD_OPS_CHECK_COOKIE = 'ad_ops_check'
  export function isValidSsvAdUnit(value: string | undefined): boolean
  export function networkCodeFromUnitPath(unitPath: string): string

apps/web/lib/ad-unlock/privacy.ts   (새 파일)
  export type AdRegion = 'regulated' | 'rdp' | 'other'
  export const REGULATED_COUNTRIES: ReadonlySet<string>
  export function resolveAdRegion(geo: { country: string | null; subdivision: string | null }): AdRegion
  export function adGeoFromRequest(headers: Headers, cf?: { country?: string; regionCode?: string } | null): { country: string | null; subdivision: string | null }
  export function gpcFromHeaders(headers: Headers): boolean
  export function childTreatmentFor(birthDates: readonly string[], nowMs: number): boolean
  export function ageOnKstDay(birthDate: string, nowMs: number): number
  export type AdPrivacyContext = { region: AdRegion; gpc: boolean; childTreatment: boolean }
  export type GptPrivacySettings = { nonPersonalizedAds: boolean; restrictDataProcessing: boolean; tagForAgeTreatment?: 1 }
  export function adPrivacySettings(input: AdPrivacyContext & { tcfPersonalized: boolean | null }): GptPrivacySettings

apps/web/lib/ad-unlock/consent-message.ts   (새 파일, 'use client')
  export const CONSENT_MESSAGE_SCRIPT_SELECTOR: string
  export const TCF_DECISION_TIMEOUT_MS = 5000
  export type ConsentMessageDecision = { status: 'decided'; personalized: boolean } | { status: 'unavailable' }
  export function loadConsentMessage(networkCode: string): Promise<ConsentMessageDecision>
  export function personalizedFromTcData(tcData: TcfData): boolean
  export function reopenConsentMessage(networkCode: string): void
  export function resetConsentMessageForTest(): void

apps/web/lib/analytics/consent-reopen.ts   (새 파일, 'use client')
  export function reopenConsentChoices(region: AdRegion, networkCode: string | null): void
  export function useAdRegion(): AdRegion

apps/web/lib/analytics/ad-consent-client.ts   (ADR-0061, 꼴 그대로)
  getAdConsent(): AdConsent; setAdConsent(value: 'granted' | 'denied'): { persisted: boolean }; subscribeAdConsent(cb): () => void

apps/web/components/consent/ConsentBanner.tsx   (ADR-0024, 속성 더함)
  export function ConsentBanner(props: { showAdRow: boolean }): JSX.Element | null
  ConsentProvider props 에 initialAdConsent: AdConsent, adRegion: AdRegion, adReady: boolean 를 더한다

apps/web/lib/ad-unlock/gpt-driver.ts   (ADR-0037·0061 RewardedAdDriver)
  prepare(input: { unitPath: string; customData: string; privacy: GptPrivacySettings }): Promise<PreparedRewardedAd | RewardedAdUnavailable>

apps/web/components/ad-unlock/RewardUnlockPanel.tsx   (ADR-0061)
  RewardUnlockPanelProps 에 adPrivacy: AdPrivacyContext, networkCode: string 를 더한다(필수. 패널을 만드는 곳은 서버 컴포넌트 하나와 시험 진입점 하나다)

apps/web/lib/ad-unlock/ssv.ts   (ADR-0037 handleSsvCallback, 응답 꼴 그대로)
  handleSsvCallback(query: URLSearchParams, deps: AdUnlockDeps): Promise<SsvResponse>
  AdUnlockStore 에 countAdUnitMismatch(kstDay: string): Promise<void>, readAdUnitMismatchCount(kstDay: string): Promise<number> 를 더한다
  export const AD_UNIT_MISMATCH_COUNT_COLUMNS = ['kst_day', 'mismatch_count'] as const

d1/<다음 번호>_ad_unit_mismatch_counts.sql   (새 마이그레이션)
  CREATE TABLE ad_unit_mismatch_counts (kst_day TEXT PRIMARY KEY, mismatch_count INTEGER NOT NULL DEFAULT 0)

apps/web/components/legal/PrivacyAdSection.tsx   (새 파일)
  export function PrivacyAdSection(props: { locale: 'ko' | 'en' }): JSX.Element
apps/web/i18n/legal/editions.ts
  export const PRIVACY_AD_EDITION_DATE: string   (YYYY-MM-DD, 배포 PR 에서 정한다)

apps/web/test-support/ad-unlock.ts   (ADR-0037·0061 시험 도구)
  export const TEST_SSV_AD_UNIT: string   (createTestSsvSigner 의 signedQuery 가 adUnit 을 주지 않을 때 쓰는 값과 같다)
  adModeEnv(mode: 'pay' | 'ad' | 'unset' | 'ad-no-unit' | 'ad-no-ssv' | 'ad-check'): MonetizationEnv
    'ad' 는 AD_SSV_AD_UNIT = TEST_SSV_AD_UNIT 를 함께 넣는다
  AdUnlockScreenInput 에 region?: { country: string | null; subdivision: string | null }, gpc?: boolean, nowMs?: number, opsCheckCookie?: string 를 더한다(모두 선택)
  fakeRewardedAdDriver(): 기존 calls·shows 꼴 그대로, privacy: GptPrivacySettings[] 배열을 더한다
  export function installFakeTcfApi(opts: { personalized: boolean } | { silent: true }): () => void
  export function seedAdUnitMismatchForTest(kstDay: string, count: number): Promise<void>
```

시험 영향(design-engineer-03):

- `MonetizationConfig` 의 광고 갈래에 필수 칸 `ssvAdUnit` 이 생긴다. 시험은 이 값을 `monetizationConfig(adModeEnv('ad'))` 로 만들고 객체를 손으로 짓지 않는다. 손으로 지은 곳이 있으면 이 칸을 더하는 task 가 같이 고친다.
- `SsvResponse` 와 `fakeRewardedAdDriver().calls` 의 꼴은 바꾸지 않아 통째 비교 시험이 깨지지 않는다.
- `RewardUnlockPanelProps` 의 새 필수 칸 둘은 시험이 `adUnlockScreenElement` 를 거쳐 만들고 그 진입점이 기본값(`other`, GPC 거짓, 아동 거짓)을 채운다.

ADR N절(사본): 「TASK-0a 확인 항목: 지금 geo 모듈이 쓰는 나라 헤더와 `cf.regionCode` 를 읽을 수 있는지, `monetizationConfig`·`RewardedAdDriver`·`AdUnlockStore` 의 실제 파일 자리, 처리방침 판 목록의 꼴, 궁합 안내 줄의 지금 문구, CSP 유무. 다르면 이 ADR 6절 자리를 그 값으로 읽는다.」

## 3. 6절 자리와 지금 Source 자리 (2026-12-02 S4a 확인)

6절 경로가 지금 Source 와 다르면 오른쪽 자리를 쓴다(ADR N절). 6절에 적힌 이름(심볼·칸)은 그대로 쓴다.

| 6절 자리 | 지금 Source 자리 | 비고 |
|---|---|---|
| `apps/web/lib/ad-unlock/config.ts` | `apps/web/server/ad-unlock/mode.ts` | 지금 꼴은 `{ mode: "pay"; unitPath: null } \| { mode: "ad"; unitPath: string }` 와 `monetizationConfig(env = process.env)`, `getMonetizationConfig()`. 칸 이름을 6절(`rewardedUnitPath`, 결제 갈래는 `{ mode: 'pay' }`)로 바꾸는 일은 TASK-1 몫이다 |
| `apps/web/lib/ad-unlock/ssv.ts` 의 `handleSsvCallback` | `apps/web/server/ad-unlock/handlers.ts` 185행 | 지금 꼴은 `handleSsvCallback(request: Request, deps: Partial<AdUnlockDeps>)` 이고 `{ body: SsvResponse; status }` 를 돌려준다. 꼴은 지금 것을 그대로 쓴다(시험이 이미 이 꼴로 부른다). 서명 확인은 `apps/web/server/ad-unlock/ssv.ts` |
| `AdUnlockStore` | `apps/web/server/ad-unlock/store.ts` 56행, 구현 `memory-store.ts`·`d1-store.ts`·`file-store.ts` | `AD_REWARD_COUNT_RETENTION_DAYS = 240` 이 이 파일에 있다. `AD_UNIT_MISMATCH_COUNT_COLUMNS` 도 이 파일에 둔다 |
| `d1/<다음 번호>_...sql` | `apps/web/migrations/0013_ad_unit_mismatch_counts.sql` | 지금 마지막 번호가 0012 다 |
| `apps/web/lib/ad-unlock/gpt-driver.ts` | `apps/web/components/ad-unlock/rewarded-ad.ts` | `RewardedAdDriver`·`gptRewardedAdDriver`·`GPT_SCRIPT_SRC` |
| `apps/web/components/consent/ConsentBanner.tsx` | `apps/web/components/analytics/ConsentBanner.tsx` | 지금 props 는 `{ messages, privacyHref, onChoose }` 이고 `ConsentProvider`(`apps/web/components/analytics/ConsentProvider.tsx`)가 안에서 배너를 그린다 |
| 루트 레이아웃 | `apps/web/app/[locale]/layout.tsx` | `ConsentProvider` 를 79행에서 그린다 |
| 처리방침 페이지 | `apps/web/app/[locale]/legal/[slug]/page.tsx`, 시험 진입점 `apps/web/components/legal/privacy-page-element.ts` 의 `privacyPageElement(locale)` | 광고 절 앞 선례: `apps/web/components/legal/PrivacyGa4Section.tsx` |
| 판 목록 | `apps/web/i18n/legal/editions.ts`(헬퍼)와 `apps/web/lib/legal.ts`·`apps/web/i18n/legal/KR.ko.json`·`GLOBAL.en.json`(판 본문) | `PRIVACY_AD_EDITION_DATE` 는 `editions.ts` 에 둔다 |
| 새 파일 `privacy.ts`·`consent-message.ts` | `apps/web/lib/ad-unlock/`(새 디렉토리) | 6절 경로 그대로 |
| 접속 나라 | `apps/web/lib/geo/access-country.ts`(헤더 `ACCESS_COUNTRY_HEADER`, 시험 나라 헤더), `apps/web/lib/geo/visitor.ts`(`cf-ipcountry`), `access-country-relay.ts`(내부 요청의 `cf.country` 는 Worker 자리라 relay 머리로 옮긴다) | 주(`cf.regionCode`)를 읽는 곳은 지금 없다 |
| 궁합 안내 줄 | `apps/web/i18n/ko/ui.json` 145행 `matchCtaNote`: 「링크를 보내면 상대는 생년월일만 넣으면 돼요 · 궁합 풀이 1,000원」 | 가격 조각을 뺀 앞부분이 UX-03 표 문구와 같다 |
| CSP | 없음(`apps/web` 에 Content-Security-Policy 문자열이 0건) | ADR 2.11 CSP 항목은 해당 없음 |
| 시험 도구 | `apps/web/test-support/ad-unlock.ts` | `createTestSsvSigner().signedQuery({ customData, transactionId, adUnit?, timestampMs? })` 가 이미 `adUnit` 을 받고 기본값은 `TEST_UNIT_PATH`(`/1234567/crossfate_test_rewarded`)다. `badSignatureQuery` 는 지금 `adUnit` 을 받지 않는다. `adModeEnv(mode: "pay" \| "ad" \| "unset")`, `AdUnlockScreenInput.mode` 도 같은 세 값이다 |

## 4. 고정 문구 (UX-01·02·03 3절 사본)

### UX-ad-open-global-i2-redo-01 (blob e355a63e)

| 자리 | 문구 |
|---|---|
| 분석 줄 설명(ko) | 분석 쿠키는 많이 쓰는 기능을 세는 데 써요. |
| 분석 허용 버튼(ko) | 분석 쿠키 허용 |
| 허용 안 함 버튼(ko, 두 줄 공통) | 허용 안 함 |
| 광고 줄 설명(ko) | 광고 쿠키는 광고를 보고 상세 풀이를 열 때 써요. |
| 광고 허용 버튼(ko) | 광고 쿠키 허용 |
| 처리방침 링크(ko) | 개인정보처리방침에서 자세히 보기 |
| 띠 이름(ko, 화면 읽기 프로그램) | 쿠키 동의 |
| 분석 줄 설명(en) | Analytics cookies count which features get used. |
| 분석 허용 버튼(en) | Allow analytics |
| 허용 안 함 버튼(en, 두 줄 공통) | Don't allow |
| 광고 줄 설명(en) | Ad cookies let an ad unlock a detailed reading. |
| 광고 허용 버튼(en) | Allow ad cookies |
| 처리방침 링크(en) | Details in our privacy policy |
| 띠 이름(en, 화면 읽기 프로그램) | Cookie consent |

UX-01 1절 요지: 두 줄의 버튼은 모두 조용한 테두리 버튼이고 주 행동 색을 쓰지 않는다. 고른 쪽은 `aria-pressed`. 두 줄을 다 고르면 띠가 닫히고 한 줄만 고르면 띠가 남는다(partial). 띠 높이는 폭 390 에서 화면 높이의 25% 아래. 폭 1280 은 최대 폭 640 한 단. 규제 지역에서는 광고 줄이 0개이고 Google 메시지가 떠 있는 동안 사이트 띠를 그리지 않는다. 분석만 묻는 띠(결제 모드, 켜기 준비가 빈 광고 모드, 규제 지역)는 UX-epic-20261102-05 의 띠와 문구 그대로다.

### UX-ad-open-global-i2-redo-02 (blob 6bb4e750)

| 자리 | 문구 |
|---|---|
| 제목(ko) | 개인정보처리방침 |
| 시행일(ko) | 시행일 2026년 12월 15일 |
| 바뀐 점(ko) | 이번 판에서 광고 절을 새로 더했습니다. |
| 절 제목(ko) | 광고(Google 광고 쿠키) |
| 소제목 광고 사업자(ko) | 광고 사업자 |
| 광고 사업자 문단(ko) | 광고를 보고 상세 풀이를 여는 기능은 Google LLC 의 Google Ad Manager 보상형 광고를 씁니다. 광고 요청과 광고 쿠키는 Google 이 처리합니다. |
| 소제목 목적(ko) | 광고 쿠키를 쓰는 목적 |
| 목적 문단(ko) | 보상형 광고를 보여 주고, 광고를 끝까지 봤는지 확인해 상세 풀이를 열고, Google 이 광고를 고르고 같은 광고가 나온 횟수를 세는 데 씁니다. 광고 쿠키를 허용한 브라우저에서만 광고를 불러옵니다. |
| 소제목 동의 바꾸기(ko) | 동의를 바꾸는 방법 |
| 동의 바꾸기 문단(ko) | 화면 아래 쿠키 선택 띠나 아래 「쿠키 선택 다시 열기」 버튼에서 광고 쿠키 허용을 언제든 바꿀 수 있습니다. 유럽경제지역·영국·스위스에서는 Google 동의 메시지의 옵션 관리에서 바꿉니다. 허용하지 않아도 기본 풀이는 그대로 볼 수 있습니다. |
| 다시 열기 버튼(ko) | 쿠키 선택 다시 열기 |
| 소제목 지역별 처리(ko) | 지역별 처리 |
| 지역별 처리 문단(ko) | 유럽경제지역·영국·스위스에서는 Google 동의 메시지에서 동의한 경우에만 맞춤형 광고가 나가고, 동의하지 않으면 비맞춤형 광고만 나갑니다. 미국 캘리포니아주·캐나다 퀘벡주에서 접속했거나 브라우저가 GPC(Global Privacy Control) 신호를 보내면 Google 에 데이터 처리 제한을 요청해 맞춤형 광고를 끕니다. 미국·캐나다에서 접속했는데 주를 알 수 없으면 데이터 처리 제한을 요청합니다. |
| 소제목 만 14세 미만(ko) | 만 14세 미만 결과 |
| 만 14세 미만 문단(ko) | 입력한 생년월일로 센 만 나이가 14세 미만인 결과의 광고 요청에는 아동 처리 신호를 걸고 맞춤형 광고를 끕니다. 궁합은 두 사람 가운데 한 사람이라도 만 14세 미만이면 그렇게 합니다. |
| 해석 단서(ko) | 지역마다 법 해석이 다를 수 있습니다. 이 절의 지역별 처리는 Google 의 게시자 안내를 근거로 적었습니다. |
| 제목(en) | Privacy policy |
| 시행일(en) | Effective December 15, 2026 |
| 바뀐 점(en) | This edition adds a section on ads. |
| 절 제목(en) | Ads (Google ad cookies) |
| 소제목 광고 사업자(en) | Who provides the ads |
| 광고 사업자 문단(en) | The watch-an-ad unlock uses rewarded ads from Google Ad Manager, a Google LLC service. Google handles the ad requests and ad cookies. |
| 소제목 목적(en) | Why we use ad cookies |
| 목적 문단(en) | To show a rewarded ad, confirm it was watched to the end so the detailed reading unlocks, and let Google pick ads and count how often an ad was shown. Ads load only in browsers that allow ad cookies. |
| 소제목 동의 바꾸기(en) | How to change your choice |
| 동의 바꾸기 문단(en) | Change it anytime in the cookie bar at the bottom of the screen or with the Reopen cookie choices button below. In the EEA, the UK and Switzerland, use Manage options in Google's consent message. Your basic reading stays open either way. |
| 다시 열기 버튼(en) | Reopen cookie choices |
| 소제목 지역별 처리(en) | Regional handling |
| 지역별 처리 문단(en) | In the EEA, the UK and Switzerland, personalized ads are shown only if you agree in Google's consent message; otherwise only non-personalized ads are shown. If you visit from California or Quebec, or your browser sends a Global Privacy Control (GPC) signal, we ask Google to restrict data processing and personalized ads are off. If you visit from the US or Canada and we can't tell the state or province, we ask for restricted processing too. |
| 소제목 만 14세 미만(en) | Results for children under 14 |
| 만 14세 미만 문단(en) | For a result whose birth date makes the person under 14 at the time of the ad request, the ad request carries Google's child-treatment signal and personalized ads are off. For a compatibility result, this applies if either person is under 14. |
| 해석 단서(en) | Laws are read differently from place to place. The regional handling in this section is based on Google's publisher guidance. |

시행일 줄의 날짜 2026년 12월 15일은 예시다. 실제 값은 `PRIVACY_AD_EDITION_DATE` 를 그 언어 꼴로 쓴 글이다(ADR 2.9).

### UX-ad-open-global-i2-redo-03 (blob 38171ed7)

| 자리 | 문구 |
|---|---|
| 궁합 안내 줄(ko, 가격 조각 없음) | 링크를 보내면 상대는 생년월일만 넣으면 돼요 |
| 궁합 안내 줄(en, 가격 조각 없음) | Send the link and they only need to enter their birth date |
| 광고 열기 안내(ko, 이어받음) | 광고 한 편을 끝까지 보면 이 상세 풀이가 이 브라우저에서 30일 동안 열려요. 광고를 보지 않아도 기본 풀이는 그대로 볼 수 있어요. |
| 광고 보고 열기 버튼(ko, 이어받음) | 광고 보고 열기 |
| 광고 보고 열기 버튼(en, 이어받음) | Watch an ad to unlock |

광고 모드에서 빼는 것: 「궁합 풀이 1,000원」 조각과 「한 사람만 결제하면 같은 링크로 둘 다 볼 수 있음」 줄.

## 5. UX Key (keys.md 사본, blob 6bc6ccd8)

| UXKEY | 화면 | 설명 |
|---|---|---|
| ux.epic_20261102.05.banner | 01 | 쿠키 동의 띠 전체(이어받음) |
| ux.epic_20261102.05.accept_button | 01 | 분석 쿠키 허용(이어받음). `data-sdlc-consent=accept` 그대로 |
| ux.epic_20261102.05.reject_button | 01 | 분석 쿠키 허용 안 함(이어받음) |
| ux.epic_20261102.05.privacy_link | 01 | 처리방침 링크(이어받음) |
| ux.ad_open_global_i2_redo.01.analytics_note | 01 | 분석 줄 한 줄 설명 |
| ux.ad_open_global_i2_redo.01.ad_item | 01 | 광고 동의 항목 줄. 규제 지역·결제 모드·켜기 준비가 빈 상태에서는 0개 |
| ux.ad_open_global_i2_redo.01.ad_note | 01 | 광고 줄 한 줄 설명 |
| ux.ad_open_global_i2_redo.01.ad_allow | 01 | 광고 쿠키 허용. `data-sdlc-ad-consent="accept"` |
| ux.ad_open_global_i2_redo.01.ad_deny | 01 | 광고 쿠키 허용 안 함. `data-sdlc-ad-consent="reject"` |
| ux.ad_open_global_i2_redo.02.edition_date | 02 | 처리방침 새 판 시행일 줄 |
| ux.ad_open_global_i2_redo.02.ad_section | 02 | 처리방침 광고 절 전체 |
| ux.ad_open_global_i2_redo.02.ad_vendor | 02 | 광고 사업자 문단 |
| ux.ad_open_global_i2_redo.02.ad_purpose | 02 | 목적 문단 |
| ux.ad_open_global_i2_redo.02.ad_consent_change | 02 | 동의 바꾸기 문단 |
| ux.ad_open_global_i2_redo.02.consent_reopen | 02 | 쿠키 선택 다시 열기 버튼(`button`) |
| ux.ad_open_global_i2_redo.02.ad_region | 02 | 지역별 처리 문단 |
| ux.ad_open_global_i2_redo.02.ad_age | 02 | 만 14세 미만 문단 |
| ux.ad_open_global.01.reward_card | 03 | 광고 열기 안내 카드(이어받음). 제외 대상 결과에서 0개 |
| ux.ad_open_global.01.reward_notice | 03 | 광고 열기 안내 문장(이어받음) |
| ux.ad_open_global.01.watch_button | 03 | 광고 보고 열기(이어받음) |
| ux.ad_open_global_i2_redo.03.match_hint | 03 | 궁합 안내 줄. 광고 모드에서 가격 조각 없음 |

## 6. 테스트 계획 N절 엔지니어 확인 요청 (사본, blob 1147c624)

TASK-0a 는 아래 여덟에 한 줄씩 답을 `impl/TASK-0a.md` 「판정 요약」 에 적는다. 3절 표가 이미 답한 것은 그대로 옮겨도 된다.

1. `ConsentBanner` 의 `showAdRow` 와 `ConsentProvider` 의 `adReady`·`adRegion` 을 루트 레이아웃이 요청에서 만드는 함수가 있는지. 있으면 TC-001·003·008 의 「배너 렌더」 를 그 함수로 바꾼다. 없으면 ADR-0062 2.2 규칙대로 시험이 계산한다(그때 TC-008 의 배너 단언은 `monetizationConfig` 판정만 본다).
2. 배너 광고 줄과 처리방침 광고 절 문구가 든 칸 이름(`apps/web/i18n/<locale>/` 의 `privacyAd.*` 와 배너 문구 칸). 알면 TC-001·005 머리에서 테스트 상수와 같은지 먼저 본다.
3. ko·en 처리방침 페이지 요소를 렌더하는 진입점(앞 에픽 시험이 쓰는 페이지 요소나 라우트 모듈). TC-005 가 쓴다.
4. 결제 확인 전 기록·무료 기간 기록이 있는 결과와 성별 없는 결과를 만드는 앞 에픽 시험 시드 이름. TC-009 가 쓴다.
5. `fakeRewardedAdDriver` 의 `privacy` 가 `prepare` 를 부를 때마다 한 원소를 남기는지(TC-003 의 `privacy.length === calls.length` 가 기댄다).
6. `installFakeTcfApi({ silent: true })` 가 `__tcfapi` 를 심되 응답을 보내지 않는지(TC-003 (다)).
7. `adUnlockScreenElement` 가 `region`·`gpc`·`nowMs`·`adConsent` 를 받아 서버 컴포넌트가 하는 지역·아동 판정을 거쳐 패널에 넘기는지(TC-002~004·008). 진입점이 생년월일을 결과 시드에서 읽는지도 적는다(TC-004).
8. `createTestSsvSigner().signedQuery`·`badSignatureQuery` 가 `adUnit` 인자를 받는지(TC-006). 이름이 다르면 그 이름으로 바꾼다.

S4a 가 정한 답의 방향(기본 갈래, TASK-0a 가 확정해 적는다):

- 1: 지금은 없다. TASK-0a 가 `apps/web/test-support/consent.ts` 에 `consentRootElement({ env, geo, adConsent, analyticsConsent, locale })` 를 만들어 시험의 「배너 렌더」 가 쓰게 한다. 그 함수는 `monetizationConfig(env).mode === 'ad'` 와 `resolveAdRegion(geo)` 로 `adReady`·`adRegion` 을 계산해 `ConsentProvider` 에 넘기고 측정 ID `'G-TEST1234'` 를 넘긴다. TASK-2 가 루트 레이아웃용 서버 함수를 만들면 이 도우미가 그 함수를 부르게 바꾼다(도우미 이름과 인자는 그대로).
- 2: 배너 문구는 `apps/web/components/analytics/messages.ts` 의 `getConsentMessages` 가 읽는 칸에 광고 줄 칸을, 처리방침 광고 절은 `apps/web/i18n/<locale>/` 의 `privacyAd.*` 칸을 둔다. 칸 이름은 TASK-0a 가 정해 판정 요약에 적고 값은 4절 문구 그대로 채운다.
- 3: `apps/web/components/legal/privacy-page-element.ts` 의 `privacyPageElement(locale)`.
- 4: TASK-0a 가 앞 에픽 인수 시험(`integration_test/acceptance/ad-open-global/`)과 `apps/web/server/ad-unlock/__tests__/` 에서 찾아 적는다.
- 5: 예. 6: 예. 8: `signedQuery` 는 이미 받는다. `badSignatureQuery` 에 선택 칸 `adUnit` 을 더한다.
- 7: TASK-0a 는 칸을 받아 두기만 한다. 서버 판정을 거쳐 패널에 넘기는 연결은 TASK-2 몫이다. 생년월일 출처는 TASK-0a 가 확인해 적는다.
