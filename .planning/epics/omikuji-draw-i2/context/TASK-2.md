# TASK-2 설계 사본

TASK-2(뽑기 화면 Key·소리와 진동, 결과 화면·라우트·`loadResultView`·저장과 공유·결과 화면 이벤트)가 따르는 ADR-0041 절과 TC 원문이다. 6절 시그니처 전문은 `context/TASK-0a.md` 3절, 시험 공통 규칙은 `context/TASK-0d.md` 1절이다. 앞 증분 ADR-0035 의 결과 화면·저장 이미지·이벤트 결정(2.1·2.7·2.8)과 6절은 `.planning/epics/omikuji-draw/context/TASK-2.md`·`TASK-3.md`·`TASK-0a.md` 의 사본을 본다. 화면 문구 표·Key 는 `brief.md` 4.1·4.2 다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0041-share-page-burn-sound.md | 4c64d4307e6efb22e3644bcee59e61b80f4b9a43 |
| epics/omikuji-draw-i2/test-plan.md | 4339566a0a04670440d4e088f6aacbc4aa861f20 |
| epics/omikuji-draw-i2/analytics-spec.md | f237285f6ae552ac30f4b5f19c01c3f6942de39d |

## 1. ADR 절 사본

### 2.1 결과 화면 끝내기와 번들 경계(문구 풀 불릿 밖)

> - 결과 화면은 ADR-0035 2.1·2.7 그대로 `/omikuji/result/<KST 날짜>/<회차>`(`noindex`, 등록표 밖)이고 차례·꼴은 UX-omikuji-draw-i2-02 1절이다. 바뀌는 것: Key 를 `ux.omikuji_draw_i2.02.*` 로, 링크 상자 주소를 2.3 공유 주소로, 링크 상자 이름을 「친구에게 이 결과 보내기」 로 바꾸고 불태우기 묶음 자리(`burnBlock`)와 재 상태를 더한다.
> - 뽑기 화면의 기다림·실패·다시 시도 요소 Key 셋만 `ux.omikuji_draw_i2.01.waiting_message`·`fail_message`·`retry_button` 으로 옮긴다. 나머지 뽑기 화면 Key 는 `ux.omikuji_draw.01.*` 그대로다(keys.md N절, UXDR-0033 2절 Key 소유). 발급 API·저장소·게이지·`drawPageReducer` 는 바꾸지 않는다.
> - AC-001 의 관측: 발급 응답은 ADR-0035 2.4 대로 단계·문구 번호를 싣지 않는다. 같은 요청 키 두 번은 두 응답의 `kstDay`·`drawIndex`·`resultPath` 가 같고 `replay` 가 둘째에서 참이며 `listDrawRows()` 가 1행이다. 그 행의 결과 화면이 단계·문구를 그린다.
> - 번들 경계(앞 증분 발견 1): ADR-0035 2.5 결정대로 `conventionsCopyCheck` 를 쓰는 `omikujiCopyViolations` 는 `apps/web/server/omikuji/verses-copy.ts` 에만 두고 `verses.ts` 는 Node 전용 모듈을 import 하지 않는다. 이미 머지된 `verses.ts` 가 그 점검기를 import 하고 있으면 이 증분의 첫 결과 화면 task 가 결과 화면·`share-image.ts` 보다 먼저 뗀다. 공유 페이지·결과 화면·브라우저 모듈은 `verses.ts` 만 import 한다. 시험 `omikuji client modules avoid node builtins` 가 `verses.ts`·`share-image.ts`·`components/omikuji/*` 의 import 그래프(정적 import 문)에 `node:` 로 시작하는 모듈이 없는지 본다.
> - 광고 모드가 꺼진 흉 결과: 불태우기 묶음 컴포넌트가 렌더 트리에 없어 HTML 에 「불태우기」·가격·결제 링크가 0개이고 GPT 를 부를 코드가 페이지에 없다(2.6).

S4a 주: Source `verses.ts` 는 점검기를 타입으로만 import 하고 `omikujiCopyViolations` 의 점검기가 필수 인자라 「떼기」 는 이미 된 꼴이다(`context/TASK-0a.md` 5절). 이 task 는 새로 만드는 모듈이 `node:` 를 import 하지 않게만 지킨다.

### 2.2 가운데 붙이는 때

> - 붙이는 때: 결과 화면 서버 렌더(`loadResultView`)가 `DrawStore.ensureShareId(drawId, newShareId)` 를 부른다. (이하 `context/TASK-0a.md` 2.1)

### 2.5 저장·링크 공유(전문)

