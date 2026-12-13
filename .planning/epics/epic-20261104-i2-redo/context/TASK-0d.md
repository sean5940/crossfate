# TASK-0d 사본: 테스트 계획 1·2·4·5절 원문

S4a 가 워커용으로 옮긴 사본이다. 워커는 Product 저장소를 읽지 못한다. 아래 인용은 원문 그대로다. TASK-1·TASK-2 도 TC 원문을 이 사본에서 읽는다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| epics/epic-20261104-i2-redo/test-plan.md | 7bf8d0273dbbba511d7f195a68eb9129b12ea597 |

배정: TC-001~004 는 TASK-1, TC-005·006·009 는 TASK-1, TC-007·008(`baseline: green`)은 TASK-1, TC-010 은 TASK-2 의 `tested-by` 다. 작성은 모두 TASK-0d(`authors`)다. TC-011 은 device_manual(`phase: post_deploy`)이라 시험 코드가 없다.

## 2. 테스트 계획 1절 범위와 전략 (원문)

> 이 계획이 막으려는 결함은 넷이다.
>
> 1. 앱 키가 있고 SDK 가 준비됐는데 세 공유 상자(잠긴 궁합·연 궁합·결과)에 카카오톡 버튼이 없거나 둘 이상인 일(REQ-epic-20261104-i2-redo-001).
> 2. 카카오 공유가 지금 화면 주소가 아닌 값(쿼리·해시가 붙은 주소, 생년월일)을 싣거나, 키가 없거나 SDK 가 실패했는데 카카오톡 버튼이 남거나 다른 수단이 깨지는 일(REQ-epic-20261104-i2-redo-002).
> 3. 같은 초대·같은 입력의 두 번째 제출이 궁합 행을 하나 더 만들거나 `invite_submit` 을 한 번 더 보내는 일, 반대로 다른 입력이나 실패 뒤 다시 낸 제출을 막는 일(REQ-epic-20261104-i2-redo-003).
> 4. 이 변경 뒤 공유 상자·초대 제출·초대 화면 HTML 골든을 단언하는 앞 에픽 인수 시험이 red 로 남는 일(REQ-epic-20261104-i2-redo-004).
>
> 그래서 카카오 SDK 적재·버튼 그리기·누름·GA4 이벤트·초대 폼의 꺼짐과 알림은 jsdom 에서 렌더하는 widget TC 로, 초대 제출 서버 처리와 저장소 행 수는 시험 D1(`sqliteD1()`)에 부르는 integration TC 로, 앞 에픽 인수 시험의 통과는 같은 vitest 를 자식 프로세스로 돌려 JSON 리포트를 읽는 integration TC 로 본다. 실제 카카오 SDK·운영 앱 키·카카오 콘솔 도메인 등록으로 공유 창이 열리는지는 운영 Worker 비밀이 들어간 뒤에만 볼 수 있어 `phase: post_deploy` device_manual TC 하나로 둔다(ADR-0060 2.4).
>
> | oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR-0060 6절과 그 절이 가리키는 앞 에픽 ADR) |
> |---|---|---|
> | widget | jsdom 에서 페이지 시험 진입점·컴포넌트를 `@testing-library/react` 로 렌더하고 하이드레이션 뒤 효과를 기다린 다음 `[data-ux-key="..."]`·`aria-*`·`disabled`·공유 대역 기록·GA4 대역 호출을 본다 | `useKakaoShare`·`KakaoShareStatus`·`KAKAO_SDK_VERSION`·`KAKAO_SDK_INTEGRITY`·`KAKAO_SDK_TIMEOUT_MS`·`KakaoShareArgs`·`ShareBar`·`MatchShareBox`·`InviteFormClient`(`InviteSubmitResult`), test-support `captureOutgoingShares`(`kakao` 옵션, `kakaoCalls`)·`KAKAO_TEST_JS_KEY`·`withKakaoKeyForTest`·`inviteClientElementForTest`, ADR-0029 6절 `lockedMatchPageElement`·`invitePageElement`·`seedInviteForTest`·`submitInviteFormForTest`·`seedPurchaseForTest`·`matchShareUrl`, ADR-0016 `resultPageElement`·`creatorCookieHeader`, ADR-0034 `tagShareUrl`·`stripShareTag`, ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`trackEvent` |
> | integration | Node 환경에서 순수 함수·서버 처리·시험 진입점을 부르고 반환값·저장소 행 수·자식 시험 리포트를 본다 | `kakaoJsKey`·`kakaoShareArgs`·`inviteInputKey`, test-support `inviteMatchCountForTest`, ADR-0029 6절 `submitInviteFormForTest`(`FormStoreMode` `'ok'`·`'fail'`)·`seedInviteForTest` |
> | device_manual | 운영 배포 뒤 사람이 운영 궁합·결과 화면에서 실제 카카오톡 공유를 해 보고 `sdlc sign` 으로 서명한다 | 없음 |
>
> 공통 규칙:
>
> - Key 상수: 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 상수로 두고 쓴다. `KAKAO_MATCH` = `ux.epic_20261104.07.share_kakao`, `KAKAO_RESULT` = `ux.epic_20261104_i2_redo.02.share_kakao`, `SUBMIT_ERROR` = `ux.epic_20261104_i2_redo.03.submit_error`. 앞 에픽 Key 는 글자 그대로 쓴다: 궁합 상자 `ux.epic_20261104.07.share_box`·`share_copy`·`share_native`, 지금 궁합 주소 `ux.epic_20261115_2.02.share_url`, 결과 상자 `ux.epic_20261115_2.01.share_box`·`share_button`·`copy_button`, 초대 폼 `ux.epic_20261104.06.invite_form`·`birth_field`·`submit_button`.
> - 출생 입력 픽스처: epic-20261104 테스트 계획 1절의 P1·P2·P3 를 그대로 쓴다(P1 `1990-05-17` `08:30` 서울 `별빛테스트`, P2 `1985-11-03` 시각 없음 서울, P3 `2001-02-03` `23:40` 부산 `QA두번째`). P2′ 는 P2 에서 생년월일만 `1985-11-04` 로 바꾼 값이다.
> - 초대·궁합 픽스처: 초대는 `seedInviteForTest('ko', P1 결과 id)`, 잠긴 궁합은 그 초대에 `submitInviteFormForTest({ locale: 'ko', inviteId, values: P2, store: 'ok' })` 의 `outcome.path` 궁합 id, 연 궁합은 그 궁합에 `seedPurchaseForTest('match-deep', 궁합 id, { confirmed: true, openedAt: 시각 })` 다. 결과 화면은 P1 결과를 결과를 만든 브라우저 문맥(`creatorCookieHeader([P1 결과 id])`)으로 `resultPageElement` 에 렌더한다. 픽스처를 만든 뒤 `outcome.ok` 가 true 인지 먼저 단언한다.
> - 카카오 문맥: 「키 있음·SDK 준비」 는 `captureOutgoingShares(window, { kakao: 'ready' })` 다(대역과 `KAKAO_TEST_JS_KEY` 를 함께 넣는다, ADR-0060 6절). 「키 없음」 은 그 뒤 `withKakaoKeyForTest(null)` 을 더 부른 문맥이다. 「스크립트 오류」·「초기화 예외」·「SDK 없음」 은 `kakao` 옵션 `'script_error'`·`'init_throws'`·`'absent'` 다. TC 머리에서 서버 쪽 `kakaoJsKey()` 가 기대한 값(시험 키나 null)을 내는지 먼저 단언한다(문맥이 거짓으로 만들어져 늘 통과하는 일을 막는다). 끝에서 `restore()` 와 `withKakaoKeyForTest` 가 돌려준 되돌리기를 부른다.
> - 카카오 상태 기다리기: 버튼이 「없다」 를 단언하기 전에 같은 문맥에서 `renderHook(() => useKakaoShare(<그 문맥의 키>))` 의 `status` 가 `pending` 이 아닌 값(`ready` 나 `unavailable`)이 될 때까지 `waitFor` 로 기다린다. `'absent'` 문맥은 `vi.useFakeTimers()` 로 `KAKAO_SDK_TIMEOUT_MS + 1` 만큼 시간을 넘긴다. 버튼이 「있다」 는 `findBy…` 로 기다린다.
> - GA4 대역: epic-20261104 테스트 계획 1절 「GA4 대역」 그대로다(`resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted' | 'denied', measurementId: 'G-TEST1234', callbackDelayMs: 0 })`, `calls` 가운데 `command === 'event'` 를 센다, 기본 칸을 뺀 키가 사용자 정의 매개변수). 거짓 통과를 막는 첫 `trackEvent` 단언도 같다.
> - 관찰자 대역: epic-20261104 테스트 계획 1절 「관찰자 대역」 그대로다(`fire(target, { isIntersecting, intersectionRatio })`).
> - 이동 대역: `location.assign` 을 호출 인자를 기록하고 실제로 이동하지 않는 대역으로 바꾼다. 이동이 막힌 브라우저와 같은 꼴이다.
> - 생년월일 노출 검사 문자열: `1990-05-17`·`19900517`·`1985-11-03`·`19851103`·`08:30`·`별빛테스트`. 「어디에도 없다」 는 대상 값을 `JSON.stringify` 한 문자열에 이 문자열이 0번 나온다는 뜻이다.
> - 문구: 판정의 정본은 화면 명세 3절이다. 문구를 견주는 TC 는 그 TC 안에서 명세 문구를 상수로 둔다. 파일 머리에서 여러 TC 가 함께 쓰는 단언(다른 task 가 채울 상수·메시지 값)을 두지 않는다. 한 TC 의 green 이 다른 task 의 산출물에 묶이지 않게 하기 위해서다.
> - `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.

## 3. 테스트 계획 2절 테스트 케이스 (원문)

> ### TC-epic-20261104-i2-redo-001 키가 있고 SDK 가 준비되면 세 공유 상자에 카카오톡 버튼이 하나씩 링크 복사와 함께 보인다
> verifies: AC-epic-20261104-i2-redo-001; oracle: widget
>
> - 전제: 「키 있음·SDK 준비」 문맥. `navigator.share` 있음. 잠긴 궁합·연 궁합·결과 픽스처. 서버 쪽 키 함수 견본: `kakaoJsKey({ KAKAO_JS_KEY: 'k1' })`, `kakaoJsKey({ KAKAO_JS_KEY: '' })`, `kakaoJsKey({})`.
> - 동작: 키 함수 견본 셋을 부른다. 세 화면(`lockedMatchPageElement`, 연 궁합 화면, `resultPageElement`)을 `react-dom/server` 문자열로 한 번 만들고, jsdom 에 렌더해 카카오 Key(궁합은 `KAKAO_MATCH`, 결과는 `KAKAO_RESULT`)를 `findAllBy…` 로 기다려 찾는다. 각 상자(`07.share_box`, `ux.epic_20261115_2.01.share_box`) 안의 버튼을 센다.
> - 관측 결과: 키 함수 견본이 차례로 `'k1'`·`null`·`null` 이다. 렌더한 세 화면 모두 그 상자 안에 카카오 Key 요소가 정확히 1개이고 `button` 이며 접근 이름이 「카카오톡으로 보내기」 다. 같은 상자 안에 링크 복사 버튼(궁합 `07.share_copy`, 결과 `ux.epic_20261115_2.01.copy_button`)이 1개 있다. 궁합 상자에는 `KAKAO_RESULT` 가, 결과 상자에는 `KAKAO_MATCH` 가 0개다. 서버 문자열 셋에는 두 카카오 Key 가 모두 0번 나온다(버튼은 하이드레이션 뒤 SDK 가 준비돼야 그린다, ADR-0060 2.1 의 3).
>
> ### TC-epic-20261104-i2-redo-002 잠긴 궁합의 카카오톡 버튼은 지금 궁합 주소만 넘기고 match_share_click 을 kakao 로 한 번 보낸다
> verifies: AC-epic-20261104-i2-redo-002; oracle: widget; observes: EVT-epic-20261104-i2-redo-01, EVT-epic-20261104-i2-redo-02
>
> - 전제: 「키 있음·SDK 준비」 문맥, 관찰자 대역, GA4 대역 동의 `granted` 판과 `denied` 판. 잠긴 궁합 픽스처(궁합 id `M`). 순수 함수 견본 `kakaoShareArgs({ url: 'https://crossfate.app/match/x', title: 'T', imageUrl: 'https://crossfate.app/og.png' })`.
> - 동작: `granted` 판에서 `lockedMatchPageElement` 를 렌더하고 `07.share_box` 를 `intersectionRatio: 0.6` 으로 `fire` 한다. `KAKAO_MATCH` 를 기다려 한 번 누른다. 누른 뒤 `cap.kakaoCalls` 와 GA4 대역 이벤트를 읽고 두 호출의 순서를 기록한다. `denied` 판으로 같은 화면을 다시 그려 같은 버튼을 누른다. 순수 함수 견본을 부른다.
> - 관측 결과: `granted` 판에서 `cap.kakaoCalls` 가 1건이다. 그 인자의 `objectType` 이 `'feed'` 이고 `content.link.webUrl` 과 `content.link.mobileWebUrl` 이 모두 `matchShareUrl(location.origin, 'ko', M)` 와 글자까지 같으며 `new URL(...)` 의 `search`·`hash` 가 빈 문자열이다(`utm_` 0번). 인자 전체에 생년월일 노출 검사 문자열이 없다. `match_share_box_view` 가 `{ state: 'locked' }` 로 1건, `match_share_click` 이 `{ state: 'locked', method: 'kakao' }` 로 1건이고 사용자 정의 매개변수 키가 각각 `state`, `state`·`method` 뿐이다. `match_share_click` 호출이 `kakaoCalls` 기록보다 먼저다. `denied` 판에서 `kakaoCalls` 는 1건이고 GA4 이벤트는 0건이다(공유는 열리고 이벤트만 나가지 않는다, analytics-spec 2절). 순수 함수 견본이 `{ objectType: 'feed', content: { title: 'T', imageUrl: 'https://crossfate.app/og.png', link: { mobileWebUrl: 'https://crossfate.app/match/x', webUrl: 'https://crossfate.app/match/x' } } }` 와 깊이 같고 `buttons` 칸이 없다.
>
> ### TC-epic-20261104-i2-redo-003 연 궁합·결과 화면의 카카오톡 버튼도 지금 화면 주소만 넘기고 복사·기기 공유의 표지는 그대로다
> verifies: AC-epic-20261104-i2-redo-002; oracle: widget; observes: EVT-epic-20261104-i2-redo-02
>
> - 전제: 「키 있음·SDK 준비」 문맥, GA4 대역 동의 `granted`, `navigator.share` 있음. 연 궁합 픽스처(궁합 id `M`)와 결과 픽스처(P1 결과 id `R`).
> - 동작: 연 궁합 화면에서 `KAKAO_MATCH`·`07.share_copy`·`07.share_native` 를 차례로 누르고 누를 때마다 `cap.sent()` 의 늘어난 항목과 GA4 이벤트를 읽는다. 결과 화면에서 `KAKAO_RESULT`·`ux.epic_20261115_2.01.copy_button`·`ux.epic_20261115_2.01.share_button` 을 차례로 같은 식으로 누른다. 결과 화면의 공유 주소 기대값은 같은 화면의 복사 항목 링크에 `stripShareTag` 를 건 값으로 둔다.
> - 관측 결과: 연 궁합 카카오 누름의 `kakaoCalls` 링크 두 칸이 `matchShareUrl(location.origin, 'ko', M)` 와 같고 `search`·`hash` 가 비었다. `match_share_click` 이 `{ state: 'unlocked', method: 'kakao' }` 로 1건이다. 결과 카카오 누름의 링크 두 칸이 결과 공유 주소 기대값과 같고 그 경로에 `R` 가 들며 `search`·`hash` 가 비었다. 두 화면 카카오 인자 어디에도 생년월일 노출 검사 문자열이 없다. 복사·기기 공유 항목은 `stripShareTag` 를 건 링크가 같은 화면 공유 주소이고 `tagShareUrl` 표지(`source` 가 그 method, `medium` `share`, `campaign` 이 궁합 `match`·결과 `result`)가 그대로 붙어 있다(ADR-0034, ADR-0060 2.1 의 4).
>
> ### TC-epic-20261104-i2-redo-004 키가 없거나 SDK 를 못 불러오거나 초기화가 실패하면 카카오톡 버튼만 빠지고 링크 복사는 지금 주소를 넣는다
> verifies: AC-epic-20261104-i2-redo-003; oracle: widget
>
> - 전제: 잠긴 궁합 픽스처(궁합 id `M`), `navigator.share` 있음. 네 문맥: (가) 「키 없음」(대역 `window.Kakao` 는 있음), (나) 「스크립트 오류」, (다) 「초기화 예외」, (라) 「SDK 없음」(가짜 시계). 대조 문맥 (마) 「키 있음·SDK 준비」.
> - 동작: 문맥마다 `useKakaoShare` 상태를 1절 규칙대로 기다리고 `lockedMatchPageElement` 를 렌더한다. `07.share_box` 안의 `KAKAO_MATCH` 와 버튼을 센다. `07.share_copy` 를 눌러 클립보드 대역이 받은 글을 읽는다. (라) 에서는 궁합 상자와 결과 상자를 한 문서에 함께 렌더한 판에서 `document` 의 `script[src*="kakao_js_sdk"]` 를 센다. (가) 에서도 같은 스크립트를 센다.
> - 관측 결과: (가)~(라) 의 `useKakaoShare` 상태가 `unavailable` 이고 `KAKAO_MATCH` 가 0개다. 상자 안 버튼은 `07.share_copy` 1개와 `07.share_native` 1개이고 둘 다 `disabled` 가 아니다. 클립보드 글에 `stripShareTag` 를 건 값이 `matchShareUrl(location.origin, 'ko', M)` 와 같다. (마) 의 상태는 `ready` 이고 `KAKAO_MATCH` 가 1개다(대조). (라) 에서 스크립트 요소가 정확히 1개이고 `src` 가 `https://t1.kakaocdn.net/kakao_js_sdk/` 로 시작해 `KAKAO_SDK_VERSION` 을 담으며 `integrity` 가 `KAKAO_SDK_INTEGRITY`, `crossOrigin` 이 `anonymous` 다. (가) 에서는 그 스크립트가 0개다(키가 없으면 외부 요청을 내지 않는다).
>
> ### TC-epic-20261104-i2-redo-005 같은 초대에 같은 입력을 두 번 내면 서버가 궁합을 하나만 만들고 둘 다 같은 궁합으로 보낸다
> verifies: AC-epic-20261104-i2-redo-004; oracle: integration
>
> - 전제: 시험 D1. 초대 `I1`·`I2`·`I3` 를 각각 `seedInviteForTest('ko', P1 결과 id)` 로 만든다. 입력 지문 견본: `inviteInputKey(P2 칸 값)`, 같은 값을 키 순서만 바꾼 객체, P2 에서 생년월일 밖 한 칸(닉네임이나 시각)만 바꾼 값.
> - 동작: (1) `I1` 에 P2 로 `submitInviteFormForTest({ locale: 'ko', inviteId: I1, values: P2, store: 'ok' })` 를 두 번 차례로 부른다. (2) `I2` 에 같은 호출 둘을 `Promise.all` 로 동시에 부른다. (3) `I3` 에 P2 와 생년월일 밖 한 칸만 다른 값을 차례로 낸다. 각 뒤에 `inviteMatchCountForTest(<초대 id>)` 를 부른다. 지문 견본 셋을 부른다.
> - 관측 결과: (1) 두 `outcome.ok` 가 true 이고 두 `outcome.path` 가 같은 `/match/` 주소이며 `created` 합이 1 이고 `inviteMatchCountForTest(I1)` 가 1 이다. (2) 같은 결과(두 path 같음, `created` 합 1, 행 수 1)다. (3) 두 path 가 다르고 행 수가 2 다(ADR-0060 2.2 의 2). 지문은 `/^v1:[0-9a-f]{64}$/` 꼴이고 키 순서만 바꾼 값과 같으며 한 칸 바꾼 값과 다르고, 지문 문자열에 생년월일 노출 검사 문자열이 없다.
>
> ### TC-epic-20261104-i2-redo-006 두 번째 제출은 invite_submit 없이 같은 궁합으로 가고 성공 뒤에는 폼이 다시 켜지지 않는다
> verifies: AC-epic-20261104-i2-redo-004; oracle: widget; observes: EVT-epic-20261104-i2-redo-03
>
> - 전제: GA4 대역 동의 `granted`, 이동 대역, 가짜 시계. 초대 `I` 를 `seedInviteForTest('ko', P1 결과 id)` 로 만든다. 받은 사람 문맥(소유 쿠키 없음)의 `invitePageElement('ko', I)` 는 운영 제출 처리기를 그대로 부른다(epic-20261104 TC-041 과 같은 길).
> - 동작: (가) `invitePageElement('ko', I)` 를 렌더해 `06.birth_field` 에 P2 를 넣고 `06.submit_button` 을 누른다. 이동 대역 기록을 기다린다. 시계를 10초 넘기고 버튼 상태를 읽는다. 렌더를 내리고 같은 초대 화면을 다시 렌더해(같은 브라우저 세션의 두 번째 화면 보기) 같은 값으로 다시 제출한다. (나) `inviteClientElementForTest({ role: 'guest', submit })` 에 `submit` 이 `{ ok: true, matchPath: '/match/x', created: false }` 를 돌려주는 판과 `created` 칸이 없는 판을 각각 렌더해 제출한다. 제출 중 응답을 붙잡아 둔 판(promise 를 풀지 않은 채)에서 폼과 버튼 상태를 읽은 뒤 시계를 10초 넘긴다.
> - 관측 결과: (가) 이벤트 `invite_submit` 이 `{ role: 'guest' }` 로 정확히 1건이고 이동 대역이 두 번 불렸으며 두 인자가 같은 궁합 주소다. 첫 제출 뒤 시계를 넘겨도 `06.submit_button` 이 `disabled` 다(이동이 막혀도 다시 켜지지 않는다). (나) `created: false` 판은 `invite_submit` 0건, 이동 대역이 `/match/x` 로 1번이다. `created` 칸 없는 판은 `invite_submit` 1건이고 그 호출이 이동 대역보다 먼저다. 응답을 붙잡아 둔 판에서 `06.invite_form` 이 `aria-busy="true"`, `06.birth_field` 가 `readOnly`, `06.submit_button` 이 `disabled` 이고 10초 뒤에도 그대로다.
>
> ### TC-epic-20261104-i2-redo-007 같은 초대에 생년월일이 다른 입력을 내면 궁합이 하나 더 생기고 그 궁합으로 간다
> verifies: AC-epic-20261104-i2-redo-005; oracle: integration; baseline: green
>
> - 전제: 시험 D1. 초대 `I` 를 `seedInviteForTest('ko', P1 결과 id)` 로 만든다. 이 TC 는 이 에픽 전에도 있는 심볼(`seedInviteForTest`·`submitInviteFormForTest` 와 그 `FormSubmitObservation`)만 쓴다.
> - 동작: `I` 에 P2 로 `submitInviteFormForTest({ locale: 'ko', inviteId: I, values: P2, store: 'ok' })` 를 부르고, 이어서 P2′ 로 같은 호출을 부른다. P3 로 한 번 더 부른다.
> - 관측 결과: 세 `outcome.ok` 가 모두 true 이고 `created` 가 각각 1 이다. 세 `outcome.path` 가 모두 `/match/` 주소이고 서로 다르다. 지금 동작(다른 입력은 늘 새 궁합)이 그대로인지 보는 TC 라 작성 직후 green 이다.
>
> ### TC-epic-20261104-i2-redo-008 저장소 쓰기가 실패하면 궁합이 없고 되살린 뒤 같은 값으로 다시 내면 하나 생긴다
> verifies: AC-epic-20261104-i2-redo-006; oracle: integration; baseline: green
>
> - 전제: 시험 D1. 초대 `I` 를 `seedInviteForTest('ko', P1 결과 id)` 로 만든다. 이 TC 는 이 에픽 전에도 있는 심볼만 쓴다(`FormStoreMode` `'fail'` 은 그 제출 동안 저장소 쓰기가 throw 한다, epic-20261104 TC-027 과 같다).
> - 동작: P2 로 `submitInviteFormForTest({ locale: 'ko', inviteId: I, values: P2, store: 'fail' })`, 이어서 같은 값으로 `store: 'ok'` 를 부른다.
> - 관측 결과: 첫 호출의 `outcome.ok` 가 false 이고 `errors` 에 종류 `store` 가 있으며 `created` 가 0 이다. 둘째 호출의 `outcome.ok` 가 true, `created` 가 1, `outcome.path` 가 `/match/` 주소다. 지금 동작이라 작성 직후 green 이다. 실패 뒤 생긴 궁합이 다음 같은 입력 제출에서 재사용되는지는 TC-epic-20261104-i2-redo-005 가 맡는다(지금 코드에서는 red 라 이 TC 에 넣지 않는다).
>
> ### TC-epic-20261104-i2-redo-009 저장 실패와 연결 끊김이면 값을 지킨 채 폼 안 알림을 보이고 다시 낼 수 있다
> verifies: AC-epic-20261104-i2-redo-006; oracle: widget; observes: EVT-epic-20261104-i2-redo-03
>
> - 전제: GA4 대역 동의 `granted`, 이동 대역. `inviteClientElementForTest({ role: 'guest', submit })` 에 넘길 `submit` 셋: (가) 첫 호출은 `{ ok: false, state: <저장소 오류 상태> }`, 둘째 호출은 `{ ok: true, matchPath: '/match/y' }`, (나) 첫 호출은 promise 를 거부하고 둘째 호출은 (가) 의 둘째와 같다. 저장소 오류 상태 값은 `submitInviteFormForTest(... store: 'fail')` 가 돌려준 `state` 를 쓴다. 기대 문구 상수 `SUBMIT_ERROR_KO` = 「궁합을 만들지 못했어요. 넣은 값은 그대로 있으니 다시 눌러 주세요.」(UX-epic-20261104-i2-redo-03 3절).
> - 동작: 판마다 렌더한 직후 `SUBMIT_ERROR` 를 센다. `06.birth_field` 에 P2 를 넣고 제출한 뒤 응답을 기다린다. 알림·입력 값·버튼·이벤트·이동을 읽는다. 같은 값으로 다시 제출한다.
> - 관측 결과: 렌더 직후 `SUBMIT_ERROR` 가 0개다. 첫 제출 뒤 `SUBMIT_ERROR` 가 1개이고 `role="alert"` 이며 글이 `SUBMIT_ERROR_KO` 와 같고 문서 순서에서 `06.submit_button` 바로 앞(같은 폼 안)이다. `06.birth_field` 값이 P2 그대로이고 `06.submit_button` 이 `disabled` 가 아니며 `invite_submit` 0건, 이동 0번이다. 다시 낸 제출 뒤 `invite_submit` 이 `{ role: 'guest' }` 로 1건이고 이동 대역이 `/match/y` 로 1번이다. (가)·(나) 가 같다.
>
> ### TC-epic-20261104-i2-redo-010 공유 상자 카카오 버튼·초대 제출·초대 화면 HTML 골든을 단언하는 앞 에픽 인수 시험이 모두 통과한다
> verifies: AC-epic-20261104-i2-redo-007; oracle: integration
>
> - 전제: 앞 에픽 인수 시험 경로 목록 `PRIOR_PATHS` 는 epic-20261104·epic-20261115-2·seo-geo-aeo 의 인수 시험 디렉터리(`test/acceptance/<에픽>/`·`integration_test/acceptance/<에픽>/` 꼴, 끝 `/` 포함)다. 끝 `/` 는 `epic-20261104` 거르기가 이 에픽 디렉터리(`epic-20261104-i2-redo`)를 함께 고르지 않게 한다. 반드시 통과할 TC ID 목록 `REQUIRED_TCS`:
>   - 공유 상자 카카오 버튼: TC-epic-20261104-029, TC-epic-20261104-042, TC-epic-20261115-2-002, TC-epic-20261115-2-003
>   - 초대 제출: TC-epic-20261104-026, TC-epic-20261104-027, TC-epic-20261104-041, TC-epic-20261104-045
>   - 초대 화면 HTML 골든: TC-seo-geo-aeo-010
> - 동작: 테스트 파일 안 도움 함수가 CIC-0002 와 같은 작업 디렉터리에서 `corepack pnpm test <PRIOR_PATHS…> --reporter=json --outputFile.json=<임시 파일>` 을 `child_process.spawnSync` 로 돌린다. 자식 환경에서 `GA4_MEASUREMENT_ID`·`ENABLED_LOCALES`·`KAKAO_JS_KEY`·`SEO_GEO_AEO_INDEXING` 을 지운다. 파일 안 시간 제한은 10분이다. 리포트의 `testResults[].assertionResults[]` 를 시험 이름 앞머리 `^TC-[a-z0-9-]+-[0-9]{3}` 로 묶는다.
> - 관측 결과: 거짓 통과를 막는 먼저 단언(epic-20261104 테스트 계획 1절 「시험 자식 실행」 과 같다): 임시 파일이 JSON 으로 읽히고 `numTotalTests` 가 1 이상이며 `numFailedTests`·`numPassedTests`·`numPendingTests`·`numTodoTests` 가 `status` 를 센 값과 같고 자식 종료 코드 0 과 `numFailedTests` 0 이 같은 참·거짓이다. 리포트의 테스트 파일 경로 어디에도 `epic-20261104-i2-redo` 가 없다. 그다음 `numFailedTests` 가 0 이다. `REQUIRED_TCS` 의 ID 마다 그 앞머리를 가진 시험이 1개 이상 있고 모두 `passed` 다(`pending`·`skipped`·`todo` 는 실패로 센다).
>
> ### TC-epic-20261104-i2-redo-011 운영 궁합·결과 화면에서 카카오톡 버튼으로 실제 채팅방에 보내면 받은 카드가 같은 화면 주소로 간다
> verifies: AC-epic-20261104-i2-redo-001, AC-epic-20261104-i2-redo-002; oracle: device_manual; phase: post_deploy; web-path: /match, /result
>
> - 전제: 이 에픽 머지가 운영에 실렸고 운영자가 카카오 콘솔의 JavaScript SDK 도메인·제품 링크 웹 도메인에 `https://crossfate.app` 을 등록하고 운영 Worker 에 `KAKAO_JS_KEY` 를 넣었다(ADR-0060 2.4). 운영 키와 콘솔 등록은 운영에만 있어 미리보기·로컬 빌드로 볼 수 없다. 카카오톡이 깔린 휴대폰 한 대와 데스크톱 Chrome 한 대. 시험용 초대·궁합·결과는 운영에서 시험 생년월일로 만들고 끝나면 「이 궁합 지우기」·「이 결과 지우기」 로 지운다.
> - 동작: 휴대폰 브라우저와 데스크톱 Chrome 에서 운영 잠긴 궁합 화면(`/match/<id>`)과 결과 화면(`/result/<id>`)을 연다. 각 공유 상자에서 「카카오톡으로 보내기」 를 누르고 자기 자신과의 채팅방(나와의 채팅)에 보낸다. 받은 카드를 누른다. 브라우저 개발자 도구 콘솔에 카카오 오류(4019 등)가 있는지 본다.
> - 관측 결과: 두 기기 두 화면 모두 버튼이 보이고 카카오톡 공유 창이 열린다. 받은 카드의 제목·이미지가 그 화면의 공유 제목·이미지이고 카드를 누르면 보낸 화면과 같은 주소(쿼리 없음)가 열린다. 카드 글에 생년월일이 없다. 콘솔에 카카오 오류가 0건이다. 기기·브라우저 판, 시각, 확인한 주소(궁합·결과 id 는 앞 넷만)를 서명에 적는다. 하나라도 아니면 실패로 서명하고 hypothesis 3절 조기 중단대로 운영자가 비밀을 지운다.

