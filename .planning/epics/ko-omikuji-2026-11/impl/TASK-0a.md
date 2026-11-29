<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-29
last-reviewed: 2026-11-29
status: draft
epic-key: ko-omikuji-2026-11
task-id: TASK-0a
input-docs:
  - .planning/epics/ko-omikuji-2026-11/brief.md
  - .planning/epics/ko-omikuji-2026-11/tasks/TASK-0a.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0055 확인 항목을 답하고 6절 심볼을 스텁으로 둔다

## 판정 요약

- 만드는 것: ADR-0055 6절 새 심볼 네 파일(실제 상수·오류 클래스와 스텁 함수·컴포넌트)과 export 시험 하나, 그리고 아래 「확인 기록」(N절 확인 1~7 답). 화면·빌드는 바뀌지 않는다.
- 지금 판정할 것: 확인 1 의 갈래. 첫 화면에 `/birth` 로 가는 채운 주 버튼이 있다. 다만 그 버튼은 FAQ 뒤 페이지 맨 끝(`page.tsx:166`)에 있고 기능 줄 묶음 앞뒤가 아니다. `context/TASK-0a.md` 6절 갈래(「있음이면 입구를 그 버튼 다음으로」)를 글자 그대로 따르면 입구가 FAQ 뒤로 간다. brief 「UX 요지」(`brief.md:254`)는 입구 자리를 「기능 줄 묶음(채운 주 버튼이 그 묶음 앞뒤에 있으면 그것까지) 다음, 해설 글·유형 링크와 FAQ 앞」 으로 정했다. 이 버튼은 그 묶음 앞뒤가 아니다. 그래서 입구 자리를 ADR-0055 결정 그대로 `card_list` 바로 다음(`HomeDashboard` 안)으로 둔다고 판정했다(ADR-0055 N절 확인 1).
- 남은 위험: 확인 7 의 목록은 Grep 으로 찾은 후보를 읽어 가른 결과다. 놓친 시험은 TASK-1 V1 의 전체 게이트가 잡는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 확인 1 갈래: 페이지 끝 주 버튼을 「기능 줄 묶음 앞뒤」 로 보지 않고 입구를 `card_list` 바로 다음에 둔다 | 사람(설계 승인자) | 이 판정이 맞으면 그대로 두고 TASK-1 이 `HomeDashboard` 에 꽂는다. 틀리면 TASK-1 이 페이지 끝 버튼 다음에 꽂는다 |

### 확인 기록

epic root `9922c022`(origin/epic/ko-omikuji-2026-11) 에서 읽었다.

