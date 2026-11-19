# TASK-1 설계 사본

TASK-1(결과 화면 한 묶음) 워커와 그 TC 를 쓰는 TASK-0d 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 6절 시그니처는 `context/TASK-0a.md` 3절, 테스트 계획 공통 규칙은 `context/TASK-0d.md` 1절에 있다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0044-lite-hardening.md | 764cef35a295455a4b38a41301e92485e1bc25c4 |
| decisions/uxdr/0036-past-result-ink-sound.md | 9a9821429147e33833bffbaba264af4d7934290e |
| epics/omikuji-draw-i4/ux/screens/UX-omikuji-draw-i4-02.md | b04fa17c3b065b4261f3b1a2b5c164826b09c1bc |
| epics/omikuji-draw-i4/test-plan.md | ca0bbe7dbfbc38106227af50713c8f3483397cee |

## 1. ADR-0044 2.1·2.2·2.3(원문)

### 2.1 개인 결과 주소 robots(REQ-001, AC-001)

> - 상수 `OMIKUJI_RESULT_ROBOTS = { index: false, follow: false }` 를 `server/omikuji/paths.ts` 에 두고 결과 라우트 `generateMetadata` 가 그대로 `robots` 로 돌려준다(앞 증분 TASK-0a 가 `index: false` 만 둔 자리를 바꾼다).
> - 기록에 없는 뽑기(꼴이 틀림·토큰 없음·다른 브라우저·130일 뒤)는 ADR-0042 2.4 그대로 `notFound()` 이고 응답 404 다. 이 증분은 그 404 본문에도 지시를 단다. `OmikujiResultNotFound` 가 `<meta name="robots" content="noindex, nofollow" />` 를 그린다(React 19 는 이 요소를 `head` 로 올린다). Next 가 404 응답에 자동으로 다는 `noindex` 는 `follow` 값이 없어서 믿지 않는다.
> - 막는 곳이 둘이라 시험도 둘이다. 있는 뽑기는 `generateMetadata()` 반환값의 `robots` 에 `index === false` 와 `follow === false`, 없는 뽑기는 `resolveOmikujiResultPage` 의 `not_found` 요소를 정적 마크업으로 그려 `<meta name="robots" content="noindex, nofollow">` 가 있는지 본다. `X-Robots-Tag` 헤더는 쓰지 않는다. TASK-0a 가 `apps/web/package.json` 의 React 판이 19 미만이면 이 결정을 `next.config` 의 `headers()` 에 `/omikuji/result/:day/:n` 용 `X-Robots-Tag: noindex, nofollow` 로 바꾸고 N절에 적는다.
> - 결과 주소는 등록표·사이트맵·llms.txt 밖이다(ADR-0035 2.1, ADR-0009). 이 증분은 그 목록을 바꾸지 않고 시험이 목록 어디에도 `/omikuji/result` 가 없음을 본다. 결과별 공유 페이지(`/omikuji/s/<공유 ID>`)의 `generateMetadata` 는 바꾸지 않는다. 시험이 공유 페이지 robots 에 `noindex` 가 0개임을 본다.
> - `OmikujiResultNotFound` 가 비어 있지 않은지(i3 발견: 결과 화면 구현 전에 놓은 빈 `not-found.tsx`)는 TASK-0a 가 확인한다. 라우트의 `not-found.tsx` 가 `OmikujiResultNotFound` 를 그려야 한다.

S4a 주: React 는 19.2.8 이다. 결과 라우트 `generateMetadata` 는 지금 `{ robots: { index: false } }` 이고 `OmikujiResultNotFound.tsx`·같은 디렉터리 `not-found.tsx` 가 있다. 공유 페이지 `generateMetadata` 는 없는 공유 ID 에서만 `robots: { index: false }` 를 돌려주므로(TC-001 (4) 는 기록이 있는 공유 ID 만 부른다) 바꿀 것이 없다.

