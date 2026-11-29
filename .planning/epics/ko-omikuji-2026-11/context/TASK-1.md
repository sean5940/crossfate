# context TASK-1 — ADR-0055 2·7절, 화면 명세 입구 꼴, 분석 명세 EVT-01 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 설계 원문 사본이다. TC 원문은 `context/TASK-0d.md` 2·3절(같은 테스트 계획 blob)이고 6절 시그니처는 `context/TASK-0a.md` 3절이다. 정본은 Product 쪽이고 아래 해시로 낡았는지 대조한다.

## 1. 출처

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0055-home-omikuji-entry-and-ga4-release.md | e78a672a94fa867a5e6c182b885b5e72d52e2aa5 |
| decisions/uxdr/0051-home-omikuji-entry.md | 4fd0baff6cd769981829fff7454f0b8d2e76b29d |
| epics/ko-omikuji-2026-11/ux/screens/UX-ko-omikuji-2026-11-01.md | ab5c4b39f39dc57cd453353a4f4107f0d318c8ca |
| epics/ko-omikuji-2026-11/analytics-spec.md | eeb905d540245ac936703e68daf653fdb645c552 |
| epics/ko-omikuji-2026-11/release.json | f0cae603540cb257539554b3dbef835820d1041f |
| epics/ko-omikuji-2026-11/test-plan.md | 5f487794df3ab8ec82940ec947d623fbcbbdb150 |

## 2. ADR-0055 2.1 입구 자리와 꼴(원문)

> - 자리: `HomeDashboard` 의 문서 순서 끝, `card_list`(`ul`) 바로 다음에 `<HomeOmikujiEntry locale />` 를 둔다. `HomeDashboard` 뒤에 오는 페이지의 아래쪽 요소(해설 글·유형 링크·FAQ)보다 앞이다. `intro_title`·`intro_lead`·`reading_count`·`card_list` 와 그 안 요소의 순서·개수·문구·Key·주소는 바꾸지 않는다(AC-002, UXDR-0051 2절). `card_list` 의 항목 수가 셋 그대로라 앞 에픽 첫 화면 시험이 견주는 목록이 바뀌지 않는다.
> - 로캘: `HOME_OMIKUJI_ENTRY_LOCALES = ['ko']`. `homeOmikujiEntryHref(locale)` 가 `ko` 면 `omikujiPath()`(`/omikuji`), 그 밖이면 null 이다. null 이면 `HomeOmikujiEntry` 는 아무것도 그리지 않는다. 그래서 영어 첫 화면(`/en`)에는 입구 안내·입구 링크와 `/omikuji` 로 가는 링크가 0개다(AC-004). 뽑기 라우트가 `ko` 만 그려 영어 링크를 만들면 404 이기도 하다.
> - 링크 대상: 접두 없는 `/omikuji` 하나다. `/ko` 로 들어온 첫 화면에서도 같은 값이다. ADR-0021·0022 의 한국어 공개 경로 규칙과 사이트맵·대표 주소가 접두 없는 주소라 검색 로봇이 따라갈 주소도 그것이어야 한다(PRD 5절). `/ko/omikuji` 도 200 이라 어느 쪽이든 AC-001 은 서지만 한 값으로 정한다. 화면 명세 1절이 「지금 코드가 `/ko/…` 꼴 공용 함수를 쓰면 그 꼴」 을 허락했으나 `omikujiPath()` 가 이미 그 공용 함수다.
> - 모양: 화면 명세 1절 그대로다. 안내 `p`(Key `omikuji_entry_lead`, 본문 14px·muted·`word-break: keep-all`) 아래 링크 `a`(Key `omikuji_entry`, gold 글자 14px 700·밑줄 4px 띄움·`inline-flex items-center` 에 높이 44 는 단계 밖 임의 값 대신 Tailwind 단계 클래스 `min-h-11`). 채움·테두리·그림자·화살표·아이콘·배지가 없다. 새 색·크기 토큰이 없고 DESIGN.md 의 `entry-link` 와 Components 「보조 진입 링크」 클래스를 다시 쓴다(UXDR-0021 첫 사용 컴포넌트가 있으면 그것을 쓰고 없으면 같은 클래스를 이 컴포넌트에 둔다, TASK-0a 확인 항목 3). 고정 px 폭·음수 margin·`nowrap` 이 없고 묶음에 `min-w-0` 이라 375px 에서 가로 넘침이 없다(AC-003). 링크 글자 폭(약 150px)과 높이 44 로 누르는 자리가 가로·세로 44 이상이다.
> - 문구: 새 상수 `HOME_OMIKUJI_ENTRY_COPY_KO = { lead: '생년월일 없이, 폰을 흔들어 하루 세 번 뽑는 오늘의 운세도 있어요.', link: '흔들어 오늘의 운세 뽑기' }` 를 `apps/web/i18n/ko/` 의 `homeOmikujiEntry.*` 키로 둔다(UX-ko-omikuji-2026-11-01 3절). 링크 글자에 「뽑기」 가 있다(AC-001). 영어 문구는 두지 않는다. `HomeMessages` 타입과 `HOME_MESSAGES_KO`·`HOME_MESSAGES_EN` 에는 칸을 더하지 않는다. 그 값을 통째로 견주는 기존 시험(`toEqual` 류)이 있으면 깨지지 않게 하려는 것이다(design-engineer-03). 한국어 문구 검사(ADR-0019 `listKoreanScreenSentences` 출처)에 이 상수를 더한다.
> - 포커스·Tab 순서: 사이트 공통 포커스 고리를 받고 `outline-none` 을 걸지 않는다. 문서 순서라 기능 줄 셋 다음이다.
> - 서버 렌더: `HomeOmikujiEntry` 는 훅이 없는 서버 컴포넌트이고 그 안 링크만 클라이언트다. 처음 HTML 에 `<a href="/omikuji">` 가 있어 자바스크립트 없이도 이동하고 로봇이 따라간다.

