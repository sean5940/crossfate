# TASK-0d 설계 사본

TASK-0d(QA, 인수 테스트 작성) 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 원본은 모두 Product `epics/omikuji-draw-i6/test-plan.md` 이고 git_blob 은 `72c7f76cc88f498245f9e123860f676215ad664f` 다. 다른 사본: `context/TASK-0a.md`(ADR 6절 시그니처), `context/TASK-1.md`(ADR 2절·화면 명세·TC-009~011).

| 원본(Product) | git_blob |
|---|---|
| epics/omikuji-draw-i6/test-plan.md | 72c7f76cc88f498245f9e123860f676215ad664f |
| epics/omikuji-draw-i6/ux/keys.md | dc0c4cfd0434e8886d2bcda743546563b78c4e1b |
| decisions/adr/0048-save-gap-structure.md | 4a466de3b9ed13b3ea1db9d8c2784659038b2926 |

## 1. 범위와 전략·공통 규칙(테스트 계획 1절 원문)

> 이 에픽은 새 기능이 없는 마감 증분이다. 코드 task 는 저장 영역 간격(REQ-001)뿐이고 수묵화·소리(REQ-002·003)는 코드를 바꾸지 않고 사람이 실기기로 서명한다(ADR-0048 2.3·2.4). 위험은 다섯이다.
>
> 1. 저장 상태 문단이 비어 있을 때 부모 간격 규칙이나 음수 여백이 남아 버튼과 안내 글 사이가 8px 이 아니거나, 간격을 고치려다 문단을 조건 렌더·`display: none` 으로 바꿔 `aria-live` 영역이 글이 오기 전에 DOM 에 없는 일(AC-001).
> 2. 간격 측정 스크립트의 판정 함수가 어긋난 값을 통과시키거나 폭마다 한 줄을 내지 않는 일(AC-001).
> 3. 저장 영역 구조를 바꾸는 변경이 저장·공유 흐름과 이벤트(`omikuji_share`·`omikuji_share_view`)를 깨는 일(AC-001, 앞 증분이 지킨 동작).
> 4. 소리를 켜는 누름이 효과음을 내거나 버튼 너비를 바꾸는 일, 켜짐이 저장된 브라우저에서 사용자 동작 안에서 소리를 풀어 두지 않아 첫 효과음이 빠지는 일(AC-003·004).
> 5. 뽑기·결과·공유 이벤트가 정해진 키·값 밖으로 나가거나 개인 값이 실리는 일. 판정 기준(criteria.json)이 이 이벤트로 읽는다(분석 명세 EVT 여덟).
>
> 기계 관측은 모두 시험 프로세스 안에서 한다. 사람이 볼 것은 셋이다: 일곱 단계 수묵화가 실기기 결과 화면과 저장 이미지에서 보이고 먹 농담·붓 맛이 쓸 만한지(AC-002), 소리를 켜기 전후 버튼 너비와 켜는 순간 무음(AC-003), 켜짐이 저장된 브라우저의 첫 효과음이 빠지지 않고 흔들기와 어긋나 보이지 않는지(AC-004). 네 AC 모두 PRD 우선순위가 should 다(must AC 는 없다). AC-003·004 의 코드 조건은 TC-004·005 가 자동으로 관측해 기기 서명이 그 AC 를 혼자 덮지 않는다. AC-002 의 코드 조건(수묵화 파일 규격)은 앞 증분 필수 게이트 시험(`omikuji ink assets exist`)이 CIC-0001 에서 돌린다.
>
> | oracle | 이 계획에서의 뜻 | 쓰는 심볼 |
> |---|---|---|
> | integration | Node 환경 시험 프로세스 안에서 순수 함수를 부르고 반환값을 본다. 데이터베이스·시계·브라우저가 필요 없다 | `saveGapVerdict`·`gapBetween`(`scripts/qa/save-gap-check.ts`), `SAVE_GAP_PX`·`SAVE_NOTE_MARGIN_CLASS`·`saveStatusMarginClass`(`save-gap.ts`) |
> | widget | jsdom 에서 `@testing-library/react` 로 화면 컴포넌트나 페이지 진입점이 낸 요소를 렌더하고 `fireEvent` 로 누르고 `fetch`·`IntersectionObserver`·오디오·`localStorage`·캔버스·클립보드 대역의 기록과 GA4 기록을 본다 | `OmikujiDrawPanel`·`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·`HOLD_ADVANCE_MS`, `OmikujiResult`·`OmikujiResultActions`·`OmikujiSaveButton`·`renderOmikujiSharedPage`, `createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`, ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`, epic-20261102 계획의 `renderWithConsent`·`checkoutFlowScreenElement` |
>
> 공통 규칙: 앞 증분 계획(epics/omikuji-draw-i5/test-plan.md, epics/epic-20261119/test-plan.md, epics/omikuji-draw-i4/test-plan.md, epics/omikuji-draw-i3/test-plan.md) 1절의 같은 이름 항목(「시험 세계」·「페이지 deps」·「결과 화면 렌더」·「가짜 서버」·「이동」·「누르고 있기」·「GA4 대역」·「화면에 들어옴」·「캔버스·내려받기 대역」·「클립보드·시스템 공유 대역」·「개인정보 대조」·「공유 주소 꼴」·「시각과 날짜」·i5 계획의 「소리 대역」·「iOS 규칙 대역」·「움직임 센서 권한 대역」과 `server-only`·운영 주소·토큰·요청 키 상수)은 이 계획이 그대로 가져온다. 아래는 이 에픽이 더하거나 바꾸는 것만 적는다.
>
> - Key 표기와 현재 Key: 화면 요소의 현재 코드 Key 문자열은 머지본(앞 증분 ADR-0046 의 `ux.omikuji_draw_i5.02.save_status`, ADR-0047 의 `ux.epic_20261119.*`)에서 달라질 수 있다. 이 계획은 요소마다 후보 목록을 테스트 안 상수로 두고(`ST_KEYS`·`SAVE_BTN_KEYS`·`SOUND_KEYS`·`SHAKE_KEYS`·`HOLD_KEYS`) 「그 요소를 찾는 `[data-ux-key]` 가 후보 중 정확히 하나로 달린 요소 1개」 를 본다. 후보: 저장 상태 `ux.epic_20261119.02.save_status`·`ux.omikuji_draw_i5.02.save_status`, 저장 버튼 `ux.epic_20261119.02.save_image`·`ux.omikuji_draw_i4.02.save_image`, 소리 토글 `ux.epic_20261119.01.sound_toggle`·`ux.omikuji_draw_i4.01.sound_toggle`, 흔들기 시작 `ux.epic_20261119.01.shake_start`·`ux.omikuji_draw.01.shake_start`, 꾹 눌러서 뽑기 `ux.epic_20261119.01.hold_draw`·`ux.omikuji_draw_i4.01.hold_draw`. 첫 task 가 머지본의 실제 값을 ADR-0048 N절에 적으면 그 값 하나로 후보를 좁힌다. 이번 증분이 새로 올린 Key 는 `ux.omikuji_draw_i6.02.save_note` 하나뿐이고 `uxKeyI6('02', 'save_note')` 가 만든다(keys.md).
> - 옛 Key 문자열: 후보 가운데 앞 에픽 접두(`ux.omikuji_draw*`)를 테스트 파일이 코드에 글자째 적으면 소스 훑기 시험(ADR-0046 2.1·ADR-0047 2.5)에 스스로 걸리므로 그 접두 Key 는 조각 이어 붙이기로 만든다(`['ux.omikuji_draw_i5', '02', 'save_status'].join('.')`). `ux.epic_20261119.*` 는 글자째 적어도 된다.
> - 간격 값: 테스트 안 독립 상수 `GAP = 8`, 허용 `TOL = 1`. `ADR-0048` 이 정한 `SAVE_GAP_PX` 를 읽어 정하지 않고(TC-002 가 따로 확인한다) 숫자 8 을 적는다.
> - 머리 단언: 각 TC 가 쓰는 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값(`uxKeyI6`·`save-gap.ts`·`save-gap-check.ts`)을 견주지 않는다. TC 하나가 구현 task 하나로 green 이 되게 한다(plan-qa-07).
> - 문구(테스트 안 독립 상수, UX-omikuji-draw-i6-02 3절): `SAVE_FAIL = '이미지를 만들지 못했어요. 한 번 더 눌러 주세요.'`, `SAVE_DONE = '이미지를 저장했어요'`, `SAVE_BUTTON = '이미지로 저장'`, `SAVE_BUSY = '이미지를 만드는 중이에요'`, `SAVE_NOTE = '이미지에는 단계, 그림, 시조, 풀이 요약만 담겨요. 생년월일이나 소원은 담기지 않아요.'`.
> - 시각과 날짜(테스트 안 독립 상수): `T0 = '2026-12-01T03:00:00.000Z'`(KST 2026-12-01 12:00), `DAY0 = '2026-12-01'`, `T1 = '2026-12-02T03:00:00.000Z'`, `DAY1 = '2026-12-02'`.

