<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-13
last-reviewed: 2026-12-13
status: todo
epic-key: epic-20261115-i3-redo
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261115-i3-redo-001, TC-epic-20261115-i3-redo-002, TC-epic-20261115-i3-redo-003, TC-epic-20261115-i3-redo-004, TC-epic-20261115-i3-redo-005, TC-epic-20261115-i3-redo-006, TC-epic-20261115-i3-redo-007, TC-epic-20261115-i3-redo-008, TC-epic-20261115-i3-redo-009]
decided-by: [ADR-0063, UXDR-0058]
input-docs:
  - .planning/epics/epic-20261115-i3-redo/brief.md
  - .planning/epics/epic-20261115-i3-redo/context/TASK-0d.md
  - .planning/epics/epic-20261115-i3-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 TC-001~009 를 쓰고 2증분 인수 시험 TC-i2-002~009 를 옮겨 지운다

## 1. 목적

테스트 계획의 자동 TC 아홉을 인수 시험으로 쓴다. 이 저장소에서 인수 시험 경로는 QA 소유라 TASK-0a(엔지니어)가 아니라 이 task 가 쓰고 `authors` 를 모두 가진다. TASK-0a 가 커밋한 대조표·골든·바꾸기 전 기준·시험 도움을 읽는다.

- 연결되는 brief 능력 (Capability): AC-epic-20261115-i3-redo-001~008, 테스트 계획 1·2·4·5절, ADR-0063 2.7(2증분 인수 시험 옮김).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-1 이 green 으로 만들 시험이 있고, 지금 동작을 보는 TC 는 처음부터 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 인수 시험(TC 하나에 파일 하나, 테스트 계획 1절): golden·integration TC(001·002·003·004·005·006)는 `integration_test/acceptance/epic-20261115-i3-redo/` 에, widget TC(007·008·009)는 `test/acceptance/epic-20261115-i3-redo/` 에 둔다. 경로는 저장소 루트 기준이다(`context/TASK-0d.md` 5절). 테스트 이름 앞머리에 TC-ID 를 둔다.
  - 골든 `test/acceptance/epic-20261115-i3-redo/__golden__/axes-keys.json`(머리 칸 `source_commit` = `JUDGMENT_BASE_COMMIT`, `extracted_by`). 2증분 `__golden__/axes-keys.json` 과 추출 도구(`qextract`·`golden-write`·`vitest.extract.config`)의 꼴을 따른다.
  - 공통 도움: 이 에픽 디렉터리 아래 `support/`(R0, GA4 대역 거짓 통과 막기, 반응 요청 대역, 로캘 대체). 2증분 `support/*` 를 옮겨 쓴다.
  - 2증분 인수 시험 정리(ADR-0063 2.7, 테스트 계획 5절): TC-epic-20261115-i2-002~009 파일(`test/acceptance/epic-20261115-i2/` 의 personality-judgments·wealth-business-judgments·regression·trait-feedback·checkout-view·purchase-click, `integration_test/acceptance/epic-20261115-i2/` 의 legacy-result-screen·structure)을 지운다. TC-epic-20261115-i2-001(`source-notes`)과 그것이 쓰는 `support`·`env` 는 남기고 green 이어야 한다.
  - 앞 에픽 렌더 골든 4건(테스트 계획 5절): `JUDGMENT_BASE_COMMIT` 에서 red 이면 그 커밋 렌더로 다시 뽑고 PR 본문에 차이가 세 가지(묶음 div, 출처 줄, 구획 본문 클래스)뿐임을 적는다. 이미 green 이면 건드리지 않는다.
