<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-29
last-reviewed: 2026-11-29
status: draft
epic-key: ko-omikuji-2026-11
task-id: TASK-0d
input-docs:
  - .planning/epics/ko-omikuji-2026-11/brief.md
  - .planning/epics/ko-omikuji-2026-11/tasks/TASK-0d.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-0d.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-0a.md
  - .planning/epics/ko-omikuji-2026-11/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 기준 파일을 B 에서 뽑고 자동 TC 여덟과 시험 실행 환경 확인을 인수 테스트로 쓴다

## 판정 요약

- 만드는 것: `integration_test/acceptance/ko-omikuji-2026-11/` 아래 TC-001·002·003·004·005·006·008·009 인수 시험, env 시험 둘, 시험 도움 `home-baseline.ts` 와 B 에서 뽑은 `home-baseline.json`, 지원 모듈 `support/constants.ts`·`support/dom.ts`.
- 계획 원문과 다르게 간 결정 셋.
  - 「실은 값」 에서 gtag 제어 키 셋과 함께 GA4 페이지 기본 칸(`page_location`·`page_referrer`·`page_title`)도 뺀다. 분석 클라이언트가 기준 판의 `home_view` 에도 이 셋을 싣는다. 원문대로 제어 키만 빼면 TC-005 (가)의 `{ layout: 'dashboard' }` 가 어떤 구현으로도 맞지 않는다. 개인 값 검사(FORBID)는 이 칸까지 담은 호출 전체를 본다. 앞 에픽 `test/acceptance/epic-20261102/home-dashboard.test.tsx` 의 `GA4_BASE_PARAMS` 와 같은 처리다.
  - TC-003 브라우저 측정을 `tc-003-overflow-browser.test.ts`(node) 파일로 따로 뒀다. Playwright 는 node 환경이 필요하고 계획은 TC-003 을 jsdom 으로 정했다. impl/TASK-0a 확인 6 의 갈래대로 `resultAppServer()` 의 `/` 에 Chromium 을 붙여 375·1280 폭을 잰다. 같은 `apps/web` 에 `next dev` 가 둘 뜨지 않게 result-expectation-gap-2 의 서버 잠금을 함께 쓴다. TC-003 시험 수는 2 다.
  - TC-003 (4)의 「LINK_TEXT 12자」 는 단언하지 않았다. `흔들어 오늘의 운세 뽑기` 는 공백 포함 13자다. 글자가 비지 않았는지와 문구가 같은지만 본다.