S4a 주:
- 저장 버튼의 실제 Key 는 `ux.omikuji_draw_i4.02.save_image`, 저장 상태 문단은 `ux.omikuji_draw_i5.02.save_status` 다(`context/TASK-0a.md` 3절 항목 2). 후보 목록에 둘 다 있다. 앞 에픽 접두 Key 는 조각 이어 붙이기로 만든다. 이 에픽 시험 파일에서 `rg "ux\.omikuji_draw_i[345]\.0[12]\.[a-z_]+" test/acceptance/omikuji-draw-i6` 가 0줄이어야 한다(task V5).
- 현재 컴포넌트 컨테이너가 `flex flex-col gap-2` 이고 자식 순서가 버튼→안내→문단이다. 그래서 TC-001 은 이 task 시점에 순서·부모 간격·음수 여백·`save_note` Key 부재로 assertion red 다.
- 소리·이벤트 TC(004~008)는 앞 증분 시험 도우미(`test/acceptance/omikuji-draw-i5/support/`)를 옮겨 쓴다. i5 TC-004·005·006·007·008·009 가 같은 동작을 이미 본다(INDEX N절).
- `stubAudio()` 는 `muted` 를 모르고 모든 `play()` 를 센다. TC-004·005 는 계획대로 자체 소리 대역(`playLog`·`created`)을 쓴다.

