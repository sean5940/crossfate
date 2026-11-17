<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: omikuji-draw
task-id: TASK-0a
input-docs:
  - .planning/epics/omikuji-draw/brief.md
  - .planning/epics/omikuji-draw/tasks/TASK-0a.md
  - .planning/epics/omikuji-draw/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0035 6절 스텁·공용 상수·문구 풀 21편·메모리 저장소와 N절 확인 항목

## 판정 요약

- 만드는 것: ADR-0035 6절 새 파일 27개(실제 값과 스텁)와 기존 파일 5곳 수정(`PublicPageKind` 갈래·해요체 출처)과 시험 파일 2개 신규. 사용자에게 보이는 변화는 없다(라우트 둘 `notFound()`, POST 501).
- 지금 판정할 것:
  - 대운 첫 글 풀이 셋째 문장을 brief 4.2 예시(「좋은 흐름은 곁의 사람과 나눌수록 오래가요.」)에서 「좋은 일은 곁의 사람과 나눌수록 오래가요.」로 한 단어 바꿔 쓴다. 흐름을 주어로 세운 추상 은유라 AGENTS.md 「사용자 노출 문구」 규칙과 부딪힌다(위치: brief.md 4.2 「풀이(대운 예시)」). 나머지 예시는 글자 그대로 쓴다.
  - 시험 파일 `apps/web/server/omikuji/__tests__/exports.test.ts` 를 더한다. task 2절은 `omikuji.test.ts` 만 적었지만 V4(6절 심볼이 모두 export 된다)는 typecheck 만으로 못 받는다(아무도 import 하지 않는 스텁은 export 가 빠져도 통과한다). 앞 에픽 `adr-0029-exports.test.ts` 와 같은 꼴이다.
  - batch 를 12개로 나눈다(권장 3개와 다르다). 한 batch 5파일 상한을 지키려는 것이다.
- 남은 위험: 문구 풀 21편(batch 8)이 한 워커 세션에 끝나지 않으면 needs_human 이다(앞 batch 는 커밋돼 있으니 PR 을 둘로 가르면 된다. task N절). 이 세션은 Bash 를 못 써서 `origin/main` 이관 번호와 운영 응답 헤더를 못 봤다(아래 미결 둘). V5 는 문서 존재 확인이라 기계 게이트가 없다. `verify_gate_mapping.py` 도 이 세션에서 돌리지 못했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `origin/main` 의 최신 이관 번호(이 worktree 의 base `origin/epic/omikuji-draw` 는 `0009_smoke_markers.sql` 까지) | impl-worker (batch 1 착수 전) | `git ls-tree --name-only origin/main apps/web/migrations/` 로 확인해 PR 본문 V5 (가) 칸과 6절에 적는다. 0010 이 비어 있으면 `0010_omikuji_draws.sql` 그대로 |
| 운영 응답의 `Permissions-Policy` 가 `accelerometer`·`gyroscope` 를 막는지 | impl-worker (batch 1 착수 전) | `curl -sI https://crossfate.app/` 의 헤더를 PR 본문 V5 (나) 칸에 적는다. 저장소 코드에는 설정이 0건이라 Cloudflare 쪽 규칙이 있을 때만 막힌다 |

## 1. 가정·전제

- A1: `omikuji copy <grade>` 의 `<grade>` 는 영문 키(`daeun`·`jungun`·`soun`·`botong`·`sohyung`·`junghyung`·`daehyung`)다. `it.each(OMIKUJI_GRADES)` 한 줄로 일곱이 나오고 시험 이름은 `omikuji copy ${grade}` 다.
- A2: `OmikujiVerse.no` 는 단계마다 1·2·3 이다(D1 `verse_no` 는 0 이상이면 되지만 1부터가 읽기 쉽다). 번호는 단계 안에서 유일하고 쓴 번호는 다시 쓰지 않는다(ADR 2.5).
- A3: ADR·V2 의 「여섯 칸」은 `no` 와 문구 다섯 칸(`chojang`·`jungjang`·`jongjang`·`reading`·`todo`)이다. `validateOmikujiVerses` 는 문구 다섯 칸이 `trim()` 뒤 비지 않았는지와 `no` 가 0 이상 정수인지를 보고 흉 낱말 검사는 문구 다섯 칸 전부(시조 포함)에 건다.
- A4: 스텁의 반환값은 타입이 허용하는 중립값이고 예외를 던지지 않는다. 예: `drawVisit` → `'first'`/`kstDayDiff` → `0`/`drawOutcome` → `{ grade: 'botong', verseNo: 0 }`/`parseDrawRequest`·`loadResultView` → `null`/`handleDrawRequest` → 상태 500 의 `store_failed` 응답/`motionSupport` → `'unavailable'`. 안 쓰는 인자는 `void x;` 로 받아 lint 경고를 늘리지 않는다(기준선은 오류 0 경고 2).
- A5: 컴포넌트 스텁의 반환 타입은 `JSX.Element | null` 이다(ADR 6절은 `JSX.Element`). `null` 을 돌려주려면 이렇게 넓혀야 한다. 구현 task(TASK-1·2·3)가 본문을 채울 때 `JSX.Element` 로 좁힌다. 클라이언트 컴포넌트 다섯은 첫 줄에 `"use client"` 를 둔다. `OmikujiResult` 는 서버 컴포넌트라 지시문이 없다.
- A6: `getDrawStore()` 스텁은 모듈 안에 하나 만든 `createMemoryDrawStore()` 를 재사용한다(호출마다 새로 만들면 발급 기록이 사라진다). TASK-1 이 D1·파일 구현을 고르게 바꾼다. 고르는 꼴은 `getReactionStore`(`apps/web/server/reactions/reaction-store.ts:28-33`)를 따르길 권한다. ADR 문구 「`store()` 가 고른 구현 위에」와 효과가 같다. `Store` 인터페이스가 db 핸들을 내보내지 않기 때문이다.
- A7: `apps/web/lib/copy/haeyo.ts` 는 `scripts/qa/haeyo-check.ts` 가 평 node 로도 읽는다. 그래서 `copy.ts`·`verses.ko.ts` 는 `node:fs`·`server-only`·`next/*` 를 끌어오지 않고 타입만 `import type` 으로 가져온다. `haeyo.ts` 는 `verses.ts` 를 import 하지 않는다.
- A8: `omikujiCopyViolations(pool, check)` 의 기본 점검기는 `conventionsCopyCheck()`(`apps/web/server/guides/guide-copy.ts:97`)다. `verses.ts` 가 이 모듈을 정적으로 import 하므로 `verseFor` 를 쓰는 서버 코드(TASK-2)의 번들에 `node:fs` 가 딸려 온다(`lib/db/index.ts` → `file.ts` 가 이미 싣는 선례가 있다). 문제가 되면 `check` 를 필수 인자로 바꾸고 PR 본문에 ADR 6절과 다르다고 적는다. 이 task 의 `build` 는 스텁뿐이라 못 드러내므로 TASK-2 가 workerd 프리뷰로 본다.
- A9: 새 화면 컨테이너. 이 task 는 화면을 그리지 않는다. 컨테이너는 ADR-0035·UXDR-0028 이 라우트 둘로 정했다. 모달·바텀시트를 배제하는 근거는 결과가 새로고침해도 같은 결과로 열리고 공유의 도착점이 되므로 주소가 있어야 한다는 것이다(brief 4.3). 시안 헤더 모양은 근거로 쓰지 않았다.
- A10: `publicPageTitle`·`publicPageHeading` 의 `'omikuji'` 값은 `OMIKUJI_DRAW_COPY_KO.title` 그대로이고 제목 접미는 붙이지 않는다(`type_index` 가 `hubTitle` 을 그대로 내는 꼴). TASK-1 의 `generateMetadata` title 도 같은 값이어야 `llms.txt` 와 페이지 제목이 어긋나지 않는다. ko 가 아니면 `missing()` 으로 던진다.

## 2. 영향 파일