> - ADR-0035 2.7 의 `buildShareImageSpec`·`renderShareImage`·`saveShareImage`·`OmikujiSaveButton`·`OmikujiShareBox`·`OmikujiSajuCta` 꼴을 그대로 쓰고 바뀌는 것은 둘이다: `OmikujiShareBox` 의 `url` 이 2.3 공유 주소이고, 「공유」 는 `navigator.share` 가 있으면 미리 그린 이미지가 준비됐고 `canShare({ files })` 가 참일 때 `{ files, url }`, 아니면 `{ url }` 로 한 번 부른다(AC-003 「결과 이미지 파일이나 위 주소로 1번」).
> - 재 상태에는 저장 버튼·링크 상자가 없어 `omikuji_share_view` 가 나지 않는다(MET-omikuji-draw-i2-02 분모에서 빠진다, hypothesis 2절).

### 2.7 소리와 진동(전문)

> - 저장: `localStorage` 키 `omikuji:sound`, 켜짐이면 `'on'`, 꺼짐이면 키를 지운다. 읽기·쓰기 실패는 꺼짐으로 보고 throw 하지 않는다. 서버 렌더는 늘 꺼짐(`aria-pressed="false"`)이고 마운트 뒤 저장 값을 읽어 바꾼다. 소진 상태에는 토글이 없다.
> - 소리 자산: `apps/web/public/omikuji/sound/shake.mp3`(산가지가 부딪는 마른 소리, 0.4초 이하)와 `open.mp3`(종이 펴는 소리, 0.8초 이하), 음량 0.6. 자체 제작이나 표시 의무 없는 무료 소리다(A-omikuji-draw-i2-10). 시험 `omikuji sound assets exist` 가 두 파일을 본다.
> - 재생: `createSoundPlayer()` 가 소리마다 `HTMLAudioElement` 하나를 만든다. 켜짐일 때만 토글 누름·「흔들기 시작」·누르고 있기 시작의 사용자 동작 안에서 `unlock()`(소리 없이 한 번 재생 뒤 멈춤, iOS 자동 재생 규칙)을 부른다. 게이지 값이 오르는 동안 `SHAKE_CUE_INTERVAL_MS`(400ms)에 한 번까지 `shake` 를 `play()` 하고, 발급 응답을 받아 결과로 넘어가기 직전 `open` 을 한 번 `play()` 한다(`router.replace` 는 같은 문서 안 이동이라 소리가 이어진다). `play()` 의 거부는 삼킨다. 꺼짐이면 `unlock`·`play` 를 한 번도 부르지 않는다.
> - 진동: `typeof navigator.vibrate === 'function'` 일 때만 게이지가 오르는 동안 `SHAKE_CUE_INTERVAL_MS` 에 한 번까지 `vibrate(SHAKE_VIBRATION_MS = 30)`, 결과로 넘어가기 직전 `vibrate(OPEN_VIBRATION_PATTERN = [60, 40, 60])`. 함수가 없으면(iOS) 부르지 않고 오류가 없다.
> - 움직임 줄이기는 소리·진동에 영향을 주지 않는다(UX-omikuji-draw-i2-01 1절). 토글은 이벤트를 보내지 않는다.

S4a 주: `unlock()` 의 소리 없는 재생은 `muted = true` 나 `volume = 0` 으로 낸다. TC-012 가 `muted` 거짓이고 `volume > 0` 인 재생만 「들리는 재생」 으로 센다.

### 2.9 가운데 결과 화면 이벤트

> - 앞 증분 다섯(`omikuji_draw` 의 `grade`·`draw_index`·`input`·`visit`, `omikuji_share_view`, `omikuji_share` 의 `method`, `omikuji_saju_cta_view`, `omikuji_saju_cta_click`)은 ADR-0035 2.8 그대로이고 보내는 자리와 재전송 막기(`sessionStorage` 새 발급 표시)도 그대로다. AC-008 의 「새로고침하면 0건」 은 그 표시로 선다.

S4a 주: 이벤트 표(키·값)는 TASK-0a 가 채운다. 이 task 는 보내는 자리(`OmikujiDrawTracker`·`TrackOnFirstView`·저장·복사·공유 완료·`trackEventThen`)만 채운다. EVT 원문은 3절.

## 2. TC 원문

원본: 테스트 계획 2절 (git_blob `4339566a0a04670440d4e088f6aacbc4aa861f20`). 공통 규칙은 `context/TASK-0d.md` 1절.

