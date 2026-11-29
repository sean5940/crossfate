# context TASK-0d — 테스트 계획 원문 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 테스트 계획의 원문 사본이다. TASK-0d 가 이 원문대로 인수 시험을 쓰고 TASK-1 이 이 원문으로 구현을 맞춘다. 정본은 Product 쪽이고 아래 해시로 낡았는지 대조한다.

## 1. 출처

| 원본(Product) | git_blob |
|---|---|
| epics/ko-omikuji-2026-11/test-plan.md | 5f487794df3ab8ec82940ec947d623fbcbbdb150 |
| decisions/adr/0055-home-omikuji-entry-and-ga4-release.md | e78a672a94fa867a5e6c182b885b5e72d52e2aa5 |
| epics/ko-omikuji-2026-11/analytics-spec.md | eeb905d540245ac936703e68daf653fdb645c552 |

ADR-0055 6절 시그니처 사본은 `context/TASK-0a.md` 3절이다. `home-baseline.ts` 시그니처도 거기 있다.

## 2. 테스트 계획 머리말과 1절(원문)

> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-ko-omikuji-2026-11-005 ...', ...)`. 테스트 태그에는 두지 않는다.
> lite 경로라 AC 하나에 TC 하나를 두고(TC-001~007 이 AC-001~007 순서), 운영 배포 뒤에만 볼 수 있는 AC-007 에는 배포 전에 볼 수 있는 자동 TC 둘(TC-008·009)을 더했다. device_manual TC 는 TC-007 하나이고 `phase: post_deploy` 다.
> 지금 동작이 그대로인지 보는 새 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(TC-004·009, 까닭은 N절).

