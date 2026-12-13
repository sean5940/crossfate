<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-13
last-reviewed: 2026-12-13
status: todo
epic-key: ko-omikuji-2026-11-i2-redo
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-ko-omikuji-2026-11-i2-redo-001, TC-ko-omikuji-2026-11-i2-redo-002, TC-ko-omikuji-2026-11-i2-redo-003, TC-ko-omikuji-2026-11-i2-redo-004, TC-ko-omikuji-2026-11-i2-redo-006, TC-ko-omikuji-2026-11-i2-redo-007, TC-ko-omikuji-2026-11-i2-redo-011]
decided-by: [ADR-0064]
input-docs:
  - .planning/epics/ko-omikuji-2026-11-i2-redo/brief.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/context/TASK-0d.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/impl/TASK-0a.md
related:
  - .planning/epics/ko-omikuji-2026-11/tasks/TASK-0d.md
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 TC-001·002·003·004·006·007·011 작성

## 1. 목적

테스트 계획의 자동 TC 일곱(integration)을 인수 시험으로 옮긴다. 이 저장소에서 인수 시험 경로는 QA 소유라 TASK-0a 대신 이 task 가 쓴다(INDEX N절). 테스트 계획이 integration 층을 배정해 테스트 실행 환경 task(`plan-qa-05`)도 이 task 가 겸한다.

