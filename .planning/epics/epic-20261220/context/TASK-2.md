# TASK-2 정본 사본

워커는 Product 를 읽지 못한다. TC-001~009 본문 원문은 context/TASK-0d.md 2절에 있다(같은 git_blob). 시그니처는 context/TASK-0a.md 1절이다.

## 1. tested-by TC

원본: product/epics/epic-20261220/test-plan.md (git_blob e1d2c54cbfbad06d67c279a1206bd578a499eb4c).

| TC | oracle | 제목 |
|---|---|---|
| TC-epic-20261220-001 | integration | 흔들기·꾹 누르기 게이지 100% 에서 뒤집혀 서버 응답과 같은 막대 하나 |
| TC-epic-20261220-002 | integration(baseline: green) | 동의하지 않으면 gtag 0건 |
| TC-epic-20261220-003 | integration(baseline: green) | 센서 값 비전송, 오락 안내 |
| TC-epic-20261220-004 | integration | 불러오기 실패·시간 초과·문맥 잃음 물러서기 |
| TC-epic-20261220-005 | integration | 프레임 하한 미달 물러서기 |
| TC-epic-20261220-006 | integration | 움직임 줄이기·WebGL 없음은 svg_only, 무거운 요청 0 |
| TC-epic-20261220-007 | integration | 첫 자바스크립트에 three·Rapier 0 |
| TC-epic-20261220-008 | integration | 출력 지연 0·0.25 모두 소리와 장면 45ms 안 |
| TC-epic-20261220-009 | widget | scheduleSyncedCues 계산 |
| TC-epic-20261220-021 | device_manual | 실기기 쥔 모습·흔들기·뒤집힘·소리 |

### TC-epic-20261220-021 실기기에서 상자를 쥔 모습·흔들기·저절로 뒤집힘·소리가 맞게 느껴진다
verifies: AC-epic-20261220-001, AC-epic-20261220-003; oracle: device_manual; web-path: /ko/omikuji

- 전제: 미리보기 배포(HTTPS). iPhone(Safari)·Android(Chrome) 각 한 대, 데스크톱 브라우저 하나. 폰 한 대는 블루투스 이어폰.
- 동작: 폰에서 「소리·진동 켜기」 를 켜고 흔들어 뽑는다. 데스크톱에서 꾹 눌러 뽑는다. 기기마다 한 번 이상.
- 관측: 상자가 시제품처럼 황동 모서리 육각 나무 상자, 쥔 각도 앞으로 약 26도, 손목 꺾임. 게이지가 차면 손을 떼도 뒤집혀 막대 하나가 나온다. 번호를 읽을 수 있다. 블루투스 이어폰에서도 딸깍이 막대 나올 때, 열림이 번호 보일 때 들린다. 화면이 끊겨 뽑기가 막히지 않는다.
- 비고: 서명(SGN)에 기기·OS·브라우저를 적는다. 판정 수치는 TC-001·008 이 본다.

## 2. ADR-0069 2.1 장면 모듈과 불러오기

원본: product/decisions/adr/0069-omikuji-hex-box-slips-free-open.md (git_blob edb1ef8f1c648f53b8c77b74b261d79aa517a5e2).

- 바깥에서 들어오는 길은 `box-3d/load.ts` 의 `import('./scene')` 한 곳. `scene.ts` 와 그 아래만 `three`, `three/examples/jsm/loaders/GLTFLoader.js`, `three/examples/jsm/libs/meshopt_decoder.module.js`, `@dimforge/rapier3d-compat` 를 정적으로 import 한다.
- 그 밖의 addon(RoomEnvironment 등)은 금지. 환경광은 반구광 하나와 방향광 둘. 재질은 GLB 값.
- 시제품 `common.js` 는 옮기지 않는다. 소리·진동은 ADR-0059 엔진과 소리 예약기, 프레임은 `renderStep` 의 `frame` 입력.
- 막대 24개·육각 충돌체·쥔 각도(약 26도)·흔들기·손목 꺾임 상수를 시제품 `sim-rapier.js`·`hand.js` 에서 `box-3d/proto-constants.ts` 로. 시드 난수는 옮기지 않는다. 처음 놓임은 시드 없는 `Math.random`(연출용).
- 판: `webgl`·`fallback`·`svg_only` 셋. `svg_control` 과 `pickRenderArm`·`seedRenderArm` 은 걷는다. 받을 수 있는 기기(`canUseWebGL2()` 참, reduced-motion 아님, online)는 모두 상자 장면. 아니면 처음부터 `svg_only` 이고 `load.ts` 를 부르지 않는다.
- `RENDER_LIMITS`: 불러오기 한도 6,000ms(`import('./scene')` 시작부터 첫 프레임까지, Rapier 초기화·GLB 포함). 프레임 하한은 준비 600ms 동안 24fps, 그린 뒤 2초 창 20fps.
- 물러서기 원인(모듈 실패·Rapier 초기화 실패·GLB 실패·시간 한도·프레임 하한·`webglcontextlost`)은 모두 같은 처리: SVG 상자로 바꾸고 그 화면에서 꾹 눌러 뽑기로 결과까지. `omikuji_render`(`fallback`) 한 번 더, 같은 때 `omikuji_fallback` 한 번.
- 첫 번들: 뽑기 화면과 첫 화면 첫 자바스크립트에 three·Rapier 코드 0. `THREE_MARKERS`·`RAPIER_MARKERS`(`AGFzbQ`, `rapier`).