## 2. 테스트 케이스 원문

### TC-omikuji-draw-i6-001 ~ 002

원문은 `context/TASK-1.md` 2절과 같다. 이 task 가 쓰고 TASK-1 이 green 으로 만든다. TC-001 은 widget(jsdom), TC-002 는 integration(node)이다. TC 문장·전제·동작·관측 결과를 그 파일에서 그대로 옮겨 쓴다.

### TC-omikuji-draw-i6-003 저장 영역 구조가 바뀐 뒤에도 저장 버튼이 처음 보일 때 omikuji_share_view 가, 저장·링크 복사·기기 공유가 끝났을 때 omikuji_share 가 정해진 키·값으로 한 번씩 나가고 실패·취소·직접 복사에는 나가지 않는다
verifies: AC-omikuji-draw-i6-001; oracle: widget; observes: EVT-omikuji-draw-i6-02, EVT-omikuji-draw-i6-03; baseline: green

- 전제: 1절 「결과 화면 렌더」·「캔버스·내려받기 대역」·「클립보드·시스템 공유 대역」·「GA4 대역」(granted)·「화면에 들어옴」. `ANALYTICS_EVENT_PARAMS.omikuji_share` 가 `['grade', 'method']`, `.omikuji_share_view` 가 `['grade']`, `ANALYTICS_EVENT_PARAM_VALUES.omikuji_share.method` 가 `{'image','link','native'}` 인지 먼저 본다. 이 증분이 이벤트를 바꾸지 않고 저장 영역 간격만 바꾸므로(분석 명세 EVT-02 세는 시점) 쓰자마자 green 이다. 기록 `rec = seed(TOKEN_A, DAY0, 1, 'sohyung')`. 경우마다 새 렌더에서 시작한다. 링크 복사·공유 버튼은 앞 증분 계획 「클립보드·시스템 공유 대역」 이 쓰는 Key 그대로다.
- 동작: (가) 저장 버튼이 `reveal(…, 0.6)` 로 처음 보인다(두 번). (나) 이미지 저장을 눌러 마친다. (다) 링크 복사를 누른다(클립보드 허용). (라) 시스템 공유를 누르고 `navigator.share` 가 resolve 한다. (마) 시스템 공유를 누르고 `navigator.share` 가 `AbortError` 로 reject 한다. (바) 클립보드 쓰기가 reject 해 직접 복사 칸이 열린다. (사) 저장 실패(`toBlob` 이 `null`). (아) `navigator.canShare` 가 거짓인 기기에서 이미지 저장을 눌러 내려받기로 돌아간다. (자) 거부 문맥(`renderWithConsent` 의 `initialConsent: 'denied'`)에서 (가)(나) 를 되풀이한다.
- 관측 결과: (가) `omikuji_share_view` 가 1건 `{ grade: 'sohyung' }` 이고 두 번째 `reveal` 에서도 누적 1건이다. (나) `omikuji_share` 가 저장을 마치기 전 0건이고 마친 뒤 정확히 1건 `{ grade: 'sohyung', method: 'image' }` 다. (다) 1건 `{ grade: 'sohyung', method: 'link' }`. (라) 1건 `{ grade: 'sohyung', method: 'native' }`. (마) 0건. (바) 0건이고 직접 복사 칸이 열린다. (사) 0건이고 저장 상태 문단 글이 `SAVE_FAIL` 이며 GA4 요청이 늘지 않는다. (아) 내려받기(`URL.createObjectURL`·앵커 클릭)가 1번이고 `omikuji_share` 가 1건 `{ grade: 'sohyung', method: 'image' }` 다. 모든 `omikuji_share` 의 사용자 정의 매개변수 키 집합이 정확히 `{grade, method}` 이고 값이 허용 값 안이다. (자) GA4 요청 합이 0 이다.

