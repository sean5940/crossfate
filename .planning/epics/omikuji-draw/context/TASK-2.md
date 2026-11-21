# TASK-2 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2 가 따르는 승인본 원문을 옮긴 사본이다. 6절 시그니처·2.5(수묵화 포함)는 `context/TASK-0a.md` 1·2절, 공통 시험 규칙은 `context/TASK-0d.md` 1절, 결과 화면 상태·문구·Key 는 brief.md 4.2 에 있다. 인용은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0035-omikuji-server-draw.md | 3c0d9d2c97cb25129dbe43b04ae524238be5d822 |
| epics/omikuji-draw/test-plan.md | 670ae2f620d3880c2466b14d723641d766037fad |
| epics/omikuji-draw/ux/screens/UX-omikuji-draw-02.md | a3bb3452cbb534315f7ccc2b5f4ecc4b5b4ed68d |
| epics/omikuji-draw/analytics-spec.md | f0117910ab45fa839fc955e7a3608382b2751cde |

### S4a 재계획 주 (2026-11-17)

이 task 는 시간 상자로 빠졌다(`status: dropped`, WVR-omikuji-draw-01~04). 아래 사본은 첫 계획 때 blob 이다. S3 를 다시 연 뒤 승인본은 ADR-0035 git_blob `56227a2d8111d8aa3140676b3457b4fe9080ee66`, 테스트 계획 git_blob `86e503e4d6aaf733503803ef514e4d364d94f767`, UX-omikuji-draw-02 git_blob `6f40273917a4561c598c54e80abed62d716973f9` 이다(analytics-spec 은 같다). 다음 증분이 이 일을 다시 계획할 때 바뀐 점:

