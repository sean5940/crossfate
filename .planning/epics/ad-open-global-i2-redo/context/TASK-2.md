# context TASK-2 — ad-open-global-i2-redo

TASK-2(브라우저 쪽: 배너 광고 줄·광고 동의 규칙·지역·GPC·아동 판정·Google 동의 메시지·GPT 개인정보 설정)가 따르는 정본 사본이다. 시그니처와 Source 자리, 고정 문구, Key 는 `context/TASK-0a.md` 2~5절이다. TC 원문(TC-001·002·003·004·008)과 회귀 보존 규칙은 `context/TASK-0d.md` 3·5절이다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0062-ad-switch-consent-regions.md | 2e63e9fd4b1d41cbe58eae45bbf1b07bb9dbd03c |
| decisions/uxdr/0057-consent-ad-item-regions.md | f2f63c87cd8d58ce538c7d5fae10f81438560c85 |
| epics/ad-open-global-i2-redo/prd.md | a66b43527f241f381fd695e4393070e09bdce343 |
| epics/ad-open-global-i2-redo/analytics-spec.md | 1245a7032101d848461722d0b8081b3236ef88dc |
| epics/ad-open-global-i2-redo/ux/screens/UX-ad-open-global-i2-redo-01.md | e355a63ed9e8efbe2571f356bce352f048a8e7c8 |

## 2. PRD 요구 (사본, blob a66b4352)

- REQ-ad-open-global-i2-redo-001: 광고 모드에서 규제 지역 밖 방문자에게 동의 배너를 보일 때 시스템은 분석 항목과 따로 고르는 「광고」 항목을 ko·en 으로 보여야 하고, 광고 항목을 거절했거나 아직 고르지 않은 브라우저에는 광고 스크립트(GPT)를 불러오지 않고 광고 열기 제안 자리에 광고 없음 대체 안내를 보이며 `reward_ad_unavailable` 을 `reason` = `no_consent` 로 보내야 하고, 광고 항목에 동의한 브라우저에는 광고 열기 제안을 보여야 한다.
- REQ-ad-open-global-i2-redo-002: 광고 모드에서 규제 지역 방문자일 때 시스템은 사이트 배너의 광고 항목 대신 Google Privacy & messaging 의 인증 동의 메시지를 보이고 그 메시지에서 동의하지 않은 브라우저의 광고 요청은 비맞춤형으로만 보내야 하며, 맞춤형 끔 지역 방문자나 GPC 신호가 켜진 브라우저일 때는 광고 요청 전에 GPT 개인정보 설정의 데이터 처리 제한(`restrictDataProcessing`)을 켜야 한다.
- REQ-ad-open-global-i2-redo-003: 광고 모드에서 광고 요청 시점에 입력 생년월일로 센 만 나이가 14세 미만인 개인 결과, 또는 두 사람 가운데 한 사람이라도 만 14세 미만인 궁합 결과의 광고를 요청할 때 시스템은 광고 요청 전에 GPT 개인정보 설정의 `tagForAgeTreatment` 를 1로 두고 비맞춤형 설정을 켜야 하며, 만 14세 이상 결과의 요청에는 아동 처리 신호를 걸지 않아야 한다.
- REQ-ad-open-global-i2-redo-006 의 앞 절(켜기 준비가 비면 배너 광고 줄과 광고 스크립트가 없다)은 TC-008 로 이 task 가 본다. 판정 함수는 TASK-1 이 만든다.
- PRD N절 가정: 규제 지역에서는 광고 동의를 Google 인증 동의 메시지 하나로만 묻고 사이트 배너에는 광고 항목을 두지 않는다. 인증 동의 메시지에서 동의하지 않은 경우는 비맞춤형이 나가므로 `no_consent` 가 아니다. 미국·캐나다 접속인데 주를 알 수 없으면 데이터 처리 제한을 건다. GPC 는 `navigator.globalPrivacyControl` 이 참이거나 요청 헤더 `Sec-GPC: 1` 이다. 만 나이는 광고 요청 시점 서버 날짜와 입력 생년월일로 세고 생일 당일은 그 나이다. 궁합은 두 사람 가운데 어린 쪽을 본다. Google 인증 동의 메시지나 광고 스크립트를 불러오지 못하면 형제 에픽의 unsupported 대체 안내로 받는다.