### 2.2 지난 날짜의 결과(REQ-002, AC-002)

> - 판정: `loadResultView(token, kstDay, drawIndex, deps)` 가 `kstDateKey(deps.clock.now()) > kstDay` 이면 `isPast = true` 다(`DateKey` 는 `YYYY-MM-DD` 고정 폭이라 문자열 비교가 날짜 비교와 같다). 판정은 서버 렌더 한 번의 시각 기준이고 열어 둔 화면이 자정을 넘겨도 새로고침 전까지 바뀌지 않는다(UX-omikuji-draw-i4-02 N절).
> - 읽기만 한다. 지난 날짜 결과를 열어도 발급 기록 행 수와 그날 남은 횟수를 바꾸지 않는다. 공유 ID 붙이기(`ensureShareId`)는 앞 증분 그대로다(공유 행은 뽑기 행이 아니다).
> - `OmikujiResult` 는 `view.isPast` 가 참이면 「다시 뽑기(오늘 N번 남음)」(`redraw`)를 그리지 않고 같은 자리에 「오늘의 운세 뽑으러 가기」 링크(`redraw_past`, `href` 는 `redrawHref`)를 그린다. 이 링크는 남은 횟수 숫자를 쓰지 않는다. 지난 날짜면 `remainingToday` 값을 어떤 글자로도 내보내지 않는다. 거짓이면 앞 증분 그대로다(`remainingToday > 0` 이면 `redraw`, 0 이면 줄 없음, N 은 그날의 남은 횟수).
> - 회차 줄: `isPast` 면 `formatPastRoundLine(kstDay, drawIndex)` 가 「2026년 11월 26일 첫 번째 뽑기」 꼴(년월일은 0 을 붙이지 않는다)을 낸다. 거짓이면 앞 증분의 「오늘 N번째 뽑기」 다. 이 줄은 AC 가 보지 않고 Key 가 없다.
> - 문구 묶음 규칙: 지난 날짜 회차 줄은 모듈 최상위 순수 함수(`formatPastRoundLine`)로 두고 `OmikujiResultCopy` 에는 문자열 칸 `redrawPast` 하나만 더한다. 함수 칸을 더하지 않아 서버→클라이언트 렌더 실패를 되살리지 않는다. `OmikujiResultActions` 의 경계는 그대로다.
> - 이벤트: 지난 날짜에 열어도 `omikuji_draw` 는 새 발급 표시가 없어 나가지 않는다(앞 증분 그대로). 이 증분이 새 호출을 더하지 않는다.
> - Key: `redraw_past` 는 새 Key 다(2.6).

S4a 주: 머지본 `OmikujiResult` 는 `redrawCount(remainingToday)` 가 1·2 일 때만 `redraw` 를 그리고(0 이면 줄 없음) 회차 줄은 `copy.ordinal(view.drawIndex)` 다. `loadResultView` 는 `remainingFor(store, token, record.kstDay)` 로 뽑은 날 기준 남은 횟수를 채운다. `OmikujiPageDeps.clock` 이 있다(`deps?.clock`). 기본 시계로 어떻게 읽는지는 `server/time` 의 `Clock` 을 따른다. `isPast` 는 `kstDateKey` 를 `@/server/fortune-calendar/kst-period` 에서 가져와 쓴다. 지난 날짜 판정의 `copy.ordinal` 을 쓰는 줄은 `formatPastRoundLine` 으로만 바꾸고 같은 날 갈래의 글자는 그대로 둔다.

### 2.3 수묵화 일곱 장(REQ-003, AC-003)

