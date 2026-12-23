<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: todo
epic-key: manse-daily-taekil-i2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: high
implements: []
tested-by: []
authors: [TC-manse-daily-taekil-i2-001, TC-manse-daily-taekil-i2-002, TC-manse-daily-taekil-i2-003, TC-manse-daily-taekil-i2-004, TC-manse-daily-taekil-i2-005, TC-manse-daily-taekil-i2-006, TC-manse-daily-taekil-i2-007, TC-manse-daily-taekil-i2-008, TC-manse-daily-taekil-i2-009, TC-manse-daily-taekil-i2-010, TC-manse-daily-taekil-i2-011, TC-manse-daily-taekil-i2-012, TC-manse-daily-taekil-i2-013, TC-manse-daily-taekil-i2-014, TC-manse-daily-taekil-i2-015]
decided-by: [ADR-0081]
input-docs:
  - .planning/epics/manse-daily-taekil-i2/brief.md
  - .planning/epics/manse-daily-taekil-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 이 에픽 인수 시험(TC-001~015)과 실행 환경, 입구·주소가 늘어 깨질 앞 에픽 시험 고치기

## 1. 목적

테스트 계획의 TC 열다섯을 문장 그대로 인수 시험으로 옮긴다. 시험은 TASK-0a 스텁 위에서 컴파일되고 assertion 으로만 red 다. 모든 TC 가 integration 층이라 운영 빌드·브라우저·로컬 D1 환경도 이 task 가 맞춘다(plan-qa-05). 첫 화면 입구 셋과 공개 주소 셋이 늘면 기대값이 바뀌는 앞 에픽 시험도 구현 앞에서 고친다. 엔지니어 PR 은 QA 소유 시험을 고칠 수 없기 때문이다.