## 3. ADR-0055 2.2 입구 클릭 이벤트(원문)

> - 이름과 매개변수: `omikuji_entry_click`, 매개변수 `placement` 하나, 값은 `home` 하나뿐이다. PRD 4절의 이름 그대로다. `AnalyticsEventParamMap` 에 `omikuji_entry_click: { placement: 'home' }`, `ANALYTICS_EVENT_PARAMS` 에 `['placement']`, `ANALYTICS_EVENT_PARAM_VALUES` 에 `{ placement: ['home'] }` 를 더한다. 이벤트별 값 표라 다른 이벤트의 값 셋을 넓히지 않는다. 허용 키가 하나라 생년월일·소원·뽑기 토큰·뽑기 ID·공유 ID 를 실을 자리가 없다(AC-005). 기존 이벤트의 키와 값은 그대로다.
> - 보내는 길: `HomeOmikujiEntryLink` 는 `HomeCardLink`(ADR-0023)와 같은 꼴이다. 왼쪽 단추이고 수정 키(Ctrl·Meta·Shift·Alt)가 없는 누름이면 `preventDefault` 하고 `trackEventThen('omikuji_entry_click', { placement: 'home' }, () => window.location.assign(href))`. 그 밖(새 탭 열기 등)은 가로채지 않고 기본 동작에 맡겨 이벤트를 보내지 않는다. `home_card_click` 은 보내지 않는다(기능 줄 값 셋이 섞이지 않게, UX-ko-omikuji-2026-11-01 1절).
> - 동의(ADR-0024 2.4 그대로): `granted` 이고 gtag 가 있으면 `transport_type: 'beacon'` 으로 보내고 `event_callback` 이나 300ms 가운데 먼저 오는 때 이동한다. 누름 한 번에 한 번이다(AC-005). 동의가 null(고르지 않음)이면 그 페이지 줄에 넣고 바로 이동하므로 줄은 문서와 함께 사라져 0건이다. `denied`·측정 ID 없음·gtag 없음·예외면 보내지 않고 바로 이동한다(AC-006). 어느 경우든 이동을 막거나 늦추는 표시가 없다.
> - 두 번 누름: `trackEventThen` 이 `next` 를 한 번만 부르지만 300ms 안에 다시 누르면 이벤트가 둘이 될 수 있다. 링크는 넘기는 중이면 두 번째 누름을 무시한다(컴포넌트 안 ref 하나). AC-005 의 「정확히 한 번」 을 지킨다.

## 4. ADR-0055 2.3 운영 빌드의 측정 ID(원문)