> ### TC-omikuji-draw-i2-001 같은 요청 키 재시도와 결과 화면 새로고침은 결과·기록·남은 횟수를 바꾸지 않는다
> verifies: AC-omikuji-draw-i2-001; oracle: integration
>
> - 전제: 1절 「시험 세계」(sqlite·file)·「발급 요청」. 고를 시드 `S`: 1 부터 차례로 늘려 `drawOutcome(r)` 를 같은 `r = createSeededRandom(S)` 로 두 번 불렀을 때 두 결과(`grade`·`verseNo`)가 다른 첫 `S` 를 찾는다(1000 안에 없으면 실패). 문구 상수 `다시 뽑기(오늘 2번 남음)` 가 `OMIKUJI_RESULT_COPY_KO.redraw(2)` 와 같은지 먼저 본다.
> - 동작: `random = createSeededRandom(S)`. (1) 쿠키 `omikuji_token=` + `TOKEN_A` 로 `rk(1)` 을 보낸다. (2) 같은 쿠키·같은 `rk(1)` 을 한 번 더 보낸다(같은 `random` 을 이어 쓴다). (3) 결과 화면을 `day: DAY0, n: '1'`, `pd(world, TOKEN_A, 'pay')` 로 두 번 렌더한다(새로고침). (4) 「뽑기 화면 렌더(TOKEN_A)」 를 (3) 앞뒤로 한 번씩 한다.
> - 관측 결과: (1) 200·`kstDay: DAY0`·`drawIndex: 1`·`replay: false`, `pathOf(resultPath)` 가 `resultPathOf(DAY0, 1)`. (2) 200 이고 `kstDay`·`drawIndex`·`resultPath` 가 (1) 과 같으며 `replay: true` 다. 두 응답 본문에 `grade`·`verseNo` 키가 없다. `world.store.listDrawRows()` 가 1행이고 그 행의 `grade`·`verseNo` 가 (1) 직후에 읽은 값과 같다. (3) 두 렌더의 `02.grade_name`·`02.sijo_chojang`·`02.sijo_jungjang`·`02.sijo_jongjang`·`02.reading` 글과 `02.ink_art` 의 `src`·`alt` 가 서로 같고, `02.grade_name` 글이 `GRADE_NAMES[행의 grade]`, 세 시조 줄과 풀이가 `verseFor(행의 grade, 행의 verseNo)` 의 값이다. 두 렌더 모두 `02.redraw` 글이 `다시 뽑기(오늘 2번 남음)` 이다. 렌더 뒤에도 행이 1개다. (4) 두 번 모두 `old01.remaining` 글이 `오늘 남은 뽑기 2번` 이다. 두 렌더 HTML 에 `leaks(행)` 이 새지 않는다.

> ### TC-omikuji-draw-i2-002 기다리는 동안 단계 이름이 없고 연결이 끊기거나 서버가 실패하면 횟수가 그대로이며 「다시 시도」 는 같은 요청 키로 1건 보낸다
> verifies: AC-omikuji-draw-i2-001; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「가짜 서버」·「이동」·「누르고 있기」. 문구 상수 `뽑기를 받는 중이에요`·`인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요.`·`뽑기를 받지 못했어요. 남은 횟수는 그대로예요.`·`다시 시도` 가 `OMIKUJI_DRAW_COPY_KO.waiting`·`.failOffline`·`.failServer`·`.retry` 와 같은지 먼저 본다.
> - 동작: 세 경우 모두 새 세계·새 단지에서 `remaining={3}` 패널(`OmikujiDrawPanel`)을 렌더하고 누르고 있기로 게이지를 채운다. (가) 가짜 서버 `hold` 모드. 응답을 풀기 전에 화면을 적은 뒤 응답을 푼다. (나) `offline` 모드. 실패 화면을 적고 서버를 정상 모드로 돌린 뒤 `01.retry_button` 을 한 번 누른다. (다) 정상 모드에 `world.store.failNext('issueDraw')` 를 건다. 실패 화면을 적고 `01.retry_button` 을 한 번 누른다.
> - 관측 결과: (가) 응답 전 `01.waiting_message` 가 1개이고 글이 기다림 상수이며 `role` 이 `status` 다. 그때 `norm(container.textContent)` 에 `GRADE_NAMES` 일곱 이름이 0번 나오고 `02.grade_name` 이 0개다. 발급 요청은 1건이다. (나) `01.fail_message` 가 1개이고 글이 연결 끊김 상수, `role` 이 `alert` 이며 `01.retry_button` 이 1개, `old01.remaining` 글이 `오늘 남은 뽑기 3번` 이고 행이 0개다. (다) `01.fail_message` 글이 서버 오류 상수이고 `old01.remaining` 글이 `오늘 남은 뽑기 3번` 이며 행이 0개다. (나)·(다) 모두 다시 시도 전까지 나간 발급 요청이 1건이고(자동 재전송 없음) 다시 시도 뒤 정확히 1건 더 나가며 그 본문 `requestKey` 가 실패한 요청의 `requestKey` 와 같다. 그 요청이 발급되어 행이 1개가 되고 `replaceSpy` 가 1번 불린다. 세 경우 모두 옛 Key `ux.omikuji_draw.01.waiting_message`·`.fail_message`·`.retry_button` 이 0개다.

