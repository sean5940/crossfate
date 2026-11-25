# TASK-0p 정본 사본

워커는 Product 를 읽지 못하므로 이 task 가 쓰는 TC 원문과 시험 환경 규칙을 옮겼다. TASK-1·TASK-2 의 `context/` 사본도 TC 원문은 이 파일 2절을 가리킨다.

- 원본: `product:epics/epic-20261119-i2/test-plan.md` (입력 매니페스트 `git_blob` 96368e3e7ef275a5557b2b85188bfb7845bff3bd)
- 원본: `product:decisions/adr/0050-close-launch-blockers.md` (`git_blob` 4221c87ab42d3d436b2f9844470730b25fbfd982) 2.6·7절
- 원본: `product:epics/epic-20261119-i2/ux/keys.md` (`git_blob` 264bc131d74a96fb35729bc5d297693d5d8fd70e)

## 1. 시험 공통 규칙 (테스트 계획 1·4·5절 요약)

- 코드 앵커: TC-ID 를 `it` 이름 앞머리에 둔다. 예: `it('TC-epic-20261119-i2-003 ...', ...)`. 태그에는 두지 않는다.
- 위치: `test/acceptance/epic-20261119-i2/`. integration TC(001·008·011·012·013) 파일 머리 `// @vitest-environment node`, widget TC(002~007·009·010·014~017) 파일 머리 `// @vitest-environment jsdom`. 공유 설정 파일을 두지 않는다. user-event 는 들이지 않고 모든 누름은 `fireEvent`.
- Key 표기: `e.<NN>.<element>` = `ux.epic_20261119_i2.<NN>.<element>`. 시험은 레지스트리 값을 테스트 안 상수로 글자째 두고 `[data-ux-key="..."]` 로 찾는다. `uxKeyE20261119I2` 는 TC-011 만 import 한다. 레지스트리에 없는 요소(`wish_hint`·`shake_prompt`·`permission_note`·`alt_hint`·`denied_notice`·`share_box`·`share_url`·`sijo_*`·`redraw_past`)는 단언하지 않는다. 옛 Key `ux.epic_20261119.<NN>.<element>` 는 시험 파일에 글자째 적지 않고 `'ux.epic_' + '20261119.'` 처럼 조각 이어 붙이기로 만든다.
- 머리 단언: TC 가 쓰는 상수와 도우미 성질은 그 TC 안에서 확인한다. 다른 task 가 채울 값(새 Key, 새 도우미)을 공통 머리에서 견주지 않는다(plan-qa-07). `stubVibrate` 가 없으면 이 task 가 `apps/web/test-support/omikuji.ts` 에 더한다.
- 시각 대역: 연출 TC 는 `vi.useFakeTimers()` 와 `await vi.advanceTimersByTimeAsync(ms)`. CSS 애니메이션 종료 이벤트를 기다리지 않는다. `t0` 는 게이지가 100 에 닿아 요청을 보내는 시계 값. 독립 계산 상수: `MIN_SHAKE = 4 × 280 = 1120`, `PULL_TOTAL = 560 + 700 = 1260`, 움직임 줄이기 막대 단계 700, 안전 여유 `SETTLE = 5000`. 구현 상수를 import 해 견주지 않는다.
- 호출 순서 기록: TC 안에서 `callLog: string[]` 하나를 두고 소리 재생 대역·진동 대역·`replaceSpy` 가 호출될 때 `'sound'`·`'vibrate'`·`'replace'` 를 push 한다.
- 남은 횟수 읽기: `e.01.remaining` 글에서 `/오늘 남은 뽑기\s*([0-9]+)번/` 의 숫자. 패널은 `remaining={3}`, 서버 기록 0건에서 시작한다.
- 단계: `GRADES = ['daeun','jungun','soun','botong','sohyung','junghyung','daehyung']`, `HYUNG = ['sohyung','junghyung','daehyung']`, `NON_HYUNG = ['daeun','jungun','soun','botong']`.
- 시각·날짜: `T0 = '2026-12-01T03:00:00.000Z'`, `DAY0 = '2026-12-01'`, `T1 = '2026-12-02T03:00:00.000Z'`, `DAY1 = '2026-12-02'`.
- 문구: 화면 명세 예시 문구를 글자째 견주지 않고 `verseFor(grade, verseNo)` 값과 견준다. 금지 값(TC-006·009): `BURN = '불태'`, `PRICE = /[0-9][0-9,]*\s*원/`, `BUY_PARTS = ['/checkout', '/pay', 'purchase', '/result/pay']`(`a` 요소 `href`).
- 앞 증분 계획(`epics/epic-20261119/test-plan.md`, `omikuji-draw-i5·i4·i3/test-plan.md`) 1절의 「시험 세계」「페이지 deps」「결과 화면 렌더」「기본 export 진입점」「가짜 서버」「이동」「누르고 있기」「센서 문맥」「GA4 대역」「화면에 들어옴」「캔버스·내려받기 대역」「클립보드·시스템 공유 대역」「개인정보 대조」「공유 주소 꼴」「시각과 날짜」와 흔들기 표본 도우미 `feedShake`·게이지 읽기 `expectedGauge` 는 이 계획이 그대로 가져온다. 구현은 앞 증분 시험(`test/acceptance/epic-20261119/` 등)에 있는 같은 이름 도우미를 import 해 쓴다.
- 저장소: widget TC 는 `createOmikujiTestWorld` 의 `db: 'memory'`. 난수는 `createSeededRandom`. 외부 호출(GA4·D1·광고·네트워크)은 없다. 소리는 `stubAudio()`, 진동은 `stubVibrate()`, 이벤트는 `stubGtag()`/`installGtagProbe`.
- 환경 값: `GA4_MEASUREMENT_ID`·`MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 설정하지 않는다. 측정 아이디는 시험 안에서 `'G-TEST1234'`.

회귀 보존(테스트 계획 5절, ADR-0050 2.6): 앞 증분 인수 시험 열두 파일에서 같은 커밋에 고치는 것은 네 가지뿐이다. (1) 옛 확률표를 ADR-0047 2.1 새 표(만분율이 아니라 합 100000, 흉 합 70000)로, (2) 옛 Key 이름을 `ux.epic_20261119_i2.*` 로, (3) 응답 직후 `router.replace` 를 기대하던 곳은 가짜 타이머를 `STAGE_MOTION` 합만큼 앞당긴 뒤 기대하는 꼴로, (4) 흉 결과에 본편 길이 있기를 기대한 단언은 0개를 기대하도록. 그 밖 단언은 바꾸지 않는다. 바꿀 수 없는 시험은 고치지 않고 발견 목록에 적는다.

## 2. TC 원문 (테스트 계획 2절)

### TC-epic-20261119-i2-001 화면 컴포넌트와 세 라우트의 소스에 넘침 위험 클래스가 없고 calm 공통 상수 셋이 있다
verifies: AC-epic-20261119-i2-001; oracle: integration

- 전제: 파일 읽기는 `node:fs` 이고 테스트 파일에서 저장소 루트까지 올라가 정한 `REPO_ROOT` 아래만 읽는다. 읽을 파일: `apps/web/components/omikuji/` 아래 `.ts`·`.tsx` 정규 파일 전부(`__tests__` 디렉터리와 `ux-key.ts` 를 뺀다), 세 라우트 `apps/web/app/[locale]/omikuji/page.tsx`·`apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx`·`apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx`. 라우트 세 개가 없으면 어긋난 전제로 실패시킨다. `apps/web/components/omikuji/calm.ts` 에서 `CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER` 를 import 한다.
- 동작: (1) 읽은 파일 텍스트(줄 주석·블록 주석을 뺀 뒤)에서 `/\b(?:min-|max-)?w-\[[0-9.]+px\]/` 를 찾는다. (2) 같은 텍스트에서 음수 margin `/(?:^|[\s"'`])-m[xytblr]?-[0-9\[]/` 를 찾는다. (3) 같은 텍스트에서 `whitespace-nowrap` 이 든 파일과 횟수를 센다. (4) 같은 텍스트에서 인라인 `style` 의 px 너비 `/(?:min-|max-)?[wW]idth\s*:\s*['"]?[0-9.]+px/` 를 찾는다. (5) 같은 텍스트에서 색 리터럴 `/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/` 를 찾는다. (6) 세 상수를 읽는다.
- 관측 결과: (1) 일치가 0건이다. (2) 일치가 0건이다. (3) `whitespace-nowrap` 이 든 파일은 `calm.ts` 하나뿐이고 그 안에서 `CALM_URL_LINE` 정의 한 곳에만 있다(사용처는 상수 이름으로 쓴다). (4) 일치가 0건이다. (5) 일치가 0건이다(색은 테마 토큰 클래스만 쓴다). (6) 세 상수가 비어 있지 않은 문자열이다. `CALM_WRAP` 에 `min-w-0`·`break-keep`·`overflow-wrap:anywhere` 가 모두 들어 있다. `CALM_URL_LINE` 에 `min-w-0`·`overflow-hidden`·`text-ellipsis`·`whitespace-nowrap` 이 모두 들어 있다. `CALM_CAPTURE_HOLDER` 에 `absolute`·`overflow-hidden`·`h-0`·`w-0` 이 모두 들어 있다.

### TC-epic-20261119-i2-002 뽑기·결과·공유 세 화면이 레지스트리 Key 로 그려지고 저장 틀은 0×0 이며 주소 한 줄에만 말줄임이 걸린다
verifies: AC-epic-20261119-i2-001; oracle: widget

- 전제: 1절 「시험 세계」(memory)·「결과 화면 렌더」·「기본 export 진입점」·「페이지 deps」. 레지스트리 32개(keys.md 2절)를 테스트 안 상수 `REGISTRY` 로 옮긴다(화면 01 열두 개, 02 열세 개, 03 일곱 개). `REGISTRY` 길이가 32 이고 중복이 없는지 먼저 본다. 기록 `rec = seed(TOKEN_A, DAY0, 1, 'sohyung')`. 시계 `T0`. calm.ts 의 세 상수를 import 해 먼저 비어 있지 않은 문자열인지 본다. 클래스 포함 판정은 상수를 공백으로 나눈 낱말이 요소 `className` 낱말에 모두 있는 것이다.
- 동작: (1) 뽑기 화면: `remaining={3}` 으로 `OmikujiDrawPanel` 을 렌더한다. (2) 결과 화면: `rec` 의 결과를 결과 화면 진입점으로 렌더한다. (3) 결과별 공유 페이지: `renderOmikujiSharedPage({ locale: 'ko', shareId: sid(rec) }, pd(world, null))` 를 렌더한다. 세 렌더마다 `document.body` 를 읽는다.
- 관측 결과: (1) `ux.epic_20261119_i2.01.` 로 시작하는 `data-ux-key` 가 모두 `REGISTRY` 안이고 기본 상태에서 `e.01.remaining`·`e.01.sound_toggle`·`e.01.bucket`·`e.01.gauge`·`e.01.shake_start`·`e.01.hold_draw` 가 각 정확히 1개이며 `e.01.pulled_stick` 은 0개다. `e.01.bucket` 의 조상 가운데 `overflow-x-clip` 클래스를 가진 요소가 있다. 그 `bucket` 안 그림 요소(`img` 나 `svg`)는 `max-w-full` 을 가진다. (2) `ux.epic_20261119_i2.02.` 키가 모두 `REGISTRY` 안이고 `e.02.grade_name`·`e.02.result_art`·`e.02.ink_art`·`e.02.reading`·`e.02.today_task`·`e.02.save_image`·`e.02.save_status`·`e.02.share_button`·`e.02.copy_link`·`e.02.redraw` 가 각 정확히 1개다. 저장 이미지의 화면 밖 틀은 `aria-hidden="true"` 이고 `CALM_CAPTURE_HOLDER` 낱말을 모두 가진 요소가 정확히 1개다. 클래스에 `whitespace-nowrap` 을 가진 요소는 모두 `CALM_URL_LINE` 낱말을 모두 가진 요소와 같은 집합이다. (3) `ux.epic_20261119_i2.03.` 키가 모두 `REGISTRY` 안이고 `e.03.shared_date`·`e.03.grade_name`·`e.03.ink_art`·`e.03.reading_summary`·`e.03.join_draw` 가 각 정확히 1개다. 세 렌더 모두에서 `video` 요소가 0개이고 인라인 `style` 에 `/(^|;)\s*(min-|max-)?width\s*:\s*[0-9.]+px/` 가 든 요소가 0개이며 `role="alert"` 요소가 0개다. `e.01.bucket`·`e.02.grade_name`·`e.02.reading`·`e.03.grade_name` 은 `CALM_WRAP` 낱말(적어도 `min-w-0` 과 `break-keep`)을 가진다. 세 화면에서 `ux.epic_20261119.` 로 시작하는 옛 Key 가운데 레지스트리 32개의 옛 짝이 0개다(조각 이어 붙이기로 만든 옛 값을 `[data-ux-key]` 로 찾아 0).

### TC-epic-20261119-i2-003 서버가 발급한 뽑기의 결과 화면이 연출을 마치고 처음 그려질 때 omikuji_draw 가 정해진 키·값으로 한 번 나가고 재방문 구분이 맞다
verifies: AC-epic-20261119-i2-002; oracle: widget; observes: EVT-epic-20261119-i2-01

- 전제: 1절 「GA4 대역」(granted)·「시험 세계」(memory)·「가짜 서버」(`createSeededRandom(5)`)·「이동」·「누르고 있기」·「결과 화면 렌더」·「시각 대역」. `ANALYTICS_EVENT_PARAMS.omikuji_draw` 가 `['grade', 'draw_index', 'input', 'visit']` 이고 `ANALYTICS_EVENT_PARAM_VALUES.omikuji_draw.input` 이 `{'shake','alt'}`, `.visit` 이 `{'first','return','repeat'}` 인지 먼저 본다. 허용 이름·값은 analytics-spec 1절을 테스트 안 독립 상수로 옮긴다. 소리·진동 켜기는 꺼짐이다. `SHAKE_TARGET_BASE` 를 gauge.ts 에서 import 해 1 이상의 정수인지 먼저 본다.
- 동작: (가) 시계 `T0`. 패널을 렌더하고 꾹 눌러서 뽑기(`input=alt`)로 확정한다. 확정 직후부터 연출이 끝나 `replaceSpy` 가 불리기 전까지 `omikuji_draw` 개수를 적는다. 결과 주소로 이동한 것으로 보고 결과 화면을 렌더한 직후 개수를 적고 같은 결과 화면을 새로고침한다(G1 = 저장소 행의 단계). (나) 같은 세계에서 새 패널로 흔들기(`input=shake`, 센서 `available-android`, `feedShake(2×SHAKE_TARGET_BASE)`)로 한 번 더 뽑아 결과를 렌더한다(G2, 같은 날 두 번째). (다) 시계를 `T1` 로 옮기고 새 패널로 한 번 더 뽑는다(G3, 다음 날 첫 뽑기). (라) 새 세계에서 `rec = seed(TOKEN_A, DAY0, 1, 'junghyung')` 를 `T0` 로 시드한 뒤 시계를 `T1` 로 옮기고 `sessionStorage` 를 비운 채 결과 화면(지난 날짜)을 렌더한다. (마) 거부 문맥(`renderWithConsent` 의 `initialConsent: 'denied'`)에서 (가) 를 되풀이한다.
- 관측 결과: (가) 확정부터 연출 끝(`replaceSpy` 호출)까지 `omikuji_draw` 가 0건이다. 결과 화면 첫 렌더 뒤 정확히 1건이고 사용자 정의 매개변수에 `grade`·`draw_index`·`input` 세 키가 모두 있고 키 집합이 `{grade, draw_index, input, visit}` 안이다. `grade` 가 `GRADES` 안이고 G1 과 같으며 `draw_index` 가 `'1'`, `input` 이 `'alt'`, `visit` 이 `'first'` 다. 새로고침 뒤 더 늘지 않는다. (나) 1건 더 늘어 누적 2건이고 `{ grade: G2, draw_index: '2', input: 'shake', visit: 'repeat' }` 다. (다) 1건 더 늘고 `{ grade: G3, draw_index: '1', visit: 'return' }` 이고 `input` 이 허용 값 안이다. (라) 렌더 전체에서 `omikuji_draw` 가 0건이다. (마) GA4 요청 합이 0 이고 `window.dataLayer` 에 `omikuji_draw` 항목이 0건이다. 소리·진동을 켜는 누름과 연출 단계 변화는 어느 경우에도 이벤트를 만들지 않는다(`omikuji_draw` 외 이벤트도 0건).

### TC-epic-20261119-i2-004 동의한 세션에서 뽑기 화면 경로를 열면 page_view 가 경로 /omikuji 로 한 번 나가고 쿼리는 빠지며 동의 전에는 나가지 않는다
verifies: AC-epic-20261119-i2-002; oracle: widget; observes: EVT-epic-20261119-i2-02; baseline: green

- 전제: 1절 「GA4 대역」(`installGtagProbe`)·`renderWithConsent`(epic-20261102 계획). 이 TC 는 앞 증분이 이미 만든 `page_view` 동작(뽑기 화면 경로 `/omikuji` 를 쿼리 없이 한 번 알리고 동의 전에는 보내지 않음)을 이 증분이 그대로 보존하는지 보는 TC 라 쓰는 시점에 green 이다(`baseline: green`). 이 이벤트는 GA4 가 자동으로 내는 `page_view` 이고 코드를 더하지 않는다(analytics-spec EVT-02). `page_view` 가 `gtag('event','page_view',…)` 로 나가는지 `gtag('config', id, { page_path })` 의 자동 전송으로 나가는지는 첫 task 가 ADR-0024 구현으로 확인해 기록의 읽기만 맞춘다(확인 항목 1). 어느 쪽이든 「뽑기 화면 경로의 페이지 보기 호출」 이 기록에 있는지를 본다.
- 동작: (가) 허용(`initialConsent: 'granted'`) 세션에서 경로를 `/omikuji?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3` 로 두고 앱 틀과 뽑기 화면을 렌더한다. (나) 같은 세션에서 경로를 `/omikuji/result/2026-12-01/1` 로 옮긴다. (다) 경로를 `/omikuji/s/abc` 로 옮긴다. (라) 거부(`denied`) 문맥에서 (가) 를 되풀이한다. (마) 고르기 전(`pending`) 문맥에서 (가) 를 하고 이어 허용을 고른다.
- 관측 결과: (가) 뽑기 화면 경로의 페이지 보기 호출이 정확히 1건이고 그 경로 값이 `/omikuji`(쿼리·`utm_*` 가 빠진 값)다. (나)(다) 결과 화면·공유 페이지 경로의 호출은 `/omikuji` 와 같지 않은 값(`/omikuji/result/…`, `/omikuji/s/…`)이다. (라) GA4 요청 합이 0 이고 `window.dataLayer` 에 페이지 보기 항목이 0건이다. (마) 고르기 전에는 0건이고 허용한 뒤 한 번 나간다.

### TC-epic-20261119-i2-005 이미지 저장·링크 복사·기기 공유는 omikuji_share 를 grade 와 method 두 매개변수로 한 번씩 보내고 실패·취소에는 보내지 않는다
verifies: AC-epic-20261119-i2-002; oracle: widget; observes: EVT-epic-20261119-i2-03

- 전제: 1절 「결과 화면 렌더」·「캔버스·내려받기 대역」·「클립보드·시스템 공유 대역」·「GA4 대역」(granted)·「화면에 들어옴」. `ANALYTICS_EVENT_PARAMS.omikuji_share` 가 `['grade', 'method']`, `.omikuji_share_view` 가 `['grade']` 이고 `ANALYTICS_EVENT_PARAM_VALUES.omikuji_share.method` 가 `{'image','link','native'}` 인지 먼저 본다. 기록 `rec = seed(TOKEN_A, DAY0, 1, 'sohyung')`. 경우마다 새 렌더에서 시작한다. 버튼 Key: `e.02.save_image`·`e.02.share_button`·`e.02.copy_link`, 저장 상태 `e.02.save_status`.
- 동작: (가) 저장 버튼이 `reveal(…, 0.6)` 로 처음 보인다(두 번). (나) 이미지 저장을 눌러 마친다. (다) 링크 복사를 누른다(클립보드 허용). (라) 시스템 공유를 누르고 `navigator.share` 가 resolve 한다. (마) 시스템 공유를 누르고 `navigator.share` 가 `AbortError` 로 reject 한다(취소). (바) 클립보드 쓰기가 reject 해 직접 복사 칸이 열린다. (사) 저장 실패(`toBlob` 이 `null`). (아) `navigator.canShare` 가 거짓인 기기에서 이미지 저장을 눌러 내려받기로 돌아간다. (자) (나) 를 같은 화면에서 한 번 더 한다. (차) 거부 문맥에서 (가)(나) 를 되풀이한다.
- 관측 결과: (가) `omikuji_share_view` 가 1건 `{ grade: 'sohyung' }` 이고 두 번째 `reveal` 에서도 누적 1건이다. (나) `omikuji_share` 가 저장을 마치기 전에는 0건이고 마친 뒤 정확히 1건 `{ grade: 'sohyung', method: 'image' }` 다. (다) 1건 `{ grade: 'sohyung', method: 'link' }`. (라) 1건 `{ grade: 'sohyung', method: 'native' }`. (마) 0건. (바) 0건이고 직접 복사 칸(`textarea`)이 0개에서 1개로 늘어난다. (사) 0건이고 저장 실패 안내는 `e.02.save_status` 문단 한 곳에만 나오며 `role="alert"` 요소가 0개다. (아) 내려받기(`URL.createObjectURL`·앵커 클릭)가 1번이고 `omikuji_share` 가 1건 `{ grade: 'sohyung', method: 'image' }` 다. (자) 누적 2건. 모든 `omikuji_share` 의 사용자 정의 매개변수 키 집합이 정확히 `{grade, method}` 이고 값이 허용 값 안이다. (차) GA4 요청 합이 0 이다.

### TC-epic-20261119-i2-006 뽑기·결과·공유 세 화면에서 나가는 이벤트에는 허용 키·값 밖의 것도 개인 값도 담기지 않는다
verifies: AC-epic-20261119-i2-002; oracle: widget; observes: EVT-epic-20261119-i2-01, EVT-epic-20261119-i2-03

- 전제: 1절 「GA4 대역」(granted)·「개인정보 대조」·「공유 주소 꼴」. 시험이 만든 금지 값 `FORBID`(테스트 안 독립 상수, 서로 겹치지 않는 구별되는 글자): 생년월일 `1991-03-27`·`19910327`, 소원 글 `새 직장에서 인정받고 싶어요`, 브라우저 뽑기 토큰 `TOKEN_A`, 기록의 `rec.drawId`, 공유 ID `ss = sid(rec)`, 그 뽑기의 시조 세 줄과 풀이와 「오늘 해 볼 일」(`verseFor(g, rec.verseNo)`), 센서 값 숫자 `7.123456`·`-3.654321`(흔들기 표본의 가속도로 실제 보낸다), 연출 단계 이름 `idle`·`pull`·`done`. 생년월일·소원 글은 `localStorage`·`sessionStorage`·쿠키·현재 주소의 검색어에 심어 둔다. `ALLOWED_KEYS = { omikuji_draw: [grade, draw_index, input, visit], omikuji_share_view: [grade], omikuji_share: [grade, method], omikuji_shared_view: [grade] }` 와 값 표는 `ANALYTICS_EVENT_PARAM_VALUES` 를 읽지 않고 analytics-spec 1절을 테스트 안 독립 상수로 옮긴다. 개인 값 검사의 해석(PRD N절, ADR-0050 2.5): 구조 겹은 모든 칸에 건다. 내용 겹은 `input` 칸을 뺀 나머지 칸의 값에 건다(`input` 의 허용 값 `shake` 가 연출 단계 이름과 글자가 같아서다). 내용 겹의 금지 값에는 연출 단계 이름 `shake` 도 포함하되 `input` 칸에는 적용하지 않는다. 연출을 가짜 타이머로 끝까지 지난다.
- 동작: (1) 뽑기 화면: 패널을 렌더하고 흔들기 표본(위 두 숫자 포함)으로 `feedShake(2×SHAKE_TARGET_BASE)` 해 연출을 끝까지(시계를 `SETTLE` 만큼 앞당겨) 지난 뒤 결과를 렌더한다. (2) 결과 화면: 저장 버튼을 `reveal` 하고 이미지 저장·링크 복사·시스템 공유를 한 번씩 한다. (3) 결과별 공유 페이지: `renderOmikujiSharedPage({ locale: 'ko', shareId: ss }, pd(world, null))` 를 렌더한다. 세 화면의 이벤트 기록(`gtag` 대역의 호출 `{ name, params }`)을 모은다.
- 관측 결과: ① 구조: 이벤트가 네 이름(`omikuji_draw`·`omikuji_share_view`·`omikuji_share`·`omikuji_shared_view`)마다 정확히 1건 이상(`omikuji_share` 는 3건)이고 사용자 정의 매개변수 키가 `ALLOWED_KEYS` 의 그 이벤트 키 집합 안이며 값이 값 표 안이다(문자열이 표 밖이면 실패). `omikuji_shared_view` 는 1건 `{ grade }` 다. `omikuji_draw` 의 `input` 은 `shake`(구조 겹으로만 본다)다. ② 내용: 네 이벤트 모든 호출의 사용자 정의 매개변수 값(`omikuji_draw` 의 `input` 칸을 뺀다) 어디에도 `FORBID` 의 어느 값도 글자로 나오지 않는다. 공유 페이지 주소의 공유 ID 는 GA4 기본 칸(페이지 주소)에만 남고 사용자 정의 매개변수에는 없다(analytics-spec 1절). 거부 문맥에서는 GA4 요청 합이 0 이다.

### TC-epic-20261119-i2-007 상세 결제 화면 이벤트가 앞 정의 그대로 나가고 거부 문맥에서는 나가지 않는다
verifies: AC-epic-20261119-i2-002; oracle: widget; observes: EVT-epic-20261119-i2-06, EVT-epic-20261119-i2-07; baseline: green

- 전제: MET-epic-20261119-i2-05 의 분자(`purchase_button_click`)와 해석 값(`checkout_view`)이 기대는 이벤트가 이 증분에서도 앞 정의 그대로 나가는지 본다. 이 증분은 결제 화면을 바꾸지 않아 쓰는 시점에 green 이다(`baseline: green`). GA4 대역(granted, `callbackDelayMs: 0`). 결제 화면은 epic-20261102 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`(luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)이고 Key `ux.open_to_unlock.04.consent_checkbox`·`ux.open_to_unlock.04.pay_button` 이다.
- 동작: (가) 결제 화면을 렌더하고 동의를 체크한 뒤 결제 버튼을 누른다. (나) 거부 문맥에서 (가) 를 되풀이한다.
- 관측 결과: (가) 렌더 뒤 `checkout_view` 가 정확히 1건 `{ product: 'luck-deep' }` 이다. 결제 버튼 누름 뒤 `purchase_button_click` 이 1건 `{ product: 'luck-deep' }` 이고 그 기록이 `opener.open` 기록보다 앞이다. 두 이벤트 어디에도 `grade`·`draw_index`·`visit`·`method` 키가 섞이지 않는다. (나) 두 이벤트의 GA4 요청 합이 0 이다.

### TC-epic-20261119-i2-008 본편 길 판정은 길·보통 네 단계만 참이고 흉 단계 문구 풀에는 불태우기·가격이 없으며 일곱 단계 모든 풀이에 오늘 해 볼 일이 있다
verifies: AC-epic-20261119-i2-003; oracle: integration

- 전제: 순수 함수 시험이라 데이터베이스·시계가 필요 없다. grades.ts 의 `showsMainPath`·`HYUNG_GRADES` 와 문구 풀 `OMIKUJI_VERSES_KO` 와 `verseFor` 를 import 한다. 흉 셋·길·보통 넷은 1절 상수로 독립하게 둔다. 문구 풀의 단계별 항목 목록과 「오늘 해 볼 일」 칸 이름은 첫 task 가 확인해 도우미 `versesOf(grade)`·`todayTaskOf(verse)` 에 반영한다(확인 항목 5).
- 동작: (1) `showsMainPath` 에 일곱 단계를 넣는다. (2) `HYUNG_GRADES` 를 읽는다. (3) 흉 세 단계의 모든 문구 항목의 시조 세 줄·풀이·「오늘 해 볼 일」 글을 모아 `BURN` 과 `PRICE` 로 찾는다. (4) 일곱 단계 모든 항목의 「오늘 해 볼 일」 글을 읽는다. (5) `showsMainPath('x')` 처럼 알 수 없는 값은 부르지 않는다.
- 관측 결과: (1) `NON_HYUNG` 네 단계가 `true`, `HYUNG` 세 단계가 `false` 다. (2) `HYUNG_GRADES` 가 `HYUNG` 와 같은 집합이다(이름에 `hyung` 이 든 단계와 같다). (3) `BURN` 과 `PRICE` 일치가 0건이다. (4) 일곱 단계 모든 항목에 공백만이 아닌 「오늘 해 볼 일」 글이 있고 항목마다 비어 있지 않다. 단계 풀이 비어 있지 않다.

### TC-epic-20261119-i2-009 소흉·중흉·대흉 결과 화면에 불태우기·가격·구매 링크·본편 길이 없고 풀이가 오늘 해 볼 일 한 줄로 끝나며 본편 길 이벤트도 나지 않는다
verifies: AC-epic-20261119-i2-003; oracle: widget; observes: EVT-epic-20261119-i2-04

- 전제: 1절 「시험 세계」(memory)·「결과 화면 렌더」·「GA4 대역」(granted)·「화면에 들어옴」. `HYUNG` 각각에 기록 `rec_g = seed(TOKEN_A, DAY0, 1, g)` 를 만든다. 비교용 `rec_ok = seed(TOKEN_A, DAY0, 1, 'daeun')`. Key: `E_TODAY = 'ux.epic_20261119_i2.02.today_task'`, `E_READING = 'ux.epic_20261119_i2.02.reading'`, `E_MAIN = 'ux.epic_20261119_i2.02.main_path'`, 단계 이름 `e.02.grade_name`, 저장 `e.02.save_image`, 링크 상자 `e.02.share_button`·`e.02.copy_link`, 다시 뽑기 `e.02.redraw`. `verseFor(g, rec_g.verseNo)` 로 그 뽑기의 「오늘 해 볼 일」 글을 읽는다.
- 동작: 흉 셋과 `daeun` 의 결과 화면을 각각 새로 렌더하고 `document.body.textContent`, `main` 요소 아래 모든 `a`·`button` 의 `href`·글, `E_TODAY`·`E_READING` 을 읽는다. 렌더 직후 `reveal(document.body, 0.6)` 을 두 번 하고(화면 아래쪽 요소를 보이는 것으로 한다) `omikuji_saju_cta_view` 기록을 읽는다.
- 관측 결과: 흉 셋 모두에서 (1) `main` 안 글에 `BURN` 이 0번이다. (2) `PRICE` 에 맞는 글이 0건이다. (3) 모든 `a` 의 `href` 에 `BUY_PARTS` 의 어느 조각도 없고 「구매」「결제」「살래요」 를 말하는 버튼·링크 글이 0개이다. (4) `E_MAIN` 이 0개이고 「생년월일로 교차운세 보기」 글이 `main` 안에 0번이다. 본편 안내 문단이 없다(`daeun` 결과 화면에 있는 본편 안내 문단의 글이 흉 화면에 없다). (5) `omikuji_saju_cta_view` 가 0건이다(`reveal` 뒤에도). (6) `E_TODAY` 가 정확히 1개이고 글이 `/^오늘 해 볼 일/` 에 맞으며 `verseFor` 가 낸 「오늘 해 볼 일」 글과 같다. `E_READING` 이 비어 있지 않다. (7) 이미지 저장·링크 상자(`e.02.share_button`·`e.02.copy_link`)·다시 뽑기(`e.02.redraw`)는 각 정확히 1개 남는다. 단계 이름이 그 `g` 의 한글 단계 이름이다. 반대로 `daeun` 결과 화면에서는 `E_MAIN` 이 정확히 1개이고 본편 안내 문단이 있다.

### TC-epic-20261119-i2-010 길·보통 결과 아래 본편 길은 앞 정의 그대로 보이고 누르면 이벤트가 나가며 거부 문맥에서는 나가지 않는다
verifies: AC-epic-20261119-i2-003; oracle: widget; observes: EVT-epic-20261119-i2-04, EVT-epic-20261119-i2-05; baseline: green

- 전제: MET-epic-20261119-i2-05 의 분모(`omikuji_saju_cta_view`)와 해석 값(`omikuji_saju_cta_click`)이 기대는 이벤트가 길·보통 결과에서는 이 증분에서도 앞 정의 그대로 나가는지 본다(흉 쪽 0건은 TC-009 가 본다). 쓰는 시점에 green 이다(`baseline: green`). GA4 대역(granted, `callbackDelayMs: 0`). `ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view`·`.omikuji_saju_cta_click` 이 `['grade']` 인지 먼저 본다. `NON_HYUNG` 각 단계의 기록으로 결과 화면을 렌더한다. 본편 길 Key 는 이 TC 안에서 `E_MAIN` 을 옛·새 두 값으로 찾아 둘 중 하나가 정확히 1개인지로 읽는다(이 TC 가 Key 이름 바꾸기 task 에 기대지 않게 한다. 새 값 `ux.epic_20261119_i2.02.main_path`, 옛 값은 조각 이어 붙이기).
- 동작: (가) 네 단계 각각 렌더 직후와 `reveal(E_MAIN, 0.6)` 두 번 뒤, 이어 `E_MAIN` 을 `fireEvent.click` 한 뒤의 이벤트와 이동 기록. (나) 거부 문맥에서 (가) 를 되풀이한다.
- 관측 결과: (가) 렌더 직후 `omikuji_saju_cta_view`·`omikuji_saju_cta_click` 이 0건이다. 첫 `reveal` 뒤 `omikuji_saju_cta_view` 1건 `{ grade: <그 단계> }` 이고 두 번째 `reveal` 에서도 누적 1건이다. 누름 뒤 `omikuji_saju_cta_click` 이 1건 `{ grade: <그 단계> }` 이고 그 기록이 이동 기록보다 앞이다. `E_MAIN` 의 `href` 는 생년월일 입력 화면으로 가고 결제 화면 주소 조각(`BUY_PARTS`)이 없다. (나) 두 이벤트의 GA4 요청 합이 0 이다.

### TC-epic-20261119-i2-011 UX Key 상수가 레지스트리 32개와 같고 옛 함수·상수는 없으며 옮긴 짝의 도착 값이 모두 새 목록 안이다
verifies: AC-epic-20261119-i2-004; oracle: integration

- 전제: 순수 함수 시험이다. ux-key.ts 에서 `EPIC_20261119_I2_KEYS`·`uxKeyE20261119I2`·`MOVED_UX_KEYS` 를 import 한다. 레지스트리(keys.md 2절)를 테스트 안 상수 `REGISTRY`(32개, `uxkey:` 를 뗀 값)로 옮긴다. 옛 이름 `uxKeyE20261119`·`EPIC_20261119_KEYS` 는 `import * as keyModule` 로 읽어 키 존재만 본다(이름을 글자째 import 하지 않는다).
- 동작: (1) `EPIC_20261119_I2_KEYS` 를 읽는다. (2) `uxKeyE20261119I2('01','bucket')`·`('02','main_path')`·`('03','join_draw')` 를 부른다. (3) 레지스트리의 각 값에 대해 화면 번호와 요소 이름을 나눠 `uxKeyE20261119I2` 에 넣는다. (4) `keyModule` 의 내보내기 이름을 읽는다. (5) `MOVED_UX_KEYS` 를 읽는다.
- 관측 결과: (1) 길이 32 이고 중복이 없으며 `REGISTRY` 와 같은 집합이다. 모든 값이 `ux.epic_20261119_i2.` 로 시작한다. (2) 세 호출이 각각 `ux.epic_20261119_i2.01.bucket`·`ux.epic_20261119_i2.02.main_path`·`ux.epic_20261119_i2.03.join_draw` 다. (3) 32개 모두 호출 결과가 그 레지스트리 값과 같다(화면 `01` 열두 개·`02` 열세 개·`03` 일곱 개 개수도 맞다). (4) `uxKeyE20261119`·`EPIC_20261119_KEYS` 가 내보내기에 없다. (5) 모든 항목의 `to` 가 `EPIC_20261119_I2_KEYS` 안이고 `from` 이 비어 있지 않으며 `from` 에 `ux.epic_20261119.` 로 시작하는 옛 값 32개가 모두 있다(앞 증분 레지스트리 이름과 짝: 화면·요소 이름이 `to` 와 같고 접두만 다르다).

### TC-epic-20261119-i2-012 소스와 시험 파일 어디에도 앞 증분 UX Key 32개의 옛 문자열이 남아 있지 않다
verifies: AC-epic-20261119-i2-004; oracle: integration

- 전제: `node:fs` 로 `REPO_ROOT` 아래 `apps/web/`·`test/`·`integration_test/` 의 `.ts`·`.tsx`·`.js`·`.mjs`·`.json`·`.md` 정규 파일 전부를 읽는다(`node_modules`·`.next`·`.open-next`·`coverage` 를 뺀다. 이 TC 자신의 파일은 옛 값을 조각 이어 붙이기로 만들어 걸리지 않는다). 옛 문자열은 레지스트리 32개(화면·요소 이름)에서 `'ux.epic_' + '20261119.' + <NN> + '.' + <element>` 로 만든다. 레지스트리에 없는 요소의 앞 Key 는 옛 문자열 목록에 넣지 않는다.
- 동작: 파일마다 옛 문자열 32개가 글자로 나오는지 찾는다. 나온 파일 경로와 줄을 모은다.
- 관측 결과: 일치가 0건이다. 일치가 있으면 파일 경로와 옛 문자열을 실패 메시지에 낸다(앞 증분 인수 시험 열두 파일 가운데 아직 고치지 않은 곳을 가리키는 용도다). 읽은 파일이 1개 이상 `test/acceptance/` 에 있고 `apps/web/components/omikuji/` 에 있다(훑는 범위가 비어 있지 않다).

### TC-epic-20261119-i2-013 앞 증분이 정한 흔들기 문턱 2배·확률표(흉 합 70%)·구간 경계가 지금 코드에서도 그대로다
verifies: AC-epic-20261119-i2-004; oracle: integration; baseline: green

- 전제: 순수 함수 시험이라 데이터베이스·시계가 필요 없다. grades.ts 에서 `OMIKUJI_GRADE_WEIGHTS`·`OMIKUJI_WEIGHT_TOTAL`·`gradeForRoll`·`validateGradeWeights`·`HYUNG_GRADES` 를, gauge.ts 에서 `SHAKE_TARGET_BASE`·`SHAKE_TARGET_FACTOR`·`SHAKE_TARGET` 을 import 한다. 기대 표는 테스트 안 독립 상수다: `EXPECT_UNITS = { daeun: 3750, jungun: 5625, soun: 9375, botong: 11250, sohyung: 42000, junghyung: 21000, daehyung: 7000 }`(= 3.75·5.625·9.375·11.25·42·21·7% × 1000). 이 TC 는 앞 증분이 코드에 이미 넣은 값(PRD 가정 A-01, ADR-0050 2.7)을 이 증분이 그대로 보존하는지 보는 TC 라 쓰는 시점에 green 이다(`baseline: green`). 쓰는 시점에 red 이면 앞 증분의 스텁(`SHAKE_TARGET_FACTOR`·`gradeForRoll`·`validateGradeWeights`)이 채워지지 않았다는 뜻이라 baseline 이 아니라 구현 task 가 ADR-0047 2.1 값으로 채운다.
- 동작: (1) 가중치 표를 읽고 합을 낸다. (2) `SHAKE_TARGET_BASE`·`SHAKE_TARGET_FACTOR`·`SHAKE_TARGET` 을 읽는다. (3) `validateGradeWeights()` 를 인자 없이 부르고 틀린 표 둘(흉 합 71000, 값 하나가 소수 `5625.5`)로도 부른다. (4) `gradeForRoll` 에 경계 값 `0·3749·3750·9374·9375·18749·18750·29999·30000·71999·72000·92999·93000·99999` 를 넣는다. (5) `gradeForRoll(-1)`·`gradeForRoll(100000)`·`gradeForRoll(1.5)` 를 부른다.
- 관측 결과: (1) 일곱 값이 `EXPECT_UNITS` 와 단계별로 같고 합이 100000 이며 `OMIKUJI_WEIGHT_TOTAL` 이 100000 이다. 이름에 `hyung` 이 든 셋의 합이 70000, 나머지 넷의 합이 30000 이다. (2) `SHAKE_TARGET_BASE` 가 1 이상의 정수이고 `SHAKE_TARGET_FACTOR` 가 2 이며 `SHAKE_TARGET === SHAKE_TARGET_BASE * 2` 다. (3) 인자 없이는 빈 배열이고 틀린 두 표는 각각 한 줄 이상의 위반 문자열을 낸다. (4) 단계가 `daeun·daeun·jungun·jungun·soun·soun·botong·botong·sohyung·sohyung·junghyung·junghyung·daehyung·daehyung` 순서(구간 `[0,3750)`·`[3750,9375)`·`[9375,18750)`·`[18750,30000)`·`[30000,72000)`·`[72000,93000)`·`[93000,100000)`)다. (5) 세 호출 모두 `RangeError` 를 던진다.

### TC-epic-20261119-i2-014 뽑기를 확정하면 연출이 끝난 뒤에 결과 주소로 한 번 이동하고 오류·끊김·소진에서는 이동하지 않는다
verifies: AC-epic-20261119-i2-004; oracle: widget; baseline: green

- 전제: 1절 「시험 세계」(memory)·「가짜 서버」·「이동」(`replaceSpy`)·「누르고 있기」·「센서 문맥」·「시각 대역」. 앞 증분이 정한 연출 시간표(최소 흔들림 `MIN_SHAKE`, 막대 단계 `PULL_TOTAL`)와 이동이 연출 뒤라는 동작을 이 증분이 그대로 보존하는지 본다(앞 증분 인수 시험이 「응답 직후 이동」 을 기대하던 것을 고치는 일의 보증). 쓰는 시점에 green 이다(`baseline: green`). 소리·진동 켜기는 꺼짐이다. Key 는 테스트 안 상수 `E_HOLD = 'ux.epic_20261119_i2.01.hold_draw'`·`E_BUCKET = 'ux.epic_20261119_i2.01.bucket'`·`E_FAIL = 'ux.epic_20261119_i2.01.fail_message'`·`E_SOLD = 'ux.epic_20261119_i2.01.sold_out_message'` 이다. 새 Key 가 아직 코드에 없어 요소를 못 찾으면 이 TC 는 red 다(Key 이동 task 가 같이 선다).
- 동작: 경우마다 새 패널(`remaining={3}`)에서 시작한다. (가) 꾹 눌러서 뽑기로 확정하고 그 시각을 `t0` 로 삼고 응답을 즉시 푼다. `replaceSpy` 호출 수를 `t0 + 1120 + 1259` 와 `t0 + 1120 + 1260` 에서 적는다. (나) 센서로 `feedShake(2×SHAKE_TARGET_BASE)` 해 같은 시각표로 적는다. (다) 응답이 500 으로 오는 경우와 `fetch` 가 거부되는 경우와 409 인 경우 각각 시계를 `t0 + SETTLE` 까지 앞당긴 뒤 `replaceSpy` 호출 수와 `E_BUCKET` 의 `data-stage` 를 적는다.
- 관측 결과: (가) `t0 + 1120 + 1259` 까지 `replaceSpy` 0번이고 `t0 + 1120 + 1260` 에 결과 주소(`/omikuji/result/<KST 날짜>/<회차>`)로 정확히 1번이다. (나) 같은 시각표를 따른다. 입력 방식이 시간표에 영향이 없다. (다) 세 경우 모두 `replaceSpy` 0번이고 `data-stage` 가 `idle` 이다. 500·끊김은 `E_FAIL` 이, 409 는 `E_SOLD` 가 보인다.

### TC-epic-20261119-i2-015 뽑기를 확정해 응답이 와도 막대가 머무는 동안은 소리·진동·남은 횟수 갱신이 없고 결과 단계로 넘어갈 때 한 번씩 나가며 이동보다 앞이다
verifies: AC-epic-20261119-i2-005; oracle: widget

- 전제: 1절 「시험 세계」(memory)·「가짜 서버」·「이동」·「누르고 있기」·「시각 대역」·「호출 순서 기록」·「남은 횟수 읽기」. 소리 켜기를 켠 패널이다: `e.01.sound_toggle`(Key `ux.epic_20261119_i2.01.sound_toggle`)을 눌러 `aria-pressed="true"` 로 만든다. `stubAudio()` 의 재생 수 칸(이하 `audio.plays`, 칸 이름은 첫 task 가 확인한다)과 `stubVibrate()` 의 `calls`(진동 호출 목록)와 `replaceSpy` 가 모두 `callLog` 에 기록한다. `STAGE_MOTION` 합이 위 시간표(`MIN_SHAKE`, `PULL_TOTAL`)와 같은지는 TC-014 가 본다. Key: `E_HOLD`·`E_BUCKET`·`E_STICK = 'ux.epic_20261119_i2.01.pulled_stick'`·`E_REMAINING = 'ux.epic_20261119_i2.01.remaining'`.
- 동작: (가) 꾹 눌러서 뽑기로 확정하고 그 시각을 `t0` 로 삼고 응답을 즉시 푼다. `t0` 직후, `t0 + 1119`, `t0 + 1120`(막대 단계가 시작), `t0 + 1120 + 1259`, `t0 + 1120 + 1260`(결과 단계)에서 `audio.plays`·`vibrate.calls.length`·`E_REMAINING` 의 숫자·`E_BUCKET` 의 `data-stage`·`E_STICK` 요소 수·`replaceSpy` 호출 수를 적고 `callLog` 를 적는다. (나) 응답을 `t0 + 1500` 에 푸는 경우를 같은 항목으로 적는다(흔들림 끝은 `max(4, ceil(1500 / 280)) × 280 = 1680`, 결과 단계는 `t0 + 1680 + 1260`). (다) 센서 흔들기(`feedShake(2×SHAKE_TARGET_BASE)`)로 확정한 (가) 와 같은 시각표. (라) (가) 의 경과 뒤 시계를 더 `SETTLE` 앞당기고 새 `callLog` 를 보지 않은 채 소리·진동·남은 횟수가 늘었는지 적는다.
- 관측 결과: (가) `t0` 직후부터 `t0 + 1120 + 1259` 까지 `audio.plays` 0, `vibrate.calls.length` 0, `E_REMAINING` 숫자 3(뽑기 전 값 그대로), `replaceSpy` 0번이다. `t0 + 1120` 에 `data-stage="pull"` 이고 `E_STICK` 이 정확히 1개이며 그때도 소리·진동 0, 남은 횟수 3 이다. `t0 + 1120 + 1260` 에 `audio.plays` 정확히 1, `vibrate.calls.length` 정확히 1, `E_REMAINING` 숫자 2, `replaceSpy` 1번(결과 주소)이다. `callLog` 에 `'sound'` 와 `'vibrate'` 가 각 1번이고 둘 다 `'replace'` 보다 앞이다. (나) 응답이 늦어도 소리·진동·남은 횟수는 결과 단계 시각(`t0 + 1680 + 1260`)에서야 한 번씩 나가고 그 전 시각에는 0 이며 숫자는 3 이다. (다) (가) 와 같은 시간표와 같은 값이다. (라) 이후 시계를 더 앞당겨도 소리·진동이 늘지 않고 `E_REMAINING` 숫자가 2 로 그대로이며 `replaceSpy` 가 1번이다(결과 단계에서 한 번씩만 낸다).

### TC-epic-20261119-i2-016 소리·진동을 끈 브라우저와 오류·끊김·소진에서는 효과가 없고 남은 횟수가 그대로이며 다시 시도가 성공해도 효과는 한 번뿐이다
verifies: AC-epic-20261119-i2-005; oracle: widget

- 전제: TC-015 와 같은 대역·`callLog`·Key 와 `E_FAIL = 'ux.epic_20261119_i2.01.fail_message'`·`E_RETRY = 'ux.epic_20261119_i2.01.retry_button'`·`E_SOLD = 'ux.epic_20261119_i2.01.sold_out_message'` 를 이 TC 안에서도 둔다. 가짜 서버가 서버 오류(500)·연결 끊김(`fetch` 거부)·소진(409)·성공(200)을 낼 수 있다. 움직임 줄이기는 꺼짐이다.
- 동작: (가) 소리 켜기를 켜지 않은 패널에서 꾹 눌러서 뽑기로 확정하고 응답을 즉시 푼 뒤 시계를 `t0 + 1120 + 1260` 까지 앞당긴다. (나) 소리 켜기를 켠 패널에서 500 응답을 푼 뒤 `t0 + SETTLE` 까지 앞당긴다. (다) 같은 조작에서 `fetch` 가 거부된다. (라) 같은 조작에서 409 응답을 푼다. (마) (나) 의 화면에서 `E_RETRY` 를 눌러 가짜 서버가 이번에는 성공(같은 요청 키)을 내게 하고 성공 응답 직후와 그 시각 + 1260 에서 같은 항목을 적는다. (바) (마) 의 시계를 더 `SETTLE` 앞당긴다.
- 관측 결과: (가) 결과 단계 시각에 `audio.plays` 0, `vibrate.calls.length` 0 이다(요청 0건). 남은 횟수는 줄어 `E_REMAINING` 숫자가 2 다(켜기와 상관없이 횟수는 줄어든다). `replaceSpy` 1번이다. (나)(다)(라) 응답 직후부터 `t0 + SETTLE` 까지 `audio.plays` 0, `vibrate.calls.length` 0, `E_REMAINING` 숫자 3(그대로)이고 `replaceSpy` 0번이다. 500·끊김은 `E_FAIL`(`role="alert"`)이, 409 는 `E_SOLD` 가 보인다. (마) 성공 응답이 오면 누른 직후에는 `E_REMAINING` 숫자 3·소리·진동 0 이고 그 시각 + 1260 에 `audio.plays` 정확히 1, `vibrate.calls.length` 정확히 1, `E_REMAINING` 숫자 2, `replaceSpy` 1번이다. 처음 요청과 다시 시도의 요청 본문 요청 키가 같다. (바) 시계를 더 앞당겨도 `audio.plays`·`vibrate.calls.length` 가 늘지 않는다(요청 키마다 한 번).

### TC-epic-20261119-i2-017 움직임 줄이기에서도 효과·남은 횟수 갱신은 막대 단계가 끝나 결과 단계로 넘어갈 때 한 번 나가고 그 전에는 없다
verifies: AC-epic-20261119-i2-005; oracle: widget

- 전제: TC-015 와 같은 대역·`callLog`·Key 를 이 TC 안에서도 둔다. 「움직임 줄이기 대역」 을 `reducedMotion: true` 로 놓는다(패널을 그리기 전에). 소리 켜기를 켠 패널이다. 움직임 줄이기에서 막대 단계는 700ms 다(`STAGE_MOTION.PULL_HOLD_MS`).
- 동작: (가) 꾹 눌러서 뽑기로 `t0` 에 확정하고 응답을 `t0 + 300` 에 푼다. `t0` 직후, `t0 + 299`, `t0 + 300`(응답이 온 순간, 바로 막대 단계), `t0 + 300 + 699`, `t0 + 300 + 700` 에서 `audio.plays`·`vibrate.calls.length`·`E_REMAINING` 숫자·`E_BUCKET` 의 `data-stage`·`E_STICK` 요소 수·`replaceSpy` 호출 수와 `callLog` 를 적는다. (나) 응답을 `t0` 에 바로 푸는 경우를 같은 시각표(`t0`, `t0 + 699`, `t0 + 700`)로 적는다. (다) 같은 조작을 `reducedMotion: false` 로 바꾼 새 패널에서 `data-motion` 만 적는다.
- 관측 결과: (가) `t0 + 300 + 699` 까지 `audio.plays` 0, `vibrate.calls.length` 0, `E_REMAINING` 숫자 3, `replaceSpy` 0번이다. `t0 + 300` 에 `data-stage="pull"` 이고 `E_STICK` 이 정확히 1개이며 그때도 소리·진동 0 이다. `t0 + 300 + 700` 에 `audio.plays` 1, `vibrate.calls.length` 1, `E_REMAINING` 숫자 2, `replaceSpy` 1번이고 `callLog` 의 `'sound'`·`'vibrate'` 가 `'replace'` 보다 앞이다. (나) 응답이 즉시 와도 `t0 + 699` 까지 효과 0·남은 횟수 3 이고 `t0 + 700` 에 한 번씩 나간다. (다) `data-motion` 이 `full` 이다(같은 코드가 움직임 줄이기를 읽어 가른다).

## 3. 엔지니어 확인 요청 (테스트 계획 N절)

TASK-0a 워커가 그 task N절에 적는 값을 이 task 가 쓴다: 1 `page_view` 전송 방식과 경로 값에서 쿼리를 빼는 곳, 2 `stubAudio()` 의 재생 수 칸 이름(머지본은 `plays: string[]`)·`stubVibrate()` 유무·소리·진동 켜기 상태를 읽는 방법, 3 가짜 타이머가 `Date.now()`·`performance.now()` 둘 다 올리는지와 패널 `t0` 가 읽는 시계, 4 `shakeStep` 의 첫 표본 처리·크기 계산·`SHAKE_NOISE_FLOOR`, 5 문구 풀의 이름과 항목 모양과 「오늘 해 볼 일」 칸 이름, 6 결과 화면·공유 페이지·패널의 진입점 이름과 `omikuji_draw` 를 내는 시점, 7 사이트 공통 틀의 가격·구매 링크 유무, 8 CI 의 브라우저 자동화 가능 여부.