> - `release:build`(ADR-0043 2.9)가 빌드 직전에 `assertReleaseMeasurementId(env)` 를 부른다. `GA4_MEASUREMENT_ID` 가 없거나 `measurementIdFromEnv` 꼴이 아니면 「빌드」 단계 실패(종료 1)이고 메시지는 변수 이름만 싣고 값을 싣지 않는다. `REQUIRED_BUILD_ENV` 에 `GA4_MEASUREMENT_ID` 가 이미 있으면 꼴 검사만 더하고, 없으면 이름을 더한다(TASK-0a 확인 항목 4). 로컬·시험·CI 빌드(`cf:build`, `pnpm build`)에는 걸지 않는다. 그 빌드는 측정 ID 없이 GA4 가 꺼진 것이 정상이다(ADR-0024 2.1).
> - 빌드 산출물 확인: `release:build` 는 빌드 뒤 클라이언트 산출물에 그 측정 ID 문자열이 들었는지 `bundleHasMeasurementId(outputDir, id)` 로 보고 없으면 같은 「빌드」 실패다. `next.config` 의 `env` 주입이 판을 따라 빠지는 경우를 잡는다. 값은 비교에만 쓰고 기록하지 않는다.
> - CSP: 사이트에 CSP 가 있으면 ADR-0024 2.1 의 GA4 도메인이 `script-src`·`connect-src` 에 있는지 TASK-0a 가 본다(확인 항목 5). 빠졌으면 더하는 일이 이 증분 범위다(PRD N절 「이벤트가 나가지 않는 원인이 확인되면 고치는 일」).
> - 운영 확인은 시험 밖이다: 배포 뒤 운영자가 crossfate.app 에서 동의 → 첫 화면 입구 → 한 번 뽑기 → 「이미지로 저장」 을 하고 GA4 DebugView·실시간 보고에서 이벤트 다섯과 `grade` 를 본다(AC-007, 테스트 계획의 `phase: post_deploy` TC). 미리보기 배포는 측정 ID 가 같아 운영 속성에 이벤트가 섞이므로 미리보기 스모크는 GA4 이벤트를 세지 않고 화면만 본다(ADR-0043 그대로).

## 5. ADR-0055 2.4 시험이 기대는 것(원문 발췌)

> - 응답 타입에 필수 칸을 더하지 않는다. 새 심볼과 이벤트 표 한 줄, 첫 화면 DOM 요소 둘이 는다. 첫 화면 HTML 을 통째로 견주는 기존 시험(스냅숏 등)이 있으면 입구를 더하는 구현 task 가 같은 커밋에서 그 기대값에 두 요소만 더한다. 기능 줄 글자·순서 기대값은 고치지 않는다. 이벤트 이름 목록을 글자로 견주는 시험이 있으면 같은 task 가 `omikuji_entry_click` 하나를 더한다(ADR-0035 2.10 과 같은 처리). TASK-0a 가 그런 시험을 찾아 그 task 범위에 적는다.

## 6. ADR-0055 2.5 배포(원문 발췌)

> - 대상: `cloudflare-workers`. … 빌드 명령·출력 디렉터리·서비스 이름·사이트는 epic-20261116-i4·result-expectation-gap-2 release.json 과 같다(`corepack pnpm --filter @crossfate/web release:build`, `apps/web/.open-next`, 「교차운세」, `crossfate`). … D1 이관이 없다(`db_migrations` 빈 목록).
> - 스모크: 한국어 첫 화면 `/`(입구 링크 글자 「흔들어 오늘의 운세 뽑기」)와 뽑기 화면 `/omikuji`(제목 「흔들어 뽑는 오늘의 운세」). 첫 화면이 검색이 들어올 첫 페이지다(design-infra-09).
> - 검색 노출: 첫 화면과 뽑기 화면은 Next.js 서버 렌더라 본문과 입구 `<a href>` 가 HTML 에 있다(ADR-0023·0035). 메타·Open Graph·schema.org·sitemap.xml·robots.txt·llms.txt 는 기존 앱 코드(공개 페이지 등록표, ADR-0009)가 만들고 이 증분이 바꾸지 않는다(PRD 5절).

## 7. ADR-0055 7절 CIC-0001 명령(원문 발췌)