`apps/web` 안 `omikuji` 문자열이 0건이라 새 디렉터리 셋(`server/omikuji`·`components/omikuji`·`content/omikuji`)은 지금 없다. 새 파일 경로는 task 2절과 `context/TASK-0a.md` 2절에서 왔고 형제 디렉터리(`server/reactions`·`components/type-pages`·`content/type-pages`)와 꼴이 같다. 상태 표기: 값 = 실제 값/스텁 = A4 규칙/혼합 = 일부만 실제 값.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/omikuji/grades.ts` | 신규(값) | 단계·이름·확률표·일일 한도·입력·방문 상수. 전부 실제 값 | read |
| `apps/web/server/omikuji/paths.ts` | 신규(값) | 경로 함수와 공유 주소 상수. `publicPath`(`apps/web/i18n/public-path.ts:4`)를 부른다 | read |
| `apps/web/server/omikuji/token.ts` | 신규(값) | 토큰 쿠키 이름·수명·발급·읽기·쿠키 문자열. Web Crypto 사용 | read |
| `apps/web/server/omikuji/random.ts` | 신규(혼합) | `drawOutcome` 만 스텁(TASK-1). 나머지는 값 | read |
| `apps/web/server/omikuji/draw-store.ts` | 신규(혼합) | 타입·상수·`remainingFor` 는 값. `getDrawStore` 는 메모리 저장소 스텁(A6) | read |
| `apps/web/server/omikuji/memory-draw-store.ts` | 신규(값) | ADR 2.3 판정과 같은 결과의 시험용 저장소와 `failNext`. 꼴은 `apps/web/server/reactions/memory-reaction-store.ts` | read |
| `apps/web/server/omikuji/visit.ts` | 신규(혼합) | `RETURN_WINDOW_DAYS`·`DrawKey` 는 값. `kstDayDiff`·`drawVisit` 은 스텁(TASK-1) | read |
| `apps/web/server/omikuji/d1-draw-store.ts` | 신규(스텁) | `createD1DrawStore(db)`. 메모리 저장소를 돌려주는 스텁(TASK-1 이 SQL 로 교체) | read |
| `apps/web/server/omikuji/file-draw-store.ts` | 신규(스텁) | `createFileDrawStore(dir)`. 같은 꼴 | read |
| `apps/web/server/omikuji/handle-draw.ts` | 신규(혼합) | 상수 둘·타입 셋은 값. 함수 셋은 스텁 | read |
| `apps/web/server/omikuji/result-view.ts` | 신규(혼합) | `import 'server-only'`. `inkArtSrc`·타입은 값. `loadResultView` 는 스텁 | read |
| `apps/web/server/omikuji/verses.ts` | 신규(값) | `HYUNG_FORBIDDEN_TERMS`(열아홉 낱말)·`PRICE_PATTERN`·`verseFor`·`validateOmikujiVerses`·`omikujiCopyViolations`·`readingSummary` | read |
| `apps/web/content/omikuji/verses.ko.ts` | 신규(값) | `OmikujiVerse`·`OMIKUJI_VERSES_KO`. 단계마다 3편 모두 21편 | read |
| `apps/web/components/omikuji/copy.ts` | 신규(값) | `OMIKUJI_DRAW_COPY_KO`·`OMIKUJI_RESULT_COPY_KO`. 값은 brief 4.1·4.2 표와 글자까지 같다 | read |
| `apps/web/components/omikuji/gauge.ts` | 신규(혼합) | 상수 넷·`INITIAL_SHAKE`·타입은 값. 함수 넷은 스텁 | read |
| `apps/web/components/omikuji/draw-state.ts` | 신규(스텁) | 타입과 함수 셋 스텁 | read |
| `apps/web/components/omikuji/draw-client.ts` | 신규(혼합) | `FRESH_DRAW_KEY`·타입은 값. 함수 셋은 스텁 | read |
| `apps/web/components/omikuji/share-image.ts` | 신규(혼합) | `SHARE_IMAGE_SIZE`·타입은 값. 나머지는 스텁(`OMIKUJI_BRUSH_FONT_FAMILY` 는 `"serif"`) | read |
| `apps/web/components/omikuji/OmikujiDrawPanel.tsx` | 신규(스텁) | `null` 반환. props 타입은 값 | read |
| `apps/web/components/omikuji/OmikujiDrawTracker.tsx` | 신규(스텁) | `null` 반환 | read |
| `apps/web/components/omikuji/OmikujiSaveButton.tsx` | 신규(스텁) | `null` 반환 | read |
| `apps/web/components/omikuji/OmikujiShareBox.tsx` | 신규(스텁) | `null` 반환 | read |
| `apps/web/components/omikuji/OmikujiSajuCta.tsx` | 신규(스텁) | `null` 반환 | read |
| `apps/web/components/omikuji/OmikujiResult.tsx` | 신규(스텁) | 서버 컴포넌트. `null` 반환 | read |
| `apps/web/app/[locale]/omikuji/page.tsx` | 신규(스텁) | 기본 export 가 `notFound()` | read |
| `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx` | 신규(스텁) | 기본 export 가 `notFound()` | read |
| `apps/web/app/api/omikuji/draws/route.ts` | 신규(스텁) | `POST` 가 501 | read |
| `apps/web/server/omikuji/__tests__/omikuji.test.ts` | 신규(시험) | `omikuji verses valid`·`omikuji copy ui`·`omikuji copy <grade>` 일곱·`omikuji grade weights sum` 과 V2·V3 공용 값 단언. `omikuji ink assets exist` 는 TASK-2 | read |
| `apps/web/server/omikuji/__tests__/exports.test.ts` | 신규(시험) | V4. 6절 심볼마다 그 파일에 export 줄이 있는지 소스를 읽어 본다(`apps/web/test-support/__tests__/adr-0029-exports.test.ts` 꼴) | read |
| `apps/web/server/seo/public-pages.ts` | 수정 | `PublicPageKind`(15행)에 `"omikuji"` 를 더한다. `listPublicPages()` 항목은 더하지 않는다(TASK-1) | qmd |
| `apps/web/server/seo/page-seo.ts` | 수정 | `publicPageTitle`(32행)·`publicPageHeading`(76행)의 switch 에 `case "omikuji"` 를 더한다. `default: throw` 가 있어 typecheck 는 안 깨지지만 TASK-1 이 항목을 등록하면 `llms-txt.ts:27` 이 던진다 | qmd |
| `apps/web/server/seo/__tests__/page-seo.test.ts` | 수정 | `omikuji` 갈래의 제목·제목 글(ko)과 ko 아닌 언어에서 던지는 것을 단언한다 | read |
| `apps/web/lib/copy/haeyo.ts` | 수정 | `listKoreanScreenSentences`(209행)에 `collectOmikuji` 를 더한다. 고정 문구 두 개와 풀이·todo(시조 제외)를 담는다 | qmd |
| `apps/web/lib/copy/__tests__/haeyo.test.ts` | 수정 | 새 출처가 목록에 들고 합쇼체 위반이 0 인지 단언한다 | read |

**손대지 말 것**: `listPublicPages()` 의 지금 항목과 순서(`public-pages.test.ts:52-54` 가 47개·93개를 고정한다)/기존 `Store`·`ReactionStore`/`ANALYTICS_EVENT_PARAMS`(TASK-2)/기존 해요체 검사 대상 문장과 `HAEYO_ALLOWLIST`/CIC-0001 다섯 명령/인수 시험 경로/`ultra.config.json`/`.github/workflows/ci.yml`/`apps/web/migrations/`·`KR.ko.json`·`privacy-placement.ts`(TASK-1).

## 3. Commit 로드맵

한 batch 는 1 책임 1 commit 이고 파일 5개·200줄 이하다. `omikuji.test.ts` 는 batch 1 에서 만들고 batch 2·3·4·5·7·8 이 같은 파일에 `describe` 를 더한다. 경계값·null 빈값·판정 순서를 새로 쓰는 batch 는 검증 칸에 시험 이름을 적고 시험 파일을 포함 파일에 넣었다. 시험 명령은 `corepack pnpm test apps/web/server/omikuji` 이고 매 batch 끝에 `corepack pnpm typecheck` 를 함께 돈다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 단계·경로·토큰 상수 | `apps/web/server/omikuji/grades.ts` `apps/web/server/omikuji/paths.ts` `apps/web/server/omikuji/token.ts` `apps/web/server/omikuji/__tests__/omikuji.test.ts` | `omikuji grade weights sum`(합 10000)/`parseResultParams` 경계(`1`·`3` 은 값이고 `0`·`4`·`01`·`2026-1-5`·빈 문자열은 null)/`omikujiShareUrl`·`displayShareUrl`/`readDrawToken`(대문자·31자·33자·`null` 헤더는 null. 다른 쿠키 사이에 낀 값은 통과)/`drawTokenCookieString` 두 꼴(`Secure` 유무)/`newDrawToken` 형식 |
| 2 | 난수와 문구 풀 틀 | `apps/web/content/omikuji/verses.ko.ts`(인터페이스와 일곱 단계 빈 배열) `apps/web/server/omikuji/random.ts` `apps/web/server/omikuji/__tests__/omikuji.test.ts` | `uniformInt` 거절 표집 경계(한계값 `2^32 - (2^32 mod n)` 이상을 버리고 다시 뽑는지. 한계값 다음에 작은 값을 주는 가짜 난수로 호출 횟수 2)/`createSeededRandom` 같은 시드는 같은 열/값 범위 `0 <= x < 2^32`/`n = 1` 이면 항상 0 |
| 3 | 발급 기록 저장소 타입과 메모리 구현 | `apps/web/server/omikuji/visit.ts` `apps/web/server/omikuji/draw-store.ts` `apps/web/server/omikuji/memory-draw-store.ts` `apps/web/server/omikuji/__tests__/omikuji.test.ts` | `createMemoryDrawStore`: 넷째 `issueDraw` → `exhausted`/같은 요청 키 둘째 → 앞 행 `fresh: false`(3행을 다 쓴 뒤·날짜가 바뀐 뒤에도 앞 행)/토큰이 다르면 독립/`failNext('issueDraw')` 다음 호출만 throw 하고 상태는 그대로/`remainingFor(store, null, day)` = 3/`countDraws` 0~3/`purgeIssuedBefore` 가 지운 수를 돌려주고 경계 시각 행은 남김/시드 복사 |
| 4 | 고정 문구 | `apps/web/components/omikuji/copy.ts` `apps/web/server/omikuji/__tests__/omikuji.test.ts` | 두 객체의 각 칸이 brief 4.1·4.2 문구 표와 같음. `remaining(0..3)` 네 줄/`ordinal(1..3)`/`redraw(1)`·`redraw(2)`/`inkAlt` 일곱/`todoPrefix`·`imageFooter` 리터럴 |
| 5 | 문구 검사 함수 | `apps/web/server/omikuji/verses.ts` `apps/web/server/omikuji/__tests__/omikuji.test.ts` | 합성 풀로 `validateOmikujiVerses` 가 어긴 것마다 `<grade>#<no>: <이유>` 를 내는지(단계 누락/3편 미만/`retired` 만 있는 단계/`no` 중복/빈 칸/시조 줄바꿈/`todo` 앞말/흉 낱말/가격 꼴)/`verseFor` 는 `retired` 도 찾고 없는 번호는 `null`/`readingSummary`(첫 `.`·`?`·`!` 까지. 없으면 전체)/`omikuji copy ui` |
| 6 | 서버 스텁 | `apps/web/server/omikuji/handle-draw.ts` `apps/web/server/omikuji/result-view.ts` `apps/web/server/omikuji/d1-draw-store.ts` `apps/web/server/omikuji/file-draw-store.ts` | `corepack pnpm typecheck`. 값 상수(`OMIKUJI_DRAWS_ENDPOINT`·`REQUEST_KEY_PATTERN`·`inkArtSrc`)의 단언은 batch 7 이 `omikuji.test.ts` 에 함께 더한다 |
| 7 | 클라이언트 모듈 스텁과 상수 | `apps/web/components/omikuji/gauge.ts` `apps/web/components/omikuji/draw-state.ts` `apps/web/components/omikuji/draw-client.ts` `apps/web/components/omikuji/share-image.ts` `apps/web/server/omikuji/__tests__/omikuji.test.ts` | `corepack pnpm typecheck`. 상수(`SHAKE_NOISE_FLOOR` 3/`SHAKE_TARGET` 300/`HOLD_DURATION_MS` 1500/`SENSOR_SILENCE_MS` 3000/`INITIAL_SHAKE`/`FRESH_DRAW_KEY`/`SHARE_IMAGE_SIZE`)와 batch 6 의 값 상수 셋을 한 줄씩 `toEqual` 로 단언 |
| 8 | 문구 풀 21편 | `apps/web/content/omikuji/verses.ko.ts` `apps/web/server/omikuji/__tests__/omikuji.test.ts` | `omikuji verses valid`(빈 배열)/`omikuji copy daeun` 에서 `omikuji copy daehyung` 까지 일곱/흉 셋 문구 다섯 칸의 낱말·가격 일치 0/단계마다 `retired` 아닌 글 3편 이상 |
| 9 | 해요체 출처 | `apps/web/lib/copy/haeyo.ts` `apps/web/lib/copy/__tests__/haeyo.test.ts` | `corepack pnpm test apps/web/lib/copy`: 목록에 두 고정 문구(함수 칸 견본 인자 포함)와 풀이·todo 가 있고 시조는 없음/새 출처의 `listFormalViolations` 가 빈 배열 |
| 10 | `PublicPageKind` 갈래 | `apps/web/server/seo/public-pages.ts` `apps/web/server/seo/page-seo.ts` `apps/web/server/seo/__tests__/page-seo.test.ts` | `corepack pnpm test apps/web/server/seo`: 기존 `public-pages.test.ts` 가 항목 수 47·경로 93 그대로/새 갈래의 제목·제목 글/ko 아닌 언어는 던짐 |
| 11 | 클라이언트 컴포넌트 스텁 | `apps/web/components/omikuji/OmikujiDrawPanel.tsx` `apps/web/components/omikuji/OmikujiDrawTracker.tsx` `apps/web/components/omikuji/OmikujiSaveButton.tsx` `apps/web/components/omikuji/OmikujiShareBox.tsx` `apps/web/components/omikuji/OmikujiSajuCta.tsx` | `corepack pnpm typecheck`/`corepack pnpm --filter @crossfate/web lint`(경고 수 기준선 2 그대로) |
| 12 | 결과 컴포넌트·라우트 스텁과 export 시험 | `apps/web/components/omikuji/OmikujiResult.tsx` `apps/web/app/[locale]/omikuji/page.tsx` `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx` `apps/web/app/api/omikuji/draws/route.ts` `apps/web/server/omikuji/__tests__/exports.test.ts` | `exports.test.ts`(6절 심볼 전부)와 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw` 한 번(다섯 명령). 라우트는 `corepack pnpm build` 가 잡는다. Next 16 docs 확인 지점은 5절 리스크 5 |
## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 12 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw` 가 install·typecheck·lint·build 를 돌린다. 인수 경로 diff 는 `git diff --stat origin/epic/omikuji-draw -- test/acceptance integration_test/acceptance` 출력이 비어 있는지 본다 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/omikuji-draw -- test/acceptance integration_test/acceptance` 출력이 비어 있다). <!-- style-exempt: task V 원문 인용 --> |
| V1 | 12 | unit | 위 둘째 명령(`corepack pnpm test --exclude '**/acceptance/**'`)이 전체 단위 시험(기존 `public-pages.test.ts` 47·93과 `haeyo.test.ts`·`page-seo.test.ts` 포함)에서 실패 0 | 위와 같음 |
| V2 | 1 | unit | `omikuji grade weights sum`: `OMIKUJI_GRADE_WEIGHTS` 일곱 값의 합 10000. 값이 1000·1500·2500·3000·1200·600·200 | `corepack pnpm test apps/web/server/omikuji` 에서 `omikuji verses valid`·`omikuji copy ui`·`omikuji copy <grade>` 일곱·`omikuji grade weights sum` 이 통과하고 건너뜀이 0 이다. 같은 파일에 공용 값 단언을 함께 둔다: `OMIKUJI_DRAW_COPY_KO`·`OMIKUJI_RESULT_COPY_KO` 의 각 칸이 brief.md 4.1·4.2 문구 표와 같고, 흉 셋의 모든 글 여섯 칸에 `HYUNG_FORBIDDEN_TERMS`·`PRICE_PATTERN` 일치가 0개이며, 단계마다 `retired` 가 아닌 글이 3편 이상이다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 4 | unit | 두 문구 객체의 각 칸을 brief 표 글자와 `toBe` 로 견준다(함수 칸은 `remaining` 0~3/`ordinal` 1~3/`redraw` 1~2) | 위와 같음 |
| V2 | 5 | unit | `omikuji copy ui`: `omikujiCopyViolations` 의 `grade: null` 항목이 빈 배열. `validateOmikujiVerses` 판정 규칙을 합성 풀로 단언 | 위와 같음 |
| V2 | 8 | unit | `omikuji verses valid`/`omikuji copy <grade>` 일곱(`it.each(OMIKUJI_GRADES)`)/흉 셋 문구 다섯 칸 × 3편 모두 낱말·가격 일치 0/단계마다 `retired` 아닌 글 3편 이상/`skip`·`todo` 시험 0 | 위와 같음 |
| V3 | 1 | unit | `omikujiShareUrl('https://x.example')` = `https://x.example/omikuji?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw`. `readDrawToken` 이 32자 소문자 hex 밖(대문자·길이 31·33·빈 값·`null`)에서 null | 같은 파일에서 `createMemoryDrawStore` 가 같은 토큰·KST 날짜에 넷째 `issueDraw` 를 `exhausted` 로, 같은 요청 키 둘째 호출을 같은 행 `fresh: false` 로 돌려주고 `failNext('issueDraw')` 다음 호출이 throw 하는지, `remainingFor(store, null, day)` 가 3 인지 단언한다. `omikujiShareUrl('https://x.example')` 가 `https://x.example/omikuji?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw` 이고 `readDrawToken` 이 32자 소문자 hex 밖에서 null 인지도 본다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 3 | unit | 넷째 `issueDraw` → `{ kind: 'exhausted' }`/같은 요청 키 둘째 → 같은 `drawId` 와 `fresh: false`/`failNext('issueDraw')` 다음 한 번 throw/`remainingFor(store, null, '2026-11-15')` = 3 | 위와 같음 |
| V4 | 12 | unit | `exports.test.ts`: `context/TASK-0a.md` 2절 이름 목록의 이름마다 그 파일에 `export (async )?(function|const|interface|type|class) <이름>` 줄이 있음. 이름 겹침 없음 | ADR-0035 6절 새 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 한 줄씩 적는다. |
| V4 | 12 | static | `corepack pnpm typecheck`(루트 `tsc --build --force`로 `apps/web` 포함)와 `corepack pnpm build`(라우트 세 개 컴파일) | 위와 같음 |
| V5 | 12 | static | 기계 판정 수단이 없는 문서 요건이다. 이 문서 N절 「V5 확인 항목」 표가 (가)~(마)를 포함하고 `context/TASK-0a.md` 5절 표와 같은 항목 수인지 워커가 6절 `V 대조` 칸에 적는다. PR 본문에도 같은 표를 옮긴다 | `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 전부의 답이 한 줄씩 있다. 그 가운데 (가) 다음 이관 번호, (나) 운영 응답의 `Permissions-Policy` 가 `accelerometer`·`gyroscope` 를 막는지와 그 자리, (다) 처리방침 KR 판(`apps/web/lib/legal.ts` `EDITIONS`)에 항목을 더하는 자리와 그 판 목록·문단을 글자로 견주는 시험 파일 목록(인수 시험 포함), (라) `PublicPageKind` 로 갈리는 코드 자리, (마) 파일 저장소 디렉터리와 `store()` 가 구현을 고르는 꼴이 있다. <!-- style-exempt: task V 원문 인용 --> |

## 5. 리스크·트레이드오프

- 리스크 1(공용 심볼 fan-in): 고치는 기존 공용 심볼은 `PublicPageKind`·`publicPageTitle`·`publicPageHeading`·`listKoreanScreenSentences` 다. graphify skip 사유: worktree 에서 graphify MCP 가 막힌다(위임 brief 지시). 대신 Grep 으로 셌다. `PublicPageKind` 로 갈리는 코드는 6곳이다(N절 (라)). 5곳을 넘지만 변경은 합 타입에 값을 더하는 것뿐이고 등록표 항목을 안 더해 런타임 경로가 바뀌지 않는다. 분기마다 `default` 또는 `!==` 비교라 typecheck 가 깨지지 않는다. `listKoreanScreenSentences` 호출처는 3곳이다(`haeyo.test.ts`/`scripts/qa/haeyo-check.ts:28-29`/인수 `task6-copy-all.test.ts:92·119·132`). 인수 시험은 목록 전체의 합쇼체 위반 0 을 보므로 batch 9 가 같은 단언을 단위 시험으로 먼저 본다.
- 리스크 2(해요체 목록의 함수 칸): `collect()`(`haeyo.ts:66-79`)는 견본 인자가 없는 함수 칸을 만나면 던진다. `collectOmikuji` 가 `remaining: [[0],[1],[2],[3]]`·`ordinal: [[1],[2],[3]]`·`redraw: [[1],[2]]` 를 넘겨야 한다. 빠뜨리면 `haeyo.test.ts` 전체와 인수 `task6-copy-all` 이 던진다.
- 리스크 3(문구 풀 부분 문자열 함정): 시험은 부분 문자열로 본다(`context/TASK-0a.md` 4절 S4a 주). 흉 셋 글에서 소망하다(망하)·병행·병아리(병)·죽순(죽)·사고방식(사고)·큰일·없애다·위험하다 같은 낱말을 피한다. 쓰는 동안 의심 낱말을 먼저 훑는다.
- 리스크 4(처리방침 조항 수): TASK-1 이 조항을 더하면 `REACTION_PLACEMENT["KR.ko"].clauseCount`(지금 14)와 달라져 `privacy-placement.test.ts:32` 가 깨진다. N절 (다)에 적어 TASK-1 이 같이 고치게 한다.
- 리스크 5(Next 16 지점, batch 12): 이 worktree 에는 `apps/web/node_modules` 가 없어 `next/dist/docs` 를 못 읽었다. 워커는 `corepack pnpm install` 뒤 `apps/web/node_modules/next/dist/docs/` 에서 확인한다. (a) 페이지 스텁의 기본 export 가 `never` 를 돌려도 `.next/types` 검사를 통과하는지(못 하면 `JSX.Element | null` 반환에 `notFound()` 호출로 바꾼다). (b) `[day]/[n]` 동적 구간의 `notFound()` 가 빌드를 깨지 않는지. (c) `route.ts` 의 `POST` 가 `Request` 인자 없이 `new Response(null, { status: 501 })` 를 돌려도 되는지.
- 대응: 확인 지점은 batch 검증 칸과 N절에 넣었다. 문구 풀은 값 batch 중 마지막(8)으로 미뤘다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit)`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 일부 충족(`omikuji grade weights sum`) · unit `apps/web/server/omikuji/__tests__/omikuji.test.ts`<br>V3 일부 충족(`omikujiShareUrl('https://x.example')` 원문 주소, `readDrawToken` 대문자·31자·33자·빈 값·null 에서 null) · unit 같은 파일<br>`GATE_PARTIAL_RESULT=green checks=1 sha=62e7cd6f files=1`<br>가정: impl 문서 frontmatter 가 `status: draft` 였으나 오케스트레이터가 자율 모드로 위임했고 HEAD 가 `sdlc approve` 커밋이라 승인된 것으로 보고 진행했다 | skip: 새 파일만 더했다. worktree 에서 graphify MCP 가 막힌다(위임 brief) | `token.ts` 의 판정 정규식을 `/^[0-9a-fA-F]{32,33}$/` 로 바꾸자 「토큰이 대문자이거나 31자·33자·빈 값이거나 헤더가 없으면 null 이다」 red(`GATE_PARTIAL_RESULT=red`), 되돌려 green | 테스트: omikuji.test.ts ← V2·V3 — 케이스 9개 / 경계값 3·단위 변환 3·판정 순서 2·null 빈값 1<br>테스트 이름: 제목 9개 대조, 걸린 것 없음(`omikuji grade weights sum` 은 필수 게이트 이름이라 영어 그대로)<br>케이스 판단: 시나리오 9개 = 케이스 9개. `displayShareUrl`·쿠키 문자열·`newDrawToken` 형식 셋은 task V 줄에 직접 대응하지 않고 3절 batch 1 검증 칸이 지정해 남겼다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | 매핑된 V 없음(4절에 batch 2 행이 없다). 3절 검증 칸 항목은 unit `omikuji.test.ts` 로 확인<br>`GATE_PARTIAL_RESULT=green checks=1 sha=62e7cd6f files=1`<br>`verses.ko.ts` 는 타입과 일곱 단계 빈 배열만 두었다. `omikuji verses valid`·`omikuji copy <grade>` 는 batch 8 몫이라 더하지 않았다(위임 brief) | skip: 새 파일만 더했다. worktree 에서 graphify MCP 가 막힌다 | `uniformInt` 의 `value < limit` 을 `value <= limit` 로 바꾸자 「버리는 시작값이 나오면 버리고 다음 값으로 다시 뽑는다」 red, 되돌려 green | 테스트: omikuji.test.ts ← V 직접 대응 없음(3절 batch 2 검증 칸 지정) — 케이스 5개 / 경계값 4·해당 없음 1<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개. 「같은 시드로 만든 두 난수는 같은 열을 낸다」 는 결함 종류에 맞지 않지만 계획이 지정한 결정론 확인이라 남겼다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 일부 충족(넷째 발급 소진, 같은 요청 키 둘째 호출이 같은 `drawId`·`fresh: false`, `failNext('issueDraw')` 다음 한 번 throw, `remainingFor(store, null, '2026-11-15')` = 3) · unit `omikuji.test.ts`<br>`GATE_PARTIAL_RESULT=green checks=1 sha=62e7cd6f files=1` | skip: 새 파일만 더했다. worktree 에서 graphify MCP 가 막힌다 | `memory-draw-store.ts` 의 요청 키 확인을 소진 판정 뒤로 옮기자 「같은 요청 키로 다시 보내면 3회를 다 쓴 뒤에도 횟수를 더 쓰지 않고 앞 발급을 돌려준다」 red, 되돌려 green | 테스트: omikuji.test.ts ← V3 — 케이스 8개 / 경계값 2·판정 순서 4·null 빈값 1·해당 없음 1<br>테스트 이름: 「앞 발급을 fresh 거짓으로 돌려준다」 → 「횟수를 더 쓰지 않고 앞 발급을 돌려준다」(내부 필드 이름 뺌)<br>케이스 판단: 시나리오 8개 = 케이스 8개. 시드 복사 1건은 3절 검증 칸 지정<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 일부 충족(두 문구 객체의 각 칸이 brief.md 4.1·4.2 표 글자와 같음, `remaining` 0~3·`ordinal` 1~3·`redraw` 1~2) · unit `omikuji.test.ts`<br>`GATE_PARTIAL_RESULT=green checks=1 sha=62e7cd6f files=1` | skip: 새 파일만 더했다. worktree 에서 graphify MCP 가 막힌다 | `copy.ts` 의 회차 낱말 「두」 를 「둘」 로 바꾸자 「회차 1~3 과 다시 뽑기 1~2 가 표의 줄로 나온다」 red, 되돌려 green | 테스트: omikuji.test.ts ← V2 — 케이스 4개 / 경계값 2·해당 없음 2(표 글자 대조는 V2 원문 요구)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 일부 충족(`omikuji copy ui` 가 실제 `conventionsCopyCheck` 로 고정 문구 위반 0, 합성 풀로 `validateOmikujiVerses` 규칙 열 가지) · unit `omikuji.test.ts`<br>`GATE_PARTIAL_RESULT=green checks=1 sha=62e7cd6f files=1`<br>가정: 단계 전체 위반 줄은 번호 자리에 `-` 를 쓴다(`soun#-: 단계가 없다`). `omikujiCopyViolations` 의 글 칸 이름은 `#<no>.reading`·`#<no>.todo`, 고정 문구 칸 이름은 `draw.title`·`result.inkAlt.daeun`·`draw.remaining(0)` 꼴이다. 기본 점검기는 A8 대로 `conventionsCopyCheck()` 를 정적으로 가져온다 | skip: 새 파일만 더했다. worktree 에서 graphify MCP 가 막힌다 | 흉 단계 거르기 줄을 늘 참이 아닌 식으로 바꾸고 `wishHint` 앞에 「다만」 을 넣자 「흉이 아닌 단계에 같은 낱말과 가격이 있어도」 행과 `omikuji copy ui` 와 batch 4 표 대조가 red(3건), 되돌려 green | 테스트: omikuji.test.ts ← V2 — 케이스 15개 / 경계값 2·단위 변환 1·판정 순서 8·null 빈값 3·해당 없음 1(`omikuji copy ui` 는 필수 게이트 이름)<br>테스트 이름: 「그 글을 짚은 위반 줄이 나온다」 → 「그 글을 가리키는 위반 줄이 나온다」, 「점검기가 짚은 글은」 → 「점검기에 걸린 글은」<br>케이스 판단: 시나리오 15개 = 케이스 15개(위반 표 10행 포함). 흉 아닌 단계 행은 흉 단계 두 행의 부정 짝이다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | 매핑된 V 없음. static `corepack pnpm typecheck` 는 마지막 전체 게이트에서 통과(`GATE_VERIFY_RESULT=green checks=5 sha=62e7cd6f tree=09b8d5e43f0d380114b65599229e1af7f308c56c tests=unset`). 값 상수 셋의 단언은 batch 7 시험에 있다 | skip: 새 파일만 더했다. worktree 에서 graphify MCP 가 막힌다 | 안 돌림: 스텁만 더했고 값 상수 단언은 batch 7 이 본다 | 테스트: 미작성 — 함수 셋은 A4 중립값 스텁이라 판정이 없다. 값 상수는 batch 7 에서 단언<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | 매핑된 V 없음. 3절 검증 칸의 상수 일곱과 batch 6 값 상수 셋을 unit `omikuji.test.ts` 「게이지·센서·요청·그림 상수가 원문 값과 같다」 로 단언<br>`GATE_PARTIAL_RESULT=green checks=1 sha=62e7cd6f files=1`, typecheck 는 마지막 전체 게이트 green | skip: 새 파일만 더했다. worktree 에서 graphify MCP 가 막힌다 | 안 돌림: 상수 되읽기 단언이라 값을 바꾸면 그대로 red 가 나는 꼴이다 | 테스트: omikuji.test.ts ← V 직접 대응 없음(3절 batch 7 검증 칸 지정) — 케이스 1개 / 해당 없음 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 충족(`omikuji verses valid`·`omikuji copy <grade>` 일곱·단계마다 3편 이상·흉 셋 금지 낱말과 가격 꼴 0) · unit `apps/web/server/omikuji/__tests__/omikuji.test.ts`<br>`GATE_PARTIAL_RESULT=green checks=1 sha=122a6504 files=2`<br>메인 세션이 직접 썼다(시간 상한 때문에 subagent 를 다시 띄우지 않았다). 21편 모두 새로 지었고 대운·대흉 첫 글은 brief 4.2 예시다(대운 풀이 셋째 문장만 「좋은 흐름은」→「좋은 일은」) | skip: 데이터 파일만 채웠다. worktree 에서 graphify MCP 가 막힌다 | 소흉 1번 todo 를 합쇼체 끝맺음과 「병」 이 든 글로 바꾸자 `omikuji verses valid`·흉 낱말·해요체 시험 셋이 red(`GATE_PARTIAL_RESULT=red`), 되돌려 green | 테스트: omikuji.test.ts ← V2 — 케이스 11개(`omikuji verses valid` 1·`omikuji copy <grade>` 7·3편 이상 1·흉 낱말 1·해요체 1) / 해당 없음 11(필수 게이트 이름과 V2 원문 단언)<br>테스트 이름: 필수 게이트 이름은 영어 그대로, 나머지 3개 대조 걸린 것 없음<br>케이스 판단: V2 원문 단언마다 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V2 보조(해요체 검사 출처) · unit `apps/web/lib/copy/__tests__/haeyo.test.ts` 와 omikuji.test.ts 해요체 행<br>`GATE_PARTIAL_RESULT=green checks=1 sha=122a6504 files=2` | 수정한 공용 심볼 `listKoreanScreenSentences`. graphify skip(worktree MCP 차단). 호출처 셋(`haeyo.test.ts`·`scripts/qa/haeyo-check.ts`·인수 `task6-copy-all.test.ts`)은 목록 전체의 합쇼체 위반 0 을 보므로 새 출처도 같은 판정을 받는다. 함수 칸 `remaining`·`ordinal`·`redraw` 에 견본 인자를 넘겼다 | 위 batch 8 의 red 확인에서 해요체 행이 새 출처 글을 잡았다 | 테스트: omikuji.test.ts 해요체 행(풀이·todo 42줄이 목록에 들고 시조 줄은 빠지며 합쇼체 0)<br>케이스 판단: 출처 추가 1건에 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | 매핑된 V 없음(4절 V1 이 batch 12 에서 `page-seo.test.ts`·`public-pages.test.ts` 포함 전체 단위 시험을 본다). 3절 검증 칸: unit `apps/web/server/seo/__tests__/page-seo.test.ts` 와 기존 `public-pages.test.ts`(47·93 그대로) 통과 `GATE_PARTIAL_RESULT=green checks=1 sha=62e7cd6f files=2` | 수정한 공용 심볼 `PublicPageKind`·`publicPageTitle`·`publicPageHeading`. graphify skip: worktree 에서 MCP 가 막힌다. 대신 계획 5절 리스크 1 의 Grep 셈을 따랐다(`PublicPageKind` 로 갈리는 곳 6, import 하는 파일은 `public-pages.ts` 하나). 시그니처는 그대로이고 합 타입에 값 하나를 더했을 뿐이며 등록표 항목은 더하지 않았다 | `publicPageTitle` 의 `omikuji` 갈래를 빼자 「한국어 페이지 제목과 h1 은 꼬리 없이 뽑기 화면 제목 문구다」 red, 되돌려 green | 테스트: page-seo.test.ts ← V1(batch 12 전체 단위 시험) — 케이스 2개 / 판정 순서 1·null 빈값 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | 매핑된 V 없음. static typecheck·lint 는 마지막 전체 게이트에서 통과. 래퍼가 lint 출력을 줄여 경고 수(기준선 2)는 직접 세지 못했다 | skip: 새 파일만 더했다. worktree 에서 graphify MCP 가 막힌다 | 안 돌림: `null` 을 돌려주는 스텁뿐이다 | 테스트: 미작성 — 판정 없는 스텁 컴포넌트다. export 는 batch 12 `exports.test.ts` 가 본다<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V1 충족 · static+unit `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw` → `GATE_VERIFY_RESULT=green checks=5 sha=62e7cd6f tree=09b8d5e43f0d380114b65599229e1af7f308c56c tests=unset`. `git diff --stat origin/epic/omikuji-draw -- test/acceptance integration_test/acceptance` 출력 빈 것 확인<br>V4 충족 · unit `apps/web/server/omikuji/__tests__/exports.test.ts`(28건) + static typecheck·build(라우트 셋 컴파일) 같은 게이트 줄<br>V5 일부 미충족 · static(문서): N절 표는 (가)~(마)와 context 5절 22항목을 16행에 묶어 모두 답한다. (가) 이 워커가 `git diff --stat origin/main -- apps/web/migrations` 출력이 빈 것을 확인해 로컬 `origin/main` 도 `0009_smoke_markers.sql` 까지다. 다음 파일은 `0010_omikuji_draws.sql`. (나) 운영 응답 헤더는 `curl -sI https://crossfate.app/` 가 권한 거부라 보지 못했다. 메인이 PR 본문 전에 확인해야 한다<br>Next 16 확인(리스크 5): `not-found.md` 가 `notFound()` 는 `never` 를 돌려주고 호출만으로 끝난다고 적어 `Promise<JSX.Element>` 반환 페이지에서 호출만 두었다. `route.md` 대로 `POST(request: Request)` 가 `Response` 를 돌려준다. build 통과 | skip: 새 파일만 더했다. worktree 에서 graphify MCP 가 막힌다 | `file-draw-store.ts` 의 `export` 를 빼자 「server/omikuji/file-draw-store.ts 에 표의 이름마다 export 줄이 있다」 red, 되돌려 green | 테스트: exports.test.ts ← V4 — 케이스 28개 / 해당 없음 28(export 누락은 typecheck 가 못 잡아 V4 원문이 요구)<br>테스트 이름: 제목 3개(it 하나·it.each 둘) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 28개 — it.each 가 파일마다 한 건씩 펼친 것이다<br>주석 문체: 직역·의인화·자리 0건 |

