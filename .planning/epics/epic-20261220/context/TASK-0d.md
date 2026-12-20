# TASK-0d 정본 사본

워커는 Product 를 읽지 못한다. 아래는 이 task 가 따르는 원문 사본이다. TASK-1·TASK-2 의 context 도 TC 본문은 이 파일 2절을 가리킨다.

## 1. 테스트 계획 1절 공통 규칙

원본: product/epics/epic-20261220/test-plan.md (git_blob e1d2c54cbfbad06d67c279a1206bd578a499eb4c).

- 코드 앵커: Vitest `it('TC-epic-20261220-NNN <시나리오>', ...)`, Playwright `test('TC-epic-20261220-NNN <시나리오>', ...)`. TC-ID 를 테스트 이름 앞머리에 둔다.
- oracle: widget 은 Vitest 로 순수 함수·내용 모듈을 직접 부른다. integration 은 ① 운영 빌드(`next build && next start`) 위 Playwright chromium ② 실제 발급 경로와 `DrawStore` 시험용 구현을 태우는 Vitest 다. 빌드 산출물(청크)을 읽는 검사도 integration 이다. golden 은 쓰지 않는다.
- Key: 화면 요소는 `data-ux-key` 로만 찾는다. 값은 레지스트리 표기에서 `uxkey:` 를 뺀 문자열이다. 시험 파일 안 상수 한 곳에 모은다.
- 값 표: 등급 열 이벤트 값과 확률(만분율 1000·1600·1400·1400·800·1000·800·1000·700·300), 항목 순서(wish·waiting·lost·travel·business·study·love·health)는 시험 파일 안 표로 옮겨 견준다. 구현 모듈의 상수를 기대값으로 쓰지 않는다.
- 장면 대역: 물러서기 실패는 `page.route` 와 `fakeBoxSceneModule`(6절 `BoxSceneModule` 꼴의 시험 쪽 대역)로 만든다. 운영 코드에 시험 강제 스위치를 두지 않는다. 운영 GA4·운영 D1·외부 네트워크에 닿지 않는다.
- 번들 표지: `THREE_MARKERS`(기존 시험 지원)와 `RAPIER_MARKERS`(base64 wasm 머리 `AGFzbQ`, `rapier`)는 시험 지원 상수다.
- 이벤트 읽기: 동의 배너 수락 버튼(`[data-sdlc-consent=accept]`)을 누른 뒤 init script 로 `window.gtag` 호출을 기록하는 탐침(앞 에픽 `installGtagProbe` 꼴)을 단다. 측정 ID 는 시험용 가짜 값이다.
- 브라우저: webgl 판 TC 는 chromium 을 SwiftShader WebGL 로 띄운다. 폭 375 는 `isMobile`·`hasTouch`, 폭 1280 은 데스크톱이다.
- 흔들기 흉내: init script 로 `DeviceMotionEvent` 권한을 허용으로 두고 `devicemotion` 을 일정 간격으로 보낸다.
- 시험 위치: `test/acceptance/epic-20261220/`. CIC-0002 가 돌리고 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다.
- 머리 단언: 공통 머리 단언은 그 TC 가 관측하는 요소의 Key 가 화면에 있는지까지만 본다. 다른 task 가 채울 상수·스위치·함수 값을 머리에서 견주지 않는다. `FREE_OPEN` 값은 TC-019·020 본문에서만 본다.
- `baseline: green` 은 TC-002·003·018 뿐이다. 나머지는 스텁 대상으로 assertion 실패(red)여야 한다.

4절 실행 환경: chromium, webgl TC(001·004·005·008)는 `--use-angle=swiftshader --enable-unsafe-swiftshader`. 폭 375(높이 812)·1280(높이 800). 시간대 `Asia/Seoul`. 시험용 D1 은 로컬(wrangler·miniflare)이고 이관을 모두 적용해 `omikuji_draws`·`omikuji_slips` 둘 다 있다.

## 2. TC 원문(테스트 계획 2절)

원본: 같은 파일 (git_blob e1d2c54cbfbad06d67c279a1206bd578a499eb4c). 제목줄과 링크 줄은 그대로, 본문은 판정에 필요한 문장을 그대로 옮겼다.

### TC-epic-20261220-001 폰 흔들기와 데스크톱 꾹 누르기 모두 게이지 100% 에서 상자가 뒤집혀 서버 응답과 같은 막대가 하나 나온다
verifies: AC-epic-20261220-001; oracle: integration; observes: EVT-epic-20261220-01, EVT-epic-20261220-02

