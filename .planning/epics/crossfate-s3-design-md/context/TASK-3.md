# context/TASK-3: TC-005·006·007·012·013·016 원문과 ADR-0078 2.8·2.9 사본

원본과 해시(입력 매니페스트의 `git_blob`):

- Product `epics/crossfate-s3-design-md/test-plan.md` `83c2f7cc17b4849fe8dfe3892916fcd919a901a2`
- Product `decisions/adr/0078-jogakbo-tokens-santong-scene.md` `33a85b0ff929cdaf07698d6ec0819c12932d6224`
- Product `epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.md` `09f11ec7758fae3b3d5ac9e813ec39aae7f1e92a`(요지는 `../brief.md` 4.2)
- Product `epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-03.md` `fa889df3cdc78f45e065871d4a3c489c45ad552c`(요지는 `../brief.md` 4.3)

6절 시그니처는 `TASK-0a.md` 에 있다.

## TC 원문

### TC-crossfate-s3-design-md-005 390x844 와 1280x800 에서 산통 장면 캔버스가 장면 칸 안에 잘림 없이 보이고 꾹 눌러서 뽑으면 결과 화면과 두 이벤트가 1건씩 나온다
verifies: AC-crossfate-s3-design-md-005; oracle: integration; observes: EVT-crossfate-s3-design-md-03, EVT-crossfate-s3-design-md-04

- 전제:
  - 운영 빌드다. chromium 은 SwiftShader 로 WebGL2 가 있고 `reducedMotion: 'no-preference'` 다. 밝은 판이다.
  - 분석 쿠키에 동의했고 gtag 탐침을 달았다.
  - 그날 뽑기 기록이 없는 새 브라우저 토큰으로 시작한다. 문맥은 390x844 와 1280x800 이고 문맥마다 새 토큰이다.
- 동작: `/ko/omikuji` 를 열고 스크롤하지 않은 채 `ux.epic_20261220.01.box_scene` 이 보일 때까지 기다린다. 캔버스를 잰다. 이어서 `ux.omikuji_draw.01.hold_button` 을 누른 채 `ux.omikuji_draw.01.gauge` 의 `aria-valuenow` 가 100 이 될 때까지 기다린 뒤 뗀다. 버튼이 뷰포트 밖이면 버튼만 보이게 스크롤하되 캔버스 측정은 스크롤 전에 끝낸다.
- 관측 결과(문맥마다):
  - `ux.crossfate_s3_design_md.02.scene_frame` 안에 `ux.three_js_bucket.01.bucket_slot` 이 있고 그 안에 `box_scene` 이 있다. `box_scene` 안의 `canvas` 는 하나다.
  - 그 `canvas` 의 `getBoundingClientRect()` 가 `left >= 0`, `top >= 0`, `right <= innerWidth`, `bottom <= innerHeight` 를 만족하고 `bucket_slot` 의 사각형 안에 있다. 넓이가 0 이 아니다.
  - `canvas` 의 그려진 크기 비율(`clientWidth/clientHeight`)과 그리기 버퍼 비율(`width/height`)의 차가 2% 안이다. 늘이거나 눌러 잘린 꼴이 아니다.
  - 캔버스 크기가 시험 표 값에서 ±2px 안이다. 390 은 294x330, 1280 은 464x476 이다. `SCENE_CANVAS_SIZE` 가 같은 값인지도 본다.
  - 게이지가 찬 뒤 뽑기 결과 화면이 열리고 `ux.epic_20261220.02.stick_line`·`ux.omikuji_draw.02.grade_name` 이 보인다.
  - gtag 기록에 `omikuji_render` 가 정확히 1건(`render`=`webgl`)이고 `omikuji_draw` 도 정확히 1건이다. 매개변수는 analytics-spec 정의 그대로이고 새 키가 없다.
- 비고: release.json 스모크 `tc` 다. 스모크는 운영에서 `/ko/omikuji` 를 열고 제목 「흔들어 뽑는 오늘의 운세」 를 찾는다.

### TC-crossfate-s3-design-md-006 뽑기 장면이 산통 모델 하나만 불러오고 옛 상자 요청이 0이며 세 화면의 실시간 3D 캔버스가 1개 이하다
verifies: AC-crossfate-s3-design-md-006; oracle: integration

