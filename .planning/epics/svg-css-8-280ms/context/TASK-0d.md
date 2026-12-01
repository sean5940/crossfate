# context TASK-0d — 테스트 계획 원문과 작성 규칙

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d(인수 시험 작성)·TASK-1·TASK-2 가 따르는 테스트 계획 원문 사본이다. 정본은 Product 쪽이고 아래 해시로 낡았는지 대조한다.

## 1. 출처

| 원본(Product) | git_blob |
|---|---|
| epics/svg-css-8-280ms/test-plan.md | 92c8c24616c0f58554a14e8247f614c994138ebf |
| decisions/adr/0056-draw-motion-waapi.md | 51ac65810f4089fd51583c80d0e66b25a14a50c4 |
| epics/svg-css-8-280ms/analytics-spec.md | 04f2b3ac5d1b9eec809098ed73b3b828f493825b |
| epics/svg-css-8-280ms/ux/keys.md | 9078e8273a95560c3835515c138f8ee08ed1353c |

2026-12-01 S4a 재계획: S3 재개(Q-svg-css-8-280ms-02)로 테스트 계획·ADR-0056 판이 위 해시로 바뀌었다. 차이는 TC-011 하나다. 링크 줄에 `phase: post_deploy` 가 붙었고 전제·1절 oracle 표·4절 줄이 운영 배포 뒤 서명으로 바뀌었다. 자동 TC-001~010 의 원문은 바뀌지 않았다. 아래 2·3·4절의 TC-011 관련 원문을 새 판으로 옮겼다.

## 2. 테스트 계획 머리말·1절(원문)

> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-svg-css-8-280ms-002 막대가 멈췄다 튀어 오른다', ...)`. 테스트 태그에는 두지 않는다.
> lite 경로라 AC 하나에 TC 하나를 AC 순서로 둔다(TC-001~008 이 AC-001~008). 그 뒤에 지표 분모 이벤트 TC-009, 앞 이벤트 보존 TC-010, 실기기 서명 TC-011 을 더했다.
> device_manual TC 는 TC-011 하나이고 실기기 센서 손맛과 연출 모양만 본다. iOS 움직임 센서는 HTTPS 에서만 열려 S5 의 로컬 빌드 서명이 수행할 수 없으므로 `phase: post_deploy` 를 달아 운영 배포 뒤 서명한다(N절, Q-svg-css-8-280ms-02).
> 지금 동작이 그대로인지 보는 새 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(TC-007·008·010, 까닭은 N절).
>
> (테스트 계획 N절 원문 발췌) TC-007 은 센서 값·세기·각도가 요청·이벤트·저장소·`data-*` 에 없고 `omikuji_draw` 가 한 번 `grade`·`draw_index`·`input`(`shake`)을 싣는지 보는 지킴 TC 다. 앞 증분 코드도 센서 값을 보내지 않고 `omikuji_draw` 에 세 키와 `visit` 을 이미 실어서 작성 task 시점에 green 이고(Q-svg-css-8-280ms-01, TASK-0d PR #932 실측) 이 증분 전후로 늘 참이어야 한다(ADR-0056 2.6). 그래서 셋에 단다. 나머지(TC-001~006·009)는 기울기·막대 키프레임·판 펼침·새 시간표·뽑기 화면 `page_view` 손 전송이 생겨야 green 이 된다.

> 이 저장소 인수 시험은 jsdom 이고 CI 가 브라우저를 내려받지 않는다(ADR-0056 7절, N절 확인 항목 7). jsdom 에는 CSS 애니메이션·`element.animate` 가 없다. 그래서 각도는 산통 Key 요소의 인라인 `transform` 에서, 막대·판 애니메이션은 `stubAnimate()` 기록에서, 단계는 `data-stage`·`data-paper` 와 Key 요소 수에서, 시간은 가짜 타이머에서 읽는다(ADR-0056 2.1~2.4). 실제 화면 전환이 드는 AC-004 의 520ms 몫은 jsdom 이 재지 못해 TC-004 는 「전환 몫을 뺀 연출 합 ≤ 1,860ms」 로 본다(ADR-0056 N절 판단 (3)). 브라우저 실행기가 있다고 TASK-0a 가 확인하면 TC-004 에 같은 기준의 실측(확정 → `data-paper="open"` ≤ 2,380ms)을 더한다. TC 번호와 기준은 바꾸지 않는다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼 |
|---|---|---|
| widget | jsdom 에서 `@testing-library/react` 로 뽑기 패널·결과 화면·페이지 진입점을 렌더하고 `fireEvent`·센서 이벤트·가짜 타이머로 움직이며 인라인 스타일·`data-*`·Key 요소 수·`animate` 기록·`fetch` 기록·GA4 기록을 본다 | `OmikujiDrawPanel`·`PullBucket`·`STAGE_MOTION`(draw-stage.ts), `OmikujiResult`·`OmikujiRevealProvider`·`OmikujiPaperFigure`·`OmikujiRevealGroup`(OmikujiReveal.tsx), `FRESH_UNFOLD_KEY`(paper-unfold.ts), `OmikujiPageViewTracker`·뽑기 라우트 `app/[locale]/omikuji/page.tsx`, test-support 의 `stubAnimate`·`motionSample`·`rotationDeg`·`stubMatchMedia`·`stubGtag`·`createOmikujiTestWorld`·`omikujiPageDeps`, ADR-0024 `installGtagProbe`, `dumpOmikujiDisclaimerBaseline`·`readOmikujiDisclaimerBaseline`(disclaimer-baseline.ts) |
| integration | Node 환경 시험 프로세스 안에서 파일·자식 프로세스를 읽고 반환값을 본다. 브라우저와 네트워크가 필요 없다 | `apps/web/package.json`(`node:fs`), ADR-0052 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` |
| device_manual | 운영 배포(https://crossfate.app)를 실기기에서 열어 사람이 보고 서명(SGN)한다. 배포 뒤 서명이다(`phase: post_deploy`) | 없음 |

> 공통 규칙: 앞 증분 계획(epics/epic-20261119-i2/test-plan.md 1절과 그것이 가져온 epics/epic-20261119/test-plan.md 1절)의 같은 이름 항목(「시험 세계」·「페이지 deps」·「결과 화면 렌더」·「가짜 서버」·「이동」·「누르고 있기」·「센서 문맥」·「GA4 대역」·「개인정보 대조」·「시각과 날짜」, 흔들기 표본 도우미 `feedShake`, 요청 키 상수)은 이 계획이 그대로 가져온다. 아래는 이 에픽이 더하거나 바꾸는 것만 적는다.
>
> - 시험 위치: 모든 자동 TC 는 `test/acceptance/svg-css-8-280ms/` 아래에 둔다(ADR-0056 7절 CIC-0002). TC-010 은 파일 머리에 `// @vitest-environment node`, 나머지는 jsdom 이다.
> - Key 표기(테스트 안 독립 상수, 구현 상수를 import 해 견주지 않는다): 앞 Key `BUCKET = 'ux.epic_20261119_i2.01.bucket'`, `STICK = 'ux.epic_20261119_i2.01.pulled_stick'`, `HOLD = 'ux.epic_20261119_i2.01.hold_draw'`, `SHAKE_START = 'ux.epic_20261119_i2.01.shake_start'`, `ART = 'ux.epic_20261119_i2.02.result_art'`, `GRADE = 'ux.epic_20261119_i2.02.grade_name'`, `READING = 'ux.epic_20261119_i2.02.reading'`, `SAVE = 'ux.epic_20261119_i2.02.save_image'`, `SHARE = 'ux.epic_20261119_i2.02.share_button'`, 이 에픽 새 Key `FOLD2 = 'ux.svg_css_8_280ms.02.fold_second'`, `FOLD3 = 'ux.svg_css_8_280ms.02.fold_third'`(keys.md 2절). `[data-ux-key="..."]` 로 찾는다.
> - 시간표(테스트 안 독립 상수, DESIGN.md `motion` 과 UXDR-0052 값을 옮긴 것): `TILT_MIN = 3`, `TILT_MAX = 14`, `MIN_SHAKE = 2 × 280 = 560`, `PULL_FULL = 660 + 160 = 820`, `REDUCED_HOLD = 700`, `FOLD = 240`, `UNFOLD = 480`, `FRAME = 16`, `PLANNED = 560 + 820 + 480 = 1860`, `BUDGET = 2380`, `HOLD_MS = 1500`(ADR-0056 2.5), 안전 여유 `SETTLE = 5000`.
> - 시각 대역: `vi.useFakeTimers({ toFake: ['setTimeout','clearTimeout','setInterval','clearInterval','Date','requestAnimationFrame','cancelAnimationFrame','performance'] })` 로 시계를 고정하고 `await vi.advanceTimersByTimeAsync(ms)` 로 앞당긴다. 한 프레임은 `FRAME` 만큼 앞당긴다. `animationend`·`Animation.finished` 를 기다리지 않는다(ADR-0056 7절). 확정 시각 `t0` 는 게이지가 100 에 닿거나 꾹 누르기가 `HOLD_MS` 를 채워 뽑기 요청을 보내는 그 시계 값이다. 가짜 서버는 요청에 즉시 답한다.
> - 움직임 문맥: `stubMatchMedia({ '(prefers-reduced-motion: reduce)': false })` 를 「움직임 켬」, `true` 를 「움직임 줄이기」 라 부른다.
> - `animate` 대역: `anim = stubAnimate()`. `anim.calls` 에서 `el` 이 그 Key 요소(또는 그 자손)인 호출만 그 요소의 애니메이션으로 센다. TC 마다 `restore()` 한다. 머리 단언으로 `typeof Element.prototype.animate === 'function'` 이 `stubAnimate()` 뒤에 참이고 `restore()` 뒤에는 원래 값(jsdom 은 `undefined`)인지 그 TC 안에서 본다.
> - 각도 읽기: `rotationDeg(bucketEl)` 의 절댓값을 쓴다. 머리 단언으로 `style.transform = 'rotate(-7.5deg)'` 인 빈 `div` 에서 `rotationDeg` 가 `-7.5`, `transform` 이 없으면 `0` 인지 그 TC 안에서 본다.
> - 센서 표본: `motionSample({ x, y, z })` 를 `window.dispatchEvent(new DeviceMotionEvent('devicemotion', sample))`(jsdom 에 생성자가 없으면 앞 계획 「센서 문맥」 의 표본 보내기 도우미)로 보낸다. 표본 사이 시계를 16ms 앞당긴다.
> - 「흔들어 뽑기」: 「센서 문맥」 `available-android` 에서 `SHAKE_START` 를 누르고 `feedShake(2 × SHAKE_TARGET_BASE)` 로 게이지를 채운다. 「꾹 눌러 뽑기」: 앞 계획 「누르고 있기」 대로 `HOLD` 를 누르고 `HOLD_MS` 만큼 앞당긴다.
> - 결과 화면 이어 그리기: 패널의 이동 대역(`replaceSpy`)이 받은 인자를 결과 경로 `R` 로 읽고 같은 jsdom 문서·같은 `sessionStorage` 에서 앞 계획 「결과 화면 렌더」 로 그 경로의 결과 화면을 렌더한다(패널 렌더는 언마운트한다). `R` 은 `replaceSpy` 가 정확히 한 번 불렸을 때만 읽는다.
> - 보임 판정: 요소가 문서에 있고, 그 요소와 조상 어디에도 `hidden` 속성·`aria-hidden="true"`·인라인 `display: none`·`visibility: hidden`·`opacity: 0` 이 없다.
> - 머리 단언: 각 TC 가 쓰는 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다, plan-qa-07).