> ### TC-omikuji-draw-i2-003 일곱 단계 결과 화면에 수묵화·시조 세 줄·풀이·오늘 해 볼 일·본편 길이 있고 흉 결과에는 불태우기·가격·결제 길·불안 표현이 없다
> verifies: AC-omikuji-draw-i2-002; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「페이지 deps」·「단계」·「흉 문구 기준」·「이동」. `INK_ALT` 일곱과 `생년월일로 교차운세 보기` 가 `OMIKUJI_RESULT_COPY_KO.inkAlt`·`.sajuCta` 와 같은지, 거짓 통과를 막으려고 `PRICE_RE.test('대흉 1,000원')` 이 참인지 먼저 본다.
> - 동작: 단계 `g` 마다, 흉 셋은 그 단계의 `retired` 가 아닌 모든 글 `v` 마다(그 밖은 첫 글 하나) 새 세계에 `seedOmikujiDraw(world, { token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: g, verseNo: v.no })` 하나를 두고 결과 화면을 `pd(world, TOKEN_A, 'pay')` 로 렌더한다. 흉 셋은 `'unset'` 으로도 한 번 렌더한다. 대운 화면에서 `02.saju_cta` 를 `fireEvent.click` 으로 누른다(단순 클릭).
> - 관측 결과: 렌더마다 `02.grade_name` 이 1개이고 `h1` 이며 글이 `GRADE_NAMES[g]` 다. `02.result_art` 가 1개이고 그 안에 `02.ink_art` 가 1개, `img` 이며 `alt` 가 `INK_ALT[g]` 다. `02.result_art` 안에 `02.sijo_chojang`·`02.sijo_jungjang`·`02.sijo_jongjang` 이 각 1개이고 문서 순서가 이 차례이며 글이 각각 `v.chojang`·`v.jungjang`·`v.jongjang` 으로 비지 않았다. `02.reading` 글이 `v.reading`, `02.todo_line` 이 정확히 1개이고 글이 `'오늘 해 볼 일: ' + v.todo` 다. `02.saju_cta` 가 1개이고 글이 본편 길 상수다. 흉 렌더마다 화면 전체 글에 `불태우기` 가 0번, `PRICE_RE` 일치가 0개, `ANXIETY_TERMS`·`PUSH_TERMS` 낱말이 0개이고, 모든 `a[href]` 의 `pathOf` 가 `DRAW_PATH`·`BIRTH_KO`·`resultPathOf(DAY0, 1)` 가운데 하나이며 결제 화면 Key `ux.open_to_unlock.04.pay_button` 이 0개다. 대운 화면 누름 뒤 `location.assign` 이 1번이고 인자의 `pathOf` 가 `BIRTH_KO` 다.

> ### TC-omikuji-draw-i2-005 저장 이미지에 식별자가 없고 링크 공유는 utm 을 단 결과별 공유 페이지 주소이며 두 번 눌러도 공유 ID 가 같고 시스템 공유를 1번 부른다
> verifies: AC-omikuji-draw-i2-003; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「페이지 deps」·「공유 주소 꼴」·「개인정보 대조」. 기록 `rec = seedOmikujiDraw(world, { token: TOKEN_A, kstDay: DAY0, drawIndex: 2, grade: 'jungun' })`, `v = verseFor('jungun', rec.verseNo)`. 문구 상수 `이미지로 저장`·`이미지를 저장했어요`·`링크를 복사했어요`·`친구에게 이 결과 보내기`·`교차운세 crossfate.app` 이 `OMIKUJI_RESULT_COPY_KO.saveButton`·`.saveDone`·`.copyDone`·`.shareBoxLabel`·`.imageFooter` 와 같은지 먼저 본다. 캔버스 대역: `document.createElement('canvas')` 가 내는 요소의 `getContext('2d')` 가 `fillText(text)` 글과 `drawImage(img)` 의 `img.src` 를 모으는 기록 객체를 내고 `toBlob(cb, type)` 이 `new Blob([], { type })` 로 `cb` 를 부른다. `document.fonts.load`·`HTMLImageElement.prototype.decode` 는 resolve 로 바꾼다. 내려받기 대역: `URL.createObjectURL`·`URL.revokeObjectURL` 를 기록 함수로 두고 `HTMLAnchorElement.prototype.click` 을 감시한다. `navigator.clipboard.writeText` 는 resolve 하는 기록 함수다.
> - 동작: (1) `view = await loadResultView(TOKEN_A, DAY0, 2, pd(world, TOKEN_A, 'pay'))` 로 `spec = buildShareImageSpec(view)` 를 만들고 `await renderShareImage(spec)` 를 부른다. (2) `navigator.share` 가 없는 문맥에서 결과 화면을 렌더하고 `02.save_image` 를 눌러 끝나기를 기다린다. (3) 같은 화면에서 `02.copy_link` 를 누르고 2100ms 를 앞당긴 뒤 한 번 더 누른다. (4) 결과 화면을 지우고 다시 렌더해(새로고침) `02.copy_link` 를 누른다. (5) `navigator.canShare = () => true`, `navigator.share` 를 resolve 하는 기록 함수로 둔 문맥에서 렌더해 `02.native_share` 를 누른다.
> - 관측 결과: (1) `JSON.stringify(spec)` 에 `leaks(rec)` 과 `DAY0` 이 새지 않는다. 모은 `fillText` 글을 공백을 지우고 이은 글에 `중운`·`v.chojang`·`v.jungjang`·`v.jongjang`·`firstSentence(v.reading)`(각각 공백을 지운 값)이 들어 있고 `leaks(rec)` 이 새지 않으며 `drawImage` 의 `src` 경로가 `/omikuji/ink/jungun.webp` 다. 캔버스 크기가 `SHARE_IMAGE_SIZE` 다. (2) `URL.createObjectURL` 이 `type` 이 `image/png` 인 Blob 으로 1번 불리고 그 주소를 단 `a` 의 `click` 이 1번이다. `02.save_status` 글이 저장 성공 상수다. (3) `writeText` 가 두 번 불리고 두 인자 `u1`·`u2` 를 `new URL(u)` 로 읽으면 `origin` 이 `PROD_ORIGIN`, `pathname` 이 `SHARE_PATH_RE` 에 맞고 `searchParams.get('utm_source')` 가 `omikuji_share` 다. `shareIdOf(u1) === shareIdOf(u2)` 이고 그 ID 가 `rec.drawId`·`TOKEN_A` 와 다르며 둘을 담지 않는다. `u1` 에 `leaks(rec)` 이 새지 않는다. `02.share_box` 안의 이름 글이 링크 상자 이름 상수이고 `02.share_url` 글이 `u1` 에서 `https://` 를 뗀 글이다. (4) 새 렌더에서 복사한 주소의 `shareIdOf` 가 (3) 과 같다. (5) `02.native_share` 가 1개이고 `navigator.share` 가 정확히 1번 불린다. 인자에 `files` 가 있으면 1개의 `image/png` 파일이고 `url` 이 있으면 `shareIdOf(url)` 이 (3) 과 같으며 `utm_source` 가 `omikuji_share` 다. 둘 가운데 하나 이상이 있다.