> - 경로와 이름은 ADR-0035 2.7·6절 그대로 `inkArtSrc(grade) = '/omikuji/ink/<grade>.webp'` 이고 파일은 `apps/web/public/omikuji/ink/{daeun,jungun,soun,botong,sohyung,junghyung,daehyung}.webp` 다. 바뀌는 것은 규격이다: ADR-0035 의 1080×1080 대신 가로세로 2:1(1200×600), 투명 바탕, 먹 한 색 농담, 위쪽 절반은 옅게, 그림 안에 글자·낙관·서명·테두리 없음(UX-omikuji-draw-i4-02 「수묵화 자산」). 한 장 120KB 이하를 목표로 하고 시험의 상한은 200KB 다.
> - 만드는 방법: 개발 스크립트 `apps/web/scripts/omikuji-ink/render.mts`(package.json `omikuji:ink`)가 같은 디렉터리 `sources/<grade>.svg`(손으로 쓴 SVG, 붓 질감 난수는 `createSeededRandom` 고정 씨앗)를 `@resvg/resvg-js`(ADR-0041 이 이미 들인 개발 의존)로 1200×600 PNG 로 그리고 `sharp`(Apache-2.0, 개발 의존)로 투명 webp 로 인코딩해 쓴다. 결과를 커밋한다. 빌드와 운영은 이 스크립트를 부르지 않는다. 자체 제작이라 표시 의무·외부 의뢰·새 비용이 없다(venture-brief A-omikuji-draw-i4-05). 캔버스 시안의 코드 그림(대운·중흉·대흉)은 구도와 먹 농담의 참고로 `sources/` 에 시드로 옮길 수 있다. `sharp` 를 이 저장소 워크스페이스에 들일 수 없으면(잠금 파일·엔진 제약) TASK-0a 가 PNG 로 쓰고 `inkArtSrc` 의 확장자와 시험을 같은 커밋에서 `.png` 로 바꾸고 N절에 적는다. 그림을 만드는 데 5만 원 이상 지출이나 외주가 필요해지면 만들지 않고 질문으로 올린다(PRD N절).
> - 화면: `<img>` 를 `aspect-ratio: 2 / 1; width: 100%` 틀에 담아 그림이 오기 전에도 같은 자리를 확보하고, 대체 글(`alt` 는 `OMIKUJI_RESULT_COPY_KO.inkAlt[grade]`)은 접근성 이름으로만 둔다. 요청이 실패해도 글이 보이지 않게 `font-size: 0; color: transparent` 를 둔다(점선 칸·스켈레톤 없음). 클라이언트 상태를 두지 않는다.
> - 저장 이미지: `buildShareImageSpec(view)` 의 `inkSrc` 가 이 파일이다(앞 증분 그대로 입력에 1개). `renderShareImage` 가 수묵화를 정사각 가정으로 그리고 있으면 TASK-0a 가 너비 기준 비율 유지(높이 = 너비 / 2)로 바꾼다. 이 변경은 ADR-0035 2.7 의 캔버스 크기(1080×1350)와 칸 배치를 바꾸지 않는다.
> - 시험(필수 게이트, 비인수) `omikuji ink assets exist`: 일곱 파일이 있고, webp(또는 TASK-0a 가 정한 확장자) 머리가 맞고, 가로세로가 2:1 이며 가로 1200 이상이고, 200KB 이하다.

S4a 주: ADR 은 PNG 대안과 그리기 변경을 TASK-0a 에 맡겼다. 둘 다 결과 화면 구현과 한 묶음이라 확장자 결정만 TASK-0a 가 하고(병렬 task 가 같은 확장자를 쓰게), 그리기·파일 만들기는 이 task 가 한다. 워커는 `sharp` 를 새로 설치할 수 없다. 머지본 `share-image.ts` 는 그림을 `ctx.drawImage(art, (width - w) / 2, 580 + (boxH - h) / 2, w, h)` 로 그린다(147줄). 지금 `w`·`h` 계산이 정사각 가정인지 확인하고 `dw / dh = 2` 로 맞춘다. 머지본 `OmikujiResult` 의 그림은 `<img … className="mt-3 h-48 w-full object-contain">` 이다. UX 명세·UXDR-0036 이 정한 그림 모양(먹 한 색·위쪽 절반 옅게·같은 먹의 양·길흉을 색이나 어둡기로 가르지 않음)은 아래 2절 UXDR 요지를 따른다.