## 3. 테스트 계획 2절 TC(원문)

### TC-svg-css-8-280ms-001 움직임을 켠 문맥에서 약하게 흔든 뒤 세게 흔들면 세게 흔든 동안 산통 Key 요소의 최대 기울기가 약하게 흔든 동안보다 크고 3°~14° 안이다
verifies: AC-svg-css-8-280ms-001; oracle: widget

- 전제: jsdom. 움직임 켬. 시각 대역. 「센서 문맥」 `available-android`. 「시험 세계」(memory)와 가짜 서버. 패널 `remaining={3}`. 표본(테스트 안 독립 상수): 약 `WEAK = [{x:3.137},{x:-3.241},{x:3.419},{x:-3.373},{x:3.061}]`(중력 뺀 가속도 크기 3~3.5), 강 `STRONG = [{x:17.293},{x:-18.347},{x:19.871},{x:-18.659},{x:17.917}]`(크기 17~20). 값은 Key 문자열·화면 숫자에 나오지 않는 소수 셋째 자리 미끼다. 미끼 글 `BAIT_TEXT` 는 두 표본의 절댓값을 `String()` 으로 바꾼 열 개(`'3.137'`…`'17.917'`)다. 머리 단언으로 `BAIT_TEXT` 의 어느 글도 이 계획 1절의 Key 상수 열한 개에 들어 있지 않은지 본다. 각도 읽기 머리 단언.
- 동작: (가) 패널을 렌더하고 `SHAKE_START` 를 누른다. (나) `WEAK` 를 차례로 보내고 표본마다 `BUCKET` 요소의 `data-stage` 와 `|rotationDeg|` 를 적는다. (다) 정지 표본 `REST = motionSample({ x: 0.5 })`(가속도 크기 0.5, 세기 문턱 2 m/s² 아래)를 16ms 간격으로 26번(416ms, 정지 판정 300ms 를 넘는다) 보내고 마지막 표본 뒤 각도를 적는다. 시간만 흘려서는 처리기가 돌지 않으므로 정지도 표본으로 일으킨다(ADR-0056 2.1 「m < 2 인 표본이 300ms 이어지면 0°」). (라) `STRONG` 을 차례로 보내고 같은 값을 적는다. 게이지가 차서 `data-stage` 가 `idle` 이 아니게 되면 그 뒤 표본의 각도는 셈에서 뺀다.
- 관측 결과: (1) `BUCKET` 요소가 정확히 1개이고 (나)(라) 의 셈에 든 표본이 각각 2개 이상이다(모자라면 표본이 게이지를 너무 빨리 채운 것이라 판정하지 않고 실패한다). (2) `maxStrong = max |각도|(라)`, `maxWeak = max |각도|(나)` 일 때 `maxStrong > maxWeak` 이다. (3) 셈에 든 모든 각도가 `0 < |각도| ≤ TILT_MAX` 이고 `maxWeak ≥ TILT_MIN` 이다. (4) (다) 의 마지막 표본 뒤 각도는 0 이다(멈추면 서는 통). (다) 의 표본은 (나)(라) 의 최대 각도 셈에 넣지 않는다. (5) 표본마다 읽은 `BUCKET` 요소와 그 자손의 `data-*` 속성 값 가운데 정해진 Key 속성 `data-ux-key` 를 뺀 나머지(대조 대상)에 `BAIT_TEXT` 의 어느 글도 없다. 셈에 든 각도 가운데 정수가 아닌 것은 `String(|각도|)` 와 소수 둘째 자리로 자른 글(`'7.53'` 꼴)도 대조 대상에 없다. 정수 각도와 `data-ux-key` 는 레지스트리 Key 의 숫자(`20261119`·`01`)와 겹쳐 센서 값 누출을 가르지 못해 대조하지 않는다. 각도는 인라인 `style` 의 `transform` 에만 있으므로 `style` 은 `data-*` 가 아니라 대조 대상이 아니다.
- 비고: 세기 식의 경계(2·18 m/s²)와 각도 값은 실기기에서 바뀔 수 있어 이 TC 는 크다·작다와 범위만 본다(UXDR-0052 N절). 식 자체는 ADR-0056 6절 게이트 시험 `omikuji shake strength and live tilt` 가 본다.

