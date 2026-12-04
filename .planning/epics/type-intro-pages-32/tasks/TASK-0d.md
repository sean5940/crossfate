<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: type-intro-pages-32
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-type-intro-pages-32-001, TC-type-intro-pages-32-002, TC-type-intro-pages-32-003, TC-type-intro-pages-32-004, TC-type-intro-pages-32-005, TC-type-intro-pages-32-006, TC-type-intro-pages-32-007, TC-type-intro-pages-32-008, TC-type-intro-pages-32-009]
decided-by: [ADR-0032]
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
  - .planning/epics/type-intro-pages-32/context/TASK-0d.md
  - .planning/epics/type-intro-pages-32/context/TASK-0a.md
  - .planning/epics/type-intro-pages-32/context/TASK-1.md
  - .planning/epics/type-intro-pages-32/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
evidence: verify-type-intro-pages-32-TASK-0d-bf6b041b7a29
---

# TASK-0d: 테스트 계획의 TC 아홉을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 허브·유형 FAQ 로 바뀔 seo-geo-aeo 인수 시험의 기대값과 한국어 유형 본문 골든을 맞춘다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 여섯에 배정했고(`plan-qa-05`) 공유 설정 파일을 두지 않는 저장소라(테스트 계획 4절) 환경 확인 시험과 앞 에픽 인수 시험 맞춤도 이 task 가 한다.

- 연결되는 brief 능력 (Capability): AC-type-intro-pages-32-001~008 의 인수 테스트, REQ-type-intro-pages-32-003·005 의 회귀 보존(테스트 계획 5절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 테스트 계획의 자동 TC 아홉이 시험 파일로 있고 TC-009 밖은 assertion 으로 red 다. 구현 task 가 허브를 등록표에 넣고 한국어 유형 페이지에 FAQ 를 달 때 seo-geo-aeo 시험이 그 변화를 결함으로 읽지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문은 `context/TASK-1.md` 4절과 `context/TASK-2.md` 3절, 공통 규칙은 `context/TASK-0a.md` 6절):
    - `integration_test/acceptance/type-intro-pages-32/task1-type-page.test.ts`(TC-001·002·003·004, `// @vitest-environment node`)
    - `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts`(TC-005·006, `// @vitest-environment node`)
    - `test/acceptance/type-intro-pages-32/task1-events.test.tsx`(TC-007·008, `// @vitest-environment jsdom`)
    - `test/acceptance/type-intro-pages-32/task1-prior-events.test.tsx`(TC-009, `// @vitest-environment jsdom`)
    - 파일은 그 TC 를 `tested-by` 로 가진 구현 task 별로 나눈다(INDEX 「TC 와 파일 배치」 표). 테스트 이름 앞머리에 TC-ID 를 둔다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다.
    - 시험 상수: `FUN_NOTICE_KO`(한국어 유형 페이지 재미용 고지 문장), `HOME_TEST_FILES`·`HOME_TEST_BLOBS`(TC-006), 레이아웃 `title.template` 자리(TC-004). epic root 가 갈라진 main 커밋(`521b13f5`)에서 뽑는다. 서양 별자리 표기와 레이아웃 자리는 `impl/TASK-0a.md` 의 확인 기록을 따른다.
  - 새 env 시험: `integration_test/acceptance/type-intro-pages-32/env.test.ts`(`// @vitest-environment node`), `test/acceptance/type-intro-pages-32/env.test.tsx`(`// @vitest-environment jsdom`). 이름 앞머리는 `env:` 다(TC-ID 를 쓰지 않는다). 보는 것: vitest 가 두 루트를 CIC-0002 명령으로 줍는다, `vi.mock('server-only', () => ({}))` 가 선다, `renderToStaticMarkup` + jsdom `JSDOM` 로 한국어 유형 페이지를 렌더할 수 있다, `renderWithConsent`(`test/acceptance/epic-20261102/support/consent-render.ts`)와 `installGtagProbe`(`apps/web/lib/analytics/__tests__/gtag-probe.ts`)를 import 할 수 있다, 저장소 루트에서 `process.execPath` 로 vitest CLI 를 자식 프로세스로 띄워 JSON 리포트를 받을 수 있다(TC-006 이 쓴다).
  - seo-geo-aeo 시험 지원·시험 파일(`integration_test/acceptance/seo-geo-aeo/support/public-urls.ts`·`support/page-call.ts`·`env.test.ts`·`robots-llms.test.ts`·`json-ld-quality.test.ts`)과 한국어 유형 본문 골든 `test/acceptance/seo-geo-aeo/__golden__/body-text/ko/type-*.txt` 32개. 맞출 것(테스트 계획 5절, 원문은 `context/TASK-0d.md` 2절):
    - `expectedPublicUrls`·`expectedCount` 에 한국어에만 `pp('ko', '/type')` 하나를 더하고 `pageCall` 표에 `/type` → 허브 라우트(`app/[locale]/type/page.tsx`)를 더한다. 영어 수와 다른 종류의 기대값은 그대로다. 등록표에 허브가 들기 전(TASK-2 전)에는 그 수를 견주는 seo-geo-aeo 시험이 red 다.
    - llms.txt 목록을 견주는 시험(`robots-llms.test.ts`)은 허브를 기대 목록에서 뺀다. 허브는 llms.txt 에 넣지 않는다(ADR-0032 2.4·N절).
    - TC-seo-geo-aeo-012 의 대조 페이지 `F` 를 「`type` 항목 가운데 `faqItemsFor(page, 'en')` 가 `null` 인 첫 항목을 `en` 으로만 렌더」 로 옮긴다. 지금도 이후에도 green 이다.
    - 한국어 유형 본문 골든 32개를 TASK-0a 가 더한 허브 링크 줄을 담게 `-u` 로 다시 뽑는다(`test/acceptance/seo-geo-aeo/support/golden.ts`). 영어 골든과 다른 종류 골든은 그대로다.
    - `ANALYTICS_EVENT_PARAMS` 키 집합을 고정한 인수 시험 단언이 있으면 두 이벤트 이름만 더한다.
