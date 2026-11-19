# TASK-2 설계 사본

TASK-2(결과 화면 본문·라우트·404·뽑기 화면 Key·재시도 뒤 `omikuji_draw`) 워커와 그 TC 를 쓰는 TASK-0d 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 6절 시그니처는 `context/TASK-0a.md` 3절, 이벤트 규칙(2.6)은 `context/TASK-1.md` 1절, 테스트 계획 공통 규칙은 `context/TASK-0d.md` 1절, 화면 요지와 문구 표는 `brief.md` 4.1·4.2 다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0042-result-share-launch.md | a00e34861a8aef4a8dac528b0e6609f9b49654d8 |
| epics/omikuji-draw-i3/test-plan.md | fd2d9269768faf3fe9708cea5b5729356633d7d7 |
| epics/omikuji-draw-i3/ux/keys.md | bb2439c87f9462772cb356759f6834dfa27790c0 |

## 1. ADR-0042 2.3·2.4(원문)

### 2.3 새로고침 고정·기다림·실패(REQ-001, AC-001)

> - 발급 API·저장소·`drawPageReducer` 는 ADR-0035 2.3·2.4·2.6 그대로다. 같은 요청 키 두 번은 둘째 응답의 `replay` 가 참이고 두 응답의 `kstDay`·`drawIndex`·`resultPath` 가 같으며 `listDrawRows()` 가 1행이다. 발급 응답은 단계·문구 번호를 싣지 않는다(기다리는 동안 단계 이름이 나올 길이 없게, ADR-0035 2.4). 그래서 AC-001 의 「두 응답의 단계·문구 번호가 같다」 는 같은 `resultPath` 가 가리키는 같은 행의 `grade`·`verseNo` 로 관측한다.
> - 결과 화면은 서버 렌더마다 `findDraw` 로 같은 행을 읽어 그린다. 새로고침해도 단계·수묵화·시조·풀이·남은 횟수가 같고 행이 늘지 않는다.
> - 뽑기 화면의 기다림·실패·다시 시도는 `ux.omikuji_draw_i3.01.waiting_message`·`fail_message`·`retry_button` Key 로 단다(keys.md). `fetch` 가 reject 되면 `offline`(연결 끊김 문구), 그 밖의 2xx 밖이면 `error`(서버 오류 문구)이고 남은 횟수 표시는 그대로다. 「다시 시도」 는 같은 요청 키로 한 번 보낸다(자동 재전송 없음).
> - 새 발급 표시 바꿈: ADR-0035 6절은 `replay` 응답이면 `rememberFreshDraw` 를 부르지 않았다. 그러면 첫 요청이 서버에 닿아 발급됐는데 응답만 끊긴 뒤 「다시 시도」 로 받은 결과가 처음 그려져도 `omikuji_draw` 가 0건이 된다(AC-004 의 「뽑아 결과 화면이 그려지면 1건」 과 어긋난다). 요청 키는 그 탭의 패널 메모리에만 있고 패널은 한 요청 키로 `issued` 를 한 번만 받으므로(성공하면 결과로 넘어간다) 이 증분은 패널이 받은 `issued` 응답이면 `replay` 와 상관없이 `rememberFreshDraw` 를 부른다. 새로고침·「오늘 마지막 결과 다시 보기」 는 패널 응답을 거치지 않아 그대로 0건이다.

S4a 주: 머지본 `OmikujiDrawPanel.tsx` 에 `if (!replay) rememberFreshDraw({ kstDay, drawIndex, input, visit });` 줄이 있다. 이 줄의 조건만 없앤다. 기다림·실패·다시 시도 요소는 지금 `ux.omikuji_draw.01.` 머리로 Key 를 단다. 그 셋만 `uxKeyI3('01', …)` 로 옮긴다.

### 2.4 결과 화면과 찾을 수 없는 뽑기(REQ-002, AC-002)

