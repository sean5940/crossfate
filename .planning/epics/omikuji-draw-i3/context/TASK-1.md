# TASK-1 설계 사본

TASK-1(불태우기 걷기·광고 경계·이벤트 값 표·소리와 진동) 워커와 그 TC 를 쓰는 TASK-0d 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. ADR 2.2(걷을 목록)와 6절 시그니처는 `context/TASK-0a.md` 2·3절, 테스트 계획 공통 규칙은 `context/TASK-0d.md` 1절이다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0042-result-share-launch.md | a00e34861a8aef4a8dac528b0e6609f9b49654d8 |
| epics/omikuji-draw-i3/test-plan.md | fd2d9269768faf3fe9708cea5b5729356633d7d7 |
| decisions/uxdr/0034-result-without-burn.md | 68c272fe3adb96130745de7ca7381c83bd26b044 |

## 1. ADR-0042 2.6·2.7(원문)

### 2.6 이벤트(REQ-004, AC-004, analytics-spec)

> - 여섯 이벤트와 매개변수는 ADR-0035 2.8·ADR-0041 2.9 그대로다: `omikuji_draw → { grade; draw_index; input; visit }`, `omikuji_share_view → { grade }`, `omikuji_share → { grade; method }`, `omikuji_shared_view → { grade }`, `omikuji_saju_cta_view → { grade }`, `omikuji_saju_cta_click → { grade }`. 값은 모두 정해진 셋 안의 글이고 셋 밖이면 `sanitizeEventParams` 가 보내지 않는다. 그래서 토큰·뽑기 ID·공유 ID·시조·풀이·센서 값이 실릴 자리가 없다. `visit` 은 hypothesis 머리말의 셋에 앞 증분이 더한 칸이고 S7 판정이 쓴다(ADR-0035 2.8, criteria.json).
> - 보내는 때: `omikuji_draw` 는 결과 화면 `OmikujiDrawTracker` 가 `takeFreshDraw` 로 꺼낸 새 발급 표시가 있을 때 한 번(2.3 바꿈 포함, 새로고침 0건). `omikuji_share_view` 는 저장 버튼을, `omikuji_saju_cta_view` 는 본편 길을 `TrackOnFirstView`(문턱 0.5)로 감싸 페이지 보기마다 한 번. `omikuji_share` 는 2.5 의 세 성공 지점에서만(저장 실패·공유 시트 닫음·클립보드 거부는 0건). `omikuji_saju_cta_click` 은 `trackEventThen` 뒤 이동(보조 키는 `trackEvent` 만). `omikuji_shared_view` 는 공유 페이지 `TrackOnMount`(머지본 그대로, 찾을 수 없음에서는 없음).
> - 동의: ADR-0024 그대로다. 동의 전에 난 이벤트는 그 페이지 줄에 들었다가 허용하면 나가고 거부하면 버려진다. 동의하지 않은 문맥에서는 여섯 모두 0건이다.
> - 값 표에서 불태우기 몫을 뺀다(2.2). `omikuji_shared_view` 는 둔다.

S4a 주: TASK-1 은 넷째 불릿(값 표에서 불태우기 몫 빼기)만 한다. 보내는 자리는 TASK-2(`omikuji_draw`·본편 길)와 TASK-3(저장·공유)이 채운다.

### 2.7 소리와 진동(REQ-005, AC-005)