- 전제: 운영 빌드다. chromium 은 SwiftShader 로 WebGL2 가 있다. 폭 390x844 이고 새 토큰이다. 모든 요청을 가로채 주소를 기록하고 WebGL 문맥 수 탐침(1절)을 달았다.
- 동작: `/ko`, `/ko/omikuji`, 뽑기 결과 화면(고정 기록)을 차례로 새 쪽에서 연다. 뽑기 화면은 `box_scene` 이 그려진 뒤 3초 더 기다린다. 뽑기 화면에서 내려받은 `.glb` 응답 몸통을 받아 glTF 의 JSON 청크를 읽는다. `SANTONG_SCENE` 을 불러온다.
- 관측 결과:
  - 뽑기 화면의 `.glb` 요청이 정확히 하나이고 주소 경로가 시험 표의 `/omikuji/santong/santong.glb` 다. 세 화면 어디에서도 주소에 `omikuji-box.glb` 가 든 요청이 0건이다.
  - 그 glTF JSON 의 `nodes` 이름에 `Santong`·`Stick` 이 있고 `materials` 이름에 `SantongWood` 가 있다. korean-3d-kit 산통 모델이라는 표지다.
  - `SANTONG_SCENE.model`·`boxNode`·`woodMaterial`·`stickNode` 가 시험 표의 값과 같고 `SANTONG_SCENE.rapier.walls` 가 14 다(ADR-0078 2.8, 키트 README 3절).
  - WebGL 문맥을 얻은 캔버스 수가 첫 화면 0개, 뽑기 화면 1개, 결과 화면 0개다. 세 화면 모두 1개 이하라는 AC 를 ADR-0078 2.8 의 화면별 값으로 좁혀 본다.
- 비고: 산가지 이탈은 TC-013, 3D 없는 물러서기는 TC-012 가 본다.

### TC-crossfate-s3-design-md-007 열 등급과 앞 증분 쪽지 판 기록의 결과 화면이 발급 자료와 같은 글자와 순서로 보이고 375 에서 가로 넘침이 없다
verifies: AC-crossfate-s3-design-md-007; oracle: integration

- 전제:
  - 운영 빌드다. 시험용 D1 에 epic-20261220-i2 의 열 등급마다 발급 하나씩을 서로 다른 날로 미리 넣었다. 산가지 번호·시조·항목 문구·그림 번호는 고정이다. 앞 증분(i2 전) 쪽지 판 기록 하나도 넣었다. 그날 토큰 쿠키를 맞춰 둔다.
  - 시험 파일의 기대표는 그 fixture 기록에서 만든다. 등급마다 등급 이름·등급 한자·산가지 번호 글 「산가지 N번」·시조 세 줄·항목 이름과 문구의 차례 목록·본편 길 주소와 글이다. 쪽지 판 기록은 처음 받은 글 그대로 여덟 항목(소원·기다리는 사람·잃은 물건·여행·장사·학업·연애·건강)이다.
  - 문맥은 390x844, 1280x800, 375x812 다.
- 동작: 기록 열하나의 결과 화면을 390x844 와 1280x800 으로 차례로 연다. 375 문맥에서도 한 번 더 열어 맨 아래까지 내린다.
- 관측 결과(기록·폭마다):
  - `ux.epic_20261220.02.stick_line`·`ux.omikuji_draw.02.grade_name`·`ux.epic_20261220.02.grade_hanja`·`ux.omikuji_draw.02.sijo_chojang`·`sijo_jungjang`·`sijo_jongjang` 의 `textContent`(공백을 하나로 접음)가 기대표와 같다.
  - `ux.epic_20261220.02.item_list` 안의 항목 이름(dt)과 문구(dd)를 문서 순서로 모은 목록이 기대표의 차례 목록과 길이·글자·순서 모두 같다. 새 결과는 열 개, 쪽지 판은 여덟 개다. 문구 Key(`item_wish`·`item_business`·`item_love`·`item_waiting`·`item_study`·`item_travel`·`ux.epic_20261220_i2.02.item_move`·`item_lost`·`ux.epic_20261220_i2.02.item_gossip`·`item_health`)는 기대표가 정한 항목마다 하나씩 있고 그 밖의 문구 Key 는 없다(쪽지 판에는 `item_move`·`item_gossip` 이 없다).
  - `ux.omikuji_draw.02.saju_cta` 가 `<a href>` 이고 대상과 글이 기대표의 본편 길과 같다.
  - 문서 순서(`compareDocumentPosition`)가 산가지 번호 줄 → 등급 그림 → 등급 이름 → 시조 → 항목 목록 → 본편 길이다(UXDR-0073).
  - `ux.omikuji_draw.02.result_art` 안의 `<img>` 가 정확히 1장이고 `alt` 가 공백만이 아닌 글이다. 등급마다 `alt` 가 서로 다르다(등급 그림을 말한다).
  - 375 문맥에서 내리는 동안 매번 `scrollWidth <= innerWidth` 다.
  - 결과 화면에 오류 상태(`ux.epic_20261220_i2.02.open_fail`)가 한 번도 뜨지 않는다.