> 폭(375·1280)과 계산된 px(`scrollWidth`, 누르는 자리 크기)는 jsdom 에서 잴 수 없다. 이 저장소 CI 는 브라우저를 내려받지 않는다(ADR-0050 2.4, ADR-0055 2.4·확인 항목 6). 그래서 두 겹으로 본다.
>
> - 자동(이 계획): 첫 화면은 서버가 그리는 같은 DOM 이고 폭에 따라 요소가 생기거나 사라지는 분기가 없다(ADR-0055 2.1 「서버 렌더」). AC-001·002·004 의 요소·글자·링크 대상은 jsdom 렌더 한 번으로 본다. AC-003 은 넘침을 만드는 클래스 낱말이 없고 넘침을 막는 클래스 낱말(`min-w-0`·`inline-flex`·`min-h-11`)이 있는지를 본다(TC-003).
> - 브라우저: 375·1280 폭의 `scrollWidth <= innerWidth` 와 첫 로드 `scrollY` 는 S6 스모크가 배포 판에서 재고(ui-quality 3절 규칙 11), 누르는 자리 44px 와 시안 대조는 S5 화면 검토(verify-web)가 잰 값(`measure.mjs`)으로 본다. 인수 시험 실행 환경에 브라우저 실행기가 있다고 TASK-0a 가 확인하면(확인 항목 6) TC-003 에 같은 기준의 브라우저 측정을 더한다. 기준은 바꾸지 않는다.
>
> | oracle | 이 계획에서의 뜻 | 쓰는 심볼 |
> |---|---|---|
> | widget | jsdom 에서 `@testing-library/react` 로 첫 화면 페이지 진입점이나 뽑기 화면 진입점이 낸 요소를 렌더하고 `fireEvent` 와 가짜 타이머로 누르며 GA4 기록과 `window.location.assign` 대역을 본다 | `homePageElement`(ADR-0023), `dumpHomeBaseline`·`readHomeBaseline`(home-baseline.ts), ADR-0024 `installGtagProbe`, ADR-0035 `omikujiPath`·뽑기 라우트, 앞 증분 계획 1절 「페이지 deps」 |
> | integration | Node 환경 시험 프로세스 안에서 함수를 부르거나 임시 디렉터리·자식 프로세스를 읽고 반환값을 본다. 브라우저와 네트워크가 필요 없다 | `assertReleaseMeasurementId`·`bundleHasMeasurementId`·`ReleaseBuildEnvError`(measurement-id-check.ts), `REQUIRED_BUILD_ENV`(ADR-0043), `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE`(ADR-0052 acceptance-run.ts), `node:fs`·`node:os` |
> | device_manual | 운영 사이트에서 사람이 하고 GA4 실시간 보고·DebugView 를 보고 서명(SGN)한다 | 없음 |
>
> 공통 규칙:
>
> - 시험 위치: 모든 자동 TC 는 `integration_test/acceptance/ko-omikuji-2026-11/` 아래에 둔다(ADR-0055 7절 CIC-0002). TC-008·009 는 파일 머리에 `// @vitest-environment node`, 나머지는 jsdom 이다.
> - Key 표기(테스트 안 독립 상수, 구현 상수를 import 해 견주지 않는다): `ENTRY = 'ux.ko_omikuji_2026_11.01.omikuji_entry'`, `LEAD = 'ux.ko_omikuji_2026_11.01.omikuji_entry_lead'`, 앞 Key `CARD_LIST = 'ux.epic_20261102.01.card_list'`, `CARD_PERSONAL = 'ux.epic_20261102.01.card_personal'`, `READING_COUNT = 'ux.epic_20261102.01.reading_count'`, 뽑기 화면 `REMAINING = 'ux.epic_20261119_i2.01.remaining'`, `SHAKE_START = 'ux.epic_20261119_i2.01.shake_start'`. `[data-ux-key="..."]` 로 찾는다.
> - 문구(화면 명세 UX-ko-omikuji-2026-11-01 3절 값을 테스트 안 상수로): `LEAD_TEXT = '생년월일 없이, 폰을 흔들어 하루 세 번 뽑는 오늘의 운세도 있어요.'`, `LINK_TEXT = '흔들어 오늘의 운세 뽑기'`. 글자는 `textContent` 의 공백을 하나로 접고 앞뒤를 자른 값으로 견준다.
> - 경로(독립 상수): `OMIKUJI = '/omikuji'`, `BIRTH = '/birth'`.
> - 첫 화면 렌더: `render(await homePageElement(locale))`. 결과 수 조회는 home-baseline.ts 와 같이 `vi.mock` 으로 null 을 돌려 고정한다(ADR-0055 6절 `dumpHomeBaseline` 주석). 결과 수 줄의 있음·없음은 기준 파일과 같게 맞는지만 본다.
> - 기준 파일: `integration_test/acceptance/ko-omikuji-2026-11/home-baseline.json`. 시험 작성 task 가 이 증분 변경 직전 Source 기본 가지 커밋(B)에서 `dumpHomeBaseline('ko')`·`dumpHomeBaseline('en')` 으로 한 번 뽑아 커밋하고 다시 뽑지 않는다(ADR-0055 2.4). TC 는 `readHomeBaseline()` 으로 읽는다. 먼저 `sourceCommit` 이 40자 소문자 hex 이고 `locales.ko.cards` 가 3개, `locales.en.cards` 가 2개이며 `ko` 의 `cards` 에 `key === CARD_PERSONAL` 이고 `href === BIRTH` 인 항목이 있는지 그 TC 안에서 확인한다(기준 파일이 비었거나 다른 커밋에서 뽑혔으면 판정하지 않고 실패한다).
> - 이동 대역: `window.location.assign` 을 `vi.fn()` 으로 바꿔 부른 인자와 횟수를 본다(jsdom 은 실제 이동을 하지 않는다). TC 마다 되돌린다.
> - GA4 대역: ADR-0024 `installGtagProbe({ consent, measurementId: 'G-TEST0000', callbackDelayMs })`. `calls` 가운데 첫 인자가 `'event'` 인 것만 이벤트로 센다(이하 `events()`). 이벤트 매개변수에서 gtag 제어 키(`transport_type`·`event_callback`·`event_timeout`)를 뺀 나머지를 「실은 값」 이라 부른다. TC 마다 `restore()` 한다. 측정 ID 는 시험 안 고정 값만 쓰고 환경 변수에 넣지 않는다(ADR-0055 7절).
> - 누름: 「보통 누름」 은 `fireEvent.click(link, { button: 0 })`(수정 키 없음)이다.
> - 머리 단언: 각 TC 가 쓰는 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값을 견주지 않는다(plan-qa-07).

## 3. 테스트 계획 2절 TC(원문)

