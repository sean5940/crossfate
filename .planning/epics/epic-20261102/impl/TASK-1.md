<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: active
epic-key: epic-20261102
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 메인이 서버 렌더 때 결과 수를 500ms 상한·10분 캐시로 읽어 기능 카드 목록(ko 셋, en 둘)과 함께 그린다

## 판정 요약

- 만드는 것: 스텁인 결과 수 원천·캐시 모듈(`server/home/*`)과 메인 대시보드(`components/home/*`)에 몸체를 채웁니다. 메인 `page.tsx` 의 머리 블록은 `HomeDashboard` 로 바꿉니다. 방문자는 소개 제목·안내 한 줄·결과 수 줄(100 이상이고 제때 읽었을 때만)·기능 카드(ko 셋, en 둘)를 봅니다. 조회가 실패하거나 500ms 를 넘겨도 메인은 카드만으로 200 응답합니다.
- 지금 판정할 것:
  1. 메인 `h1` 이 `ui.home.title`("Crossfate" 등)에서 `intro_title`(ko 「생년월일 하나로 네 가지 운세를 겹쳐 봐요」 / en 「Four readings from one birth date」)로 바뀝니다. 근거는 task 2절과 brief 5.1 의 `intro_title` = `h1` 입니다. seo-geo-aeo 시험 여럿이 메인 첫 `h1` 을 `publicPageHeading`(= `ui.home.title`)과 JSON-LD `name` 에 맞춰 단언합니다. 위치는 `integration_test/acceptance/seo-geo-aeo/english-public.test.ts` 117-119행(`/en`)과 `json-ld-pages.test.ts` 316-318행입니다. 이 계획은 task 문구대로 `h1` 만 바꾸고 `ui.home.title`·JSON-LD 값은 건드리지 않습니다(task 비목표 「SEO 메타·JSON-LD 값」). 그래서 위 시험이 V4 에서 깨질 수 있습니다. task V4 는 이때 이름과 까닭을 PR 본문에 적고 이 task 를 `blocked` 로 두라고 합니다. 대안은 `ui.home.title` 을 소개 제목과 같은 글로 바꿔 시험을 살리는 것입니다. 이 경우 JSON-LD `name` 이 바뀌어 SEO 값을 건드리므로 계획에 넣지 않았습니다. 어느 쪽으로 갈지 사람 확인이 필요합니다.
  2. 문구를 `apps/web/i18n/<locale>/home.json` 이 아니라 `components/home/messages.ts` 상수(`HOME_MESSAGES_KO`·`HOME_MESSAGES_EN`)에 둡니다. ADR-0023 6절은 `i18n/<locale>/` 의 `home.*` 키를 읽는다고 합니다. 그런데 `apps/web/lib/__tests__/messageKeys.test.ts` 가 「ko 에 있는 키는 en 에도 있다」(`missingMessageKeys('ko','en')` = `[]`)를 단위 시험으로 지킵니다. en 에는 그룹 카드 문구가 없어야 하므로(AC-epic-20261102-002) 두 조건이 함께 설 수 없습니다. `ui.json` 은 아홉 언어가 같은 모양이어야 타입 검사를 지나서 거기에도 더하지 않습니다. `getHomeMessages(locale)` 의 시그니처와 값은 ADR 그대로입니다.
  3. 소개 위 브랜드 줄 `CROSSFATE`(`<p>`)와 개정 공지 배너·JSON-LD 는 유지합니다. task 가 바꿀 머리 블록으로 든 것은 `h1` 제목·부제·리드·「what」 목록·위쪽 CTA 와 그 안내 줄뿐이기 때문입니다. 아래쪽 CTA(`t.ctaBottom`)도 INDEX N절 상류 확인 요청 4 의 기본값대로 둡니다.
  4. 시안 토큰(canvas·raised·thread 등)이 Source 에 없어 기존 토큰으로 옮깁니다. 올린 면은 `--color-card` 입니다. 포커스 고리는 기존 버튼과 같은 `outline-[var(--color-gold-soft)]` 2px 입니다. 주 행동 색은 `--color-gold` 이고 실선은 `--color-line` 입니다.
