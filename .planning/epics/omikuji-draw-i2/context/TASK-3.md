# TASK-3 설계 사본

TASK-3(불태우기)이 따르는 ADR-0041 절과 TC 원문이다. 6절 시그니처 전문은 `context/TASK-0a.md` 3절, 시험 공통 규칙은 `context/TASK-0d.md` 1절이다. ADR-0037(모드 스위치·GPT 드라이버·SSV·`rewardUnlockReducer`·`retryPlan`)은 `.planning/epics/ad-open-global/context/TASK-0a.md`·`TASK-1.md`·`TASK-2.md` 사본과 머지된 Source(`apps/web/server/ad-unlock/`·`apps/web/components/ad-unlock/`)를 본다. 화면 문구·Key 는 `brief.md` 4.2(burn_offer·loading·empty·error·offline·burned)다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0041-share-page-burn-sound.md | 4c64d4307e6efb22e3644bcee59e61b80f4b9a43 |
| epics/omikuji-draw-i2/test-plan.md | 4339566a0a04670440d4e088f6aacbc4aa861f20 |
| epics/omikuji-draw-i2/analytics-spec.md | f237285f6ae552ac30f4b5f19c01c3f6942de39d |

## 1. ADR 2.6 불태우기(전문)

> - 보이는 조건 `burnOfferVisible({ config, grade, burnedAt })` = `config.mode === 'ad'`(ADR-0037 `getMonetizationConfig()`) && 단계가 `HYUNG_GRADES` && `burnedAt === null`. 결과 화면 서버 렌더가 판정해 참일 때만 `OmikujiBurnBlock` 을 `burnBlock` 자리(「오늘 해 볼 일」 과 저장 버튼 사이)에 둔다. 거짓이면 묶음과 광고 드라이버 import 가 응답에 없다. 공유 페이지에는 모드와 상관없이 없다.
> - 표(되돌릴 수 있는 표 추가만, `apps/web/migrations/<다음 번호>_omikuji_burns.sql`):
>
>   ```sql
>   create table omikuji_burn_requests (
>     request_id text primary key,              -- 'burn-' + 32자 hex. GPT 슬롯의 SSV custom_data
>     draw_id text not null,
>     draw_token text not null,                 -- 상태 API 의 주인 확인
>     created_at text not null,
>     granted_at text,
>     grant_id text unique,
>     transaction_id text unique
>   );
>   create index omikuji_burn_requests_created_idx on omikuji_burn_requests (created_at);
>   create table omikuji_burns (
>     draw_id text primary key,
>     burned_at text not null
>   );
>   ```
>
> - 요청 API `POST /api/omikuji/burns`(`handleBurnRequest`): ① `content-type` 이 JSON 이 아니면 415. ② 본문 `{ kstDay, drawIndex }` 만 읽고 꼴이 틀리면 400 `invalid_input`. ③ 광고 모드가 아니면 409 `ad_mode_off`. ④ 쿠키 토큰으로 `findDraw` 가 없으면 404 `not_found`(다른 브라우저의 뽑기는 태울 수 없다). ⑤ 흉이 아니면 409 `not_hyung`. ⑥ 이미 태웠으면 200 `{ status: 'already_burned' }`. ⑦ `burn-` + `newAdRequestId()`(ADR-0037) 요청 행을 만들고 24시간 지난 요청 행을 지운 뒤 200 `{ status: 'created', requestId }`. 쿠키를 쓰지 않는다. 저장소 throw 는 500 `store_failed`.
> - 상태 API `GET /api/omikuji/burns/<requestId>`: 쿠키 토큰과 요청 ID 로 `pending`·`granted`·`expired`·`not_found`(토큰이 다르면 `not_found`). 창은 ADR-0037 `AD_REQUEST_GRANT_WINDOW_MINUTES`(60분)다.
> - SSV 갈래: ADR-0037 `handleSsvCallback` 의 3번(꼴 검사)을 이렇게 바꾼다. 서명 확인은 그대로 먼저 한다. `custom_data` 가 `BURN_REQUEST_ID_PATTERN`(`/^burn-[0-9a-f]{32}$/`)이면 `deps.omikujiBurns.grantBurn({ requestId, transactionId, grantId, now })` 를 부르고 `granted` 면 200 `{ status: 'granted' }`, 그 밖(`duplicate`·`expired_request`·`unknown_request`)은 200 `{ status: 'ignored' }`, throw 는 500 이다. 32자 hex 면 지금 광고 열기 갈래 그대로다. 둘 다 아니면 `ignored`. 광고 단위와 SSV 주소는 하나라 운영 등록이 늘지 않는다. `omikujiBurns` 는 `AdUnlockDeps` 의 선택 칸이고 기본값은 `getOmikujiBurnStore()` 다.
> - `grantBurn` 은 D1 `batch` 한 번이다(ADR-0037 2.3 과 같은 꼴): 1) `update or ignore omikuji_burn_requests set granted_at = ?1, grant_id = ?2, transaction_id = ?3 where request_id = ?4 and granted_at is null and julianday(created_at) >= julianday(?5)`, 2) `insert into omikuji_burns (draw_id, burned_at) select draw_id, ?1 from omikuji_burn_requests where grant_id = ?2 on conflict (draw_id) do nothing`, 3) batch 뒤 요청 행을 다시 읽어 `granted`·`duplicate`·`expired_request`·`unknown_request` 를 가린다. 브라우저 보상 신호·위조·재전송은 태운 기록을 만들 길이 없다(AC-005). 불태우기는 `ad_reward_counts`(상품 칸이 상세 풀이 둘로 묶여 있다)에 세지 않는다. MET-omikuji-draw-i2-04 는 GA4 로만 잰다.
> - 저장소 포트 `OmikujiBurnStore` 를 D1·파일(`.data/omikuji-burns.json`)·메모리 셋으로 둔다. `DrawStore` 는 공유 몫(2.2)만 늘고 불태우기 몫은 이 포트다. 불태우기는 should 이고 ad-open-global 머지에 기대므로 must 화면 task 가 이 포트 없이 끝나게 결과·공유 페이지의 `burnedAt` 읽기는 `burns` 의존성이 없으면 null 로 본다.
> - 브라우저 흐름(`OmikujiBurnPanel`): ADR-0037 의 `rewardUnlockReducer`·`retryPlan`·`gptRewardedAdDriver` 를 그대로 쓰고 요청·상태 함수만 `postBurnRequest`·`waitForBurnGrant` 다. 확인 대기는 ADR-0037 `AD_GRANT_POLL_INTERVAL_MS`(1초)·`AD_GRANT_CONFIRM_TIMEOUT_MS`(20초)다. 광고 요청은 「광고 보고 불태우기」 나 새 광고를 요청하는 「다시 시도」 의 click 안에서만 나간다(누르기 전 0건). 드라이버가 비맞춤형(`setPrivacySettings({ nonPersonalizedAds: true })`)으로 요청한다(ADR-0037 2.4, Q-omikuji-draw-i2-02 (가)). 상태 대응: loading = `checking`, empty = `unavailable`, error = `error`, offline = `offline`. 문구는 UX-omikuji-draw-i2-02 3절이다.
> - 연출(`OmikujiBurnStage`, UX-omikuji-draw-i2-02 「불타는 연출」): 확인되면 화선지 판으로 스크롤(`behavior: 'smooth'`, 움직임 줄이기면 `'auto'`)하고 판에 `aria-busy` 와 상태 줄을 둔 뒤 그을림 마스크(`apps/web/public/omikuji/burn/char-mask.webp`)의 `mask-position` 을 아래에서 위로 옮긴다. 길이 `OMIKUJI_BURN_DURATION_MS = 2400`, 곡선 `OMIKUJI_BURN_EASING = 'cubic-bezier(0.4, 0, 0.6, 1)'`(느리게 번지기 시작해 끝에서 늦춘다), 마지막 400ms 에 재 그림이 떠오른다. 색은 DESIGN.md 의 text·muted 뿐이고 글로우·입자·흔들림이 없다. `prefers-reduced-motion: reduce` 면 연출 없이 재 상태를 바로 그린다. 연출이 끝나면 재 상태(`OmikujiBurnedView`)로 바꾸고 포커스를 재 상태 제목으로 옮긴다. 서버는 이미 태운 기록을 가져 새로고침하면 서버 렌더가 재 상태를 그린다.
> - 재 상태 결과 화면: 회차 줄, `burned_title`(h1 「태워 보낸 뽑기」), `burned_art`(`/omikuji/burn/ashes.webp`, 1080×1080, 대체 텍스트 있음), `burned_note`, 남은 횟수가 있으면 주 버튼 「다시 뽑기(오늘 N번 남음)」, 본편 길. 단계 이름·시조·풀이·저장·링크 상자가 0개다.
> - 자산(재 그림·그을림 마스크)은 자체 제작이고 어려우면 Fable 5.2 로 만든다(PRD N절). 시험 `omikuji burn assets exist` 가 두 파일을 본다.
> - 문구 검사: (`context/TASK-0a.md` 2.3, TASK-0a 가 채웠다)
> - 이벤트: `reward_offer_view` 는 묶음을 ADR-0027 `TrackOnFirstView`(문턱 0.5)로 감싼다. `reward_ad_start` 는 누름과 새 광고 「다시 시도」 마다, `reward_ad_granted` 는 확인 뒤 연출이 시작될 때 한 번, `omikuji_burn_done`(`grade`)은 재 상태가 처음 그려질 때 한 번(새로고침한 재 상태에서는 나지 않는다)이다. 앞 셋의 매개변수는 `product: 'omikuji_burn'`·`surface: 'omikuji_result'`·`locale: 'ko'` 다. 광고 없음에는 `reward_ad_unavailable` 을 보내지 않는다(PRD·화면 명세에 없다).