- ADR 2.5 모듈 경계: `omikujiCopyViolations` 는 `apps/web/server/omikuji/verses-copy.ts`(시험·서버 전용)로 옮긴다. `verses.ts` 는 Node 전용 모듈을 import 하지 않아 `share-image.ts` 가 그대로 import 한다. 2026-11-17 Source 의 `verses.ts` 는 아직 그 함수를 품고 `CopyCheck` 를 type import 로만 받는다. `share-image.ts` 를 쓰기 전에 분리한다.
- ADR 2.11 배포 전 7: 미룬 AC-omikuji-draw-004·006·007·008 의 코드와 TC 가 green 이어야 운영에 낸다. 그 전에는 등록표 항목(`/omikuji`)도 운영에 나가지 않는다.
- 테스트 계획: 누르고 있기 다 채움은 `HOLD_FULL_MS`(기준 + 50ms), 누름은 `fireEvent`. TC 목록·oracle 은 그대로다.
- 첫 시도의 막힘(수묵화 webp 를 무인 권한으로 만들지 못함, PR #637 draft)은 그대로 남은 위험이다.
- UX-omikuji-draw-02 는 대운 예시 풀이 셋째 문장만 바뀌었다. 고정 문구(`OMIKUJI_RESULT_COPY_KO`)는 그대로다.

## 1. ADR-0035 2.7·2.8(이벤트 정의) 원문

원본: `decisions/adr/0035-omikuji-server-draw.md` (git_blob `3c0d9d2c97cb25129dbe43b04ae524238be5d822`)

> ### 2.7 결과 화면·이미지 저장·공유(REQ-omikuji-draw-004·005, AC-omikuji-draw-004·006·007)
>
> - 서버 렌더: 토큰·날짜·회차로 `findDraw` → `verseFor(grade, verseNo)`(retired 포함). 없으면 2.1 대로 뽑기 화면으로 보낸다. 같은 기록을 다시 읽으므로 새로고침해도 단계·수묵화·시조·풀이가 같고 남은 횟수가 줄지 않는다. 「다시 뽑기(오늘 N번 남음)」 의 N 은 `remainingFor(token, 오늘)` 이고 0 이면 그 링크를 그리지 않는다.
> - 차례와 Key 는 화면 명세 1절·4절이다: 회차 줄(첫·두·세 번째) → `h1` 단계 이름(`grade_name`) → `figure`(`result_art`) 안 시조 `p` 셋(`sijo_chojang`·`sijo_jungjang`·`sijo_jongjang`)·낙관(`aria-hidden`)·`img`(`ink_art`, `alt` 있음) → 풀이 `p`(`reading`) → 「오늘 해 볼 일: …」(`todo_line`) → 저장 버튼(`save_image`)·저장 안내·저장 결과(`save_status`, `aria-live`) → 링크 상자(`share_box` > `share_url`·`native_share`·`copy_link`) → `redraw` → 본편 안내와 `saju_cta`. 일곱 단계가 같은 꼴이다. 흉 결과에 불태우기·가격·결제 길이 없다(그릴 코드가 없다).
> - 붓글씨 글꼴: Nanum Brush Script(OFL)를 `next/font/google`(`weight: '400'`, `display: 'swap'`, `preload: false`)로 결과 화면 모듈에서만 불러 시조 세 줄과 낙관에만 쓴다. 빌드가 글꼴을 자체 호스팅해 실행 중 외부 요청이 없다.
> - 이미지 생성은 브라우저 캔버스다. 서버 생성(OG 이미지 라우트)을 고르지 않은 까닭은 4절 A 다.
>   - `buildShareImageSpec(view)` 가 그릴 입력을 순수 함수로 낸다: 단계 이름, 시조 세 줄, 풀이 첫 문장(`readingSummary`, 첫 「.」·「?」·「!」 까지), 「오늘 해 볼 일: …」 한 줄, 수묵화 주소, 아래 표기 「교차운세 crossfate.app」. 입력 타입에 토큰·뽑기 ID·회차·날짜·남은 횟수 칸이 없다(AC-omikuji-draw-007 시험이 이 함수의 값을 본다).
>   - `renderShareImage(spec)` 가 1080×1350 캔버스에 화선지 판 꼴(흰 바탕, 위쪽 시조 세 줄과 낙관, 아래 수묵화, 그 밑 단계 이름·풀이 요약·오늘 해 볼 일·표기)로 그리고 PNG `Blob` 을 낸다. 그리기 전에 `document.fonts.load` 로 붓글씨 글꼴을, `HTMLImageElement.decode()` 로 수묵화를 기다린다(같은 출처라 캔버스가 오염되지 않는다). 실패하면 throw.
>   - 미리 그리기: 저장 버튼이 처음 화면에 들어올 때 한 번 그려 `Promise` 를 붙잡아 둔다. 누를 때 다 그려졌으면 그대로 쓴다(iOS 의 사용자 동작 안 공유 조건을 지키려고).
>   - `saveShareImage(blob, env)`: iOS(`/iPad|iPhone|iPod/` 이거나 터치 있는 Mac)이고 `navigator.canShare({ files })` 가 참이면 `navigator.share({ files: [File('crossfate-omikuji.png')] })`, 아니면 `a[download]` 와 object URL 로 내려받는다. 결과는 `'saved'`·`'cancelled'`(공유 시트를 닫음, `AbortError`) 이고 그 밖의 실패는 throw. `'saved'` 면 「이미지를 저장했어요」 와 `omikuji_share`(`image`), throw 면 error 띠(「이미지를 만들지 못했어요. 한 번 더 눌러 주세요.」)이고 이벤트가 없다. 만드는 동안 버튼 글자가 「이미지를 만드는 중이에요」 이고 눌리지 않는다.
> - 공유 주소: `omikujiShareUrl(siteOrigin)` = `<운영 주소>/omikuji?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw`. `utm_source` 는 PRD REQ-omikuji-draw-005·hypothesis MET-omikuji-draw-02 가 정한 값이고 ADR-0034 `tagShareUrl` 을 쓰지 않는다(그 함수는 `utm_source` 를 수단 이름으로 덮는다). `utm_medium=share` 를 더해 ADR-0034 착지 집계가 이 유입을 `share` 갈래로 센다. `utm_campaign` 은 에픽 key 다(analytics-spec 템플릿 1절). 주소에 토큰·뽑기 ID 가 없다. 상자에는 `https://` 를 뗀 글을 한 줄 말줄임으로 보인다.
> - 링크 상자 `OmikujiShareBox` 는 DESIGN.md 링크 상자 꼴(ADR-0029 `SendLinkBox` 와 같은 클래스)의 새 컴포넌트다. `SendLinkBox` 는 `tagShareUrl` 을 거치므로 쓰지 않는다.
>   - 「링크 복사」: `navigator.clipboard.writeText(url)` 이 성공하면 글자가 2초 동안 「링크를 복사했어요」 이고 `omikuji_share`(`link`). 실패하면 이벤트 없이 그대로 둔다(주소가 상자에 보인다).
>   - 「공유」: `navigator.share` 가 있으면 미리 그린 이미지가 준비됐고 `canShare({ files })` 가 참일 때 `{ files, url }`, 아니면 `{ url }` 로 한 번 부른다. 끝나면 `omikuji_share`(`native`), `AbortError` 면 이벤트 없음. `navigator.share` 가 없으면 「링크 복사」 와 같은 처리이고 이벤트는 `link` 다.
> - 본편 길 `OmikujiSajuCta`: `a`(`saju_cta`, `href` 는 ADR-0010 `birthInputPath('ko')`). 단순 클릭은 `trackEventThen('omikuji_saju_cta_click', { grade }, () => location.assign(href))`, 보조 키·가운데 버튼은 `trackEvent` 만(ADR-0032 `TypeCtaLink` 와 같다).
>
> ### 2.8 이벤트(REQ-omikuji-draw-006, AC-omikuji-draw-008, analytics-spec)
>
> - ADR-0024·0029 의 `AnalyticsEventParamMap` 에 다섯을 더한다: `omikuji_draw → { grade; draw_index; input; visit }`, `omikuji_share_view → { grade }`, `omikuji_share → { grade; method }`, `omikuji_saju_cta_view → { grade }`, `omikuji_saju_cta_click → { grade }`. 허용 값은 `ANALYTICS_EVENT_PARAM_VALUES` 의 이벤트별 표에 둔다: `grade` 는 `OMIKUJI_GRADES`, `draw_index` 는 `'1'`·`'2'`·`'3'`, `input` 은 `'shake'`·`'alt'`, `visit` 은 `'first'`·`'return'`·`'repeat'`, `method` 는 `'image'`·`'link'`·`'native'`. 셋 밖 값이면 `sanitizeEventParams` 가 보내지 않는다. 그래서 GA4 기본 칸 밖 매개변수는 이 키들뿐이고 토큰·뽑기 ID·문구·센서 값이 실릴 자리가 없다.
> - `omikuji_share_view`: 저장 버튼을 ADR-0027 `TrackOnFirstView`(문턱 0.5)로 감싼다. `omikuji_saju_cta_view`: 본편 길을 같은 컴포넌트로 감싼다. 페이지 보기마다 한 번이다.
> - 동의·실패는 ADR-0024 그대로다: 동의 granted 일 때만 나가고 고르기 전에는 그 페이지 줄에 들었다가 허용하면 나가며 거부하면 버려진다. `router.replace` 는 같은 문서 안 이동이라 줄이 이어진다. 측정 ID 는 빌드 환경 값 `GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`)로만 받고 값을 코드·문서에 적지 않는다. 동의 전에 나야 하는 지표는 없다.