- 연결되는 brief 능력: AC-manse-daily-taekil-i2-001~008 의 자동 판정.
- 끝나면: CIC-0002 가 TC 마다 red 를 내고 구현 task 가 자기 `tested-by` 를 green 으로 바꾼다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/manse-daily-taekil-i2/fixtures/births.ts`: 기준 표본 B1~B6. 지장간 정기 표와 십신 표는 손으로 적는다.
  - `test/acceptance/manse-daily-taekil-i2/support/`: 서버·시계·끊김·이벤트 기록 도우미. 기존 `test/acceptance/three-js-bucket/web-server.ts`(`startIsolatedWeb`·`launchChromium`)와 `test/acceptance/crossfate-s3-design-md/support/` 를 다시 쓴다.
  - 시험 파일은 구현 task 경계대로 나눈다.

    | 파일 | TC | green 으로 바꾸는 task |
    |---|---|---|
    | `manse.test.ts` | 002, 003 | TASK-1 |
    | `iljin.test.ts` | 004, 010 | TASK-1 |
    | `taekil.test.ts` | 005, 011, 012, 013 | TASK-1 |
    | `entries.test.ts` | 001, 009, 014 | TASK-2 |
    | `flow.test.ts` | 006, 007 | TASK-2 |
    | `search.test.ts` | 008, 015 | TASK-2 |

  - 앞 에픽 시험(test-plan 5절). 개수와 목록 단언만 고치고 나머지 단언은 남긴다.
    - `test/acceptance/crossfate-s3-design-md/support/expected.ts` 의 `FEATURE_EXPECTED.ko`: 신년 뒤에 만세력·오늘의 일진·택일 셋(TC-crossfate-s3-design-md-004).
    - `integration_test/acceptance/seo-geo-aeo/support/{public-urls,page-call}.ts` 와 이를 쓰는 `env`·`sitemap`·`robots-llms`·`json-ld-*`·`canonical-alternates` 시험: 한국어 주소 셋.
    - `test/acceptance/global-reach-10k/{sitemap,hreflang}.test.ts`, `integration_test/acceptance/newyear-screens/public.test.ts`, `test/acceptance/crossfate-s3-design-md/{indexed-pages,all-screens}.test.ts`: 개수를 견주는지 보고 필요할 때만 고친다.
- 명시적 제외: 제품 코드, `apps/web/test-support/` 와 엔지니어 단위 시험(`apps/web/**/__tests__/`), `.github/`, `ultra.config.json`.
- 건드리면 회귀 나는 것: manse-daily-taekil·reading-accuracy-fix 의 인수 시험(고치지 않는다), `home_card_click` 과 동의 없음 단언, 기존 주소가 남아 있는지 보는 단언.

## 3. 의존성

- 선행 task: TASK-0a(6절 스텁, 시험 지원 파일, `impl/TASK-0a.md` 확인표의 3·7번).
- 외부 자원·결정: 없음. 운영 D1·운영 GA4 에 닿지 않는다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/manse-daily-taekil-i2 --reporter=default` 에서 TC-001~015 열다섯이 모두 돌고 모두 assertion 으로 실패한다. import 실패·`TypeError`·수집 실패·시간 초과는 0건이다. TC 마다 실패 까닭 한 줄을 PR 본문에 붙인다. 테스트 계획에 `baseline: green` TC 는 없다.
- [ ] V2: 모든 TC 가 같은 첫 단언에서 멈추지 않는다. TC 의 머리 단언은 그 TC 가 관측하는 요소의 존재까지만 보고 다른 task 몫(입구, 제목, 사이트맵)을 견주지 않는다. TASK-1 몫 파일 셋에서 `git grep -n "data-date-tool-entry\|sitemap" -- test/acceptance/manse-daily-taekil-i2/manse.test.ts test/acceptance/manse-daily-taekil-i2/iljin.test.ts test/acceptance/manse-daily-taekil-i2/taekil.test.ts` 가 0줄이다.
- [ ] V3: `git grep -n "TC-manse-daily-taekil-i2-0" -- test/acceptance/manse-daily-taekil-i2` 로 센 `it(` 이름이 001~015 마다 정확히 하나이고 2절 표의 파일에 있다.
- [ ] V4: 이벤트 TC 가 analytics-spec 의 이벤트를 매개변수 키 집합까지 정확히 단언한다. TC-007 은 EVT-01·02, TC-013 은 EVT-01~04, TC-014 는 EVT-05·06 이다(plan-qa-06).
- [ ] V5: 기대값을 구현의 표시 함수나 화면 상수에서 가져오지 않는다. `git grep -n "components/date-tools\|DATE_TOOL_ENTRIES" -- test/acceptance/manse-daily-taekil-i2` 가 0줄이다. 엔진 함수와 `apps/web/test-support/manse-daily-taekil-i2.ts` 는 쓴다.
- [ ] V6: 고친 앞 에픽 단언마다 「파일, 옛 기대, 새 기대, 왜 바뀌나」 표를 PR 본문에 둔다. 지운 단언은 0건이다. 고친 시험이 지금 red 인 까닭이 입구나 주소 셋의 부재뿐인지도 적는다.
- [ ] V7: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 인수 시험은 `corepack pnpm test --exclude '**/acceptance/**'` 로 빠진다. 저장소 `typecheck` 가 인수 시험 경로를 보지 않으므로 새 시험 파일의 타입 오류 0건을 따로 확인하고 쓴 명령을 PR 본문에 적는다.
- [ ] V8: `git diff --name-only epic/manse-daily-taekil-i2...HEAD` 가 `test/acceptance/`·`integration_test/acceptance/`·루트 시험 설정 밖을 건드리지 않는다.

층: integration(인수, CIC-0002).

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/infra/firebase-gcp.md

- `@playwright/test` 의 `test()` 를 쓰지 않는다. CIC-0002 의 Vitest 명령이 돌리지 못한다(ADR-0081 7절).
- 기본 갈래: 표본이 조건(지지 자·사·오·해)에 맞지 않거나 고른 날이 없는 짝이 없으면 표본을 바꾼다. PRD 2절 「기준 표본」 의 조건은 지킨다(test-plan N절). 바꾼 표본을 PR 본문에 적는다.
- 기본 갈래: 브라우저의 `Accept-Language` 가 영어면 `/manse` 가 `/en/manse` 로 옮겨질 수 있다. 진입 규칙을 보는 TC-015 말고는 문맥의 언어를 `ko-KR` 로 둔다. 다른 TC 가 진입 규칙에 걸리지 않게 하기 위해서다.
- 기본 갈래: 화면의 규칙 글·참고용 문장은 UX 3절 시안과 엔진 글이 다르다. 엔진 값과 견준다(test-plan 1절 「기대값」).
- 남은 위험: V6 의 앞 에픽 시험은 TASK-2 가 머지될 때까지 CIC-0002 에서 red 다. CIC-0002 는 비필수라 진입 웨이브를 막지 않는다. green 확인은 TASK-2 V6 이 한다.