### 자율 리뷰 반영 (2026-11-16)

- 고침: `uniformInt` 가 n 이 1 미만·정수 아님·2^32 초과면 바로 `RangeError` 를 던진다(n=0 이면 끝없이 돌던 경로). 시험 「n 이 0·음수·소수면 난수를 부르지 않고 바로 던진다」. 가드를 빼면 n=-1 에서 난수를 한 번 불러 `calls() === 0` 단언이 red 다(n=0 은 끝없이 돌아 revert-to-red 를 실제로 돌리지 않았다).
- 고침: 값을 고정하지 않던 상수를 단언에 더했다. `HYUNG_FORBIDDEN_TERMS` 열아홉 낱말 목록·`PRICE_PATTERN`, `OMIKUJI_GRADE_NAMES_KO`·`HYUNG_GRADES`·`OMIKUJI_DAILY_LIMIT`·`OMIKUJI_DRAW_COLUMNS`·`OMIKUJI_RETENTION_DAYS`, xorshift 시드 1 첫 값 270369(손 계산). 흉 결과 화면에 함께 그려지는 고정 문구(결과 문구·대체 텍스트·회차·다시 뽑기)도 금지 낱말·가격 꼴 0 을 본다.
- `GATE_PARTIAL_RESULT=green checks=1 sha=69f929e0 files=1`
- 미결(사람 판단): `verses.ts` 가 ADR 6절대로 `omikujiCopyViolations` 의 기본 점검기 `conventionsCopyCheck`(`server/guides/guide-copy.ts`, 맨 위에서 `node:fs` import)를 정적으로 가져온다. 같은 파일의 `readingSummary`·`verseFor` 는 런타임 심볼이라 TASK-2 의 클라이언트 `share-image.ts` 나 결과 화면이 `verses.ts` 를 import 하면 `node:fs` 가 브라우저·Workers 번들 그래프에 들어간다. 지금은 앱 코드가 `verses.ts` 를 import 하지 않아 build 가 green 이다. 고치는 길(점검 함수를 다른 파일로 떼기 / `check` 를 필수 인자로)은 둘 다 ADR-0035 6절 경로·시그니처와 갈라져 이 task 가 정하지 않았다.
- 남긴 권고: 풀이 첫 문장 「…날이에요.」 반복(14편)과 「A보다 B」 꼴 다섯 곳은 규칙 위반이 아니라 고치지 않았다. 대운 1번 풀이 셋째 문장 변경은 TASK-0d 인수 시험이 예시 문장을 글자째 견주면 어긋난다.