> ADR-0041 2.7 의 결정(저장 키, 재생 규칙, 진동 패턴, 토글 Key 자리)을 그대로 쓰고 자산 꼴만 바꾼다.
>
> - 저장: `localStorage` 키 `omikuji:sound`, 켜짐이면 `'on'`, 꺼짐이면 키를 지운다. 읽기·쓰기 실패는 꺼짐이고 throw 하지 않는다. 서버 렌더는 늘 꺼짐(`aria-pressed="false"`)이고 마운트 뒤 저장 값을 읽는다. 소진 상태에는 토글이 없다. Key 는 `ux.omikuji_draw_i3.01.sound_toggle`, `button type="button"` 이라 Tab 과 Enter·Space 로도 바뀐다.
> - 자산: `apps/web/public/omikuji/sound/shake.wav`(산가지가 부딪는 마른 소리, 0.4초 이하)와 `open.wav`(종이를 펴는 소리, 0.8초 이하). 개발 스크립트 `corepack pnpm --filter @crossfate/web omikuji:sounds` 가 시드 고정 난수(`createSeededRandom`)로 짧은 잡음 펄스와 감쇠 포락선을 합성해 16비트 모노 22050Hz PCM WAV 로 쓰고 그 결과를 커밋한다. 자체 제작이라 표시 의무·외부 의존이 없다(A-omikuji-draw-i3-10). ADR-0041 의 `.mp3` 경로는 바뀐다. 머지본에 mp3 가 있으면 같은 커밋에서 지운다. 빌드는 이 스크립트를 부르지 않는다. 필수 게이트 시험 `omikuji sound assets exist` 가 두 파일의 RIFF/WAVE 머리와 길이 상한을 본다.
> - 재생: `createSoundPlayer()` 가 소리마다 `HTMLAudioElement` 하나(음량 0.6)를 만든다. 켜짐일 때만 토글 누름·「흔들기 시작」·누르고 있기 시작의 사용자 동작 안에서 `unlock()`(`muted = true` 로 한 번 재생 뒤 멈추고 `muted = false`)을 부른다. 게이지가 오르는 동안 `SHAKE_CUE_INTERVAL_MS`(400ms)에 한 번까지 `shake` 를, 발급 응답을 받아 결과로 넘어가기 직전 `open` 을 한 번 `play()` 한다(`router.replace` 는 같은 문서 안 이동이라 소리가 이어진다). `play()` 의 거부는 삼킨다. 꺼짐이면 `unlock`·`play` 를 부르지 않는다.
> - 진동: `typeof navigator.vibrate === 'function'` 일 때만 게이지가 오르는 동안 같은 간격에 `vibrate(30)`, 결과로 넘어가기 직전 `vibrate([60, 40, 60])`. 함수가 없으면(iOS) 부르지 않고 오류 없이 소리와 뽑기 요청이 그대로 간다.
> - 움직임 줄이기는 소리·진동에 영향이 없다. 토글은 이벤트를 보내지 않는다.

S4a 주: 뽑기 화면(`OmikujiDrawPanel.tsx`)의 소리 자리(토글 놓기, `unlock`·`createFeedbackGate` 를 부르는 자리)는 TASK-0a 가 이 원문대로 놓는다. TASK-1 은 `SoundToggle.tsx`·`sound.ts` 의 함수·WAV·합성 스크립트만 채운다. 머지본에 mp3 파일과 `public/omikuji/sound/` 디렉터리는 없다. UXDR-0033 의 토글 꼴: 남은 횟수 줄 오른쪽, 글자 「소리·진동 켜기」 와 아이콘을 함께 두고 이름은 그대로 두며 `aria-pressed` 로 켜짐·꺼짐을 말한다. 켜짐은 테두리 2px·아이콘 모양으로 가른다. 화면 요지는 `brief.md` 4.1 이다.

## 2. 걷을 목록(S4a 가 본 머지본, 2026-11-18)

ADR 2.2 목록 가운데 머지본에 있는 것만 적는다. `handleSsvCallback` 의 `burn-` 갈래·`AdUnlockDeps.omikujiBurns`·`public/omikuji/burn/**`·불태우기 이관은 머지본에 없다.