## 2. 지표 이벤트 명세 링크 줄(EVT)

원본: `epics/omikuji-draw/analytics-spec.md` 1절 (git_blob `f0117910ab45fa839fc955e7a3608382b2751cde`)

> ### EVT-omikuji-draw-02 결과 화면의 저장 버튼이 화면에 보였다
> instruments: MET-omikuji-draw-02; event-name: omikuji_share_view; trigger-path: /omikuji/result; trigger: flow; conversion: false; collects: ga4_cookie
>
> ### EVT-omikuji-draw-03 결과를 저장하거나 공유했다
> instruments: MET-omikuji-draw-02; event-name: omikuji_share; trigger-path: /omikuji/result; trigger: flow; conversion: false; collects: ga4_cookie
>
> 세는 시점: 이미지 저장을 마쳤을 때(`image`, 공유 시트를 닫은 경우는 세지 않는다), 링크 복사가 성공했을 때(`link`, 시스템 공유가 없어 복사로 대신한 경우 포함), 시스템 공유가 끝났을 때(`native`) 한 번. 실패에는 나지 않는다.
>
> ### EVT-omikuji-draw-04 결과 아래 본편 길이 화면에 보였다
> instruments: MET-omikuji-draw-03; event-name: omikuji_saju_cta_view; trigger-path: /omikuji/result; trigger: flow; conversion: false; collects: ga4_cookie
>
> ### EVT-omikuji-draw-05 본편 길을 눌렀다
> instruments: MET-omikuji-draw-03; event-name: omikuji_saju_cta_click; trigger-path: /omikuji/result; trigger: flow; conversion: false; collects: ga4_cookie
>
> 세는 시점: 본편 길을 누를 때 한 번. 생년월일 입력 화면으로 넘어가기 전에 보낸다(`trackEventThen`, 300ms 상한, ADR-0024 2.4).

