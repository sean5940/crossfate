# TASK-2 사본: 테스트 계획 TC-010·5절, ADR-0060 2.3

S4a 가 워커용으로 옮긴 사본이다. 워커는 Product 저장소를 읽지 못한다. 인용은 원문 그대로다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| epics/epic-20261104-i2-redo/test-plan.md | 7bf8d0273dbbba511d7f195a68eb9129b12ea597 |
| decisions/adr/0060-share-kakao-and-invite-dedupe.md | f521ebc266ac2e55fa92c24dc3059e56d926bbab |

## 2. TC-010 원문

TC-epic-20261104-i2-redo-010 전문과 테스트 계획 1·4절 공통 규칙은 `context/TASK-0d.md` 2·3·4절에 있다. 이 task 가 green 으로 만들 `REQUIRED_TCS` 는 아래다.

> - 공유 상자 카카오 버튼: TC-epic-20261104-029, TC-epic-20261104-042, TC-epic-20261115-2-002, TC-epic-20261115-2-003
> - 초대 제출: TC-epic-20261104-026, TC-epic-20261104-027, TC-epic-20261104-041, TC-epic-20261104-045
> - 초대 화면 HTML 골든: TC-seo-geo-aeo-010

## 3. 테스트 계획 5절 회귀 보존 (원문)

> - epic-20261104 TC-029: 클립보드 쪽(주소·실패 표시·`share_native` 수·두 문맥 본문 같음)은 그대로다. 카카오 대역이 받은 주소 기대값만 ADR-0060 2.1 의 4 대로 표지 없는 `matchShareUrl(location.origin, 'ko', matchId)` 로 되돌린다(epic-20261115-2 가 `tagShareUrl(…, 'kakao')` 로 바꾼 것을 카카오 갈래에서만 걷는다). 카카오 버튼을 그리려면 키도 있어야 하므로 그 시험의 카카오 대역 자리를 `captureOutgoingShares(window, { kakao: 'ready' })` 나 `withKakaoKeyForTest(KAKAO_TEST_JS_KEY)` 로 바꾼다.
> - epic-20261104 TC-042: 이벤트 이름·매개변수·관찰자 문턱 0.5·누름 순서 단언은 그대로다. `share_kakao` 를 누르려면 키가 있어야 하므로 카카오 대역 자리만 TC-029 와 같이 바꾼다.
> - epic-20261115-2 TC-003: 복사·기기 공유 항목의 match 표지 단언과 `share_url` 에 `utm_` 없음, 두 이벤트 단언은 그대로다. 카카오 항목만 「카드·버튼 링크가 같은 표지」 를 「카드 링크 두 칸이 표지 없는 `matchShareUrl(...)`」 로 바꾼다. 골든 `urls` 대조는 `base` 대조라 그대로다.
> - epic-20261115-2 TC-002: 결과 화면 렌더에 키가 없으면 카카오 버튼이 없어 버튼 이름 집합 골든 대조가 그대로다. 키를 넣은 문맥으로 렌더하면 「카카오 버튼이 그려졌으면」 갈래를 표지 없는 결과 공유 주소로 바꾸고 이름 집합 대조는 키 없는 그림에서만 한다.
> - epic-20261104 TC-026(폼 칸 이름 골든)·TC-027(오류 골든과 다시 제출)·TC-041(초대 보기·제출 이벤트)·TC-045(GA4 를 막아도 초대 제출): 기대값을 바꾸지 않는다. 폼 칸 이름·검증 오류·저장소 오류 표시 종류는 이 에픽이 바꾸지 않는다(ADR-0060 2.2 의 6). 저장소 오류 뒤 새 알림 요소가 보여도 TC-027 이 보는 오류 표시 자리·종류·문구 사전 키가 골든과 같아야 한다. 다르면 그 차이가 이 에픽이 의도한 알림뿐인지 PR 에서 보고 골든을 고치는 일은 사람에게 묻는다.
> - seo-geo-aeo TC-010(초대 화면 HTML 골든): PR #473 뒤 red 다. 이 에픽의 기본 상태 마크업이 정해진 뒤 골든을 다시 만들고 그 차이가 PR #473 과 이 에픽의 의도한 변경뿐인지 사람이 PR 에서 본다(ADR-0060 2.3). 궁합·결과 페이지 골든은 카카오 버튼을 서버 렌더에 그리지 않아(TC-001 서버 문자열 단언) 그대로다.
> - 결과·궁합 화면의 기존 GA4 이벤트(결과 공유 이벤트, `match_share_box_view`·`match_share_click`)의 이름·허용 키·값은 바꾸지 않는다.

## 4. ADR-0060 2.3 앞 에픽 인수 시험 맞추기 (원문)

> - 공유 상자 카카오 버튼을 단언하는 시험: 지금은 `captureOutgoingShares` 가 `window.Kakao` 대역을 넣어 버튼이 그려진다. 바뀐 뒤에는 `kakaoKey` prop 도 있어야 그려진다. `captureOutgoingShares` 가 대역을 넣을 때 시험 키를 함께 넣게 해(6절) 앞 시험이 고치지 않고 돈다.
> - 카카오 링크의 utm 을 단언하는 앞 시험(epic-20261104 TC-029, epic-20261115-2 TC-002·TC-003 의 카카오 갈래)은 2.1 의 4 에 맞춰 기대값을 쿼리 없는 주소로 고친다. 복사·기기 공유 갈래는 그대로다. 정확한 목록은 S3 QA 테스트 계획이 정한다.
> - 초대 화면 HTML 골든 TC-seo-geo-aeo-010: PR #473 뒤 red 다. 이 증분의 기본 마크업이 정해진 뒤 골든을 다시 만들어 그 차이가 PR #473 과 이 증분의 의도한 변경뿐인지 사람이 PR 에서 본다.

## 5. S4a 가 Source 에서 본 것 (작성 참고)

- epic-20261104 TC-029·042 는 `test/acceptance/epic-20261104/support/share.ts` 의 `installKakaoStub` 로 `window.Kakao` 대역을 넣는다. `captureOutgoingShares` 를 쓰지 않는다. 그래서 ADR 2.3 첫 줄(「고치지 않고 돈다」)이 이 두 시험에는 들지 않고 5절대로 대역 자리를 바꿔야 한다.
- epic-20261115-2 TC-002·003 은 `captureOutgoingShares` 를 쓴다. TASK-0a 뒤 그 기본 옵션이 `'ready'`(대역과 시험 키를 함께 넣는다)라 버튼은 그려지고 카카오 링크 기대값만 고친다.
- 골든 파일은 `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html`·`private-match.ko.html`·`private-result.ko.html` 이고 단언은 `golden-private.test.ts` 에 있다.