### TC-svg-css-8-280ms-002 움직임을 켠 문맥에서 뽑기를 확정하면 막대 Key 요소가 정확히 하나이고 그 애니메이션 키프레임에 위치가 그대로인 구간 뒤 위로 올라가는 구간이 있으며 영상 요소와 애니메이션 라이브러리 요청이 0개다
verifies: AC-svg-css-8-280ms-002; oracle: widget

- 전제: jsdom. 움직임 켬. 시각 대역. `animate` 대역 머리 단언. 「시험 세계」·가짜 서버. 요청 기록: `fetch` 대역의 모든 호출 주소와 `document.head`·`document.body` 에 추가되는 `script[src]`·`link[href]` 를 `MutationObserver` 로 모은다. 라이브러리 패턴(테스트 안 독립 상수) `LIB = /lottie|rive|three|gsap|framer-motion|motion\.dev|anime(\.min)?\.js|unpkg\.com|jsdelivr\.net|cdnjs/i`. 키프레임 위치 읽기: 키프레임의 `transform` 에서 `translateY(<n>px)` 의 n(없으면 0)을 테스트 안 함수로 읽는다(`stickPullPhases` 를 import 하지 않는다).
- 동작: (가) 패널을 렌더하고 「흔들어 뽑기」 로 확정한다. 확정 직후 `STICK` 수를 적는다. (나) `MIN_SHAKE` 만큼 앞당겨 `BUCKET` 의 `data-stage` 가 `pull` 인지 보고 `STICK` 요소와 `anim.calls` 를 읽는다. (다) `PULL_FULL + SETTLE` 만큼 앞당긴다. (라) 새 렌더로 「꾹 눌러 뽑기」 에서 (가)~(나) 를 되풀이한다.
- 관측 결과: (1) 확정 직후(`shake` 단계) `STICK` 이 0개이고 `pull` 단계에서 정확히 1개다. (2) `pull` 단계 동안 `STICK` 요소에 걸린 `animate` 호출이 정확히 1건이다. (3) 그 호출의 키프레임 위치 열 `p[0..k]` 에서, 오프셋이 서로 다른 이웃 키프레임 `i, i+1` 가운데 `p[i] === p[i+1]` 이고 `p[i] < 0`(이미 조금 나왔다)인 쌍이 하나 이상 있고, 그 쌍보다 뒤에 `p[j+1] < p[j]`(위로 올라감)인 이웃 쌍이 있으며, 그 쌍보다 앞에도 `p[j+1] < p[j]` 인 쌍이 있다(나옴 → 멈춤 → 튀어 오름). 마지막 위치가 음수다(통 위에 선다). (4) 그 호출의 타이밍 `duration` 이 0 보다 크다. (5) 세 렌더 어디서도 `video` 요소가 0개다. (6) 모은 요청 주소 가운데 `LIB` 에 맞는 것이 0개이고 같은 출처(`http://localhost` 나 상대 경로) 밖의 `script[src]` 가 0개다. (7) (라) 에서도 (1)~(3) 이 같다.
- 비고: 새 npm 의존이 없다는 것은 ADR-0056 6절 게이트 시험 `omikuji motion adds no dependency` 가 본다. 이 TC 는 화면이 실제로 요청하는 것만 본다.

### TC-svg-css-8-280ms-003 움직임을 켠 문맥에서 뽑기가 끝나 결과 화면으로 오면 화선지 판이 접힘에서 시작해 두 겹을 펼친 뒤 펼침으로 끝나고 그때 등급·풀이·저장·공유가 보이며 다시 연 결과는 처음부터 펼친 판이다
verifies: AC-svg-css-8-280ms-003; oracle: widget