### 게이트 red 재작업 (2026-11-16)

- 하네스가 head `f4350a2e` 의 단위 시험 게이트를 red 로 막았다. 같은 head 에서 래퍼를 다시 돌리자 `apps/web/server/type-pages/__tests__/type-profiles.test.ts` 한 파일만 `Hook timed out in 10000ms`(80행 `beforeAll` 의 `buildTypeProfiles`)로 실패했다(424파일 중 1, 4677건 통과).
- 같은 파일을 `--only` 로 따로 돌리면 `GATE_PARTIAL_RESULT=green checks=1 sha=f4350a2e files=3` 이다. 이 시험은 오미쿠지 코드를 import 하지 않는다(import 는 `@crossfate/axes`·`@crossfate/engines`·`../system-values`·`../type-profiles` 뿐). 이 PR 이 동작을 깨뜨린 것이 아니라 병렬 부하에서 6만여 입력을 훑는 hook 이 기본 hook 한도 10초를 넘긴 것이다.
- 고침: 파일 머리의 `vi.setConfig({ testTimeout: 60_000 })` 에 `hookTimeout: 60_000` 을 더했다. 앞 주석이 이미 「병렬 부하에서도 기본 한도를 넘지 않게 올린다」고 적어 두었는데 hook 한도만 빠져 있었다. 이 task 범위 밖 파일이지만 게이트를 지키는 한 줄이라 함께 고쳤다.

