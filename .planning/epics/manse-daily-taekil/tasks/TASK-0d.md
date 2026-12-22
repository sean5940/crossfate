<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: manse-daily-taekil
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: high
authors: [TC-manse-daily-taekil-001, TC-manse-daily-taekil-002, TC-manse-daily-taekil-003, TC-manse-daily-taekil-004, TC-manse-daily-taekil-005, TC-manse-daily-taekil-006, TC-manse-daily-taekil-007, TC-manse-daily-taekil-008, TC-manse-daily-taekil-009, TC-manse-daily-taekil-010, TC-manse-daily-taekil-011]
decided-by: [ADR-0071]
input-docs:
  - .planning/epics/manse-daily-taekil/brief.md
  - .planning/epics/manse-daily-taekil/context/TASK-0d.md
  - .planning/epics/manse-daily-taekil/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 만세력·일진·택일 인수 시험과 기준 표본 고정 파일

## 1. 목적

테스트 계획의 자동 TC 열하나(001~011)를 TASK-0a 스텁 대상으로 쓴다. 시험은 컴파일되고 assertion 으로 실패한다(red-first). 인수 시험 경로 `test/acceptance/` 가 QA 소유라 QA task 가 쓴다. 이 에픽의 테스트 실행 환경(integration 층, 고정 파일과 공용 도우미)도 이 task 가 둔다(plan-qa-05).

- 연결되는 brief 능력 (Capability): AC-manse-daily-taekil-001~008 의 자동 검증
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: CIC-0002 가 이 에픽의 TC 열하나를 돌려 리포트에 남긴다. TASK-1 이 green 으로 만들 목표가 머지돼 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/manse-daily-taekil/helpers.ts`(엔진의 새 모듈을 import 하지 않는다)
  - `test/acceptance/manse-daily-taekil/lunar.test.ts`(006)·`manse.test.ts`(001·002·003·010)·`iljin.test.ts`(004·005)·`taekil.test.ts`(007·008·011)·`texts.test.ts`(009)
  - `test/acceptance/manse-daily-taekil/fixtures/manse-samples.json`(이 task 가 쓴다. 규칙은 `context/TASK-0d.md` 5절)
  - 사람이 올린 `fixtures/kasi-2027.json`·`fixtures/kasi-samples.json` 은 읽기만 한다
- 시험 쓰는 규칙:
  - TC 문장과 관측 결과는 `context/TASK-0d.md` 2절 원문 그대로 옮긴다. 테스트 이름 앞머리에 TC ID 를 둔다(예: `it('TC-manse-daily-taekil-001 기준 표본의 ...', ...)`).
  - 이름·타입은 `context/TASK-0d.md` 4절과 `impl/TASK-0a.md` 확인 표를 따른다.
  - 파일 머리에 `// @vitest-environment node`. 네트워크·파일 쓰기·시계를 쓰지 않는다.
  - 한 TC 가 다른 task 몫 상수를 견주지 않는다(plan-qa-07). `manse.test.ts`·`iljin.test.ts`·`taekil.test.ts` 는 `DAILY_TEXTS`·`TAEKIL_REASON_TEMPLATES`·`MANSE_RULES_TEXT`·`TAEKIL_RULES_TEXT`·`DISCLAIMER_TEXT` 를 import 하지 않는다. 공통 머리(`beforeAll`)는 고정 파일과 기존 엔진 값만 본다.
  - TC-008 이 무거우면 표본을 줄이지 말고 그 파일의 제한 시간만 늘린다.
- 명시적 제외 (non-goals): 엔진 코드(`packages/`), 스크립트(`apps/web/scripts/`), CI workflow, TC-012(device_manual, `phase: post_deploy`, 사람 서명).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 다른 에픽의 `test/acceptance/` 시험과 고정 파일. 루트 `vitest.config.ts`.

## 3. 의존성