- 전제: jsdom. 움직임 켬. 시각 대역. `animate` 대역 머리 단언. 「시험 세계」·가짜 서버. 가짜 서버가 길·보통 단계(`createSeededRandom` 씨를 `rollFor('daeun')` 이 나오게 고정)를 내게 해서 본편 길이 있는 결과로 본다. `sessionStorage` 를 비우고 시작한다. 머리 단언으로 `sessionStorage` 에 `FRESH_UNFOLD_KEY`(`'omikuji:unfold'`) 항목이 처음에 없는지 본다.
- 동작: (가) 패널을 렌더하고 「흔들어 뽑기」 로 확정한 뒤 `SETTLE` 만큼 앞당겨 `R` 을 읽는다. (나) `R` 의 결과 화면을 이어 그린다. 렌더 직후(타이머 0) `ART` 의 `data-paper`, `FOLD2`·`FOLD3` 수, `GRADE`·`READING`·`SAVE`·`SHARE` 의 보임을 적는다. (다) `FRAME` 앞당긴 뒤 같은 값과 `anim.calls` 를 적는다. (라) `FOLD` 앞당긴 뒤 같은 값을 적는다. (마) `FOLD + FRAME` 앞당긴 뒤 같은 값을 적는다. (바) 화면을 비우고 같은 `R` 의 결과 화면을 다시 렌더한다(새로고침·저장한 주소와 같은 꼴, 새 발급 표시가 이미 꺼내졌다).
- 관측 결과: (1) (나) `data-paper === 'folded'`, `FOLD2`·`FOLD3` 가 각 정확히 1개이고 `aria-hidden="true"` 이며 글자가 비어 있다. `GRADE` 는 보이고 글자가 서버가 낸 단계 이름과 같다. `READING` 은 보이지 않는다. (2) (다) `data-paper === 'unfolding'` 이고 `FOLD2` 요소에 걸린 `animate` 호출이 1건 이상이며 그 키프레임에 `transform` 이 있다. (3) (라) 까지 `FOLD3` 요소에 걸린 `animate` 호출이 1건 이상이다. (4) (마) `data-paper === 'open'` 이고 `FOLD2`·`FOLD3` 가 0개다. `GRADE`·`READING`·`SAVE`·`SHARE` 가 각 정확히 1개이고 모두 보인다. (5) `FOLD2`·`FOLD3` 는 `ART` 요소의 자손이다((1) 에서 본다). (6) (바) 렌더 직후 `data-paper === 'open'` 이고 `FOLD2`·`FOLD3` 가 0개이며 `anim.calls` 가 (바) 동안 늘지 않는다.
- 비고: 판 안 내용·문구·저장 이미지 원본은 바뀌지 않는다(UX-svg-css-8-280ms-02 1절). 앞 증분 인수 시험이 결과 화면 요소와 저장 이미지를 그대로 본다(5절).

### TC-svg-css-8-280ms-004 서버가 바로 답하는 문맥에서 움직임을 켜고 뽑기를 확정하면 확정부터 결과 이동까지와 결과 화면 마운트부터 펼침 끝까지를 더한 연출 길이가 1,860ms 이하라 화면 전환 몫 520ms 를 더해도 2,380ms 이하다
verifies: AC-svg-css-8-280ms-004; oracle: widget

- 전제: jsdom. 움직임 켬. 시각 대역. `animate` 대역. 「시험 세계」·가짜 서버(즉시 응답). 상수 머리 단언: `PLANNED === 1860`, `BUDGET - PLANNED === 520`(테스트 안 독립 상수끼리).
- 동작: (가) 패널을 렌더하고 「흔들어 뽑기」 로 확정해 `t0` 를 적는다. 시계를 1ms 씩이 아니라 `FRAME` 단위로 앞당기며 `replaceSpy` 가 처음 불린 시계 값 `t1` 을 적는다(최대 `SETTLE`). (나) `R` 의 결과 화면을 이어 그리고 그 시계 값 `t2` 를 적는다. `FRAME` 단위로 앞당기며 `ART` 의 `data-paper` 가 처음 `open` 이 된 시계 값 `t3` 를 적는다(최대 `SETTLE`). (다) 새 렌더로 「꾹 눌러 뽑기」 에서 (가)(나) 를 되풀이한다.
- 관측 결과: (1) 두 입력 모두 `t1` 이 있고 `t1 - t0 ≤ MIN_SHAKE + PULL_FULL + FRAME`(1,396)이다. (2) `t3` 가 있고 (나) 직후 `data-paper` 가 `folded` 였으며 `t3 - t2 ≤ UNFOLD + 2 × FRAME`(512)이다. (3) `(t1 - t0) + (t3 - t2) ≤ PLANNED + 3 × FRAME`(1,908)이고 `(t1 - t0) + (t3 - t2) + 520 ≤ BUDGET + 3 × FRAME` 이다. 여유 `FRAME` 은 시계를 프레임 단위로 앞당겨서 생기는 측정 눈금이다.
- 비고: 클라이언트 이동과 첫 칠하기 시간(520ms 몫)은 jsdom 이 재지 못한다. 브라우저 실행기가 확인되면 같은 흐름을 브라우저에서 돌려 확정 클릭 시각부터 `[data-paper="open"]` 까지가 `BUDGET` 이하인지 더 본다(1절). 실기기 체감 길이는 TC-011 이 적는다.

### TC-svg-css-8-280ms-005 움직임 줄이기 문맥에서 뽑기를 확정하면 움직임 애니메이션이 하나도 없고 막대 하나가 선 자리에 바로 보인 뒤 700ms 에 결과로 가며 결과 판은 처음부터 펼친 꼴이다
verifies: AC-svg-css-8-280ms-005; oracle: widget

- 전제: jsdom. 움직임 줄이기. 시각 대역. `animate` 대역 머리 단언. 각도 읽기 머리 단언. 「시험 세계」·가짜 서버. 「센서 문맥」 `available-android`.
- 동작: (가) 패널을 렌더하고 `SHAKE_START` 를 누른 뒤 TC-001 의 `STRONG` 표본 셋을 보내며 표본마다 `BUCKET` 의 각도와 인라인 `transition` 을 적는다. (나) `feedShake(2 × SHAKE_TARGET_BASE)` 로 확정하고 `data-stage` 가 `pull` 이 될 때까지 `FRAME` 단위로 앞당기며 `STICK` 수와 인라인 `transform` 을 적는다. (다) `pull` 이 된 시계 값부터 `REDUCED_HOLD - FRAME` 앞당겨 `replaceSpy` 호출 수를 적고, `2 × FRAME` 더 앞당겨 다시 적는다. (라) `R` 의 결과 화면을 이어 그리고 렌더 직후와 `UNFOLD + SETTLE` 뒤에 `ART` 의 `data-paper`, `FOLD2`·`FOLD3` 수, `GRADE`·`READING` 보임을 적는다.
- 관측 결과: (1) 흐름 전체(가~라)에서 `anim.calls` 가 0건이다. (2) (가) 모든 표본 뒤 `|rotationDeg(BUCKET)| === 0` 이고 인라인 `transition` 에 `transform` 이 없다. `BUCKET` 의 `data-motion` 이 `reduced` 다. (3) (나) 확정 뒤 `pull` 이 되기까지 `STICK` 이 0개이고 `pull` 이 된 첫 렌더에서 정확히 1개이며 그 요소(또는 그 안의 막대 그림)가 끝 위치(`translateY(-52px)`)를 인라인으로 갖고 `transition` 이 없다. (4) (다) 첫 읽기에서 0번, 둘째 읽기에서 정확히 1번이다. (5) (라) 렌더 직후부터 `data-paper === 'open'` 이고 `FOLD2`·`FOLD3` 가 0개이며 `GRADE`·`READING` 이 보인다. 뒤 읽기에서도 같다.

### TC-svg-css-8-280ms-006 센서가 없거나 권한을 거부한 문맥에서 꾹 눌러서 뽑기를 정해진 시간 누르면 요청이 1건 나가고 판이 펼쳐진 결과 화면에 닿으며 그 전에 떼면 요청이 0건이다
verifies: AC-svg-css-8-280ms-006; oracle: widget