- 전제: 운영 빌드. WebGL2, `prefers-reduced-motion: no-preference`. 분석 쿠키 동의, gtag 탐침. 그날 기록 없는 새 브라우저 토큰.
- 동작: 갈래 A 폭 375 에서 `/ko/omikuji` 를 열고 `ux.omikuji_draw.01.shake_start` 를 누른 뒤 devicemotion 흉내로 게이지 100%. 갈래 B 새 문맥 폭 1280 에서 `ux.omikuji_draw.01.hold_button` 을 게이지 100% 까지 누름. 게이지가 찬 뒤 입력 없음.
- 관측(두 갈래):
  - `ux.epic_20261220.01.box_scene` 이 보인다.
  - `POST /api/omikuji/draws` 1건. 응답 `DrawIssuedResponse` 의 `stickNo`·`kstDay`·`drawIndex` 를 잡는다. `stickNo` 가 있다.
  - 등급은 응답에 없다. 시험용 D1 `omikuji_slips` 에서 토큰·`kstDay`·`drawIndex` 로 발급 행을 읽어 `grade`·`stick_no`·`poem_no`·`item_lines`·`draw_id` 를 기대값으로 쓴다. 행은 정확히 1개, `stick_no` = 응답 `stickNo`.
  - `OPEN_AT_MS` 보다 3초 더 기다린 뒤 `performance.getEntriesByName('omikuji:stick-exit')` 가 정확히 1개.
  - `ux.epic_20261220.01.stick_number` 는 하나이고 「第 NN 番」 숫자가 응답 `stickNo` 와 같다.
  - 결과 화면 `ux.epic_20261220.02.stick_line` 번호 = `stickNo`. `ux.omikuji_draw.02.grade_name`·`ux.epic_20261220.02.grade_hanja` 는 발급 행 `grade` 의 한국어·한자 이름.
  - gtag: `omikuji_render` 정확히 1건(`render`=`webgl`), `omikuji_draw` 정확히 1건(`grade` = 발급 행 `grade`, `render`=`webgl`). 갈래 A `input`=shake, B `input`=alt.
  - 두 이벤트 매개변수 키는 `grade`·`draw_index`·`input`·`visit`·`render` 의 부분집합. 막대 번호·문구·토큰·뽑기 ID·센서 값을 하나씩 견줘 0개.
- 비고: release.json 스모크 `tc`.

### TC-epic-20261220-002 분석 쿠키에 동의하지 않으면 뽑기를 해도 gtag 호출이 0건이다
verifies: AC-epic-20261220-001; oracle: integration; baseline: green

- 전제: 운영 빌드, 폭 1280, 새 토큰. 동의 배너에서 「허용 안 함」. gtag 탐침, GA 수집 주소 요청을 센다.
- 동작: 꾹 눌러서 뽑기로 결과 화면까지.
- 관측: 결과 화면이 보이고 gtag 호출 0건, GA 수집 요청 0건.

### TC-epic-20261220-003 뽑기 요청에 센서 값이 실리지 않고 오락 목적 안내가 그대로 보인다
verifies: AC-epic-20261220-001; oracle: integration; baseline: green

- 전제: 운영 빌드, 폭 375, 움직임 줄이기 켬(svg_only), 새 토큰.
- 동작: 흔들기를 흉내 내 결과 화면까지. 모든 요청 본문을 모은다.
- 관측: 요청 본문에 흉내 낸 devicemotion 값(가속도 숫자 문자열)이 없다. 뽑기 화면과 결과 화면에 오락 목적 안내 문구가 보인다.

### TC-epic-20261220-004 모듈 불러오기 실패·시간 초과·문맥 잃음 세 경우 모두 SVG 판으로 물러서 결과에 닿는다
verifies: AC-epic-20261220-002; oracle: integration; observes: EVT-epic-20261220-02, EVT-epic-20261220-03