> - 주소는 ADR-0035 2.1 그대로 `/omikuji/result/<YYYY-MM-DD>/<1|2|3>`(`omikujiResultPath`), `generateMetadata` 는 `robots: { index: false }`, 등록표·사이트맵 밖이다.
> - 판정: `resolveOmikujiResultPage` 가 `parseResultParams` 로 날짜·회차 꼴을 보고 쿠키 `omikuji_token` 을 `readDrawToken` 으로 읽어 `loadResultView` 를 부른다. 꼴이 틀리거나 토큰이 없거나 그 토큰·날짜·회차의 행이 없으면 `not_found` 다. 그 뽑기를 받은 브라우저가 아닌 곳(토큰이 다름)과 130일 보관 뒤 지운 뽑기가 모두 여기 든다. 기본 export 는 `not_found` 면 `notFound()` 를 불러 응답 404 이고 같은 디렉터리의 `not-found.tsx` 가 `OmikujiResultNotFound` 를 그린다(공유 페이지 ADR-0041 2.3 과 같은 꼴). ADR-0035 의 `redirect(omikujiPath())` 는 없앤다. 찾을 수 없음 화면은 쿠키를 쓰지 않고 이벤트를 보내지 않으며 남은 횟수를 읽지 않는다. `locale !== 'ko'` 면 `resolveOmikujiResultPage` 를 부르지 않고 `notFound()`(사이트 공통 404)다.
> - 찾을 수 없음 화면: `not_found_title`(h1 「이 뽑기를 찾을 수 없어요」), `not_found_message`(p), `not_found_link`(a, 주 버튼, `href` 는 `omikujiPath()`). 단계 이름·화선지 판·풀이·저장·링크 상자·본편 길이 0개다. 문구는 공유 페이지 찾을 수 없음과 같고 Key 는 `ux.omikuji_draw_i3.02.*` 다.
> - 결과 화면 차례와 Key 는 UX-omikuji-draw-i3-02 1·4절이다: 회차 줄 → `grade_name`(h1) → `result_art`(figure) 안 `sijo_chojang`·`sijo_jungjang`·`sijo_jongjang`(p)·낙관(`aria-hidden`)·`ink_art`(img, `alt` 는 `OMIKUJI_RESULT_COPY_KO.inkAlt[grade]`) → `reading` → `todo_line` → `save_image`·저장 안내·`save_status` → `share_box`(`share_url`·`native_share`·`copy_link`, 거부 뒤 `copy_manual_note`·`copy_manual_field`) → `redraw`(남은 횟수 0 이면 없음) → 본편 안내와 `saju_cta`. Key 는 `uxKeyI3('02', …)` 로 단다. 일곱 단계가 같은 꼴이고 흉에도 불태우기·가격·결제 링크가 없다(그릴 코드가 없다, 2.2). 본편 길은 ADR-0010 `birthInputPath('ko')` 이고 결제 화면이 아니다.
> - 흉 문구: 문구 풀 검증은 ADR-0035 2.5·ADR-0041 2.1 그대로이고 `HYUNG_FORBIDDEN_TERMS` 는 UX-omikuji-draw-i3-02 1절 「흉 문구 기준」 목록(불안 표현 열둘, 결제로 모는 표현 일곱과 「원」 앞 숫자)이다. 앞 증분 목록과 글자가 같으면 바꾸지 않는다. 흉 글 여섯 편의 「내일이면 걷혀요」 끝맺음은 그대로 둔다(PRD N절, A-omikuji-draw-i3-12). 그래서 미리보기 그림을 다시 그릴 일이 없다(2.2 의 `burned.png` 지우기는 manifest 항목 하나를 빼는 것이라 다른 그림을 바꾸지 않는다).
> - 붓글씨: 시조 세 줄과 낙관은 머지된 `apps/web/components/omikuji/brush-font.ts`(`next/font/local`, `@fontsource/nanum-brush-script` OFL)를 쓴다(앞 증분 발견). ADR-0035 2.7 의 `next/font/google` 문장은 이 모듈로 바뀐다.

S4a 주: 머지본 결과 라우트는 `redirect` 가 아니라 `notFound()` 를 내는 스텁이다(`renderOmikujiResultPage` 는 빈 요소). `not-found.tsx` 는 TASK-0a 가 null 스텁으로 둔다. 저장·공유 자리(`save_image`~`copy_manual_field`)는 TASK-3 이 채운다. TASK-2 는 `OmikujiShareImageProvider` 안에 `OmikujiSaveButton`·`OmikujiShareBox`(TASK-0a 스텁)를 그 차례 자리에 놓고 `shareUrl` 로 `omikujiShareUrl(siteOrigin, view.shareId)` 를 넘긴다. `loadResultView` 는 TASK-0a 가 채웠고 TASK-2 는 `result-view.ts` 를 고치지 않는다. 회차 줄 글은 `OMIKUJI_RESULT_COPY_KO.ordinal(n)`, 다시 뽑기 글은 `.redraw(n)`, 「오늘 해 볼 일」 줄은 `.todoPrefix + verse.todo` 다.