### CI red 재확인 (2026-11-16)

- 하네스가 head `840650d6` 를 `ci_red` 로 막았다. 근거 꼬리는 단위 시험 단계의 `Unhandled Error`(`processTimers node:internal/timers`)였고 어느 시험 파일인지는 꼬리에 없다.
- GitHub 실행 43786792166(같은 head, pull_request)에서는 `CIC-0001 local gates` 의 test·typecheck·lint·build 단계가 모두 success 다. 실행 전체가 cancelled 로 끝난 것은 필수 체크가 아닌 `CIC-0002 acceptance` 가 10분 한도에 걸려서다.
- 이 worktree 에서 같은 head 로 다시 돌렸다. 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=840650d6 tree=a876ca1e2121174fb8cbc30fa613e63dae9c0030 tests=unset`. 단위 시험 명령을 따로 한 번 더 돌려 424파일 4696건 통과, Unhandled Error 0건이었다.
- 이 PR 의 변경 파일 35개에는 `setTimeout`·`setInterval`·`useFakeTimers` 가 한 곳도 없다(`git diff origin/epic/omikuji-draw -G 'setTimeout|setInterval|useFakeTimers' --stat` 출력이 비었다). 타이머 콜백에서 난 오류는 이 PR 코드가 아니라 병렬 부하에서 기존 시험이 늦게 끝나며 낸 것으로 본다. 어느 파일인지 재현하지 못해 base 시험은 고치지 않았다.

### 검토 지적 재작업 (2026-11-16)

- 지적: V5 (나) 운영 응답의 `Permissions-Policy` 값이 비어 있다. 지적이 맞다.
- 코드 쪽 답을 보강했다(N절 표 (나) 행). Worker·`_headers`·`next.config.ts` 어디에도 그 헤더를 붙이는 줄이 없다.
- 운영 응답은 이번에도 보지 못했다. 무인 워커 권한에서 `curl -sI https://crossfate.app/` 가 거부되고 `WebFetch` 도 막혀 있다. 이 칸은 사람이 운영 응답을 한 번 받아 적어야 닫힌다.

