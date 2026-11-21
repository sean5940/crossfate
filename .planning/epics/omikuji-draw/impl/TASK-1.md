<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: omikuji-draw
task-id: TASK-1
input-docs:
  - .planning/epics/omikuji-draw/brief.md
  - .planning/epics/omikuji-draw/tasks/TASK-1.md
  - .planning/epics/omikuji-draw/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 서버 발급(이관·D1·파일 저장소·확률표 난수·방문 구분·발급 API·토큰 쿠키)과 뽑기 화면 `/omikuji` 및 등록표·처리방침 항목

## 판정 요약

- 만드는 것: 스텁 열두 파일을 실제 구현으로 채운다. 새 파일 열두 개(이관 하나·훅 둘·단위 시험 아홉)를 더하고 비스텁 파일 일곱(등록표·llms.txt·시험 셋·처리방침 JSON·legal 시험)을 고친다. batch 열 개이고 화면 batch 는 7·8 이다. 새 화면 컨테이너는 라우트 하나다(1절 A1).
- 프로젝트 DESIGN.md: brief 4.4 「프로젝트 DESIGN.md」 절이 있다(색·서체·단계 토큰·Components 의 흔들기 게이지 항목 포함). Source 에는 `DESIGN.md` 파일이 없다(Glob 0건). 그래서 화면 batch 7·8 은 brief 4.4 를 DESIGN.md 로 쓴다. 이 에픽 화면 명세는 brief 4.1(UX-omikuji-draw-01)에 있어 「S3 승인 묶음에 이 에픽의 화면 명세가 없다」 문구는 해당하지 않는다.
- 지금 판정할 것(task·ADR 과 다르게 가는 결정 다섯):
  1. `server/seo/llms-txt.ts` 필터에 `omikuji` 제외 한 줄을 더한다. task 2절은 「llms.txt 는 고치지 않는다」이지만 지금 필터는 `legal`·`type_index` 만 빼서 새 항목이 llms.txt 에 실린다. 그러면 ADR 2.1 「llms.txt 에 담지 않는다」와 인수 TC-seo-geo-aeo-018(링크 수에서 뽑기 화면을 뺀다)이 깨진다.
  2. 처리방침은 새 판 절차(새 판 파일·개정일·이전 판 접힘)를 쓰지 않고 지금 판 「쿠키와 방문 통계」 조항에 문단을 더한다. ADR 2.9 가 가정한 새 판 파일이 이 저장소에 없다(판은 `KR.ko.json` 한 파일의 `updatedAt`·`previous`). 시행일은 운영 배포일이라 지금 못 정한다. task N절 대체안과 같다. 글은 ADR 2.9 해요체 원문 대신 합니다체로 쓴다(약관 본문 규약: `docs/conventions.md` 해요체 항목과 `haeyo.ts` 의 `LEGAL_BODY_SOURCES`). 조항 수가 14 그대로라 `clauseCount`·`insertBefore` 는 건드리지 않는다.
  3. `postDraw` 에 세 번째 선택 인자 `endpoint` 를 더한다(앞 두 인자는 ADR 6절 그대로). 패널 props 의 `endpoint` 가 갈 곳이 ADR 시그니처에 없다. 클라이언트 모듈이 `handle-draw.ts` 의 값을 import 하면 문구 풀 21편이 클라이언트 번들에 딸려 온다.
  4. D1 SQL 은 `?1..?7` 대신 익명 `?` 를 쓴다(문장 구조는 ADR 2.3 그대로이고 `?3`·`?4` 자리는 값을 되풀이해 묶는다). 이 로컬 Node 는 22.19 라 번호 자리표시를 못 묶는다(`.nvmrc` 는 22.23.4). 기존 `d1-reaction-store.ts` 도 익명 `?` 다.
  5. 파일 저장소는 `store.json` 이 아니라 같은 디렉터리의 `omikuji-draws.json` 에 쓴다. `loadFileDb` 는 모르는 칸을 버린다. `store.json` 에 칸을 얹으면 결과·구매 저장소의 다음 쓰기가 발급 기록을 지운다. TASK-0a (마)가 TASK-1 에 맡긴 결정이다.
- 남은 위험: 처리방침 시행일과 이전 판은 아래 미결 사안이다. 이관 번호 0010 은 머지 직전 `origin/main` 에서 다시 본다. TC-016 실기기 확인은 S5 사람 서명이고 이 task 는 PR 본문에 상수와 확인 순서를 적는 데까지다(V5). 로컬에서 `opennextjs-cloudflare build` 나 `cf:preview` 를 돌리면 `.open-next` 사본 시험이 게이트를 거짓 red 로 만든다(5절 R6). `verify_gate_mapping.py omikuji-draw TASK-1` 은 `GATE_MAPPING=red` 다. task 의 V1~V3·V5 줄이 `V1 [widget]:` 꼴이라 스크립트 정규식(`V4:` 꼴만)이 V4 하나만 읽고 나머지를 「task 에 없는 V」로 센다. 4절은 V1~V5 를 모두 배정했다. task 파일은 시점 박제라 고치지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 처리방침 시행일·이전 판 접힘·개정 공지(처리방침이 「적용일 7일 전부터 알린다」고 약속) | 운영자(ADR 2.11 배포 체크리스트) | 배포 예정일을 정해 `KR.ko.json` 처리방침의 `updatedAt`·`previous`·`notice` 를 고친다. 이 PR 은 문단만 더한다. 개정 방식을 먼저 정한다. `PRIVACY_REACTION_REVISED_AT` 로 개정하면 그 상수가 현재 JSON(새 문단 포함)을 이전 판에 복사해 새 문단이 이전 판에 섞인다 |

## 1. 가정·전제

- A1 컨테이너: 뽑기는 라우트 `/omikuji` 하나다. 모달·바텀시트·화면 안 요소는 배제한다. 검색 엔진이 색인하고 공유가 이 주소로 오며 발급 뒤 `router.replace(resultPath)` 로 결과 라우트에 가야 한다. 모달은 주소가 없다. 시안 헤더 모양(X 닫기)은 근거로 쓰지 않았다(brief 4.3).
- A2 스텁: TASK-0a 가 만든 `server/omikuji/{d1-draw-store·file-draw-store·random(drawOutcome)·visit·handle-draw}.ts` 와 `draw-store.ts` 의 `getDrawStore`(메모리 저장소 재사용)와 `components/omikuji/{gauge·draw-state·draw-client}.ts` 와 `OmikujiDrawPanel.tsx`(null 반환)와 뽑기 페이지(`notFound()`)와 `route.ts`(501)가 스텁이다. 스텁 머리 주석은 gauge·draw-state·draw-client 를 「TASK-2 가 채운다」고 적었으나 task 2절은 TASK-1 몫이다. task 가 정본이라 TASK-1 이 채우고 주석도 고친다.
- A3 이미 값인 것(고치지 않는다): `grades.ts`·`paths.ts`·`token.ts`·`memory-draw-store.ts`·`verses.ts`·`copy.ts`·상수들·`remainingFor`. 메모리 저장소가 판정의 기준이다(같은 요청 키 확인이 소진 판정보다 앞).
- A4 `getDrawStore()` 는 `getReactionStore` 꼴이다. `d1Binding()` 이 있으면 `createD1DrawStore` 없으면 `createFileDrawStore(DATA_DIR)` 를 고르고 캐시한다. 뽑기 페이지는 쿠키에 토큰이 있을 때만 `getDrawStore()` 를 부른다(N절 C9).
- A5 파일 저장소는 동기 `node:fs` 로 읽고 판정하고 임시 파일에 써서 `rename` 한다. ADR 「판정·쓰기 사이에 await 없음」을 글자 그대로 지키므로 `exclusive` 가 필요 없다. `/*turbopackIgnore: true*/` 주석을 `lib/db/file.ts` 처럼 단다. 파일이 없거나 JSON 이 깨졌으면 빈 기록으로 시작한다.
- A6 응답 쿠키는 200·409(발급·소진)에만 쓴다. 400·415·500 은 `setCookie: null` 이다(쓸 수 없는 상태에 새 토큰만 심지 않는다). 시험이 고정하는 것은 415 뿐이다.
- A7 `Permissions-Policy`: 저장소 코드에 설정이 없고 2026-11-17 운영 응답에도 이 줄이 없다(`impl/TASK-0a.md` N절 (나)). 고치지 않는다.
- A8 이관: 번호 0010(`origin/main` 도 0009 까지). `sqliteD1UpTo.test.ts`(`sqliteD1UpTo(4)`·`(5)`)와 `consent-record.test.ts`(`sqliteD1UpTo(4)`·`(5)`)는 번호 이하만 적용해 영향이 없다. `sqliteD1()` 전체 적용을 쓰는 `resultReactionsMigration`·`smoke-markers-migration`·`weekly-views` 시험은 자기 표만 본다. 새 표 `omikuji_draws` 에 걸리는 기존 시험은 없다.
- A9 권한 호출·게이지·누르고 있기 완료의 시간 계약은 N절 C3~C6 이다. 인수 시험이 가짜 타이머로 도는 길이 구현을 정한다.