- 기본 갈래: TASK-0a 확인 2 는 「같은 페이지」 라 TC-001 (가)는 `homePageElement('ko')` 한 번으로 돈다. 확인 7 이 적은 QA 소유 시험(epic-20261102 `home-dashboard.test.tsx:176·195·214`, `ga4-privacy.test.tsx:213`, type-intro-pages-32 `task2-hub.test.ts:173`)은 고치지 않았다. 지금 설계(누를 때만 이벤트)면 깨지지 않는다.
- 덤프 진입 꼴: B worktree(`.worktrees/wt-ko-omikuji-2026-11-TASK-0d-base`, `--detach fe428a40`)에 추적하지 않는 `dump-baseline.test.ts`(node)를 두고 `corepack pnpm exec vitest run` 으로 돌렸다. 시험 안에서 `ENABLED_LOCALES`·`GLOBAL_LAUNCH`·`FORTUNE_CALENDAR_PHASES` 를 `vi.stubEnv` 로 두고 결과 수 조회를 `vi.mock` 으로 null 로 고정했다. 출력 JSON 을 task 브랜치로 옮겼고 진입 파일은 커밋하지 않았다.
- 시험 공통 대체: 모든 홈 TC 는 `server-only`·`next/headers`·`next/navigation`·`next/cache`·`next/server`(`connection`)를 앞 에픽 지원 모듈로 대체하고 `@/server/home/reading-count` 의 `getHomeReadingCount` 를 null 로 둔다. 영어를 켜는 `@/i18n/config` 대체와 환경 값은 ko 시험에도 같게 둬 기준 덤프와 같은 조건을 맞춘다.
- 남은 위험: TC-001 (나)(다)·TC-005·TC-006 의 누름 뒤 단언은 입구가 없는 지금 판에서 돌지 않는다. 그 길에 쓰는 대역(GA4 대역·`location.assign` 대역·가짜 타이머·뽑기 화면 라우트 렌더)은 `env.test.tsx` 가 따로 green 으로 확인했다. 브라우저 측정과 시험용 앱 서버는 `apps/web/tsconfig.json` 을 `next dev` 가 고쳐 쓴다. 커밋하지 않고 되돌렸다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 「실은 값」 에서 GA4 페이지 기본 칸 셋도 빼는 해석 | 사람(테스트 계획 승인자) | 해석이 맞으면 그대로 둔다. 원문 그대로가 맞다면 분석 클라이언트가 페이지 칸을 싣지 않게 하는 설계 결정이 먼저다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (커밋 11b6a0de: 인수 시험·기준 파일) | V1 충족: `corepack pnpm test integration_test/acceptance/ko-omikuji-2026-11` 18건 중 7 실패 11 통과. 실패는 모두 `AssertionError`(TC-001·002·003 둘·005·006·008). TC-004·009 통과. env 9건 통과·건너뜀 0. import·TypeError·ENOENT 0<br>V2 충족: TC 별 첫 실패 단언 아래 N절. 기준 파일 머리 단언(TC-002·004)은 통과<br>V3 충족: `sourceCommit` = `git merge-base origin/epic/ko-omikuji-2026-11 origin/main` = fe428a4070dd52163599189cac42542b6c0446db. 이 브랜치에서 ko·en 덤프가 기준 파일 `locales` 와 `toEqual`(임시 탐침, 커밋 안 함)<br>V4 충족: 아래 N절 두 목록이 같다<br>V5 충족: `gate_verify.sh --base origin/epic/ko-omikuji-2026-11` → `GATE_VERIFY_RESULT=green checks=4 sha=11b6a0de`<br>TC 미리보기: `TC_PREVIEW=green tcs=8`(6 assertion_red, 004·009 green) | qmd MCP 연결 실패로 선례 파일을 Read·단일 파일 grep 으로 읽었다 | 스텁 판에서 쓴 시험이라 red 가 곧 출발점이다. 환경 확인이 먼저 red(`win.matchMedia is not a function`, 페이지 기본 칸 셋)였고 대역·해석을 고쳐 green 으로 만들었다 | 테스트: `integration_test/acceptance/ko-omikuji-2026-11/tc-001-entry.test.tsx`, `tc-002-baseline.test.tsx`, `tc-003-overflow.test.tsx`, `tc-003-overflow-browser.test.ts`, `tc-004-english.test.tsx`, `tc-005-consent-granted.test.tsx`, `tc-006-consent-off.test.tsx`, `tc-008-measurement-id.test.ts`, `tc-009-prior-omikuji.test.ts`, `env.test.ts`, `env.test.tsx`<br>테스트 이름: TC 마다 이름 앞머리에 TC-ID, env 시험은 `env:` 앞머리<br>케이스 판단: 입구 요소는 쓰기 전에 `not.toBeNull()` 로 먼저 단언해 assertion 으로 서게 했다. TC-008 은 `toThrow(ReleaseBuildEnvError)` 가 먼저다. 상수는 시험 안 독립 값이다<br>주석 문체: 동료에게 말하는 평서문 |

## N. Notes

- TC 별 첫 실패 단언(스텁 판, 커밋 11b6a0de)
  - TC-001: `입구 링크(ENTRY)는 정확히 1개` — 0개
  - TC-002: `늘어난 링크는 /omikuji 하나` — `[]`(기능 줄·결과 수 줄 단언은 통과)
  - TC-003(jsdom): `입구 링크` null
  - TC-003(브라우저): `375 입구 링크 상자` null(innerWidth·기능 줄 묶음 대조는 통과)
  - TC-005: `입구 링크` null(`home_view` 1건과 실은 값 `{ layout: 'dashboard' }` 는 통과)
  - TC-006: `denied 입구 링크` null
  - TC-008: `{} 는 ReleaseBuildEnvError` — 던지지 않음
- V4 실패 이름: epic root(작업 시작 때, 이 디렉터리를 더하기 전) 172건 중 1 실패, 이 브랜치 172건 중 1 실패. 두 목록 모두 `앞 에픽 시험 묶음 TC-epic-20261104-034 앞 에픽 인수 시험 묶음·smoke·결과 문장 골든 시험이 새 판에서 실패 0 이고 골든의 TC 를 모두 통과한다` 하나다.
- 남은 임시물: `.worktrees/wt-ko-omikuji-2026-11-TASK-0d-base`(B worktree, 추적 안 된 덤프 진입 파일 포함), `.worktrees/wt-ko-omikuji-2026-11-TASK-0d.commitmsg`, 같은 이름 접두의 `.dump.json`·`.acc1.json`·`.v1.json`·`.v4-base.json`·`.v4-head.json` 리포트.