## 2. keys.md 가운데 이 task 의 Key(원문 발췌)

> | uxkey:ux.omikuji_draw_i3.01.waiting_message | UX-omikuji-draw-i3-01 | 뽑기 요청이 나가고 응답을 기다리는 동안의 문구(`role="status"`). 이때 단계 이름은 화면에 없다 |
> | uxkey:ux.omikuji_draw_i3.01.fail_message | UX-omikuji-draw-i3-01 | 뽑기 요청 실패 안내(`role="alert"`). 서버 오류와 연결 끊김이 같은 Key 에 다른 문구다. 남은 횟수는 그대로라고 말한다 |
> | uxkey:ux.omikuji_draw_i3.01.retry_button | UX-omikuji-draw-i3-01 | 「다시 시도」 버튼. 처음 요청과 같은 요청 키로 요청 1건 |
> | uxkey:ux.omikuji_draw_i3.02.grade_name | UX-omikuji-draw-i3-02 | 단계 이름(h1). 일곱 값 가운데 하나. 찾을 수 없는 뽑기에는 없다 |
> | uxkey:ux.omikuji_draw_i3.02.result_art | UX-omikuji-draw-i3-02 | 화선지 판(figure). 시조 세 줄·낙관·수묵화를 담고 저장 이미지의 원본 영역이다 |
> | uxkey:ux.omikuji_draw_i3.02.ink_art | UX-omikuji-draw-i3-02 | 단계의 수묵화(`img`, 대체 텍스트 있음) |
> | uxkey:ux.omikuji_draw_i3.02.sijo_chojang | UX-omikuji-draw-i3-02 | 시조 초장 한 줄 |
> | uxkey:ux.omikuji_draw_i3.02.sijo_jungjang | UX-omikuji-draw-i3-02 | 시조 중장 한 줄 |
> | uxkey:ux.omikuji_draw_i3.02.sijo_jongjang | UX-omikuji-draw-i3-02 | 시조 종장 한 줄 |
> | uxkey:ux.omikuji_draw_i3.02.reading | UX-omikuji-draw-i3-02 | 풀이 문단 |
> | uxkey:ux.omikuji_draw_i3.02.todo_line | UX-omikuji-draw-i3-02 | 「오늘 해 볼 일: …」 한 줄. 일곱 단계 모두 있다 |
> | uxkey:ux.omikuji_draw_i3.02.redraw | UX-omikuji-draw-i3-02 | 「다시 뽑기(오늘 N번 남음)」 링크. 남은 횟수가 0이면 없다 |
> | uxkey:ux.omikuji_draw_i3.02.saju_cta | UX-omikuji-draw-i3-02 | 본편 길 「생년월일로 교차운세 보기」. 기존 생년월일 입력 화면으로 간다 |
> | uxkey:ux.omikuji_draw_i3.02.not_found_title | UX-omikuji-draw-i3-02 | 기록에 없는 뽑기의 제목(h1) |
> | uxkey:ux.omikuji_draw_i3.02.not_found_message | UX-omikuji-draw-i3-02 | 기록에 없는 뽑기의 안내 문장 |
> | uxkey:ux.omikuji_draw_i3.02.not_found_link | UX-omikuji-draw-i3-02 | 기록에 없는 뽑기 화면의 뽑기 화면 링크(주 버튼) |

> - 결과 화면 회차 줄(「오늘 첫 번째 뽑기」)에는 Key 를 두지 않았다. 시험은 이벤트 `draw_index` 와 화면 문장으로 본다.

## 3. TC 원문