### TC-omikuji-draw-i6-004 소리를 켜는 누름은 소리를 내지 않고 두 소리 파일을 한 번씩 받으며 켜기 전후 버튼의 너비를 정하는 클래스가 같다
verifies: AC-omikuji-draw-i6-003; oracle: widget; baseline: green

- 전제: i5 계획 1절 「소리 대역」(`playLog`·`created`)을 패널을 그리기 전에 놓고 `localStorage` 를 비운 새 세계에서 시작한다. `SOUND_PREF_KEY` 가 `'omikuji:sound'`, `OMIKUJI_SOUND_SRC` 가 `{ shake: '/omikuji/sound/shake.wav', open: '/omikuji/sound/open.wav' }` 인지 먼저 본다. 이 증분이 바꾸지 않는 동작(ADR-0048 2.4 가 앞 증분 구현을 그대로 둔다)이라 쓰자마자 green 이다. 토글은 `SOUND_KEYS`.
- 동작: `remaining={3}` 패널(`OmikujiDrawPanel`)을 렌더하고 마운트 효과를 비운다. (1) 꺼짐 상태에서 토글 요소와 `className` 을 적는다. (2) `fireEvent.click` 으로 켠다. 켠 직후 `playLog`·`created`·`localStorage`·토글 요소와 `className` 을 적는다. (3) 다시 눌러 끈 뒤 같은 것을 적는다.
- 관측 결과: (1) 토글이 `button` 1개이고 `aria-pressed="false"` 이며 소리 파일 요청(`created`)이 0건이고 `playLog` 가 0건이다. (2) `aria-pressed="true"` 이고 `localStorage.getItem(SOUND_PREF_KEY)` 가 `'on'` 이며 `created` 에 `OMIKUJI_SOUND_SRC.shake`·`.open` 이 각 정확히 1번이다. 켜는 누름 안에서 「들리는 재생」(`muted` 거짓, `volume > 0`) 기록이 0건이다(소리 없는 재생은 있어도 된다). 켜기 전후의 너비 클래스 집합(`className` 에서 `/^(border(-\d+)?|px-\d+|py-\d+|min-w-.+|w-.+|gap-\d+|text-(xs|sm|base|lg|xl|\d+xl)|font-.+|tracking-.+)$/` 에 맞는 것)이 같고 두 상태 어디에도 `border-2` 가 없으며 `px-4` 가 둘 다 있다. 색·고리·배경 클래스(`bg-*`·`ring-*`·`shadow-*`·`text-` 색)는 달라도 된다. (3) `aria-pressed="false"` 이고 `localStorage.getItem(SOUND_PREF_KEY)` 가 `null` 이며 너비 클래스 집합이 (1) 과 같다. 소리 파일 요청은 두 파일 각 1번 그대로다. 실제 레이아웃 너비(`getBoundingClientRect`)는 jsdom 이 재지 못해 TC-010 서명과 S5 측정이 본다.

### TC-omikuji-draw-i6-005 소리 켜짐이 저장된 브라우저에서 흔들기 시작과 꾹 눌러서 뽑기를 누르는 순간 안에서 소리를 풀어 두어 첫 효과음이 거부되지 않고 두 번째 누름은 아무것도 하지 않으며 꺼짐이면 소리 요청이 없다
verifies: AC-omikuji-draw-i6-004; oracle: widget; baseline: green

