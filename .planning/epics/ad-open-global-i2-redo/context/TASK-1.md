# context TASK-1 — ad-open-global-i2-redo

TASK-1(서버 쪽: 켜기 준비 설정·점검 모드·SSV 광고 단위 대조·불일치 건수·처리방침 광고 절·결과 화면 문구 확정·운영 점검 절차서)이 따르는 정본 사본이다. 시그니처와 Source 자리, 고정 문구, Key 는 `context/TASK-0a.md` 2~5절이다. TC 원문(TC-005·006·007·009·010)과 회귀 보존 규칙은 `context/TASK-0d.md` 3·5절이다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0062-ad-switch-consent-regions.md | 2e63e9fd4b1d41cbe58eae45bbf1b07bb9dbd03c |
| epics/ad-open-global-i2-redo/prd.md | a66b43527f241f381fd695e4393070e09bdce343 |
| epics/ad-open-global-i2-redo/ux/screens/UX-ad-open-global-i2-redo-02.md | 6bb4e750c7a1b374d04cdb28a3888fadb2978fe7 |
| epics/ad-open-global-i2-redo/ux/screens/UX-ad-open-global-i2-redo-03.md | 38171ed782a395b92fd41a81642ae8b36f473d74 |

## 2. PRD 요구 (사본, blob a66b4352)

- REQ-ad-open-global-i2-redo-004: 방문자가 ko·en 개인정보처리방침을 열 때 시스템은 시행일이 적힌 새 판에 광고 사업자(Google)와 광고 쿠키를 쓰는 목적, 광고 항목 동의를 바꾸는 방법, 규제 지역·맞춤형 끔 지역·GPC 브라우저의 비맞춤형 처리, 만 14세 미만 결과의 아동 처리 신호를 보여야 한다.
- REQ-ad-open-global-i2-redo-005: 서버가 서명이 맞는 SSV 콜백을 받을 때 시스템은 콜백의 `ad_unit` 값이 서버 설정의 우리 보상형 광고 단위 ID 와 같을 때만 그 요청의 상세를 열고 보상 건수를 세야 하며, 다르면 열기 기록과 보상 건수를 바꾸지 않고 날짜별 광고 단위 불일치 건수만 개인 식별 값 없이 1 늘려야 한다.
- REQ-ad-open-global-i2-redo-006: 모드 설정 값이 광고 모드여도 보상형 광고 단위 ID 와 SSV 확인 설정 가운데 하나라도 비어 있으면 시스템은 결제 모드와 같은 화면을 보이고 광고 스크립트를 불러오지 않아야 하며, 운영자는 실제 Ad Manager 계정의 광고 단위와 SSV 주소를 연결한 뒤 운영 점검 절차서대로 실제 광고 한 편의 SSV 콜백이 열기로 이어지는 것을 확인한 다음에만 스위치를 켜야 한다.
- REQ-ad-open-global-i2-redo-007: 광고 모드에서 결과 화면을 보일 때 시스템은 궁합 안내 줄의 가격 조각과 궁합 「받는 것」 의 결제 안내 줄을 보이지 않아야 하고, 결제 확인 전 기록이나 무료 기간 기록이 있는 결과와 성별 없는 결과에는 광고 열기 안내 카드를 두지 않고 지금 화면 그대로 보여야 한다.
- AC-004~008 문장은 `context/TASK-0d.md` 의 TC 가 그대로 옮겼다. AC-008: 운영 배포 뒤 운영자가 운영 점검 절차서대로 실제 Ad Manager 광고 단위 ID 와 SSV 주소를 운영 설정에 넣고 실제 보상형 광고 한 편을 끝까지 보면 서버 기록에 `ad_unit` 이 일치한 SSV 콜백 1건과 보상 건수 1이 남고 상세 본문이 보이며, 이 확인 기록이 절차서에 남은 날짜 이후에만 운영 모드 설정 값이 광고 모드로 바뀐다.
- PRD N절 가정: SSV 쿼리 이름은 공개 문서가 없어 앱 꼴(`ad_unit`·`key_id`·`signature`·`transaction_id`)을 가정한다. 실제 꼴이 다르면 AC-008 운영 점검에서 드러나고 스위치를 켜지 않는다. Ad Manager 계정은 무료 경로로 얻는다고 가정하고 얻지 못하면 켜기 준비 설정이 비어 결제 모드로 돈다. 판정 기간은 AC-008 이 끝나 스위치를 켠 날부터 센다. 판정 전 기준선(운영 GA4 지난 4주 `checkout_view`·`purchase_button_click`, 언어별 결과 화면 세션)은 절차서에 함께 적는다. 12월~1월에 켜면 신년 운세 수요로 값이 부풀 수 있어 판정 기록에 켠 날짜를 함께 적는다.