## 3. ADR-0062 2절 가운데 이 task 몫 (사본, blob 2e63e9fd)

### 2.2 규제 지역 밖 사이트 배너의 광고 줄(REQ-001, AC-001, UX-01)

- 저장은 ADR-0061 의 `ad_consent` 쿠키(`granted`·`denied`, 180일) 그대로다. 이름을 새로 짓지 않는다(ADR-0061 3절 리스크 행). 배너 광고 줄의 「허용」(`ux.ad_open_global_i2_redo.01.ad_allow`)·「거부」(`ad_deny`)가 `setAdConsent('granted'|'denied')` 를 부른다. 분석 줄은 ADR-0024 의 `analytics_consent` 그대로이고 두 줄은 따로 저장한다.
- 저장 확인: `setAdConsent` 가 `{ persisted: false }` 를 돌려주면 그 선택을 고르지 않은 것으로 본다(UX-01 저장 실패 상태). 메모리 대체 값을 두지 않는다. 광고는 준비하지 않는다(`no_consent`).
- 배너에 광고 줄을 보이는 조건: 2.1 판정이 광고 설정이고 지역이 `regulated` 가 아니다. 결제 모드·켜기 준비가 빈 상태·규제 지역에서는 배너가 지금(분석 줄 하나)과 같다(AC-006, AC-002 「광고 항목 0개」).
- 배너가 뜨는 때: 보이는 줄 가운데 하나라도 고르지 않았다(`null`). 이미 분석 줄을 고른 방문자에게도 광고 줄이 나타나면 배너가 다시 뜨고 고른 줄은 UX-01 의 「고른 상태」 로 보인다. 두 줄을 다 고르면 닫힌다. 서버는 루트 레이아웃에서 두 쿠키를 함께 읽어 `ConsentProvider` 의 처음 값으로 넘긴다. 그래서 둘 다 고른 방문자의 처음 HTML 에 배너가 없다.
- S6 스모크 속성 `data-sdlc-consent="accept"` 는 분석 줄 허용 버튼에만 남긴다(ADR-0024). 광고 줄 버튼에는 `data-sdlc-ad-consent="accept"|"reject"` 를 단다.
- 광고를 준비하는 자리(ADR-0061 패널 마운트)의 동의 규칙을 바꾼다. 규제 지역 밖에서는 `getAdConsent() === 'granted'` 일 때만 GPT 를 넣고 광고를 준비한다. `denied` 와 `null` 은 모두 GPT 요청 0건, 「광고 보고 열기」 0개, 대체 안내와 `reward_ad_unavailable`(`reason`=`no_consent`) 페이지 보기마다 한 번이다. ADR-0061 은 `null` 이면 비맞춤형으로 진행했는데 이 에픽이 그 규칙을 대신한다. 같은 페이지에서 배너로 `granted` 를 고르면 `subscribeAdConsent` 로 받아 그 자리에서 광고를 준비한다(새로고침 없이).
- 다시 열기 입구(UXDR-0057 N절 둘째 질문): 처리방침 광고 절의 「쿠키 선택 다시 열기」(`ux.ad_open_global_i2_redo.02.consent_reopen`)와 형제 에픽 대체 안내의 「동의 바꾸기」 는 같은 함수 `reopenConsentChoices()` 를 부른다. 규제 지역 밖이면 ADR-0024 `openConsentBanner()`, 규제 지역이면 2.4 의 Google 메시지 다시 열기다. 바닥 「쿠키 설정」 버튼(ADR-0024)도 이 함수로 바꾼다.