S4a 주:
- 이관 번호는 `0013` 이다(TASK-0a 가 `0012_omikuji_draw_shares.sql` 을 둔다).
- ADR 의 「`OmikujiBurnPanel`」 은 6절의 `OmikujiBurnBlock` 이다(같은 컴포넌트).
- 결과 라우트의 `burnBlock` 자리·`OmikujiBurnStage` 감싸기·`view.burned` 갈래는 TASK-2 가, `OmikujiBurnedView` 는 TASK-1 이 둔다. 이 task 는 그 안의 컴포넌트·서버를 채운다.
- `purgeIssuedBefore` 가 지울 뽑기의 불태우기 행·요청 행을 같은 batch 에서 지우는 일(ADR 2.2 보관)은 이 task 가 세 `DrawStore` 구현에 더한다.

## 2. TC 원문

원본: 테스트 계획 2절 (git_blob `4339566a0a04670440d4e088f6aacbc4aa861f20`). 공통 규칙은 `context/TASK-0d.md` 1절.

> ### TC-omikuji-draw-i2-008 광고 모드에서만 흉 결과에 불태우기 묶음이 보이고 서명이 맞는 SSV 콜백 뒤에만 재가 되며 재 상태는 결과 화면·공유 페이지 모두에서 시조·저장·공유가 없다
> verifies: AC-omikuji-draw-i2-005; oracle: integration
>
> - 전제: 1절 「시험 세계」(sqlite·file)·「페이지 deps」·「흉 문구 기준」·「광고 스크립트 표지」. `signer = await createTestSsvSigner()`. `adModeEnv('ad')` 가 광고 모드를 켜는지(`monetizationConfig(adModeEnv('ad')).mode === 'ad'`), `BURN_REQUEST_ID_PATTERN.source` 가 `'^burn-[0-9a-f]{32}$'` 인지, `BURN_FORBIDDEN_TERMS` 가 `ANXIETY_TERMS`·`URGE_TERMS`·`FATE_TERMS` 스물넷을 모두 담는지, `BURN_TIME_PATTERN.test('30초')` 가 참인지 먼저 본다. 문구 상수(UX-omikuji-draw-i2-02·03 3절) `원하면 이 종이를 태워 보낼 수 있어요`·`광고 한 편을 끝까지 보면 이 결과가 적힌 종이가 타서 재가 돼요. 태우지 않아도 풀이는 그대로 볼 수 있어요.`·`광고 보고 불태우기`·`태워 보낸 뽑기`·`재 그림: 타고 남은 화선지 재 몇 줌` 이 `OMIKUJI_BURN_COPY_KO.offerTitle`·`.notice`·`.button`·`.burnedTitle`·`.burnedArtAlt` 와 같은지 먼저 본다. 불태우기 요청 `burnReq({ kstDay, drawIndex, cookie })` 는 `new Request(PROD_ORIGIN + OMIKUJI_BURNS_ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ kstDay, drawIndex }) })` 이고 deps 는 1절 「가짜 서버」 의 불태우기 deps(모드 TC 가 정함)다. SSV 는 ad-open-global 테스트 계획 1절 「SSV 콜백」 꼴로 `handleSsvCallback(new Request(PROD_ORIGIN + '/api/ad-unlock/ssv?' + query), { ...그 계획의 deps, keys: signer.keySource, omikujiBurns: world.burns })` 다. 기록: (1) 은 단계마다 새 세계에 `seed(TOKEN_A, drawIndex 1, g)` 하나를 둔다. (3) 부터는 새 세계에 흉 `rh = seed(TOKEN_A, drawIndex 1, 'sohyung')` 하나만 두고 시작한다.
> - 동작: (1) 결과 화면을 모드 `'ad'` 로 흉 셋과 길·보통 넷에 대해 렌더한다. 흉 셋은 모드 `'pay'`·`'unset'` 으로도 렌더한다. (2) `OMIKUJI_BURN_COPY_KO` 의 글 칸 값 전부와 `OMIKUJI_SHARED_COPY_KO.burnedTitle`·`.burnedNote` 를 모은다. (3) 모드 `'ad'` 에서 쿠키 `TOKEN_A` 로 `burnReq(DAY0, 1)` 을 보낸다(`requestId` 를 얻는다). `handleBurnStatus` 로 그 상태를 묻는다. (4) 틀린 서명 콜백 `signer.badSignatureQuery({ customData: requestId, transactionId: 'tx-bad' })` 를 보낸다. 결과 화면을 다시 렌더한다. (5) 맞는 콜백 `signer.signedQuery({ customData: requestId, transactionId: 'tx-1' })` 를 보낸다. 상태를 다시 묻고 결과 화면을 모드 `'ad'`·`'pay'` 로 다시 렌더한다(새로고침). (6) 같은 맞는 콜백을 한 번 더 보낸다. (7) `rh` 의 공유 ID 로 공유 페이지를 렌더하고 그 메타를 부른다. (8) 오류 갈래: `rg = seed(TOKEN_A, drawIndex 2, 'daeun')` 을 더한 뒤 모드 `'pay'` 로 `rh` 에 `burnReq`, 모드 `'ad'` 로 `rg` 에 `burnReq`, 기록이 없는 `TOKEN_B` 쿠키로 `rh` 의 날짜·회차에 `burnReq`, 태운 `rh` 에 다시 `burnReq` 를 보낸다.
> - 관측 결과: (1) 모드 `'ad'` 흉 렌더마다 `02.burn_block` 이 1개이고 그 안 `02.burn_offer`(`h2`)·`02.burn_notice`·`02.burn_button`(`button`) 글이 각 상수이며, 문서 순서가 `02.todo_line` → `02.burn_block` → `02.save_image` 다. 위로 풀이 `02.reading`·`02.todo_line` 이 그대로 있다. 길·보통 넷의 모드 `'ad'` 렌더와 흉 셋의 `'pay'`·`'unset'` 렌더에서 `02.burn_block`·`02.burn_*` Key 가 0개, 화면 글의 `불태우기` 가 0번이다. 모든 렌더 HTML 에 `AD_HOST_RE` 에 맞는 `script[src]` 가 0개다. (2) 모은 글에 `ANXIETY_TERMS`·`URGE_TERMS`·`FATE_TERMS` 낱말과 `TIME_RE` 일치가 0개이고 `burnCopyViolations(모은 글)` 이 빈 배열이다. (3) 200·`status: 'created'` 이고 `requestId` 가 `BURN_REQUEST_ID_PATTERN` 에 맞으며 상태가 `pending` 이다. 응답에 `setCookie` 가 없다. (4) 응답이 성공(`granted`)이 아니고 `findBurn(rh.drawId)` 가 null 이며 결과 화면이 그대로 `02.grade_name`·시조 세 줄을 그린다. (5) 응답이 `{ status: 'granted' }` 이고 `findBurn(rh.drawId)` 가 `T0` 이며 상태가 `granted` 다. 두 모드 렌더 모두 `02.burned_title` 이 1개 `h1` 이고 글이 「태워 보낸 뽑기」, `02.burned_art` 가 `img` 이고 `alt` 가 재 그림 상수, `02.burned_note` 글이 `OMIKUJI_BURN_COPY_KO.burnedNote` 이며, `02.grade_name`·`02.sijo_*`·`02.reading`·`02.save_image`·`02.share_box`·`02.copy_link`·`02.native_share`·`02.burn_block` 이 0개이고 화면 글에 그 글의 시조 세 줄이 0번 나온다. `02.redraw` 가 1개(남은 횟수 2)이고 `02.saju_cta` 가 1개다. (6) 두 번째 응답이 `granted` 가 아니고(`ignored`) `listBurnRows()` 가 1행 그대로다. (7) 날짜 줄과 `03.burned_title`·`03.burned_art`·`03.burned_note`·`03.try_draw` 가 있고 `03.grade_name`·`03.sijo_*`·`03.reading_summary` 가 0개이며 화면 글에 시조 줄이 0번 나온다. 메타의 `og:image` 경로가 `OMIKUJI_BURNED_PREVIEW_PATH` 다. (8) 차례로 409 `ad_mode_off`, 409 `not_hyung`, 404 `not_found`, 200 `already_burned` 이고 요청 행이 더 늘지 않는다.

