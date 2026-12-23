<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: todo
epic-key: manse-daily-taekil-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
implements: []
tested-by: []
authors: []
decided-by: [ADR-0081]
input-docs:
  - .planning/epics/manse-daily-taekil-i2/brief.md
  - .planning/epics/manse-daily-taekil-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0081 6절 스텁과 화면 라우트 셋, 이벤트 표, 시험 지원 파일

## 1. 목적

ADR-0081 6절의 이름과 타입을 모두 만들어 인수 시험(TASK-0d)이 컴파일되게 한다. 뒤 task 가 함께 고칠 등록표의 자리도 먼저 만든다.

- 연결되는 brief 능력: ADR-0081 6절 전부. 사용자에게 보이는 동작은 아직 없다.
- 끝나면: QA 가 스텁과 시험 지원 파일만 보고 TC 열다섯을 쓴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/engines/src/taekil/pick.ts`: `TaekilOptions` 와 넷째 인자, `taekilMonthOptions` 자리. 인자를 받기만 하고 아직 쓰지 않는다.
  - `packages/engines/src/manse-texts/index.ts`, `packages/engines/src/date-tools.ts`: `RuleLine`·`MANSE_RULE_LINES`·`taekilRuleLines` 스텁(빈 배열)과 내보내기. 지금 있는 `MANSE_RULES_TEXT`·`TAEKIL_RULES_TEXT` 값은 이 task 에서 바꾸지 않는다.
  - `apps/web/lib/date-tools/{entries,birth,load}.ts`: 새 파일. `load.ts` 의 동적 import 는 스텁이 아니라 실제로 쓴다. 클라이언트 빌드가 되는지 먼저 보기 위해서다.
  - `apps/web/components/date-tools/{DateToolScreen,DateToolEntryList,DateToolEntryTracker}.tsx`: 새 파일. 화면 스텁은 `data-date-tool` 과 `data-status="input"` 만 낸다. 화면이 `loadDateTools` 를 부르는 길을 두어 묶음이 지어지게 한다.
  - `apps/web/app/[locale]/{manse,iljin,taekil}/page.tsx`: 새 파일. 한국어가 아니면 `notFound()`.
  - `apps/web/lib/i18n/language-links.ts`: `LOCALE_ROUTE_TABLE.ko` 에 세 경로. 단위 시험 `lib/i18n/__tests__/language-alternate.test.ts` 가 표와 실제 라우트가 같기를 요구하므로 라우트와 같은 PR 에서 더한다.
  - `apps/web/lib/analytics/events.ts`: 이벤트 여섯을 표 셋(`AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`)에 모두 더한다. 보내는 코드는 없다.
  - `apps/web/server/seo/public-pages.ts` 와 종류로 갈리는 분기(`page-seo.ts`): `PublicPageKind` 의 `date_tool` 과 `PAGE_KIND_LOCALES.date_tool = ['ko']`. `listPublicPages` 의 항목 셋은 TASK-2 가 더한다.
  - `apps/web/test-support/manse-daily-taekil-i2.ts`: 새 파일. `personalResultBranchTenGods` 는 기존 결과 계산을 실제로 부른다.
  - `apps/web/test-support/__tests__/adr-0081-exports.test.ts`: 6절 이름과 꼴을 보는 단위 시험.
  - `.planning/epics/manse-daily-taekil-i2/impl/TASK-0a.md`: 확인표(V4).
- 명시적 제외: 계산·화면·입구·색인 구현, 인수 시험(TASK-0d), `.github/`, `ultra.config.json`.
- 건드리면 회귀 나는 것: `pickTaekil` 의 지금 결과, `MANSE_DAILY_TAEKIL_NEW_PATHS` 와 실제 파일 목록의 일치(`manse/__tests__/new-paths.test.ts`), 기존 이벤트의 매개변수 거르기(`lib/analytics/__tests__/`), 진입 규칙.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: 없음. ADR-0076·0077·0078·0080 의 코드는 시작 커밋에 있다.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 시험 명령은 인수 시험을 뺀 `corepack pnpm test --exclude '**/acceptance/**'` 다. 그래서 진입 웨이브 동안 red 인 인수 시험이 필수 체크를 막지 않는다(plan-infra-07).
- [ ] V2: `adr-0081-exports.test.ts` 가 6절의 값 이름을 하나씩 단언한다. 이벤트 여섯의 매개변수 키가 `tool` / `tool` / 없음 / `purpose` / `place` / `place`·`tool` 인지도 단언한다.
- [ ] V3: 같은 단위 시험이 스텁이 거짓 green 을 내지 않는지 본다. `taekilMonthOptions` 는 빈 배열, `koreanOnlyPath('/manse')` 는 `false`, `DateToolEntryList` 는 한국어에서도 `null` 이다. TASK-1·TASK-2 가 이 단언을 실제 값으로 바꾼다.
- [ ] V4: `impl/TASK-0a.md` 의 확인표에 다음 항목의 답과 근거 파일:줄이 있다. 빈 칸은 0개다.
  1. `@crossfate/engines/date-tools` 가 클라이언트 묶음으로 지어지는지와 그 조각의 gzip 크기.
  2. `branchTenGod`(`packages/engines/src/saju/ganzhi.ts:74`)과 `computeManseTable` 의 지지 십신이 같은 함수를 부르는지.
  3. 시간·곳·성별 칸이 받는 값 꼴. 「서울」·「부산」 을 넣는 길과 도시·시차 자료를 브라우저가 얻는 길.
  4. `koreanOnlyPath` 를 부를 자리(`apps/web/i18n/entry-locale.ts` 와 `locale-route.ts`).
  5. 규칙 글을 글자나 정규식으로 보는 이전 증분 시험 목록.
  6. `TrackOnFirstView` 를 까닭 버튼과 입구에 쓸 수 있는지.
  7. 한국어·영어 개인 결과를 여는 고정 기록의 꼴과 언어 쿠키 이름.
- [ ] V5: `git diff --name-only epic/manse-daily-taekil-i2...HEAD` 에 `test/acceptance/`·`integration_test/acceptance/`·`.github/`·`ultra.config.json` 이 0줄이다.

층: static·unit(CIC-0001).

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/architecture.md, ~/.ai-config/stacks/nextjs/pitfalls.md

- `lib/date-tools/entries.ts` 는 Worker 진입점이 부른다. `i18n/entry-locale.ts` 처럼 `@/` 별칭 없이 상대 경로만 쓴다.
- 기본 갈래: 엔진 하위 경로가 `server-only` 나 Node 모듈을 끌어와 클라이언트 빌드가 깨질 수 있다. 그러면 `date-tools.ts` 의 내보내기를 좁혀 그 모듈을 뗀다(ADR-0081 3절 첫 리스크). 뗀 것을 확인표에 적는다.
- 기본 갈래: `lib/parse.ts` 의 `parseDate` 는 1900~2100 밖을 없는 날짜와 구분하지 않는다. `checkBirthDraft` 가 그 함수를 그대로 부르지 않게 확인표 3에 적는다(ADR-0081 2.2: 해의 한계는 엔진 판정이 정본).
- 기본 갈래: `date_tool` 종류만 있고 항목이 없어서 기존 단위 시험이 red 일 수 있다. 그러면 항목 셋을 이 task 에서 더하고 확인표에 적는다. TASK-2 는 나머지를 잇는다.