> ### TC-omikuji-draw-i3-001 같은 요청 키 재시도와 결과 화면 새로고침은 결과·기록·남은 횟수를 바꾸지 않는다
> verifies: AC-omikuji-draw-i3-001; oracle: integration
>
> - 전제: 1절 「시험 세계」(sqlite·file)·「발급 요청」·「결과 화면 렌더」. 고를 시드 `S`: 1 부터 차례로 늘려 `drawOutcome(r)` 를 같은 `r = createSeededRandom(S)` 로 두 번 불렀을 때 두 결과(`grade`·`verseNo`)가 다른 첫 `S` 를 찾는다(1000 안에 없으면 실패). 그래야 둘째 요청이 새로 뽑았다면 결과가 달라진다.
> - 동작: `random = createSeededRandom(S)`. (1) 쿠키 `omikuji_token=` + `TOKEN_A` 로 `rk(1)` 을 보낸다. (2) 같은 쿠키·같은 `rk(1)` 을 한 번 더 보낸다(같은 `random` 을 이어 쓴다). (3) 결과 화면을 `day: DAY0, n: '1'`, `pd(world, TOKEN_A)` 로 렌더하고 새로고침한다. (4) 「뽑기 화면 렌더(TOKEN_A)」 를 (3) 앞뒤로 한 번씩 한다.
> - 관측 결과: (1) 200·`kstDay: DAY0`·`drawIndex: 1`·`replay: false`, `pathOf(resultPath)` 가 `resultPathOf(DAY0, 1)`. (2) 200 이고 `kstDay`·`drawIndex`·`resultPath` 가 (1) 과 같으며 `replay: true` 다. 두 응답 본문에 `grade`·`verseNo` 키가 없다. `world.store.listDrawRows()` 가 1행이고 그 행의 `grade`·`verseNo` 가 (1) 직후에 읽은 값과 같다(두 응답의 단계·문구 번호가 같다는 것을 같은 행으로 본다, ADR-0042 2.3). (3) 두 렌더 모두 `out.kind` 가 `found` 이고 `02.grade_name`·`02.sijo_chojang`·`02.sijo_jungjang`·`02.sijo_jongjang`·`02.reading` 글과 `02.ink_art` 의 `src`·`alt` 가 서로 같으며, `02.grade_name` 글이 `GRADE_NAMES[행의 grade]`, 세 시조 줄과 풀이가 `verseFor(행의 grade, 행의 verseNo)` 의 값이다. 두 렌더 모두 `02.redraw` 글이 `다시 뽑기(오늘 2번 남음)` 이다. 렌더 뒤에도 행이 1개다. (4) 두 번 모두 `old01.remaining` 글이 `오늘 남은 뽑기 2번` 이다. 두 렌더 HTML 에 `leaks(행)` 이 새지 않는다.

> ### TC-omikuji-draw-i3-002 기다리는 동안 단계 이름이 없고 연결이 끊기거나 서버가 실패하면 횟수가 그대로이며 「다시 시도」 는 같은 요청 키로 1건 보낸다
> verifies: AC-omikuji-draw-i3-001; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「가짜 서버」·「이동」·「누르고 있기」. 문구 상수 `뽑기를 받는 중이에요`·`인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요.`·`뽑기를 받지 못했어요. 남은 횟수는 그대로예요.`·`다시 시도`(UX-omikuji-draw-i3-01 3절)가 `OMIKUJI_DRAW_COPY_KO.waiting`·`.failOffline`·`.failServer`·`.retry` 와 같은지 먼저 본다.
> - 동작: 경우마다 새 세계·새 단지에서 `remaining={3}` 패널(`OmikujiDrawPanel`)을 렌더하고 누르고 있기로 게이지를 채운다. (가) 가짜 서버 `hold` 모드. 응답을 풀기 전에 화면을 적은 뒤 응답을 푼다. (나) `offline` 모드. 실패 화면을 적고 서버를 정상 모드로 돌린 뒤 `01.retry_button` 을 한 번 누른다. (다) 정상 모드에 `world.store.failNext('issueDraw')` 를 건다. 실패 화면을 적고 `01.retry_button` 을 한 번 누른다.
> - 관측 결과: (가) 응답 전 `01.waiting_message` 가 1개이고 글이 기다림 상수이며 `role` 이 `status` 다. 그때 `norm(container.textContent)` 에 `GRADE_NAMES` 일곱 이름이 0번 나오고 `02.grade_name` 이 0개다. 발급 요청은 1건이다. (나) `01.fail_message` 가 1개이고 글이 연결 끊김 상수, `role` 이 `alert` 이며 `01.retry_button` 이 1개, `old01.remaining` 글이 `오늘 남은 뽑기 3번` 이고 행이 0개다. (다) `01.fail_message` 글이 서버 오류 상수이고 `old01.remaining` 글이 `오늘 남은 뽑기 3번` 이며 행이 0개다. (나)·(다) 모두 다시 시도 전까지 나간 발급 요청이 1건이고(자동 재전송 없음) 다시 시도 뒤 정확히 1건 더 나가며 그 본문 `requestKey` 가 실패한 요청의 `requestKey` 와 같다. 그 요청이 발급되어 행이 1개가 되고 `replaceSpy` 가 1번 불린다. 세 경우 모두 옛 i2 Key 와 첫 증분 Key `ux.omikuji_draw.01.waiting_message`·`.fail_message`·`.retry_button` 이 0개다.