> ### TC-omikuji-draw-i2-009 불태우기는 누른 뒤에만 광고를 요청하고 브라우저 보상 신호만으로는 재가 되지 않으며 서버 확인 뒤 연출을 거쳐 재 상태가 되고 광고가 없으면 안내와 다시 시도가 보인다
> verifies: AC-omikuji-draw-i2-005; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「페이지 deps」·「가짜 서버」(모드 `'ad'`)·「드라이버 넣기」·「누르고 있기」의 가짜 타이머·「움직임 줄이기」·「광고 스크립트 표지」. `AD_GRANT_CONFIRM_TIMEOUT_MS` 가 20000, `OMIKUJI_BURN_DURATION_MS` 가 2400 인지 먼저 본다. 문구 상수 `광고 시청을 확인하고 있어요`·`광고 시청을 확인하지 못했어요. 다시 시도해 주세요.`·`지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요.`·`다시 시도` 가 `OMIKUJI_BURN_COPY_KO.checking`·`.failNotConfirmed`·`.unavailable`·`.retry` 와 같은지 먼저 본다. 기록 `rh = seed(TOKEN_A, drawIndex 1, 'daehyung')`, 단지에 `TOKEN_A`.
> - 동작: 경우마다 새 세계에서 결과 화면을 렌더한다. (가) 모드 `'pay'`, 실제 드라이버. (나) 모드 `'ad'`, `fakeRewardedAdDriver('closed_after_grant')`, 서버 확인 없음. 렌더 직후 적고 `02.burn_button` 을 누른 뒤 드라이버 결과를 기다리고 `AD_GRANT_CONFIRM_TIMEOUT_MS + 1000` 을 앞당긴다. (다) 모드 `'ad'`, 같은 드라이버. 누른 뒤 `02.burn_checking` 이 보이는 동안 테스트가 그 요청을 「서버가 확인한다」 로 확정하고 `AD_GRANT_POLL_INTERVAL_MS` 를 앞당겨 적은 뒤 `OMIKUJI_BURN_DURATION_MS` 를 앞당긴다. 이어서 결과 화면을 지우고 다시 렌더한다(새로고침). (라) (다) 와 같되 `matchMedia` 가 `prefers-reduced-motion: reduce` 에 참을 낸다. 확정 뒤 `AD_GRANT_POLL_INTERVAL_MS` 만 앞당긴다. (마) 모드 `'ad'`, `fakeRewardedAdDriver(['no_fill', 'no_fill'])`. 누르고 결과를 기다린 뒤 적고 `02.burn_retry` 를 누른다.
> - 관측 결과: (가) `02.burn_block` 이 0개, 문서에 `AD_HOST_RE` 에 맞는 `script[src]` 가 0개, 불태우기 경로 요청이 0건이다. (나) 누르기 전 드라이버 `show` 호출 0번, 불태우기 요청 0건, `AD_HOST_RE` 스크립트 0개. 누른 뒤 불태우기 POST 1건과 드라이버 `show` 1번이고 `show` 인자의 `customData` 가 그 POST 응답의 `requestId` 다. 시간이 지난 뒤 `02.burn_fail` 이 `role="alert"` 이고 글이 확인 실패 상수, `02.burn_retry` 가 1개다. `02.grade_name`·시조 세 줄·`02.reading`·`02.todo_line` 이 그대로 있고 `02.burned_title` 이 0개, `findBurn(rh.drawId)` 가 null 이다. (다) 확정 전 `02.burn_checking` 글이 확인 중 상수이고 `role` 이 `status` 다. 폴링 뒤 연출 중에는 화선지 판(`02.result_art`)이나 그 감싼 요소에 `aria-busy="true"` 가 있고 `02.burned_title` 이 아직 0개다. 길이를 앞당긴 뒤 `02.burned_title` 이 1개이고 `document.activeElement` 이며 `02.grade_name`·`02.sijo_*`·`02.save_image`·`02.share_box` 가 0개다. 새로고침 렌더에서도 `02.burned_title` 이 있고 `02.save_image`·`02.share_box` 가 0개다. (라) 길이를 앞당기지 않았는데 폴링 직후 `02.burned_title` 이 1개다. (마) `02.burn_unavailable` 이 `role="status"` 이고 글이 광고 없음 상수, `02.burn_retry` 가 1개, `02.reading` 글이 그대로이고 `02.burned_title` 이 0개다. 다시 시도를 누르면 드라이버 `show` 가 한 번 더 불린다(누적 2번).