1. **있음(페이지 끝, 기능 줄 묶음과 떨어짐).** `apps/web/app/[locale]/page.tsx:166-171` 이 `<Link href={href("/birth")} className={`mt-14 ${buttonPrimary}`}>{t.ctaBottom}</Link>` 를 `main` 의 마지막 자식으로 그린다. `data-ux-key` 가 없다. 자리는 FAQ 구획(`page.tsx:161-164`) 다음이다. `HomeDashboard.tsx:33-82` 안에는 채운 버튼이 없다(`intro_title`·`intro_lead`·`reading_count`·`card_list`·`TrackOnMount` 뿐). `HomeDashboard` 다음에 오는 `GuideIndexLink`·`TypeIndexLink`(`page.tsx:102-109`)는 채움 없는 테두리 링크다. **고른 갈래**: brief `brief.md:254` 에 따라 이 버튼은 「기능 줄 묶음 앞뒤」 가 아니므로 입구 자리를 옮기지 않는다. TASK-1 은 `HomeDashboard` 의 `card_list` 바로 다음 형제로 꽂는다(ADR-0055 결정 그대로). 판정 요약의 미결 사안이다.
2. **같은 페이지다.** `/` 는 `apps/web/next.config.ts:23-25` 의 `rewrites().afterFiles = defaultLocaleRewrites()` 가 `apps/web/i18n/config.ts:127` `{ source: "/", destination: "/ko" }` 로 안쪽에서 돌려 `app/[locale]/page.tsx` 를 `locale: "ko"` 로 그린다. `/ko` 는 `app/[locale]` 에 바로 맞아 같은 파일을 `ko` 로 그린다. `entryRedirectLocation`(`apps/web/i18n/entry-locale.ts:45-64`)은 첫 조각이 켜진 로케일이면(`:55`) 또는 고른 언어가 한국어면(`:61`) null 이라 둘 다 이동하지 않는다. 한국어 밖 Accept-Language 이고 전역 출시 스위치가 켜졌을 때만 `/` 를 `/en` 으로 307 한다. 이 함수는 `apps/web/worker.ts:34` → `apps/web/lib/geo/entry-gate.ts:65` 에서만 불린다. `apps/web/proxy.ts`·`apps/web/middleware.ts` 는 없다. **고른 갈래**: 진입점이 하나라 `HomeDashboard` 한 곳에 꽂으면 두 주소에 하나씩 나온다. TASK-0d 의 TC-001 (가)도 `homePageElement("ko")`(`apps/web/components/home/home-page-element.ts:17`) 하나로 두 주소를 대신한다.
3. **공용 컴포넌트·상수 없음.** `apps/web/components/result-layout/LuckDeepEntry.tsx:20` 만 `entry-link` 꼴을 클래스 문자열로 쓴다: `inline-flex min-h-11 items-center self-start text-sm font-bold break-keep text-[var(--color-gold)] underline underline-offset-4`. `apps/web/components/ui.ts`·`apps/web/app/globals.css` 에 `entry-link`·`entryLink` 이름이 없다. **갈래**: TASK-1 이 이 문자열을 `HomeOmikujiEntryLink` 의 `className` 으로 그대로 쓴다(ADR-0055 2.1).
4. **없음, 검사 자리는 `build.mjs` 하나다.** `apps/web/scripts/release/run.ts:28` `REQUIRED_BUILD_ENV = ["NEXT_PUBLIC_SITE_URL"]`(GA4 없음). 이 목록은 `run.ts:288`(release:run)과 `dev-stage.ts:89`(release:dev)가 읽는다. 두 길 모두 빌드를 `apps/web/scripts/release/cli.ts:121-123`·`:327-329` 의 `node apps/web/scripts/release/build.mjs` 로 부르고 `release:build`(`apps/web/package.json:15`)도 같은 파일이다. `build.mjs:20-21` 은 `install` 다음 `cf:build` 를 돈다. `next.config.ts:15` 가 `GA4_MEASUREMENT_ID` 를 빌드에 넣는다. `apps/web/lib/analytics/measurement-id.ts` 는 import 가 없다. **갈래**: TASK-1 이 `REQUIRED_BUILD_ENV` 에 `"GA4_MEASUREMENT_ID"` 를 더하고 측정 ID 검사(빌드 전 `assertReleaseMeasurementId`, 빌드 뒤 `bundleHasMeasurementId`)는 세 길이 모두 지나는 `build.mjs` 한 곳에 둔다. `build.mjs` 는 TS 없는 Node 라 `node --experimental-strip-types` 자식 프로세스로 TS 검사를 부르거나 strip-types 로 `import` 한다. `measurement-id-check.ts` 는 `run.ts:8-21` 처럼 `.ts` 확장자를 단 상대 경로로 `../../lib/analytics/measurement-id.ts` 를 가져오면 strip-types 로 돈다(이 판의 스텁은 아직 아무것도 import 하지 않는다).
5. **CSP 없음.** `apps/web` 아래(`node_modules` 제외)에서 `Content-Security-Policy` 글자를 찾지 못했다. `apps/web/next.config.ts` 에 `headers()` 가 없다(`rewrites`·`redirects` 뿐). `apps/web/public/_headers` 는 `Cache-Control` 세 줄뿐이다. `apps/web/worker.ts` 와 `apps/web/lib/hostPolicy.ts:19-24` 는 `X-Robots-Tag` 만 붙인다. **갈래**: TASK-1 이 CSP 에 GA4 도메인을 더할 일이 없다(ADR-0055 2.3).
6. **브라우저 실행기 있음. 첫 화면 `/` 를 폭별로 재는 도움은 없고 서버 도움만 쓸 수 있다.** 루트 `package.json:24` 에 `playwright`(`:20` `@axe-core/playwright`)가 있고 CIC-0002 가 `.github/workflows/ci.yml:87-88` 에서 chromium 을 설치한다. `apps/web/test-support/result-layout-browser.ts:92` `measureResultLayoutForTest(input: { locale: AppLocale; resultId: string; width: number; creator: boolean; keys: readonly string[] }): Promise<ResultLayoutMeasure>` 는 주소를 `/result/<id>` 로 고정해(`:104`) 첫 화면에 못 쓴다. `apps/web/test-support/result-app-server.ts:98` `resultAppServer(): Promise<AppServer>`(`AppServer = { baseUrl: string; child: ChildProcess }`, `:23-26`)와 `:107` `stopResultAppServer(): Promise<void>` 는 `next dev` 를 빈 포트로 띄워 `${baseUrl}/` 를 연다(준비 확인도 `/` 를 fetch 한다, `:86`). 이 서버는 `proxy`·worker 를 거치지 않아 Accept-Language 이동이 없다. **갈래**: TASK-0d 가 TC-003 폭 측정을 `resultAppServer()` 의 `baseUrl` 에 `playwright` 의 `chromium` 을 직접 붙여 375·1280 폭으로 `/` 를 연다. `measureResultLayoutForTest` 는 결과 주소 전용이라 쓰지 않는다. 새 도움은 이 task 에서 만들지 않았다.
7. **깨질 시험은 엔지니어 소유 하나다.**
   - 엔지니어(`apps/`): `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts:112-133` 시험 「이벤트별 허용 값 표가 구획 펼침은 구획 키 전체이고 시기 문단 노출은 timing 하나다」. `ANALYTICS_EVENT_PARAM_VALUES` 를 `toEqual` 로 **통째 값**(이벤트 13개 객체) 견준다. `omikuji_entry_click` 을 더하면 깨진다. TASK-1 이 같은 커밋에서 기대 객체에 `omikuji_entry_click: { placement: ["home"] }` 를 더한다.
   - 엔지니어, 깨지지 않음: `apps/web/app/__tests__/home-hub-link.test.tsx:64·72` 는 페이지 자식 순서를 보지만 `HomeDashboard` 를 요소 하나로 본다(입구를 `page.tsx` 에 직접 두면 깨질 수 있다). `apps/web/components/home/__tests__/home-dashboard.test.tsx` 는 링크를 `start=group`·`start=match` 로 걸러 센다. `apps/web/lib/copy/__tests__/haeyo.test.ts` 는 `listKoreanScreenSentences` 의 특정 항목·출처별 개수만 보고 전체 길이를 견주지 않는다. `age-signal.test.ts`·`events-omikuji-i2.test.ts`·`events-calc-start.test.ts`·`events-ad-open-global.test.ts` 는 특정 이벤트 칸만 본다.
   - QA(`test/acceptance/`·`integration_test/acceptance/`), 지금 설계면 깨지지 않으나 조건이 있는 것: `test/acceptance/epic-20261102/home-dashboard.test.tsx:176·195·214`(TC-epic-20261102-022 셋)는 마운트 때 나간 이벤트 **이름 목록 통째**(`["home_view"]`, `:214` 는 `["home_view","home_view"]`)를 견준다. `test/acceptance/epic-20261102/ga4-privacy.test.tsx:213` 는 나간 이벤트 이름의 **차례 전체**를 견준다. 입구가 누를 때만 이벤트를 보내면 통과하고 노출 이벤트를 붙이면 깨진다. `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts:173`(TC-type-intro-pages-32-006)은 홈 시험 파일 여섯 개의 git 블롭 해시(`support/constants.ts:104·117`)를 견주므로 그 파일들을 고치면 깨진다.
   - QA, 깨지지 않음: `integration_test/acceptance/epic-20261102/home-cards.test.ts`(카드 목록 안 키만 셈), `reading-count.test.ts`·`reading-count-perf.test.ts`, `integration_test/acceptance/epic-20261104/home-card-lint.test.ts`(색 리터럴 0건), `integration_test/acceptance/epic-20261104/task6-copy-all.test.ts`(해요체 위반 0건, 새 문구 둘이 해요체면 통과). `apps/` 에 `__snapshots__` 가 없고 `__golden__` 파일에 `ux.epic_20261102.01.*` Key 가 없다.