## 2. UXDR-0036 결정 요지(수묵화·지난 날짜, 원문 발췌)

> - 지난 날짜 결과(UX-omikuji-draw-i4-02 past): 같은 날이면 앞 증분 그대로 「다시 뽑기(오늘 N번 남음)」(`redraw`), 지난 날짜면 같은 자리·같은 테두리 버튼 모양의 「오늘의 운세 뽑으러 가기」(`redraw_past`)다. 이 문구는 기록에 없는 뽑기의 주 버튼과 같은 말이다(한 행동은 같은 이름). 그날의 남은 횟수는 뽑기 화면이 보이므로 결과 화면이 따로 알릴 필요가 없다. 회차 줄은 「2026년 11월 26일 첫 번째 뽑기」 꼴로 바꾼다(「오늘」 로 읽히면 거짓이 된다). 나머지 판·풀이·저장·링크 상자는 그날 그대로다.
> - 수묵화 일곱 장(UX-omikuji-draw-i4-02 「수묵화 자산」): 가로세로 2:1, 먹 한 색의 농담(text `#2e2530` 계열), 위쪽 절반은 옅게, 바탕 투명, 그림 안에 글자·낙관·서명·테두리 없음. 일곱 장이 같은 먹의 양과 같은 붓 질감이고 길흉을 색이나 어둡기로 가르지 않는다. 장면은 앞 증분 대체 텍스트 표 그대로다(대운 소나무 위 아침 해 … 대흉 먹구름 아래 처마 끝 작은 등불). 그림이 오기 전에는 같은 2:1 빈 자리를 확보하되 글자를 넣지 않는다.

S4a 주: 색 `#2e2530` 은 DESIGN.md 의 text 색이다. 화면 코드(`.tsx`)에 색 리터럴을 쓰면 `ui_lint` `raw_color` 로 막히므로 틀 스타일은 토큰 클래스(`border-[var(--color-line)]` 꼴)만 쓴다. SVG 원본 안 색은 파일 안 값이라 `ui_lint` 대상이 아니다(`.svg` 는 훑지 않는다).

## 3. 이 task 의 TC 원문(테스트 계획 2절)

### TC-omikuji-draw-i4-001 개인 결과 주소는 색인 제외와 링크 따라가기 제외를 함께 달고 기록에 없는 뽑기는 404 본문에도 달며 사이트맵·llms.txt 에 없고 공유 페이지는 색인 제외가 없다
verifies: AC-omikuji-draw-i4-001; oracle: integration