- 전제: 운영 빌드, WebGL2, 움직임 줄이기 끔, 동의, gtag 탐침. 경우마다 새 문맥·새 토큰.
- 동작: ① `page.route` 로 장면 청크 요청이나 `/omikuji/box/omikuji-box.glb` 요청을 실패(두 하위 경우). ② 장면 청크 응답을 6000ms 보다 1초 늦게 돌려준다(실제 시간, 한도 값은 시험 파일에 6000). ③ `box_scene` 이 보인 뒤 `WEBGL_lose_context.loseContext()`. 이어서 `hold_button` 을 게이지가 찰 때까지 누른다.
- 관측(경우마다): `ux.epic_20261220.01.fallback_box` 가 보인다. `POST /api/omikuji/draws` 1건, 결과 화면(`ux.epic_20261220.02.stick_line`)에 닿는다. `omikuji_render`(`fallback`) 1건, `omikuji_fallback` 1건(매개변수 없음). `svg_control` 0건. ③ 은 `webgl` 1건 뒤에 `fallback` 1건.

### TC-epic-20261220-005 그려진 뒤 프레임이 하한 아래로 떨어지면 SVG 판으로 물러선다
verifies: AC-epic-20261220-002; oracle: integration; observes: EVT-epic-20261220-03

- 전제: TC-004 와 같다. 장면 모듈을 `fakeBoxSceneModule` 로 바꿔 끼운다. 대역은 그려진 뒤 `runningFps`(20) 아래 프레임 간격을 `runningWindowMs`(2000ms) 넘게 보고한다.
- 동작: 기다린 뒤 꾹 눌러서 뽑는다.
- 관측: `fallback_box` 가 보이고 결과 화면에 닿는다. `omikuji_render`(`fallback`) 1건, `omikuji_fallback` 1건.

### TC-epic-20261220-006 움직임 줄이기와 WebGL 없음 문맥은 처음부터 SVG 판만 쓰고 무거운 모듈 요청이 0건이다
verifies: AC-epic-20261220-002; oracle: integration; observes: EVT-epic-20261220-02

- 전제: 운영 빌드, 동의, gtag 탐침. 네트워크 요청을 모두 기록.
- 동작: ① `reducedMotion: 'reduce'` 로 열고 꾹 눌러 뽑는다. ② init script 로 `getContext` 가 `webgl2`·`webgl` 에 null. 같은 동작.
- 관측: 장면 청크·GLB·meshopt 디코더 요청 0건. `THREE_MARKERS`·`RAPIER_MARKERS` 를 담은 응답 0건. `fallback_box` 로 결과에 닿는다. `omikuji_render` 1건 `svg_only`, `svg_control`·`fallback` 0건.

### TC-epic-20261220-007 뽑기 화면과 첫 화면이 처음 받는 자바스크립트에 three·Rapier 코드가 0개다
verifies: AC-epic-20261220-002; oracle: integration

- 동작: `/ko/omikuji`·`/omikuji`·`/ko`·`/` 를 움직임 줄이기 문맥으로 열고 `load` 까지 받은 스크립트 본문을 모은다.
- 관측: `THREE_MARKERS` 와 `RAPIER_MARKERS` 0개. WebGL 있는 문맥에서 장면 청크 요청을 막고 다시 해도 첫 스크립트 묶음에서 0개.

### TC-epic-20261220-008 출력 지연 0초와 0.25초 모두 딸깍·열림 소리가 막대 나옴·번호 표시와 45ms 안에 귀에 닿는다
verifies: AC-epic-20261220-003; oracle: integration

- 전제: 운영 빌드, 폭 1280, WebGL2, 움직임 줄이기 끔. init script 로 `AudioContext` 덮개: `outputLatency` 갈래마다 0·0.25, `getOutputTimestamp()` 는 `{ contextTime: currentTime, performanceTime: performance.now() }`, `AudioScheduledSourceNode.prototype.start(when)` 을 감싸 `when`·`currentTime`·`performance.now()` 기록.
- 동작: `getByRole('button', { name: '소리·진동 켜기' })` 를 누르고 `ux.omikuji_shake_sound_haptics.01.feedback_note` 가 보이는지 본 뒤 꾹 눌러 상자 장면으로 한 번 뽑는다. 갈래마다 새 문맥.
- 관측: `omikuji:stick-exit`·`omikuji:number-shown` 1개씩. `start(when)` 을 `when` 으로 묶어(10ms 안은 한 소리) 이른 묶음이 딸깍, 늦은 묶음이 열림. 귀에 닿는 시각 = 기록 `performance.now()` + (`when` − `currentTime` + `outputLatency`) × 1000. 딸깍과 `stick-exit`, 열림과 `number-shown` 차가 각각 45ms 이하. `omikuji:click-audible`·`omikuji:open-audible` 표지가 셈한 값과 10ms 안. `omikuji:sync-late` 0개.