| 종류 | 경로·심볼 |
|---|---|
| 지울 파일 | `components/omikuji/OmikujiBurnBlock.tsx`·`OmikujiBurnStage.tsx`·`OmikujiBurnedView.tsx`·`burn-client.ts`·`__tests__/burned-view.test.tsx`, `server/omikuji/burn.ts`·`burn-store.ts`·`d1-burn-store.ts`·`file-burn-store.ts`·`memory-burn-store.ts`·`__tests__/burn-store.test.ts`, `app/api/omikuji/burns/route.ts`·`app/api/omikuji/burns/[requestId]/route.ts`, `public/omikuji/og/v1/burned.png` |
| 칸·심볼을 뺄 파일 | `server/omikuji/result-view.ts`(`burned` 둘·`burns`·`config`, `getOmikujiBurnStore`·`MonetizationConfig` import), `server/omikuji/paths.ts`(`OMIKUJI_BURNED_PREVIEW_PATH`), `server/omikuji/verses.ts`(`BURN_FORBIDDEN_TERMS`·`BURN_TIME_PATTERN`·`burnCopyViolations`), `components/omikuji/copy.ts`(`OmikujiBurnCopy`·`OMIKUJI_BURN_COPY_KO`, `OmikujiSharedCopy` 의 `burnedTitle`·`burnedArtAlt`·`burnedNote`·`burnedPageTitle`·`burnedDescription`), `components/omikuji/OmikujiShared.tsx`, `app/[locale]/omikuji/s/[shareId]/page.tsx`, `lib/analytics/events.ts`, `lib/copy/haeyo.ts`, `scripts/omikuji-preview/render.mts`, `public/omikuji/og/v1/manifest.json`, `test-support/omikuji.ts` |
| 기대값을 맞출 비인수 시험 | `server/omikuji/__tests__/omikuji-i2.test.ts`·`exports-i2.test.ts`·`result-view-shared.test.ts`, `lib/analytics/__tests__/events-omikuji-i2.test.ts`·`events-epic-20261104.test.ts`, `test-support/__tests__/omikuji-world.test.ts` |

`components/omikuji/OmikujiResult.tsx` 는 TASK-0a 가 불태우기 import 를 뺀 스텁으로 두고 TASK-2 가 채운다. TASK-1 은 그 파일을 고치지 않는다. 걷은 뒤 결과 화면 타입과 시험 세계는 `context/TASK-0a.md` 3절(6절 원문)의 꼴과 같아야 한다.

## 3. TC 원문

> ### TC-omikuji-draw-i3-004 문구 풀은 단계마다 서로 다른 시조·풀이 5편 이상이고 흉 글에 금지 표현이 없으며 일곱 단계 모두 오늘 해 볼 일이 있다
> verifies: AC-omikuji-draw-i3-002; oracle: integration; baseline: green
>
> - 전제: 1절 「단계」·「흉 문구 기준」. 문구 풀과 흉 금지 목록은 앞 증분에서 머지됐고 이 증분은 바꾸지 않는다(ADR-0042 2.4). `HYUNG_FORBIDDEN_TERMS` 가 `ANXIETY_TERMS`·`PUSH_TERMS` 열아홉을 모두 담는지 먼저 본다.
> - 동작: `validateOmikujiVerses()` 를 부른다. 단계마다 `OMIKUJI_VERSES_KO[g]` 를 읽고 그 글마다 `verseFor(g, v.no)` 를 부른다.
> - 관측 결과: `validateOmikujiVerses()` 가 빈 배열이다. 단계마다 `retired` 가 아닌 글이 5편 이상이고, 그 글들의 `[chojang, jungjang, jongjang].join('|')` 가 모두 서로 다르고 `reading` 도 모두 서로 다르며 다섯 글 칸(`chojang`·`jungjang`·`jongjang`·`reading`·`todo`)이 비지 않았다. 단계 안의 `no` 가 겹치지 않고 글마다 `verseFor` 가 null 이 아니다. 흉 셋의 풀 전체(`retired` 포함) 다섯 글 칸에서 `ANXIETY_TERMS`·`PUSH_TERMS` 낱말과 `PRICE_RE` 일치가 0개다.