## 3. ADR-0069 2.2 막대 하나 내보내기

- 게이지 100% 에서 판·입력과 상관없이 발급 요청 하나. 응답이 오면 뒤집힘 대본 시작. 실패는 ADR-0035 오류 안내, 뒤집지 않는다.
- 0ms 에 상자를 뒤집기 시작. 다 뒤집히면 구멍 안쪽 감지 충돌체에 처음 닿은 막대 하나만 내보내고 구멍을 고정 충돌체로 막는다.
- `EXIT_AT_MS`(900) 까지 닿은 막대가 없으면 가장 가까운 막대를 운동학 몸체로 바꿔 끌어낸다. 일찍 감지돼도 운동학으로 바꿔 `EXIT_AT_MS` 에 구멍을 벗어나게 맞춘다.
- 막대 끝면에 캔버스 텍스처로 「第 NN 番」(응답 `stickNo`). 서체는 페이지의 명조 토큰, 새 글꼴 파일 없음.
- DOM `ux.epic_20261220.01.stick_number` 에 `OPEN_AT_MS`(1,500ms) 에 처음 그린다.
- 장면과 브라우저 쪽 난수는 번호·등급·문구를 정하지 않는다.

## 4. ADR-0069 2.4 소리와 장면 맞추기

- 뒤집힘 시작 t0. 막대가 구멍을 벗어나는 프레임 t0 + 900, 번호가 처음 그려지는 프레임 t0 + 1500.
- 뒤집힘 시작 때 `scheduleSyncedCues` 가 딸깍·열림을 한꺼번에 예약한다. `getOutputTimestamp()` 로 performance 시각을 문맥 시각으로 옮긴다. 재생 예정 시각 = 장면 시각 − `outputLatency`(없으면 `baseLatency`, 없으면 0). 이미 지났으면 바로 재생하고 `omikuji:sync-late` 표지.
- 프레임 쪽: 막대는 `EXIT_AT_MS` 프레임에 구멍을 벗어나고 번호는 `OPEN_AT_MS` 이후 첫 rAF 에서 그린다.
- 운영 코드가 `performance.mark` 넷을 남긴다: `omikuji:stick-exit`·`omikuji:number-shown`(실제 그린 프레임), `omikuji:click-audible`·`omikuji:open-audible`(예정 시각 + 출력 지연을 performance 축으로).
- 소리는 「소리·진동 켜기」 뒤에만. 꺼져 있으면 예약하지 않는다. SVG 판 소리는 앞 에픽 그대로. 딸깍·열림은 Web Audio 합성, 소리 파일 없음.

## 5. ADR-0069 2.7 지표 이벤트

- `trackEvent` 하나, 동의 전 GA4 호출 없음, 측정 ID 는 `GA4_MEASUREMENT_ID` 빌드 환경 값.
- `omikuji_render` 허용 값 `webgl`·`fallback`·`svg_only`. `svg_control` 은 허용 표에서 빠지고 보내는 곳도 없다.
- `omikuji_draw` 의 `grade` 허용 값을 열 등급으로. 매개변수 `grade`·`draw_index`·`input`·`visit`·`render`. 번호·문구·토큰·뽑기 ID·센서 값은 허용 표에 없다.
- 새 `omikuji_fallback`(매개변수 없음). 물러설 때 `omikuji_render`(`fallback`)와 같은 때 한 번.
- 공유·본편 길 이벤트 넷은 앞 에픽 그대로.

## 6. 뽑기 화면 명세 요지

원본: product/epics/epic-20261220/ux/screens/UX-epic-20261220-01.md (git_blob 8bd1e7adaa10d18ae1881226e7e8080e899a90aa).

- 폭 390 상자 칸 높이 300, 폭 1280 높이 420, 본문 최대 폭 640. 데스크톱 주 행동은 「꾹 눌러서 뽑기」, 「흔들기 시작」 은 센서 기기에서만.
- 게이지 높이 8(빈 칸 line, 찬 칸 text), role=progressbar. 주 행동 gold 높이 52, 대체 버튼 테두리 높이 44.
- SVG 상자(fallback): 면 셋 육각기둥, 위·아래 gold-soft 띠, 윗면 왼쪽 치우친 구멍, 가운데 면 세로 글씨 「운세」. 대체 텍스트 「황동 마개를 씌운 육각 나무 오미쿠지 상자」. 따로 오류 문구 없음. 움직임 줄이기면 흔들리지 않고 게이지만 찬다.
- 소리 안내 「막대가 나올 때 딸깍, 번호가 보일 때 열리는 소리가 나요.」, 소개 「하루 세 번, 오미쿠지 상자를 흔들어 대길부터 대흉까지 열 등급 가운데 하나를 뽑아요. 결과는 등급 그림과 시조 한 수, 소원부터 건강까지 여덟 항목 풀이로 보여 드려요.」
- 앞 증분 Key(omikuji_draw·three_js_bucket·omikuji_shake_sound_haptics)는 글자 그대로 쓴다. 새 Key: `ux.epic_20261220.01.box_scene`·`fallback_box`·`stick_number`·`notice`.
- 제목 「흔들어 뽑는 오늘의 운세」 와 설명·주소는 바꾸지 않는다(release.json 스모크 문구, git_blob 45b5248e3e70cc4761000541e4ded5a721df262e).

## 7. ADR-0069 7절 CI 체크

CIC-0001(필수) 다섯 명령은 context/TASK-0a.md 5절. CIC-0002(비필수) `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`.