## 3. UX-omikuji-draw-02 수묵화 자산 목록 원문

원본: `epics/omikuji-draw/ux/screens/UX-omikuji-draw-02.md` (git_blob `a3bb3452cbb534315f7ccc2b5f4ecc4b5b4ed68d`)

> 일곱 장을 새로 만든다(자체 제작, 만들기 어려우면 Fable 5.2). 먹 한 색, 화선지 흰 바탕, 그림 위쪽 절반은 옅은 먹 이하로 비워 둔다(이미지 저장 때 시조를 얹을 여백). 무섭거나 어두운 덩어리를 두지 않는다. 대체 텍스트는 아래 문구 표 그대로다.
>
> | 단계 | 그림 |
> |---|---|
> | 대운 | 동쪽 산 소나무 위로 아침 해가 걸린 그림 |
> | 중운 | 보름달 아래 매화 가지가 핀 그림 |
> | 소운 | 바람에 살짝 기운 대나무 몇 줄기 그림 |
> | 보통 | 잔잔한 물 위 돌다리가 이어진 그림 |
> | 소흉 | 옅은 안개 속 산길이 굽어 오르는 그림 |
> | 중흉 | 비 내리는 처마 아래 빈 의자가 놓인 그림 |
> | 대흉 | 먹구름 아래 처마 끝에 작은 등불이 켜진 그림 |

## 4. 이 task 의 TC 원문

원본: `epics/omikuji-draw/test-plan.md` 2절 (git_blob `670ae2f620d3880c2466b14d723641d766037fad`). 공통 규칙은 `context/TASK-0d.md` 1절.