> ### TC-omikuji-draw-i2-010 광고 모드에서 누를 때 나가는 보상형 광고 요청은 1건이고 비맞춤형으로 설정된다
> verifies: AC-omikuji-draw-i2-005; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「가짜 서버」(모드 `'ad'`)·「광고 스크립트 표지」. 드라이버를 바꾸지 않고 실제 `gptRewardedAdDriver` 를 쓴다. GPT 대역 `installGptStub()`: `window.googletag` 를 `cmd` 의 `push(fn)` 가 바로 `fn()` 을 부르는 객체로 두고 `pubads()` 가 `setPrivacySettings`·`addEventListener`·`enableSingleRequest` 등을 기록 함수로 가진 객체를, `defineOutOfPageSlot(path, format)` 이 `addService` 를 가진 슬롯 객체를 내며 `enums.OutOfPageFormat.REWARDED`·`enableServices`·`display` 를 기록한다. 호출은 모두 한 배열에 차례대로 쌓는다. 문서에 붙는 `script` 요소는 `MutationObserver` 로 잡아 `src` 가 `AD_HOST_RE` 에 맞으면 `load` 이벤트를 보낸다(jsdom 은 script 자원을 받지 않는다). 기록 `rh = seed(TOKEN_A, drawIndex 1, 'junghyung')`.
> - 동작: 결과 화면을 렌더하고 적는다. `02.burn_button` 을 한 번 누르고 마이크로태스크를 비운다.
> - 관측 결과: 누르기 전 `AD_HOST_RE` 스크립트가 0개이고 GPT 대역 기록이 0건이다. 누른 뒤 `AD_HOST_RE` 스크립트가 1개, `defineOutOfPageSlot` 이 1번이고 첫 인자가 광고 모드 설정의 단위 경로(`monetizationConfig(adModeEnv('ad')).unitPath`), 둘째 인자가 `REWARDED` 다. `display`(보상형 슬롯을 요청하는 호출)가 1번이고, 그보다 앞서 `setPrivacySettings` 가 `nonPersonalizedAds: true` 를 담은 인자로 1번 이상 불렸으며 `nonPersonalizedAds: false` 로 부른 기록은 없다.