- 선행 task: TASK-0a(스텁 시그니처, 확인 표)
- 외부 자원·결정: 사람이 받은 `fixtures/kasi-2027.json`·`fixtures/kasi-samples.json`(INDEX N절 「사람 대기」). 두 파일이 에픽 브랜치에 없으면 N절 멈춤 조건을 따른다.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. 게이트 테스트 명령은 `--exclude '**/acceptance/**'` 라 이 task 의 red 인수 시험이 게이트를 막지 않는다. 층: static·unit.
- [ ] V2: red-first. `~/.ai-config/rust-bin/aic-tc-preview` 로 본 TC-manse-daily-taekil-001~011 열하나가 모두 컴파일되고 assertion 실패로 red 다. 타입 오류·import 오류·고정 파일 없음으로 실패한 TC 는 0 이다. 승인된 테스트 계획에 `baseline: green` TC 가 없으므로 green 인 TC 도 0 이다. 층: integration.
- [ ] V3: 앵커. `git grep -n "it('TC-manse-daily-taekil-0" -- test/acceptance/manse-daily-taekil/` 에 001~011 이 각각 하나 이상 나오고 012 는 나오지 않는다. 층: static.
- [ ] V4: 고정 파일 꼴. `fixtures/manse-samples.json` 이 32줄이고 S01~S32 의 `id`·`input`·`tags`·`corrected`·`expected`·`note` 를 모두 가진다. tags 에 `jeolip`·`midnight`·`leap`·`dst`·`no_time`·`no_gender` 가 하나 이상씩 있다. leap 표본 셋의 `note` 가 `kasi-samples.json` 의 윤달 줄을 가리킨다. 이 꼴 확인은 시험 머리 단언으로 둔다(테스트 계획 1절). 층: integration.
- [ ] V5: 독립성. `git grep -nE "DAILY_TEXTS|TAEKIL_REASON_TEMPLATES|MANSE_RULES_TEXT|TAEKIL_RULES_TEXT|DISCLAIMER_TEXT" -- test/acceptance/manse-daily-taekil/manse.test.ts test/acceptance/manse-daily-taekil/iljin.test.ts test/acceptance/manse-daily-taekil/taekil.test.ts` 가 0줄이다. `git grep -nE "date-tools|manse/|iljin/|taekil/|manse-texts" -- test/acceptance/manse-daily-taekil/helpers.ts` 가 0줄이다. 층: static.
- [ ] V6: `git diff --name-only epic/manse-daily-taekil...HEAD` 가 `test/acceptance/manse-daily-taekil/` 아래 경로와 `.planning/epics/manse-daily-taekil/impl/TASK-0d.md` 만 보인다. 사람이 올린 `kasi-2027.json`·`kasi-samples.json` 은 이 브랜치에서 바뀌지 않는다. 층: static.

## N. Notes

- 멈춤 조건(세 범주가 아니라 기댈 자료 자체가 없는 경우라 기본 갈래를 둘 수 없다): `fixtures/kasi-2027.json` 이나 `fixtures/kasi-samples.json` 이 에픽 브랜치에 없으면 시험 파일을 쓰지 않고 `needs_human` 으로 멈춘다. 재개 조건은 사람이 두 파일을 올린 것이다. 워커는 KASI 키를 읽지 않고 스크립트를 돌리지 않으며 값을 지어내지 않는다.
- 기본 갈래: `kasi-samples.json` 에 표본 하나의 날이 빠졌으면 그 표본의 `expected` 를 지어내지 않는다. `impl/TASK-0d.md` 판정 요약에 빠진 날을 적고 `needs_human` 으로 멈춘다.
- 기본 갈래: `expectedTenGod` 가 기존 `tenGod` 와 어긋나면 기존 정의를 따르고 `impl/TASK-0d.md` 에 적는다(테스트 계획 1절 「독립 십신」).
- 기본 갈래: 기존 대운 값은 `computeSajuBirth(input).raw.luck` 8줄과 `raw.luckDirection` 이다. 9·10번째 줄은 60갑자로 이어 본다(테스트 계획 TC-002, `context/TASK-0d.md` 4절).
- `manse-samples.json` 의 `expected` 는 손 계산과 천문연 값으로만 적는다. 엔진으로 뽑으면 TC-001 이 자기 자신과 견준다(`context/TASK-0d.md` 5절).
- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/infra/kr-public-data-api.md