- 전제: i5 계획 1절 「소리 대역」·「iOS 규칙 대역」·「움직임 센서 권한 대역」과 「가짜 서버」·「누르고 있기」. 앞 증분 ADR-0046 2.4 가 이미 머지됐고 이 증분은 그 코드를 바꾸지 않아 쓰자마자 green 이다. 켜짐이 저장된 방문을 만든다: 경우마다 `localStorage.setItem(SOUND_PREF_KEY, 'on')` 을 두고 새 세계·새 단지에서 패널(`remaining={3}`)을 렌더한 뒤 마운트 효과를 비우고 `playLog`·`created` 를 비운다(토글을 누르지 않는다). 흔들기 시작 단추는 `SHAKE_KEYS`, 꾹 눌러서 뽑기는 `HOLD_KEYS`. `HOLD_ADVANCE_MS` 를 먼저 본다.
- 동작: (가) 켜짐 저장 + iOS 권한 대역. 흔들기 시작을 `fireEvent.click` 하고 그 호출이 돌아온 직후(권한 Promise 를 풀기 전) `playLog` 와 `requestPermission` 호출 수를 적는다. 이어 권한을 풀고 흔들기 표본으로 게이지를 채우고 응답을 풀어 `replaceSpy` 가 불리기까지 `playLog` 를 적는다. (나) 켜짐 저장(권한 대역 없음). 새 렌더에서 꾹 눌러서 뽑기에 `fireEvent.pointerDown` 하고 직후 `playLog` 를 적은 뒤 `HOLD_ADVANCE_MS` 만큼 앞당겨 `pointerUp` 하고 응답을 풀어 `replaceSpy` 까지 `playLog` 를 적는다. (다) 두 번째 누름: (나) 와 같은 렌더에서 누름을 중간에 놓는 식(`HOLD_ADVANCE_MS` 의 절반만 앞당기고 `pointerUp`)으로 취소한 뒤 `playLog` 길이를 적고 다시 `pointerDown` 해 직후 길이를 적는다. (라) 꺼짐: `localStorage` 가 빈 새 렌더에서 (가) 의 권한 대역으로 흔들기 시작을 누르고, 새 렌더에서 꾹 눌러서 뽑기에 `pointerDown`·앞당김·`pointerUp` 한다. (마) 소리 없는 재생이 거부되는 요소(대역이 처음부터 모든 재생을 reject)로 (나) 를 되풀이한다.
- 관측 결과: (가) 누름이 돌아온 직후 `requestPermission` 이 1번 불렸고 권한이 아직 안 풀렸는데 `playLog` 에 `OMIKUJI_SOUND_SRC.shake`·`.open` 각각의 소리 없는 재생이 1번 이상이며 들리는 재생이 0건이다. 권한을 풀고 게이지가 차면 `shake` 의 들리는 재생이 1번 이상 있고 `rejected` 가 아니며 그 `seq` 가 두 소리 없는 재생의 `seq` 보다 크다. 응답을 푼 뒤 `replaceSpy` 가 불리기 전에 `open` 의 들리는 재생이 1번 이상이고 `rejected` 가 아니다. `rejected` 기록이 하나도 없다. (나) `pointerDown` 직후 두 파일의 소리 없는 재생이 각 1번 이상이고 들리는 재생이 0건이다. 이어 `shake` 의 들리는 재생이 `rejected` 없이 있고 `open` 의 들리는 재생이 `replaceSpy` 전에 있다. (다) 취소한 뒤 다시 `pointerDown` 한 직후 `playLog` 길이가 취소 직후와 같다(풀린 요소는 소리 없는 재생·`pause` 를 다시 부르지 않는다). (라) 두 누름 뒤 `playLog` 가 0건이고 `created` 의 소리 파일 요청이 0건이며 가짜 서버 `requests` 에 `/omikuji/sound/` 가 0건이다. 뽑기 요청은 각 1건이고 `replaceSpy` 가 불린다. (마) 소리 없는 재생이 거부돼도 뽑기 요청이 1건이고 `replaceSpy` 가 1번 불리며 모은 `console.error`·처리하지 않은 거부가 0개이고 화면 전체에 소리 실패를 알리는 `role="alert"` 가 0개이고 소리 지연·실패 안내 글이 없다.