### TC-epic-20261220-009 scheduleSyncedCues 가 출력 지연을 빼서 예약 시각을 정한다
verifies: AC-epic-20261220-003; oracle: widget

- 전제: Vitest. 가짜 `AudioContext`(`outputLatency`·`baseLatency`·`currentTime`)와 대본 시각 둘(900·1500 에 해당).
- 동작: 지연 0·0.25, `baseLatency` 만, 둘 다 없음으로 `scheduleSyncedCues(ctx, timeline, now)`.
- 관측: `effectiveOutputLatency` 가 0, 0.25, `baseLatency`, 0. `start(when)` 마다 `when + 지연` 을 performance 축으로 옮긴 값과 `exitAt`·`openAt` 차 45ms 이하. `clickAudibleAt`·`openAudibleAt` 이 45ms 안이고 `late` false. 지연이 대본보다 크면(1.2초) 바로 재생, `late` true, `omikuji:sync-late` 표지.

### TC-epic-20261220-010 서로 다른 요청 키로 1만 번 발급한 등급 분포가 확률표와 맞고 같은 요청 키는 같은 결과다
verifies: AC-epic-20261220-004; oracle: integration

- 전제: Vitest. 실제 발급 경로(`POST /api/omikuji/draws` 처리 함수, `cryptoRandom`·`drawSlipOutcome`·`issueSlip`)와 `DrawStore` 메모리 구현. 호출마다 다른 토큰.
- 동작: 서로 다른 요청 키로 10,000번. 응답과 `findSlipByRequestKey` 의 `SlipRecord` 를 모은다. 요청 키 하나(같은 토큰)로 다시 부른다.
- 관측: `SlipRecord.grade` 빈도의 카이제곱 통계량이 자유도 9 임계값 33.72 이하(기대 빈도 1000·1600·1400·1400·800·1000·800·1000·700·300). 응답 `stickNo` = `SlipRecord.stickNo`. 번호 1~100 안, 1~100 각각 한 번 이상. 다시 부른 응답 `replay: true`, `stickNo`·`kstDay`·`drawIndex` 같음. `grade`·`stickNo`·`poemNo`·`artNo`·`itemLines`·`drawId` 같음. slip 행 수 늘지 않음.

### TC-epic-20261220-011 발급 코드와 뽑기 화면 번들에 시드 난수 생성기를 부르는 곳이 0곳이다
verifies: AC-epic-20261220-004; oracle: integration

- 동작: `apps/web/src/`(이 저장소는 운영 소스 디렉토리 전체: TASK-0a 2절 실제 배치) 에서 `createSeededRandom`·`mulberry32`·`xorshift` 를 찾는다. `/omikuji` 클라이언트 청크(장면 청크 포함)에서 같은 이름과 상수 `0x6D2B79F5`(10진 `1831565813`)를 찾는다. 서버 번들(`.open-next` 발급 경로)에서도 찾는다.
- 관측: 세 곳 모두 0곳. 시험 지원의 seeded-random 파일은 대상 밖.

### TC-epic-20261220-012 열 등급 각각의 결과 화면에 번호·등급 이름·그림·시조 세 줄·여덟 항목·본편 길이 정한 순서로 보인다
verifies: AC-epic-20261220-005; oracle: integration

- 전제: 운영 빌드, 폭 375. 시험용 D1 에 열 등급마다 slip 하나씩 서로 다른 날로. 문구·그림·막대 번호 고정. 토큰 쿠키를 맞춘다.
- 동작: 열 결과 주소(`/omikuji/result/<KST 날짜>/<회차>`)를 연다.
- 관측: 문서 순서 `ux.epic_20261220.02.stick_line`(넣은 번호) → `ux.omikuji_draw.02.grade_name` → `ux.epic_20261220.02.grade_hanja` → `ux.omikuji_draw.02.result_art` → `sijo_chojang`·`sijo_jungjang`·`sijo_jongjang`(비지 않음) → `ux.epic_20261220.02.item_list` → `ux.omikuji_draw.02.saju_cta`. `result_art` 는 `<img>`, `src` 가 `/omikuji/art/<grade>-<n>.svg`, `alt` 비지 않음. `item_wish`…`item_health` 가 이 순서, 각 줄은 항목 이름과 비지 않은 문구. 흉 계열도 같은 배치와 `saju_cta`. 오류 화면 0번.