- 남은 위험: (a) 위 1번의 seo 시험 파손 가능성. (b) 이 계획서를 쓴 환경은 셸이 막혀 `verify_gate_mapping.py` 를 돌리지 못했습니다. 오케스트레이터가 `python3 ~/.ai-config/scripts/verify_gate_mapping.py epic-20261102 TASK-1` 을 한 번 돌려야 합니다. (c) 새 단위 시험 파일을 두지 않았습니다(3절 batch 1 사유). (d) 시안 `.dc.html` 의 픽셀 값을 볼 수 없어 brief 5.1·5.7 글에 있는 것만 따랐습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 메인 `h1` 교체로 seo-geo-aeo 메인 시험(첫 `h1` = `publicPageHeading` = JSON-LD `name`)이 깨질 때 처리 | 사람(상류 확인) | 그대로 진행하다 깨지면 V4 절차대로 PR 본문에 시험 이름·까닭을 적고 blocked 로 둡니다. 살리려면 `ui.home.title`(ko·en)을 소개 제목과 같은 글로 바꾸는 별도 결정이 필요합니다. |

## 1. 가정·전제

- A1: 스텁은 TASK-0m 이 epic root 에 이미 두었습니다. 이 task 는 아래 파일의 몸체만 채우고 export 이름·시그니처는 바꾸지 않습니다. 인수 테스트가 import 하는 계약은 다음과 같습니다.
  - `@/components/home/home-cards`: `HOME_CARDS`(ko `['personal','group','match']` / en `['personal','match']`)와 `homeCardHref(card, locale)`. en 의 `group` 은 throw 합니다.
  - `@/components/home/home-page-element`: `homePageElement(locale)`. 이미 구현돼 있어(`Home({ params })` await 뒤 `withI18nProvider`) 수정하지 않습니다.
  - `@/components/home/messages`: `HOME_MESSAGES_KO/EN`과 `formatReadingCountLine(count, locale, messages?)`.
  - `@/server/home/reading-count`: `READING_COUNT_MIN/TIMEOUT_MS/TTL_MS/RETRY_AFTER_MS`, `HOME_READING_COUNT_ENV`, `getHomeReadingCount(deps?)`, `resetReadingCountCache()`.
  - `@/server/home/reading-count-source`: `createD1ReadingCountSource(db)`, `createFileReadingCountSource(dir)`, `getReadingCountSource()`. 시험이 `vi.mock` 으로 `getReadingCountSource` 를 대체하므로 이 이름의 export 여야 합니다.
- A2: 표 이름과 섞임. 개인 결과는 `readings` 이고 궁합은 `matches` 입니다(`apps/web/migrations/0001_init.sql`). `readings` 에 궁합 행은 섞이지 않습니다. `matches` 는 `reading_a/b` 로 `readings` 를 가리킬 뿐입니다. 그래서 SQL 은 `select count(*) as n from readings` 와 `select count(*) as n from matches` 두 문장이면 됩니다. 개인 결과를 고르는 조건은 필요 없습니다. 파일 저장소는 `store.json`(없으면 `readings.json`)의 `readings`·`matches` 객체 키 수입니다(`lib/db/file.ts` `load()`).
- A3: D1 `batch` 는 문장마다 `{ results: [{ n }] }` 를 돌려줍니다(`lib/__tests__/sqliteD1.ts` 의 `batch` 가 같은 모양). 값은 `results[0]?.n` 으로 읽습니다. 숫자가 아니면 throw 해서 실패 경로(null)로 보냅니다.
- A4: 파일 구현은 `node:fs` 를 씁니다. 프로젝트 규칙(운영 서버 코드는 `node:fs` 로 읽지 않는다. 예외는 `lib/db/file.ts`)을 지키려고 `countReadings` 안에서 `await import("node:fs/promises")` 로 늦게 불러옵니다. `getReadingCountSource()` 는 `d1Binding()`(`lib/db/index.ts`)이 바인딩을 주면 D1 구현을 씁니다. 없으면 `DATA_DIR`(`lib/db/file.ts`)을 쓰는 파일 구현을 씁니다. Workers 에서는 파일 구현 코드가 실행되지 않습니다. 저장소 인터페이스 `lib/db/types.ts` 는 건드리지 않습니다.
- A5: 캐시 상태 규칙(ADR-0023 2.1). 모듈 변수는 `cache: { total: number; at: number } | null`, `restUntil: number`, `inflight: Promise<void> | null`, `generation: number` 입니다.
  1. `enabled` 가 거짓이면 null 입니다. 조회하지 않습니다.
  2. 캐시가 `READING_COUNT_TTL_MS` 안이면 조회하지 않고 그 합을 씁니다. 합이 `READING_COUNT_MIN` 미만이면 null 이지만 합 자체는 캐시합니다(TC-009 가 99 에서 100 으로의 갱신을 TTL 이 지난 뒤에 봅니다). 캐시 확인은 쉼 확인보다 앞입니다(TC-011: 쉼 중이어도 늦게 끝난 유효 값은 씁니다).
  3. `Date.now() < restUntil` 이면 null 입니다.
  4. 그 밖에는 조회합니다. `inflight` 가 있으면 새로 시작하지 않고 같은 것을 기다립니다(동시 요청 공유). 조회가 끝나면 `generation` 이 시작 때와 같을 때만 캐시에 합을 씁니다(`resetReadingCountCache` 뒤에 늦게 끝난 값이 섞이지 않게 합니다). 그다음 `inflight` 를 비웁니다. 실패하면 `restUntil = Date.now() + READING_COUNT_RETRY_AFTER_MS` 로 두고 `console.error` 로 한 줄 남깁니다.
  5. 겨루기는 `Promise.race([조회, 타이머(timeoutMs)])` 입니다. 타이머가 이기면 `restUntil` 을 같은 값으로 두고 null 을 돌려줍니다. 조회는 `inflight` 로 계속 돌다 끝나면 캐시에 값을 씁니다(버리지 않습니다). 조회가 먼저 끝나면 `clearTimeout` 합니다.
  6. 바깥을 try/catch 로 감싸 어떤 경우에도 throw 하지 않습니다. `getReadingCountSource()` 가 던지는 경우도 같은 경로(null + 로그 + 쉼)입니다.
  7. 시각은 전부 `Date.now()` 입니다. `setTimeout` 은 가짜로 바꾸지 않습니다(시험이 `Date` 만 가짜로 씁니다).
  8. `resetReadingCountCache()` 는 `cache`·`restUntil`·`inflight` 를 비우고 `generation` 을 올립니다.