- 전제: 1절 「시험 세계」(sqlite·file)·「결과 화면 렌더」·「기본 export 진입점」. 기록 `rec = seed(TOKEN_A, DAY0, drawIndex 1, 'daeun')`, 공유 ID `ss = await sid(rec)`. 문구 상수 `이 뽑기를 찾을 수 없어요`·`오늘의 운세 뽑으러 가기` 가 `OMIKUJI_RESULT_COPY_KO.notFoundTitle`·`.notFoundLink` 와 같은지 먼저 본다. 지시 값 해석 `tokensOf(content)` 는 `content` 를 `,` 로 나눠 앞뒤 공백을 떼고 소문자로 만든 집합이다.
- 동작: (1) 결과 라우트(`app/[locale]/omikuji/result/[day]/[n]/page.tsx`)의 `generateMetadata()` 를 부른다. (2) 기록에 없는 뽑기 `{ day: '2000-01-01', n: '1' }` 를 `resolveOmikujiResultPage` 로 부르고(토큰 `TOKEN_A`) `not_found` 의 `out.element` 를 `renderToStaticMarkup` 으로 그린다. 같은 인자로 결과 라우트 기본 export 와 같은 디렉터리 `not-found.tsx` 기본 export 도 부른다(쿠키 `TOKEN_A`). (3) 사이트맵 진입점(`apps/web/app/sitemap.ts` 기본 export)의 반환 주소 목록과 llms.txt 라우트(`apps/web/app/llms.txt/route.ts` 의 `GET`)의 본문을 읽는다. (4) 공유 페이지(`app/[locale]/omikuji/s/[shareId]/page.tsx`)의 `generateMetadata({ params: Promise.resolve({ locale: 'ko', shareId: ss }) })` 를 부른다.
- 관측 결과: (1) 반환값의 `robots` 가 객체이고 `index === false` 이며 `follow === false` 다. `OMIKUJI_RESULT_ROBOTS` 도 같은 두 값이다. (2) 기본 export 호출은 Next 의 not-found 오류를 던지고(응답 상태 404, `isNotFoundError` 나 그 `digest` 로 판정) 리디렉트 오류는 던지지 않는다. 그린 마크업에 `meta[name="robots"]` 가 1개 이상이고 그 `content` 의 `tokensOf` 가 `noindex`·`nofollow` 를 모두 담는다. `not-found.tsx` 렌더도 같다. 단 ADR-0044 N절이 「React 판 때문에 헤더로 바꿨다」 고 적었으면 마크업의 `meta` 대신 `next.config.*` 의 `headers()` 에 `source` 가 `/omikuji/result/2000-01-01/1` 에 맞고 `X-Robots-Tag` 값의 `tokensOf` 가 두 값을 모두 담는 항목이 있는지로 본다. 어느 쪽이든 본문이 비어 있지 않다: `02.not_found_title` 이 1개 `h1` 이고 글이 제목 상수, `02.not_found_link` 가 `a` 이고 글이 버튼 상수이며 `pathOf(href)` 가 `DRAW_PATH` 다. 옛 Key `ux.omikuji_draw_i3.02.not_found_title`·`.not_found_link` 는 0개다. (3) 사이트맵 주소와 llms.txt 본문 어디에도 `/omikuji/result` 가 0번 나온다. (4) 반환값의 `robots` 를 `JSON.stringify` 한 글에 `noindex` 와 `"index":false` 가 0번 나온다(`robots` 가 없어도 통과). 가짜 시계·시드는 모든 경우에서 같고 이 TC 가 기록 행 수를 바꾸지 않는다(`listDrawRows()` 가 1행 그대로).

### TC-omikuji-draw-i4-002 지난 날짜의 결과에는 횟수 숫자 줄이 없고 횟수 없는 뽑기 링크가 있으며 같은 날에는 그날 남은 횟수가 보이고 열어도 기록과 남은 횟수가 바뀌지 않는다
verifies: AC-omikuji-draw-i4-002; oracle: integration