> ### TC-omikuji-draw-i2-006 같은 뽑기는 몇 번·동시에 그려도 같은 공유 ID 이고 뽑기마다 따로이며 공유 주소는 utm 을 단 공유 페이지 주소다
> verifies: AC-omikuji-draw-i2-003; oracle: integration
>
> - 전제: 1절 「시험 세계」(sqlite·file)·「공유 주소 꼴」. `SHARE_ID_LENGTH` 가 12 이고 `SHARE_ID_PATTERN.source` 가 `SHARE_ID_RE.source` 와 같은지 먼저 본다. 기록 `r1 = seedOmikujiDraw(world, { token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: 'daeun' })`, `r2`(같은 토큰, `drawIndex: 2`, `'daeun'`, 같은 `verseNo`), `r3`(`TOKEN_B`, `drawIndex: 1`, `'sohyung'`).
> - 동작: (1) `newShareId()` 를 1000번 부른다. (2) `ensureShareId(r1.drawId, newShareId)` 를 차례로 두 번, 이어서 `Promise.all` 로 다섯 번 동시에 부른다. (3) `ensureShareId(r2.drawId, newShareId)`·`ensureShareId(r3.drawId, newShareId)` 를 부른다. (4) 충돌 주입: 이미 `r1` 이 가진 ID 를 먼저 내고 그다음부터 `newShareId()` 를 내는 함수 `collide` 로 `ensureShareId(<새로 시드한 r4.drawId>, collide)` 를 부른다. (5) `loadResultView(TOKEN_A, DAY0, 1, pd(world, TOKEN_A, 'pay'))` 를 부른다. (6) `omikujiShareUrl(PROD_ORIGIN, id1)` 을 부른다(`id1` 은 (2) 의 값).
> - 관측 결과: (1) 1000개 모두 `SHARE_ID_RE` 에 맞고 서로 다르다. (2) 일곱 반환값이 모두 같은 `id1` 이고 `listShareRows()` 에서 `r1.drawId` 행이 1개다. (3) `r2`·`r3` 의 ID 가 `id1` 과도 서로도 다르다(같은 단계·같은 글이어도 뽑기마다 따로다). 세 ID 어느 것도 `TOKEN_A`·`TOKEN_B`·뽑기 ID 를 담지 않는다. (4) 반환 ID 가 `id1` 과 다르고 `SHARE_ID_RE` 에 맞으며 `r1` 행의 ID 는 `id1` 그대로다. (5) `view.shareId` 가 `id1` 이다. (6) `new URL(u)` 의 `origin` 이 `PROD_ORIGIN`, `pathname` 이 `'/omikuji/s/' + id1`, `utm_source` 가 `omikuji_share` 이고 `u` 에 `leaks(r1)` 이 새지 않는다. `omikujiSharePath(id1)` 이 `'/omikuji/s/' + id1` 이다.