### TC-omikuji-draw-i6-006 뽑기를 확정해 결과가 처음 그려질 때 omikuji_draw 가 정해진 키·값으로 한 번 나가고 첫 뽑기는 first 이며 다음 날 다시 뽑으면 return 이고 새로고침·지난 날짜·동의 전에는 나가지 않으며 소리를 켜는 누름은 이벤트를 만들지 않는다
verifies: AC-omikuji-draw-i6-004; oracle: widget; observes: EVT-omikuji-draw-i6-01; baseline: green

- 전제: 1절 「GA4 대역」(granted)·「시험 세계」(memory)·「가짜 서버」(`createSeededRandom(5)`)·「이동」·「누르고 있기」·「결과 화면 렌더」. `ANALYTICS_EVENT_PARAMS.omikuji_draw` 가 `['grade', 'draw_index', 'input', 'visit']`, `ANALYTICS_EVENT_PARAM_VALUES.omikuji_draw.visit` 이 `{'first','return','repeat'}`, `.input` 이 `{'shake','alt'}` 인지 먼저 본다(`omikuji_draw` 정본 매개변수 집합은 넷이다. PRD N절, 분석 명세 1절). 이 증분이 바꾸지 않는 동작이라 쓰자마자 green 이다. `GRADES = ['daeun','jungun','soun','botong','sohyung','junghyung','daehyung']`. 판정 기준 MET-01 이 `visit` 으로 첫 뽑기와 재방문을 센다(criteria.json).
- 동작: (가) 시계 `T0`. 소리 켜짐이 저장된 방문(`localStorage` 에 `'on'`)에서 패널을 렌더하고 흔들기 시작(센서 `available-android`)으로 한 번 뽑아 결과 화면을 렌더한다(G1). 결과 화면을 새로고침한다. (나) 같은 세계에서 새 패널로 꾹 눌러서 뽑기로 한 번 더 뽑는다(G2, 같은 날 두 번째). (다) 시계를 `T1` 로 옮기고 새 패널로 한 번 더 뽑는다(G3, 첫 날 다음 날). (라) 새 세계·granted 에서 `rec = seed(TOKEN_A, DAY0, 1, 'junghyung')` 를 `T0` 로 시드한 뒤 시계를 `T1` 로 옮기고 `sessionStorage` 를 비운 채 결과 화면(지난 날짜)을 렌더한다. (마) 거부 문맥에서 (가) 를 되풀이한다. (바) 소리가 꺼진 새 패널에서 토글만 누른다.
- 관측 결과: (가) 패널 단계에서는 `omikuji_draw` 가 0건이다. 결과 첫 렌더 뒤 정확히 1건이고 사용자 정의 매개변수 키 집합이 `{grade, draw_index, input, visit}` 안이며 `grade` 가 `GRADES` 안이고 G1 과 같다. `draw_index` 가 `'1'`, `input` 이 `'shake'`, `visit` 이 `'first'` 다. 새로고침 뒤 더 늘지 않는다. (나) 누적 2건이고 `{ grade: G2, draw_index: '2', input: 'alt', visit: 'repeat' }` 다. (다) 1건 더 늘고 `{ grade: G3, draw_index: '1', visit: 'return' }` 이다. 세 건 모두 매개변수 값이 `TOKEN_A`·단지 토큰·행의 `drawId`·시조 세 줄·`reading` 어느 것과도 같지 않고 담지도 않는다. (라) 렌더 전체에서 `omikuji_draw` 가 0건이다. (마) GA4 요청 합이 0 이고 `window.dataLayer` 에 `omikuji_draw` 항목이 0건이다. (바) 토글을 누른 뒤 어떤 이벤트도 0건이다.

### TC-omikuji-draw-i6-007 결과별 공유 페이지가 그려지면 omikuji_shared_view 가 한 번 나가고 뽑기·저장·공유·공유 페이지 네 이벤트에는 허용 키·값 밖의 것도 개인 값도 담기지 않는다
verifies: AC-omikuji-draw-i6-001, AC-omikuji-draw-i6-004; oracle: widget; observes: EVT-omikuji-draw-i6-01, EVT-omikuji-draw-i6-02, EVT-omikuji-draw-i6-03, EVT-omikuji-draw-i6-04; baseline: green