- 비고: 움직임이 없는 문맥은 TC-016 이 본다.

### TC-crossfate-s3-design-md-012 WebGL 을 끈 문맥과 동작 줄이기 문맥에서 산통 정지 그림과 안내·게이지·버튼이 보이고 뽑기가 결과까지 이어진다
verifies: AC-crossfate-s3-design-md-006; oracle: integration; observes: EVT-crossfate-s3-design-md-03

- 전제: 운영 빌드에서 분석 쿠키에 동의했고 gtag 탐침과 WebGL 문맥 수 탐침을 달았다. 갈래는 「WebGL 끔」(init script)과 「동작 줄이기」(`reducedMotion: 'reduce'`, WebGL 있음) 둘이고 폭은 390x844 와 1280x800 이다. 갈래·폭마다 새 토큰이다.
- 동작: `/ko/omikuji` 를 열고 `ux.epic_20261220.01.fallback_box` 가 보일 때까지 기다린다. 그 뒤 `ux.omikuji_draw.01.hold_button` 을 눌러 게이지를 100 까지 채운다.
- 관측 결과(갈래·폭마다):
  - `fallback_box` 안에 `<img>` 가 있고 `src` 경로가 시험 표의 `santong.webp` 로 끝나며 `alt` 가 비어 있지 않다. 그 사각형이 `ux.crossfate_s3_design_md.02.scene_frame` 안과 뷰포트 안에 있다. 판정은 TC-005 와 같은 네 부등식이다.
  - `ux.omikuji_draw.01.wish_hint`·`gauge`·`shake_start`·`hold_button` 이 보인다(`display` 가 none 이 아니고 넓이가 0 이 아니다).
  - WebGL 문맥을 얻은 캔버스가 0개다.
  - 게이지가 찬 뒤 뽑기 결과 화면이 열리고 `ux.epic_20261220.02.stick_line` 이 보인다.
  - `omikuji_render` 가 정확히 1건(`render`=`fallback`)이고 `omikuji_draw` 도 정확히 1건이다(analytics-spec EVT-03, 정지 그림 판은 `fallback`).

### TC-crossfate-s3-design-md-013 강체 판과 용수철 판에서 흔들기와 꾹 눌러서 뽑기를 20번씩 하면 매번 산가지 하나가 윗구멍으로 나오고 통 밖으로 빠진 산가지가 0개다
verifies: AC-crossfate-s3-design-md-006; oracle: integration

- 전제:
  - 기본 갈래는 Vitest(node)에서 `apps/web/components/omikuji/santong-scene.ts` 의 `simulateDraw`·`escapedSticks`·`SANTONG_SCENE` 을 부른다.
  - Rapier 를 Node 에서 돌릴 수 없으면(ADR-0078 N절, TASK-0a 가 확인) 같은 판정을 `CF_SCENE_PROBE=1` 시험 빌드의 `window.__omikujiSceneProbe` 로 브라우저(SwiftShader WebGL2)에서 한다. 탐침의 입력·출력 꼴은 `simulateDraw` 와 같다.
  - 동작 두 가지는 흔들기(`shake`)와 꾹 눌러서 뽑기(`hold`)다. ADR-0078 6절 `simulateDraw` 인자에 동작 칸이 없으면 TASK-0a 가 그 칸을 더하거나, 두 동작이 같은 시뮬레이션 길을 쓴다는 근거를 ADR N절 줄로 남기고 이 TC 는 seed 40개로 돈다.
- 동작:
  - 판정기 자기 확인: 산가지 하나를 통 바깥(벽 밖 `HALF_IN` 너머)에 놓은 상태와 모두 통 안에 놓은 상태를 ADR-0078 2.8 의 상태 꼴로 만들어 `escapedSticks` 에 넣는다.
  - `engine` 이 `rapier`·`spring` 인 판마다, 동작마다 seed 1~20 으로 `simulateDraw` 를 부른다.
- 관측 결과:
  - 자기 확인에서 바깥 상태는 1, 안 상태는 0 이다. 판정기가 늘 0 을 내지 않는지 본다.
  - 모든 호출(판 둘 × 동작 둘 × 20)에서 `sticksOut` 이 1 이고 `escaped` 가 0 이다.
  - 실패 메시지에 판·동작·seed 와 두 값을 적는다.

### TC-crossfate-s3-design-md-016 동작 줄이기나 로띠·그림 요청을 막은 문맥에서도 등급 그림 자리에 정지 그림이나 미리 잡은 빈 자리와 대체 텍스트가 있고 결과 글이 같다
verifies: AC-crossfate-s3-design-md-007; oracle: integration