> ### TC-omikuji-draw-i2-011 불태우기 네 이벤트가 정한 때와 값으로 1건씩 나가고 식별자가 없으며 동의하지 않으면 0건이다
> verifies: AC-omikuji-draw-i2-005; oracle: widget; observes: EVT-omikuji-draw-i2-05, EVT-omikuji-draw-i2-06, EVT-omikuji-draw-i2-07, EVT-omikuji-draw-i2-08
>
> - 전제: 1절 「GA4 대역」·「화면에 들어옴」·「가짜 서버」(모드 `'ad'`)·「드라이버 넣기」(`fakeRewardedAdDriver('closed_after_grant')`)와 TC-009 (다) 의 흐름. `ANALYTICS_EVENT_PARAMS.omikuji_burn_done` 이 `['grade']` 이고 `.reward_ad_granted` 가 `product`·`locale`·`surface` 셋을 담는지 먼저 본다. 기록 `rh = seed(TOKEN_A, drawIndex 1, 'sohyung')`. 식별자 대조 글은 `leaks(rh)`, 그 요청의 `requestId`, `rh` 의 공유 ID 다. 드라이버 대역의 `show` 호출을 GA4 기록과 한 배열에 쌓는다.
> - 동작: granted 문맥에서 결과 화면을 렌더한다. (1) 아무것도 보이지 않은 채 적는다. (2) `reveal(02.burn_block, 0.6)` 을 두 번 보낸다. (3) `02.burn_button` 을 누르고 서버 확인·폴링·연출 길이를 TC-009 (다) 처럼 지난다. (4) 결과 화면을 다시 렌더한다(새로고침, 재 상태). (5) 거부 문맥(`renderWithConsent`)에서 새 세계로 (2)~(3) 을 되풀이한다.
> - 관측 결과: (1) 네 이벤트 0건. (2) `reward_offer_view` 가 누적 1건이고 사용자 정의 매개변수가 `{ product: 'omikuji_burn', surface: 'omikuji_result', locale: 'ko' }` 다. (3) `reward_ad_start` 가 1건(같은 매개변수)이고 그 기록이 드라이버 `show` 보다 앞이다. 확인 뒤 `reward_ad_granted` 가 1건(같은 매개변수)이고, 재 상태가 그려진 뒤 `omikuji_burn_done` 이 1건이며 매개변수가 `{ grade: 'sohyung' }` 하나다. 확인 전에는 `reward_ad_granted`·`omikuji_burn_done` 이 0건이다. 네 이벤트의 모든 매개변수 값에 식별자 대조 글이 0번 나온다. (4) `omikuji_burn_done`·`reward_ad_granted` 가 더 늘지 않는다. (5) GA4 요청 합이 0 이고 `window.dataLayer` 에 네 이벤트 항목이 0건이다.