- 전제: 1절 「GA4 대역」(granted)·「개인정보 대조」·「공유 주소 꼴」. 이 증분이 바꾸지 않는 동작이라 쓰자마자 green 이다. 시험이 만든 금지 값 `FORBID`(테스트 안 독립 상수, 서로 겹치지 않는 구별되는 글자): 생년월일 `1991-03-27`·`19910327`, 소원 글 `새 직장에서 인정받고 싶어요`, 브라우저 뽑기 토큰 `TOKEN_A`, 기록의 `rec.drawId`, 공유 ID `ss = sid(rec)`, 그 뽑기의 시조 세 줄·풀이·「오늘 해 볼 일」(`verseFor(g, rec.verseNo)`), 센서 값 숫자 `7.123456`·`-3.654321`(흔들기 표본의 가속도로 실제 보낸다). 생년월일·소원 글은 `localStorage`·`sessionStorage`·쿠키·현재 주소의 검색어에 심어 둔다. `ALLOWED_KEYS = { omikuji_draw: [grade, draw_index, input, visit], omikuji_share_view: [grade], omikuji_share: [grade, method], omikuji_shared_view: [grade] }` 와 값 표는 `ANALYTICS_EVENT_PARAM_VALUES` 를 읽지 않고 분석 명세 1절을 테스트 안 독립 상수로 옮긴다.
- 동작: (1) 뽑기 화면: 패널을 렌더하고 흔들기 표본(센서 값 위 두 숫자 포함)으로 한 번 뽑아 결과를 렌더한다. (2) 결과 화면: 저장 버튼을 `reveal` 하고 이미지 저장·링크 복사·시스템 공유를 한 번씩 한다. (3) 결과별 공유 페이지: `renderOmikujiSharedPage({ locale: 'ko', shareId: ss }, pd(world, null))` 를 렌더한다. (4) 없는 공유 ID 로 같은 페이지를 렌더한다. 세 화면의 이벤트 기록(`gtag` 대역의 호출 `{ name, params }`)을 모은다.
- 관측 결과: ① 구조: 이벤트가 네 이름(`omikuji_draw`·`omikuji_share_view`·`omikuji_share`·`omikuji_shared_view`)마다 정확히 1건 이상(`omikuji_share` 는 3건)이고 사용자 정의 매개변수 키가 `ALLOWED_KEYS` 의 그 이벤트 키 집합 안이며 값이 표 안이다(문자열이 표 밖이면 실패). `omikuji_shared_view` 는 1건 `{ grade }` 다. ② 내용: 네 이벤트 모든 호출의 `JSON.stringify(params)`(GA4 기본 칸을 뺀 사용자 정의 매개변수) 어디에도 `FORBID` 의 어느 값도 글자로 나오지 않는다. 공유 ID 는 GA4 기본 칸(페이지 주소)에만 남고 사용자 정의 매개변수에는 없다. ③ (4) 에서는 찾을 수 없음 화면이고 `omikuji_shared_view` 가 늘지 않는다. 거부 문맥에서는 GA4 요청 합이 0 이다.

### TC-omikuji-draw-i6-008 결과 아래 본편 길 보기·누름과 결제 화면 이벤트가 앞 정의 그대로 나간다
verifies: AC-omikuji-draw-i6-001; oracle: widget; observes: EVT-omikuji-draw-i6-05, EVT-omikuji-draw-i6-06, EVT-omikuji-draw-i6-07, EVT-omikuji-draw-i6-08; baseline: green