- 전제:
  - 운영 빌드에 TC-007 의 대길 기록과 쪽지 판 기록을 넣었다.
  - 갈래는 넷이다. 「보통」, 「동작 줄이기」(`reducedMotion: 'reduce'`), 「로띠 막음」(`.lottie` 와 로띠 JSON 요청 중단), 「그림 막음」(로띠와 등급 그림 파일 요청 중단)이다. 막을 주소 꼴은 TASK-0a 가 `GradeFigure` 가 부르는 파일 경로로 시험 표에 적는다.
  - 폭은 390x844 와 1280x800 이다.
- 동작: 갈래·폭마다 두 기록의 결과 화면을 연다. 그려진 뒤 2초 기다린다.
- 관측 결과(갈래·폭·기록마다):
  - `ux.omikuji_draw.02.result_art` 의 사각형이 시험 표 크기(390 은 152x152, 1280 은 240x240)에서 ±2px 안이다.
  - 그 안에 정지 그림 `<img>` 하나가 보이거나, 그림이 오지 않은 「그림 막음」 갈래에서는 같은 크기 빈 자리와 비어 있지 않은 `alt`(또는 `role="img"` 의 `aria-label`)가 있다. 대체 텍스트는 「보통」 갈래와 같다.
  - 「동작 줄이기」 갈래에서는 로띠 파일 요청이 0건이다.
  - TC-007 이 보는 결과 글(산가지 번호 줄·등급 이름·등급 한자·시조 세 줄·항목 이름과 문구의 차례 목록·본편 길)이 「보통」 갈래와 같다.
  - 「보통」 갈래에서 그림 자리의 크기가 처음 그려질 때와 2초 뒤에 같다(자리를 미리 잡았다).

등급 그림과 로띠 파일은 `apps/web/public/omikuji/grade/` 아래에 둔다. 막을 주소 꼴은 `/omikuji/grade/` 다.

## ADR-0078 2.8 뽑기 장면: 동작 그대로, 상자는 산통(REQ-003·007, AC-005·006)

- 장면 동작 코드(흔들기 감지·꾹 눌러 게이지·뒤집기·막대 나오기·물리 갱신 차례·`omikuji_render`·`omikuji_draw` 보내는 자리)는 그대로 둔다. 바꾸는 것은 korean-3d-kit README 3절 표의 값이고, 장면 코드 안에 흩어진 이 값을 `SANTONG_SCENE` 상수 하나로 모아 장면이 그것을 읽게 한다.
  - 모델 `santong.glb`(노드 `Santong`, 나무 재질 `SantongWood`), 산가지·글자 노드 `Stick`·`Glyphs` 그대로
  - `BOX.H` 2.2, `BOX.HOLE` (0, 1.1, 0), `BOX.APO_IN` 0.43, `BOX.HALF_IN` 1.03, `BOX.CAP` 0.022, `STICK.L` 1.7, 글자 시작 0.085·간격 0.074
  - Rapier 판: 벽 14장(각도 식의 6 → 14, 침투 검사·빠져나감 검사의 같은 식 포함), 윗판 구멍 가로 0.13·세로 0.07, 마개 높이 `h + 0.07 + 0.06`(침투 검사 0.13), 처음 놓는 반지름 0.33. 용수철 판은 고치지 않는다
  - 막대 번호 글자: 숫자 코드표를 한글로 바꾸고 「제…첨」 을 붙인다(15 → 제십오첨). 결과 화면 글은 i2 표기 「산가지 N번」 이다(PRD N절)