## 2. 영향 파일

`apps/web` 아래 경로다. 기존 파일은 모두 Read 로 실재를 확인했다. 신규 파일은 같은 디렉터리의 형제 파일이 실재한다. `components/omikuji/__tests__/` 만 새 디렉터리이고 `components/reactions/__tests__/` 가 선례다. 출처는 `read` 이고 `draw-store.ts` 만 qmd(`reaction-store.ts` 검색)로 찾았다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `migrations/0010_omikuji_draws.sql` | 신규 | ADR 2.3 표와 색인. 칸 순서가 `OMIKUJI_DRAW_COLUMNS` 와 같아야 한다 | read |
| `server/omikuji/d1-draw-store.ts` | 수정(스텁→SQL) | 넣기 한 문장과 다시 읽기 및 나머지 다섯 메서드. SQL 은 여기에만 | read |
| `server/omikuji/__tests__/d1-draw-store.test.ts` | 신규 | `sqliteD1()` 위 경계값·판정 순서·이관 전후 칸 | read |
| `server/omikuji/file-draw-store.ts` | 수정(스텁→파일) | `omikuji-draws.json` 에 동기 판정·쓰기 | read |
| `server/omikuji/__tests__/file-draw-store.test.ts` | 신규 | 임시 디렉터리 위 같은 단언·빈 시작·동시 둘 | read |
| `server/omikuji/draw-store.ts` | 수정 | `getDrawStore` 가 D1·파일을 고른다(`createMemoryDrawStore` import 제거) | qmd |
| `server/omikuji/__tests__/draw-store.test.ts` | 신규 | `d1Binding` 대체로 고르는 쪽과 캐시 | read |
| `server/omikuji/random.ts` | 수정 | `drawOutcome` 만 스텁. 확률표 누적으로 단계를 정하고 그 단계 뽑을 수 있는 글에서 `uniformInt` | read |
| `server/omikuji/visit.ts` | 수정 | `kstDayDiff`·`drawVisit` 스텁 | read |
| `server/omikuji/__tests__/draw-outcome.test.ts` | 신규 | 누적 경계 열세 점·난수 호출 순서 | read |
| `server/omikuji/__tests__/visit.test.ts` | 신규 | TC-013 표 아홉 줄과 윤년·해 넘김 | read |
| `server/omikuji/handle-draw.ts` | 수정 | `parseDrawRequest`·`handleDrawRequest`·`drawResponse` 스텁 | read |
| `server/omikuji/__tests__/handle-draw.test.ts` | 신규 | 2.4 순서·상태 코드·쿠키·보관 지우기 | read |
| `app/api/omikuji/draws/route.ts` | 수정 | 501 을 `drawResponse(await handleDrawRequest(request))` 로 | read |
| `components/omikuji/gauge.ts` | 수정 | 함수 넷이 스텁(`shakeStep`·`holdGauge`·`motionSupport`·`requestMotionPermission`) | read |
| `components/omikuji/draw-state.ts` | 수정 | `drawPageReducer`·`gaugeValue` 스텁. `initialDrawPageState` 는 0 이면 exhausted 로 | read |
| `components/omikuji/draw-client.ts` | 수정 | `postDraw`·`rememberFreshDraw`·`takeFreshDraw` 스텁 | read |
| `components/omikuji/__tests__/gauge.test.ts` | 신규 | 경계값·권한 호출 시점 | read |
| `components/omikuji/__tests__/draw-state.test.ts` | 신규 | 전이표 | read |
| `components/omikuji/__tests__/draw-client.test.ts` | 신규 | 응답 분류·저장소 실패 | read |
| `components/omikuji/use-hold-press.ts` | 신규 | 포인터·키 누르고 있기(rAF 표시와 setTimeout 완료) | read |
| `components/omikuji/use-shake-sensor.ts` | 신규 | `devicemotion` 구독과 침묵 타이머 | read |
| `components/omikuji/OmikujiDrawPanel.tsx` | 수정(null→화면) | Key 01 전부. 반환 타입을 `JSX.Element` 로 좁힌다 | read |
| `app/[locale]/omikuji/page.tsx` | 수정(`notFound()`→화면) | ko 만. 메타·대체 주소·`WebPage` JSON-LD·쿠키로 `remainingFor` | read |
| `server/seo/public-pages.ts` | 수정 | 유형 항목 뒤 약관 앞에 `omikuji`(ko `/omikuji`) | read |
| `server/seo/llms-txt.ts` | 수정 | 필터에 `omikuji` 제외 한 줄(판정 1) | read |
| `server/seo/__tests__/public-pages.test.ts` | 수정 | 47→48 · 93→94 · ko 47→48 · 순서 | read |
| `server/seo/__tests__/llms-txt.test.ts` | 수정 | 뽑기 화면 링크가 없다는 단언 | read |
| `server/seo/__tests__/sitemap-entries.test.ts` | 수정 | 뽑기 화면 한 건과 대체 주소 둘 | read |
| `i18n/legal/KR.ko.json` | 수정 | 처리방침 「쿠키와 방문 통계」 조항에 문단(판정 2) | read |
| `lib/__tests__/legal.test.ts` | 수정 | 새 문단 단언(조항 수 14 그대로) | read |

**손대지 말 것**: 인수 시험 경로(`test/acceptance`·`integration_test/acceptance`)와 그 `support/`. `ultra.config.json`. `.github/workflows/ci.yml`. `grades.ts`·`paths.ts`·`token.ts`·`memory-draw-store.ts`·`verses.ts`·`copy.ts`·`verses.ko.ts`. `events.ts`. 기존 `Store`·`ReactionStore`. 이관 0001~0009. `privacy-placement.ts`(조항 수가 안 바뀌어 `clauseCount` 14 그대로). `lib/db/file.ts`·`lib/db/index.ts`. 결과 화면·`result-view.ts`·`OmikujiResult` 계열(TASK-2·3). `next.config.ts` 응답 헤더. `listPublicPages()` 의 기존 항목 순서와 영어 사이트맵·robots 규칙.

## 3. Commit 로드맵