- 전제: 1절 「시험 세계」(sqlite·file)·「결과 화면 렌더」·「기본 export 진입점」(뽑기 화면 렌더)·「시각과 날짜」·「횟수 숫자 줄 판정」. 문구 상수 `오늘의 운세 뽑으러 가기` 가 `OMIKUJI_RESULT_COPY_KO.redrawPast` 와 같은지 먼저 본다. 기록 `r1 = seed(TOKEN_A, DAY0, drawIndex 1, 'junghyung')`, 시계 `T0`. 비교용 시조·풀이는 `v = verseFor('junghyung', r1.verseNo)` 다.
- 동작: (1) 시계 `T0` 에서 결과 화면을 `{ day: DAY0, n: '1' }`·`pd(world, TOKEN_A)` 로 렌더하고 글과 `view = await loadResultView(TOKEN_A, DAY0, 1, pd(world, TOKEN_A))` 를 적는다(`first`). (2) 시계 `T_EDGE_SAME` 에서 같은 렌더를 한 번 더 한다. (3) 시계 `T_EDGE_NEXT` 에서 같은 렌더와 `loadResultView` 를 한다. (4) 시계 `T1` 에서 같은 렌더를 하고 새로고침한다. (5) 같은 시계 `T1` 에서 3회차 기록까지 시드한 새 세계(`r1`·`r2`(drawIndex 2)·`r3`(drawIndex 3), 모두 `DAY0`)로 `{ day: DAY0, n: '3' }` 를 렌더한다. (6) (4) 뒤 시계를 `T0` 로 되돌려 「뽑기 화면 렌더(TOKEN_A)」 를 한다. 행 수 `before = listDrawRows().length` 와 `listShareRows()` 길이를 (1) 앞에서 적는다.
- 관측 결과: (1) `02.redraw` 가 1개이고 글이 `다시 뽑기(오늘 2번 남음)`, `02.redraw_past` 가 0개, `view.isPast` 가 `false` 다. (2) (1) 과 같다(같은 KST 날짜의 마지막 순간). (3) `view.isPast` 가 `true` 이고 `02.redraw` 가 0개, `02.redraw_past` 가 1개 `a` 이며 글이 `오늘의 운세 뽑으러 가기`, `pathOf(href)` 가 `DRAW_PATH` 다. 화면 전체 글에 `COUNT_LINE_RE` 일치가 0개이고 `다시 뽑기` 가 0번 나온다. `02.redraw_past` 글에 숫자가 0개다. (4) (3) 과 같고 새로고침한 렌더도 같다. 모든 지난 날짜 렌더에서 `02.grade_name` 글이 `중흉`, `o3.02.sijo_chojang`·`o3.02.sijo_jungjang`·`o3.02.sijo_jongjang` 글이 `v` 의 세 줄, `02.reading` 글이 `v.reading`, `o3.02.todo_line` 글이 `'오늘 해 볼 일: ' + v.todo` 로 (1) 의 값과 같다. `02.result_art` 가 1개이고 그 안에 `02.ink_art` 가 1개다. 옛 Key `ux.omikuji_draw_i3.02.redraw`·`ux.omikuji_draw_i3.02.grade_name` 은 어느 렌더에도 0개다. (5) 남은 횟수가 0 인 지난 날짜에도 `02.redraw_past` 가 1개이고 `02.redraw` 가 0개이며 `COUNT_LINE_RE` 일치가 0개다. (6) `old01.remaining` 글이 `오늘 남은 뽑기 2번` 이다. 모든 렌더가 끝난 뒤 `listDrawRows().length` 가 `before` 이고 `listShareRows()` 의 새 행이 없다(공유 ID 붙이기는 뽑기 행이 아니다: 공유 행이 늘면 `r1` 의 행 하나뿐이다). 렌더 HTML 에 `leaks(r1)` 이 새지 않는다.

### TC-omikuji-draw-i4-003 일곱 단계의 수묵화 파일이 있고 규격에 맞으며 결과 화면의 그림이 그 파일을 가리키고 대체 글이 눈에 보이지 않는다
verifies: AC-omikuji-draw-i4-003; oracle: integration