- 소재는 반입 스크립트(`apps/web/scripts/import-korean-kit.ts`)가 Product `references/korean-3d-kit/` 에서 `santong.glb`·`santong.webp`·`santong-top.webp`·`sangaji.webp` 를 `apps/web/public/omikuji/santong/` 으로 복사한다. ADR-0077 의 신년 반입과 같은 스크립트에 대상만 더한다. GLTFLoader 에 MeshoptDecoder 를 붙인다(README 2절). 옛 `public/omikuji/box/omikuji-box.glb` 는 지워 요청할 길을 없앤다(AC-006 「옛 상자 요청 0건」).
- 이탈 검사: 물리 상태에서 통 밖 막대 수를 세는 순수 함수 `escapedSticks(state)` 와, 브라우저 없이 강체·용수철 판을 정한 시드로 끝까지 돌리는 `simulateDraw({ engine, seed })` 를 둔다. 단위·인수 시험이 판마다 20번 돌려 매번 막대 하나가 구멍으로 나오고 이탈 0 인지 본다(AC-006). Rapier wasm 을 Node 에서 불러오지 못하면 인수 시험이 브라우저 안에서 같은 함수를 부르는 시험 갈고리 `window.__omikujiSceneProbe`(시험 빌드에서만 붙는다, 2.4 와 같은 빌드 변수 방식 `CF_SCENE_PROBE=1`)로 센다. TASK-0a 가 어느 길인지 정한다.
- 장면 틀: `SceneFrame` 이 캔버스 크기를 390 폭 294x330, 1280 폭 464x476 로 잡고 머리말·안내·게이지·버튼·바닥을 UX-02 차례로 둔다. 캔버스가 뷰포트 안에 가로·세로 잘림 없이 들도록 틀 높이를 뷰포트에서 빼서 정하지 않고 고정 크기로 둔다(390x844·1280x800 에서 들어가는 값이다, UX-02).
- 물러서기: WebGL 이 없거나 `prefers-reduced-motion: reduce` 면 장면을 불러오지 않고 `santong.webp` 정지 그림과 같은 안내·게이지·뽑기 버튼을 그린다. 뽑기는 같은 서버 뽑기(ADR-0035)로 결과 화면까지 간다. `omikuji_render` 의 `render` 값은 `webgl`·`fallback`·`svg_only` 그대로다.
- 실시간 3D 캔버스는 첫 화면 0, 뽑기 화면 1, 결과 화면 0 이다. 첫 화면과 결과 화면은 장면 모듈을 import 하지 않는다(인수 시험이 `canvas` 수를 센다).

## ADR-0078 2.9 뽑기 결과 화면(REQ-004·007, AC-007)

- 결과 본문은 지금 결과 경로가 서버 발급 기록에서 만드는 화면 값(`OmikujiResultView`, ADR-0035·0042·0044 와 epic-20261220-i2 의 칸)을 그대로 받는다. 이 에픽은 화면 값 타입에 칸을 더하지 않고(필수 칸 추가 없음, design-engineer-03) 그리는 부품만 바꾼다. 등급 이름·산가지 번호·등급 그림·시조·항목 이름과 문구·본편 길은 화면 값의 차례대로 그린다. i2 전 쪽지 판 기록은 지금 경로가 처음 받은 글(여덟 항목·옛 시)로 화면 값을 만들고 같은 부품이 그 칸 수대로 그린다. 항목 칸 수를 고정하지 않는다.
- 등급 그림 움직임은 로띠 GFX-02(`ux/assets/gfx-02.lottie`, 1.2초 한 번)가 끝 장면에서 GFX-01 정지 그림(svg)으로 멈춘다. 로띠 재생기는 결과 글이 그려진 뒤 늦게 불러온다. 동작 줄이기면 로띠를 부르지 않고 GFX-01 을 바로 둔다. 로띠·그림 파일이 오지 않으면 미리 잡은 자리(390 폭 152x152, 1280 폭 240x240)와 대체 텍스트가 남는다. 로띠 길이·용량 상한은 ADR-0077 의 로띠 결정을 따른다.
- 그림은 `<img alt>` 하나(로띠가 돌 때는 그 자리 위에 겹친 장식 층, `aria-hidden`)라 등급 그림 1장에 비어 있지 않은 대체 텍스트가 늘 있다.
- 저장 이미지와 공유 미리보기는 이번에 바꾸지 않는다(PRD 6절).

## 계획 때 Source 에서 본 장면 값

워커가 다시 확인한다.

- `box-3d/scene.ts`: `INNER = { apothem: .044, floorY: -.104, ceilY: .098 }`, `HOLE = { x: 0, z: .024, innerY: .092, outerY: .13, radius: .012 }`, `PHYS` 10, `STICK_COUNT` 24, `EXIT_AT_MS` 900, `OPEN_AT_MS` 1500.
- `box-3d/hex-walls.ts`: `hexWallPose(side, reach)` 의 각도가 `side * π / 3` 이고 벽을 `side < 6` 으로 돈다.
- GLB 노드 이름은 `OmikujiBox`·`Stick` 이고 `Glyphs`·`Box_Label` 은 장면이 떼어 낸다. 번호는 캔버스 텍스처로 그린다.
- 막대는 `driveStick` 이 운동학으로 구멍까지 끌어내고, 입구를 막는 콜라이더가 나머지를 잡는다.
- `OmikujiBucketSlot.tsx` 가 판을 정하고 `omikuji_render` 를 보낸다. 칸 높이는 지금 300, 큰 폭에서 420 이다.