> ### TC-omikuji-draw-i3-008 같은 뽑기는 몇 번·동시에 그려도 같은 공유 ID 이고 충돌하면 새 ID 로 다시 넣으며 utm 없는 공유 주소는 그 뽑기의 공유 페이지다
> verifies: AC-omikuji-draw-i3-003; oracle: integration
>
> - 전제: 1절 「시험 세계」(sqlite·file)·「공유 주소 꼴」·「개인정보 대조」. `SHARE_ID_PATTERN.source` 가 `SHARE_ID_RE.source` 와 같은지, `SHARE_ID_MAX_ATTEMPTS` 가 3 인지, `OMIKUJI_SHARE_QUERY` 가 `SHARE_QUERY` 인지 먼저 본다. 기록 `r1 = seed(TOKEN_A, DAY0, drawIndex 1, 'daeun')`, `r2`(같은 토큰, `drawIndex: 2`, `'daeun'`, 같은 `verseNo`), `r3`(`TOKEN_B`, `drawIndex: 1`, `'sohyung'`).
> - 동작: (1) `ensureShareId(r1.drawId, newShareId)` 를 차례로 두 번, 이어서 `Promise.all` 로 다섯 번 동시에 부른다. (2) `ensureShareId(r2.drawId, newShareId)`·`ensureShareId(r3.drawId, newShareId)` 를 부른다. (3) 충돌 주입: 새로 시드한 `r4`(`TOKEN_B`, `drawIndex: 2`)에 대해 첫 호출은 `id1`(=`r1` 의 ID), 그다음부터 `newShareId()` 를 내는 함수로 `ensureShareId` 를 부른다. 새로 시드한 `r5`(`TOKEN_B`, `drawIndex: 3`)에 대해 늘 `id1` 만 내는 함수로 부른다. (4) `loadResultView(TOKEN_A, DAY0, 1, pd(world, TOKEN_A))` 를 두 번 부른다. (5) `u = omikujiShareUrl(PROD_ORIGIN, id1)` 을 부른다. (6) `u` 에서 검색어를 뗀 공유 ID 로 공유 페이지를 `renderOmikujiSharedPage({ locale: 'ko', shareId: id1 }, pd(world, null))` 로 렌더하고 `loadSharedView(id1, pd(world, null))` 를 부른다.
> - 관측 결과: (1) 일곱 반환값이 모두 같은 `id1` 이고 `SHARE_ID_RE` 에 맞으며 `listShareRows()` 에서 `r1.drawId` 행이 1개다. (2) `r2`·`r3` 의 ID 가 `id1` 과도 서로도 다르다(같은 단계·같은 글이어도 뽑기마다 따로다). 세 ID 어느 것도 `TOKEN_A`·`TOKEN_B`·뽑기 ID 를 담지 않는다. (3) `r4` 의 반환 ID 가 `id1` 과 다르고 `SHARE_ID_RE` 에 맞으며 `r1` 행의 ID 는 `id1` 그대로다. `r5` 는 `ShareIdConflictError` 로 거부되고 `r5.drawId` 의 공유 행이 0개이며 `r1` 행은 그대로다. (4) 두 `view.shareId` 가 `id1` 이고 `view` 의 키에 `burned`·토큰·뽑기 ID 칸이 없다. (5) `new URL(u)` 의 `origin` 이 `PROD_ORIGIN`, `pathname` 이 `'/omikuji/s/' + id1`, `search` 가 `'?' + SHARE_QUERY` 이고 `u` 에 `leaks(r1)` 이 새지 않는다. `omikujiSharePath(id1)` 이 `'/omikuji/s/' + id1` 이고 `displayShareUrl(u)` 가 `u` 에서 `https://` 를 뗀 글이다. (6) 렌더가 not-found 오류 없이 끝나(응답 상태 200) `s03.grade_name` 글이 `대운`, `s03.sijo_chojang` 글이 `verseFor('daeun', r1.verseNo).chojang` 이다. 렌더 HTML 에 `leaks(r1)` 이 새지 않는다. `loadSharedView` 결과의 키 집합이 `kstDay`·`grade`·`gradeName`·`sijo`·`readingSummary`·`inkSrc`·`inkAlt`·`previewPath` 여덟이다(ADR-0042 6절, `burned` 없음).