S4a 주: 테스트 계획 1절 「드라이버 넣기」 는 「TC-011 만 실제 `gptRewardedAdDriver` 를 쓴다」 고 적었지만 실제 드라이버를 쓰는 TC 는 TC-010 이다(TC-011 전제는 `fakeRewardedAdDriver('closed_after_grant')`). TC 본문을 따른다.

## 3. 지표 이벤트 원문(EVT-omikuji-draw-i2-05~08, 세는 시점)

원본: analytics-spec.md 1절 (git_blob `f237285f6ae552ac30f4b5f19c01c3f6942de39d`)

> ### EVT-omikuji-draw-i2-05 흉 결과에서 불태우기 제안이 화면에 보였다
> 세는 시점: 광고 모드에서 소흉·중흉·대흉이고 아직 태우지 않은 결과의 불태우기 묶음이 처음 절반 이상 보일 때 페이지 보기마다 한 번(`TrackOnFirstView`). 광고 모드가 꺼져 있거나 길·보통 결과에는 묶음이 없어 나지 않는다.

> ### EVT-omikuji-draw-i2-06 불태우기 광고 보기를 눌렀다
> 세는 시점: 「광고 보고 불태우기」 를 누를 때와 새 광고를 요청하는 「다시 시도」 를 누를 때 한 번씩. 같은 요청의 확인만 다시 묻는 「다시 시도」 에는 나지 않는다(ADR-0037 2.6 `retryPlan`).

> ### EVT-omikuji-draw-i2-07 서버가 확인한 보상으로 불태우기 연출이 시작됐다
> 세는 시점: 서버가 Ad Manager SSV 콜백을 확인해 태운 기록을 쓴 뒤 그 탭에서 불타는 연출이 시작될 때 한 번(움직임 줄이기면 재 상태로 갈 때). 브라우저 보상 신호만으로는 나지 않는다.

> ### EVT-omikuji-draw-i2-08 불태우기 연출이 끝나 재 상태가 그려졌다
> 세는 시점: 연출이 끝나 재 상태가 처음 그려질 때 한 번(움직임 줄이기면 재 상태가 바로 그려질 때). 새로고침한 재 상태에서는 나지 않는다.