> ### TC-omikuji-draw-i3-003 일곱 단계 결과 화면에 수묵화·시조 세 줄·풀이·오늘 해 볼 일·본편 길이 있고 광고 모드와 상관없이 흉 결과에는 불태우기·가격·결제 길·광고 요청·불안 표현이 없다
> verifies: AC-omikuji-draw-i3-002; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「결과 화면 렌더」·「광고 모드」·「단계」·「흉 문구 기준」·「광고 스크립트 표지」·「이동」. `INK_ALT` 일곱과 `생년월일로 교차운세 보기` 가 `OMIKUJI_RESULT_COPY_KO.inkAlt`·`.sajuCta` 와 같은지, 거짓 통과를 막으려고 `PRICE_RE.test('대흉 1,000원')` 이 참이고 `AD_HOST_RE.test('https://securepubads.g.doubleclick.net/tag/js/gpt.js')` 가 참인지 먼저 본다. `stubMonetizationMode('ad')` 뒤 `process.env.MONETIZATION_MODE` 가 `'ad'` 인지 본다.
> - 동작: 단계 `g` 마다, 흉 셋은 그 단계의 `retired` 가 아닌 모든 글 `v` 마다(그 밖은 첫 글 하나) 새 세계에 `seedOmikujiDraw(world, { token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: g, verseNo: v.no })` 하나를 두고 광고 모드 `'pay'` 로 결과 화면을 렌더한다. 흉 셋은 같은 글로 광고 모드 `'ad'` 와 `'unset'` 에서도 렌더한다. 렌더마다 「광고 요청 감시」 를 켜고 마이크로태스크와 타이머(`vi.runAllTimers`)를 비운 뒤 적는다. 대운 화면에서 `02.saju_cta` 를 `fireEvent.click` 으로 누른다(단순 클릭).
> - 관측 결과: 렌더마다 `02.grade_name` 이 1개이고 `h1` 이며 글이 `GRADE_NAMES[g]` 다. `02.result_art` 가 1개이고 그 안에 `02.ink_art` 가 1개, `img` 이며 `alt` 가 `INK_ALT[g]` 다. `02.result_art` 안에 `02.sijo_chojang`·`02.sijo_jungjang`·`02.sijo_jongjang` 이 각 1개이고 문서 순서가 이 차례이며 글이 각각 `v.chojang`·`v.jungjang`·`v.jongjang` 으로 비지 않았다. `02.reading` 글이 `v.reading`, `02.todo_line` 이 정확히 1개이고 글이 `'오늘 해 볼 일: ' + v.todo` 다. `02.saju_cta` 가 1개이고 글이 본편 길 상수다. 흉 렌더마다(세 모드 모두) 화면 전체 글에 `불태우기` 가 0번, `PRICE_RE` 일치가 0개, `ANXIETY_TERMS`·`PUSH_TERMS` 낱말이 0개이고, 모든 `a[href]` 의 `pathOf` 가 `DRAW_PATH`·`BIRTH_KO`·`resultPathOf(DAY0, 1)` 가운데 하나이며 결제 화면 Key `ux.open_to_unlock.04.pay_button` 과 옛 i2 Key(`burn_*`·`burned_*` 포함)가 0개다. 흉 렌더마다(세 모드 모두) 「광고 요청 감시」 에서 `AD_HOST_RE` 에 맞는 `script[src]` 가 0개, 그 주소로 간 `fetch` 가 0건이고 `window.googletag` 가 없다. 대운 화면 누름 뒤 이동한 경로가 1개이고 그 `pathOf` 가 `BIRTH_KO` 다.