## N. Notes

### V5 확인 항목 (context/TASK-0a.md 5절 표의 답)

이 worktree(`origin/epic/omikuji-draw` 에서 자름) 기준으로 2026-11-15 에 확인했다.

| 항목 | 확인한 값 |
|---|---|
| (가) 이관 마지막 번호 | worktree 는 `0001_init.sql` 에서 `0009_smoke_markers.sql` 까지다. 새 파일은 `0010_omikuji_draws.sql`. 2026-11-16 메인 세션이 `git fetch origin main` 뒤 `git diff --stat origin/epic/omikuji-draw origin/main -- apps/web/migrations` 가 빈 출력인 것을 봐 `origin/main` 도 `0009` 까지임을 확인했다. 머지 직전에 다시 본다. AGENTS.md 는 번호를 `origin/main` 최신 다음으로 잡으라고 한다. 이관 번호가 들어가는 시험은 `apps/web/lib/__tests__/sqliteD1UpTo.test.ts`(`sqliteD1UpTo(4)`·`(5)` 사용. 6번 이후 이관이라 영향 없음)와 `apps/web/server/purchases/__tests__/consent-record.test.ts`(열어 보지 않음. TASK-1 이 새 번호 기준을 확인) |
| (나) `Permissions-Policy` | 저장소 전체(`.planning` 제외)에서 `Permissions-Policy`·`accelerometer`·`gyroscope` 0건. `apps/web/next.config.ts` 에 `headers()` 가 없다(`rewrites`·`redirects`·`env`·`transpilePackages`·`outputFileTracingExcludes` 뿐). 코드에는 센서를 막는 자리가 없다. 2026-11-16 재작업에서 응답 헤더를 붙일 수 있는 코드 자리를 모두 다시 봤다. Worker 진입점 `apps/web/worker.ts:38` 은 `noindexOffProduction` 만 거치고 이 함수는 운영 밖 주소에 `X-Robots-Tag` 하나만 더한다(`apps/web/lib/hostPolicy.ts:19-20`). 정적 자산 헤더 `apps/web/public/_headers` 는 `/_next/static/*`·`/types/*`·`/geo/*` 의 `Cache-Control` 세 규칙뿐이다. `apps/web` 에 `proxy.ts`·`middleware.ts` 가 없다. 그래서 Worker 가 내는 응답에는 `Permissions-Policy` 가 없다. 남은 자리는 저장소 밖 Cloudflare 영역 설정(Transform Rules·Managed Transforms)뿐이다. 운영 응답은 무인 워커에서 못 봤다(`curl -sI` 권한 거부). 2026-11-17 09:06(KST) 감시 세션이 사람 쪽 셸에서 `curl -sI https://crossfate.app/` 와 `/ko` 를 받아 확인했다. 두 응답 모두 HTTP 200 이고 `permissions-policy` 줄이 없다. 그래서 운영은 `accelerometer`·`gyroscope` 를 막지 않는다. 저장소 코드와 Cloudflare 영역 설정 모두 이 헤더를 내지 않는다. `/omikuji` 는 이 에픽이 배포되기 전이라 404 이고 헤더를 볼 수 없다. TASK-1 이 흔들기 화면을 만들기 전에 따로 확인할 것은 없다. 배포 뒤 `curl -sI https://crossfate.app/omikuji` 로 한 번 더 본다 |
| (다) 처리방침 KR 판 | `apps/web/lib/legal.ts:198` `EDITIONS` 첫 항목 `{ country: "KR", locale: "ko", status: "live", docs: krKo }`. 문서는 `apps/web/i18n/legal/KR.ko.json`(legal.ts:25). 처리방침은 `slug: "privacy"`(JSON 209행. `updatedAt` 2026-11-06. 지난 판 3개)이고 조항이 14개다(216~341행). 쿠키 조항은 「쿠키와 방문 통계」(300행)다. 반응 기록 항목은 JSON 이 아니라 런타임에 끼운다. `apps/web/components/reactions/privacy-placement.ts` 의 `REACTION_PLACEMENT["KR.ko"] = { clauseCount: 14, insertBefore: 4 }`와 개정 함수 `withReactionPrivacyRevision`(53행)과 개정일 상수 `PRIVACY_REACTION_REVISED_AT`(null, 40행)이다. 새 항목(토큰 쿠키·발급 기록)을 JSON 에 넣으면 조항이 15개가 되므로 `clauseCount` 도 15 로 같이 고친다(새 조항이 순번 4 뒤에 오면 `insertBefore` 는 그대로). 적용 방식은 ADR 2.9 원문이 이 사본에 없어 TASK-1 이 정한다. 시험 목록은 이 표 아래 별표 |
| (라) `PublicPageKind` 갈림 | 정의 `apps/web/server/seo/public-pages.ts:15-23`(`PublicPage.kind` 27행/`entry()` 37행). 값으로 갈리는 곳은 `apps/web/server/seo/page-seo.ts:32`(`publicPageTitle` switch. default throw)/`:76`(`publicPageHeading` switch. default throw)/`apps/web/server/seo/llms-txt.ts:20`(`legal`·`type_index` 제외 필터. 27행에서 모든 항목에 `publicPageTitle` 호출)/`apps/web/server/seo/sitemap-entries.ts:24`(`kind === "guide"`)/`apps/web/server/seo/faq-items.ts:25-26`(`type`·`home`)/`apps/web/scripts/ops/seo-english-smoke.ts:40-43`. 이 task 가 갈래를 더하는 곳은 `public-pages.ts:15` 와 `page-seo.ts` 두 switch 다. 나머지 넷은 `omikuji` 가 기본 분기로 떨어져도 맞아서 그대로 둔다. `Record<PublicPageKind, ...>` 꼴은 0건이고 `PublicPageKind` 를 import 하는 파일은 `public-pages.ts` 하나뿐이다. `isPrivatePath`·`PRIVATE_PATH_SEGMENTS`(`public-pages.ts:118-126`/`robots-rules.ts:11`)는 첫 구간 `result`·`match`·`invite` 만 봐서 `/omikuji/result/...` 는 걸리지 않는다. 색인을 막는 장치는 TASK-3 의 `robots: { index: false }` 뿐이다 |
| (마) 파일 저장소·`store()` | 파일 저장소 디렉터리는 `DATA_DIR = path.join(process.cwd(), ".data")`(`apps/web/lib/db/file.ts:23`)이고 파일 이름은 `store.json`(읽기 `loadFileDb` 43행/쓰기 `saveFileDb` 87행. 옛 `readings.json` 도 읽는다). `store()`(`apps/web/lib/db/index.ts:34-39`)는 `d1Binding()`(23행. `getCloudflareContext().env.DB`. 던지면 null)이 있으면 `d1Store(db)` 를 고르고 없으면 `fileStore()` 를 골라 `cached` 에 담는다. 반응·구매·그룹 저장소는 `store()` 위에 얹지 않고 `d1Binding()` 을 직접 불러 D1 과 `createFile...Store(DATA_DIR)` 중에 고른다(`reaction-store.ts:28-33`). 반응 파일 저장소는 같은 `store.json` 의 `reactions` 칸에 `exclusive`·`loadFileDb`·`saveFileDb` 로 쓴다. 발급 기록이 같은 파일에 칸을 얹으면 AGENTS.md 규칙대로 기존 쓰기도 `exclusive` 로 감싸야 하는지 TASK-1 이 본다 |
| `sqliteD1()` | `apps/web/lib/__tests__/sqliteD1.ts:66`. `migrations` 폴더의 `*.sql` 을 이름순으로 모두 `node:sqlite` 메모리 DB 에 `exec` 한다(`readdirSync` 25·38행). 이관을 더하면 자동으로 들어가고 `sqliteD1UpTo(n)` 은 번호 n 이하만 적용한다 |
| `Clock`·`kstDateKey`·`publicPath` | `apps/web/server/time.ts:8` `interface Clock { now(): Date }`(기본 시계 `systemClock` 12행)/`apps/web/server/fortune-calendar/kst-period.ts:54` `kstDateKey(at: Date): DateKey` 와 `:14` `DateKey = string`/`apps/web/i18n/public-path.ts:4` `publicPath(locale, rest)`(ko 는 `rest === "" ? "/" : rest`). 그대로 쓴다. `omikujiPath()` = `/omikuji`. 등록표 순서는 홈/체계/비교/`type_index`/유형/약관/해설 글이고(`public-pages.ts:54-97`) TASK-1 이 유형 뒤에 `omikuji` 를 넣으면 `public-pages.test.ts:52-54`·`:57-64` 를 고친다 |
| seo-geo-aeo 시험 | 단위는 `apps/web/server/seo/__tests__/{public-pages,page-seo,page-json-ld,faq-items,alternates}.test.ts`. 인수(`integration_test/acceptance/seo-geo-aeo/`)는 `{english-public,private-release,canonical-alternates,robots-llms,guide-redirects,json-ld-quality,english-smoke-targets,env,json-ld-pages,guide-pages}.test.ts` 가 `listPublicPages` 나 `.kind` 를 부른다(파일마다 1~4곳). 어느 줄이 종류 목록·한국어 주소를 글자로 견주는지는 열어 보지 않았다. 지원 파일 `support/public-urls.ts`·`support/page-call.ts` 와 `test/acceptance/seo-geo-aeo/` 는 TASK-0d 가 맞춘다 |
| `/omikuji` 이동 규칙 | `apps/web` 안 `omikuji` 0건. `next.config.ts` `redirects()` 는 두 호스트 규칙과 `guideRedirectsForConfig()`(source 가 `/guides...` 뿐. `guide-redirects.ts:30`)라 `/omikuji` 는 걸리지 않는다. `rewrites()` 의 `afterFiles` 규칙 `/:first(...)/:rest*` 가 `/omikuji...` 를 `/ko/omikuji...`(`app/[locale]/omikuji`)로 돌린다. `NON_LOCALE_FIRST_SEGMENTS`(`apps/web/i18n/config.ts:103`)에 `api` 가 있어 `/api/omikuji/draws` 는 그대로 `app/api/...` 로 간다 |
| `next/font` | `apps/web` 에서 `next/font` 0건. 글꼴은 `app/[locale]/layout.tsx:73-80` 의 `<link>`(Google Fonts CSS. Noto Sans KR 과 Gowun Dodum)와 `app/globals.css:27` 의 `--font-display` 다(기준선 린트 경고 `no-page-custom-font` 가 이 줄). TASK-2 가 `next/font/google` 을 쓰면 빌드가 글꼴을 내려받을 네트워크가 필요하다 |
| `ANALYTICS_*` 표 꼴 | `apps/web/lib/analytics/events.ts`: `AnalyticsEventParamMap`(25행)/`ANALYTICS_EVENT_PARAMS`(44행. `as const satisfies Record<AnalyticsEventName, readonly string[]>`)/`ANALYTICS_PARAM_VALUES`(61행. 매개변수 이름 키이고 `method` 에 이미 `kakao`·`copy`·`native`)/`ANALYTICS_EVENT_PARAM_VALUES`(76행. 이벤트별 덮어쓰기). `omikuji_share.method`(`image`·`link`·`native`)는 이벤트별 표에서 덮어써야 한다(`sanitizeEventParams` 85행이 이벤트 표를 먼저 본다). 이 task 는 고치지 않는다 |
| `TrackOnFirstView`·`birthInputPath` | `apps/web/components/analytics/TrackOnFirstView.tsx:50`(제네릭 `<E extends AnalyticsEventName>`)/`apps/web/server/guides/guide-routing.ts:14` `birthInputPath(lang: GuideLang): string`. 그대로 |
| `SendLinkBox` | `apps/web/components/invite/SendLinkBox.tsx:12`. 바깥 `div` 클래스 `mt-6 ${card} p-4`(`card` 는 `apps/web/components/ui.ts:12`)/주소 줄 `LINK_LINE_CLASS`(`apps/web/components/fortune-calendar/link-box.ts:5`)/버튼 줄 `mt-3 flex gap-2`/제목 `text-[14px] font-semibold` |
| `conventionsCopyCheck` | `apps/web/server/guides/guide-copy.ts:97`. `conventionsCopyCheck(): CopyCheck`, `CopyCheck = (unit: CopyUnit) => readonly string[]`(22행), `CopyUnit { id; text; lang: GuideLang; slug? }`. 반환은 이유 문장 배열이고 규칙 이름은 「금지어: <낱말>」(체계·갈림·일치·축 가운데)와 「AI 투 표현: <낱말>」(뜻입니다·로 봅니다·형태예요·형태입니다·타고났습니다·유일한·드문 유형·이 유형·최대의 적·관건·커리어·번아웃·능력치·협상력·다만) 둘이다. `node:fs` 로 `docs/conventions.md` 를 읽는다(A8). `verses.ts` 는 `{ id, text, lang: "ko" }` 로 부르고 반환 문장을 「이름: 낱말」 앞뒤로 갈라 `rule`·`detail` 에 넣는다. 연결어미 뒤 쉼표는 이 검사 몫이 아니다(`narrate.test.ts` 가 결과 겉면에만 본다) |
| `listKoreanScreenSentences` | `apps/web/lib/copy/haeyo.ts:209`. `collect(out, source, key, name, value, samples)`(66행)가 문자열은 담고 함수는 `samples[name]` 의 견본 인자로 불러 담으며(없으면 던짐) 배열·객체는 안으로 들어간다. 출처 목록은 211-223행이고 새 출처는 `collectNarrate(out)`(223행) 앞에 `collectOmikuji(out)` 로 더한다. `haeyo.test.ts` 는 총 개수를 고정하지 않는다. `adr-0029-exports.test.ts:125-133` 는 export 이름 여섯 개만 본다. 판정 `findFormalEndings`(257행)는 `splitFortuneSentences`(`apps/web/server/result-view/fortune-summary.ts:36`)로 문장을 나눈 뒤 끝 부호를 뗀 끝이 「습니다」·「습니까」·「십시오」이거나 받침 ㅂ 음절 뒤 「니다」·「니까」면 위반이다 |
| 그대로인 것 | `renderWithConsent`(`test/acceptance/epic-20261102/support/consent-render.ts:27`)/`installGtagProbe`(`apps/web/lib/analytics/__tests__/gtag-probe.ts:43`)/`resetAnalyticsForTest`(`apps/web/lib/analytics/client.ts:165`)/`checkoutFlowScreenElement`(`apps/web/components/global-launch/__tests__/sale-screens.tsx:157`). CIC-0002 는 `.github/workflows/ci.yml` 62행(artifact `ultra-acceptance-report` 92행)이고 바꾸지 않는다. 배포 체크리스트는 `deploy-checklist.md` 가 없고 만드는 task 도 없다 |