S4a 주: (1)~(3)·(5)는 TASK-0a 가 채운 값으로 이미 선다. 쓰는 시점에 red 인 까닭은 (4)·(6)의 `burned` 칸이다. TASK-1 이 그 칸을 걷으면 green 이다.

> ### TC-omikuji-draw-i3-011 결과별 공유 페이지를 열면 omikuji_shared_view 가 그 단계로 1건 나가고 찾을 수 없음과 동의 전에는 나가지 않는다
> verifies: AC-omikuji-draw-i3-004; oracle: widget; observes: EVT-omikuji-draw-i3-04; baseline: green
>
> - 전제: 1절 「GA4 대역」·「시험 세계」(memory)·「페이지 deps」. 공유 페이지와 이 이벤트는 앞 증분에서 머지됐고 이 증분은 바꾸지 않는다(analytics-spec N절). `ANALYTICS_EVENT_PARAMS.omikuji_shared_view` 가 `['grade']` 인지 먼저 본다. 기록 `rs = seed(TOKEN_A, DAY0, drawIndex 1, 'soun')`, 공유 ID `ss = sid(rs)`.
> - 동작: granted 문맥에서 (1) `ss` 로 공유 페이지(`renderOmikujiSharedPage({ locale: 'ko', shareId: ss }, pd(world, null))` 가 낸 요소)를 렌더한다. 지우고 다시 렌더한다(다시 열기). (2) 공유 페이지 `not-found.tsx` 기본 export 를 렌더한다. (3) 거부 문맥에서 `ss` 로 렌더한다.
> - 관측 결과: (1) 첫 렌더 뒤 `omikuji_shared_view` 1건이고 사용자 정의 매개변수가 `{ grade: 'soun' }` 하나다. 다시 연 렌더 뒤 1건 더 는다(페이지 보기마다 한 번, 누적 2건). 매개변수 값에 `ss`·`TOKEN_A`·`rs.drawId` 가 0번 나온다. (2) 늘지 않는다. (3) GA4 요청 합이 0 이고 `window.dataLayer` 에 `omikuji_shared_view` 항목이 0건이다.

> ### TC-omikuji-draw-i3-012 omikuji_draw 의 visit 은 첫 뽑기 first, 첫 날 다음 날부터 7일 안의 다른 날 처음 다시 뽑기 return, 그 밖 repeat 이다
> verifies: AC-omikuji-draw-i3-004; oracle: integration; observes: EVT-omikuji-draw-i3-01; baseline: green
>
> - 전제: 1절 「시험 세계」(sqlite·file)·「발급 요청」. criteria.json 의 MET-omikuji-draw-i3-01 과 조기 중단이 `visit` 값으로 분자·분모를 가르므로 그 값이 앞 증분 규칙 그대로인지 본다. 이 증분은 `visit` 규칙을 바꾸지 않는다(ADR-0042 2.6). `OMIKUJI_VISITS` 가 `['first', 'return', 'repeat']` 인지, `RETURN_WINDOW_DAYS` 가 7 인지 먼저 본다. 날짜 `d(k)` 는 `DAY0` 에서 k 일 뒤의 `YYYY-MM-DD`(테스트가 따로 계산), 시각 `t(k, h)` 는 그 KST 날짜 h 시를 UTC `Z` 로 바꾼 값이다.
> - 동작: (1) `drawVisit(history, current)` 를 `[]` 와 `{d(0),1}` / `[{d(0),1}]` 와 `{d(0),2}` / `[{d(0),1}]` 와 `{d(1),1}` / `[{d(0),1}]` 와 `{d(7),1}` / `[{d(0),1}]` 와 `{d(8),1}` / `[{d(0),1},{d(2),1}]` 와 `{d(5),1}` 로 부른다. (2) 쿠키 `TOKEN_A` 로 `t(0,9)`·`t(0,10)`·`t(3,9)`·`t(5,9)` 에 새 요청 키로 하나씩 보내고 응답 `visit` 을 적는다.
> - 관측 결과: (1) 차례로 `first`·`repeat`·`return`·`return`·`repeat`·`repeat`. (2) 차례로 `first`·`repeat`·`return`·`repeat`.