### 2.3 지역과 GPC 판정(REQ-002, AC-002)

- 지역은 서버가 요청마다 정한다. `resolveAdRegion({ country, subdivision })` 이 순수 함수로 `'regulated' | 'rdp' | 'other'` 를 낸다.
  - `regulated`: 유럽연합 27개국과 IS·LI·NO(유럽경제지역), GB, CH. 목록은 상수 `REGULATED_COUNTRIES` 하나다.
  - `rdp`: US 이면서 주가 `CA`, CA 이면서 주가 `QC`. 그리고 US·CA 인데 주를 알 수 없으면(PRD N절 「맞춤형을 덜 쓰는 쪽」) `rdp` 다.
  - 그 밖은 `other`. 나라를 알 수 없으면(`XX`·빈 값) `other` 다. 지금 결제 판정과 같은 처리다.
- 나라와 주의 출처: 지금 쓰는 `apps/web/lib/geo/` 의 접속 나라 판정 그대로다. 주는 `adGeoFromRequest(headers, cf)` 가 Workers 요청의 `cf.regionCode` 를 먼저 보고 없으면 요청 헤더 `cf-region-code` 를 본다. 둘 다 없으면 주를 알 수 없다. TASK-0a 가 지금 geo 모듈이 쓰는 헤더 이름을 N절 확인 항목에 적는다.
- GPC: 서버는 요청 헤더 `Sec-GPC: 1`, 브라우저는 `navigator.globalPrivacyControl === true` 가운데 하나라도 참이면 GPC 다. 서버 값은 패널 속성으로 넘기고 브라우저가 마운트 때 브라우저 값과 OR 한다.
- 지역 값은 루트 레이아웃이 한 번 정해 `ConsentProvider` 의 `adRegion` 으로 나누고 광고 패널은 서버 컴포넌트가 같은 값을 속성으로 받는다. 지역 값은 이벤트 매개변수에 싣지 않는다.

### 2.4 규제 지역의 Google 인증 동의 메시지(REQ-002, AC-002, UXDR-0057 N절 셋째 질문)

- 규제 지역이고 2.1 이 광고 설정이면 광고 패널이 마운트될 때 `loadConsentMessage(networkCode)` 가 Google Privacy & messaging 스크립트 `https://fundingchoicesmessages.google.com/i/<networkCode>?ers=1` 를 페이지에 한 번만 넣는다(모듈 단일 약속값). `networkCode` 는 `AD_REWARDED_UNIT_PATH` 의 첫 조각이다. 같은 페이지의 둘째 패널은 같은 약속값을 기다린다. 그래서 스크립트 요청은 1건이다(AC-002). 이 주소 꼴은 가정이고 운영 점검이 규제 지역 접속으로 확인한다(2.11, N절).
- 맞춤 여부는 TCF v2.2 `window.__tcfapi('addEventListener', 2, cb)` 로 읽는다. `eventStatus` 가 `tcloaded`·`useractioncomplete` 이고 `gdprApplies` 가 참일 때 `personalizedFromTcData(tcData)` 가 목적 1·3·4 동의와 Google 공급사(ID 755) 동의가 모두 있으면 참이다. 하나라도 없으면 비맞춤형이다. 5초 안에 응답이 없으면 비맞춤형으로 진행한다. 스크립트가 `onerror` 로 실패하면 광고를 준비하지 않고 형제 에픽 대체 안내 `unsupported` 다(PRD N절 네트워크 끊김).
- 규제 지역에서는 사이트 `ad_consent` 를 보지 않는다. 메시지에서 동의하지 않은 것은 `no_consent` 가 아니라 비맞춤형 광고다(PRD N절).
- 다시 열기는 `window.googlefc.callbackQueue.push(() => window.googlefc.showRevocationMessage())` 다. 스크립트가 아직 없으면(처리방침 페이지) `reopenConsentChoices()` 가 먼저 `loadConsentMessage` 로 넣은 뒤 부른다. 동의를 바꾸면 TCF `useractioncomplete` 로 다음 광고 준비부터 새 값을 쓴다.
- 시험은 `installFakeTcfApi({ personalized })` 가 `window.__tcfapi` 를 미리 심어 실제 스크립트 응답 대신 쓴다. 스크립트 요소는 `CONSENT_MESSAGE_SCRIPT_SELECTOR` 로 센다.

