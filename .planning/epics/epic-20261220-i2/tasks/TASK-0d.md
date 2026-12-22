<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: epic-20261220-i2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
implements: []
tested-by: []
authors: [TC-epic-20261220-i2-001, TC-epic-20261220-i2-002, TC-epic-20261220-i2-003, TC-epic-20261220-i2-004, TC-epic-20261220-i2-005, TC-epic-20261220-i2-006, TC-epic-20261220-i2-007, TC-epic-20261220-i2-008, TC-epic-20261220-i2-009, TC-epic-20261220-i2-010, TC-epic-20261220-i2-011, TC-epic-20261220-i2-012, TC-epic-20261220-i2-013, TC-epic-20261220-i2-014, TC-epic-20261220-i2-015, TC-epic-20261220-i2-016, TC-epic-20261220-i2-017, TC-epic-20261220-i2-018, TC-epic-20261220-i2-019, TC-epic-20261220-i2-020, TC-epic-20261220-i2-021]
decided-by: [ADR-0075, UXDR-0066]
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 이 증분 인수 시험(TC-001~021)과 시험 실행 환경

## 1. 목적

테스트 계획의 자동 TC 스물하나를 `test/acceptance/epic-20261220-i2/` 에 인수 시험으로 쓴다. 시험은 TASK-0a 스텁 대상으로 컴파일되고 assertion 으로 실패한다(red). 테스트 계획이 integration 층(운영 빌드 Playwright, 로컬 D1 Vitest)을 배정했으므로 그 실행 환경도 이 task 가 맡는다.

- 연결되는 brief 능력: AC-epic-20261220-i2-001~007 의 자동 판정.
- 끝나면: TASK-1·2 가 green 으로 만들 기준이 저장소에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/epic-20261220-i2/` 아래 시험 파일과 `support/`(기대값 표·Key 상수·기록 넣기·gtag 탐침·보이는 글 모으기 도우미, 초안 경로 상수 `LEGAL_DRAFT_PATH`).
  - 골든: TC-019 의 궁합 공유 상자 골든은 이 디렉토리 아래 새 파일로 둔다(`__golden__/match-share-box.free.html` 꼴). 무료 안내 줄은 `context/TASK-0d.md` TC-019 S4a 주의 렌더 꼴 그대로 쓴다(TASK-0e·TASK-1 과 같은 꼴). 앞 에픽 골든 파일은 고치지 않는다(TASK-0e 몫).
  - 실행 환경이 더 필요하면 QA 소유 설정(`apps/*/vitest.config.ts`·`playwright.config.ts`)만 고친다.
- 명시적 제외: 제품 코드, 앞 에픽 인수 시험(TASK-0e), 앞 에픽 골든, `.github/`.
- 건드리면 회귀 나는 것: CIC-0001 이 인수 시험을 빼는 설정(`--exclude '**/acceptance/**'`), 앞 에픽 인수 시험 지원(`test/acceptance/epic-20261220/support/`, 읽어 쓰기만 한다).

## 3. 의존성

- 선행 task: TASK-0a(스텁 심볼·이관 0014·시험 지원 `resolveOmikujiKoString`).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: 시험 이름 앞머리가 TC ID 인 시험이 TC-epic-20261220-i2-001~021 마다 하나 이상 있다. `grep -rhoE "TC-epic-20261220-i2-0[0-9]{2}" test/acceptance/epic-20261220-i2 | sort -u` 가 스물한 줄이다.
- [ ] V2: red-first. CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 을 돌린다. `acceptance-report.json` 에서 `baseline: green` 이 아닌 TC(001~012·016~020)는 모두 assertion 실패로 red 이고 컴파일·import 오류가 0건이다. `baseline: green` 인 TC-013·014·015·021 은 green 이다.
- [ ] V3: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다(필수 체크는 인수 시험을 빼므로 red 인 인수 시험이 막지 않는다).
- [ ] V4: 기대값(등급 표 두 판·항목 표 두 판·항목 Key 표·숨길 낱말·금지 표현표)이 `support/` 의 시험 파일 안 리터럴 표다. `grep -rnE "OMIKUJI_SLIP_GRADE_LABELS_V2|OMIKUJI_FORTUNE_ITEM_LABELS_V2|GUSEOL_FORBIDDEN_TERMS|MOVE_FORBIDDEN_TERMS" test/acceptance/epic-20261220-i2/support` 가 0줄이다(구현 상수를 기대값으로 쓰지 않는다, 테스트 계획 1절).
- [ ] V5: 공통 머리 단언(`beforeAll`·`beforeEach`)이 그 TC 가 관측할 요소의 Key 존재까지만 본다. `isFreeOpen()` 값과 2판 문구 판 칸 수는 TC-018·019·012 본문에서만 본다(plan-qa-07).
- [ ] V6: `git diff --stat epic/epic-20261220-i2...HEAD` 에 `test/acceptance/epic-20261220-i2/` 와 QA 소유 시험 설정 밖 경로가 0개다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/infra/cloudflare-workers.md

- TC 원문과 1절 공통 규칙은 `context/TASK-0d.md` 다. TC 문장을 그대로 옮긴다.
- 기본 갈래(TC-003): 테스트 계획은 키를 ui.json 키로 가정한다. 실제 뽑기 문자열은 `copy.ts`·`home-omikuji-entry.json` 에 있다. 그래서 키마다 값을 TASK-0a 의 `resolveOmikujiKoString` 으로 읽고, 키가 값을 못 찾으면 「없는 키」 로 센다. 양성 대조는 숨길 낱말을 넣은 값 묶음을 같은 검사 함수에 넣어 본다(ADR-0075 N절 확인 2, `context/TASK-0a.md` 4절).
- TC-020 초안 경로: `support/` 의 시험 지원 모듈에 `export const LEGAL_DRAFT_PATH = 'docs/legal-drafts/terms-refund-free-open-draft.md'`(저장소 루트 기준)를 둔다(ADR-0075 2.6·6절). 첫 단언은 파일이 있는지이고 이 task 의 base 에는 초안이 없어 assertion 실패로 red 다. 운영 빌드에서 초안 주소가 200 이 아니고 `/sitemap.xml`·`/llms.txt` 에 초안 이름이 0개라는 관측은 TC-021 과 같은 빌드 문맥에서 본다.
- 기본 갈래(TC-020 저장소 루트): 시험 파일 위치에서 저장소 루트를 찾을 때 `process.cwd()` 가 저장소 루트가 아니면 `pnpm-workspace.yaml` 이 있는 가장 가까운 위 디렉토리를 루트로 쓴다(ADR-0075 2.6 「저장소 루트 기준」).
- 기본 갈래(TC-013·021 고정값): 지문 고정값은 이 task 의 base(에픽 루트 머리)에서 뜬다. 1판 파일과 약관 화면은 이 증분 시작 main 과 같다(TASK-0a V3).
- 기본 갈래(TC-016): 줄인 꼴 CHECK 인지는 `impl/TASK-0a.md` 확인 3 의 기록을 따른다. 줄인 꼴이면 두 잘못된 넣기를 저장소 쓰기 함수로 넣어 거절을 본다(테스트 계획 TC-016).
- 기본 갈래(TC-018 궁합 입력): 앞 에픽 인수 시험 지원의 궁합 입력 도우미를 다시 쓴다. 없으면 이 디렉토리 `support/` 에 같은 흐름 도우미를 둔다(테스트 계획 N절 「궁합 입력 흐름」).
- 남은 위험: TC-006 은 실제 뽑기라 장면 모듈이 늦으면 대체 상자로 물러선다. 관측은 같다(테스트 계획 4절).
