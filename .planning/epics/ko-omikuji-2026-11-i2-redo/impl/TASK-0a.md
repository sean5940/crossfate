<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-14
last-reviewed: 2026-12-14
status: draft
epic-key: ko-omikuji-2026-11-i2-redo
task-id: TASK-0a
input-docs:
  - .planning/epics/ko-omikuji-2026-11-i2-redo/brief.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/tasks/TASK-0a.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0064 확인 항목을 답하고 6절 새 심볼을 스텁으로 둔다

## 판정 요약

- 만드는 것: ADR-0064 6절 새 심볼(판정 함수 묶음·소유 확인 값·빌드 검사·운영 확인 CLI 입구)을 스텁으로 두고 export 시험 하나를 더한다. 화면·응답·빌드는 바꾸지 않는다.
- 지금 판정할 것: 없다. task V·ADR 6절 표와 다르게 간 결정이 없다.
- 확인 결과로 고른 기본 갈래(`context/TASK-0a.md` 5절):
  - 확인 1: 첫 화면이 링크하는 등록표 밖 경로는 `/birth` 하나다. 쿼리(`?start=group`·`?start=match`)를 떼면 한 페이지로 모이므로 `apps/web/app/[locale]/birth/page.tsx` 의 `generateMetadata` 하나가 TASK-1 의 `NOINDEX_ROBOTS` 대상이다(ADR-0064 N절 확인 1).
  - 확인 2: `/omikuji` 는 등록표 항목이다. 사이트맵 출처는 `buildSitemap` 하나다. TASK-1 이 손댈 곳이 없다(ADR-0064 N절 확인 2).
  - 확인 5: 첫 화면은 요청 때 그려진다. `homeHtmlHasVerification` 은 null 이다(ADR-0064 2.4, N절 확인 5).
  - 확인 6: 두 라우트와 worker 가 쿠키·user-agent 를 읽지 않는다. 앱 원인 아님, 앞단 설정은 운영자 몫이다(ADR-0064 2.3).
- 남은 위험: 인수 시험 파일은 `tsconfig` 참조 밖이라 typecheck 가 보지 않는다. 6절 이름은 export 시험이 지킨다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 확인 기록

확인 1 은 첫 화면 코드의 `href` 를 읽어 모았다(렌더 HTML 을 뽑지 않았다). 대상은 `apps/web/app/[locale]/page.tsx`·`HomeDashboard`·바닥(`SiteFooter`)·동의 배너·공지 배너다. 쿼리와 `#` 뒤를 뗀 한국어 경로다.

### 확인 1. 첫 화면의 같은 사이트 링크

| 경로 | 링크 출처 | 등록표 | 지금 robots metadata | 이 증분에서 `NOINDEX_ROBOTS` 를 달 대상 |
|---|---|---|---|---|
| `/birth` | 기능 카드 셋(`apps/web/components/home/home-cards.ts:13-21`, `?start=group`·`?start=match` 포함), 맨 아래 버튼(`apps/web/app/[locale]/page.tsx:166-171`), 바닥(`apps/web/components/SiteFooter.tsx:30`) | 없다(`apps/web/server/seo/public-pages.ts:51-107` 에 birth 갈래가 없다) | 없다(`apps/web/app/[locale]/birth/page.tsx:27-30` 이 title·description 만 낸다) | 대상이다. 세 쿼리 꼴이 한 페이지 파일로 모인다 |
| `/omikuji` | 오늘의 운세 입구(`apps/web/components/home/HomeDashboard.tsx:83` → `HomeOmikujiEntry.tsx:26`, 한국어만) | 있다(`public-pages.ts:83-85`) | 없다 | 아니다(사이트맵에 있다) |
| `/guides` | 해설 글 목록 링크(`page.tsx:102`, `GuideIndexLink.tsx:12`). 색인 표지가 켜지고 한국어 글이 있을 때만 | 있다(`public-pages.ts:93-97`, 같은 표지 조건) | 없다 | 아니다 |
| `/type` | 유형 목록 링크(`page.tsx:104-109`, `TypeIndexLink.tsx:15`) | 있다(`public-pages.ts:71`) | 없다 | 아니다 |
| `/system/saju`·`/system/thai`·`/system/western`·`/system/numerology` | 체계 소개 카드(`page.tsx:128-129`, `SYSTEM_SLUGS` 는 `apps/web/lib/systemGuide.ts:36`) | 있다(`public-pages.ts:58-62`) | 없다 | 아니다 |
| `/` | 바닥(`SiteFooter.tsx:27`) | 있다(`public-pages.ts:56`) | 없다 | 아니다 |
| `/legal/terms`·`/legal/privacy`·`/legal/refund` | 바닥(`SiteFooter.tsx:33-41`). `/legal/privacy` 는 동의 배너(`apps/web/components/analytics/messages.ts:39-41`, `#google-analytics` 를 뗀 경로)도 낸다. `/legal/terms` 등은 개정 공지 기간에 공지 배너(`apps/web/lib/legal.ts:400`·`472`)도 낸다 | 있다(`public-pages.ts:87-91`, 그 언어 약관에 slug 가 있을 때) | 없다 | 아니다 |