> ### TC-omikuji-draw-008 일곱 단계 결과 화면에 수묵화·시조 세 줄·풀이·오늘 해 볼 일·본편 길이 있고 흉 결과에는 결제 길·가격·불안 표현이 없다
> verifies: AC-omikuji-draw-006; oracle: widget
>
> - 전제: 1절 「단계」·「흉 문구 기준」·「결과 화면 렌더」·「GA4 대역」(granted). 저장소 `createMemoryDrawStore()`, `clockAt(T0)`. 대체 텍스트 상수 `INK_ALT` 일곱(UX-omikuji-draw-02 3절 표, 예: `대흉 수묵화: 먹구름 아래 처마 끝에 작은 등불이 켜진 그림`)과 `생년월일로 교차운세 보기` 가 `OMIKUJI_RESULT_COPY_KO.inkAlt`·`.sajuCta` 와 같은지, `todoPrefix` 가 `'오늘 해 볼 일: '` 인지 먼저 본다. `validateOmikujiVerses()` 가 빈 배열인지, 단계마다 `retired` 가 아닌 글이 3편 이상인지 본다. 검사기 거짓 통과를 막으려고 `PRICE_RE.test('대흉 1,000원')` 이 참인지, `HYUNG_FORBIDDEN_TERMS` 가 `ANXIETY_TERMS`·`PUSH_TERMS` 열아홉을 모두 담는지 먼저 본다.
> - 동작: 단계 `g` 마다, 흉 셋은 그 단계의 `retired` 가 아닌 모든 글 `v` 마다(그 밖은 첫 글 하나) `seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: g, verseNo: v.no })` 만 든 저장소로 결과 화면을 렌더한다. 대운 화면에서 `02.saju_cta` 를 `userEvent.click` 으로 누른다.
> - 관측 결과: 렌더마다 `02.grade_name` 이 1개이고 `h1` 이며 글이 `GRADE_NAMES[g]` 다. `02.result_art` 가 1개이고 그 안에 `02.ink_art` 가 1개, `img` 이며 `alt` 가 `INK_ALT[g]`, `src` 의 경로가 `'/omikuji/ink/' + g + '.webp'` 다. `02.result_art` 안에 `02.sijo_chojang`·`02.sijo_jungjang`·`02.sijo_jongjang` 이 각 1개이고 문서 순서가 이 차례이며 글이 각각 `v.chojang`·`v.jungjang`·`v.jongjang` 으로 비지 않았고 줄바꿈이 없다. `02.reading` 이 1개이고 글이 `v.reading` 이다. `02.todo_line` 이 정확히 1개이고 글이 `'오늘 해 볼 일: ' + v.todo` 이며 앞말 뒤 글이 비지 않았다. `02.saju_cta` 가 1개이고 `a`, 글이 본편 길 상수, `href` 의 `pathOf` 가 `BIRTH_KO` 다. 흉 렌더마다 화면 전체 글에 `불태우기` 가 0번, `PRICE_RE` 일치가 0개, `ANXIETY_TERMS`·`PUSH_TERMS` 낱말이 0개이고 모든 `a[href]` 의 `pathOf` 가 `DRAW_PATH`·`BIRTH_KO` 가운데 하나다(결제 화면 링크 0개). 흉 셋의 풀 전체(`retired` 포함)의 여섯 칸에서도 같은 낱말·가격 꼴이 0개다. 대운 화면 누름 뒤 `location.assign` 이 1번이고 인자의 `pathOf` 가 `BIRTH_KO` 다.
>
> ### TC-omikuji-draw-009 저장 이미지는 단계·시조·풀이 요약·수묵화로만 그려지고 링크 공유는 utm 을 단 뽑기 주소이며 시스템 공유를 1번 부른다
> verifies: AC-omikuji-draw-007; oracle: widget
>
> - 전제: 1절 「결과 화면 렌더」·「GA4 대역」(granted). 기록 `seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 2, grade: 'jungun' })` 하나. 개인정보 대조 글 `LEAKS = [TOKEN_A, 'draw-id-zz9-jungun', DAY0, '1990-01-01']`. 문구 상수 `이미지로 저장`·`이미지를 저장했어요`·`링크를 복사했어요`·`교차운세 crossfate.app` 이 `OMIKUJI_RESULT_COPY_KO.saveButton`·`.saveDone`·`.copyDone`·`.imageFooter` 와 같은지 먼저 본다. 캔버스 대역: `document.createElement('canvas')` 가 내는 요소의 `getContext('2d')` 가 `fillText(text)` 글과 `drawImage(img)` 의 `img.src` 를 모으는 기록 객체를 내고 `toBlob(cb, type)` 이 `new Blob([], { type })` 로 `cb` 를 부른다. `document.fonts.load` 는 resolve, `HTMLImageElement.prototype.decode` 는 resolve 로 바꾼다. 내려받기 대역: `URL.createObjectURL`·`URL.revokeObjectURL` 를 기록 함수로 두고 `HTMLAnchorElement.prototype.click` 을 감시한다. `navigator.clipboard.writeText` 는 resolve 하는 기록 함수다.
> - 동작: (1) `view` 로 `spec = buildShareImageSpec(view)` 를 부르고 `blob = await renderShareImage(spec)` 를 부른다. (2) Android 꼴(`navigator.userAgent` 에 `Android`, `navigator.share` 없음) 문맥에서 결과 화면을 렌더하고 `02.save_image` 를 눌러 끝나기를 기다린다. (3) iOS 꼴(`iPhone`) 문맥에서 `navigator.canShare = () => true`, `navigator.share` 를 resolve 하는 기록 함수로 두고 렌더해 `02.save_image` 를 누른다. (4) (2) 의 화면에서 `02.copy_link` 를 누르고 2100ms 를 앞당긴다. (5) `navigator.share`(기록 함수)가 있는 문맥에서 렌더해 `02.native_share` 를 누른다.
> - 관측 결과: (1) `spec` 의 키가 `gradeName`·`sijo`·`readingSummary`·`todoLine`·`artSrc`·`footer` 여섯뿐이다. `gradeName` 이 `중운`, `sijo` 가 `[v.chojang, v.jungjang, v.jongjang]`, `readingSummary` 가 `v.reading` 의 첫 `.`·`?`·`!` 까지(테스트가 따로 자른 값), `todoLine` 이 `'오늘 해 볼 일: ' + v.todo`, `artSrc` 경로가 `/omikuji/ink/jungun.webp`, `footer` 가 표기 상수다. `JSON.stringify(spec)` 에 `LEAKS` 가 0번 나온다. 캔버스 크기가 `SHARE_IMAGE_SIZE`(1080×1350)이고 `blob.type` 이 `image/png` 다. 모은 `fillText` 글을 공백을 지우고 이은 글에 `중운`·시조 세 줄·`readingSummary`·`todoLine`·`footer`(각각 공백을 지운 값)가 모두 들어 있고 `LEAKS` 가 0번 나오며 `drawImage` 의 `src` 경로가 `/omikuji/ink/jungun.webp` 다. (2) `URL.createObjectURL` 이 1번 `type` 이 `image/png` 인 Blob 으로 불리고 그 주소를 단 `a` 의 `download` 가 `crossfate-omikuji.png` 이며 `click` 이 1번이다. `02.save_status` 글이 저장 성공 상수다. (3) `navigator.share` 가 1번 불리고 인자의 `files` 가 1개, 그 `File` 의 `name` 이 `crossfate-omikuji.png`, `type` 이 `image/png` 다. `URL.createObjectURL` 은 0번이다. (4) `writeText` 가 1번 불리고 인자 `u` 를 `new URL(u)` 로 읽으면 `origin` 이 `PROD_ORIGIN`, `pathname` 이 `DRAW_PATH`, `searchParams.get('utm_source')` 가 `omikuji_share` 다. `u` 에 `LEAKS` 가 0번 나온다. `02.share_url` 글이 `u` 에서 `https://` 를 뗀 글이다. 누른 직후 `02.copy_link` 글이 복사 뒤 상수이고 2100ms 뒤 `링크 복사` 로 돌아온다. (5) `02.native_share` 가 1개이고 `navigator.share` 가 정확히 1번 불린다. 인자에 `url` 이 있으면 (4) 의 `u` 와 같고, `files` 가 있으면 1개의 `image/png` 파일이다. 둘 가운데 하나 이상이 있다.
>
> ### TC-omikuji-draw-011 저장·공유 버튼이 보이면 omikuji_share_view 가, 저장·복사·시스템 공유를 마치면 그 수단의 omikuji_share 가 1건 나가고 실패·취소에는 나가지 않는다
> verifies: AC-omikuji-draw-008; oracle: widget; observes: EVT-omikuji-draw-02, EVT-omikuji-draw-03
>
> - 전제: 1절 「GA4 대역」·「화면에 들어옴」·「결과 화면 렌더」. 기록 `seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: 'sohyung' })`. TC-009 의 캔버스·내려받기·클립보드 대역. `ANALYTICS_EVENT_PARAMS.omikuji_share_view` 가 `['grade']`, `.omikuji_share` 가 `['grade', 'method']` 인지 먼저 본다.
> - 동작: granted 문맥에서 Android 꼴로 렌더한다. (1) 아무것도 보이지 않은 채 적는다. (2) `reveal(02.save_image, 0.4)`, 이어서 `reveal(02.save_image, 0.6)` 을 두 번. (3) `02.save_image` 를 눌러 저장을 마친다. (4) `02.copy_link` 를 누른다. (5) `navigator.share` 를 resolve 하는 기록 함수로 둔 새 렌더에서 `02.native_share` 를 누른다. (6) 실패 쪽: `renderShareImage` 가 reject 하도록(캔버스 `toBlob` 이 `null` 을 내는 대역) 바꾼 새 렌더에서 저장을 누른다. 클립보드가 reject 하는 새 렌더에서 복사를 누른다. `navigator.share` 가 `DOMException('', 'AbortError')` 로 reject 하는 iOS 꼴 새 렌더에서 저장과 `02.native_share` 를 누른다. (7) 거부 문맥(`renderWithConsent`)에서 (2)~(4) 를 되풀이한다.
> - 관측 결과: (1) `omikuji_share_view`·`omikuji_share` 가 0건이다. (2) 0.4 에서 0건, 0.6 첫 번째에서 `omikuji_share_view` 1건(매개변수 `{ grade: 'sohyung' }` 하나), 두 번째에도 누적 1건이다. (3) `omikuji_share` 1건 `{ grade: 'sohyung', method: 'image' }`. (4) 1건 더 `{ grade: 'sohyung', method: 'link' }`. (5) 그 렌더에서 `{ grade: 'sohyung', method: 'native' }` 1건. (6) 저장 실패에서 `02.save_status` 글이 `이미지를 만들지 못했어요. 한 번 더 눌러 주세요.`(`OMIKUJI_RESULT_COPY_KO.saveFailed` 와 같은지 먼저 본다)이고 `role="alert"` 요소 안에 있으며 `02.save_image` 를 다시 누를 수 있다. 실패·클립보드 거부·`AbortError` 넷 모두 `omikuji_share` 가 0건이다. (7) GA4 요청 합이 0 이고 `window.dataLayer` 에 두 이벤트 항목이 0건이다.
>
> ### TC-omikuji-draw-012 본편 길이 보이면 omikuji_saju_cta_view 가, 누르면 omikuji_saju_cta_click 이 이동보다 먼저 1건 나간다
> verifies: AC-omikuji-draw-008; oracle: widget; observes: EVT-omikuji-draw-04, EVT-omikuji-draw-05
>
> - 전제: 1절 「GA4 대역」·「화면에 들어옴」·「결과 화면 렌더」. 기록 `seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: 'daehyung' })`. `ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view`·`.omikuji_saju_cta_click` 이 `['grade']` 인지 먼저 본다.
> - 동작: granted 문맥에서 렌더한다. `reveal(02.saju_cta, 0.6)` 을 두 번 보낸다. `02.saju_cta` 를 단순 클릭한다. 거부 문맥(`renderWithConsent`)에서 같은 것을 되풀이한다.
> - 관측 결과: granted: 첫 `reveal` 뒤 `omikuji_saju_cta_view` 1건 `{ grade: 'daehyung' }`, 둘째 뒤에도 누적 1건이다. 클릭 뒤 `omikuji_saju_cta_click` 1건 `{ grade: 'daehyung' }` 이고 그 기록이 `location.assign` 기록보다 앞이며 `location.assign` 이 1번, 인자의 `pathOf` 가 `BIRTH_KO` 다. 거부: 두 이벤트의 GA4 요청 합이 0 이고 `location.assign` 은 1번, 인자의 `pathOf` 가 `BIRTH_KO` 다.
>
> ### TC-omikuji-draw-014 판정 기준이 쓰는 이벤트의 매개변수 허용 값이 셋 밖이면 보내지 않는다
> verifies: AC-omikuji-draw-008; oracle: widget; observes: EVT-omikuji-draw-01, EVT-omikuji-draw-03
>
> - 전제: 1절 「GA4 대역」(granted). criteria.json 이 `omikuji_draw` 를 `visit` 값으로 가르고 `omikuji_share`·`omikuji_share_view`·`omikuji_saju_cta_view` 를 센다. `ANALYTICS_EVENT_PARAM_VALUES` 의 이 에픽 칸이 `grade` → `GRADES` 집합, `omikuji_draw.draw_index` → `{'1','2','3'}`, `.input` → `{'shake','alt'}`, `.visit` → `{'first','return','repeat'}`, `omikuji_share.method` → `{'image','link','native'}` 인지 먼저 본다.
> - 동작: `trackEvent` 를 아래로 한 번씩 부른다: `omikuji_draw` 에 `visit: TOKEN_A`, `draw_index: '4'`, `input: 'sensor'`, `grade: 'great'` 를 하나씩 바꾼 넷과 모두 맞는 하나, `omikuji_share` 에 `method: 'download'` 와 모두 맞는 하나, `omikuji_share_view` 에 `grade: 'draw-id-zz9-x'` 와 모두 맞는 하나, 정해진 키 밖의 키 `token: TOKEN_A` 를 더한 `omikuji_saju_cta_view` 하나.
> - 관측 결과: 허용 셋 밖 값을 단 다섯 호출의 사용자 정의 매개변수에 그 값이 0번 나온다(그 이벤트가 나가지 않거나 그 칸이 빠진다. ADR-0024 `sanitizeEventParams` 규칙). 모두 맞는 셋은 각 1건이 그대로 나간다. `token` 키는 어떤 기록에도 없다. 전체 GA4 기록에 `TOKEN_A` 가 0번 나온다.
>
> ### TC-omikuji-draw-015 판정 기준이 쓰는 결제 화면 이벤트가 앞 에픽 정의 그대로 나간다
> verifies: AC-omikuji-draw-008; oracle: widget; observes: EVT-omikuji-draw-06, EVT-omikuji-draw-07; baseline: green
>
> - 전제: 본편 길이 연 생년월일 입력 뒤의 길(결과 → 결제 화면)에서 MET-omikuji-draw-03 의 분자(criteria.json 의 `purchase_button_click`)와 해석 값(`checkout_view`)이 기대는 이벤트가 그대로 나는지 본다. 이 에픽은 두 이벤트를 바꾸지 않으므로 쓰자마자 green 이다. GA4 대역(granted, `callbackDelayMs: 0`). 결제 화면은 type-intro-pages-32 테스트 계획 TC-type-intro-pages-32-009 와 같은 진입점(epic-20261102 테스트 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`, luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)을 쓴다.
> - 동작: 결제 화면을 렌더한 뒤 `ux.open_to_unlock.04.consent_checkbox` 를 체크하고 `ux.open_to_unlock.04.pay_button` 을 누른다.
> - 관측 결과: 렌더 뒤 `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다. 결제 버튼 누름 뒤 `purchase_button_click` 이 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 이며 그 기록이 `opener.open` 기록보다 앞이다. 두 이벤트 어디에도 `grade`·`draw_index`·`visit`·`method` 키가 섞이지 않는다.
>
> ### TC-omikuji-draw-017 실기기에서 결과 이미지가 저장되고 붓글씨 시조와 수묵화가 제대로 찍힌다
> verifies: AC-omikuji-draw-007; oracle: device_manual; web-path: /omikuji
>
> - 전제: TC-omikuji-draw-016 과 같은 배포와 두 기기. 흉 결과 화면을 보려면 같은 날 3회 안에서 뽑거나 기록이 있는 결과 주소를 연다. 서명에 저장한 이미지 파일 두 장(기기마다 하나)을 붙인다.
> - 동작: (1) 결과 화면에서 내려 「이미지로 저장」 을 누른다. iOS 는 공유 시트에서 「이미지 저장」 을 고른다. Android 는 내려받기를 마친다. (2) 저장된 이미지를 사진 앱(갤러리)에서 연다. (3) 「링크 복사」 를 누르고 메모 앱에 붙여 넣는다. (4) 「공유」 를 누르고 공유 시트를 닫는다.
> - 관측 결과: (1) 버튼 글자가 만드는 동안 바뀌었다가 「이미지를 저장했어요」 가 보인다. iOS 에서 「사용자 동작이 필요하다」 류 오류로 공유 시트가 막히지 않는다. (2) 이미지에 단계 이름, 붓글씨 꼴(대체 고딕·명조가 아님)로 찍힌 시조 세 줄, 그 단계의 수묵화, 풀이 첫 문장, 「오늘 해 볼 일」 한 줄, 「교차운세 crossfate.app」 이 보이고 잘리거나 겹친 글이 없다. 생년월일·소원·긴 영숫자 문자열(토큰·ID)·날짜·남은 횟수가 없다. 화면의 화선지 판과 같은 그림·글이다. (3) 붙인 주소가 `/omikuji?utm_source=omikuji_share` 로 시작하는 운영(또는 미리보기) 주소이고 긴 영숫자 식별자가 없다. (4) 공유 시트가 뜨고 닫은 뒤 화면에 오류 문구가 없다.

S4a 주: TC-008·009·011·012 는 결과 라우트가 아니라 `OmikujiResult` 를 바로 렌더한다(1절 「결과 화면 렌더」). 그래서 이 task 는 결과 라우트 없이 green 이 된다. `OmikujiResult` 안의 `OmikujiDrawTracker` 는 TASK-0a 스텁(null)이고 TASK-3 이 채운다.