한 batch 는 1 책임 1 commit 이다. 단위 시험은 `corepack pnpm test <경로>` 로 돌린다. 인수·게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw --only <시험 파일>` 이다. 인수 시험 `task1-draw-server` 는 batch 4 까지 TC-003 (6) 만 빨갛고 batch 8 에서 모두 초록이 된다. batch 7 은 판 하나와 훅 둘(약 250줄)이다. 200줄을 넘으면 훅 둘을 앞 commit 으로 가른다. 결함 종류 다섯을 새로 쓰는 batch 는 시험 파일을 포함 파일에 넣었다. batch 7 의 「화면 동작 판정」은 이미 있는 인수 시험(QA 소유)이 받아서 새 시험 파일을 더하지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 이관과 D1 저장소 | `migrations/0010_omikuji_draws.sql` `server/omikuji/d1-draw-store.ts` `server/omikuji/__tests__/d1-draw-store.test.ts` | 단위(`sqliteD1()` 위): 「넷째 발급은 소진이고 행은 셋이다」(경계값)/「같은 요청 키는 3회를 다 쓴 뒤와 날짜가 바뀐 뒤에도 앞 행을 새 발급이 아니게 돌려준다」(판정 순서)/「토큰이 다르면 횟수가 따로다」/「날짜가 바뀌면 회차가 1부터다」/「purgeIssuedBefore 는 경계 시각의 행을 남긴다」(경계값)/「0009 까지에는 표가 없고 0010 뒤 칸 여덟이 상수와 차례까지 같다」. 이 시험이 넣기 문장의 `node:sqlite` 구문을 처음 확인한다(N절) |
| 2 | 파일 저장소와 `getDrawStore` | `server/omikuji/file-draw-store.ts` `server/omikuji/draw-store.ts` `server/omikuji/__tests__/file-draw-store.test.ts` `server/omikuji/__tests__/draw-store.test.ts` | 단위: D1 과 같은 단언 묶음/「파일이 없거나 깨졌으면 빈 기록으로 시작한다」(null 빈값)/「`Promise.all` 두 요청은 하나만 발급된다」(판정 순서)/「행 객체 키가 여덟이다」/「`d1Binding` 이 DB 를 주면 D1 null 이면 파일을 고르고 캐시한다」. 끝에 `task1-draw-panel.test.tsx` 를 한 번 돌려 `draw-store` 를 불러오는 단계에서 던지지 않는지만 본다(요소를 못 찾는 단언 실패는 정상 · 5절 R1) |
| 3 | `drawOutcome`·방문 구분 | `server/omikuji/random.ts` `server/omikuji/visit.ts` `server/omikuji/__tests__/draw-outcome.test.ts` `server/omikuji/__tests__/visit.test.ts` | 단위: 「누적 확률 경계에서 단계가 갈린다」(난수 999·1000·2499·2500·4999·5000·7999·8000·9199·9200·9799·9800·9999 · 경계값)/「단계를 먼저 글을 다음에 뽑아 난수를 두 번 쓴다」(판정 순서)/「retired 글은 뽑지 않고 번호는 배열 순서가 아니라 글의 no 다」/「`drawVisit` TC-013 표 아홉 줄과 뒤 행 무시·사이 날 행」/「`kstDayDiff` 윤년·해 넘김」. 인수 TC-007 (1)과 TC-013 (1) 순수 함수 `it` 둘이 초록 |
| 4 | 발급 API | `server/omikuji/handle-draw.ts` `app/api/omikuji/draws/route.ts` `server/omikuji/__tests__/handle-draw.test.ts` | 단위(메모리 저장소): 415·400(깨진 JSON·배열 본문·키 길이 15·65·허용 밖 글자·누락)/쿠키 없음·꼴 틀림은 새 토큰/200·409 만 쿠키이고 `Secure` 는 https 요청만/저장소 throw 는 500/보관 지우기는 새 발급일 때만 한 번이고 실패해도 200/본문 여분 칸 무시. 인수 `--only integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts`: TC-003 (1)~(5)·TC-007·TC-013 의 `(d1)`·`(file)` 초록 |
| 5 | 게이지 계산과 화면 상태 | `components/omikuji/gauge.ts` `components/omikuji/draw-state.ts` `components/omikuji/__tests__/gauge.test.ts` `components/omikuji/__tests__/draw-state.test.ts` | 단위: 「표본 차이가 바닥값과 같으면 쌓이지 않는다」·「목표 바로 아래는 99 위는 100」(경계값)/「값이 모두 null 인 표본은 상태를 바꾸지 않는다」(null 빈값)/`holdGauge` 0·1499·1500·음수/`motionSupport` 네 경우/「`requestMotionPermission` 은 첫 `await` 앞에서 권한 함수를 부른다」·거부·throw·함수 없음/`draw-state` 전이 열두 가지(100 에서 loading·loading 에서 게이지 무시·retry 는 같은 요청 키·0 으로 시작하면 exhausted) |
| 6 | 요청과 새 발급 표시 | `components/omikuji/draw-client.ts` `components/omikuji/__tests__/draw-client.test.ts` | 단위: 「reject 는 network_failed·409 는 exhausted·500 은 server_failed·200 인데 본문이 틀리면 server_failed」/「본문은 `requestKey` 하나이고 `content-type` 이 json 이다」/「`fetchImpl` 을 안 주면 부를 때마다 `globalThis.fetch` 를 읽는다」/「`rememberFreshDraw` 뒤 `takeFreshDraw` 는 한 번만 값을 주고 날짜·회차가 다르거나 값이 허용 밖이면 null 이다」/「저장소가 던져도 `rememberFreshDraw` 는 던지지 않는다」 |
| 7 | 뽑기 판(화면) | `components/omikuji/use-hold-press.ts` `components/omikuji/use-shake-sensor.ts` `components/omikuji/OmikujiDrawPanel.tsx` | 인수 `--only test/acceptance/omikuji-draw/task1-draw-panel.test.tsx`(TC-001·002 세 문맥·004·006 세 `it` 초록 · 건너뜀 0). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/omikuji/` 줄 0 |
| 8 | 뽑기 페이지 라우트(화면) | `app/[locale]/omikuji/page.tsx` | 인수 `--only integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` 전부 초록(TC-003 (6)). `ui_lint` 출력에 `app/[locale]/omikuji/` 줄 0. 이 batch 는 등록표보다 앞이라 `findPublicPage("omikuji")` 가 null 이어도 던지지 않아야 한다 |
| 9 | 등록표·llms.txt | `server/seo/public-pages.ts` `server/seo/llms-txt.ts` `server/seo/__tests__/public-pages.test.ts` `server/seo/__tests__/llms-txt.test.ts` `server/seo/__tests__/sitemap-entries.test.ts` | 단위: 「종류별 수에 omikuji 1」·「48개 경로 94」·「ko 48 en 46」·「유형 뒤 약관 앞」(경계값)/「llms.txt 에 뽑기 화면 링크가 없다」/「사이트맵에 한 건이고 대체 주소가 ko·x-default 다」. 인수 `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 실패 0 |
| 10 | 처리방침 문단과 최종 게이트 | `i18n/legal/KR.ko.json` `lib/__tests__/legal.test.ts` | 단위: 「쿠키 조항에 `omikuji_token`·130일·센서 값을 받지 않는다는 문장이 있고 조항 수는 14 그대로다」. `privacy-placement.test.ts`·`legal.test.ts` 기존 단언이 그대로 초록. 끝에 `gate_verify.sh --base origin/epic/omikuji-draw` 한 번(다섯 명령)과 인수 세 묶음 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 7 | widget | `task1-draw-panel.test.tsx` 의 TC-001(권한 호출 0→1 · 표본 NEED 개 미만이면 요청 0 · NEED+1 에서 1건 · 본문 키 `requestKey` 하나)·TC-002 세 문맥×(가)~(라)·TC-004(소진·낡은 화면 409)·TC-006 세 `it`(대기·연결 끊김·서버 실패와 같은 키 재시도) | `corepack pnpm test test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` 에서 TC-omikuji-draw-001·002·004·006 이 통과하고 건너뜀이 0 이다. <!-- style-exempt: task V 원문 인용 --> |
| V1 | 5 | unit | `gauge.test.ts`·`draw-state.test.ts` 의 경계·전이(바닥값·목표·1499/1500·권한 호출 시점·loading 에서 게이지 무시) | 위와 같음 |
| V1 | 6 | unit | `draw-client.test.ts` 의 응답 분류와 같은 요청 키 재시도에 쓰는 본문 | 위와 같음 |
| V2 | 4 | integration | `task1-draw-server.test.ts` 의 TC-003 (1)~(5)·TC-007·TC-013(순수 함수와 `(d1)`·`(file)`) | `corepack pnpm test integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` 에서 TC-omikuji-draw-003·007·013 이 `(d1)`·`(file)` 모두 통과하고 건너뜀이 0 이다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 8 | integration | 같은 파일 전부. TC-003 (6)은 뽑기 페이지 기본 export 를 쿠키 없음·`TOKEN_A` 로 렌더한다(남은 횟수·소진 안내·링크·HTML 에 토큰 0번) | 위와 같음 |
| V2 | 1~3 | unit | `d1-draw-store`·`file-draw-store`·`draw-outcome`·`visit` 단위 시험이 같은 판정을 인수 시험 앞에서 본다 | 위와 같음 |
| V3 | 9 | integration | seo-geo-aeo 인수 두 경로: 등록표 한 건·사이트맵·대표 주소·대체 주소·robots 허용·llms.txt 링크 수(뽑기 화면 뺌)·JSON-LD 블록(WebPage 하나 · FAQ 없음)·`/omikuji` 렌더 | `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 의 실패가 0 이다(TASK-0d 가 더한 `/omikuji` 기대값이 등록표·사이트맵·대표 주소와 맞는다). <!-- style-exempt: task V 원문 인용 --> |
| V3 | 9 | unit | `public-pages.test.ts`(48·94·ko 48)·`llms-txt.test.ts`·`sitemap-entries.test.ts` | 위와 같음 |
| V4 | 10 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw` 가 install·test(인수 제외)·typecheck·lint·build 를 돈다. `git diff --stat origin/epic/omikuji-draw -- test/acceptance integration_test/acceptance` 출력이 비어 있다 | CIC-0001 다섯 명령이 green 이고(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`) `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/omikuji/` 와 `app/[locale]/omikuji/` 아래 줄이 0개다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 7·8 | static | `ui_lint.py apps/web --stack nextjs` 출력에서 두 경로 줄 0(`raw_color` 는 색을 `var(--color-*)` 로 쓴다. `vague_cta`·`arrow_suffix`·`ascii_ellipsis` 에 걸리는 글을 쓰지 않는다) | 위와 같음 |
| V5 | 10 | device | `corepack pnpm dev` 로 `/omikuji` 를 띄워 `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 375·1280 캡처. 가로 넘침 0·콘솔 오류 0·센서 없는 데스크톱에 「흔들기 시작」 없음·「꾹 눌러서 뽑기」 보임. 기록은 `.planning/epics/omikuji-draw/measurements/2026-11-17-omikuji-draw-shot.md` 와 PR 본문. PR 본문에 2.6 상수 값과 TC-016 확인 순서(TC 원문)도 적는다 | `/omikuji` 를 375·1280 폭으로 띄워(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0 이고 센서 없는 데스크톱에서 「흔들기 시작」 이 없고 「꾹 눌러서 뽑기」 가 보이는지 PR 본문에 적는다. TC-omikuji-draw-016(device_manual)은 S5 사람 서명 대상이다. 이 task 는 2.6 상수 값과 실기기 확인 순서(TC 원문)를 PR 본문에 적는 것까지 한다. <!-- style-exempt: task V 원문 인용 --> |

## 5. 리스크·트레이드오프

- R1 jsdom 에서 `draw-store` 가 `@/lib/db`(`@opennextjs/cloudflare` import)를 끌어온다. 패널 인수 시험은 `remainingFor` 때문에 `@/server/omikuji/draw-store` 를 jsdom 에서 불러오고 `@/lib/db` 를 대체하지 않는다. node 시험(`group-page-client-props.test.ts`)은 원본 `@/lib/db` 를 불러오지만 jsdom 쪽 선례는 모두 대체한다. batch 2 끝 점검이 막히면 `getDrawStore` 의 D1 바인딩 읽기를 `draw-store.ts` 안 지연 `require` 로 바꾸고 PR 본문에 적는다(시험이 이 모듈의 `getDrawStore` 를 대체하므로 위치는 못 옮긴다).
- R2 seo-geo-aeo 시험은 `@/lib/db` 를 `{ store }` 만 가진 대체로 바꿔 `/omikuji` 를 렌더한다(`json-ld-quality`). 페이지가 토큰 없이 `getDrawStore()` 를 부르면 `d1Binding` 이 없어 렌더가 던진다. 토큰이 있을 때만 부른다(C9).
- R3 공용 심볼 fan-in: graphify 는 이 worktree 에 `graph.json` 이 없어 skip 했고 Grep 으로 갈음했다. 고치는 기존 공용 심볼은 `listPublicPages` 와 `buildLlmsTxt` 둘이다. `listPublicPages` 의 소스 호출처는 `public-pages.ts` 안 둘(`findPublicPage`·`countPublicPages`)과 `faq-items.ts`·`llms-txt.ts`·`sitemap-entries.ts`·`seo-english-smoke.ts` 다. 모두 새 항목을 일반 항목으로 받는다(`faqItemsFor` 는 null · 영어 경로가 없어 영어 스모크가 건너뛴다). 나머지 변경은 새 모듈 안이고 import 하는 곳은 `server/omikuji`·`components/omikuji`·`app` 두 곳과 시험뿐이다.
- R4 누르고 있기 완료를 rAF 만으로 세지 않는다. 가짜 rAF 는 16ms 격자라 `advance(1500)` 의 마지막 프레임 경과가 1485~1500 이라 100 에 못 닿을 수 있다. `setTimeout(HOLD_DURATION_MS)` 가 완료를 확정한다(C5). 이 길이 없으면 TC-002 (나)·TC-004·TC-006 이 요청 없이 멈춘다.
- R5 개발 서버는 React StrictMode 로 효과를 두 번 돈다. 요청을 보내는 효과는 진행 중 요청 키 ref 로 한 번만 보낸다. 없으면 「자동 재전송 없음」이 개발 서버에서만 깨진다(시험에서는 안 보인다).
- R6 `.open-next` 사본: 루트 `vitest.config.ts` 에 `exclude` 가 없다. `opennextjs-cloudflare build` 나 `cf:preview` 를 돌린 worktree 는 사본 시험 때문에 게이트가 거짓 red 가 된다(`infra/cloudflare-workers.md` 7절). D1 SQL 이 workerd 에서도 같은 결과인지 보려면 프리뷰가 필요하다. 돌렸다면 `apps/web/.open-next` 를 지우고 게이트를 돈다. 프리뷰 점검은 PR 본문에 선택으로 적는다.
- R7 처리방침을 합니다체로 쓰면 ADR 2.9 해요체 원문과 말투가 다르다(판정 2). 뜻은 같고 판 전체가 합니다체라 한 문서 안에서 말투가 섞이지 않는다. 시행일 미정 상태로 문단이 먼저 올라가는 법적 간극은 미결 표가 맡는다.
- R8 `file-draw-store.ts` 가 `node:fs` 를 정적으로 가져와 Worker 번들에 `node:fs` 가 든다. `reaction-store.ts` 가 이미 `lib/db/file.ts` 로 같은 선례다. 문제가 나면 TASK-2 의 workerd 프리뷰에서 드러난다.
- 대응: 위 점검은 batch 검증 칸과 N절 계약에 걸었다. 되돌리기는 batch 단위 revert 다. 이관은 표 추가뿐이라 운영 적용 전에는 되돌려도 데이터가 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 부분 충족(저장소 쪽) · unit `apps/web/server/omikuji/__tests__/d1-draw-store.test.ts` 8건 green(`gate_verify.sh --only`, GATE_PARTIAL_RESULT=green). 인수 TC-003·007 의 `(d1)` 는 batch 4 에서 본다 | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 갈음. 바꾼 export 는 `createD1DrawStore` 하나이고 시그니처가 그대로다(호출처는 `draw-store.ts` 미연결 · 인수 helpers 만) | `having count(*) < 3` 을 `<= 3` 으로 되돌리자 시험 2건 red(넷째 발급이 `CHECK constraint failed: draw_index between 1 and 3` 로 던짐). 복구 뒤 `having count(*) < ` grep -c = 1, `git diff --stat HEAD` 는 의도한 파일만 | 테스트: `apps/web/server/omikuji/__tests__/d1-draw-store.test.ts` ← V2 — 케이스 8개 / 경계값 2·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0 (나머지 넷은 회차 부여·토큰 분리·날짜 분리·이관 칸 확인으로 V2 의 TC-003 (3)(4)·TC-007 (4) 대응)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 부분 충족(저장소 쪽) · unit `file-draw-store.test.ts` 8건·`draw-store.test.ts` 3건 green(GATE_PARTIAL_RESULT=green). 패널 인수 시험 1회 실행: 8건 모두 요소를 못 찾는 단언 실패이고 `draw-store` 불러오기 단계의 throw 는 없다(R1 해소, 지연 `require` 불필요). 인수 TC-003 (5)·TC-007 의 `(file)` 은 batch 4 에서 본다 | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 갈음. 바꾼 export 는 `getDrawStore`(시그니처 그대로, 호출처는 `OmikujiDrawPanel` 전의 시험 대역뿐)와 `createFileDrawStore`(시그니처 그대로) | `issueDraw` 의 `load()` 와 `save()` 사이에 `await Promise.resolve()` 를 끼우자 동시 요청 시험이 red(`['issued','issued']`). 지운 뒤 `await Promise.resolve` grep 0건, 세 파일 green 재확인 | 테스트: `file-draw-store.test.ts`·`draw-store.test.ts` ← V2 — 케이스 11개 / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 0 (나머지는 회차 시작·별도 파일·재열기·저장소 선택·캐시로 V2 의 TC-003 (3)(5)·TC-007 (3)(4) 대응)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V 대응. 모킹: `@/lib/db`(d1Binding) ← V2, `@/lib/db/file`(DATA_DIR) ← V2 (draw-store.test.ts, 협력자 2개)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 부분 충족 · unit `draw-outcome.test.ts` 3건·`visit.test.ts` 6건 green. 인수 `task1-draw-server.test.ts` 를 함께 돌려 순수 함수 `it` 둘(TC-007 (1)·TC-013 (1))이 green 이고 나머지 여섯(`(d1)`·`(file)` 각 TC-003·007·013)은 발급 처리기 스텁 때문에 500 으로 red 라 batch 4 에서 본다 | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 갈음. 바꾼 export 는 `drawOutcome`·`kstDayDiff`·`drawVisit` 이고 시그니처가 그대로(스텁 본문만 채움)라 호출처 수정 없음 | `roll < upTo` 를 `<=` 로, `kstDayDiff(...) <= RETURN_WINDOW_DAYS` 를 `<` 로 되돌리자 시험 4건 red(경계 13점 시험·글 번호 시험·7일째 return 시험 등). 복구 뒤 단위 9건 green 재확인 | 테스트: `draw-outcome.test.ts`·`visit.test.ts` ← V2 — 케이스 9개 / 경계값 2·단위 변환 1·판정 순서 5·null 빈값 1·화면 동작 0 (null 빈값은 retired 글 제외)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족(서버 쪽) · integration `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts`: TC-003 (1)~(5)·TC-007·TC-013 이 `(d1)`·`(file)` 모두 green. 같은 파일에서 red 는 TC-003 (6) 뿐이다(`TC-omikuji-draw-003 … (d1)`·`(file)` 두 testcase 가 `/omikuji` 페이지 렌더에서 `NEXT_HTTP_ERROR_FALLBACK;404` · batch 8 몫). unit `handle-draw.test.ts` 16건 green. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build) | graphify: worktree 에서 MCP 가 막혀 Grep 으로 갈음. `handleDrawRequest`·`drawResponse`·`parseDrawRequest` 는 스텁 본문만 채웠고 시그니처가 같다(`deps` 에 기본값 `{}` 만 더함). 호출처는 route·인수 시험·`fake-server.ts`·`exports.test.ts` 등 7개 파일이다 | `drawOutcome(random)` 앞에 `random()` 한 번을 끼우자 「단계와 글은 본문과 상관없이 난수만으로 정해진다」 시험 red. `if (fresh) await purgeExpired` 에서 `if (fresh)` 를 빼자 「새 발급 뒤에만 130일 전 시각으로 한 번 지운다」 시험 red(호출 3건 기대에 4건). 복구 뒤 `git diff --stat HEAD` 는 handle-draw.ts·route.ts 둘이고 green 재확인 | 테스트: `handle-draw.test.ts` ← V2 — 케이스 16개 / 경계값 3·단위 변환 0·판정 순서 6·null 빈값 3·화면 동작 4 (화면 동작 4 는 상태 코드·쿠키·보관 지우기 호출 같은 요청 처리 결과) <br>테스트 이름: 제목 16개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V·결함 종류 대응. 모킹: 시험 하나가 쓰는 대체 협력자는 많아야 둘이다. 지우기 호출 기록 래퍼(기존 메모리 저장소를 감쌈) ← V2 보관 지우기, `console.warn` spy ← V2 지우기 실패 로그(둘을 함께 쓰는 시험은 「지우기가 던져도 발급 응답은 200 그대로」 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 부분 충족(화면 판정 쪽) · unit `apps/web/components/omikuji/__tests__/gauge.test.ts` 7건·`draw-state.test.ts` 12건 green(`gate_verify.sh --only`, GATE_PARTIAL_RESULT=green). 기존 `server/omikuji/__tests__/omikuji.test.ts`·`exports.test.ts` 도 함께 green. 인수 TC-001·002·004·006 은 batch 7 에서 본다 | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 갈음. 바꾼 export 는 `shakeStep`·`holdGauge`·`motionSupport`·`requestMotionPermission`·`initialDrawPageState`·`drawPageReducer`·`gaugeValue` 이고 시그니처가 그대로다(스텁 본문만 채움). 호출처는 시험 넷(`omikuji.test.ts`·`exports.test.ts`·인수 `task1-draw-panel`·`task3-draw-event`, 상수만 import)이고 화면 호출처는 아직 없다 | 변이 셋. (1) `shakeStep` 의 바닥값 빼기를 지우자 gauge 시험 3건 red(「바닥값과 같으면 쌓이지 않고」 등). (2) `hold_progress` 의 idle·shaking 거름을 지우고 (3) `retry` 가 새 요청 키를 만들게 하자 「loading 뒤에 들어온 … 바꾸지 않는다」·「다시 시도는 … 같은 요청 키」 2건 red. 첫 회차에는 시험 도우미가 실행마다 같은 키 묶음을 다시 써서 (2)(3)이 살아남았고 키를 늘 새로 내게 고친 뒤 red 를 확인했다. 복구 뒤 4개 파일 green 재확인 | 테스트: `gauge.test.ts`·`draw-state.test.ts` ← V1 — 케이스 19개 / 경계값 4·단위 변환 1·판정 순서 4·null 빈값 2·화면 동작 8 (단위 변환은 누른 ms 를 게이지 백분율로 바꾸는 `holdGauge`, 화면 동작은 상태 전이표)<br>테스트 이름: 제목 19개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 19개 = 케이스 19개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 부분 충족(요청 쪽) · unit `apps/web/components/omikuji/__tests__/draw-client.test.ts` 9건 green(`gate_verify.sh --only`, GATE_PARTIAL_RESULT=green). 기본 주소가 `OMIKUJI_DRAWS_ENDPOINT` 와 같은지도 이 시험이 본다(클라이언트 모듈은 처리기 값을 import 하지 않는다). 패널 쪽 같은 키 재시도는 batch 7 인수 TC-006 에서 본다 | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 갈음. `postDraw` 에 세 번째 선택 인자 `endpoint`(기본값 있음)를 더해 기존 호출 꼴이 그대로 선다. 호출처는 0개(패널은 batch 7)이고 `exports.test.ts` 가 이름만 본다. `rememberFreshDraw`·`takeFreshDraw` 는 시그니처 그대로이고 호출처 0개(TASK-3 의 `OmikujiDrawTracker` 가 쓴다) | 변이 둘. (1) 409 를 2xx 밖 실패와 같이 거르게 바꾸자 「409 에 소진 본문이면 exhausted」 red. (2) `takeFreshDraw` 의 지우기 줄을 빼자 「한 번만 꺼낼 수 있다」·「날짜나 회차가 다르면 … 지워진다」 red(3건 red). 복구 뒤 9건 green 재확인 | 테스트: `draw-client.test.ts` ← V1 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 5·화면 동작 3 (null 빈값은 깨진 응답 본문 둘·전역 fetch 기본값·허용 밖 저장 값·저장소 실패, 판정 순서는 비교보다 지우기가 먼저)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응. 모킹: fetch 대역 하나 ← V1(시험마다 협력자 1개)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 충족 · widget `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` 8건 green(TC-001·TC-002 세 문맥·TC-004·TC-006 세 `it`, 건너뜀 0 · 변이 회차에서 8건 실행을 확인). V4(7 몫) 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력 9줄 가운데 `components/omikuji/` 줄 0(남은 9줄은 이 batch 밖 기존 파일). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build) | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 갈음. `OmikujiDrawPanel` 반환 타입을 `JSX.Element \| null` 에서 `JSX.Element` 로 좁혔고 props 는 그대로다. 호출처는 인수 도우미 `support/render.ts` 하나(뽑기 페이지는 batch 8). 새 훅 둘은 패널만 쓴다 | 변이 넷을 한꺼번에 넣자 8건 가운데 7건 red. (1) 뗄 때 `onRelease` 를 부르지 않게 하자 TC-002 세 문맥(다 차기 전에 떼면 게이지 0). (2) 요청마다 새 키를 만들게 하자 TC-006 연결 끊김·서버 실패(「다시 보낸 요청의 requestKey」). (3) 409 를 서버 실패로 다루자 TC-004. (4) 「흔들기 시작」 처리기 첫 줄에 `await` 를 끼우자 TC-001(누름 직후 권한 호출 수). 남은 1건은 어느 변이도 닿지 않는 응답 대기 경우다. 복구 뒤 8건 green 재확인 | 테스트: 미작성 — 이 batch 의 화면 동작 판정(누르고 있기 중단·같은 키 재시도·409·권한 호출 시점)은 QA 소유 인수 시험 `task1-draw-panel.test.tsx` 가 widget 으로 받고(3절 batch 7 줄) 판정 전이는 batch 5 unit 이 받는다<br>테스트 이름: 새 시험 없음(인수 시험 제목은 QA 소유라 대조 대상 아님)<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 충족 · integration `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` 8건 모두 green(TC-003 (6) 의 `(d1)`·`(file)` 포함). R2 확인 · `integration_test/acceptance/seo-geo-aeo/json-ld-quality.test.ts` green(토큰 없는 렌더가 `getDrawStore` 를 부르지 않아 던지지 않는다). V4(8 몫) 충족 · static `ui_lint.py apps/web --stack nextjs` 출력에 `app/[locale]/omikuji/`·`components/omikuji/` 줄 0(남은 9줄은 이 batch 밖 기존 파일). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5` | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 갈음. 바꾼 export 는 페이지 기본 export(시그니처 그대로, `export default async function`)와 새 `generateMetadata`·`dynamic` 이고 호출처는 Next 라우터와 인수 시험(`task1-draw-server`·seo-geo-aeo `page-call.ts`)·`exports.test.ts` 다 | 소진일 때 넘기는 마지막 결과 경로를 늘 null 로 바꾸자 TC-003 `(d1)`·`(file)` 2건 red(「(6) 마지막 결과 링크」). 복구 뒤 8건 green 재확인 | 테스트: 미작성 — 쿠키 유무에 따른 남은 횟수·소진 링크 판정은 QA 소유 인수 시험 TC-003 (6)이 integration 으로 받는다(3절 batch 8 줄)<br>테스트 이름: 새 시험 없음<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V3 충족 · integration seo-geo-aeo 인수 22파일(`integration_test/acceptance/seo-geo-aeo/*.test.ts` 18개 + `test/acceptance/seo-geo-aeo` 4개를 파일별 `--only`, 디렉터리 인자는 래퍼가 거부) `GATE_PARTIAL_RESULT=green files=22`. unit `public-pages.test.ts`(48·경로 94·ko 48·en 46·유형 뒤 약관 앞)·`llms-txt.test.ts`·`sitemap-entries.test.ts` `GATE_PARTIAL_RESULT=green files=3`. llms.txt 제외는 구현 문서 판정 요약 1번대로 필터에 `omikuji` 를 더했고 FAQ 는 `faqItemsFor` 가 `home`·`type` 밖이라 null 이다 | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 갈음. 바꾼 export 는 `listPublicPages`(시그니처 그대로, 항목 한 건 추가)와 `buildLlmsTxt`(시그니처 그대로)이고 소스 호출처는 `public-pages.ts` 안 둘·`faq-items.ts`·`sitemap-entries.ts`·`llms-txt.ts`·`app/llms.txt/route.ts`·`scripts/ops/seo-english-smoke.ts` 여섯 파일이다. 모두 새 항목을 일반 항목으로 받는다(영어 경로가 없어 영어 스모크는 건너뛴다) | 변이 둘을 함께 넣었다. (1) `llms-txt.ts` 필터에서 `omikuji` 제외를 빼고 (2) 등록표의 `omikuji` 항목을 약관 뒤로 옮기자 3건 red(「뽑기 화면 링크는 어느 절에도 싣지 않는다」·「…뽑기 화면, 약관 순서로 나열한다」·「뽑기 화면은 마지막 유형 바로 뒤 첫 약관 바로 앞에 한 건 있고…」). 두 Edit 로 복구한 뒤 단위·seo 시험 green 재확인 | 테스트: `public-pages.test.ts`·`llms-txt.test.ts`·`sitemap-entries.test.ts` ← V3 — 케이스 4개 추가와 기대값 수정 3곳 / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0 (경계값은 유형 바로 뒤 약관 바로 앞 위치와 llms 제외, 판정 순서는 종류 순서와 사이트맵 대체 주소)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V 대응(한국어만 켠 빌드의 경로 단언 포함)<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V4 충족 · static 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=4d537b5e`(install·test·typecheck·lint·build). `legal.test.ts`·`privacy-placement.test.ts` 기존 단언 포함 green(조항 수 14 그대로, `clauseCount` 미수정). 인수 세 묶음(패널·서버·seo-geo-aeo 22파일) 24파일 한 번에 돌린 회차는 136건 green 에 1건 red(`json-ld-pages.test.ts` TC-seo-geo-aeo-011 이 첫 시험의 5000ms 기본 한도를 넘김, 파일 첫 시험이라 모듈 첫 불러오기 시간이 든다). 같은 파일 단독 첫 회차도 같은 시험이 같은 시간 초과였고 바로 다음 회차는 4건 모두 green(`GATE_PARTIAL_RESULT=green files=1`). 변경과 무관한 간헐 시간 초과로 보고 QA 소유 시험은 고치지 않았다. TC-001·002·004·006 패널 8건과 서버 8건은 24파일 회차에서 green. V5 device 는 `대기 — device .planning/epics/omikuji-draw/measurements/2026-11-17-omikuji-draw-shot.md` · `satisfied: not-yet`(워커가 화면을 띄우지 않았다) | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 갈음. 이 batch 는 JSON 본문과 시험만 바꿔 export 시그니처 변경이 없다 | 처리방침 문단의 「움직임 센서 값은 받지 않습니다」를 「생년월일과 소원은 받지 않습니다」로 줄이자 새 단위 시험 1건 red(`toContain('움직임 센서 값은 받지 않습니다')`). Edit 로 복구한 뒤 `legal.test.ts` 60건 green 재확인 | 테스트: `apps/web/lib/__tests__/legal.test.ts` ← V4(처리방침 항목) — 케이스 1개 추가 / 경계값 1(조항 수 14)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 문단 내용 셋(`omikuji_token`·130일·센서 값을 받지 않음)과 조항 수를 한 단언 묶음으로 본다<br>주석 문체: 직역·의인화·자리 0건 |
| 11(화면 확인 뒤 수정) | V5 확인 중에 찾은 결함. `web_shot.py --out .shots/TASK-1 /omikuji` 첫 회차가 375·1280·375 다크 모두 HTTP 500 이었다(콘솔 「Functions cannot be passed directly to Client Components」, `copy.remaining` 함수 칸). 페이지가 서버에서 문구 객체를 클라이언트 판에 넘긴 탓이다. 인수 시험은 페이지가 돌려준 요소를 jsdom 에 바로 그려 이 경계를 보지 않는다. 고침: `OmikujiDrawPanel.tsx` 에 문구를 클라이언트 쪽에서 붙이는 `OmikujiDrawPanelKo` 를 더하고 페이지가 그것을 쓴다(`OmikujiDrawPanel` props 는 ADR 6절 그대로). 다시 찍은 결과 `WEB_SHOT_RESULT=ok shots=3`(세 장 모두 HTTP 200·가로 넘침 0·콘솔 0). 데스크톱(센서 없음)에서 「흔들기 시작」 이 없고 「꾹 눌러서 뽑기」 가 주 버튼이다. V5 충족(실기기 TC-016 은 S5 사람 서명) | 수정한 export 는 새 함수 하나라 기존 호출처 영향 없음(graphify MCP 차단, Grep 으로 호출처 페이지 하나 확인) | 페이지를 `OmikujiDrawPanel ... copy={COPY}` 옛 호출로 되돌리자(판별자 `grep -c OmikujiDrawPanelKo page.tsx` = 0) 새 시험이 `expected [ 'copy.remaining' ] to deeply equal []` 로 red, 복구 뒤(판별자 2) green | 테스트: `apps/web/app/__tests__/omikuji-page-client-props.test.ts` ← V5(화면 500 회귀) — 케이스 1개 「뽑기 판에 넘기는 props 에 함수가 하나도 없다」<br>케이스 판단: 결함 1건에 1개<br>주석 문체: 직역·의인화·자리 0건 |

### 자율 리뷰 반영 (2026-11-17)

- 고침: D1 `purgeIssuedBefore` 가 `julianday(issued_at) < julianday(?)` 로 비교해 `omikuji_draws_issued_idx` 를 타지 못했다. 발급마다 부르는 삭제라 표 전체를 훑는다. `issued_at` 은 `issueDraw` 만 쓰고 늘 `toISOString()` 의 같은 길이 UTC 글이라 `issued_at < ?` 글자 비교로 바꿨다. `d1-draw-store.test.ts`(경계 시각 행을 남기는 시험 포함)·`handle-draw.test.ts`·인수 `task1-draw-server.test.ts` green(`GATE_PARTIAL_RESULT=green checks=1 sha=ddc18d2c files=3`, 작업트리 기준).
- 고치지 않고 PR 「먼저 볼 곳」 으로 넘긴 것: 처리방침 문단을 시행 중인 2026-11-06 판 본문에 개정일·이전 판·고지 없이 더했다(미결 사안). 「처리하는 개인정보 항목」·「보유 기간과 파기」·「처리 목적과 근거」 절에는 뽑기 기록이 아직 없다. 개정 방식을 사람이 정한 뒤 같은 판에서 함께 고치는 쪽이 맞아 이 PR 에서 법적 문서를 더 넓히지 않았다.
- 남긴 권고(다음 PR 후보): `use-hold-press` 가 마우스 오른쪽·가운데 버튼에서도 시작한다. `crypto.randomUUID` 는 http LAN 주소의 실기기 확인에서 없을 수 있다. 자정을 넘긴 재요청 응답의 `remaining` 은 ADR 2.4 대로 오늘 기준이다.

## N. Notes

### 인수 시험이 구현에 요구하는 계약

시험이 import·mock 하는 것과 구현이 맞출 꼴이다. 시험은 QA 소유라 구현이 맞춘다.

- C1 패널 시험(jsdom 이고 `@vitest-environment-options {"url":"https://crossfate.app/"}`): `@/components/omikuji/{copy·gauge}` 와 `@/server/omikuji/{draw-store(remainingFor)·memory-draw-store·random(createSeededRandom)}` 를 정적으로 `@/server/omikuji/handle-draw` 와 `@/components/omikuji/OmikujiDrawPanel` 을 동적으로 import 한다. 대체는 `server-only` 와 `@/node_modules/next/headers.js` 와 `@/node_modules/next/navigation.js`(`useRouter` 만 대체)다. 패널은 `next/navigation` 의 `useRouter().replace` 로 이동한다. `I18nProvider` 없이 그리므로 패널은 문구를 `props.copy` 로만 받고 i18n 훅을 쓰지 않는다. 가짜 서버는 `globalThis.fetch` 를 갈아 끼우고 요청을 `new Request(PROD_ORIGIN…)` 로 만들어 `handleDrawRequest(request, { store, clock, random })` 에 넘긴다.
- C2 서버 시험(node): `handleDrawRequest(new Request(PROD_ORIGIN + "/api/omikuji/draws", { method: "POST" … }), { store, clock, random })` 의 반환 `{ status, body, setCookie }` 를 본다. `deps` 에 `newId`·`newToken` 이 없어 기본값(`crypto.randomUUID`·`newDrawToken`)을 쓴다. 토큰과 뽑기 ID 는 `deps.random` 을 쓰지 않는다. `drawOutcome(random)` 이 그 난수의 첫 소비자여야 TC-007 (2)(본문과 상관없이 같은 시드면 같은 행)가 선다.
- C3 권한: 「흔들기 시작」 click 처리기의 첫 문장이 `requestMotionPermission(window)` 를 부른다. 그 함수의 첫 문장이 `win.DeviceMotionEvent.requestPermission()` 호출이다(앞에 `await` 없음). `fireEvent.click` 직후 호출 수가 1 이어야 한다. 화면을 연 것만으로는 0 이다.
- C4 `shakeStep`: 앞 표본과의 유클리드 거리에서 `SHAKE_NOISE_FLOOR` 를 뺀 양수만 합산한다. 첫 표본은 `last` 만 정한다. 시험 표본(0 과 `AMP=바닥값+10.4321` 을 번갈아)에서 바닥값 크기 표본은 0 이어야 하므로 `>` 비교를 쓴다. `NEED=29` 라 29표본은 97 이고 30표본은 100 이다. 표본은 `window` 의 `devicemotion` 이고 `acceleration` 이 없으면 `accelerationIncludingGravity` 를 쓴다. 값이 모두 null 이면 표본으로 세지 않는다. 100 에 닿으면 요청 하나를 보내고 리스너를 떼어 이후 표본을 무시한다.
- C5 누르고 있기: `pointerdown` 에서 `performance.now()` 를 기록하고 rAF 로 `holdGauge(경과)` 를 표시하며 `setTimeout(완료 · HOLD_DURATION_MS)` 가 100 을 확정한다. `pointerup`·`pointercancel`·`pointerleave`·`keyup`·`blur` 는 둘 다 취소하고 게이지를 0 으로 되돌린다(뗀 뒤 시간이 흘러도 세지 않는다). Space·Enter `keydown` 은 `repeat` 이면 무시하고 기본 동작을 막는다. 전역 이름(`requestAnimationFrame`·`performance`·`setTimeout`)을 `window.` 접두 없이 부른다. `setPointerCapture` 처럼 jsdom 에 없는 메서드는 `?.` 로 부른다.
- C6 센서 침묵: 권한을 받은 뒤 `SENSOR_SILENCE_MS` 동안 값 있는 표본이 없으면 `sensor_silent` 로 denied 가 된다. 표본이 오면 타이머를 다시 건다. TC-001 은 실제 타이머로 돈다.
- C7 요소: `data-ux-key="ux.omikuji_draw.01.<이름>"`. 글은 `copy` 칸과 글자까지 같고(시험이 `textContent` 를 공백만 접어 견준다) 아이콘·점은 `aria-hidden` 이며 글이 없다. `remaining` 은 `copy.remaining(n)` 한 줄이다. `shake_prompt` 는 `aria-live="polite"` 이고 `denied_notice`·`waiting_message`·`exhausted_message` 는 `role="status"` 이며 `fail_message` 는 `role="alert"` 이다. `gauge` 는 `role="progressbar"` 에 정수 `aria-valuenow` 와 `aria-label=gaugeLabel` 이고 판 루트는 loading 일 때 `aria-busy` 다. `hold_button` 은 `<button type="button">` 이고 접근 가능한 이름은 글 그대로다(별도 `aria-label` 없음). loading 에서만 `disabled` 이고 누르는 동안 같은 노드가 유지된다(Tab 으로 닿은 요소에 Space 를 이어 누른다). `select-none touch-none [-webkit-touch-callout:none]` 를 단다(S4a 주 · TC-016 (5)).
- C8 상태별 요소: 마운트 전(서버 렌더 포함)에는 `shake_start`·`permission_note` 가 없다. 마운트 뒤 센서가 있고 idle 이면 둘이 각 1개이고 센서가 없으면 0개다. `shake_start` 는 shaking·denied 에서 사라진다. `shake_prompt` 는 shaking 에서만 있다. `denied_notice` 는 `sensor==="denied"` 일 때만 있다. `alt_hint`·`hold_button` 은 idle 에서 늘 있다. exhausted 에는 `gauge`·`shake_start`·`hold_button` 이 없다. error·offline 에는 `fail_message`·`retry_button` 이 있고 `remaining` 은 그대로다.
- C9 뽑기 페이지: `cookies()`(`next/headers`)에서 `omikuji_token` 을 읽어 `readDrawToken` 으로 거른다. 토큰이 있을 때만 `draw-store` 모듈의 `getDrawStore()`(시험이 이 함수를 대체한다)로 `remainingFor(store, token, kstDateKey(new Date()))` 를 부른다. 0 이면 `lastResultPath=omikujiResultPath(오늘 · 3)` 이다. 응답 HTML 에 토큰 문자열이 나오지 않는다. `generateMetadata` 는 쿠키와 저장소를 읽지 않는다(`title` 은 `OMIKUJI_DRAW_COPY_KO.title` · `description` 은 `intro` · `alternates` 는 `findPublicPage("omikuji")` 가 있을 때 `alternatesMetadata(page, "ko")`). 기본 export 는 `export default async function` 이고(TASK-0a `exports.test.ts` 가 이 꼴을 본다) `export const dynamic = "force-dynamic"` 을 둔다. ko 가 아니면 `notFound()` 다(`type/page.tsx` 의 `pageContext` 뒤 `locale !== "ko"` 꼴). JSON-LD 는 `webPageJsonLdBlock(findPublicPage("omikuji"), "ko", intro)` 하나이고 FAQ 는 없다. 머리는 `type/page.tsx` 와 같은 `main` 틀과 `ui.meta.brand` 링크다.
- C10 발급 API: 순서는 ADR 2.4 와 같다. content-type 은 `application/json`(뒤 `;charset` 허용)만 받는다. 응답은 `cache-control: no-store` 와 `content-type: application/json` 이다. `replay` 는 `!fresh` 이고 `remaining` 은 `3 − countDraws(token · 오늘)`(오늘은 지금 시각의 KST 날짜)이며 `kstDay`·`drawIndex`·`visit` 은 그 행의 값이다. 새 발급일 때만 `purgeIssuedBefore(now − 130일)` 를 부른다. 던져도 응답은 그대로이고 `console.warn` 한 줄만 남긴다.
- C11 패널에서 결과로: 발급 응답이 `replay:false` 이면 `rememberFreshDraw({ kstDay · drawIndex · input: state.input · visit: body.visit })` 뒤 `router.replace(body.resultPath)` 다. `replay:true` 이면 기록 없이 `replace` 만 한다. `input` 은 처음 100 에 닿게 한 조작(`shake`/`alt`)이고 TASK-3 시험이 이 값을 본다. 이동하는 동안 화면은 loading 으로 둔다.
- C12 등록표: `listPublicPages()` 가 유형 항목 뒤 약관 앞에 `entry("omikuji", "omikuji", null, new Map([["ko", publicPath("ko", "/omikuji")]]))` 를 낸다. `locales` 에 `ko` 가 없으면 내지 않는다. `publicPageTitle`·`publicPageHeading` 은 TASK-0a 가 이미 `omikuji` 를 처리한다. `faq-items.ts`·`sitemap-entries.ts`·`page-json-ld.ts` 는 고치지 않는다(`faqItemsFor` 는 null 이고 대체 주소는 ko·x-default 로 자연히 나온다). 새 개수는 47→48 · 경로 93→94 · ko 47→48 · en 46 그대로 · 종류별 `omikuji: 1` 이다.
- C13 처리방침 글(합니다체 · `KR.ko.json` 「쿠키와 방문 통계」 조항 끝에 문단 셋): 흔들어 뽑는 운세 기능이 쿠키 `omikuji_token`(무작위 식별자)과 뽑은 날짜·회차·결과·발급 시각을 저장하고 생년월일·소원·움직임 센서 값은 받지 않는다/하루 세 번 제한과 같은 결과 다시 보기와 이용 통계에 쓴다/발급 기록은 발급 뒤 130일이 지나면 지우고 쿠키는 마지막으로 뽑은 날부터 130일 뒤 사라진다.

### 그 밖

- 이관 SQL 은 ADR 2.3 그대로다(`unique (draw_token, request_key)`·`unique (draw_token, kst_day, draw_index)`·`check` 둘·`omikuji_draws_issued_idx`). 넣기 문장 `insert … select … from omikuji_draws where draw_token = ? and kst_day = ? having count(*) < 3 on conflict do nothing` 이 `node:sqlite` 에서 도는지는 이 세션에서 확인하지 못했다. batch 1 첫 단위 시험이 먼저 본다.
- 다시 읽기에서 행의 `draw_id` 가 이번에 만든 것과 같으면 새 발급이다. 날짜가 바뀐 뒤 같은 요청 키는 앞 날짜의 행을 돌려준다.
- 게이지 색은 `var(--color-text)` 한 색이고 홈은 `var(--color-ink-soft)` 에 `var(--color-border)` 테두리다. 채움은 CSS 변수(`--gauge` 와 움직임 줄이기용 `--gauge-step` = 25 단위)로 준다. 장밋빛을 게이지에 쓰지 않는다. 기다림 점 셋은 `motion-reduce:` 에서 멈춘다.
- 2.6 상수를 실기기에서 바꾸면 `gauge.ts` 만 고치고 PR 본문에 값과 기기를 적는다. 시험은 상수를 import 해서 쓴다.
- Next 16 문서 확인: `cookies.md`(페이지에서 `await cookies()` 를 읽으면 동적 렌더)·`route.md`(`POST(request: Request)` 가 `Response`)·`generate-metadata.md`. 구현 워커는 `apps/web/node_modules/next/dist/docs/` 에서 다시 본다.
- 이 문서 작성 세션의 한계: 코드를 실행하지 못해(`node -e` 차단 · 코드 미수정 역할) SQL 구문과 jsdom 의 `@opennextjs/cloudflare` import 는 미확인이다(R1 · 위 첫 항목).