### TC-epic-20261220-013 새 판 결과 화면에서 저장·공유 버튼을 보이고 공유하면 공유 이벤트가 나간다
verifies: AC-epic-20261220-005; oracle: integration; observes: EVT-epic-20261220-04, EVT-epic-20261220-05

- 전제: TC-012 의 D1. 동의, gtag 탐침, 클립보드 허용.
- 동작: 길 등급 결과를 열고 `ux.omikuji_draw.02.share_box` 가 보이게 스크롤한 뒤 `ux.omikuji_draw.02.copy_link` 를 누른다.
- 관측: `omikuji_share_view` 1건. `omikuji_share` 1건, `method` 는 링크 복사 값. 매개변수에 번호·문구·토큰·뽑기 ID 없음.

### TC-epic-20261220-014 새 판 결과 화면은 흉 계열에서도 본편 길을 보이고 누르면 본편 이벤트가 나간다
verifies: AC-epic-20261220-005; oracle: integration; observes: EVT-epic-20261220-06, EVT-epic-20261220-07

- 동작: 대길·대흉 결과를 열고 `saju_cta` 가 보이게 스크롤. 대흉에서 `saju_cta` 를 누른다.
- 관측: 두 화면 `omikuji_saju_cta_view` 1건씩. 누른 뒤 `omikuji_saju_cta_click` 1건, 생년월일 입력으로 이동. 이동한 화면에 가격 표시와 결제 링크 0개.

### TC-epic-20261220-015 문구 풀이 칸마다 3줄 이상이고 겹침이 없으며 흉·건강 문구가 기준표를 지킨다
verifies: AC-epic-20261220-006; oracle: widget

- 전제: Vitest(node). `content/omikuji/slips.ko.ts`. 금지 표현 기대표는 3절 기준표를 시험 파일에 옮긴 것.
- 동작: `OMIKUJI_SLIP_POOL_KO` 를 직접 검사하고 `validateOmikujiSlips` 를 부른다. 금지 표현을 넣은 사본과 한 칸을 2줄로 줄인 사본으로 양성 대조.
- 관측: 80칸 모두, 칸마다 3줄 이상, 같은 칸 중복 0. 등급마다 시조 3편 이상, 각 세 줄. 흉 계열 모든 문구(항목·시조)에 흉 기준표 표현 0. 모든 건강 문구에 건강 기준표 표현 0, 「병」 글자 0. 두 금지 상수가 기대표를 모두 담음. 원본에 빈 배열, 두 사본에 위반 하나 이상.

### TC-epic-20261220-016 등급마다 SVG 그림이 2장 이상이고 두 등급이 같은 그림 파일을 함께 쓰지 않는다
verifies: AC-epic-20261220-006; oracle: widget

- 동작: `OMIKUJI_SLIP_POOL_KO.art` 와 `public/omikuji/art/` 를 읽는다.
- 관측: 등급마다 2장 이상, 경로 `/omikuji/art/<grade>-<n>.svg`. 파일이 있고 `<svg` 로 시작, `href="http` 0개. `alt` 비지 않음. 등급끼리 같은 경로 0, 같은 내용 해시 0.

### TC-epic-20261220-017 옛 일곱 단계 기록의 결과 주소가 처음 결과 그대로 열리고 기록 값이 바뀌지 않는다
verifies: AC-epic-20261220-007; oracle: integration

- 전제: `omikuji_draws` 에 일곱 단계(`daeun`·`jungun`·`soun`·`botong`·`sohyung`·`junghyung`·`daehyung`)마다 하나씩 다른 날로. 문구 번호 고정, 기대값은 옛 문구 풀 번호로 시험 파일에 적음. 그 날짜 `omikuji_slips` 행 없음.
- 관측: 옛 판(`grade_name` 처음 단계 이름, 시조 세 줄, `ux.omikuji_draw.02.reading` 처음 풀이). 새 판 요소(`stick_line`·`grade_hanja`·`item_list`) 0개, 오류 0번. 연 뒤 단계 값·문구 번호 같음, `omikuji_slips` 행 수 그대로. 옛 흉 계열은 본편 길 없음, `omikuji_saju_cta_view` 0건.

### TC-epic-20261220-018 옛 기록 세 번이 있는 날에는 네 번째 뽑기가 막히고 옛 기록이 바뀌지 않는다
verifies: AC-epic-20261220-007; oracle: integration; baseline: green