## 4. 테스트 계획 4절 실행 환경 (원문)

> - 테스트 루트: widget TC 는 `test/acceptance/epic-20261104-i2-redo/`, integration TC 는 `integration_test/acceptance/epic-20261104-i2-redo/` 에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 ADR-0060 7절 CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance …`)이 돌리며 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다. device_manual TC(011)는 테스트 파일이 없다.
> - 실행기: vitest. widget TC 파일 머리에 `// @vitest-environment jsdom`, integration TC 파일 머리에 `// @vitest-environment node` 를 둔다. 페이지 진입점 서버 문자열은 `react-dom/server` 로 만든다(안에 async 서버 컴포넌트가 있으면 스트리밍 렌더).
> - 골든 리포트: CIC-0002 의 JSON 리포트 artifact `ultra-acceptance-report` 로 S4b task 검증과 S5 가 이 계획의 TC 와 TC-010 이 기대는 앞 에픽 골든 TC 를 판정한다(ADR-0060 7절).
> - 시험 시간: TC-010 은 앞 에픽 인수 시험을 한 번 더 돌려 파일 안 시간 제한을 10분으로 둔다. job 명령에 인자를 더하지 않는다. CIC-0002 시간이 그만큼 는다.
> - 환경 값: `KAKAO_JS_KEY`·`GA4_MEASUREMENT_ID`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다(ADR-0060 7절 전제). 카카오 키는 `captureOutgoingShares`·`withKakaoKeyForTest` 로 시험 안에서 넣고 되돌린다. 측정 ID 는 `'G-TEST1234'` 다.
> - 외부 호출: 카카오 CDN·카카오 계정·GA4·운영 D1 에 닿지 않는다. jsdom 은 외부 스크립트를 내려받지 않고 `captureOutgoingShares` 의 `kakao` 옵션이 스크립트 적재 결과를 흉내 낸다. 그 밖의 네트워크 호출은 막는다.
> - 시험 DB: 초대·궁합 TC 는 기존 대역 `sqliteD1()` 을 쓴다. 새 마이그레이션(`invite_submissions`)이 시험 DB 에도 적용돼야 TC-005 가 돈다. 적용 길은 기존 시험 대역이 마이그레이션을 싣는 길을 따른다(N절 2).
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. 가짜 시계는 `vi.useFakeTimers()` 로 켜고 끝에서 끈다.
> - 도구 판: Node, vitest, React Testing Library(`renderHook` 포함), `@testing-library/user-event`, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다. 새 의존성을 들이지 않는다.
> - device_manual 확인(TC-011): 카카오톡이 깔린 휴대폰 하나와 데스크톱 Chrome 최신 안정판 하나. 운영 주소에서만 한다.