### 2.5 만 14세 미만 결과(REQ-003, AC-003)

- 서버가 결과 화면·상세 화면을 그릴 때 `childTreatmentFor(birthDates, nowMs)` 로 정한다. 날짜는 서버 시각의 한국 날짜(`kst_day` 와 같은 기준)다. 만 나이는 생년월일 다음 생일이 지날 때마다 1 오르고 생일 당일은 그 나이로 센다. 개인 결과는 그 사람 하나, 궁합은 두 사람 가운데 하나라도 14세 미만이면 참이다.
- 생년월일 자체는 브라우저로 넘기지 않는다. 패널 속성에는 참·거짓 하나만 간다.

### 2.6 GPT 개인정보 설정을 거는 순서(REQ-002·003, AC-002·003)

- `adPrivacySettings(input)` 순수 함수가 `GptPrivacySettings` 를 낸다.
  - `nonPersonalizedAds`: 아동이거나, 규제 지역에서 TCF 맞춤 동의가 없거나(응답 없음 포함) 참.
  - `restrictDataProcessing`: 지역이 `rdp` 이거나 GPC 면 참.
  - `tagForAgeTreatment`: 아동이면 1. 아니면 칸을 두지 않는다(설정하지 않음).
  - 셋 어디에도 해당하지 않는 `other` 지역 성인 결과는 `nonPersonalizedAds: false`, `restrictDataProcessing: false` 다(AC-002 마지막 문장). ADR-0037 드라이버의 「늘 `nonPersonalizedAds: true`」 를 이 함수가 대신한다.
- `RewardedAdDriver.prepare` 가 `privacy` 를 받아 `googletag.pubads().setPrivacySettings(privacy)` 를 보상형 슬롯 정의·`display` 보다 먼저 부른다. 그 앞에는 어떤 광고 요청도 없다. 패널은 지역·GPC·아동·TCF 값을 모두 얻은 뒤에 `prepare` 를 부른다.
- `fakeRewardedAdDriver` 는 `prepare` 가 받은 설정을 `privacy` 배열에 차례대로 남긴다. 기존 `calls`·`shows` 의 원소 꼴은 바꾸지 않는다. 그래서 `calls` 를 통째로 견주는 기존 시험이 깨지지 않는다.

### 2.12 지표 이벤트

새 이벤트는 없다. `reward_offer_view`·`reward_ad_start`·`reward_ad_granted`·`reward_ad_unavailable` 은 ADR-0037·0061 정의 그대로다. 바뀌는 것은 하나다. 규제 지역 밖 `ad_consent` 가 `null` 인 브라우저도 `no_consent` 로 센다. 측정 ID 는 `release.json` 의 `analytics.measurement_env`(`GA4_MEASUREMENT_ID`)로 빌드 때 받는다. 동의 전에는 GA4 를 부르지 않는다(ADR-0024). 광고 동의는 GA4 전송 조건을 바꾸지 않는다.

### 3절 Risks 가운데 이 task 몫 (사본)

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 동의 메시지 스크립트 주소 꼴이 틀렸다 | 규제 지역에서 스크립트 실패로 `unsupported` 만 본다 | 운영 점검 7과 `reward_ad_unavailable` 의 `reason`·나라 몫 |
| `cf.regionCode` 가 비어 미국·캐나다 전체가 `rdp` 가 된다 | 맞춤형이 덜 나가 수익이 준다. 동의 측면은 안전 쪽 | 운영 점검에서 US 접속 한 번의 판정 로그 |