(다)의 별표(판 목록·문단을 읽는 시험). 열어 확인한 것: `apps/web/lib/__tests__/legal.test.ts`(`EDITIONS` 판마다 문서·조항 존재)와 `apps/web/components/reactions/__tests__/privacy-placement.test.ts`(`:29-32` `clauseCount` = 조항 수. `:41-47` KR 판 조항 앞뒤 제목)와 인수 `integration_test/acceptance/result-expectation-gap/privacy-item.test.ts`(반응 항목 1개). 열어 보지 않고 `EDITIONS`·`legalDocs`·`findLegal`·`krKo` 를 부르는 것까지만 아는 파일: `apps/web/lib/__tests__/{legalPageEdition,legalPageGlobalEn,legalPageRefundSection,legalPaymentProviders,previousVersions}.test.ts`, `apps/web/components/open-step/__tests__/legalClauseFiles.test.ts`, `apps/web/test-support/__tests__/adr-0029-exports.test.ts`, 인수 `integration_test/acceptance/epic-20261104/{task1-checkout,task6-copy-all,env}.test.ts`. 단언 내용은 TASK-1 워커가 `corepack pnpm test` 로 가린다.

### 6절 심볼 상태 (V4. `exports.test.ts` 의 표 원본)

심볼 이름 목록의 원본은 `context/TASK-0a.md` 2절이다. 파일별 상태(값·혼합·스텁)는 이 문서 2절 표의 변경 종류 칸과 같다. `exports.test.ts` 는 그 목록의 이름마다 해당 파일에서 `export` 줄을 찾는다. 타입(`interface`·`type`)은 `export (interface|type)` 줄로 보고 라우트 `page.tsx` 둘은 `export default` 줄로 본다. 이름 있는 export(`dynamic`·`generateMetadata`)는 TASK-1·3 이 더한다. PR 본문에는 이 목록을 파일별 한 줄로 옮기고 상태를 붙인다.