- 명시적 제외 (non-goals): 구현 코드(앱 소스 전부, 엔지니어 소유), epic-20261102·epic-20261104 홈 시험 파일(어느 task 도 고치지 않는다, ADR-0032 2.7), ADR-0034 `pathGroupOf` 시험(이 base 에 없다). 단정·문구 검사기(`conventionsCopyCheck`) 자체.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): seo-geo-aeo 의 영어 기대값·골든, 다른 종류(홈·체계 해설·비교·약관·해설 글) 기대값, 앞 에픽 GA4 시험, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(스텁·공용 값·허브 라우트 스텁·유형 페이지 허브 링크와 확인 기록이 있어야 시험이 컴파일되고 골든을 맞출 수 있다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절. 원문은 `context/TASK-0a.md` 6절, `context/TASK-1.md` 4절, `context/TASK-2.md` 3절, `context/TASK-0d.md` 2절.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/type-intro-pages-32 integration_test/acceptance/type-intro-pages-32` 에서 TC-type-intro-pages-32-001~008 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-type-intro-pages-32-009 는 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 여덟이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언(체계 값 이름 목록, Key 상수, 고정 문구, `ANALYTICS_EVENT_PARAMS` 두 줄, 유형 slug 짝)은 통과하고 본문 단언에서 실패한다. PR 본문에 TC 별 첫 실패 단언 한 줄씩을 적는다. TC-005 안의 「유형 페이지마다 `01.hub_link`」 단언은 통과한다(TASK-0a 가 두었다).
- [ ] V3: `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 의 실패 시험이 모두 「한국어 허브 주소(`/type`) 1건이 등록표·사이트맵에 없다」 는 단언에서만 난다. 본문 골든·FAQ(TC-seo-geo-aeo-012)·영어 기대값 단언의 실패는 0개다. PR 본문에 실패 시험 이름과 첫 실패 단언을 한 줄씩 적는다.
- [ ] V4: `git diff --stat epic/type-intro-pages-32 -- test/acceptance/seo-geo-aeo/__golden__/body-text/en` 출력이 비어 있고, `git diff --stat epic/type-intro-pages-32 -- test/acceptance/seo-geo-aeo/__golden__/body-text/ko` 가 `type-` 로 시작하는 파일 32개만 보인다. `git diff --stat epic/type-intro-pages-32 -- apps` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유라 S4a 게이트 `task_owns_check` 가 `task_path_foreign` 으로 막았다(반복 1 findings). 진입 웨이브의 QA task 가 TASK-0a 뒤에 하나 있어 여기로 모았다. TC 는 아홉이라 나누지 않는다.
- 이 task 가 seo-geo-aeo 기대값을 먼저 바꾸는 까닭: 허브를 넣는 엔지니어 task(TASK-2)와 FAQ 를 다는 엔지니어 task(TASK-1)는 QA 소유 시험을 고칠 수 없다(sdlc-plan 처리 절차 4, 시험을 고치는 QA task 를 앞에 둔다). 진입 웨이브 동안 CIC-0002 는 비필수라 seo-geo-aeo 의 허브 수 단언이 red 여도 막히지 않는다.
- 한국어 유형 본문 골든은 TASK-1 이 유형 페이지를 바꾸면 다시 깨진다. 그때 다시 뽑는 길은 INDEX N절 「렌더 스냅숏」 이다.
- 남은 위험: 시험이 견주는 서양 별자리 표기·레이아웃 자리가 TASK-0a 기록과 다르면 이 task 가 그 기록을 따라 상수를 고친다(테스트 계획 1절). 기록이 없으면 `BLOCK_REASON=spec_gap` 으로 멈춘다.