- 명시적 제외 (non-goals): 엔지니어 소유 경로(`packages/`·`apps/web/` 제품 코드와 `apps/web/test-support/`). 시험이 쓰는 도움 심볼이 없거나 꼴이 다르면 고치지 않고 아래 N절 기본 갈래를 따른다. `.github/`·`ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 1증분 TC-epic-20261115-001, e2-e3-54-23 TC-033·034·035, epic-20261102·e2-e3-54-23·result-expectation-gap GA4·동의 인수 시험, TC-epic-20261115-i2-001.

## 3. 의존성

- 선행 task: TASK-0a(대조표·골든·바꾸기 전 기준·`fixtureWithTargetReaction`·`ruleSourceDiff`·`RegressionBase`).
- 외부 자원·결정: 테스트 계획 TC 원문(사본 `context/TASK-0d.md` 2절), ADR-0063 6절 시그니처(사본 `context/TASK-0a.md` 2절).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다(ADR-0063 7절 CIC-0001 여섯 명령. 인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다). `git diff --name-only epic/epic-20261115-i3-redo...HEAD -- packages apps .github` 출력이 비어 있다.
- [ ] V2: `git grep -n "TC-epic-20261115-i3-redo-00" -- test/acceptance/epic-20261115-i3-redo integration_test/acceptance/epic-20261115-i3-redo` 가 TC-001~009 아홉을 각각 테스트 이름 앞머리로 하나 이상 찾는다. golden·integration 파일 머리는 `// @vitest-environment node`, widget 파일 머리는 `// @vitest-environment jsdom` 이다.
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261115-i3-redo integration_test/acceptance/epic-20261115-i3-redo` 에서 `baseline: green` TC(004·005·006·007·008·009)가 통과하고 건너뜀이 0 이다. TC-001·002·003 은 컴파일되고, 실패하면 머리 단언이 아니라 관측 결과 단언(골든·기대 문장과 다른 값)에서 실패한다. 통과하면 PR 본문에 그 TC 와 까닭(대조 결과가 모두 `match` 이거나 고친 판정 0개)을 적는다.
- [ ] V4: `corepack pnpm test test/acceptance/epic-20261115-i2 integration_test/acceptance/epic-20261115-i2` 가 통과한다(TC-epic-20261115-i2-001 만 남음). `git grep -nE "TC-epic-20261115-i2-00[2-9]" -- test/acceptance integration_test/acceptance` 가 0건이다.
- [ ] V5: `corepack pnpm test test/acceptance/epic-20261115 integration_test/acceptance/epic-20261115 test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 가 단언을 고치지 않고 통과한다(1증분 기둥·배포 전제 TC 보존).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 테스트 계획이 「TASK-0b」·「시험 작성 task」 라 부르는 자리가 이 task 다. TASK-0b 는 두지 않는다(INDEX N절).
- 기본 갈래(경로): 테스트 계획 4절은 「`apps/web` 기준 `test/acceptance/…`」 라 적었지만 이 저장소 인수 시험 루트는 저장소 루트의 `test/acceptance/`·`integration_test/acceptance/` 이고 CIC-0002 명령도 그 두 경로를 돈다. 저장소 루트로 진행하고 판정 요약에 적는다. 근거 ADR-0063 7절 CIC-0002 명령과 2증분 인수 시험 위치.
- 기본 갈래(이름): 시험 도움의 지금 이름이 6절과 다르면(골든 `expectedValue`, 기준 파일의 로캘 층 등) TASK-0a 가 쓴 이름을 쓰고 단언 뜻은 그대로 둔다. 근거 테스트 계획 N절 마지막 줄, ADR-0063 6절 머리 문단.
- 기본 갈래(TC-006 심볼): `u.codeRule.symbols[0]` 이 `SAJU_RULES.A1` 꼴이면 임시 사본에서 그 객체 속성의 초기값 본문을 바꾼다. 숫자 리터럴이 없으면 본문 여는 자리 바로 뒤에 공백 한 글자를 넣는다(테스트 계획 TC-006 동작). 근거 `context/TASK-0a.md` 5절.
- 기본 갈래(red-first): TC-001~003 이 작성 시점에 green 이면 `baseline` 을 task 글로 풀지 않는다. PR 본문에 사실을 적고 진행한다. 검증의 red-first 판정이 막으면 하네스가 사람에게 넘긴다. 근거 테스트 계획 N절 `baseline: green` 판단 넷째 줄.
- 대상 판정 0개: 성격이 0개면 TC-001·007 이, 재물·사업이 0개면 TC-002 가 메시지를 싣고 실패한다(테스트 계획 1절 실패 메시지 규칙). 그 실패는 건너뛰지 않는다. `baseline: green` 인 TC-007 이 그 까닭으로 red 면 PR 본문에 적고 `BLOCK_REASON=needs_human` 으로 멈춘다(hypothesis 3절, 판정 기간 미시작 신호).
- 남은 위험: 인수 시험 파일은 typecheck 밖이라 도움 심볼 꼴이 어긋나도 CIC-0001 이 잡지 않는다. V3 가 런타임으로 본다.