### 6절 심볼 상태

| 심볼 | 파일 | 상태 |
|---|---|---|
| `HOME_OMIKUJI_ENTRY_LOCALES`·`HOME_OMIKUJI_ENTRY_UX_KEYS`·`HOME_OMIKUJI_ENTRY_PLACEMENT`·`HomeOmikujiEntryCopy`·`HOME_OMIKUJI_ENTRY_COPY_KO` | `components/home/omikuji-entry.ts` | 실제 |
| `homeOmikujiEntryHref` | 같은 파일 | 스텁(늘 `null`) |
| `HomeOmikujiEntryProps`·`HomeOmikujiEntry` | `components/home/HomeOmikujiEntry.tsx` | 스텁(늘 `null`, 어디에도 꽂지 않음) |
| `HomeOmikujiEntryLinkProps`·`HomeOmikujiEntryLink` | `components/home/HomeOmikujiEntryLink.tsx` | 스텁(`onClick` 없이 `<a href data-ux-key className>`) |
| `ReleaseBuildEnvError` | `scripts/release/measurement-id-check.ts` | 실제(`variable`·`reason` 칸, 메시지에 값 없음) |
| `assertReleaseMeasurementId` | 같은 파일 | 스텁(던지지 않고 `''`) |
| `bundleHasMeasurementId` | 같은 파일 | 스텁(늘 `false`) |