## 5. 테스트 계획 5절 회귀 보존 (원문)

> 이 에픽이 바꾸는 동작을 단언하는 앞 에픽 시험은 TC-010 이 통과를 요구한다. 아래는 그 시험을 어떻게 맞추는지와 바꾸지 않을 단언이다.
>
> - epic-20261104 TC-029: 클립보드 쪽(주소·실패 표시·`share_native` 수·두 문맥 본문 같음)은 그대로다. 카카오 대역이 받은 주소 기대값만 ADR-0060 2.1 의 4 대로 표지 없는 `matchShareUrl(location.origin, 'ko', matchId)` 로 되돌린다(epic-20261115-2 가 `tagShareUrl(…, 'kakao')` 로 바꾼 것을 카카오 갈래에서만 걷는다). 카카오 버튼을 그리려면 키도 있어야 하므로 그 시험의 카카오 대역 자리를 `captureOutgoingShares(window, { kakao: 'ready' })` 나 `withKakaoKeyForTest(KAKAO_TEST_JS_KEY)` 로 바꾼다.
> - epic-20261104 TC-042: 이벤트 이름·매개변수·관찰자 문턱 0.5·누름 순서 단언은 그대로다. `share_kakao` 를 누르려면 키가 있어야 하므로 카카오 대역 자리만 TC-029 와 같이 바꾼다.
> - epic-20261115-2 TC-003: 복사·기기 공유 항목의 match 표지 단언과 `share_url` 에 `utm_` 없음, 두 이벤트 단언은 그대로다. 카카오 항목만 「카드·버튼 링크가 같은 표지」 를 「카드 링크 두 칸이 표지 없는 `matchShareUrl(...)`」 로 바꾼다. 골든 `urls` 대조는 `base` 대조라 그대로다.
> - epic-20261115-2 TC-002: 결과 화면 렌더에 키가 없으면 카카오 버튼이 없어 버튼 이름 집합 골든 대조가 그대로다. 키를 넣은 문맥으로 렌더하면 「카카오 버튼이 그려졌으면」 갈래를 표지 없는 결과 공유 주소로 바꾸고 이름 집합 대조는 키 없는 그림에서만 한다.
> - epic-20261104 TC-026(폼 칸 이름 골든)·TC-027(오류 골든과 다시 제출)·TC-041(초대 보기·제출 이벤트)·TC-045(GA4 를 막아도 초대 제출): 기대값을 바꾸지 않는다. 폼 칸 이름·검증 오류·저장소 오류 표시 종류는 이 에픽이 바꾸지 않는다(ADR-0060 2.2 의 6). 저장소 오류 뒤 새 알림 요소가 보여도 TC-027 이 보는 오류 표시 자리·종류·문구 사전 키가 골든과 같아야 한다. 다르면 그 차이가 이 에픽이 의도한 알림뿐인지 PR 에서 보고 골든을 고치는 일은 사람에게 묻는다.
> - seo-geo-aeo TC-010(초대 화면 HTML 골든): PR #473 뒤 red 다. 이 에픽의 기본 상태 마크업이 정해진 뒤 골든을 다시 만들고 그 차이가 PR #473 과 이 에픽의 의도한 변경뿐인지 사람이 PR 에서 본다(ADR-0060 2.3). 궁합·결과 페이지 골든은 카카오 버튼을 서버 렌더에 그리지 않아(TC-001 서버 문자열 단언) 그대로다.
> - 결과·궁합 화면의 기존 GA4 이벤트(결과 공유 이벤트, `match_share_box_view`·`match_share_click`)의 이름·허용 키·값은 바꾸지 않는다.