> ### TC-omikuji-draw-i3-013 판정 기준이 쓰는 결제 화면 이벤트가 앞 에픽 정의 그대로 나간다
> verifies: AC-omikuji-draw-i3-004; oracle: widget; observes: EVT-omikuji-draw-i3-07, EVT-omikuji-draw-i3-08; baseline: green
>
> - 전제: 본편 길이 연 생년월일 입력 뒤의 길(결과 → 결제 화면)에서 MET-omikuji-draw-i3-04 의 분자(criteria.json 의 `purchase_button_click`)와 해석 값(`checkout_view`)이 기대는 이벤트가 그대로 나는지 본다. 이 에픽은 두 이벤트를 바꾸지 않아 쓰자마자 green 이다. GA4 대역(granted, `callbackDelayMs: 0`). 결제 화면은 앞 증분 TC-omikuji-draw-i2-019 와 같은 진입점(epic-20261102 테스트 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`, luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)을 쓴다.
> - 동작: 결제 화면을 렌더한 뒤 `ux.open_to_unlock.04.consent_checkbox` 를 체크하고 `ux.open_to_unlock.04.pay_button` 을 누른다.
> - 관측 결과: 렌더 뒤 `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다. 결제 버튼 누름 뒤 `purchase_button_click` 이 1건 `{ product: 'luck-deep' }` 이고 그 기록이 `opener.open` 기록보다 앞이다. 두 이벤트 어디에도 `grade`·`draw_index`·`visit`·`method`·`surface` 키가 섞이지 않는다.

> ### TC-omikuji-draw-i3-014 소리·진동은 기본 꺼짐이고 켰을 때만 채우는 동안과 결과가 열릴 때 나며 고른 값이 새로고침 뒤에도 남고 진동이 없어도 뽑힌다
> verifies: AC-omikuji-draw-i3-005; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「가짜 서버」·「이동」·「누르고 있기」·「누르기 도구」·「오디오·진동 대역」. `SOUND_PREF_KEY` 가 `'omikuji:sound'`, `OMIKUJI_SOUND_SRC` 가 `{ shake: '/omikuji/sound/shake.wav', open: '/omikuji/sound/open.wav' }` 인지, 문구 상수 `소리·진동 켜기` 가 `OMIKUJI_DRAW_COPY_KO.soundToggle` 과 같은지 먼저 본다. 매 경우 `localStorage` 를 비우고 시작한다.
> - 동작: (가) `remaining={3}` 패널을 렌더하고 마운트 효과를 비운 뒤 적는다. 누르고 있기로 한 번 뽑는다. (나) 패널을 지우고 다시 렌더한다. `01.sound_toggle` 이 `tabbable` 인지 보고 `focus()` 한 뒤 `fireEvent.click` 으로 켠다. 누르고 있기로 한 번 뽑는다. 이때 발급 요청이 나가기 전(가짜 서버 `hold` 로 붙잡음)까지와 응답을 푼 뒤 `replaceSpy` 가 불릴 때까지의 기록을 나눠 적는다. (다) 패널을 지우고 다시 렌더한다(새로고침). 토글을 한 번 더 누른다. (라) 「진동 없음」 문맥에서 저장소에 켜짐(`'on'`)을 둔 채 렌더하고 누르고 있기로 한 번 뽑는다. 렌더 중 난 오류(`console.error` 감시와 throw)를 모은다. (마) 소진 상태(`remaining={0}`) 패널을 렌더한다.
> - 관측 결과: (가) `01.sound_toggle` 이 1개이고 `button` 요소이며 `type` 이 `button`(그래서 포커스 뒤 Enter·Space 로도 눌린다), 접근 가능한 이름(글)이 「소리·진동 켜기」, `aria-pressed="false"` 다. 뽑기 내내 `play` 기록이 0건(들리는 재생도, 소리 없는 재생도)이고 `navigator.vibrate` 호출이 0번이며 발급 요청이 1건이다. (나) `tabbable` 이 참이고 `focus()` 뒤 `document.activeElement` 가 그 버튼이다. 누른 뒤 `aria-pressed="true"` 이고 `localStorage.getItem(SOUND_PREF_KEY)` 가 `'on'` 이다. 요청 전 구간에 `src` 가 `OMIKUJI_SOUND_SRC.shake` 인 들리는 재생이 1번 이상, 요청 뒤 구간에 `src` 가 `OMIKUJI_SOUND_SRC.open` 인 들리는 재생이 1번 이상이고 그 기록이 `replaceSpy` 호출보다 앞이다. `navigator.vibrate` 호출이 1번 이상이다. 발급 요청이 1건이다. (다) 다시 렌더한 뒤 `01.sound_toggle` 이 `aria-pressed="true"` 다. 다시 누르면 `aria-pressed="false"` 이고 `localStorage.getItem(SOUND_PREF_KEY)` 가 `null` 이다. (라) 모은 오류가 0개이고 들리는 재생이 1번 이상이며 발급 요청이 1건이다. (마) `01.sound_toggle` 이 0개다. 모든 경우에 옛 i2 Key `ux.omikuji_draw_i2.01.sound_toggle` 이 0개다.

> ### TC-omikuji-draw-i3-017 실기기에서 소리·진동 켜기가 기본 꺼짐이고 켜면 흔들 때와 결과가 열릴 때 소리가, 안드로이드에서는 진동도 난다
> verifies: AC-omikuji-draw-i3-005; oracle: device_manual; web-path: /omikuji
>
> - 전제: HTTPS 로 열리는 미리보기 배포(또는 운영과 같은 로컬 운영 빌드를 HTTPS 로 연 주소)에 이 에픽 커밋이 올라가 있다. iPhone(iOS Safari 최신 판) 한 대와 Android 폰(Chrome 최신 판) 한 대. 기기의 무음 스위치·방해 금지를 끄고 미디어 음량을 중간 이상으로 둔다. 각 기기에서 그 브라우저의 사이트 데이터를 지운 뒤 시작한다. 서명에 기기·OS·브라우저 판을 적는다. 이 서명이 ADR-0042 2.10 배포 전 3 의 소리·진동 실기기 기록을 겸한다.
> - 동작: (1) `/omikuji` 를 연다. (2) 그대로 흔들어 한 번 뽑는다. (3) 뽑기 화면으로 돌아가 「소리·진동 켜기」 를 누르고 흔들어 한 번 더 뽑는다. (4) 뽑기 화면을 새로고침한다. (5) 「소리·진동 켜기」 를 눌러 끄고 「꾹 눌러서 뽑기」 로 한 번 더 뽑는다.
> - 관측 결과: (1) 버튼이 꺼진 모양이다. (2) 소리와 진동이 없다. (3) 게이지가 차는 동안 마른 산가지 소리가 들리고 결과가 열릴 때 종이 펴는 소리가 한 번 들린다. Android 는 채우는 동안과 결과가 열릴 때 짧은 진동이 느껴진다. iOS 는 진동 없이 소리만 나고 오류 문구가 없으며 결과 화면이 열린다. 소리가 귀에 거슬릴 만큼 크거나 끊겨 들리지 않는다. (4) 버튼이 켜진 모양 그대로다. (5) 꺼진 모양으로 바뀌고 소리와 진동 없이 결과가 열린다.