`ReleaseBuildEnvError` 생성자는 6절에 꼴이 없어 `new ReleaseBuildEnvError(reason)` 하나로 정했다. `variable` 은 늘 `"GA4_MEASUREMENT_ID"` 다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (커밋 1: 스텁·export 시험·확인 기록) | V1 게이트 래퍼(아래 N절)<br>V2 `adr-0055-exports.test.ts` 14건 통과·건너뜀 0<br>V3 `git diff --stat` 대상 경로 빈 출력·`git grep HomeOmikujiEntry` 빈 출력<br>V4 위 「확인 기록」 1~7<br>V5 바뀐 파일이 범위 안 다섯 파일과 `impl/` 뿐 | qmd MCP 연결 실패로 Grep·Read 로 대신했다 | 스텁 파일을 쓰기 전에 시험을 돌려 `Cannot find module '../../components/home/omikuji-entry'` 로 red 를 봤다 | 테스트: `apps/web/test-support/__tests__/adr-0055-exports.test.ts`<br>테스트 이름: 「ADR-0055 6절 공개 이름」 4건(파일별 export 줄 4·겹침 없음·`use client` 구분·`@/` 별칭 없음 — it.each 포함 7건), 「ADR-0055 실제 심볼의 값」 5건, 「ADR-0055 스텁 심볼의 꼴」 2건<br>케이스 판단: 스텁 반환값은 단언하지 않고 타입 꼴(`expectTypeOf`, typecheck 가 검사)과 실제 값만 본다<br>주석 문체: 동료에게 말하는 평서문 |

## N. Notes

- 게이트: `gate_verify.sh --base origin/epic/ko-omikuji-2026-11` 가 `GATE_VERIFY_RESULT=green checks=4 sha=9922c022`. 돈 것은 install·`vitest run --changed`(관련 시험)·typecheck·lint 다. 래퍼가 task 모드라 전체 시험과 빌드는 빼고 epic → main 머지 PR 의 필수 CI(CIC-0001)에 맡겼다. 이 판은 새 파일만 더하고 어디서도 import 하지 않아 빌드 경로가 바뀌지 않는다.
- TC 미리보기: `TC_PREVIEW=green tcs=0`(이 task 에 배정된 TC 가 없다). 보고 대조: `REPORTED_TESTS=green diff=1 missing=0`.
- TASK-1 에 넘길 것: export 시험이 `HomeOmikujiEntryProps`·`HomeOmikujiEntryLinkProps` 를 `toEqualTypeOf` 로 6절 원문 그대로 고정했다. props 칸을 더하는 쪽이 이 시험을 함께 고친다. 몸체를 채우면 시험 머리 주석과 표의 「스텁」 표기도 「실제」 로 고친다(선례 `adr-0054-exports.test.ts:5`).