> 1. `corepack pnpm install --frozen-lockfile --prefer-offline`
> 2. `corepack pnpm test --exclude '**/acceptance/**'`
> 3. `corepack pnpm typecheck`
> 4. `corepack pnpm --filter @crossfate/web lint`
> 5. `corepack pnpm build`
>
> - 이 증분에서 덮는 것: 6절 필수 게이트 시험 셋이 2 에서 돈다. 입구 이벤트 매개변수가 허용 셋 밖이거나, 영어에서 입구 주소가 나오거나, 운영 빌드 측정 ID 검사가 빠지면 병합이 막힌다. ADR-0019 문체 검사가 입구 문구 둘을 본다. 3 이 이벤트 표와 새 타입을 본다. 5 는 측정 ID 없이 빌드해도 통과해야 한다(검사는 `release:build` 에만 건다).
> - `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 두 job 환경에 넣지 않는다. 측정 ID 검사 시험은 시험 안 고정 값(`G-TEST0000`)을 인자로 넘긴다. CI 를 green 으로 만들려고 키나 자리값을 넣지 않는다.

## 8. 화면 명세 UX-ko-omikuji-2026-11-01 1절 입구 묶음 꼴(원문)

> - 입구 안내: 본문 서체 14px, 행간 1.6, muted 색(ink 위 5.50:1), `word-break: keep-all`. 링크가 아니다.
> - 입구 링크: `<a href>` 보통 링크 하나. gold 글자(ink 위 4.91:1) 14px 700, 밑줄(4px 띄움), 채움·테두리·그림자 없음. `display: inline-flex; align-items: center; min-height: 44px` 로 누르는 자리 높이가 44 이상이고 글자 폭(약 150px)이 너비라 가로도 44 이상이다(AC-ko-omikuji-2026-11-003). 끝 화살표·아이콘·배지(「NEW」 등)를 두지 않는다.
> - 입구 묶음 위 여백 24(기능 줄 묶음 아래 선에서), 안내와 링크 사이 여백 0(링크의 44 높이가 숨 쉴 자리를 준다), 묶음 아래 여백 20 뒤에 기존 아래쪽 요소가 온다.
> - 장밋빛 채움(gold 배경)은 이 묶음 어디에도 없다. 그래서 입구는 주 행동 버튼과 같은 강조 단계로 보이지 않는다(AC-ko-omikuji-2026-11-002, DESIGN.md 화면 규칙 2). 기능 줄 셋보다도 작게 보인다(이름 17px 제목 서체 대신 14px 본문 서체 링크).
> - 포커스: 사이트 공통 고리(gold-soft 2px, 2px 띄움)를 그대로 받는다. `outline-none` 을 걸지 않는다. Tab 순서는 문서 순서라 기능 줄 셋(과 주 버튼) 다음이다.
> - 이 묶음은 새 색·새 서체·새 크기를 쓰지 않는다. 모두 DESIGN.md 에 있는 토큰이다.

> 폭 375: 한 단이다. 안내 한 줄은 두 줄로 접힐 수 있고 어절 단위로 접힌다(`keep-all`). 링크 글자는 한 줄이다. 입구 묶음 때문에 가로 넘침이 생기지 않는다: 고정 px 폭·음수 margin·`white-space: nowrap` 을 쓰지 않고 묶음은 `min-width: 0` 이다(AC-ko-omikuji-2026-11-003).

## 9. 분석 명세 EVT-ko-omikuji-2026-11-01(원문)

> ### EVT-ko-omikuji-2026-11-01 한국어 첫 화면의 뽑기 입구를 눌렀다
> instruments: MET-ko-omikuji-2026-11-05; event-name: omikuji_entry_click; trigger-path: /; trigger: click:[data-ux-key="ux.ko_omikuji_2026_11.01.omikuji_entry"]; conversion: false; collects: ga4_cookie
>
> 매개변수: `placement` = `home`. 다른 키를 싣지 않는다.
> 세는 시점: 입구 링크를 수정 키 없이 왼쪽 단추로 누를 때 한 번. `trackEventThen` 으로 넘긴 뒤 뽑기 화면(`/omikuji`)으로 이동한다(ADR-0055 2.2). 동의하지 않았으면(거부·아직 고르지 않음) 나지 않고 이동만 한다. 새 탭 열기 누름에는 나지 않는다. `home_card_click` 은 함께 나지 않는다. 영어 첫 화면에는 입구가 없어 나지 않는다.

## 10. S4a 가 정한 구현 메모

- 시험 클래스 조건(TC-002 (4)·TC-003): 입구 묶음 요소부터 링크까지 클래스 낱말에 `bg-*`·`border*`·`shadow*`·`rounded-full` 이 없어야 한다. 위 여백은 `mt-6` 처럼 여백 클래스로 두고 `border-t` 를 쓰지 않는다. 묶음에 `min-w-0`, 링크에 `inline-flex items-center min-h-11` 이 있어야 한다. 안내 `p` 의 `keep-all` 은 이 저장소가 쓰는 `break-keep` 클래스로 둔다.
- 위 꼴과 맞는 기존 클래스 문자열(`LuckDeepEntry.tsx`): `inline-flex min-h-11 items-center self-start text-sm font-bold break-keep text-[var(--color-gold)] underline underline-offset-4`.
- `build.mjs` 는 TS 없는 순수 Node 다. `measurement-id-check.ts` 는 `@/` 별칭 대신 상대 경로로 `lib/analytics/measurement-id.ts` 를 불러와야 `node --experimental-strip-types` 로 돈다(`release:run` 이 같은 꼴이다). 검사를 `build.mjs` 안에 둘지, `build.mjs` 가 strip-types 자식 프로세스로 부를지는 워커가 정하고 「판정 요약」 에 적는다. 검사 자리는 하나다.
- 측정 ID 검사는 `install` 단계보다 앞에 둔다. 값이 없으면 설치·빌드를 돌기 전에 멈춘다.