## 4. UXDR-0057 결정 (사본, blob f2f63c87)

규제 지역 밖 광고 모드의 쿠키 동의 띠는 분석 줄과 광고 줄 두 줄을 같은 무게의 허용·허용 안 함 버튼으로 쌓고, 규제 지역은 사이트 띠에서 광고 줄을 빼고 Google 인증 동의 메시지 하나로만 광고 동의를 묻는다.

- 두 줄 모두 조용한 테두리 버튼이다. 주 행동 색은 띠에 쓰지 않는다. 고른 쪽만 눌린 표시를 한다. 두 줄을 다 고르면 띠가 닫힌다(UX-ad-open-global-i2-redo-01).
- 광고 줄을 고르기 전과 거절은 같다. 광고 스크립트를 부르지 않고 형제 에픽의 광고 동의 없음 대체 안내를 쓴다.
- 결제 모드와 켜기 준비 설정이 빈 광고 모드에서는 기존 띠를 그대로 둔다.
- 색·글꼴·여백·반경은 Product DESIGN.md 토큰만 썼다. DESIGN.md 는 바꾸지 않았다.
- 분석 허용 버튼과 기존 Key, `data-sdlc-consent="accept"` 가 그대로라 S6 스모크와 앞 에픽 시험이 깨지지 않는다.

UX-01 의 상태별 명세(default·partial·regulated·en, 저장 실패는 고르지 않은 것과 같다)는 `context/TASK-0a.md` 4절 요지와 아래다.

- default: 규제 지역 밖 광고 모드, 두 줄 모두 고르기 전. 결과 화면의 광고 열기 안내 카드 자리에는 광고 동의 없음 대체 안내가 놓이고 「광고 보고 열기」 버튼은 0개다. 네 버튼 모두 눌리지 않은 표시다.
- partial: 분석 줄만 고른 상태. 그 버튼만 눌린 표시이고 띠가 남는다. 광고 스크립트 요청은 0건이다.
- regulated: 사이트 띠의 광고 줄은 0개이고 Google 인증 동의 메시지 스크립트 요청이 1건 나간다. 메시지가 떠 있는 동안 사이트 띠는 그리지 않는다. 메시지를 닫은 뒤 사이트 띠는 분석 줄만 보인다. 메시지에서 동의하지 않아도 광고 열기 제안은 보이고 광고는 비맞춤형으로 요청된다.
- 폭 1280: 띠 안 내용은 한 단, 최대 폭 640, 본문과 같은 왼쪽 기준선. 두 줄은 세로로 쌓고 각 줄의 두 버튼만 가로로 놓는다. 띠 높이는 폭 390 에서 화면 높이의 25% 아래.

## 5. analytics-spec 요지 (사본, blob 1245a703)

- 네 이벤트 이름·매개변수·발생 시점은 앞 에픽 그대로다. 매개변수에 결과 ID·생년월일·나이·지역 판정·GPC 여부를 담지 않는다.
- EVT-04 `reward_ad_unavailable`(`product`·`locale`·`reason`): `no_consent` 는 규제 지역 밖에서 광고 항목을 거절했거나 고르지 않아 광고 스크립트를 부르지 않은 경우다. `unsupported` 는 광고 스크립트나 Google 동의 메시지 스크립트를 불러오지 못한 경우다. 규제 지역에서 동의 메시지에 동의하지 않은 것은 이 이벤트가 아니다.
- EVT-01 `reward_offer_view`: 광고 동의가 없어 대체 안내만 보인 페이지 보기에는 나지 않는다. 규제 지역에서 비맞춤형으로 준비된 광고도 버튼이 보이면 난다.
- 광고 항목 동의(`ad_consent`)와 규제 지역의 Google 동의 메시지는 광고를 준비할지와 맞춤 여부만 정한다. GA4 전송 조건은 바꾸지 않는다.