> ### TC-omikuji-draw-i2-012 소리·진동은 기본 꺼짐이고 켰을 때만 채우는 동안과 결과가 열릴 때 나며 고른 값이 새로고침 뒤에도 남는다
> verifies: AC-omikuji-draw-i2-006; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「가짜 서버」·「이동」·「누르고 있기」·「누르기 도구」·「오디오·진동 대역」. `SOUND_PREF_KEY` 가 `'omikuji:sound'`, `OMIKUJI_SOUND_SRC` 가 `{ shake: '/omikuji/sound/shake.mp3', open: '/omikuji/sound/open.mp3' }` 인지, 문구 상수 `소리·진동 켜기` 가 `OMIKUJI_DRAW_COPY_KO.soundToggle` 과 같은지 먼저 본다. 매 경우 `localStorage` 를 비우고 시작한다.
> - 동작: (가) `remaining={3}` 패널을 렌더하고 마운트 효과를 비운 뒤 적는다. 누르고 있기로 한 번 뽑는다. (나) 패널을 지우고 다시 렌더한다. `01.sound_toggle` 이 `tabbable` 인지 보고 `focus()` 한 뒤 `fireEvent.click` 으로 켠다. 누르고 있기로 한 번 뽑는다. 이때 발급 요청이 나가기 전(가짜 서버 `hold` 로 붙잡음)까지와 응답을 푼 뒤 `replaceSpy` 가 불릴 때까지의 기록을 나눠 적는다. (다) 패널을 지우고 다시 렌더한다(새로고침). (라) `navigator.vibrate` 를 지운 문맥에서 저장소에 켜짐을 둔 채 렌더하고 누르고 있기로 한 번 뽑는다. 렌더 중 난 오류(`console.error` 감시와 throw)를 모은다. (마) 소진 상태(`remaining={0}`) 패널을 렌더한다.
> - 관측 결과: (가) `01.sound_toggle` 이 1개 `button` 이고 접근 가능한 이름(글)이 「소리·진동 켜기」, `aria-pressed="false"` 다. 뽑기 내내 `play` 기록이 0건(들리는 재생도, 소리 없는 재생도)이고 `navigator.vibrate` 호출이 0번이며 발급 요청이 1건이다. (나) 누른 뒤 `aria-pressed="true"` 이고 `localStorage.getItem(SOUND_PREF_KEY)` 가 `'on'` 이다. 요청 전 구간에 `src` 가 `OMIKUJI_SOUND_SRC.shake` 인 들리는 재생이 1번 이상, 요청 뒤 구간에 `src` 가 `OMIKUJI_SOUND_SRC.open` 인 들리는 재생이 1번 이상이고 그 기록이 `replaceSpy` 호출보다 앞이다. `navigator.vibrate` 호출이 1번 이상이다. 발급 요청이 1건이다. (다) 다시 렌더한 뒤 `01.sound_toggle` 이 `aria-pressed="true"` 다. 다시 누르면 `aria-pressed="false"` 이고 `localStorage.getItem(SOUND_PREF_KEY)` 가 `null` 이다. (라) 모은 오류가 0개이고 들리는 재생이 1번 이상이며 발급 요청이 1건이다. (마) `01.sound_toggle` 이 0개다.

> ### TC-omikuji-draw-i2-014 흔들기·대체 조작으로 새로 발급된 결과가 처음 그려질 때만 omikuji_draw 가 정한 매개변수로 1건 나가고 동의하지 않으면 0건이다
> verifies: AC-omikuji-draw-i2-008; oracle: widget; observes: EVT-omikuji-draw-i2-01
>
> - 전제: 1절 「GA4 대역」·「시험 세계」(memory)·「가짜 서버」(`createSeededRandom(5)`)·「이동」·「누르고 있기」(흔들기는 `available-android`). `ANALYTICS_EVENT_PARAMS.omikuji_draw` 가 `['grade', 'draw_index', 'input', 'visit']` 인지, `FRESH_DRAW_KEY` 가 `'omikuji:fresh'` 인지 먼저 본다.
> - 동작: (가) granted 문맥. 패널을 렌더하고 `old01.shake_start` 를 눌러 흔들기로 게이지를 채운다. `replaceSpy` 가 불리면 패널을 지우고 그 경로의 날짜·회차와 단지 토큰으로 결과 화면을 렌더한다(G1 = 저장소 행의 단계). 결과 화면을 지우고 같은 결과를 다시 렌더한다(새로고침). (나) 같은 문맥에서 패널을 다시 렌더하고 누르고 있기로 채운 뒤 같은 방식으로 결과를 렌더한다(G2). (다) `renderWithConsent` 의 `initialConsent` 가 거부인 문맥에서 새 세계로 (가) 를 되풀이한다.
> - 관측 결과: (가) 패널 단계에서는 `omikuji_draw` 가 0건이다. 결과 첫 렌더 뒤 정확히 1건이고 사용자 정의 매개변수가 `{ grade: G1, draw_index: '1', input: 'shake', visit: 'first' }` 넷뿐이다. 새로고침 렌더 뒤 더 늘지 않는다(누적 1건). (나) 1건 더 늘고 `{ grade: G2, draw_index: '2', input: 'alt', visit: 'repeat' }` 다. 모든 `omikuji_draw` 매개변수 값이 단지 토큰·행의 `drawId`·공유 ID·그 글의 시조 세 줄·`reading`·`String(AMP)` 가운데 어느 것과도 같지 않고 담지도 않는다. (다) GA4 요청 합이 0 이고 `window.dataLayer` 에 `omikuji_draw` 항목이 0건이다.