## 3. ADR-0062 2절 가운데 이 task 몫 (사본, blob 2e63e9fd)

### 2.1 켜기 준비 설정과 모드(REQ-006, AC-006·008)

- 환경 값 셋을 본다. 값은 문서·코드에 적지 않는다.
  - `MONETIZATION_MODE`: `pay`·`ad`·`ad_check`. 그 밖·빈 값은 `pay` 다(ADR-0037 그대로, `ad_check` 를 더한다).
  - `AD_REWARDED_UNIT_PATH`: GPT 광고 단위 경로. 꼴은 ADR-0037 그대로 `/^\/[0-9]+(\/[A-Za-z0-9_.-]+)+$/`.
  - `AD_SSV_AD_UNIT`(새 값, 이 에픽의 「SSV 확인 설정」): SSV 콜백의 `ad_unit` 쿼리가 가져야 할 값. 꼴은 `/^[A-Za-z0-9_./-]{1,200}$/`. 실제 값은 운영 점검이 실제 콜백에서 읽어 넣는다(2.11). 웹 SSV 쿼리 꼴이 공개 문서에 없어서다(PRD N절).
  - `AD_OPS_CHECK_KEY`(새 비밀, `ad_check` 에서만 쓴다): 32자 이상. Workers 비밀(`wrangler secret put`)로 넣고 등록 주체는 운영자다.
- `monetizationConfig(env, opsCookie?)` 판정:
  - 모드가 `ad` 이고 두 광고 값이 꼴에 맞으면 `{ mode: 'ad', rewardedUnitPath, ssvAdUnit }`.
  - 모드가 `ad_check` 이고 두 광고 값이 꼴에 맞고 요청 쿠키 `ad_ops_check` 가 `AD_OPS_CHECK_KEY` 와 같으면(상수 시간 비교) 위와 같은 광고 설정이다. 쿠키가 없거나 다르면 `pay`.
  - 그 밖은 모두 `{ mode: 'pay' }`. 두 광고 값 가운데 하나라도 비거나 꼴이 틀리면 `ad` 여도 `pay` 다. 이때 결과·상세 화면은 결제 모드 기준 화면과 같고 배너에 광고 줄이 없으며 GPT·동의 메시지 스크립트를 넣지 않는다(AC-006).
- `ad_check` 는 운영 점검 전용이다. 점검 쿠키를 든 운영자 브라우저 하나만 광고 모드로 보이고 나머지 방문자는 결제 모드다. 그래서 AC-008 의 「운영 사이트에서 실제 광고 한 편」 을 스위치(`ad`)를 켜기 전에 확인할 수 있다. 운영자는 쿠키를 개발자 도구로 직접 넣는다. 주소 쿼리로 받지 않는다(접근 로그에 남지 않게).
- SSV 처리기(`handleSsvCallback`)도 같은 `monetizationConfig(env)` 로 판정하되 콜백에는 쿠키가 없으므로 `ad_check` 를 광고 설정으로 본다(두 광고 값이 맞을 때). 점검 중 실제 콜백이 열기로 이어져야 해서다. 결제 모드(두 값이 비었거나 `pay`)이면 콜백은 서명과 상관없이 `{ status: 'ignored' }` 이고 아무것도 세지 않는다.

### 2.7 SSV `ad_unit` 대조와 불일치 건수(REQ-005, AC-005)