- 연결되는 brief 능력 (Capability): 테스트 계획 2절 TC 원문(사본 `context/TASK-0d.md` 3절), 1절 범위와 4절 실행 환경(같은 파일 2절), ADR-0064 6절 시그니처(같은 파일 4절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task(TASK-1)가 green 으로 만들 기준이 생긴다. TC-001·002·003·004·006·007 은 TASK-0a 스텁으로 assertion 실패(red), TC-011 은 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 `integration_test/acceptance/ko-omikuji-2026-11-i2-redo/`: TC 마다 시험 파일 하나(`tc-001-sitemap.test.ts` 꼴), 공통 도우미 `support/`(운영 환경 값 `ENV_OPS` 꼴, 페이지 metadata 를 `ResponseView` 로 옮기는 도우미, 가짜 fetcher), 이 디렉터리 `env.test.ts`(앞 에픽 선례 꼴, 환경 값이 운영 값인지 본다).
  - 도우미는 앞 에픽 `integration_test/acceptance/seo-geo-aeo/support/`(`page-call.ts`·`public-urls.ts`·`robots.ts`·`request-host.ts`)와 `integration_test/acceptance/ko-omikuji-2026-11/support/`(첫 화면 렌더)를 import 해 써도 된다. 그 파일은 고치지 않는다.
  - `.planning/epics/ko-omikuji-2026-11-i2-redo/impl/TASK-0d.md`: 구현 문서.
- 명시적 제외 (non-goals): 제품 코드(`apps/`·`packages/`), 엔지니어 소유 단위 시험과 `apps/web/test-support/`, `.github/`, 앞 에픽 인수 시험 파일 고침. device_manual TC(005·008·009·010)는 시험 코드로 쓰지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험(`integration_test/acceptance/seo-geo-aeo/`, `integration_test/acceptance/ko-omikuji-2026-11/`, `test/acceptance/epic-20261115-i2/`)은 이 task 뒤에도 같은 결과다. 시험은 네트워크·운영 D1 을 쓰지 않는다(ADR-0064 7절).

## 3. 의존성

- 선행 task: TASK-0a(6절 심볼 스텁, 확인 기록 `impl/TASK-0a.md`).
- 외부 자원·결정: 승인된 테스트 계획(`context/TASK-0d.md` 3절 원문). TASK-0a 확인 1(첫 화면 링크 표)·확인 3(개인 결과 robots 값).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`~/.ai-config/rust-bin/aic-gate-verify run`). 인수 시험은 둘째 명령의 `--exclude '**/acceptance/**'` 로 빠진다(`plan-infra-05`).
- [ ] V2: red-first. `corepack pnpm test integration_test/acceptance/ko-omikuji-2026-11-i2-redo` 에서 이름이 `TC-ko-omikuji-2026-11-i2-redo-001`·`002`·`003`·`004`·`006`·`007` 로 시작하는 시험이 모두 실패하고, 실패 원인이 모두 assertion(`AssertionError`·`expect(...)` 실패)이다. import 오류·`TypeError: ... is not a function`·문법 오류로 실패한 시험이 0건이다.
- [ ] V3: baseline. 같은 명령에서 `TC-ko-omikuji-2026-11-i2-redo-011` 이 green 이다(승인된 테스트 계획이 `baseline: green` 을 단 유일한 TC). 그 파일은 이 에픽 새 모듈(`indexability`·`site-verification-check`·`seo-index-check`)을 import 하지 않는다: `git grep -nE "indexability|site-verification-check|seo-index-check" -- integration_test/acceptance/ko-omikuji-2026-11-i2-redo/tc-011*` 가 0건이다.
- [ ] V4: 앵커. `git grep -hoE "TC-ko-omikuji-2026-11-i2-redo-0(0[1-46-7]|11)" -- integration_test/acceptance/ko-omikuji-2026-11-i2-redo | sort -u` 가 일곱 줄이고, 각 TC-ID 는 `it(`·`test(` 이름 문자열 앞머리에 있다. device_manual TC-ID(005·008·009·010)를 이름 앞머리로 쓴 시험은 0개다.
- [ ] V5: 네트워크 없음. `git grep -nE "\bfetch\(|node:https|node:http\b|globalThis\.fetch" -- integration_test/acceptance/ko-omikuji-2026-11-i2-redo` 가 0건이다(가짜 fetcher 는 이름이 `fetcher` 인 인자로만 넘긴다). 소유 확인 값은 `test-google-token`·`test-naver-token` 고정 값만 쓴다.
- [ ] V6: 변경 범위. `git diff --name-only epic/ko-omikuji-2026-11-i2-redo...HEAD` 의 모든 경로가 `integration_test/acceptance/ko-omikuji-2026-11-i2-redo/`, `.planning/epics/ko-omikuji-2026-11-i2-redo/impl/` 아래다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 머리 단언 규칙(`plan-qa-07`): TC 마다 쓰는 상수·도우미 성질은 그 TC 안에서 먼저 본다. 여러 TC 의 `beforeAll`·`afterEach` 에서 TASK-1 몫 동작(판정 함수 결과, 페이지 noindex, 빌드 검사)을 견주지 않는다. 공통 머리에는 환경 값 넣기·정리만 둔다.
- 기본 갈래: 테스트 계획은 TC-011 이 「앞 에픽 TC-epic-20261115-008·009」 를 돈다고 적었다. Source 에는 그 이름의 시험이 없고 `result_view`·`purchase_button_click` 을 보는 시험은 `test/acceptance/epic-20261115-i2/checkout-view.test.tsx` 의 `TC-epic-20261115-i2-008` 과 `purchase-click.test.tsx` 의 `TC-epic-20261115-i2-009` 다(analytics-spec EVT-02·03 이 말하는 매개변수 키와 같다). 그 둘을 대상으로 삼는다. 근거 테스트 계획 TC-011 관측 결과 줄. 판정 요약에 적는다(INDEX N절 상류 확인 요청 1).
- 기본 갈래: TC-011 은 자식 vitest 를 띄우지 않는다(`stacks/nextjs/conventions.md` 「vitest 설정 표준」 끝 줄). 두 시험과 같은 도우미·같은 시나리오를 TC-011 파일 안에서 다시 그려 같은 단언을 한다. 「로딩 실패 0건」 은 그 파일이 import 오류 없이 돈 것으로 본다. 근거 테스트 계획 TC-011 동작 줄. 판정 요약에 적는다.
- 기본 갈래: TC-002 의 「등록표 밖 경로에 단 noindex 는 `index: false, follow: true` 꼴」 단언은 TASK-0a 확인 1 표에서 「이 증분에서 `NOINDEX_ROBOTS` 를 달 대상」 인 경로에만 건다. 이미 noindex 인 경로(`follow: false` 꼴)는 ADR-0064 2.1 이 고치지 않는다고 정했다. 그 경로는 `hasNoindex` 참만 본다. 근거 ADR-0064 2.1. 판정 요약에 적는다(INDEX N절 상류 확인 요청 3).
- 기본 갈래: TC-001·002 의 「페이지 metadata 를 렌더 HTML 머리로 옮긴 `ResponseView`」 는 `generateMetadata` 결과의 `robots`·`alternates.canonical` 을 `<meta name="robots">`·`<link rel="canonical">` 글로 옮겨 만든다. 앞 에픽 `seo-geo-aeo/support/page-call.ts` 꼴을 쓸 수 있으면 그것을 쓴다. 근거 테스트 계획 1절 첫 줄.
- 남은 위험: 루트 `integration_test/` 는 typecheck 밖이라 타입 오류가 런타임에서야 드러난다. V2 가 import·TypeError 실패 0건을 본다. TC-006 은 지금 첫 화면이 이미 두 `<meta>` 를 내 사실상 지금 동작 보존 TC 다. red 는 TASK-0a 의 `checkHomeVerification` 스텁 값에 기댄다(INDEX N절 상류 확인 요청 2).