### 문구 풀 작성 규칙 (batch 8. 21편)

- 단계마다 3편으로 모두 21편이고 `retired` 는 쓰지 않는다. `no` 는 단계마다 1·2·3(A2). 새로 짓는다. 옛 시조·번역을 옮기지 않는다(A-omikuji-draw-07). 한 단계 안 세 편은 장면(해·달·물·바람·비·길 같은 것)이 서로 다르고 일곱 단계 사이에도 같은 낱말 반복을 피한다. 단계 이름 낱말(대운·중흉 등)은 글 안에 넣지 않는다.
- 시조: 세 줄이고 줄바꿈 없음. 시조 말투(「걸으시라」·「쉬어 가오」). 해요체 검사에서는 빠지지만 흉 셋은 낱말 검사 대상이다.
- 풀이: 해요체 세 문장 안팎. 문장 끝이 「습니다·습니까·십시오·입니다·합니다」 꼴이면 위반이다. 흉 셋은 위로하는 어조이고 마지막 문장이 「오늘이 지나가는 날씨」 쪽으로 닫힌다.
- todo: 앞말 「오늘 해 볼 일: 」 없이 돈이 들지 않는 작은 행동 하나(구나 해요체 한 문장). 흉 셋은 무언가를 사야 하는 행동을 쓰지 않는다.
- 흉 셋(`sohyung`·`junghyung`·`daehyung`)의 금지 낱말 19개는 부분 문자열로 센다. 불안 표현 열둘은 불길·재앙·화를 입·조심하지 않으면·큰일·위험·망하·죽·사고·병·저주·액운이다. 결제로 모는 표현 일곱은 불태우·없애·풀어 드려·막으려면·지금 바로·결제·구매다. 가격 꼴은 `\d[\d,]*\s*원`(`PRICE_PATTERN`)이다. 「병」·「죽」·「사고」 는 글자 자체를 쓰지 않는다. 걸리기 쉬운 낱말은 소망하다(망하)/병행·병아리(병)/죽순(죽)/사고방식(사고)/큰일/없애다/위험하다다. 흉이 아닌 단계는 이 검사 대상이 아니지만 같은 낱말을 안 쓰는 쪽이 안전하다.
- `docs/conventions.md` 7번 섹션 금지어(체계·갈림·일치·축 가운데와 AI 투 열다섯. 낱말은 위 확인 표 `conventionsCopyCheck` 행)는 풀이·todo 와 고정 문구에 걸린다.
- AGENTS.md 「사용자 노출 문구」: 누구에게나 들어맞는 칭찬/서비스 자기 설명/「대신·다만」으로 달래는 말/경영서 어휘를 쓰지 않는다. 기운·재물·흐름을 주어로 세운 추상 은유를 쓰지 않는다(대운 예시 셋째 문장을 고친 이유). 연결어미(다가·는데·지만·면서·어서·아서·니까·고) 뒤에 쉼표를 찍지 않는다. 건강·의료·투자 조언으로 읽힐 표현을 쓰지 않는다.
- 첫 글 둘은 화면 명세 예시를 쓴다(brief.md 4.2 「보이는 문구 절 원문」). 대운 no 1:
  - 초장 「동쪽 산 솔가지에 아침 해 걸렸으니」 중장 「먹 갈아 펴는 종이 바람마저 순하구나」 종장 「오늘은 마음 가는 길 그대로 걸으시라」
  - 풀이 「막혔던 일이 하나씩 풀리는 날이에요. 미뤄 둔 시작이 있다면 오늘 가볍게 첫걸음을 내디뎌 보세요. 좋은 일은 곁의 사람과 나눌수록 오래가요.」(원문 셋째 문장은 「좋은 흐름은 ...」. 판정 요약 첫째 항목)
  - todo 「미뤄 둔 연락 하나 보내기」
- 대흉 no 1:
  - 초장 「먹구름 낮게 깔려 빗소리 잦아드니」 중장 「서두른 걸음일랑 처마 밑에 쉬어 가오」 종장 「비 그친 뒤의 하늘이 더 맑은 줄 아시라」
  - 풀이 「오늘은 일이 마음먹은 대로 흘러가지 않을 수 있어요. 운세는 오늘의 날씨 같아서 내일이면 또 바뀌어요. 큰 결정은 하루 미뤄 두고 나를 아끼는 데 시간을 써 보세요.」(예시 그대로. 금지 낱말 19개·가격 꼴·conventions 금지어가 모두 0 임을 이 문서 작성 중 글자로 대조했다)
  - todo 「따뜻한 차 한 잔 마시며 할 일 하나만 정하기」
- 고정 문구(`copy.ts`)는 brief.md 4.1·4.2 표를 글자째 옮긴다(공백·마침표·조사 포함). 표에 없는 칸은 새로 짓지 않는다. conventions 금지어에 걸리는 낱말이 없음을 미리 훑었다(`sajuLead` 의 「수비학」은 금지어 목록에서 빠진 낱말이다). 쉼표가 든 `sajuLead`·`saveNote` 는 나열 쉼표이고 brief 원문이라 고치지 않는다.

batch 순서는 의존이 앞에서 뒤로만 가게 짠 것이다(`random.ts` 가 `OmikujiVerse` 타입을 쓰므로 `verses.ko.ts` 틀이 batch 2 에 먼저 온다). `memory-draw-store.ts` 는 `draw-store.ts` 의 타입만 `import type` 으로 가져와 순환을 피한다.