S4a 주: 이 TC 는 저장 버튼·링크 상자가 스텁(null)이어도 선다. 화면 전체 글의 「결제」·「구매」 금지 낱말은 저장 안내·본편 안내 문구에도 걸리므로 `OMIKUJI_RESULT_COPY_KO` 의 기존 글을 그대로 쓰고 새 글을 지어 넣지 않는다. `a[href]` 는 뽑기 화면·생년월일 입력·그 결과 주소 셋뿐이어야 한다.

> ### TC-omikuji-draw-i3-005 기록에 없는 뽑기의 결과 주소는 404 찾을 수 없음 화면을 보이고 단계 이름이 없으며 뽑기 화면으로 이어진다
> verifies: AC-omikuji-draw-i3-002; oracle: integration
>
> - 전제: 1절 「시험 세계」(sqlite·file)·「결과 화면 렌더」·「기본 export 진입점」·「단계」. 문구 상수 `이 뽑기를 찾을 수 없어요`·`주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.`·`오늘의 운세 뽑으러 가기`(UX-omikuji-draw-i3-02 3절)가 `OMIKUJI_RESULT_COPY_KO.notFoundTitle`·`.notFoundMessage`·`.notFoundLink` 와 같은지 먼저 본다. 시드 기록의 발급 시각은 시드할 때의 세계 시계다(`seedOmikujiDraw`, ADR-0035). 테스트 안 독립 상수 `T_OLD = '2026-07-20T03:00:00.000Z'`(KST 2026-07-20 12:00, `T0` 보다 134일 앞), `DAY_OLD = '2026-07-20'`, 지울 시각 `CUTOFF = new Date('2026-07-20T04:00:00.000Z')`(`T_OLD` 에서 1시간 뒤, `T0` 보다 앞). 시드 차례: (ㄱ) `world.clock.set(new Date(T_OLD))` 뒤 지울 기록 `rp = seed(TOKEN_A, DAY_OLD, drawIndex 1, 'jungun')`. (ㄴ) `world.clock.set(new Date(T0))` 로 되돌린 뒤 남길 기록 `ra = seed(TOKEN_A, DAY0, drawIndex 1, 'daeun')`. 그래서 `rp` 만 `CUTOFF` 앞에 발급됐고 `ra` 는 `CUTOFF` 뒤에 발급됐다. 이 TC 의 나머지 동작은 시계 `T0` 에서 한다.
> - 동작: 행 수 `before` 를 적는다. 아래 여섯 경우마다 `resolveOmikujiResultPage` 를 부르고 `not_found` 면 `out.element` 를 렌더한다. (가) 토큰 없음(`pd(world, null)`)으로 `DAY0`·`1`. (나) 다른 브라우저(`pd(world, TOKEN_B)`)로 `DAY0`·`1`. (다) `TOKEN_A` 로 기록 없는 회차 `DAY0`·`3`. (라) `world.store.purgeIssuedBefore(CUTOFF)` 로 `rp` 만 지운 뒤 `TOKEN_A` 로 `DAY_OLD`·`1`(보관 기간 뒤 지운 뽑기). (마) 꼴이 틀린 인자 `{ day: '2026-13-40', n: '1' }`·`{ day: DAY0, n: '4' }`. (바) 결과 라우트 기본 export 를 쿠키 `omikuji_token=` + `TOKEN_B` 로 `{ locale: 'ko', day: DAY0, n: '1' }` 에, 쿠키 `TOKEN_A` 로 `{ locale: 'en', day: DAY0, n: '1' }` 에 부른다. 같은 디렉터리 `not-found.tsx` 기본 export 를 렌더한다. 끝으로 대조를 위해 `TOKEN_A` 로 `DAY0`·`1` 을 부른다.
> - 관측 결과: (가)~(마) 모두 `out.kind` 가 `not_found` 다. 그 렌더에서 `02.not_found_title` 이 1개 `h1` 이고 글이 제목 상수, `02.not_found_message` 글이 안내 상수, `02.not_found_link` 가 `a` 이고 글이 버튼 상수이며 `pathOf(href)` 가 `DRAW_PATH` 다. 화면 글에 `GRADE_NAMES` 일곱 이름이 0번 나오고 `02.grade_name`·`02.result_art`·`02.reading`·`02.save_image`·`02.share_box`·`02.redraw`·`02.saju_cta` 가 0개다. (나) 렌더 HTML 에 `ra` 의 시조 세 줄이 0번 나온다. (바) 두 호출 모두 Next 의 not-found 오류가 던져진다(`isNotFoundError` 나 그 `digest` 로 판정, Next 가 응답 상태 404 로 바꾸는 오류다). 리디렉트 오류(`isRedirectError`)는 던져지지 않는다. `not-found.tsx` 렌더가 (가) 렌더와 같은 세 Key·글을 낸다. (라) 직후 `listDrawRows()` 에 `rp.drawId` 행이 0개이고 `ra.drawId` 행이 1개다. 모든 경우가 끝난 뒤 행 수가 `before - 1`(지운 `rp`)이고 `listShareRows()` 에 새 행이 없다. 대조 호출은 `found` 이고 `02.grade_name` 글이 `대운` 이다(`CUTOFF` 뒤에 발급된 `ra` 는 지워지지 않는다).