- 전제: MET-omikuji-draw-i6-04 의 분모(`omikuji_saju_cta_view`)·분자(`purchase_button_click`)와 해석 값(`omikuji_saju_cta_click`·`checkout_view`)이 기대는 이벤트가 이 증분에서도 앞 정의 그대로 나가는지 본다(PRD 4절 새 이벤트 없음). 저장 영역 아래에 놓인 본편 길이 구조 변경 뒤에도 같은 때에 보이고 눌린다는 보증이다. 쓰자마자 green 이다. GA4 대역(granted, `callbackDelayMs: 0`). `ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view`·`.omikuji_saju_cta_click` 이 `['grade']` 인지 먼저 본다. 기록 `rec = seed(TOKEN_A, DAY0, 1, 'daeun')` 으로 결과 화면을 렌더한다. 본편 길 Key 는 앞 레지스트리의 것을 그대로 쓴다(후보 목록 `CTA_KEYS`: `ux.epic_20261119.02.main_path`·`ux.omikuji_draw_i3.02.saju_cta`, 두 번째는 조각 이어 붙이기). 결제 화면은 epic-20261102 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`(luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)이고 Key `ux.open_to_unlock.04.consent_checkbox`·`ux.open_to_unlock.04.pay_button` 이다.
- 동작: (가) 결과 화면 렌더 직후와 `reveal(본편 길, 0.6)` 두 번 뒤, 이어 본편 길을 `fireEvent.click` 한 뒤의 이벤트와 이동 기록. (나) 결제 화면을 렌더하고 동의를 체크한 뒤 결제 버튼을 누른다. (다) 거부 문맥에서 (가) 를 되풀이한다.
- 관측 결과: (가) 렌더 직후 `omikuji_saju_cta_view`·`omikuji_saju_cta_click` 이 0건이다. 첫 `reveal` 뒤 `omikuji_saju_cta_view` 1건 `{ grade: 'daeun' }` 이고 두 번째 `reveal` 에서도 누적 1건이다. 누름 뒤 `omikuji_saju_cta_click` 이 1건 `{ grade: 'daeun' }` 이고 그 기록이 이동 기록보다 앞이다. (나) 렌더 뒤 `checkout_view` 가 정확히 1건 `{ product: 'luck-deep' }` 이다. 결제 버튼 누름 뒤 `purchase_button_click` 이 1건 `{ product: 'luck-deep' }` 이고 그 기록이 `opener.open` 기록보다 앞이다. 두 이벤트 어디에도 `grade`·`draw_index`·`visit`·`method` 키가 섞이지 않는다. (다) 네 이벤트의 GA4 요청 합이 0 이다.

## 3. 실행 환경(테스트 계획 4절 원문)

> - 테스트 루트: 자동 TC 는 모두 `test/acceptance/omikuji-draw-i6/` 에 둔다(ADR-0048 7절 CIC-0002). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
> - 실행기: vitest. integration TC(002) 파일 머리에 `// @vitest-environment node`, widget TC(001·003~008) 파일 머리에 `// @vitest-environment jsdom` 을 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
> - 저장소: widget TC 는 `createOmikujiTestWorld` 의 `db: 'memory'` 를 쓴다. 이 계획에 sqlite·file 저장소 TC 는 없다(이 증분은 표·이관을 건드리지 않는다).
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. KST 날짜는 `kstDateKey` 가 실행기 시간대와 상관없이 내고 시각은 시험 세계 시계와 `vi.setSystemTime` 으로 옮긴다.
> - 난수: 발급 TC 는 `createSeededRandom` 으로 결정적으로 돈다. 공유 ID 는 실제 `newShareId` 를 쓰고 값이 아니라 꼴·같음·다름만 견준다.
> - 환경 값: `GA4_MEASUREMENT_ID`·`MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다(ADR-0048 7절). 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘긴다.
> - 외부 호출: 운영 GA4·운영 D1·Google 광고 서버·네트워크에 닿지 않는다. 브라우저 자동화(Playwright)는 CI 시험에 쓰지 않는다(TC-002 는 판정 함수만 부른다). jsdom 은 오디오·이미지 자원을 받지 않고 소리는 i5 계획 1절 「소리 대역」 이 `new Audio(src)` 와 `play()` 호출을 센다.

## 4. 회귀 보존(테스트 계획 5절 원문)

> - 앞 증분 인수 시험(`test/acceptance/omikuji-draw-i5/`·`omikuji-draw-i4/`·`omikuji-draw-i3/`·`omikuji-draw-i2/`·`omikuji-draw/`·`epic-20261119/`)은 이 증분이 지킨다. 저장 영역 여백 클래스를 글자로 단언하는 앞 시험이 있으면(`-mt-2`) 그 단언만 같은 커밋에서 ADR-0048 의 새 클래스로 바꾼다(ADR-0048 7절). 그 밖 단언은 고치지 않는다.
> - 앞 증분 TC-omikuji-draw-i5-003(저장 실패 안내 한 자리·`role="alert"` 0개·문단이 평소에도 DOM 에 있음)·004(소리 켜기 전후 너비)·005(켜짐이 저장된 브라우저의 누름 안 소리 풀기)·006~009(이벤트 규격)의 단언은 그대로 서야 한다. 이 계획의 TC-001·003~008 은 그 동작을 이번 증분 AC 로 다시 보는 것이라 중복이 아니라 앞 증분 시험이 바뀌어도 이 증분 AC 가 지켜지는지의 보증이다.

S4a 주: S4a 가 `test/`·`integration_test/`·`apps/web` 에서 `-mt-2`·`min-h-0` 를 훑어 글자 단언이 없음을 확인했다(`OmikujiSaveButton.tsx` 86행뿐). 그래서 앞 시험을 고치지 않는다.