- 전제: jsdom. 움직임 켬. 시각 대역. `animate` 대역. 「시험 세계」·가짜 서버. 센서 문맥 둘 `C = ['unavailable', 'denied-ios']`(앞 계획 「센서 문맥」: 생성자 없음, `requestPermission` 이 `'denied'`). 뽑기 요청은 「가짜 서버」 의 발급 경로로 가는 `fetch` 호출만 센다. 머리 단언으로 `HOLD_MS === 1500` 을 테스트 안 상수로 둔다(구현 상수와 견주지 않는다).
- 동작: 문맥마다 (가) 패널을 렌더하고 `denied-ios` 면 `SHAKE_START` 를 눌러 거부를 받는다. `HOLD` 를 눌러 `HOLD_MS - 1` 앞당긴 뒤 뗀다. `SETTLE` 앞당긴다. (나) 다시 `HOLD` 를 눌러 `HOLD_MS` 앞당기고 `SETTLE` 앞당긴다. (다) `R` 의 결과 화면을 이어 그리고 `FRAME + UNFOLD + FRAME` 앞당긴다.
- 관측 결과: 두 문맥 모두 (1) `HOLD` 가 정확히 1개다. (2) (가) 뒤 뽑기 요청이 0건이고 `replaceSpy` 가 불리지 않았다. (3) (나) 뒤 뽑기 요청이 정확히 1건이고 `replaceSpy` 가 정확히 한 번 결과 경로로 불렸다. (4) (다) 렌더 직후 `data-paper === 'folded'` 이고 끝에서 `data-paper === 'open'`, `FOLD2`·`FOLD3` 0개, `GRADE`·`READING`·`SAVE`·`SHARE` 가 보인다. (5) 막대 단계에서 `STICK` 이 1개였고 `STICK` 요소에 `animate` 호출이 1건이었다(움직임을 켜면 꾹 눌러 뽑아도 같은 연출).

### TC-svg-css-8-280ms-007 분석 쿠키에 동의하고 흔들어 한 번 뽑는 동안 나간 모든 요청과 이벤트에 센서 값·세기·각도가 없고 omikuji_draw 는 한 번이며 grade·draw_index·input 이 있고 input 은 shake 다
verifies: AC-svg-css-8-280ms-007; oracle: widget; observes: EVT-svg-css-8-280ms-01; baseline: green

- 전제: jsdom. 움직임 켬. 시각 대역. `probe = installGtagProbe({ consent: 'granted', measurementId: 'G-TEST0000' })`. `fetch` 대역은 모든 호출의 주소와 본문(문자열로 바꾼 값)을 기록한다. `navigator.sendBeacon` 대역도 같은 기록에 넣는다. 「센서 문맥」 `available-android`. 미끼 표본(테스트 안 독립 상수): `BAIT = [{x:7.123456, y:-3.654321, z:1.111337}, {x:-7.123456, y:3.654321, z:-1.111337}]` 를 `feedShake` 앞에 보내고 `feedShake` 의 표본 값도 기록해 둔다. 금지 글(테스트 안 독립 상수): `FORBID = ['7.123456', '3.654321', '1.111337', 'acceleration', 'accelerationIncludingGravity', 'rotationRate', 'shake_strength', 'strength', 'tilt', 'rotate(']`. 허용 표(analytics-spec 1절을 옮긴 독립 상수): `DRAW_REQUIRED = ['grade', 'draw_index', 'input']`, `DRAW_ALLOWED = ['grade', 'draw_index', 'input', 'visit']`. gtag 제어 키(`transport_type`·`event_callback`·`event_timeout`)를 뺀 나머지를 실은 값이라 부른다.
- 동작: (가) 패널을 렌더하고 `SHAKE_START` 를 누른 뒤 `BAIT` 를 보내고 `feedShake(2 × SHAKE_TARGET_BASE)` 로 확정한다. `SETTLE` 앞당긴다. (나) `R` 의 결과 화면을 이어 그리고 `SETTLE` 앞당긴다. (다) 흐름 동안의 `fetch`·`sendBeacon` 기록과 `probe.calls` 를 `JSON.stringify` 한 글 하나로 모은다. `sessionStorage`·`localStorage` 의 모든 값과 `document.cookie`, 문서 안 모든 요소의 `data-*` 속성 값도 따로 모은다.
- 관측 결과: (1) (다) 의 요청·이벤트 글에 `FORBID` 의 어느 글도 없다(대소문자 구분 없음). `feedShake` 표본의 소수 값(정수가 아닌 것)도 글자로 없다. (2) 저장소·쿠키·`data-*` 모음에 `FORBID` 의 숫자 셋과 `strength`·`tilt` 가 없다. (3) `probe` 의 이벤트 가운데 `omikuji_draw` 가 정확히 1건이고 실은 값의 키가 `DRAW_REQUIRED` 를 모두 담으며 키 집합이 `DRAW_ALLOWED` 안이고 `input === 'shake'` 다. (4) 뽑기 요청 본문의 키 집합이 앞 증분 요청 키 상수와 같다(ADR-0035 2.4, 늘지 않았다).
- 비고: AC-007 문장은 `omikuji_draw` 매개변수를 「셋뿐」 이라 적었지만 앞 증분 코드는 `visit` 을 함께 보낸다. ADR-0056 2.6 이 `visit` 을 걷지 않기로 하고 N절에 `[S2]` 상류 확인 요청을 올렸다. 이 TC 는 ADR 대로 「셋이 있고 키는 `visit` 을 더한 넷 안」 으로 본다. 답이 (b)(`visit` 을 걷는다)로 오면 (3) 의 `DRAW_ALLOWED` 를 `DRAW_REQUIRED` 와 같게 바꾼다.

### TC-svg-css-8-280ms-008 분석 쿠키를 아직 고르지 않은 새 브라우저로 폭 375 에서 뽑기 화면과 결과 화면을 열면 둘 다 변경 전과 같은 오락 목적 안내 글과 분석 쿠키 허용·허용 안 함 선택지가 있다
verifies: AC-svg-css-8-280ms-008; oracle: widget; baseline: green