- 전제: `omikuji_draws` 에 오늘(KST) 그 토큰 기록 셋.
- 동작: `/ko/omikuji` 를 열고 새 요청 키로 발급 한 번.
- 관측: `ux.omikuji_draw.01.exhausted_message`·`last_result_link` 가 보인다. 발급은 한도 초과 응답, 세 행 그대로.

### TC-epic-20261220-019 구매 기록이 없는 브라우저도 유료였던 내용을 모두 보고 가격·구매 버튼·결제 링크가 0개다
verifies: AC-epic-20261220-008; oracle: integration

- 전제: 운영과 같은 빌드. 유료 자리 목록은 시험 파일 표(결과 화면 유료 안내 자리, 기간 상세 셋, 그룹 상세, 열어보기 단계, TASK-0a 확정 주소).
- 동작: A 구매 기록 없는 새 브라우저로 목록 화면을 연다. B 배포 전 확정 구매 기록을 넣은 시험 사용자로 같은 화면.
- 관측: A 모든 화면에 `ux.open_to_unlock.01.report_area`·`section_title`·`section_body`, 섹션 수 = 전체 섹션 수, 블러·잠금 0. 숫자 뒤 「원」 0, 구매 버튼 0, 결제 링크 0. `ux.epic_20261220.03.free_note` 보임. B 섹션 제목·본문이 A 와 같다. 두 갈래 열람 시각 저장 요청 0건.

### TC-epic-20261220-020 결제 화면 주소를 직접 열어도 결제 요청이 0건이고 결제 모듈과 구매 이벤트가 사라졌다
verifies: AC-epic-20261220-008; oracle: integration

- 전제: 운영과 같은 빌드, 동의, gtag 탐침, 결제 대행 도메인 요청을 센다.
- 동작: 결제 화면 주소를 상품마다 직접 연다(리포트를 정할 수 있는 것·없는 것). 경로 목록은 TC-019 표. TC-019 화면을 다시 돈다.
- 관측: 307 로 리포트 주소, 정할 수 없으면 첫 화면. 결제 대행 요청 0건, 구매 기록 행 수 같음. `purchase_button_click`·`checkout_view` 0건. 클라이언트 청크에 `@portone/browser-sdk` 0곳.

TC-021(device_manual)은 서명 TC 라 이 task 가 쓰지 않는다. 원문은 context/TASK-2.md.

## 3. 흉·건강 문구 기준표

원본: product/epics/epic-20261220/ux/screens/UX-epic-20261220-02.md N절 (git_blob 1d68c30e6c90a2421adad3e1dc89ea336e9b6005).

- 흉 문구 기준표(소흉·흉·대흉의 모든 문구): 불길, 재앙, 화를 입, 조심하지 않으면, 큰일, 위험, 망하, 죽, 사고, 병, 저주, 액운, 불태우, 없애, 풀어 드려, 막으려면, 지금 바로, 결제, 구매, 숫자 뒤 「원」.
- 건강 문구 기준표(모든 등급의 건강 항목): 병명 판정(「~병이 있어요」 꼴), 약 이름, 치료·진료 권유 금지. 건강 항목 이름 말고는 「병」 글자 금지.
- 다시 나오지 않아야 하는 앞 에픽 결제 요소: `ux.epic_20261104.03.sticky_buy_bar`, `ux.epic_20261104.03.sticky_buy_button`, `ux.epic_20261104.04.checkout_block`, `ux.epic_20261104.04.price`, `ux.open_to_unlock.04.pay_button`, `ux.open_to_unlock.01.open_button`, `ux.open_to_unlock.01.toc`, `ux.open_to_unlock.01.pre_open_notice`.

## 4. 이벤트 매개변수

원본: product/epics/epic-20261220/analytics-spec.md (git_blob c91c2293a48e0456eaf249c6eb1a9a9ecf977c3d).

- `omikuji_draw`: `grade`(열 등급 값)·`draw_index`·`input`(`shake`·`alt`)·`visit`·`render`. 새 발급 결과 화면 첫 그림에 한 번.
- `omikuji_render`: `render`(`webgl`·`fallback`·`svg_only`). 판이 정해질 때 한 번, 물러서면 `fallback` 한 번 더.
- `omikuji_fallback`: 매개변수 없음. 물러설 때 한 번.
- `omikuji_share_view`·`omikuji_share`(`method`)·`omikuji_saju_cta_view`·`omikuji_saju_cta_click`: 앞 에픽 정의 그대로.