- 기본 갈래: 등록표 밖인데 이미 noindex 인 경로는 없다. 사이트맵에 있으면서 noindex 인 경로도 없다. 대상 파일은 `apps/web/app/[locale]/birth/page.tsx` 하나다(`generateMetadata` 반환 값에 `robots: NOINDEX_ROBOTS`).
- 바닥의 공정위 사업자 조회 링크(`SiteFooter.tsx:64`)와 `mailto:` 는 다른 사이트라 뺐다.

### 확인 2. `/omikuji` 와 사이트맵 출처

- `/omikuji` 는 등록표 항목이다(`apps/web/server/seo/public-pages.ts:82-85`, 한국어가 켜졌을 때 `omikujiPath()`).
- 사이트맵은 `apps/web/app/sitemap.ts:8-10` 이 표지가 켜졌을 때 `buildSitemap()` 만 낸다. `buildSitemap`(`apps/web/server/seo/sitemap-entries.ts:17-32`)은 등록표와 한국어·영어 밖 켜진 언어의 홈만 담는다. `apps/web/public/` 에 `sitemap*`·`robots*` 정적 파일은 없다.
- 기본 갈래: 출처는 `buildSitemap` 하나다. TASK-1 에 넘길 곳이 없다.

### 확인 3. 결과·궁합·초대 페이지의 robots metadata

- `/result/[id]`: `{ index: false, follow: false }`(`apps/web/app/[locale]/result/[id]/page.tsx:98`). 결제 화면도 같다(`result/[id]/checkout/page.tsx:22`).
- `/match/[id]`: `{ index: false, follow: false }`(`apps/web/app/[locale]/match/[id]/page.tsx:79`). 결제 화면도 같다(`match/[id]/checkout/page.tsx:22`).
- `/invite/[id]`: `{ index: false, follow: false }`(`apps/web/app/[locale]/invite/[id]/page.tsx:32`).
- 셋 다 등록표 밖이고 이미 noindex 라 고치지 않는다(ADR-0064 2.1).

### 확인 4. `REQUIRED_BUILD_ENV` 와 `ReleaseBuildEnvError` 의 지금 꼴

- `REQUIRED_BUILD_ENV` 는 `apps/web/scripts/release/run.ts:29` 에 `["NEXT_PUBLIC_SITE_URL", "GA4_MEASUREMENT_ID"]` 다. `run.ts:289` 와 `dev-stage.ts:89` 가 빈 값을 거른다. 두 소유 확인 이름은 이 배열 끝에 더하면 된다.
- `ReleaseBuildEnvError` 는 `apps/web/scripts/release/measurement-id-check.ts:23-32` 에 있다. `variable` 이 `"GA4_MEASUREMENT_ID"` 상수이고 생성자는 `reason`(`missing|malformed|not_in_bundle`, 14행) 하나만 받는다. 메시지는 `REASON_TEXT`(16-20행)가 까닭별로 고정한다.
- 더할 자리: `variable` 타입을 세 이름의 합으로 넓히고 생성자가 변수 이름을 함께 받게 한다. `REASON_TEXT` 는 변수 이름을 넣어 만든다. 이 변경은 TASK-1 몫이다(task 2절 non-goals). 기존 시험 `scripts/release/__tests__/release-measurement-id.test.ts`·`test-support/__tests__/adr-0055-exports.test.ts:161` 이 `variable` 을 `"GA4_MEASUREMENT_ID"` 타입으로 고정하므로 TASK-1 이 함께 고친다.

### 확인 5. 첫 화면의 빌드 때 렌더 여부

- 첫 화면은 `export const dynamic = "force-dynamic"`(`apps/web/app/[locale]/page.tsx:32`)이고 렌더 첫 줄에서 `await connection()`(56행)을 부른다. 빌드 때 HTML 로 미리 그리지 않는다.
- 기본 갈래: `homeHtmlHasVerification` 은 null(건너뜀)이다(ADR-0064 2.4).

### 확인 6. robots·sitemap 라우트와 worker