> ### TC-ko-omikuji-2026-11-001 한국어 첫 화면에 「뽑기」 글자가 보이는 입구 링크가 하나 있고 대상이 /omikuji 이며 누르면 그리로 이동하고 한국어 뽑기 화면이 남은 횟수와 뽑기 동작을 그린다
> verifies: AC-ko-omikuji-2026-11-001; oracle: widget
>
> - 전제: jsdom. 첫 화면 렌더(`ko`). `installGtagProbe({ consent: 'denied', measurementId: 'G-TEST0000' })` 로 이벤트와 무관하게 이동만 본다. 이동 대역을 건다. 가짜 타이머.
> - 동작: (가) `render(await homePageElement('ko'))`. (나) `[data-ux-key="ENTRY"]` 를 보통 누름 한 번. (다) 화면을 비우고 앞 증분 계획 1절 「페이지 deps」 대로 뽑기 화면 라우트(`app/[locale]/omikuji/page.tsx`, ADR-0035 2.1)를 `locale: 'ko'` 로 그린다.
> - 관측 결과: (가) `[data-ux-key="ENTRY"]` 가 정확히 1개이고 그 요소가 `a` 이며 `getAttribute('href') === OMIKUJI` 이고 글자가 `LINK_TEXT` 와 같고 「뽑기」 를 담는다. `a[href="/omikuji"]` 가 문서 전체에 정확히 1개다. `[data-ux-key="LEAD"]` 가 정확히 1개이고 글자가 `LEAD_TEXT` 이며 링크(`a`)가 아니고 문서 순서에서 입구 링크보다 앞이다. 입구 링크는 문서 순서에서 `CARD_LIST` 요소보다 뒤에 있고 그 안에 있지 않다(UXDR-0051 2절). (나) `location.assign` 이 정확히 한 번 `OMIKUJI` 로 불린다. (다) `notFound` 가 불리지 않고 `REMAINING`·`SHAKE_START` 요소가 각각 1개다(남은 뽑기 셈과 뽑기 동작이 있는 화면).
> - 비고: 첫 화면은 `/` 와 `/ko` 가 같은 `page.tsx` 를 `ko` 로 그린다(ADR-0055 2.1, 확인 항목 2). 두 주소의 실제 응답 200 과 첫 화면 글자는 S6 스모크가 release.json `smoke` 두 줄(`/`·`/omikuji`, 이 TC 를 가리킨다)로 배포 판에서 본다. TASK-0a 가 두 주소가 다른 페이지를 그린다고 확인하면 이 TC 의 (가)를 두 진입점으로 한 번씩 돌린다.
>
> ### TC-ko-omikuji-2026-11-002 입구를 단 한국어 첫 화면의 기능 줄 셋과 주 행동은 변경 전 기준과 글자·링크 대상이 같고 링크 목록에는 /omikuji 하나만 늘며 입구는 채운 버튼 꼴이 아니다
> verifies: AC-ko-omikuji-2026-11-002; oracle: widget
>
> - 전제: jsdom. 기준 파일 머리 단언(1절 공통 규칙). 첫 화면 렌더(`ko`).
> - 동작: `now = await dumpHomeBaseline('ko')` 와 `base = readHomeBaseline().locales.ko` 를 견준다. 따로 `render(await homePageElement('ko'))` 해 입구 요소의 클래스를 읽는다.
> - 관측 결과: (1) `now.cards` 가 `base.cards` 와 순서까지 깊게 같다(Key·글자·`href`). `CARD_PERSONAL` 의 `href` 가 `BIRTH` 그대로다. (2) `now.readingCountPresent === base.readingCountPresent`. (3) `now.links` 에서 `base.links` 를 다중집합으로 빼면 정확히 `[OMIKUJI]` 하나가 남고, `base.links` 에서 `now.links` 를 빼면 빈 목록이다(없어지거나 바뀐 링크 0). (4) 입구 링크와 그 부모부터 입구 묶음(`LEAD` 와 `ENTRY` 를 함께 담는 가장 가까운 조상)까지의 클래스 낱말에 `bg-` 로 시작하는 낱말, `border` 로 시작하는 낱말, `shadow` 로 시작하는 낱말, `rounded-full` 이 하나도 없다(채움·테두리·그림자 없는 글자 링크, UXDR-0051 2절). 입구 링크의 클래스 문자열이 `CARD_PERSONAL` 요소의 클래스 문자열과 같지 않다.
> - 비고: 「주 행동 색의 채운 버튼으로 보이지 않는다」 의 화면 대조(장밋빛 채움이 화면에 늘지 않았는지)는 S5 화면 검토가 시안 PNG 와 배포 화면을 나란히 놓고 본다.
>
> ### TC-ko-omikuji-2026-11-003 입구 묶음에는 375px 에서 가로 넘침을 만드는 클래스가 없고 넘침을 막는 min-w-0 과 누르는 자리 높이 44 이상의 클래스가 있다
> verifies: AC-ko-omikuji-2026-11-003; oracle: widget
>
> - 전제: jsdom. 첫 화면 렌더(`ko`). 넘침 위험 낱말(테스트 안 독립 상수): 정규식 `RISK = /^(w-\[\d+px\]|min-w-\[\d+px\]|whitespace-nowrap|-m[xlr]?-|-translate-x-|translate-x-|overflow-x-scroll)/`, 높이 낱말 `TALL = ['min-h-11', 'min-h-[44px]', 'h-11', 'h-[44px]']`.
> - 동작: `render(await homePageElement('ko'))` 하고 입구 묶음(TC-002 (4)와 같은 조상)과 그 자손 전부의 `className` 을 낱말로 쪼갠다. 인라인 `style` 도 읽는다.
> - 관측 결과: (1) 묶음 요소의 클래스 낱말에 `min-w-0` 이 있다. (2) 묶음과 자손의 클래스 낱말 가운데 `RISK` 에 맞는 것이 0개이고 인라인 `style` 에 `width`·`min-width`·`white-space: nowrap`·음수 `margin` 이 0개다. (3) 입구 링크의 클래스 낱말에 `inline-flex` 와 `items-center` 가 있고 `TALL` 가운데 하나 이상이 있다. (4) 입구 링크 글자(`LINK_TEXT`, 12자)가 비어 있지 않다. 14px 글자 12자는 너비 44px 를 넘는다(ADR-0055 2.1 「약 150px」).
> - 비고: 실제 `scrollWidth <= innerWidth`(375·1280)는 S6 스모크, 입구 링크의 그려진 크기 44×44 이상은 S5 화면 검토가 잰다(1절). 브라우저 실행기가 확인되면 같은 기준으로 이 TC 에 측정을 더한다.
>
> ### TC-ko-omikuji-2026-11-004 영어 첫 화면에는 입구와 뽑기로 가는 링크가 없고 기능 줄·링크 대상이 변경 전 기준과 같다
> verifies: AC-ko-omikuji-2026-11-004; oracle: widget; baseline: green
>
> - 전제: jsdom. 기준 파일 머리 단언(1절 공통 규칙). 첫 화면 렌더(`en`).
> - 동작: `now = await dumpHomeBaseline('en')`, `base = readHomeBaseline().locales.en`. 따로 `render(await homePageElement('en'))`.
> - 관측 결과: (1) `now` 가 `base` 와 깊게 같다(`cards` 순서·Key·글자·`href`, `readingCountPresent`, `links` 순서까지). (2) 렌더한 문서에 `[data-ux-key="ENTRY"]`·`[data-ux-key="LEAD"]` 가 0개다. (3) `a[href]` 가운데 `href` 에 `omikuji` 를 담은 것이 0개다(`/omikuji`·`/ko/omikuji`·`/en/omikuji` 모두). (4) 문서 글자에 `LINK_TEXT` 와 `LEAD_TEXT` 가 없다.
>
> ### TC-ko-omikuji-2026-11-005 분석 쿠키에 동의한 방문자가 입구를 한 번 누르면 omikuji_entry_click 이 placement=home 하나만 싣고 정확히 한 번 나간 뒤 /omikuji 로 이동하며 첫 화면 보기 이벤트는 그대로 한 번 나간다
> verifies: AC-ko-omikuji-2026-11-005; oracle: widget; observes: EVT-ko-omikuji-2026-11-01, EVT-ko-omikuji-2026-11-09
>
> - 전제: jsdom. 가짜 타이머. 이동 대역. 개인 값 미끼(테스트 안 독립 상수): `document.cookie = 'omikuji_token=0123456789abcdef0123456789abcdef'`, `sessionStorage.setItem('omikuji:fresh', 'draw-7f3a')`, `localStorage.setItem('birth', '1990-05-17')`. 금지 패턴 `FORBID = [/[0-9a-f]{32}/, /draw-7f3a/, /1990/, /omikuji_token/]`.
> - 동작: (가) `probe = installGtagProbe({ consent: 'granted', measurementId: 'G-TEST0000' })` 뒤 `render(await homePageElement('ko'))` 하고 타이머를 비운다. (나) 입구 링크를 보통 누름 한 번 하고, 곧바로(이동 전) 한 번 더 보통 누름 한다. 타이머를 300ms 앞당긴다. (다) 새로 렌더하고 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST0000', callbackDelayMs: null })`(GA4 응답 없음)로 보통 누름 한 번 뒤 타이머를 300ms 앞당긴다.
> - 관측 결과: (가) 렌더 직후 `events()` 에 `home_view` 가 정확히 1건이고 실은 값이 `{ layout: 'dashboard' }` 다. (나) 누름 뒤 `events()` 가운데 이름이 `omikuji_entry_click` 인 것이 정확히 1건이고(두 번째 누름은 무시된다) 실은 값이 정확히 `{ placement: 'home' }` 이다. `home_card_click` 은 0건이다. `location.assign` 이 정확히 한 번 `OMIKUJI` 로 불렸다. `probe.calls` 전체를 `JSON.stringify` 한 글에 `FORBID` 의 어느 패턴도 맞지 않는다. (다) GA4 가 응답하지 않아도 `omikuji_entry_click` 1건이 기록되고 300ms 안에 `location.assign` 이 정확히 한 번 `OMIKUJI` 로 불린다.
>
> ### TC-ko-omikuji-2026-11-006 분석 쿠키를 거부했거나 아직 고르지 않은 방문자가 입구를 누르면 이벤트가 하나도 나가지 않고 기다림 없이 /omikuji 로 이동한다
> verifies: AC-ko-omikuji-2026-11-006; oracle: widget; observes: EVT-ko-omikuji-2026-11-01
>
> - 전제: jsdom. 가짜 타이머. 이동 대역. 동의 문맥 둘: `C = ['denied', null]`.
> - 동작: 문맥마다 `probe = installGtagProbe({ consent: c, measurementId: 'G-TEST0000' })`, `render(await homePageElement('ko'))`, 타이머를 비운 뒤 `before = events().length` 를 적고 입구 링크를 보통 누름 한 번 한다. 타이머는 앞당기지 않는다.
> - 관측 결과: 두 문맥 모두 (1) 누름 직후(타이머 0ms) `location.assign` 이 정확히 한 번 `OMIKUJI` 로 불렸다. (2) `events().length === before` 이고 `events()` 가운데 이름이 `omikuji_entry_click` 인 것이 0건이다. (3) 누름 뒤 문서에 `role="dialog"`·`role="progressbar"`·`aria-busy="true"` 요소가 새로 생기지 않았다(이동을 막거나 늦추는 표시 없음). `null` 문맥에서 페이지 줄에 든 이벤트는 문서와 함께 버려지므로(ADR-0055 2.2) 이 TC 는 이동 시점까지의 전송만 본다.
>
> ### TC-ko-omikuji-2026-11-007 운영 사이트에서 동의하고 첫 화면 입구로 들어가 한 번 뽑고 이미지를 저장하면 뽑기 이벤트 다섯이 운영 GA4 속성에 보이고 grade 가 화면의 단계와 같다
> verifies: AC-ko-omikuji-2026-11-007; oracle: device_manual; observes: EVT-ko-omikuji-2026-11-01, EVT-ko-omikuji-2026-11-02, EVT-ko-omikuji-2026-11-03, EVT-ko-omikuji-2026-11-04, EVT-ko-omikuji-2026-11-05; web-path: /,/omikuji; phase: post_deploy
>
> - 전제: 이 에픽 판이 S6 로 운영(crossfate.app)에 반영됐고 배포 리포트의 측정 ID 칸이 비어 있지 않다. 그날 그 브라우저로 뽑은 횟수가 3회 미만이다. 운영 GA4 속성의 DebugView(브라우저 GA 디버그 확장을 켠다)나 실시간 보고를 연다.
> - 동작: 새 브라우저 창에서 https://crossfate.app/ 을 열고 동의 띠의 허용을 누른다. 기능 줄 아래 「흔들어 오늘의 운세 뽑기」 를 누른다. 뽑기 화면에서 흔들거나 꾹 눌러 한 번 뽑는다. 결과 화면을 끝까지 내리며 「이미지로 저장」 을 누른다. 결과가 흉(소흉·중흉·대흉)이면 본편 길이 없어 `omikuji_saju_cta_view` 가 나지 않으므로 길·보통이 나올 때까지 같은 날 남은 횟수 안에서 다시 뽑는다(세 번 모두 흉이면 다음 날 다시 한다).
> - 관측 결과: DebugView 나 실시간 보고에 `omikuji_entry_click`(`placement=home`)·`omikuji_draw`·`omikuji_share_view`·`omikuji_share`·`omikuji_saju_cta_view` 가 각각 1건 이상 보인다. 저장한 그 결과의 `omikuji_draw` `grade` 값이 결과 화면 단계 이름과 같다(`daeun`=대운, `jungun`=중운, `soun`=소운, `botong`=보통, `sohyung`=소흉, `junghyung`=중흉, `daehyung`=대흉). 이벤트 매개변수에 생년월일·소원·토큰·뽑기 ID 가 보이지 않는다. 결과와 날짜·시각·브라우저를 서명에 적는다.
>
> ### TC-ko-omikuji-2026-11-008 운영 빌드의 측정 ID 검사는 없거나 꼴이 틀린 값을 값 없이 거부하고 맞는 값을 돌려주며 산출물에 그 ID 가 있는지 가린다
> verifies: AC-ko-omikuji-2026-11-007; oracle: integration
>
> - 전제: Node 환경. measurement-id-check.ts 에서 `assertReleaseMeasurementId`·`bundleHasMeasurementId`·`ReleaseBuildEnvError` 를, ADR-0043 의 모듈에서 `REQUIRED_BUILD_ENV` 를 import 한다. 시험 값(독립 상수): `GOOD = 'G-TEST0000'`, `BAD = 'UA-12345-1'`. `process.env.GA4_MEASUREMENT_ID` 를 읽지 않는다(인자로만 넘긴다). `node:fs` 로 `os.tmpdir()` 아래 임시 디렉터리 둘을 만든다: `withId/static/chunks/app.js`(내용에 `GOOD` 을 담은 한 줄), `withoutId/static/chunks/app.js`(내용 `console.log(1)`).
> - 동작: (가) `assertReleaseMeasurementId({})`, `assertReleaseMeasurementId({ GA4_MEASUREMENT_ID: '' })`, `assertReleaseMeasurementId({ GA4_MEASUREMENT_ID: BAD })`, `assertReleaseMeasurementId({ GA4_MEASUREMENT_ID: GOOD })`. (나) `await bundleHasMeasurementId(withId, GOOD)`, `await bundleHasMeasurementId(withoutId, GOOD)`.
> - 관측 결과: (가) 앞 둘은 `ReleaseBuildEnvError` 를 던지고 `variable === 'GA4_MEASUREMENT_ID'`, `reason === 'missing'` 이다. 셋째는 같은 오류에 `reason === 'malformed'` 이고 `message` 에 `BAD` 가 들어 있지 않다. 넷째는 던지지 않고 `GOOD` 을 돌려준다. `REQUIRED_BUILD_ENV` 에 `'GA4_MEASUREMENT_ID'` 가 있다. (나) 첫째 `true`, 둘째 `false`. 시험이 끝나면 임시 디렉터리를 지운다.
> - 비고: `release:build` 가 이 둘을 빌드 앞뒤로 부르는지는 S6 배포의 「빌드」 단계가 운영 환경에서 실제로 막는지로 드러난다(ADR-0055 2.3). 로컬·CI 빌드(`pnpm build`)는 측정 ID 없이 통과해야 하고 그것은 CIC-0001 의 5 가 본다.
>
> ### TC-ko-omikuji-2026-11-009 뽑기 계보 앞 증분 인수 시험 디렉터리를 한 번 돌리면 실패와 로딩 실패가 0건이고 판정 지표가 기대는 뽑기·공유·본편·결제 이벤트 시험이 통과한 쪽에 있다
> verifies: AC-ko-omikuji-2026-11-007; oracle: integration; observes: EVT-ko-omikuji-2026-11-02, EVT-ko-omikuji-2026-11-03, EVT-ko-omikuji-2026-11-04, EVT-ko-omikuji-2026-11-05, EVT-ko-omikuji-2026-11-06, EVT-ko-omikuji-2026-11-07, EVT-ko-omikuji-2026-11-08; baseline: green
>
> - 전제: Node 환경. ADR-0052 acceptance-run.ts 에서 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` 을 import 한다. `DIRS = ['test/acceptance/epic-20261119-i2']`(테스트 안 독립 상수). 이벤트 시험 앞머리 `WATCH = ['TC-epic-20261119-i2-003', 'TC-epic-20261119-i2-005', 'TC-epic-20261119-i2-007', 'TC-epic-20261119-i2-010']`(앞 증분 계획에서 차례로 `omikuji_draw`, `omikuji_share_view`·`omikuji_share`, `checkout_view`·`purchase_button_click`, `omikuji_saju_cta_view`·`omikuji_saju_cta_click` 이 정해진 키·값으로 나는지 보는 TC 다). 먼저 `process.env.OMIKUJI_NESTED_RUN` 이 비어 있고 `OMIKUJI_ACCEPTANCE_BASELINE` 에 `DIRS` 의 키가 있으며 값이 1 이상의 정수인지 본다. 시험 제한 시간은 330000ms 다. `node:fs` 로 저장소 루트의 `test/acceptance/epic-20261119-i2/` 아래 `.ts`·`.tsx` 파일 텍스트를 읽는다.
> - 동작: (가) `run = await runAcceptanceDirs(DIRS, { timeoutMs: 300000 })` 를 한 번 부른다. (나) 읽은 파일 텍스트에서 `WATCH` 의 각 앞머리가 나오는 횟수를 센다.
> - 관측 결과: (가) `run.perDir` 의 키가 정확히 `DIRS` 이고 `failed` 0, `failedFiles` 0 이며 `total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 의 그 디렉터리 값 이상이다. `run.failedNames` 가 빈 배열이다. (나) `WATCH` 의 각 앞머리가 파일 텍스트에 1번 이상 나오고 `run.failedNames`·`run.skippedNames` 에 그 앞머리로 시작하는 이름이 0개다. 어긋나면 실패 메시지에 `failedNames`·`skippedNames` 를 낸다.