## 6. S4a 가 Source 에서 본 것 (작성 참고)

- 앞 에픽 TC-029·042 는 `test/acceptance/epic-20261104/task5-match-share.test.tsx`, TC-041 은 `task2-invite-events.test.tsx`, TC-026·027 은 `task2-forms-golden.test.tsx`, TC-045 는 `task6-events.test.tsx`, TC-epic-20261115-2-002·003 은 `test/acceptance/epic-20261115-2/share-result-box.test.tsx`·`share-match-box.test.tsx`, TC-seo-geo-aeo-010 은 `test/acceptance/seo-geo-aeo/golden-private.test.ts`(골든 `__golden__/private-invite.ko.html`)에 있다.
- 앞 에픽 인수 시험 디렉터리는 `test/acceptance/epic-20261104/`, `integration_test/acceptance/epic-20261104/`, `test/acceptance/epic-20261115-2/`, `test/acceptance/seo-geo-aeo/` 다. `integration_test/acceptance/` 아래에 epic-20261115-2·seo-geo-aeo 디렉터리가 없으면 `PRIOR_PATHS` 에서 뺀다(없는 경로를 주면 자식 vitest 가 0건으로 끝날 수 있다).
- 시험 D1 `sqliteD1()` 은 `apps/web/migrations/` 의 모든 `.sql` 을 번호순으로 적용한다(`apps/web/lib/__tests__/sqliteD1.ts:25-40`). 새 마이그레이션은 따로 싣지 않아도 들어간다.