- `apps/web/app/robots.ts:8-10`·`apps/web/app/sitemap.ts:8-10` 은 인자 없는 함수이고 `isIndexingReleased()`(`server/seo/release.ts:10-12`, `process.env` 만)로 갈래를 고른다. 쿠키·헤더·user-agent 를 읽지 않는다.
- `buildRobots`(`server/seo/robots-rules.ts:14-19`)·`buildSitemap`(`sitemap-entries.ts:17-32`)도 환경값과 등록표만 읽는다.
- `apps/web/worker.ts:31-39` 는 나라 차단과 첫 진입 이동(`lib/geo/entry-gate.ts:49-73`)을 거친다. 첫 진입 이동은 마지막 조각에 점이 있는 주소를 건너뛰므로(`i18n/entry-locale.ts:57`) `/robots.txt`·`/sitemap.xml` 은 Accept-Language 로 옮겨지지 않는다. `noindexOffProduction`(`lib/hostPolicy.ts:15-26`)은 운영 밖 호스트에만 `X-Robots-Tag` 를 붙인다.
- 나라 차단(`lib/geo/blocked.ts`)은 `cf.country` 로 정해 차단 나라의 접속에 안내 응답을 낸다. 쿠키·user-agent 는 보지 않는다.
- `apps/web/proxy.ts`·`middleware.ts` 는 없다.
- 기본 갈래: 앱 원인 아님, 앞단 설정은 운영자 몫이다(ADR-0064 2.3).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (커밋 1: 스텁·export 시험·확인 기록) | V1 게이트 래퍼 결과는 PR 본문 확인 기록에 적는다 · V2 `adr-0064-exports.test.ts` 통과 · V3 응답·빌드 파일 diff 없음 · V4 위 「확인 기록」 · V5 바뀐 파일이 범위 안 | 쓰지 않음(링크 출처를 파일로 바로 읽음) | 스텁 파일이 없을 때 시험이 모듈 못 찾음으로 red(부분 게이트 `GATE_PARTIAL_RESULT=red`), 스텁을 둔 뒤 green | 테스트: `apps/web/test-support/__tests__/adr-0064-exports.test.ts`<br>테스트 이름: `ADR-0064 6절 공개 이름`·`ADR-0064 실제 심볼의 값`·`ADR-0064 스텁 심볼의 꼴`<br>케이스 판단: 6절 표의 이름마다 export 줄, `NOINDEX_ROBOTS` 값, 함수 이름이 함수인지만 본다. 스텁 반환값은 단언하지 않는다(task 2절)<br>주석 문체: 동료에게 말하는 평서문 |

### 게이트 red 다시 보기 (2026-12-14)

- 하네스가 `gate_red` 로 막은 까닭은 `corepack pnpm --filter @crossfate/web release:build` 한 줄이다. 나머지 넷(설치·관련 시험·typecheck·lint)은 green 이다.
- 실패 메시지는 `빌드 실패: GA4_MEASUREMENT_ID 가 비었다` 다. `apps/web/scripts/release/build.mjs:35` 의 측정 ID 검사가 설치·빌드 전에 환경값을 보고 멈춘다.
- base(`origin/epic/ko-omikuji-2026-11-i2-redo`, b61f3fb8)를 따로 받은 worktree 에서 같은 명령을 돌렸다. 같은 메시지로 같은 자리에서 멈췄다.
- 이 PR 은 `build.mjs`·`build-env.mjs`·`measurement-id-check*.ts` 를 바꾸지 않는다. 새 `site-verification-check.ts` 는 `build.mjs` 가 부르지 않는다. 그래서 이 red 는 게이트를 도는 환경에 `GA4_MEASUREMENT_ID` 가 없어서 나는 base red 다.
- 코드는 고치지 않았다. task 2절이 `build.mjs`·`measurement-id-check.ts` 를 범위 밖으로 둔다. 값은 코드·문서에 적지 않는 비밀 성격이라 워커가 채울 수 없다.

### 게이트 red 원인 (2026-12-14 재개)

- 재개 세션이 cc3e7753 에서 래퍼를 다시 돌렸다. 넷은 green 이고 `release:build` 만 같은 메시지로 red 다.
- `apps/web/.env.production:19` 에 측정 ID 값이 이미 있다. Next 빌드는 이 파일을 읽는다(`apps/web/next.config.ts:15`).
- `build.mjs:35` 의 사전 검사는 `process.env` 만 본다(`build.mjs:15`). `.env.production` 을 읽지 않아 셸에 값이 없으면 멈춘다.
- `origin/main`(92f6902a)도 같은 코드다. 이 게이트는 어느 에픽 task 에서도 셸 환경에 값이 없으면 red 다.
- 푸는 길은 셋이다. (1) `build-env.mjs` 가 `.env.production` 값을 채운다. (2) 게이트를 도는 셸에 값을 넣는다. (3) `ultra.config.json` gates 에서 이 줄을 뺀다. 셋 다 이 task 범위 밖이라 사람이 고른다.

### 하네스 결정 뒤 다시 돌린 게이트 (2026-12-14 두 번째 재개)

- 하네스가 (3)을 골랐다. Source 루트 `ultra.config.json` gates 에서 `release:build` 줄을 뺐다. 운영 빌드는 S6 가 본다(ADR-0060·ADR-0064).
- 코드는 바꾸지 않았다. 2a77a896 에서 래퍼를 다시 돌렸다. 결과는 `GATE_VERIFY_RESULT=green checks=4 sha=2a77a896`(설치·관련 시험·typecheck·lint)이다.
- `aic-tc-preview` 는 `TC_PREVIEW=green tcs=0` 이다. 이 task 에 배정된 TC 가 없다.
- `aic-verify-reported-tests` 는 `REPORTED_TESTS=green diff=1 missing=0` 이다.

## N. Notes

- 6절 심볼 상태는 `context/TASK-0a.md` 6절 표와 같다. `checkHomeVerification` 스텁은 task N절대로 문제 하나를 낸다.
- `seo-index-check.ts` 의 명령줄 입구(인자 읽기·종료 코드)는 두지 않았다(`context/TASK-0a.md` 6절 끝).