## 4. 테스트 계획 4·5절(원문)

> - 테스트 루트: `integration_test/`(이 에픽 인수 시험 `integration_test/acceptance/ko-omikuji-2026-11/`)와 앞 증분 `test/`. Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`)와 같다.
> - 실행 명령: CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`(ADR-0055 7절). 이 디렉터리의 자동 TC 는 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
> - 환경: vitest, jsdom(TC-001~006), Node(TC-008·009). 네트워크·운영 GA4·운영 D1 을 쓰지 않는다. `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 환경에 넣지 않는다. 측정 ID 는 시험 안 `G-TEST0000` 만 쓴다.
> - TC-009 는 자식 vitest 를 띄워 300초까지 걸린다. 시험 제한 시간 330000ms 를 그 TC 에만 준다.

> - epic-20261102·epic-20261104 첫 화면 인수 시험: 소개 제목·결과 수 줄·기능 줄 목록(`CARD_LIST` 안 항목 셋)의 순서와 개수를 견준다. 입구를 목록 밖 다음 형제로 두는 결정(ADR-0055 2.1)이 이것을 지킨다. TC-002·004 가 기준 파일로 같은 사실을 다시 본다.
> - `home_card_click` 의 값 셋(`personal|group|match`)과 `home_view` 를 보는 앞 시험: 입구가 `home_card_click` 을 보내지 않아야 그대로다(TC-005 (나)).
> - 뽑기 계보 인수 시험(`test/acceptance/omikuji-draw*`·`epic-20261119*`): 이 증분은 뽑기·결과 화면을 바꾸지 않는다. TC-009 가 그 가운데 판정 이벤트 시험 디렉터리를 돌린다.
> - 이벤트 허용 표(`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`)를 글자로 견주는 기존 시험: 구현 task 가 `omikuji_entry_click` 한 줄만 더한다(ADR-0055 2.4). 다른 이벤트의 키·값이 넓어지면 그 시험이 막는다.
> - 한국어 문구 검사(ADR-0019): 입구 문구 둘이 출처에 들어가 CIC-0001 에서 해요체·금지 표현 검사를 받는다.

## 5. baseline 까닭(테스트 계획 N절 원문)

> - `baseline: green` 까닭: TC-004 는 영어 첫 화면이 변경 전과 같은지 보는 TC 라 기준 파일을 뽑은 커밋 B 에서 이미 green 이다. TC-009 는 앞 증분 인수 시험이 지금도 통과하는지 보는 TC 라 쓰자마자 green 이다. 나머지는 입구·이벤트·측정 ID 검사가 생겨야 green 이 된다(TC-002 는 (3)의 `/omikuji` 한 줄과 (4)의 입구 요소가 있어야 한다).

## 6. S4a 가 정한 작성 규칙

- 파일: TC 하나에 파일 하나다. `tc-001-entry.test.tsx`·`tc-002-baseline.test.tsx`·`tc-003-overflow.test.tsx`·`tc-004-english.test.tsx`·`tc-005-consent-granted.test.tsx`·`tc-006-consent-off.test.tsx`(jsdom), `tc-008-measurement-id.test.ts`·`tc-009-prior-omikuji.test.ts`(node). 이름은 바꿔도 되지만 디렉터리는 `integration_test/acceptance/ko-omikuji-2026-11/` 이다.
- 입구 요소를 찾는 TC(001·002·003·005·006)는 요소를 쓰기 전에 `expect(el).not.toBeNull()` 꼴 단언을 먼저 둔다. TASK-0a 스텁 판에서 입구가 없어 `TypeError` 로 서지 않고 assertion 으로 서게 하려는 것이다.
- TC-008 은 `assertReleaseMeasurementId` 가 던지지 않으면 `expect(() => ...).toThrow(ReleaseBuildEnvError)` 단언으로 실패해야 한다. 스텁은 `''` 을 돌려준다(`context/TASK-0a.md` 4절).
- 기준 파일 B: `git merge-base epic/ko-omikuji-2026-11 origin/main` 이다. B 를 `git worktree add` 로 꺼내 `home-baseline.ts` 와 덤프 진입 파일을 추적하지 않는 파일로 복사해 돌리고, 결과 `home-baseline.json` 만 task 브랜치로 옮긴 뒤 B worktree 를 지운다(앞 에픽 result-expectation-gap-2 TASK-0a batch 3 과 같은 길). `sourceCommit` 칸에 B 의 40자 sha 를 적는다.
- 덤프 진입: 결과 수를 `vi.mock` 으로 null 로 고정해야 하므로 덤프는 vitest 안에서 돈다. 덤프 진입 파일은 B worktree 에만 추적하지 않는 파일로 두고 task 브랜치에는 커밋하지 않는다. 커밋하면 CIC-0002 가 그 파일을 시험으로 줍는다. 진입 꼴은 워커가 정하고 `impl/TASK-0d.md` 「판정 요약」 에 적는다. 명령 앞에 환경값 접두(`VAR=값 cmd`)를 쓰지 않는다.
- TC-003 브라우저 측정: `impl/TASK-0a.md` 확인 6 이 첫 화면 `/` 을 폭별로 잴 수 있는 기존 도움을 적었으면 그 도움으로 폭 375·1280 의 `scrollWidth <= innerWidth` 와 입구 링크 rect 44×44 이상을 TC-003 에 더한다. 「없음」 이면 클래스 낱말 검사만 두고 판정 요약에 적는다. 기준은 바꾸지 않는다.
- env 시험: `integration_test/acceptance/ko-omikuji-2026-11/env.test.ts`(node)와 `env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다. vitest 가 이 디렉터리를 CIC-0002 명령으로 줍는지, `homePageElement`·`installGtagProbe`·뽑기 라우트·`runAcceptanceDirs`·6절 심볼을 import 할 수 있는지, `server-only`·`next/server` 대체가 서는지 본다. 앞 에픽 `integration_test/acceptance/*/env.test.ts` 꼴을 따른다.