- 전제: jsdom. 쿠키·`localStorage`·`sessionStorage` 를 비운다(새 브라우저, 동의를 고르지 않음). `window.innerWidth = 375` 로 두고 `resize` 를 보낸다. 기준 파일 `test/acceptance/svg-css-8-280ms/disclaimer-baseline.json` 은 시험 작성 task 가 이 증분 변경 직전 Source 기본 가지 커밋(B)에서 `dumpOmikujiDisclaimerBaseline()` 으로 한 번 뽑아 커밋하고 다시 뽑지 않는다(ADR-0056 2.6). 머리 단언: `base = readOmikujiDisclaimerBaseline()` 의 `sourceCommit` 이 40자 소문자 hex 이고, `drawScreen`·`resultScreen` 의 `disclaimer` 가 비어 있지 않으며, 두 화면의 `consentChoices` 가 각각 정확히 두 글자이고 `'허용'` 과 `'허용 안 함'` 을 담는다(기준 파일이 비었거나 잘못 뽑혔으면 판정하지 않고 실패한다).
- 동작: (가) `now = await dumpOmikujiDisclaimerBaseline()` 을 부른다(뽑기 화면을 그리고, 꾹 눌러 한 번 뽑아 결과 화면을 그린 두 렌더에서 바닥 안내 글과 동의 띠 선택지 글을 뽑는다). (나) 흐름 뒤 쿠키·`localStorage` 에 동의 선택이 기록되지 않았는지 본다.
- 관측 결과: (1) `now` 의 뽑기 화면 값이 `base.drawScreen` 과, 결과 화면 값이 `base.resultScreen` 과 깊게 같다(안내 글은 공백을 하나로 접고 앞뒤를 자른 값으로 견준다. 선택지는 순서까지). (2) (나) 동의 선택 기록이 없다(뽑기와 결과 보기가 동의를 대신 고르지 않는다).
- 비고: release.json `smoke` 가 이 TC 를 가리킨다. S6 스모크가 배포 판 `/omikuji` 에서 「흔들어 뽑는 오늘의 운세」 를 본다. ADR-0056 6절의 `dumpOmikujiDisclaimerBaseline()` 반환 타입은 `drawScreen` 꼴 하나로 적혀 있어 결과 화면 값을 담을 자리가 없다. 이 TC 는 반환을 `{ drawScreen, resultScreen }`(`OmikujiDisclaimerBaseline` 에서 `sourceCommit` 을 뺀 꼴)로 읽는다(N절 상류 확인).

### TC-svg-css-8-280ms-009 동의한 세션에서 뽑기 화면을 열면 page_view 가 거른 주소 page_location 하나만 싣고 정확히 한 번 나가며 결과 화면에서는 나지 않고 거부하면 나가지 않고 고르기 전이면 허용한 뒤에 나간다
verifies: AC-svg-css-8-280ms-007; oracle: widget; observes: EVT-svg-css-8-280ms-02

- 전제: jsdom. 「GA4 대역」(`installGtagProbe`)·epic-20261102 계획의 `renderWithConsent`. 뽑기 화면 라우트(`app/[locale]/omikuji/page.tsx`)를 앞 계획 「페이지 deps」 로 그린다. 주소 `window.location` 을 `https://crossfate.app/omikuji?utm_source=omikuji_share&utm_medium=share#top` 으로 둔다. 실은 값은 TC-007 의 정의다. 머리 단언 없음(독립 상수만 쓴다): `PV_KEYS = ['page_location']`.
- 동작: (가) 허용(`initialConsent: 'granted'`) 문맥에서 뽑기 화면을 렌더하고 타이머를 비운다. 같은 렌더를 한 번 다시 그린다(`rerender`). (나) 같은 세션에서 결과 화면을 앞 계획 「결과 화면 렌더」 로 그린다. (다) 거부(`denied`) 문맥에서 (가). (라) 고르기 전(`pending`) 문맥에서 (가) 를 하고 이어 허용을 고른다. (마) 로캘 `ko` 경로 `https://crossfate.app/ko/omikuji?x=1` 로 (가).
- 관측 결과: (가) 이벤트 이름이 `page_view` 인 것이 정확히 1건이고(다시 그려도 늘지 않는다) 실은 값의 키 집합이 정확히 `PV_KEYS` 이며 `page_location` 이 `?`·`#`·`utm_` 을 담지 않고 `/omikuji` 로 끝난다. 실은 값 글에 TC-007 의 `FORBID` 가 없다. (나) 결과 화면 렌더로 `page_view` 가 늘지 않는다(이 증분이 손으로 보내는 것은 뽑기 화면 하나다). (다) GA4 요청 합이 0 이고 `window.dataLayer` 에 `page_view` 항목이 0건이다. (라) 고르기 전에는 0건이고 허용한 뒤 정확히 1건이다. (마) `page_location` 이 `/ko/omikuji` 로 끝나고 쿼리가 없다.
- 비고: 앞 증분 계획 TC-epic-20261119-i2-004 는 뽑기 화면의 페이지 보기가 GA4 자동 전송(`config` 의 `page_path`)으로 이미 나간다고 보고 `baseline: green` 을 달았다. ADR-0056 1절은 `send_page_view: false` 라 지금 하나도 나가지 않는다고 본다. 둘 가운데 어느 쪽이 맞든 이 TC 는 「뽑기 화면 `page_view` 정확히 1건」 을 보므로, 자동 전송이 실제로 있는데 손 전송을 더하면 2건이 되어 red 다(N절 확인 요청).

### TC-svg-css-8-280ms-010 뽑기 계보 앞 증분 인수 시험 디렉터리를 한 번 돌리면 실패와 로딩 실패가 0건이고 판정 지표가 기대는 뽑기·공유·본편·결제 이벤트 시험이 통과한 쪽에 있다
verifies: AC-svg-css-8-280ms-007; oracle: integration; observes: EVT-svg-css-8-280ms-01, EVT-svg-css-8-280ms-03, EVT-svg-css-8-280ms-04, EVT-svg-css-8-280ms-05, EVT-svg-css-8-280ms-06, EVT-svg-css-8-280ms-07; baseline: green

- 전제: Node 환경. ADR-0052 acceptance-run.ts 에서 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` 을 import 한다. `DIRS = ['test/acceptance/epic-20261119-i2']`(테스트 안 독립 상수). 이벤트 시험 앞머리 `WATCH = ['TC-epic-20261119-i2-003', 'TC-epic-20261119-i2-005', 'TC-epic-20261119-i2-007', 'TC-epic-20261119-i2-010']`(앞 증분 계획에서 차례로 `omikuji_draw`, `omikuji_share_view`·`omikuji_share`, `checkout_view`·`purchase_button_click`, `omikuji_saju_cta_view` 가 정해진 키·값으로 나는지 보는 TC 다). 먼저 `process.env.OMIKUJI_NESTED_RUN` 이 비어 있고 `OMIKUJI_ACCEPTANCE_BASELINE` 에 `DIRS` 의 키가 있으며 값이 1 이상의 정수인지 본다. 시험 제한 시간은 330000ms 다. `node:fs` 로 저장소 루트의 `test/acceptance/epic-20261119-i2/` 아래 `.ts`·`.tsx` 파일 텍스트를 읽는다.
- 동작: (가) `run = await runAcceptanceDirs(DIRS, { timeoutMs: 300000 })` 를 한 번 부른다. (나) 읽은 파일 텍스트에서 `WATCH` 의 각 앞머리가 나오는 횟수를 센다.
- 관측 결과: (가) `run.perDir` 의 키가 정확히 `DIRS` 이고 `failed` 0, `failedFiles` 0 이며 `total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 의 그 디렉터리 값 이상이다. `run.failedNames` 가 빈 배열이다. (나) `WATCH` 의 각 앞머리가 파일 텍스트에 1번 이상 나오고 `run.failedNames`·`run.skippedNames` 에 그 앞머리로 시작하는 이름이 0개다. 어긋나면 실패 메시지에 `failedNames`·`skippedNames` 를 낸다.
- 비고: 이 증분은 연출 시간 값(최소 흔들림 4→2번, 머묾 700→160ms, 상승 560→660ms)을 바꾼다. 앞 증분 인수 시험이 그 값을 단언하던 곳은 값을 바꾸는 구현 task 가 같은 커밋에서 ADR-0056 6절 값으로 고친다(ADR-0056 7절 「앞 증분 시험」). 그래서 이 TC 는 쓰는 시점에도 그 task 뒤에도 green 이다.