- 전제: 1절 「시험 세계」(sqlite)·「결과 화면 렌더」·「단계 파일 이름」·「수묵화 대체 글」·「이미지 머리 해석」. `inkArtSrc(g)` 가 `inkPathOf(g)` 와 같은지, `INK_ALT` 일곱이 `OMIKUJI_RESULT_COPY_KO.inkAlt` 일곱과 같은지 먼저 본다(어긋나면 이 TC 가 아니라 머리 단언에서 실패한다).
- 동작: 단계 `g` 마다 새 세계에 `seedOmikujiDraw(world, { token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: g })` 하나를 두고 결과 화면을 렌더한다. 파일은 `PUBLIC_DIR + inkPathOf(g)` 를 읽는다. 단계 일곱을 모두 돈다.
- 관측 결과: 파일마다 정규 파일이고 `imageSize` 가 null 이 아니며 가로가 1200 이상이고 `가로 / 세로` 가 2 이다(정수 나눗셈 오차 없이 `가로 === 세로 × 2`). 크기가 204800 바이트(200KB) 이하다. 투명 바탕이라 webp 는 알파 칸이 있거나(`VP8X` 의 알파 비트, `VP8L` 의 알파 힌트) png 는 색 형식이 알파를 포함한다. `PUBLIC_DIR/omikuji/ink/` 아래 정규 파일이 정확히 일곱(그 밖의 파일 0개)이다. 결과 화면마다 `02.ink_art` 가 1개이고 `img` 이며 `src` 의 경로(`pathOf`)가 `inkPathOf(g)`, `alt` 가 `INK_ALT[g]` 이고 `02.result_art` 안에 있다. 그림 자리를 대체 글로 채운 표시가 0개다: `02.result_art` 의 `norm(textContent)` 에 `INK_ALT[g]` 가 0번 나오고 그림 틀 안에 글 노드가 없으며 점선 자리표시(`border-dashed` 클래스나 `dashed` 가 든 인라인 스타일)가 0개다. `02.ink_art` 의 부모 틀이 `aspect-ratio: 2 / 1`(인라인 스타일이나 `aspect-[2/1]`·`aspect-[2_/_1]` 클래스)과 너비 100%(`width: 100%` 나 `w-full`)를 갖고, `img` 와 그 조상 가운데 `02.result_art` 안쪽 어느 요소도 375 보다 큰 고정 픽셀 `width`·`min-width` 를 갖지 않는다(375px 폭에서 가로 넘침을 막는 틀을 소스에서 본다. 실제 레이아웃 `scrollWidth` 는 S5 화면 확인의 측정 몫, N절). 옛 Key `ux.omikuji_draw_i3.02.ink_art` 는 0개다.

S4a 주: 이 TC 는 틀이 `02.ink_art` 의 **부모**에 `aspect-ratio 2/1` 과 `w-full` 을 갖게 요구한다. 지금 머지본은 `img` 자체에 `h-48 w-full` 을 둔다. 그림 틀 요소(`div`)를 `figure` 안, `img` 바깥에 둔다. 틀에 `font-size: 0; color: transparent`(Tailwind `text-[0px] text-transparent` 꼴)를 두면 대체 글이 눈에 보이지 않는다.

### TC-omikuji-draw-i4-004 이미지 저장의 입력에 그 단계 수묵화 파일이 1개 들어 있고 저장을 마치면 omikuji_share 가 image 로 1건 나가며 실패하면 나가지 않는다
verifies: AC-omikuji-draw-i4-003; oracle: widget; observes: EVT-omikuji-draw-i4-03

- 전제: 1절 「시험 세계」(memory)·「결과 화면 렌더」·「캔버스·내려받기 대역」·「GA4 대역」·「개인정보 대조」·「단계 파일 이름」. `ANALYTICS_EVENT_PARAMS.omikuji_share` 가 `['grade', 'method']` 인지, `ANALYTICS_EVENT_PARAM_VALUES.omikuji_share.method` 가 `{'image','link','native'}` 인지 먼저 본다. 이 TC 의 캔버스 대역은 `drawImage(img, ...args)` 의 `img.src` 와 `args` 를 모은다.
- 동작: 단계 `g` 일곱 모두에 대해(새 세계·granted 문맥·클립보드 허용·시스템 공유 없음) `rec = seed(TOKEN_A, DAY0, drawIndex 1, g)` 로 결과 화면을 렌더한다. (1) `view = await loadResultView(TOKEN_A, DAY0, 1, pd(world, TOKEN_A))` 로 `spec = buildShareImageSpec(view)` 를 만든다. (2) `02.save_image` 를 눌러 저장을 마친다. (3) `g` 가 `junghyung` 일 때만 캔버스 `toBlob` 이 `null` 을 내는 새 렌더에서 저장을 누른다. (4) 거부 문맥(`renderWithConsent` 의 `initialConsent: 'denied'`)에서 (2) 를 되풀이한다(`junghyung` 만).
- 관측 결과: (1) `pathOf(spec.inkSrc)` 가 `inkPathOf(g)` 이고 `JSON.stringify(spec)` 에 `leaks(rec)` 과 `DAY0` 이 새지 않는다. (2) 모은 `drawImage` 기록 가운데 `img.src` 의 경로가 `inkPathOf(g)` 인 것이 정확히 1개이고 그 호출 인자가 다섯 개 이상이면 `dw / dh` 가 2(오차 0.01 이내)다. 저장이 끝난 뒤 `omikuji_share` 가 정확히 1건이고 사용자 정의 매개변수가 `{ grade: g, method: 'image' }` 하나다(저장 마침 전에는 0건). 옛 Key `ux.omikuji_draw_i3.02.save_image` 는 0개다. (3) 저장이 실패해 `omikuji_share` 가 0건이고 `02.save_status` 에 실패 안내 상수(`이미지를 만들지 못했어요. 한 번 더 눌러 주세요.`)가 보이며 `drawImage` 기록에 수묵화가 1개 있어도 내려받기(`URL.createObjectURL`)는 0번이다. (4) GA4 요청 합이 0 이다.