- `handleSsvCallback` 순서: `parseSsvQuery` → `verifySsvCallback`(서명) → **새 단계** `adUnit === config.ssvAdUnit` 대조 → 기존 요청 찾기·`grant`. 대조는 공백을 다듬지 않은 문자열 일치다.
- 다르면 `ad_unlock_requests`·`ad_unlocks`·`ad_reward_counts` 를 건드리지 않고 `store.countAdUnitMismatch(kstDay(now))` 로 그날 건수를 1 올린 뒤 HTTP 200 `{ status: 'ignored' }` 다. Google 이 다시 보내지 않게 200 이다. 세기가 실패해도 응답은 같고 오류를 로그에 남긴다.
- 서명이 틀린 콜백은 지금처럼 `bad_signature` 이고 불일치 건수를 세지 않는다. 서명 안의 값만 센다.
- `SsvResponse` 꼴은 바꾸지 않는다. 기존 `ignored` 를 쓴다. 응답을 통째로 견주는 기존 시험에 필수 칸이 생기지 않는다.
- D1 마이그레이션 하나를 더한다: `ad_unit_mismatch_counts(kst_day TEXT PRIMARY KEY, mismatch_count INTEGER NOT NULL DEFAULT 0)`, 올리기는 `INSERT … ON CONFLICT(kst_day) DO UPDATE SET mismatch_count = mismatch_count + 1`. 칸은 둘뿐이고 개인 식별 값(요청 ID·거래 ID·키 ID·주소)을 두지 않는다. 상수 `AD_UNIT_MISMATCH_COUNT_COLUMNS` 가 시험의 정본이다(AC-005).
- 보관은 `ad_reward_counts` 와 같은 240일(`AD_REWARD_COUNT_RETENTION_DAYS`)이고 같은 지우기 작업이 함께 지운다. 판정 상한 112일과 한 번 연장(84일)을 덮는다.

### 2.8 광고 모드 결과 화면(REQ-007, AC-007, UX-03, UXDR-0057 N절 넷째 질문)

- ADR-0037 TASK-3 구현(discoveries.md)대로 확정한다. `resolveMonetizationSlot` 이 광고 갈래를 고를 때 궁합 안내 줄은 가격 조각을 뺀 문구(`ux.ad_open_global_i2_redo.03.match_hint`, ko 「링크를 보내면 상대는 생년월일만 넣으면 돼요」, en 「Send the link and they only need to enter their birth date」)이고 궁합 「받는 것」 의 마지막 결제 안내 줄은 그리지 않는다.
- 지금 코드 문구가 UX-03 표와 다르면 지금 문구에서 가격 조각만 뺀 값으로 UX-03 3절과 맞춘다(UX-03 N절). 그 경우 구현 task 가 차이를 discoveries 에 적는다.
- 결제 확인 전 기록·무료 기간 기록·성별 없는 결과는 광고 갈래에서 빼고 결제 모드와 같은 슬롯을 낸다. 결과 화면으로 되돌아오는 주소 이동(`redirect`·`router.replace`)을 두지 않는다.

### 2.9 처리방침 새 판(REQ-004, AC-004, UX-02, UXDR-0057 N절 다섯째 질문)

- `apps/web/i18n/legal/editions.ts` 의 처리방침 판 목록에 새 판 하나를 더한다. 시행일은 상수 `PRIVACY_AD_EDITION_DATE`(`YYYY-MM-DD`)이고 값은 이 판이 운영에 나가는 배포 날이다. 배포 PR 에서 정한다. 시안의 2026-12-15 는 예시다. 개정 공지는 판 목록의 기존 방식(바뀐 점 한 줄)을 그대로 쓴다.
- `PrivacyAdSection` 하나를 ko·en 처리방침 머리 아래, 기존 본문 앞에 끼운다(UX-02 1절). 기존 본문 파일의 글은 바꾸지 않는다. Key 는 UX-02 4절 그대로이고 문구는 `apps/web/i18n/<locale>/` 의 `privacyAd.*` 키다.
- 「쿠키 선택 다시 열기」 는 2.2 의 `reopenConsentChoices()` 를 부르는 `button` 이다. 처리방침 페이지는 루트 레이아웃의 `adRegion` 을 `useAdRegion()` 으로 읽는다.

### 2.10 발견 목록 결정(PRD N절)

- 없는 결과에 광고 열기를 요청하면 403 그대로다. 시험 기대값도 403 이다.
- `AdOpenedDetail` 의 결과 ID 칸 이름은 이미 들어간 필수 칸 `subjectId` 그대로다.
- 광고 진입점 시험 입력(`AdUnlockScreenInput`)의 해외 결제 칸은 ADR-0037 의 `country`·`salesOpen` 그대로 쓰고 US 시험은 `salesOpen` 을 명시해 넘긴다. 새 칸을 만들지 않는다.
- 키 목록을 받지 못하면 500 으로 답해 Google 재시도에 맡기는 선택은 그대로다.

### 2.11 운영 점검과 스위치(AC-008)