- A6: `isReadingCountEnabled(env = process.env)` 는 `env[HOME_READING_COUNT_ENV] !== 'off'` 입니다. 기본은 켬입니다. 스텁의 `return false` 를 뒤집습니다. `deps.enabled` 가 있으면 그 값이 우선입니다.
- A7: 로케일. 메인 `page.tsx` 의 `locale` 은 `Locale`(아홉 언어)이고 `HomeDashboard` 는 `AppLocale`(`ko|en`)을 받습니다. 켜진 언어는 ko·en 뿐이므로(`isLocaleEnabled`) page 에서 `const appLocale: AppLocale = locale === "en" ? "en" : "ko"` 로 좁힙니다. 켜지지 않은 언어는 서빙되지 않으니 ko 로 물러서는 쪽이 안전한 기본값입니다.
- A8: 새 화면 컨테이너 대안. 메인은 이미 라우트(`/[locale]`)이고 새 화면·모달을 띄우지 않습니다. 기존 `<main>` 안 머리 블록 자리를 컴포넌트로 바꾸는 일이라 라우트·모달 라우트·바텀시트 대안은 해당이 없습니다.
- A9: UI 대조(brief 5.1, UXDR-0019). 문서 순서는 `intro_title(h1)` → `intro_lead(p)` → `reading_count(p)`(readingCount 가 있을 때만) → `card_list(ul)` 입니다. 목록 안은 `li` > 카드 링크(`a`, Key `card_<id>`) > 이름 `h2`(`card_<id>_name`) + 설명 `p`(`card_<id>_desc`) + 장식 꺾쇠(`aria-hidden`, Key 없음)입니다. brief 5.1·5.7 글에 있는 것만 따릅니다. 그림자·둥근 상자가 없습니다. 줄 사이는 1px 실선입니다. 올린 면과 포커스 고리는 hover·focus 때만 나옵니다. 숫자만 주 행동 색·굵게·`tabular-nums` 입니다. 결과 수 줄은 본문 크기입니다. 줄이 없을 때는 자리도 대체 문구도 없습니다. 글에 없는 간격·글자 크기는 기존 메인 값(본문 `text-[15px]`, 설명 `text-[13px]` muted)에서 가져옵니다. brief 와 다르게 간 곳은 판정 요약 3·4번에 적었습니다.
- A10: `HomeCardLink` 는 이 task 에서 `href`·`data-ux-key`·`className`·`children` 을 단 `a` 만 그립니다. 누름을 가로채지 않습니다(TASK-2 가 `trackEventThen` 을 더합니다). `'use client'` 선언은 스텁대로 유지합니다. Key 는 `ux.epic_20261102.01.card_${card}` 입니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/home/reading-count-source.ts` | 수정 | 스텁(늘 0)을 D1·파일 구현과 `getReadingCountSource()` 로 교체 | read, qmd |
| `apps/web/server/home/reading-count.ts` | 수정 | 합·하한·500ms 겨루기·10분 캐시·60초 쉼·동시 요청 공유·끄기·로그·reset | read |
| `apps/web/components/home/messages.ts` | 수정 | ko·en 문구 상수, `getHomeMessages`, `formatReadingCountLine`(`Intl.NumberFormat`), 숫자만 쓰는 `formatReadingCountNumber` 추가 export | read |
| `apps/web/components/home/home-cards.ts` | 수정 | `HOME_CARDS` 목록과 `homeCardHref`(group 은 ko 만 아니면 throw) | read |
| `apps/web/components/home/HomeDashboard.tsx` | 수정 | 문서 순서·Key·실선 목록·`TrackOnMount event="home_view"` | read |
| `apps/web/components/home/HomeCardLink.tsx` | 수정 | `className`·`children`·`data-ux-key` 를 단 `a` | read |
| `apps/web/app/[locale]/page.tsx` | 수정 | 결과 수 읽기. 머리 블록을 `HomeDashboard` 로 교체(`dynamic = "force-dynamic"` 은 이미 있음) | read, qmd |

읽기만 한 근거 파일: `apps/web/lib/db/index.ts`(`d1Binding`), `lib/db/d1.ts`(`D1Database`), `lib/db/file.ts`(`DATA_DIR`·`load()`), `lib/__tests__/sqliteD1.ts`, `apps/web/migrations/0001_init.sql`, `apps/web/i18n/config.ts`(`AppLocale`·`isLocaleEnabled`), `apps/web/i18n/public-path.ts`(`publicPath`), `apps/web/i18n/server.ts`(`pageContext`), `apps/web/components/analytics/TrackOnMount.tsx`(스텁), `apps/web/lib/analytics/events.ts`(`home_view: { layout: "dashboard" }`), `apps/web/components/home/home-page-element.ts`, 인수 테스트 `integration_test/acceptance/epic-20261102/{home-cards,reading-count,reading-count-perf}.test.ts` 와 `support/{copy,reading-count,keys,tc-helpers}.ts`.

**손대지 말 것**: `apps/web/components/home/home-page-element.ts`. `apps/web/i18n/*/ui.json`(`ui.home.*` 키와 `title` 값 포함. 메타·JSON-LD·대표 주소가 읽습니다). `generateMetadata`. `NoticeBanner`·`termsNotice`. `homeJsonLdBlocks`. 페이지의 해설 글 링크·why·체계 소개·궁합 소개·FAQ·아래쪽 CTA. `apps/web/lib/db/types.ts`·`d1.ts`·`file.ts`(읽기만). 결과 지우기(ADR-0018) 코드. 인수 테스트와 `support/*`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 수 원천과 캐시 모듈 구현 | `apps/web/server/home/reading-count-source.ts`, `apps/web/server/home/reading-count.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 이어서 `corepack pnpm test integration_test/acceptance/epic-20261102/reading-count.test.ts` 중 `getHomeReadingCount` 를 직접 부르는 단언(TC-008 합 1,235 / TC-009 99·100 경계 / TC-010 던지지 않음 / TC-011 지연 값 캐시). 화면 단언은 batch 3 뒤에 통과 |
| 2 | 메인 문구·카드 목록 데이터 | `apps/web/components/home/messages.ts`, `apps/web/components/home/home-cards.ts` | gate_verify. `assertCopyEqualsAdrConstants(["home"])` 통과(문구 글자 일치)와 `HOME_CARDS`·`homeCardHref` 단언(TC-001·002 머리) |
| 3 | 메인 대시보드를 그리고 메인에 배치 | `apps/web/components/home/HomeDashboard.tsx`, `apps/web/components/home/HomeCardLink.tsx`, `apps/web/app/[locale]/page.tsx` | gate_verify 와 `corepack pnpm test integration_test/acceptance/epic-20261102` 전체(V1·V2). 이어서 `corepack pnpm test test/acceptance integration_test/acceptance`(V4) |

batch 상세.

- Batch 1. `reading-count-source.ts`: `createD1ReadingCountSource(db)` 는 `db.batch([prepare("select count(*) as n from readings"), prepare("select count(*) as n from matches")])` 한 번으로 두 수를 읽어 `{ personal, match }` 를 냅니다. 숫자가 아니면 throw 합니다. `createFileReadingCountSource(dir)` 는 A4 대로 `store.json` 다음 `readings.json` 순으로 읽어 `readings`·`matches` 의 `Object.keys` 수를 냅니다. 두 파일이 모두 없으면 `lib/db/file.ts` `load()` 와 같게 `{0,0}` 입니다. `getReadingCountSource()` 는 `d1Binding()` 유무로 고릅니다. 기존 `import "server-only"` 를 유지합니다. `reading-count.ts` 는 A5·A6 규칙대로 씁니다. 이 batch 는 경계값(하한 100)·판정 순서(캐시 다음 쉼 다음 조회)·null 빈값 판정을 새로 씁니다. 검증 칸의 시험은 기존 인수 테스트 `integration_test/acceptance/epic-20261102/reading-count.test.ts`(TC-008~012)입니다. task 비목표가 「테스트 파일」이고 이 인수 테스트가 같은 경계를 이미 고정하므로 새 `*.test.ts` 를 포함 파일에 넣지 않습니다.
- Batch 2. `messages.ts`: `HOME_MESSAGES_KO`·`HOME_MESSAGES_EN` 에 `context/TASK-1.md` 2절 글자 그대로 넣습니다. `readingCountTemplate` 은 ko `지금까지 {count}번 운세를 봤어요` 이고 en `Fortunes read so far: {count}` 입니다. `cards` 는 ko 셋(personal·group·match)이고 en 둘(personal·match)입니다. en 에는 group 키가 없습니다. `getHomeMessages(locale)` 는 `locale === "en" ? HOME_MESSAGES_EN : HOME_MESSAGES_KO` 입니다. `formatReadingCountNumber(count, locale)` 는 `new Intl.NumberFormat(locale === "en" ? "en-US" : "ko-KR").format(count)` 입니다. `formatReadingCountLine(count, locale, messages = getHomeMessages(locale))` 는 템플릿의 `{count}` 를 그 숫자로 바꿉니다. 「명」·people 같은 낱말을 템플릿에 쓰지 않습니다. `home-cards.ts`: `HOME_CARDS = { ko: ['personal','group','match'], en: ['personal','match'] }` 입니다. `homeCardHref` 는 `publicPath(locale, '/birth')` 에 group 이면 `?start=group`(locale 이 `ko` 가 아니면 throw)을, match 이면 `?start=match` 를 붙입니다. `START_INTENT_PARAM` 상수는 아직 없을 수 있어 리터럴 `start` 를 씁니다(TASK-3 이 상수로 바꿉니다).
- Batch 3. `HomeDashboard.tsx`(서버 컴포넌트, 훅 없음): `<div>` 안에 `h1`(`data-ux-key="ux.epic_20261102.01.intro_title"`, 기존 h1 의 `font-display` 크기 클래스 재사용)과 `p`(intro_lead)를 둡니다. `readingCount !== null` 일 때만 `p`(reading_count)를 둡니다. 이 줄은 템플릿을 `{count}` 에서 둘로 쪼갠 앞 글, `<span className="font-bold tabular-nums text-[var(--color-gold)]">숫자</span>`, 뒤 글로 그립니다. 글자 크기는 본문 `text-[15px]` 입니다. 그다음 `ul`(card_list, 위쪽 `border-t border-[var(--color-line)]`)을 두고 `HOME_CARDS[locale]` 마다 `li`(`border-b border-[var(--color-line)]`) > `HomeCardLink`(`href={homeCardHref(card, locale)}`) > `h2`(이름) + `p`(설명) + `span aria-hidden`(꺾쇠 `›`, Key 없음)을 그립니다. 카드 링크와 이름·설명은 모든 카드가 같은 상수 클래스(`CARD_LINK_CLASS`·`CARD_NAME_CLASS`·`CARD_DESC_CLASS`)를 씁니다. 카드 링크 클래스는 `flex items-center justify-between gap-4 px-1 py-4 transition-colors hover:bg-[var(--color-card)] focus-visible:bg-[var(--color-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold-soft)]` 입니다. 그림자와 `rounded` 는 쓰지 않습니다. 끝에 `<TrackOnMount event="home_view" params={{ layout: 'dashboard' }} />` 를 둡니다. `messages.cards[card]` 가 없으면(타입상 Partial) 그 카드를 건너뜁니다. `HomeCardLink.tsx`: `<a href={props.href} data-ux-key={`ux.epic_20261102.01.card_${props.card}`} className={props.className}>{props.children}</a>` 입니다. `page.tsx`: import 에 `HomeDashboard`·`getHomeMessages`·`getHomeReadingCount`·`AppLocale` 을 더합니다. `connection()` 뒤에 `const readingCount = await getHomeReadingCount();` 를 둡니다. `<p>CROSSFATE</p>` 줄은 남깁니다. 그 아래 `h1` 부터 위쪽 CTA 안내 줄(`t.ctaNote`)까지의 구간을 `<HomeDashboard locale={appLocale} messages={getHomeMessages(appLocale)} readingCount={readingCount} />` 하나로 바꿉니다. 쓰지 않게 된 `t.title`·`subtitle`·`lead`·`leadBody`·`whatTitle`·`what`·`cta`·`ctaNote` 참조만 사라집니다. `ui.json` 키는 그대로 둡니다. `Link`·`href` 는 아래쪽 CTA 와 체계 링크가 계속 씁니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3 | integration | `home-cards.test.ts` TC-001·002(카드 `a`·`h2`·같은 class. ko 셋 en 둘. `/group/`·`start=group` 링크 0). `reading-count.test.ts` TC-008(D1·파일 구현 합 1,235. 「명」·people 없음)과 TC-009(99 면 줄 없음. 100 이면 TTL 뒤 보임) | `corepack pnpm test integration_test/acceptance/epic-20261102` 에서 TC-epic-20261102-001·002(카드 꼴·로케일별 카드·en 그룹 링크 0)·008(두 저장소 구현의 합 1,235, 문구에 「명」·people 없음)·009(99 이면 줄 없음, 100 이면 갱신 뒤 보임)의 테스트가 모두 통과한다. |
| V2 | 1, 3 | integration | `reading-count.test.ts` TC-010(던지는 원천은 null 이고 카드 셋 렌더. 로그 1건 이상. 쉼 중 원천 호출 수 불변), TC-011(2초 지연 원천에도 렌더 1초 미만. 줄 없음. 2.1초 뒤 캐시 값 500), TC-012(60분 뒤 510). `reading-count-perf.test.ts` TC-029(판 A 와 판 B 중앙값 차 100ms 이하. 출력 `메인 렌더 중앙값:` 줄을 PR 본문에 옮김) | 같은 실행에서 TC-epic-20261102-010(조회 실패 때 null·정상 렌더·로그 1줄·60초 쉼)·011(2초 지연에도 1초 안 렌더, 늦은 값 캐시)·012(60분 뒤 510)·029(결과 수 판과 끈 판의 렌더 중앙값 차 100ms 이하, `메인 렌더 중앙값:` 줄을 PR 본문에 옮긴다)의 테스트가 모두 통과한다. |
| V3 | 3 | static | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)을 이 순서로 돌립니다. 게이트·테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102` 래퍼로만 돌립니다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 바꾼 파일 일곱 개의 위반 줄 0 을 봅니다. base 기존 위반은 PR 본문에 그대로 옮깁니다 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 이 task 가 바꾼 파일의 위반 줄이 0 이다(base 의 기존 위반은 PR 본문에 그대로 옮겨 적는다). |
| V4 | 3 | integration | `corepack pnpm test test/acceptance integration_test/acceptance`. `test/acceptance` 폴더는 이 워크트리에 없어 `integration_test/acceptance` 만 걸립니다. seo-geo-aeo 메인 시험(`english-public`·`json-ld-pages`·`json-ld-quality`·`english-smoke-targets`)과 open-to-unlock·global-launch·fortune-calendar 시험이 base 대비 새로 실패하지 않는지 봅니다 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다. 깨진 앞 에픽 메인 시험이 있으면 그 이름과 까닭(옛 CTA 를 찾는 단언)을 PR 본문에 적고 이 task 를 blocked 로 둔다. |

V4 는 판정 요약 1번(메인 `h1` 교체)과 직결됩니다. batch 3 를 끝낸 워커는 V4 를 base 와 견주어 새 실패 목록을 자가검증 기록에 적습니다. 새 실패가 `h1` 단언뿐이면 코드를 더 고치지 않고 V4 대로 blocked 로 보고합니다. `ui.home.title` 변경은 승인된 결정이 아니므로 워커가 하지 않습니다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 않고 그 줄을 보고서에 옮깁니다.

## 5. 리스크·트레이드오프

- 리스크: 메인 `h1` 교체와 seo 시험(판정 요약 1번). 대응은 위 V4 절차와 미결 사안 표입니다.
- 리스크: Workers 에서 `process.env.HOME_READING_COUNT` 읽기. 기존 코드(`i18n/config.ts`)도 `process.env` 를 직접 읽으므로 같은 방식입니다. 끄개의 기본이 켬이라 값이 없어도 동작은 같습니다.
- 리스크: 캐시가 isolate 마다 따로입니다. TTL 10분이라 isolate 가 오래 살아도 60분 안에 새 값을 읽습니다. isolate 가 새로 뜬 첫 요청은 최대 500ms 를 기다릴 수 있습니다(NFR 상한). 렌더 비용은 TC-029 가 100ms 이하로 지킵니다.
- 리스크: 늦게 끝난 조회가 `resetReadingCountCache()` 뒤에 캐시를 오염시키는 시험 간 간섭. `generation` 비교로 막습니다(A5-4).
- 리스크: 숫자 표기. `Intl.NumberFormat` 의 `ko-KR`·`en-US` 는 둘 다 천 단위 쉼표(1,235)라 시험 기대와 같습니다.
- 공용 심볼 fan-in: 수정하는 export 는 모두 이 에픽이 만든 스텁(`components/home/*`, `server/home/*`)입니다. 호출자는 `app/[locale]/page.tsx`·`home-page-element.ts`·인수 테스트뿐입니다. 기존 공용 hook·util 의 시그니처는 바꾸지 않습니다. graphify skip 사유: 워크트리에서 graphify MCP 가 차단돼 쓰지 않았습니다(오케스트레이터 지시). 변경이 신규 몸체와 단일 페이지 교체뿐입니다. 호출자 확인은 qmd lex 와 파일 Read 로 대신했습니다. `ui.home` 참조처는 `server/seo/page-seo.ts`, `components/global-launch/__tests__/locale-screens.tsx`, `app/[locale]/page.tsx` 입니다. 이 중 `ui.home.title` 은 건드리지 않습니다.
- 트레이드오프: 문구를 JSON 이 아니라 TS 상수에 둔 이유는 판정 요약 2번입니다.
- Next 16: 이 변경은 새 API 를 쓰지 않습니다(`export const dynamic = "force-dynamic"` 과 `await connection()` 은 이미 페이지에 있습니다). `apps/web/node_modules/next/dist/docs/` 안내는 이 워크트리에서 확인하지 못했습니다. 워커는 페이지 export 를 바꾸기 전에 해당 안내를 읽습니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(TC-008·009 원천 부분)·V2(TC-010~012 원천 부분) 코드 반영. 인수 테스트 reading-count.test.ts 는 머리 단언(`assertCopyEqualsAdrConstants(["home"])`)이 batch 2 의 문구 상수를 기다려 아직 red 라 gate: 미실행 — batch 2·3 뒤 통과. 래퍼 green(5개 검사). 원천 로직은 임시 시험(합 1235·99/100 경계·던짐 뒤 쉼 호출 1회·늦은 값 캐시·TTL 뒤 재조회)으로 확인 후 삭제 | skip: 워크트리에서 graphify MCP 차단. 수정 export 는 이 에픽이 만든 스텁뿐이고 시그니처 변경 없음 | 안 돌림: 새 시험 파일이 batch 밖이라 임시 시험만 사용 | 테스트: 새 `*.test.ts` 없음(계획 3절 batch 1 사유, 기존 인수 테스트가 같은 경계를 고정)<br>테스트 이름: 해당 없음<br>케이스 판단: 하한 100 경계·캐시 다음 쉼 다음 조회 순서·빈값 null 은 인수 테스트 TC-009~011 이 맡음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(TC-001·002 머리)·V2(TC-010~012 머리) 문구 대조는 통과. `assertCopyEqualsAdrConstants(["home"])` 가 더는 실패하지 않고 지금 실패는 화면 요소(01.card_list·01.reading_count·카드 Key) 부재로 옮겨 감. 그 요소는 batch 3 몫이라 gate: 미실행 — batch 3 뒤. 래퍼 green(5개 검사, sha=3eba8293). 인수 테스트 epic-20261102: 다른 task 몫(처리방침·결제·시작 표시) 문구 red 와 batch 3 화면 red 가 남음 | skip: 수정 export 는 이 에픽의 스텁뿐이고 시그니처 변경 없음. `formatReadingCountNumber` 신규 export 하나 추가 | 안 돌림: 새 시험 파일이 batch 밖 | 테스트: 새 `*.test.ts` 없음(계획 3절 batch 1 사유, 문구 일치는 인수 테스트 assertCopyEqualsAdrConstants 가 고정)<br>테스트 이름: 해당 없음<br>케이스 판단: en 그룹 카드 throw·문구 글자 일치는 TC-001·002 와 문구 헬퍼가 맡음<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration home-cards.test.ts TC-001·002, reading-count.test.ts TC-008·009 통과. V2 충족 · reading-count.test.ts TC-010~012, reading-count-perf.test.ts TC-029 통과(`메인 렌더 중앙값: A=7.9 B=7.4 차=0.5`). V3 충족 · 래퍼 green 5개 검사(sha=c3418ba4)이고 ui_lint 에서 바꾼 파일 세 개의 위반 0(출력은 base 의 opengraph-image·globals.css·CheckoutForm·geo/blocked 기존 위반뿐). V4 미충족 · seo-geo-aeo/english-public.test.ts TC-seo-geo-aeo-057 한 건이 새로 실패(`/en: h1 이 publicPageHeading 과 다름 (Four readings from one birth date / Crossfate)`, `h1 이 문구 파일 home.title 과 다름`). 판정 요약 1번 예측대로이며 `ui.home.title` 변경은 승인 결정이 아니라 고치지 않음. 이 task 몫이 아닌 인수 테스트 실패(privacy-page 2·checkout-layout 3·start-intent 3)는 문구 상수가 비어 base 에서도 실패하던 것 | skip: 수정 export 는 이 에픽의 스텁뿐이고 시그니처 변경 없음. 워크트리에서 graphify MCP 차단 | 안 돌림: 새 시험 파일이 batch 밖 | 테스트: 새 `*.test.ts` 없음(계획 3절 batch 1 사유, 인수 테스트 home-cards·reading-count·reading-count-perf 가 화면 판정을 고정)<br>테스트 이름: 해당 없음<br>케이스 판단: 카드 순서·로케일별 카드·결과 수 줄 유무는 TC-001·002·008·009 가 맡음<br>주석 문체: 직역·의인화·자리 0건 |
| 결정 기록 (2026-11-03) | V4 충족 · batch 3 의 TC-seo-geo-aeo-057 질문에 결정이 났다. `ui.home.title`(JSON-LD 사이트 이름)은 비목표대로 그대로 두고, 시험을 새 h1 에 맞춘다. 시험 수정은 엔지니어 쓰기 범위 밖이라 에픽 브랜치에 별도 PR #340 으로 머지했고 이 브랜치에 에픽 브랜치를 합쳤다. 합친 head 에서 `corepack pnpm exec vitest run integration_test/acceptance/seo-geo-aeo/english-public.test.ts` 2건 통과. 문구를 `i18n/<locale>/` JSON 대신 `components/home/messages.ts` 상수에 둔 것(판정 요약 2번)은 ko·en 키 대칭 시험과 영어 그룹 카드 없음 조건이 부딪혀서이고 이대로 받아들였다 | 해당 없음 | 해당 없음 | 테스트: 이 브랜치에서 바뀐 시험 없음 |

## N. Notes

- 착수 지점: 5fa74355

- 이 계획서를 쓴 세션은 셸이 막혀 `verify_gate_mapping.py` 와 `gate_verify.sh` 를 돌리지 못했습니다. 영향 파일 경로는 모두 Read 로 실재를 확인했습니다.
- 인수 테스트는 카드 안에 이름·설명 말고 다른 `data-ux-key` 가 있으면 실패합니다(`home-cards.test.ts` 101-102행). 꺾쇠에 Key 를 달지 않습니다. `TrackOnMount` 는 카드 목록 밖에 둡니다.
- `reading_count` 는 `follows(줄, 목록)` 로 카드 목록보다 앞서야 합니다(TC-008).