S4a 주: `02.save_status` 는 앞 증분 Key(`uxKeyI3('02','save_status')`)다. 이 task 는 그 Key 를 옮기지 않는다.

### TC-omikuji-draw-i4-012 실기기에서 iPhone Safari 와 카카오톡 앱 내 브라우저의 이미지 저장 길이 막히지 않고 동작한다
verifies: AC-omikuji-draw-i4-007; oracle: device_manual; web-path: /omikuji

- 전제: TC-011 과 같은 배포와 iPhone. 카카오톡이 깔려 있고 나에게 보내기나 시험용 대화방을 쓴다. 서명에 저장한 이미지(iPhone Safari 에서 하나)와 카카오톡 앱 내 브라우저의 저장 직후 화면 캡처를 붙인다. 이 서명이 ADR-0044 2.7 배포 전 ① 과 앞 증분 ADR-0042 2.10 배포 전 3 의 저장 실기기 기록을 겸한다.
- 동작: (1) iPhone Safari 에서 한 번 뽑아 결과 화면이 뜬 직후 첫 누름으로 「이미지로 저장」 을 누른다(버튼이 처음 보일 때 이미지를 미리 그리는 길이 첫 누름 제한에 막히지 않는지 본다). 공유 시트가 뜨면 「이미지 저장」 을 고른다. 사진 앱에서 저장한 이미지를 연다. (2) 대화방에 보낸 뽑기 화면 주소(`/omikuji`)를 카카오톡 안에서 눌러 앱 내 브라우저로 열고 한 번 뽑아 결과 화면의 「이미지로 저장」 을 누른다. 공유 시트가 파일을 받지 못해 내려받기로 돌아가는 기기라면 그 모양을 적는다.
- 관측 결과: (1) 첫 누름에서 저장이 막히지 않고 이미지 파일이 저장되거나 공유 시트가 열린다. 이미지에 단계 이름·시조 세 줄·그 단계의 수묵화(그림이 보이고 깨진 그림·대체 글이 없다)·풀이 첫 문장·「오늘 해 볼 일」 한 줄·「교차운세 crossfate.app」 이 보이고 잘리거나 겹친 글이 없으며 생년월일·소원·긴 영숫자 문자열이 없다. (2) 이미지 파일이 저장되거나, 공유 시트가 파일을 받지 못해 내려받기로 돌아가며 이때 「이미지를 저장했어요」 저장 안내가 보인다. 어느 쪽이든 오류 문구가 없고 결과 화면이 그대로다. 기기 이름·브라우저 이름·pass 나 fail 이 서명에 있고 첫 누름 제한에 막히지 않았다는 것을 서명자가 적는다.