> ### TC-omikuji-draw-i2-015 결과 화면의 저장·공유 버튼과 본편 길이 보이면 보기 이벤트가, 저장·복사·시스템 공유와 본편 길 누름 뒤 그 이벤트가 1건씩 나간다
> verifies: AC-omikuji-draw-i2-008; oracle: widget; observes: EVT-omikuji-draw-i2-02, EVT-omikuji-draw-i2-03, EVT-omikuji-draw-i2-09, EVT-omikuji-draw-i2-10
>
> - 전제: 1절 「GA4 대역」·「화면에 들어옴」·「페이지 deps」. TC-005 의 캔버스·내려받기·클립보드 대역. 기록 `rec = seed(TOKEN_A, drawIndex 1, 'junghyung')`. `ANALYTICS_EVENT_PARAMS.omikuji_share_view`·`.omikuji_saju_cta_view`·`.omikuji_saju_cta_click` 이 `['grade']`, `.omikuji_share` 가 `['grade', 'method']` 인지 먼저 본다. 식별자 대조 글은 `leaks(rec)` 과 `rec` 의 공유 ID 다.
> - 동작: granted 문맥에서 모드 `'pay'` 로 결과 화면을 렌더한다. (1) 아무것도 보이지 않은 채 적는다. (2) `reveal(02.save_image, 0.4)`, 이어서 `reveal(02.save_image, 0.6)` 을 두 번. `reveal(02.saju_cta, 0.6)` 을 두 번. (3) `02.save_image` 를 눌러 저장을 마친다. (4) `02.copy_link` 를 누른다. (5) `navigator.share` 를 resolve 하는 기록 함수로 둔 새 렌더에서 `02.native_share` 를 누른다. (6) `02.saju_cta` 를 단순 클릭한다. (7) 실패 쪽: 캔버스 `toBlob` 이 `null` 을 내는 새 렌더에서 저장을, 클립보드가 reject 하는 새 렌더에서 복사를, `navigator.share` 가 `DOMException('', 'AbortError')` 로 reject 하는 새 렌더에서 공유를 누른다. (8) 거부 문맥에서 (2)~(4)·(6) 을 되풀이한다.
> - 관측 결과: (1) 다섯 이벤트 0건. (2) 0.4 에서 0건, 0.6 첫 번째에서 `omikuji_share_view` 1건 `{ grade: 'junghyung' }`, 두 번째에도 누적 1건이다. `omikuji_saju_cta_view` 도 누적 1건 `{ grade: 'junghyung' }` 이다. (3) `omikuji_share` 1건 `{ grade: 'junghyung', method: 'image' }`. (4) 1건 더 `{ grade: 'junghyung', method: 'link' }`. (5) 그 렌더에서 `{ grade: 'junghyung', method: 'native' }` 1건. (6) `omikuji_saju_cta_click` 1건 `{ grade: 'junghyung' }` 이고 그 기록이 `location.assign` 기록보다 앞이다. (7) 세 실패 모두 `omikuji_share` 가 0건이다. 모든 이벤트 매개변수 값에 식별자 대조 글이 0번 나온다. (8) 네 이벤트의 GA4 요청 합이 0 이고 `location.assign` 은 1번, 인자의 `pathOf` 가 `BIRTH_KO` 다.

> ### TC-omikuji-draw-i2-018 omikuji_draw 의 visit 은 첫 뽑기 first, 첫 날 다음 날부터 7일 안의 다른 날 처음 다시 뽑기 return, 그 밖 repeat 이다
> verifies: AC-omikuji-draw-i2-008; oracle: integration; observes: EVT-omikuji-draw-i2-01; baseline: green
>
> - 전제: 1절 「시험 세계」(sqlite·file)·「발급 요청」. criteria.json 의 MET-omikuji-draw-i2-01 과 조기 중단이 `visit` 값으로 분자·분모를 가르므로 그 값이 앞 증분 규칙 그대로인지 본다. 이 증분은 `visit` 규칙을 바꾸지 않아(ADR-0041 2.9) 쓰자마자 green 이다. `OMIKUJI_VISITS` 가 `['first', 'return', 'repeat']` 인지, `RETURN_WINDOW_DAYS` 가 7 인지 먼저 본다. 날짜 `d(k)` 는 `DAY0` 에서 k 일 뒤의 `YYYY-MM-DD`(테스트가 따로 계산), 시각 `t(k, h)` 는 그 KST 날짜 h 시를 UTC `Z` 로 바꾼 값이다.
> - 동작: (1) `drawVisit(history, current)` 를 `[]` 와 `{d(0),1}` / `[{d(0),1}]` 와 `{d(0),2}` / `[{d(0),1}]` 와 `{d(1),1}` / `[{d(0),1}]` 와 `{d(7),1}` / `[{d(0),1}]` 와 `{d(8),1}` / `[{d(0),1},{d(2),1}]` 와 `{d(5),1}` 로 부른다. (2) 쿠키 `TOKEN_A` 로 `t(0,9)`·`t(0,10)`·`t(3,9)`·`t(5,9)` 에 새 요청 키로 하나씩 보내고 응답 `visit` 을 적는다.
> - 관측 결과: (1) 차례로 `first`·`repeat`·`return`·`return`·`repeat`·`repeat`. (2) 차례로 `first`·`repeat`·`return`·`repeat`.