S4a 주: 「`listShareRows()` 에 새 행이 없다」 는 `not_found` 경우에 `ensureShareId` 를 부르지 않는다는 뜻이다. 마지막 대조 호출(`found`)은 공유 행을 하나 만든다. 그 행을 세는 차례는 TC 원문대로 대조 호출 앞이다.

> ### TC-omikuji-draw-i3-009 흔들기·대체 조작·재시도로 받은 결과가 처음 그려질 때만 omikuji_draw 가 정한 매개변수로 1건 나가고 새로고침과 동의 전에는 0건이다
> verifies: AC-omikuji-draw-i3-004; oracle: widget; observes: EVT-omikuji-draw-i3-01
>
> - 전제: 1절 「GA4 대역」·「시험 세계」(memory)·「가짜 서버」(`createSeededRandom(5)`)·「이동」·「누르고 있기」(흔들기는 `available-android`)·「결과 화면 렌더」. `ANALYTICS_EVENT_PARAMS.omikuji_draw` 가 `['grade', 'draw_index', 'input', 'visit']` 인지 먼저 본다.
> - 동작: (가) granted 문맥. 패널(`remaining={3}`)을 렌더하고 `old01.shake_start` 를 눌러 흔들기로 게이지를 채운다. `replaceSpy` 가 불리면 패널을 지우고 그 경로의 날짜·회차와 단지 토큰으로 결과 화면을 렌더한다(G1 = 저장소 행의 단계). 결과 화면을 새로고침한다. (나) 같은 문맥에서 패널(`remaining={2}`)을 다시 렌더하고 누르고 있기로 채운 뒤 같은 방식으로 결과를 렌더한다(G2). (다) 같은 문맥에서 패널(`remaining={1}`)을 가짜 서버 `drop` 모드로 렌더하고 누르고 있기로 채운다. 실패 안내가 보이면 서버를 정상 모드로 돌리고 `01.retry_button` 을 누른다. 결과를 렌더한다(G3). (라) 거부 문맥(`renderWithConsent` 의 `initialConsent: 'denied'`)에서 새 세계로 (가) 를 되풀이한다.
> - 관측 결과: (가) 패널 단계에서는 `omikuji_draw` 가 0건이다. 결과 첫 렌더 뒤 정확히 1건이고 사용자 정의 매개변수가 `{ grade: G1, draw_index: '1', input: 'shake', visit: 'first' }` 넷뿐이다. 새로고침 렌더 뒤 더 늘지 않는다(누적 1건). (나) 1건 더 늘고 `{ grade: G2, draw_index: '2', input: 'alt', visit: 'repeat' }` 다. (다) 다시 시도의 응답이 `replay: true` 였고(가짜 서버 `requests` 의 두 요청 `requestKey` 가 같고 행이 그 회차에 1개) 결과 렌더 뒤 1건 더 늘며 `{ grade: G3, draw_index: '3', input: 'alt', visit: 'repeat' }` 다(ADR-0042 2.3). 모든 `omikuji_draw` 매개변수 값이 단지 토큰·행의 `drawId`·그 뽑기의 공유 ID·그 글의 시조 세 줄·`reading`·`String(AMP)` 가운데 어느 것과도 같지 않고 담지도 않는다. (라) GA4 요청 합이 0 이고 `window.dataLayer` 에 `omikuji_draw` 항목이 0건이다.