절차서 자리는 Source `.planning/epics/ad-open-global-i2-redo/ops-check.md` 다. ADR-0037 2.11 배포 점검표의 다음 판으로 쓴다. 항목은 차례대로 아래와 같다.

1. Ad Manager 계정과 보상형 광고 단위를 만든다(A-ad-open-global-i2-redo-09). 계정을 얻지 못하면 여기서 멈추고 `pay` 그대로 둔다.
2. 광고 단위의 SSV 주소를 `https://<운영 도메인>/api/ad-unlock/ssv` 로 둔다.
3. Privacy & messaging 에서 유럽 규정 메시지를 게시한다. 미국 주 메시지는 쓰지 않는다(2.6 이 직접 건다).
4. D1 마이그레이션을 운영에 적용한다(저장소 스크립트 `d1:remote`).
5. 운영 변수 `AD_REWARDED_UNIT_PATH` 와 비밀 `AD_OPS_CHECK_KEY` 를 넣고 `MONETIZATION_MODE=ad_check` 로 배포한다. `AD_SSV_AD_UNIT` 은 아직 비어 있으므로 점검 브라우저도 결제 모드다. 운영자가 광고 단위 화면의 ID 를 `AD_SSV_AD_UNIT` 에 넣고 다시 배포한다.
6. 점검 쿠키를 넣은 브라우저로 ko·en 상세 화면에서 실제 광고 한 편을 끝까지 본다. 서버 기록에 `ad_unit` 이 일치한 콜백 1건과 `ad_reward_counts` 1, 상세 본문이 보여야 한다. 불일치 건수가 늘었으면 콜백의 실제 `ad_unit` 값과 쿼리 이름을 적고 `AD_SSV_AD_UNIT` 을 바로잡은 뒤 6을 다시 한다. 쿼리 꼴 자체가 앱 꼴과 다르면 스위치를 켜지 않고 상류 결함으로 올린다.
7. 규제 지역 접속(사람이 쓸 수 있으면 VPN)으로 동의 메시지 스크립트가 1건 나가고 메시지가 뜨는지 본다. 보지 못했으면 못 봤다고 적는다.
8. 판정 기준선(운영 GA4 지난 4주 `checkout_view`·`purchase_button_click`, 언어별 결과 화면 세션)을 적는다.
9. 확인 날짜를 절차서에 적은 뒤에만 `MONETIZATION_MODE=ad` 로 배포한다. 켠 날짜가 판정 기간 시작일이다. 12월~1월이면 신년 수요 표시를 함께 적는다.

운영(스위치를 켠 뒤):

- 되돌리기: `MONETIZATION_MODE=pay` 로 다시 배포한다. 구매 기록·광고 열기 기록은 그대로이고 이미 연 상세는 열린 채다(ADR-0037).
- 관측: 운영자가 날마다 `ad_unit_mismatch_counts` 그날 값을 본다. 3을 넘으면 그날 `pay` 로 되돌린다. 광고 계정의 무효 트래픽·정책 경고도 같다(hypothesis 3절 조기 중단). 대체 안내 비율 조기 중단은 criteria.json 이 본다.
- CSP 가 있으면 `script-src`·`connect-src`·`frame-src` 에 `https://fundingchoicesmessages.google.com` 과 GPT 가 쓰는 Google 광고 도메인을 더한다. TASK-0a 가 CSP 유무를 N절에 적는다. (S4a 확인: 지금 `apps/web` 에 CSP 가 없다. 이 항목은 해당 없음이다.)

### 3절 Risks (사본)

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 웹 SSV 쿼리 이름이 앱 꼴(`ad_unit`·`key_id`·`signature`·`transaction_id`)과 다르다 | 모든 콜백이 `invalid_input` 이거나 불일치라 열기가 안 된다 | 운영 점검 6. 켜기 전에 드러나고 `pay` 로 남는다 |
| 점검 쿠키 값이 새어 다른 브라우저가 점검 모드가 된다 | 그 브라우저만 광고 모드다. 위조 열기는 서명·대조가 막는다 | 점검을 마치면 `AD_OPS_CHECK_KEY` 를 바꾸거나 지운다 |
| 불일치 콜백이 하루 3건을 넘는다 | 위조 시도 신호 | 2.11 일일 확인 |

## 4. 7절 CI 체크

`context/TASK-0d.md` 6절과 같다. 게이트 테스트 명령은 `--exclude '**/acceptance/**'` 로 인수 시험을 뺀다.