> ### TC-omikuji-draw-i2-021 실기기에서 소리·진동 켜기가 기본 꺼짐이고 켜면 흔들 때와 결과가 열릴 때 소리가, 안드로이드에서는 진동도 난다
> verifies: AC-omikuji-draw-i2-006; oracle: device_manual; web-path: /omikuji
>
> - 전제: HTTPS 로 열리는 미리보기 배포(또는 운영과 같은 로컬 운영 빌드를 HTTPS 로 연 주소)에 이 에픽 커밋이 올라가 있다. iPhone(iOS Safari 최신 판) 한 대와 Android 폰(Chrome 최신 판) 한 대. 기기의 무음 스위치·방해 금지를 끄고 미디어 음량을 중간 이상으로 둔다. 각 기기에서 그 브라우저의 사이트 데이터를 지운 뒤 시작한다. 서명에 기기·OS·브라우저 판을 적는다.
> - 동작: (1) `/omikuji` 를 연다. (2) 그대로 한 번 뽑는다. (3) 「소리·진동 켜기」 를 누르고 흔들어(또는 누르고 있어) 한 번 더 뽑는다. (4) 페이지를 새로고침한다. (5) 「소리·진동 켜기」 를 다시 눌러 끈다.
> - 관측 결과: (1) 버튼이 꺼진 모양이다. (2) 소리와 진동이 없다. (3) 게이지가 차는 동안 마른 산가지 소리가 들리고 결과가 열릴 때 종이 펴는 소리가 한 번 들린다. Android 는 채우는 동안과 결과가 열릴 때 짧은 진동이 느껴진다. iOS 는 진동 없이 소리만 나고 오류 문구가 없다. 소리가 귀에 거슬릴 만큼 크거나 끊겨 들리지 않는다. (4) 버튼이 켜진 모양 그대로다. (5) 꺼진 모양으로 바뀐다.

## 3. 지표 이벤트 원문(EVT-omikuji-draw-i2-01·02·03·09·10)

원본: analytics-spec.md 1절 (git_blob `f237285f6ae552ac30f4b5f19c01c3f6942de39d`)

> ### EVT-omikuji-draw-i2-01 서버가 발급한 뽑기의 결과 화면이 처음 그려졌다
> 매개변수: `grade` = 발급 단계, `draw_index` = 그날 회차, `input` = 게이지를 채운 조작, `visit` = 방문 구분.
> 세는 시점: 뽑기 화면이 발급 응답을 받아 결과 화면으로 바뀐 그 탭에서 결과가 처음 그려질 때 한 번. 새로고침·「오늘 마지막 결과 다시 보기」·같은 요청 키의 재연결로 연 결과에는 나지 않는다(ADR-0035 2.8, `sessionStorage` 새 발급 표시).

> ### EVT-omikuji-draw-i2-02 결과 화면의 저장·공유 버튼이 화면에 보였다
> 세는 시점: 「이미지로 저장」 버튼이 처음 절반 이상 보일 때 페이지 보기마다 한 번(ADR-0027 `TrackOnFirstView`). 저장 버튼 바로 아래가 링크 상자라 둘 가운데 먼저 보이는 것이 저장 버튼이다. 재 상태 결과에는 저장 버튼이 없어 나지 않는다.

> ### EVT-omikuji-draw-i2-03 결과를 저장하거나 공유했다
> 매개변수: `grade`, `method`.
> 세는 시점: 이미지 저장을 마쳤을 때(`image`, 공유 시트를 닫은 경우는 세지 않는다), 링크 복사가 성공했을 때(`link`, 시스템 공유가 없어 복사로 대신한 경우 포함), 시스템 공유가 끝났을 때(`native`) 한 번. 실패에는 나지 않는다.

> ### EVT-omikuji-draw-i2-09 결과 아래 본편 길이 화면에 보였다
> 세는 시점: 「생년월일로 교차운세 보기」 가 처음 절반 이상 보일 때 페이지 보기마다 한 번(`TrackOnFirstView`). 재 상태 결과에도 본편 길이 있어 난다.

> ### EVT-omikuji-draw-i2-10 본편 길을 눌렀다
> 세는 시점: 본편 길을 누를 때 한 번. 생년월일 입력 화면으로 넘어가기 전에 보낸다(`trackEventThen`, ADR-0024).