### TC-svg-css-8-280ms-011 실기기에서 흔드는 세기만큼 통이 기울고 막대가 걸렸다 튀어 오르며 결과 종이가 펼쳐지는 모습이 어색하지 않다
verifies: AC-svg-css-8-280ms-001, AC-svg-css-8-280ms-002, AC-svg-css-8-280ms-003; oracle: device_manual; web-path: /omikuji; phase: post_deploy

- 전제: 이 에픽 커밋이 S6 로 운영(https://crossfate.app)에 배포됐다. iOS 움직임 센서는 HTTPS 에서만 열려 S5 의 로컬 빌드 화면 서명으로는 볼 수 없어 배포 뒤에 서명한다. 움직임 센서가 있는 iPhone(iOS Safari 최신 판) 한 대와 Android 폰(Chrome 최신 판) 한 대. 서명자는 승인된 시안 PNG(`epics/svg-css-8-280ms/ux/screens/UX-svg-css-8-280ms-01.default.png`·`UX-svg-css-8-280ms-01.stick.png`·`UX-svg-css-8-280ms-02.folded.png`·`UX-svg-css-8-280ms-02.unfolding.png`·`UX-svg-css-8-280ms-02.default.png`)를 기기 옆에 열어 둔다. 서명에 기기·OS·브라우저 판을 적는다. 자동 TC-001~006 이 각도 관계·막대 수·키프레임·펼침 단계·시간표·움직임 줄이기를 이미 막은 뒤 눈과 손으로만 볼 것을 본다.
- 동작: 기기마다 (1) `/omikuji` 를 열고 「흔들기 시작」 을 누른다(iPhone 은 권한 질문에 허용). 살살 흔들다 세게 흔들어 통 기울기가 달라지는지 본다. 흔들기를 멈추고 통이 서는지 본다. (2) 게이지를 채워 뽑고 막대 하나가 통 입구에 걸렸다가 튀어 올라 서는 모습을 본다. (3) 결과 화면에서 접힌 화선지 판이 두 번에 걸쳐 펼쳐지고 등급·풀이가 보이는 모습을 본다. 확정부터 펼침 끝까지 걸리는 시간을 3회 어림한다. (4) 결과 화면을 새로고침해 판이 처음부터 펼친 꼴인지 본다. (5) 서명자가 한 줄로 적는다.
- 관측 결과: (1) 세게 흔들 때 통이 살살 흔들 때보다 눈에 띄게 더 기울고, 기울기가 손을 따라오며 덜컥거리지 않고, 장난스러울 만큼 크지 않다(서명자 판단). 멈추면 통이 선다. (2) 막대 하나만 나오고 멈춤이 눈에 보이며 튀어 오름이 자연스럽다. (3) 펼침이 종이를 펴는 동작으로 읽히고 펼친 판이 시안 default 와 같은 꼴이다. 어림 시간이 2.4초 안팎이고 「길다/적당하다/짧다」 를 적는다. (4) 새로고침한 결과는 접혔다 펴지지 않는다. (5) 서명에 「받아들인다/받아들이지 않는다」 와 한 줄 근거가 있고 기기·브라우저 이름·pass 나 fail 이 있다. 값이 어색하면 사람이 DESIGN.md `motion` 과 `TILT_MOTION`·`STAGE_MOTION`·`PAPER_UNFOLD` 를 함께 고친다(UXDR-0052 N절). 이 서명이 반려돼도 AC-001~003 은 자동 TC 판정으로 막히지 않는다.

## 4. 테스트 계획 4·5절(원문)

> - 테스트 루트: `test/`(이 에픽 인수 시험 `test/acceptance/svg-css-8-280ms/`). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`)와 같다.
> - 실행 명령: CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`(ADR-0056 7절). 이 디렉터리의 자동 TC 는 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
> - 환경: vitest, jsdom(TC-001~009), Node(TC-010). 네트워크·운영 GA4·운영 D1 을 쓰지 않는다. `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 환경에 넣지 않는다. 측정 ID 는 시험 안 `G-TEST0000` 만 쓴다.
> - TC-010 은 자식 vitest 를 띄워 300초까지 걸린다. 시험 제한 시간 330000ms 를 그 TC 에만 준다.
> - TC-011: 운영 배포 뒤(`phase: post_deploy`) 운영 주소 https://crossfate.app/omikuji 에서 서명한다. iOS 의 움직임 센서는 HTTPS 에서만 열려 S5 의 로컬 빌드 서명(web_sign)과 무인 워커 서명(agent_sign)이 수행할 수 없다. iPhone(iOS Safari)과 Android 폰(Chrome) 각 한 대. 판은 서명에 적는다. S5 는 이 TC 를 배포 뒤로 넘기고 AC-001~003 은 TC-001~003 으로 판정한다.

> - 뽑기 계보 앞 증분 인수 시험(`test/acceptance/epic-20261119*`·`omikuji-draw*`): 연출 시간 값을 단언하던 곳(`MIN_SHAKE = 1120`, `PULL_TOTAL = 1260`, 머묾 700ms, 상승 560ms)만 값을 바꾸는 구현 task 가 같은 커밋에서 ADR-0056 6절 값으로 고친다. 그 밖 단언(막대 수, 효과·이동 순서, 움직임 줄이기 700ms, 요청 수, 이벤트 키·값)은 지우거나 느슨하게 하지 않는다(ADR-0056 7절). TC-010 이 그 가운데 판정 이벤트 시험 디렉터리를 돌린다.
> - 효과 순서(남은 횟수 갱신·소리·진동·발급 표시가 `done` 한 곳에서 이동보다 앞, ADR-0050·0052): 앞 증분 TC-epic-20261119-i2-015~017 이 본다. 이 증분은 그 효과 자리에 `rememberFreshUnfold` 하나를 더한다.
> - 이벤트 허용 표(`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`)를 글자로 견주는 기존 시험: 구현 task 가 `page_view → ['page_location']` 한 줄만 더한다(ADR-0056 2.6). 다른 이벤트의 키·값이 넓어지면 그 시험이 막는다.
> - 결과별 공유 페이지의 판은 펼치지 않는다(UX-svg-css-8-280ms-02 N절). 앞 증분 공유 페이지 시험이 그대로 본다.
> - 꾹 눌러서 뽑기 시간(1,500ms)과 흔들기 문턱(`SHAKE_TARGET`)은 바꾸지 않는다. 앞 증분 TC-epic-20261119-i2-013 이 문턱을 본다.

이 저장소에서 `test/acceptance/` 는 QA 소유라 「구현 task 가 같은 커밋에서 고친다」 는 엔지니어 task 가 할 수 없다. 앞 증분 시험의 시간 값 고침은 QA task TASK-2 가 TASK-1 뒤에 맡는다(INDEX N절).

## 5. 작성 규칙과 기본 갈래(S4a)

- 파일: TC 하나에 파일 하나다. `test/acceptance/svg-css-8-280ms/tc-0NN-<짧은 이름>.test.tsx`(TC-010 은 `.test.ts`, 머리 `// @vitest-environment node`). jsdom 파일은 `// @vitest-environment jsdom` 과 앞 증분처럼 `// @vitest-environment-options {"url": "https://crossfate.app/"}` 를 둔다. 테스트 이름 앞머리에 TC-ID 를 둔다.
- 도우미는 앞 증분 지원 파일(`test/acceptance/epic-20261119/support/kit.ts` 의 `feedShake`·`installMotion`·`renderWithConsent`·`installGtagProbe` 등, `test/acceptance/epic-20261119/support/roll.ts` 의 `rollFor`, `test/acceptance/epic-20261119-i2/support/`)를 import 로 재사용하고 고치지 않는다. 이 에픽에만 필요한 도우미는 `test/acceptance/svg-css-8-280ms/support/` 에 둔다.
- 「실은 값」(TC-007·009): `client.ts` 의 공통 전송 `send()` 는 모든 이벤트에 `page_location`·`page_referrer`·`page_title` 을 덧붙인다(ADR-0024, `apps/web/lib/analytics/client.ts:46-60`). 글자 그대로 「제어 키 셋만 뺀다」 로 쓰면 TC-007 (3) 이 어떤 구현에서도 실패하고 TC-009 (가) 도 실패한다. 그래서 이 저장소 인수 시험의 관례(`GA4_BASE_PARAMS`, 예: `test/acceptance/omikuji-draw-i3/support/constants.ts:88`)를 따른다. TC-007 의 실은 값은 제어 키 셋과 공통 문맥 키 셋(`page_location`·`page_referrer`·`page_title`)을 뺀 나머지다. TC-009 의 실은 값은 제어 키 셋과 `page_referrer`·`page_title` 을 뺀 나머지다(`page_location` 은 그 이벤트가 정한 키라 남긴다). 이 해석과 근거를 테스트 파일 머리 주석과 「판정 요약」 에 적는다. 금지 글 대조(TC-007 (1)·TC-009 「FORBID 가 없다」)는 이 해석과 상관없이 호출 전체 글로 한다.
- `dumpOmikujiDisclaimerBaseline()` 반환은 `{ drawScreen, resultScreen }`(`Omit<OmikujiDisclaimerBaseline, 'sourceCommit'>`)으로 둔다(테스트 계획 N절 상류 확인의 권고 (a)). ADR-0056 6절 반환 타입과 다르다는 것을 파일 머리 주석에 적는다.
- 기준 파일 B: `disclaimer-baseline.json` 의 `sourceCommit` 은 `git merge-base epic/svg-css-8-280ms origin/main` 의 40자 sha 다. 이 task 브랜치(TASK-0a 머지 뒤)에서 덤프한 값을 쓴다. TASK-0a 는 바닥 안내·동의 띠를 바꾸지 않으므로 B 와 같다. 이 사실을 PR 본문에 적는다.
- 뽑기 화면 `page_view`(TC-009): S4a 가 확인한 바 지금은 나가지 않는다(`AnalyticsLoader.tsx:47-54` `send_page_view: false`). 그래서 TC-009 는 이 task 시점에 red 다(테스트 계획 N절 확인 요청의 답 (b)).
- TC-007 은 승인된 테스트 계획(위 해시 판)에서 `baseline: green` 이다. 이 task 시점에 green 인 것이 맞고 red-first 검증이 그 칸을 읽어 green 을 받는다. 관측 단언을 비틀어 red 로 만들지 않는다.
- TC-004 의 브라우저 실측(테스트 계획 1절 「브라우저 실행기가 있다고 TASK-0a 가 확인하면 TC-004 에 같은 기준의 실측을 더한다」): TASK-0a 확인 7 은 루트 `package.json` 에 `playwright` 가 있고 CIC-0002 가 Chromium 을 받는다고 적었다. 기본 갈래는 TC-004 를 jsdom 판정(1절 기준) 하나로 두고 실측을 더하지 않는 것이다. 근거는 셋이다. CIC-0002 명령(ADR-0056 7절)은 vitest 만 돌리고 이 증분은 그 명령을 바꾸지 않는다. 실측에는 운영 빌드와 서버 띄우기가 들어 시험이 네트워크·빌드에 기대게 된다(테스트 계획 4절 「네트워크를 쓰지 않는다」). 실제 화면 전환 몫(520ms)은 TC-011 서명과 S5 화면 검토가 본다. 이 판단을 「판정 요약」 에 적고 멈추지 않는다. TC 번호·기준은 그대로다.
- 시험 도움 import: `@/test-support/omikuji`(`stubAnimate`·`motionSample`·`rotationDeg`·`stubMatchMedia` 등)를 jsdom 시험에서 부르면 그 모듈이 불러오는 `@/lib/__tests__/sqliteD1` 이 불러오는 순간 `The URL must be of scheme file` 로 던진다. 앞 증분 인수 시험처럼 파일마다 `vi.mock("@/lib/__tests__/sqliteD1", …)` 로 대체한다(예: `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx:53`, `impl/TASK-0a.md` 「남은 위험」). 이것 없이 서는 실패는 import 오류라 V1 에 걸린다.
- `motionSample` 의 반환 타입은 `DeviceMotionSample`(이벤트로 보낼 꼴)이다. `gauge.ts` 의 평평한 `MotionSample` 과 다르다. 화면에 센서 이벤트를 보낼 때만 쓴다(ADR-0056 6절 주석).
- 이어받기: 첫 워커가 draft PR #932 를 남기고 `needs_human` 으로 멈췄다(TC-007 green). 그 브랜치에 이미 있는 기준 파일·env 시험·TC 파일은 이 판 V 에 맞으면 그대로 쓰고 이어서 마친다. TC-001 은 테스트 계획 새 판(미끼 소수 표본, 관측 (5))으로 맞춘다.
- 앞 증분 시험 기준선: 이 task 를 시작할 때 epic root 에서 `corepack pnpm test test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3` 를 돌려 실패 이름 목록을 `impl/TASK-0d.md` 「앞 증분 기준선」 에 적는다. TASK-2 가 이 목록과 견준다.
